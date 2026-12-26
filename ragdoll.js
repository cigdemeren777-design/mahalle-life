// Düşen insanın gövdesi: tahta gibi devrilmez; vuruşun yönüne savrulur, yere çarpar, yuvarlanır, kolu bacağı serbest kalır.
// Gövde on üç nokta ve aralarındaki boylardır (Verlet). Sonuç her karede iskeletin eklemlerine yazılır.
// Kimin, ne zaman, hangi hızla savrulduğunu street.js söyler; burası yalnızca görüntüdür.
import { Matrix4, Quaternion, Vector3 } from "./three.module.min.js";

const { sin, cos, min, max, hypot, sqrt, random, floor } = Math;

// Noktaların sırası; çift olanların ilki sol, ikincisi sağdır.
const HIP = 0,
  SHO = 2,
  HEAD = 4,
  ELB = 5,
  HAND = 7,
  KNEE = 9,
  FOOT = 11,
  N = 13;
/** Yere değdiğinde merkezinin yüksekliği, hafifliği (kolay itilen uçlar) */
const THICK = [0.115, 0.115, 0.115, 0.115, 0.125, 0.05, 0.05, 0.045, 0.045, 0.07, 0.07, 0.075, 0.075],
  LIGHT = [0.5, 0.5, 0.5, 0.5, 0.75, 1, 1, 1.3, 1.3, 0.9, 0.9, 1.2, 1.2];
/** Kalkmaya bu kadar adım kala gövde toparlanır. */
const RISE = 58;
const STEP = 1 / 60,
  G = 9.8 * STEP * STEP;
/** Elin ve ayağın, dirseğe ve dize göre duruştaki yeri */
const PALM = [new Vector3(-0.028, -0.3, -0.1), new Vector3(0.028, -0.3, -0.1)],
  SOLE = new Vector3(0, -0.4, 0.02);
const soft = (v) => ((v = min(1, max(0, v))), v * v * (3 - 2 * v));

const up = new Vector3(),
  right = new Vector3(),
  back = new Vector3(),
  v0 = new Vector3(),
  v1 = new Vector3(),
  m4 = new Matrix4(),
  qBody = new Quaternion(),
  qInv = new Quaternion(),
  qLimb = new Quaternion(),
  qLow = new Quaternion(),
  qYaw = new Quaternion(),
  UP = new Vector3(0, 1, 0),
  NECK = new Vector3(0, 0.293, -0.028).normalize(),
  NONE = new Quaternion();

export class Ragdoll {
  /**
   * @param human makePerson'ın kurduğu kişi
   * @param at yerdeki yeri: { x, y, z } (grubunun konumu)
   * @param p savrulma: { fd: yön, fs: yatay hız (m/sn), fu: dikey hız, fk: 0 yumruk, 1 mermi ya da bıçak, 2 araç çarpması, 3 araçtan yuvarlanma }
   * @param solid (x, z): orada duvar var mı
   */
  constructor(human, at, p, solid) {
    const rig = human.userData.rig;
    this.rig = rig;
    this.solid = solid;
    this.size = human.getWorldScale(v0).y;
    this.kind = p.fk || 0;
    this.p = new Float32Array(N * 3); // noktalar: gruba göre, dünya eksenlerinde, kişinin ölçeğinde
    this.q = new Float32Array(N * 3); // bir adım önceki yerleri; farkları hızdır
    this.links = shapeOf(rig);
    this.at = { x: at.x, z: at.z };
    this.speed = p.fs || 0;
    this.left = 0; // işlenmemiş süre
    this.calm = 0; // kaç adımdır kıpırdamıyor
    this.thud = 0; // yere çarptıysa hızı; çizen okuyup sıfırlar
    this.wait = 0;
    this.capture(human, at);
    this.push(p);
  }
  /** Düşme, kişinin o anki duruşundan başlar. */
  capture(human, at) {
    const { rig } = this,
      put = (i, o, tip) => {
        tip ? o.localToWorld(v0.copy(tip)) : o.getWorldPosition(v0);
        ((this.p[i * 3] = (v0.x - at.x) / this.size), (this.p[i * 3 + 1] = max(THICK[i], (v0.y - at.y) / this.size)), (this.p[i * 3 + 2] = (v0.z - at.z) / this.size));
      };
    human.updateWorldMatrix(true, true);
    for (let k = 0; k < 2; k++) {
      put(HIP + k, rig.thighs[k]);
      put(SHO + k, rig.arms[k]);
      put(ELB + k, rig.elbows[k]);
      put(HAND + k, rig.elbows[k], PALM[k]);
      put(KNEE + k, rig.knees[k]);
      put(FOOT + k, rig.knees[k], SOLE);
    }
    put(HEAD, rig.head);
  }
  /** İlk hız: vuruş nereye geldiyse orası önden gider; dizler çözülür, kollar açılır. */
  push({ fd = 0, fs = 0, fu = 0, fk = 0 }) {
    const { p, q } = this,
      dx = sin(fd),
      dz = -cos(fd),
      turn = (random() < 0.5 ? -1 : 1) * [3.2, 3.2, 4, 1.5][fk] * (0.5 + random() * 0.5), // kendi çevresinde dönüşü
      lean = (random() - 0.5) * 0.5,
      fold = fk === 0 && random() < (fs > 3.5 ? 0.7 : 0.35), // karnından katlanır; değilse başı önden gider
      limp = fk < 2 ? 1 : 0,
      knee = [0.6 + random() * 2, 0.6 + random() * 2], // iki diz aynı anda çözülmez
      arm = [1 + random() * 2.6, 1 + random() * 2.6];
    if (fk === 3) this.seat(fd);
    this.frame();
    for (let i = 0; i < N; i++) {
      const o = i * 3,
        k = i > HEAD ? (i - ELB) % 2 : i % 2,
        h = min(1.15, p[o + 1] / 1.6), // 0 ayak, 1 baş
        go = fs * (fold ? 0.5 + 0.95 * max(0, 1 - Math.abs(h - 0.6) * 2.6) : [0.2 + 1.35 * h, 0.5 + 0.8 * h, 1.45 - 0.75 * h, 1][fk]),
        // başın ve ellerin gecikmesi, dirseklerin açılması: hepsi aynı anda gitmez
        loose = i >= ELB ? 0.7 + random() * 0.6 : 1,
        // dizler öne, eller yana ve yukarı; kalça çöker
        ahead = limp * (i === KNEE + k ? knee[k] : 0),
        out = limp * (k ? 1 : -1) * (i === HAND + k ? arm[k] : i === ELB + k ? arm[k] * 0.55 : 0),
        rise = limp * (i === HAND + k ? arm[k] * 0.8 : i === ELB + k ? arm[k] * 0.4 : i === KNEE + k ? knee[k] * 0.45 : i === HIP + k ? -0.5 : 0),
        lift = fu * [0.35 + 0.7 * h, 0.75 + 0.4 * h, 1.2 - 0.35 * h, 0.9 + 0.2 * h][fk] + rise;
      const vx = dx * go * loose - turn * p[o + 2] + dz * lean * h * fs - back.x * ahead + right.x * out,
        vz = dz * go * loose + turn * p[o] - dx * lean * h * fs - back.z * ahead + right.z * out;
      ((q[o] = p[o] - vx * STEP), (q[o + 1] = p[o + 1] - lift * STEP), (q[o + 2] = p[o + 2] - vz * STEP));
    }
  }
  /** Araçtan düşen, selede oturur gibi başlar: gövde öne eğik, dizler kırık, eller önde. */
  seat(dir) {
    const f = [sin(dir), -cos(dir)],
      set = (i, side, y, ahead) => ((this.p[i * 3] = side * -f[1] + ahead * f[0]), (this.p[i * 3 + 1] = y), (this.p[i * 3 + 2] = side * f[0] + ahead * f[1]));
    for (const k of [0, 1]) {
      const s = k ? 1 : -1;
      (set(HIP + k, s * 0.127, 0.86, -0.1), set(SHO + k, s * 0.2, 1.3, 0.16), set(ELB + k, s * 0.3, 1.1, 0.36), set(HAND + k, s * 0.28, 1.06, 0.64));
      (set(KNEE + k, s * 0.2, 0.72, 0.28), set(FOOT + k, s * 0.17, 0.42, 0.02));
    }
    set(HEAD, 0, 1.56, 0.3);
  }
  /** Bir kare: at kişinin yeni yeri, dt geçen süre. */
  update(at, dt) {
    const dx = at.x - this.at.x,
      dz = at.z - this.at.z,
      { p, q, size } = this;
    ((this.at.x = at.x), (this.at.z = at.z));
    // Noktalar dünyada yerinde kalır, grup altlarından kayar; kurala uymayan küçük fark adım adım kapanır.
    if (dx || dz) {
      const sx = dx / size,
        sz = dz / size;
      for (let o = 0; o < N * 3; o += 3) ((p[o] -= sx), (q[o] -= sx), (p[o + 2] -= sz), (q[o + 2] -= sz));
      if (hypot(dx, dz) > 0.0005) this.calm = 0;
    }
    const v = min(16, hypot(dx, dz) / max(dt, 0.004));
    this.speed += (v - this.speed) * min(1, dt * 14);
    this.left = min(0.07, this.left + dt);
    while (this.left >= STEP) ((this.left -= STEP), this.step());
  }
  /** Zaten yerde yatan biri ilk kez görünüyorsa düşüşü bitmiş olarak başlar. */
  skip(steps) {
    this.speed = 0;
    for (let k = min(170, floor(steps)); k > 0; k--) this.step();
    this.thud = 0;
  }
  step() {
    if (this.calm > 40) return;
    const { p, q, links } = this;
    let stir = 0;
    for (let o = 0; o < N * 3; o += 3) {
      const vx = (p[o] - q[o]) * 0.994,
        vy = (p[o + 1] - q[o + 1]) * 0.996,
        vz = (p[o + 2] - q[o + 2]) * 0.994;
      ((q[o] = p[o]), (q[o + 1] = p[o + 1]), (q[o + 2] = p[o + 2]));
      ((p[o] += vx), (p[o + 1] += vy - G), (p[o + 2] += vz));
      stir += Math.abs(vx) + Math.abs(vy) + Math.abs(vz);
    }
    if (this.kind > 1) this.roll();
    this.limits();
    let hit = 0;
    for (let k = 0; k < 7; k++) {
      for (let i = 0; i < links.length; i += 4) {
        const a = links[i],
          b = links[i + 1],
          x = p[b * 3] - p[a * 3],
          y = p[b * 3 + 1] - p[a * 3 + 1],
          z = p[b * 3 + 2] - p[a * 3 + 2],
          d = sqrt(x * x + y * y + z * z) || 1e-4,
          want = d < links[i + 2] ? links[i + 2] : d > links[i + 3] ? links[i + 3] : 0;
        if (!want) continue;
        const f = (d - want) / d / (LIGHT[a] + LIGHT[b]),
          fa = f * LIGHT[a],
          fb = f * LIGHT[b];
        ((p[a * 3] += x * fa), (p[a * 3 + 1] += y * fa), (p[a * 3 + 2] += z * fa));
        ((p[b * 3] -= x * fb), (p[b * 3 + 1] -= y * fb), (p[b * 3 + 2] -= z * fb));
      }
      for (let i = 0; i < N; i++) if (p[i * 3 + 1] < THICK[i]) p[i * 3 + 1] = THICK[i];
    }
    // Yere değen nokta sürtünür; hızlı değen biraz seker.
    const grip = this.kind === 3 && this.speed > 1.5 ? 0.05 : this.kind === 2 && this.speed > 2 ? 0.12 : 0.34;
    for (let i = 0; i < N; i++) {
      const o = i * 3;
      if (p[o + 1] > THICK[i] + 0.003) continue;
      const vy = p[o + 1] - q[o + 1];
      if (vy < 0) {
        if (i <= HEAD) hit = max(hit, -vy / STEP);
        q[o + 1] = p[o + 1] + vy * (vy < -0.03 ? 0.22 : 0);
      }
      ((q[o] += (p[o] - q[o]) * grip), (q[o + 2] += (p[o + 2] - q[o + 2]) * grip));
    }
    if (this.wait > 0) this.wait--;
    else if (hit > 1.1) ((this.thud = min(1.5, hit / 3.4)), (this.wait = 13));
    this.walls();
    // Gövdenin ortası kişinin yerinden ayrılmaz.
    const cx = (p[0] + p[3] + p[6] + p[9]) * 0.25 * 0.09,
      cz = (p[2] + p[5] + p[8] + p[11]) * 0.25 * 0.09;
    for (let o = 0; o < N * 3; o += 3) ((p[o] -= cx), (q[o] -= cx), (p[o + 2] -= cz), (q[o + 2] -= cz));
    this.calm = stir < 0.03 ? this.calm + 1 : 0;
  }
  /** Hızla giderken gövde gittiği yöne tekerlenir; yavaşladıkça dönmesi de durur. */
  roll() {
    const { p, q, speed } = this,
      low = p[1] + p[4] + p[7] + p[10] < 2.6; // yere yakınken
    if (speed < 1.2 || (this.kind === 2 && !low)) return;
    let cx = 0,
      cy = 0,
      cz = 0,
      vx = 0,
      vy = 0,
      vz = 0;
    for (let o = 0; o < N * 3; o += 3) ((cx += p[o]), (cy += p[o + 1]), (cz += p[o + 2]), (vx += p[o] - q[o]), (vy += p[o + 1] - q[o + 1]), (vz += p[o + 2] - q[o + 2]));
    ((cx /= N), (cy /= N), (cz /= N), (vx /= N), (vy /= N), (vz /= N));
    const l = hypot(vx, vz);
    if (l < 0.004) return;
    // dönme ekseni gidiş yönüne diktir
    const ux = vx / l,
      uz = vz / l,
      w = min(13, speed / 0.46) * STEP,
      k = this.kind === 3 ? 0.13 : 0.05;
    for (let o = 0; o < N * 3; o += 3) {
      const ahead = (p[o] - cx) * ux + (p[o + 2] - cz) * uz,
        high = p[o + 1] - cy,
        go = w * high,
        fall = -w * ahead;
      ((q[o] -= (vx + go * ux - (p[o] - q[o])) * k), (q[o + 1] -= (vy + fall - (p[o + 1] - q[o + 1])) * k), (q[o + 2] -= (vz + go * uz - (p[o + 2] - q[o + 2])) * k));
    }
  }
  /** Dizler geriye bükülmez, bacak sırta katlanmaz. */
  limits() {
    const { p } = this;
    this.frame();
    for (let k = 0; k < 2; k++) {
      const h = (HIP + k) * 3,
        n = (KNEE + k) * 3,
        f = (FOOT + k) * 3;
      // öne doğru payı: arkanın tersi
      const bend = -((p[n] - (p[h] + p[f]) / 2) * back.x + (p[n + 1] - (p[h + 1] + p[f + 1]) / 2) * back.y + (p[n + 2] - (p[h + 2] + p[f + 2]) / 2) * back.z);
      if (bend < 0.015) this.shove(n, -(0.015 - bend) * 0.45, f, h);
      const reach = -((p[n] - p[h]) * back.x + (p[n + 1] - p[h + 1]) * back.y + (p[n + 2] - p[h + 2]) * back.z);
      if (reach < -0.15) this.shove(n, -(-0.15 - reach) * 0.4, h, h);
    }
  }
  shove(n, d, a, b) {
    const { p } = this;
    for (const [o, k] of [[n, 1], [a, -0.3], [b, -0.3]]) ((p[o] += back.x * d * k), (p[o + 1] += back.y * d * k), (p[o + 2] += back.z * d * k));
  }
  /** Kol ya da bacak duvarın içine girmez. */
  walls() {
    const { p, q, at, size, solid } = this;
    if (!solid) return;
    for (let i = 0; i < N; i++) {
      const o = i * 3;
      if (solid(at.x + p[o] * size, at.z + p[o + 2] * size)) ((p[o] = q[o] *= 0.985), (p[o + 2] = q[o + 2] *= 0.985));
    }
  }
  /** Gövdenin eksenleri: up kalçadan omuza, right sağı, back sırtı */
  frame() {
    const { p } = this;
    up.set(p[6] + p[9] - p[0] - p[3], p[7] + p[10] - p[1] - p[4], p[8] + p[11] - p[2] - p[5]).normalize();
    right.set(p[3] - p[0] + p[9] - p[6], p[4] - p[1] + p[10] - p[7], p[5] - p[2] + p[11] - p[8]);
    right.addScaledVector(up, -right.dot(up)).normalize();
    back.crossVectors(right, up);
  }
  /** Kalkarken dönülecek yön: sırtüstü yatan ayaklarına, yüzüstü yatan başına doğru doğrulur. */
  facing() {
    this.frame();
    const s = back.y < 0 ? -1 : 1;
    return Math.atan2(up.x * s, -up.z * s);
  }
  /** Eklemlere yazar. yaw: kişinin grubunun dönüşü (rotation.y), w: 1 bütünüyle savrulan gövde, 0 ayaktaki duruş */
  apply(yaw, w) {
    const { p, rig } = this,
      { hips, chest, head, arms, elbows, thighs, knees, shoulder } = rig;
    this.frame();
    qBody.setFromRotationMatrix(m4.makeBasis(right, up, back));
    qYaw.setFromAxisAngle(UP, -yaw);
    v0.set((p[0] + p[3]) / 2, (p[1] + p[4]) / 2, (p[2] + p[5]) / 2).applyQuaternion(qYaw);
    hips.position.lerp(v0, w);
    hips.quaternion.slerp(qLimb.multiplyQuaternions(qYaw, qBody), w);
    chest.quaternion.slerp(NONE, w);
    qInv.copy(qBody).invert();
    const limb = (joint, low, from, mid, to, rest) => {
      v0.set(p[mid * 3] - p[from * 3], p[mid * 3 + 1] - p[from * 3 + 1], p[mid * 3 + 2] - p[from * 3 + 2]).applyQuaternion(qInv).normalize();
      qLimb.setFromUnitVectors(v1.copy(low.position).normalize(), v0);
      v0.set(p[to * 3] - p[mid * 3], p[to * 3 + 1] - p[mid * 3 + 1], p[to * 3 + 2] - p[mid * 3 + 2]).applyQuaternion(qInv).applyQuaternion(qLow.copy(qLimb).invert()).normalize();
      qLow.setFromUnitVectors(v1.copy(rest).normalize(), v0);
      joint.quaternion.slerp(qLimb, w);
      low.quaternion.slerp(qLow, w);
    };
    for (let k = 0; k < 2; k++) {
      arms[k].position.lerp(shoulder[k], w);
      limb(arms[k], elbows[k], SHO + k, ELB + k, HAND + k, PALM[k]);
      limb(thighs[k], knees[k], HIP + k, KNEE + k, FOOT + k, SOLE);
    }
    if (head) {
      v0.set(p[12] - (p[6] + p[9]) / 2, p[13] - (p[7] + p[10]) / 2, p[14] - (p[8] + p[11]) / 2)
        .applyQuaternion(qInv)
        .normalize();
      head.quaternion.slerp(qLimb.setFromUnitVectors(NECK, v0), w);
    }
  }
}

/** Noktaların arasındaki boylar: [a, b, en az, en çok] dörtlüleri. Gövde katıdır, eklemler belli bir açıdan fazla katlanmaz. */
const shapes = new WeakMap();
function shapeOf(rig) {
  if (shapes.has(rig)) return shapes.get(rig);
  const at = [],
    hip = 0.91;
  for (let k = 0; k < 2; k++) {
    const h = rig.thighs[k].position,
      s = rig.shoulder[k],
      e = rig.elbows[k].position,
      n = rig.knees[k].position;
    at[HIP + k] = new Vector3(h.x, hip, 0);
    at[SHO + k] = new Vector3(s.x, hip + s.y, s.z);
    at[ELB + k] = at[SHO + k].clone().add(e);
    at[HAND + k] = at[ELB + k].clone().add(PALM[k]);
    at[KNEE + k] = at[HIP + k].clone().add(n);
    at[FOOT + k] = at[KNEE + k].clone().add(SOLE);
  }
  at[HEAD] = new Vector3(0, hip + 0.811, -0.028);
  const out = [],
    far = (a, b) => at[a].distanceTo(at[b]),
    bar = (a, b) => out.push(a, b, far(a, b), far(a, b)),
    room = (a, b, least, most = 9) => out.push(a, b, least, most);
  for (const [a, b] of [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2], [4, 2], [4, 3]]) bar(a, b);
  for (let k = 0; k < 2; k++) {
    (bar(SHO + k, ELB + k), bar(ELB + k, HAND + k), bar(HIP + k, KNEE + k), bar(KNEE + k, FOOT + k));
    room(HEAD, HIP + k, far(HEAD, HIP + k) * 0.9, far(HEAD, HIP + k));
    room(SHO + k, HAND + k, 0.24);
    room(HIP + k, FOOT + k, 0.4);
    room(SHO + k, KNEE + k, 0.46);
    room(SHO + k, FOOT + k, 0.6);
    room(HEAD, HAND + k, 0.2);
    room(HEAD, KNEE + k, 0.42);
    room(HIP + k, ELB + k, 0.24);
    room(HIP + 1 - k, ELB + k, 0.3);
    room(SHO + 1 - k, ELB + k, 0.27);
    room(HIP + k, HAND + k, 0.17);
  }
  room(KNEE, KNEE + 1, 0.15);
  room(FOOT, FOOT + 1, 0.14);
  room(HAND, HAND + 1, 0.12);
  shapes.set(rig, out);
  return out;
}

/**
 * Yerdeki kişinin karesi. b: çizim kaydı (içinde b.rag durur), human: modeli, at: grubu (konum ve dönüş), p: { down, dd, fd, fs, fu, fk, dead }
 * Dönen: { lie: yerde olma 0–1, rise: kalkışın ilerlemesi, rag, yaw } – act() bunları kullanır; fresh: yeni düştü, rest: kıpırdamadan yatıyor.
 */
const still = { lie: 0, rise: 0, rag: null, yaw: 0 };
export function falling(b, human, at, p, dt, solid, thud) {
  if (!p.down) {
    b.rag = null;
    b.fell = 0;
    return still;
  }
  // Yeni düşme: sayaç yükseldiyse kalkar kalkmaz yeniden vurulmuştur (arkadaşın sayacı birkaç adım oynar).
  const fresh = !b.rag || p.down > b.fell + 25;
  if (fresh) {
    b.rag = new Ragdoll(human, at.position, p, solid);
    b.rose = false;
    const past = p.dd - p.down;
    if (past > 24) b.rag.skip(past);
  }
  b.fell = p.down;
  b.rag.update(at.position, dt);
  if (b.rag.thud) {
    thud?.(b.rag.thud);
    b.rag.thud = 0;
  }
  const up = p.dead || p.down >= RISE ? 0 : 1 - p.down / RISE;
  if (up && !b.rose) {
    b.rose = true;
    at.rotation.y = -b.rag.facing();
  }
  return { lie: 1 - soft(up * 1.12), rise: up, rag: b.rag, yaw: at.rotation.y, fresh, rest: b.rag.calm > 12 };
}
