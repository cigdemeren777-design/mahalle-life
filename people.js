// Kişilerin modeli: baş, yüz, saç, gövde, giysi.
import { SphereGeometry, Color, CatmullRomCurve3, Group, Mesh, PlaneGeometry, Quaternion, TubeGeometry, Vector3, MeshBasicMaterial, OctahedronGeometry } from "./three.module.min.js";
import { COATS } from "./closet.js";
import { box, ball, rod, sprintOf, gait, mergeGeometries, headGeometry, addMouth, faceFront, torsoGeometry, limb, PI, unitBox, group, part, rbox, bake, gearMat, tinyBall, uniformMat, addUniform, makePistol, makeGun } from "./kit.js";
import { personLook } from "./look.js";
import { buildHero } from "./hero.js";

/** Kübra ve kızıl motoru */
function makeKubra(n) {
  let c = makePerson(n, 0x221c22, !1, 2, !1, !1, !1, "kubra");
  return (c.scale.set(0.95, 0.945, 0.95), c);
}
/** Başın yere düşen gölgesi: aynı boyda bir yumurta yeter. */
function headShadow(geometry) {
  geometry.computeBoundingBox();
  let { min: q, max: v } = geometry.boundingBox;
  return new SphereGeometry(1, 10, 7)
    .scale((v.x - q.x) * 0.53, (v.y - q.y) * 0.53, (v.z - q.z) * 0.53)
    .translate((v.x + q.x) / 2, (v.y + q.y) / 2, (v.z + q.z) / 2);
}
var HERO_STYLE = 14,
  KUBRA_STYLE = 15, // oyuncu Kübra olarak oynuyor
  STYLES = 16;
/** Siyah mont oyuncuda lacivert, Kübra’da bordodur; öteki renkler dolaptaki gibi kalır. */
function heroCloth(hero, color) {
  let c = "#" + new Color(color).getHexString();
  return c === COATS[5] || c === "#221c22" ? (hero === "kubra" ? "#74172a" : "#18213b") : c;
}
function addHelmet(g) {
  (ball(g, 12895425, 0, 0.016, 0, 0.152, 0.171, 0.169),
    ball(g, 2434090, 0, -0.05, 0, 0.154, 0.103, 0.176),
    ball(g, 2305851, 0, 0.004, -0.084, 0.149, 0.098, 0.121),
    ball(g, 10362915, 0, 0.019, 0, 0.037, 0.173, 0.17),
    box(g, 15326137, 0, 0.047, 0.166, 0.064, 0.017, 0.009));
  for (let _ of [-1, 1]) rod(g, 2237480, [_ * 0.136, 0.002, -0.047], [_ * 0.158, 0.002, -0.047], 0.035);
}
function makePerson(n, t, e = !1, i = 0, r = !1, s = !1, o = !1, job = "", hair = 0) {
  let a = [13471335, 12220754, 14921351, 13669230][i % 4],
    l = hair || [1381141, 3351326, 2104346, 1184020, 6112566][i % 5],
    // 14. tip oyuncunun, "kubra" hikâyenin kişisi: parçaları hero.js kurar, hareketler ortaktır
    hero = job[0] === "w" ? job : job === "kubra" || (i === KUBRA_STYLE && !s) ? "kubra" : i === HERO_STYLE && !s ? "ben" : "",
    c = group(n),
    h = group(c, 0, e ? 0.886 : 0.91, e ? 0.15 : 0),
    u = group(h),
    shoulder, // omuzların asıl yeri
    cap = null, // kaskı başının yerine geçer
    sneak;
  ((u.scale.x = hero ? 1 : ([0.97, 1.22, 0.94, 1.08, 0.96, 1.1][i] ?? 1)), (u.rotation.x = e ? -0.19 : 0));
  let x = [],
    m = [],
    d = [],
    M = [],
    g,
    y,
    fine = null;
  if (hero) {
    g = new Group();
    g.rotation.x = e ? 0.19 : 0;
    let rig = buildHero(hero, heroCloth(hero, t), { h, u, ride: e, tight: o, helmet: e && r }, { personLook, mergeGeometries, group });
    M = rig.arms;
    d = rig.elbows;
    x = rig.thighs;
    m = rig.knees;
    y = rig.head;
    c.userData.arms = M;
    c.userData.detail = rig.detail;
    c.userData.fists = rig.fists;
    c.userData.speak = rig.mouth && addMouth(rig.head, rig.mouth);
    if (rig.sway) c.userData.sway = () => rig.sway(x[0].rotation.x, x[1].rotation.x, m[0].rotation.x, m[1].rotation.x);
    if (y) y.rotation.x = g.rotation.x;
    else {
      cap = group(u, 0, 0.8, -0.03);
      cap.rotation.x = 0.19;
      cap.scale.set(1.2, 1.3, 1.25);
      addHelmet(cap);
      bake(cap);
    }
  } else {
  let f = new Color(t).multiplyScalar(1.4),
    p = part(u, torsoGeometry, f, 0, 0, 0);
  ((p.userData.fabric = !0),
    ball(u, 2106673, 0, 0.015, 0, 0.193, 0.104, 0.13),
    rod(u, a, [0, 0.54, 0], [0, 0.707, -0.015], 0.065),
    rod(u, t, [0, 0.563, 0.003], [0, 0.621, 0.008], 0.098));
  g = group(u, 0, 0.749, -0.028);
  let fineHead = null; // yalnızca yakında çizilen saç telleri
  if (
    ((g.rotation.x = e ? 0.19 : 0),
    (g.position.y = 0.811),
    g.scale.set([1.26, 1.52, 1.25, 1.37, 1.29, 1.41][i] ?? 1.28 + 0.052 * (i % 4), 1.39 + 0.037 * (i % 3), 1.42),
    (g.scale.x *= 0.94 / u.scale.x),
    (g.scale.y *= 0.9),
    (g.scale.z *= 0.92),
    rod(u, a, [0, 0.58, 0], [0, 0.765, -0.014], 0.068),
    ball(u, t, 0, 0.51, 0.12, 0.178, 0.141, 0.113),
    ball(u, new Color(t).multiplyScalar(0.52), 0, 0.57, 0.11, 0.158, 0.098, 0.1),
    e && r)
  ) {
    addHelmet(g);
  } else {
    let _ = i % 6,
      T = _ === 1 || _ === 5 || !!job,
      E = _ === 4 && !hair ? 5452321 : l;
    for (let v of [-1, 1])
      (ball(g, a, v * 0.093, -0.017, 0.001, 0.016, 0.034, 0.021),
        ball(g, 9852475, v * 0.104, -0.016, -0.004, 0.006, 0.022, 0.012),
        ball(g, a, v * 0.106, -0.024, -0.011, 0.005, 0.01, 0.007));
    T || ball(g, E, 0, 0.09, 0.016, 0.094, 0.074, 0.116);
    if (!s && !e && !T) {
      fineHead = group(u);
      (fineHead.position.copy(g.position), fineHead.rotation.copy(g.rotation), fineHead.scale.copy(g.scale));
    }
    let w = new SphereGeometry(1, 7, 5),
      R = s ? 42 : 104;
    for (let v = 0; !T && v < R; v++) {
      let b = v * 2.4 + i,
        P = Math.sqrt(v / R),
        B = Math.cos(b),
        L = _ === 2 ? 0.067 : 0.022,
        D = 0.095 + 0.06 * Math.sqrt(1 - P * P) - 0.014 * B + 0.008 * Math.sin(v * 29),
        k = part(
          v % 5 > 1 ? fineHead || g : g,
          w,
          new Color(E).multiplyScalar(0.72 + 0.28 * (v % 4)),
          0.092 * P * Math.sin(b),
          D,
          0.009 - 0.116 * P * B,
          0.019,
          L,
          0.023,
        );
      ((k.rotation.z = Math.sin(v) * 0.86),
        (k.rotation.x = B * 0.6),
        _ === 2 && v % 3 === 0 && part(g, w, E, 0.093 * Math.sin(b), 0.044, 0.052 - 0.067 * B, 0.025, 0.109, 0.038));
    }
    if (!s && !T)
      for (let v = 0; v < 68; v++) {
        let b = v * 2.4,
          P = Math.sqrt(v / 68),
          B = Math.cos(b),
          L = [];
        for (let D = 0; D <= 9; D++) {
          let k = D * 0.67 + v;
          L.push(
            new Vector3(
              0.094 * P * Math.sin(b) + 0.013 * Math.sin(k),
              0.106 + 0.065 * Math.sqrt(1 - P * P) - B * 0.017 + 0.012 * Math.cos(k) + 0.008 * Math.sin(v),
              0.002 - 0.119 * P * B + 0.003 * D,
            ),
          );
        }
        part(
          fineHead || g,
          new TubeGeometry(new CatmullRomCurve3(L), 10, 0.0035, 4),
          new Color(E).multiplyScalar(1.5 + (v % 5)),
          0,
          0,
          0,
        );
      }
    for (let v = 0; v < 18; v++) {
      let b = (v / 17) * 2 - 1;
      part(u, tinyBall, 12957334, b * 0.093, 0.48 + 0.116 * b * b, -0.144 + 0.055 * b * b, 0.005, 0.006, 0.004);
    }
    for (let v of [-1, 1]) {
      let b = box(u, new Color(t).multiplyScalar(0.65), v * 0.073, 0.59, -0.086, 0.084, 0.078, 0.035);
      b.rotation.z = v * 0.53;
    }
    box(u, 4275767, 0, 0.295, -0.141, 0.012, 0.55, 0.009);
  }
  for (let _ of [-1, 1]) {
    let T = group(h, _ * 0.202 * u.scale.x, 0.518, e ? -0.098 : 0),
      E = group(h, 0.127 * _, 0, 0);
    (M.push(T), x.push(E));
    let w = [_ * 0.055, -0.277, e ? -0.171 : 0.039],
      R = e ? [_ * (0.298 - 0.202 * u.scale.x), -0.259, -0.574] : [_ * 0.083, -0.556, -0.064];
    (limb(T, [0, 0.018, 0], w, 0.077, 0.067, f), ball(T, t, 0, 0, 0, 0.075, 0.07, 0.08));
    let v = e ? T : new Group(),
      b = e ? R : R.map((O, it) => O - w[it]),
      P = e ? w : [0, 0, 0];
    (limb(v, P, b, 0.071, 0.049, f), ball(T, t, ...w, 0.066, 0.067, 0.067));
    let [B, L, D] = b,
      k = e ? 3680551 : a;
    if (e) {
      ball(v, k, B, L - 0.019, D, 0.061, 0.047, 0.053);
      for (let O = -1.5; O <= 1.5; O++)
        rod(v, 2498333, [B + O * 0.023, L - 0.012, D - 0.043], [B + O * 0.023, L - 0.061, D - 0.035], 0.012);
    } else ball(v, k, B, L - 0.029, D, 0.029, 0.052, 0.044);
    if (!s && !e) {
      for (let O = 0; O < 4; O++) {
        let it = D + (O - 1.5) * 0.018,
          st = [0.098, 0.107, 0.104, 0.091][O];
        (rod(v, k, [B, L - 0.046, it], [B - _ * 0.009, L - st, it + 0.006], 0.009),
          ball(v, k, B - _ * 0.009, L - st, it + 0.006, 0.009, 0.011, 0.009));
      }
      rod(v, k, [B, L - 0.018, D - 0.026], [B - _ * 0.022, L - 0.062, D - 0.05], 0.014);
    }
    let V = e ? [_ * (o ? 0.036 : 0.128), o ? -0.078 : -0.109, o ? -0.369 : -0.335] : [0, -0.421, -0.034],
      K = e ? (o ? [_ * 0.003, -0.396, -0.247] : [_ * 0.088, -0.412, -0.08]) : [0, -0.805, 0.02];
    (limb(E, [0, 0.026, 0], V, 0.103, 0.085, 5461349, !0), ball(E, 1644835, ...V, 0.083, 0.084, 0.084));
    let Z = e ? E : new Group(),
      dt = e ? K : K.map((O, it) => O - V[it]);
    limb(Z, e ? V : [0, 0, 0], dt, 0.085, 0.066, 5461349, !0);
    let [mt, gt, F] = dt;
    if (
      (rbox(Z, job ? 0x14161b : i % 3 === 1 ? 5785144 : 15065042, mt, gt - 0.023, F - 0.049, 0.149, 0.122, 0.272),
      rbox(Z, job ? 0x0a0b0e : 14339512, mt, gt - 0.086, F - 0.049, 0.154, 0.029, 0.274),
      !s)
    )
      for (let O = 0; O < 4; O++)
        rod(
          Z,
          job ? 0x24272e : 11971740,
          [mt - 0.038, gt + 0.03, F - 0.012 - O * 0.021],
          [mt + 0.038, gt + 0.03, F - 0.026 - O * 0.021],
          0.005,
        );
    for (let O of job ? [] : [-0.018, 0.018]) {
      let st = ($, N) => [$[0] + _ * N, $[1], $[2] + O];
      (rod(T, 16249831, st([0, 0, 0], 0.076), st(w, 0.067), 0.008),
        rod(v, 16249831, st(P, 0.067), st(b, 0.049), 0.008),
        rod(E, 16249831, st([0, 0, 0], 0.1), st(V, 0.085), 0.009),
        rod(Z, 16249831, st(e ? V : [0, 0, 0], 0.085), st(dt, 0.065), 0.009));
    }
    if (
      (e || (box(Z, 3420471, mt, gt - 0.017, F + 0.081, 0.11, 0.052, 0.016), bake(Z), Z.position.set(...V), m.push(Z)),
      s && i % 4 === 3 && _ === 1)
    ) {
      for (let O of [-1, 1]) rod(v, 7689268, b, [b[0] + O * 0.04, b[1] - 0.157, b[2]], 0.006);
      (box(v, 12553811, b[0] + 0.047, b[1] - 0.298, b[2], 0.167, 0.29, 0.238),
        box(v, 9330746, b[0] + 0.047, b[1] - 0.16, b[2], 0.141, 0.012, 0.213));
    }
    (e || (bake(v), v.position.set(...w), d.push(v)), bake(T), bake(E), e || (E.add(Z), T.add(v)));
  }
  job && addUniform(u, g);
  if (i % 3 !== 1 && !(e && r) && !job) {
    let _ = i % 2 ? 14212066 : 16105054;
    for (let T = -8; T <= 8; T++) {
      let E = T / 8;
      part(u, tinyBall, _, 0.117 * E, 0.414 + 0.157 * Math.abs(E) ** 1.7, -0.158 + 0.095 * E * E, 0.009, 0.012, 0.009);
    }
    box(u, _, 0, 0.397, -0.161, 0.024, 0.032, 0.009);
  }
  fineHead && u.remove(fineHead);
  bake(u);
  u.children[0].userData.shadowShape = torsoGeometry;
  if (fineHead) {
    fine = group(u);
    fine.add(fineHead);
    bake(fine);
    fine.children[0].material = gearMat;
    fine.children[0].userData.noShadow = !0;
  }
  if (job)
    for (let q of [1, -1]) {
      let b = new Mesh(new PlaneGeometry(q > 0 ? 0.27 : 0.17, q > 0 ? 0.093 : 0.058), uniformMat(job));
      (b.position.set(0, q > 0 ? 0.43 : 0.36, q > 0 ? 0.172 : -0.186), (b.rotation.y = q > 0 ? 0 : PI), u.add(b));
    }
  }
  let hand = s && i % 4 === 3 ? 0 : 1,
    // elde taşınanlar: jop, telefon
    baton = null,
    phone = null;
  if (!e) {
    if (job === "polis") {
      baton = group(d[1], 0.028, -0.292, -0.1);
      rod(baton, 0x0c0d11, [0, 0.03, 0.09], [0, -0.055, -0.5], 0.0175);
      rod(baton, 0x2a2d35, [0, 0.032, 0.1], [0, 0.0, -0.1], 0.021);
      rod(baton, 0x8d939e, [0, 0.001, -0.1], [0, -0.0005, -0.112], 0.024);
      bake(baton);
      baton.children[0].material = gearMat;
    }
    // sağ elinde poşet olan telefonu sol eliyle tutar
    phone = group(d[hand], 0.02, -0.315, -0.13);
    rbox(phone, 0x101217, 0, 0, 0, 0.074, 0.012, 0.15);
    part(phone, unitBox, 0x9fd4ff, 0, -0.0075, 0, 0.064, 0.003, 0.136);
    bake(phone);
    phone.children[0].material = gearMat;
    phone.visible = !1;
    let blade = null;
    c.userData.arm = (on) => {
      if (!blade && on) {
        blade = group(d[1], 0.02, -0.302, -0.07);
        (rod(blade, 0x20160f, [0, 0.012, 0.07], [0, -0.004, -0.05], 0.0165),
          box(blade, 0xb8a06a, 0, -0.005, -0.056, 0.022, 0.05, 0.012),
          box(blade, 0xdfe6ec, 0, -0.012, -0.16, 0.006, 0.034, 0.2),
          (box(blade, 0xdfe6ec, 0, -0.016, -0.268, 0.005, 0.022, 0.05).rotation.x = -0.22),
          box(blade, 0xffffff, 0, -0.03, -0.16, 0.003, 0.004, 0.2));
        bake(blade);
        blade.children[0].material = gearMat;
        blade.children[0].castShadow = !1;
        blade.children[0].userData.noShadow = !0;
      }
      if (blade) blade.visible = on;
    };
    // elde tabanca: type -1 yok, 0 Efe 6, 1 Poyraz 12
    let guns = [null, null];
    c.userData.gun = (type, ready) => {
      if (ready || (type >= 0 && !guns[type])) guns[Math.max(0, type)] = makePistol(d[1], Math.max(0, type));
      guns.forEach((g, k) => g && (g.visible = k === type));
      baton && (baton.visible = type < 0);
    };
    /** Tabancayı iki elle tutuş; act() ardından çağrılır. w: elde, up: nişanda (0 göğüste), pitch: yukarı açı, kick: tepme, load: şarjör. */
    let tip = [-0.028, 0.028].map((x) => new Vector3(x, -0.36, -0.11)),
      [sh, el, to, pole, dir] = Array.from({ length: 5 }, () => new Vector3()),
      [q0, q1, q2] = Array.from({ length: 3 }, () => new Quaternion());
    // omuz ve dirseği, el verilen noktaya gelecek kadar büker; dirsek aşağı ve dışa bakar
    let grab = (k, x, y0, z, w) => {
      let up = d[k].position.length(),
        low = tip[k].length();
      sh.addVectors(h.position, M[k].position);
      to.set(x, y0, z).sub(sh);
      let far = Math.min(up + low - 0.004, Math.max(Math.abs(up - low) + 0.02, to.length()));
      dir.copy(to).normalize();
      pole.set(k ? 0.45 : -0.45, -1, 0.1);
      pole.addScaledVector(dir, -pole.dot(dir)).normalize();
      let c1 = Math.max(-1, Math.min(1, (up * up + far * far - low * low) / (2 * up * far)));
      el.copy(dir).multiplyScalar(up * c1).addScaledVector(pole, up * Math.sqrt(1 - c1 * c1));
      q0.setFromUnitVectors(pole.copy(d[k].position).normalize(), sh.copy(el).normalize());
      to.copy(dir).multiplyScalar(far).sub(el).applyQuaternion(q1.copy(q0).invert()).normalize();
      q1.setFromUnitVectors(pole.copy(tip[k]).normalize(), to);
      M[k].quaternion.slerp(q0, w);
      d[k].quaternion.slerp(q1, w);
    };
    c.userData.hold = (w, up, pitch = 0, kick = 0, load = 0, bow = 0) => {
      if (w < 0.01) return;
      let mix = (v, t, k) => v + (t - v) * k,
        a = up * (1 - 0.6 * load),
        t = pitch * up + 0.1 * kick,
        // göğüs hizasından nişan hizasına
        x = mix(0.1, 0.055, a),
        r = mix(0.36, 0.56 - 0.05 * kick, a),
        // bow: gövde eğikse (çömelmiş, köşeden uzanmış) tabanca omuzlarla birlikte gider
        y0 = mix(1.44, h.position.y + (M[0].position.y + M[1].position.y) / 2 + 0.012, bow),
        drop = mix(0.3, 0.035, a),
        hy = y0 - drop * Math.cos(t) + r * Math.sin(t),
        hz = -0.02 - r * Math.cos(t) - drop * Math.sin(t) + bow * M[1].position.z;
      x += bow * (M[0].position.x + M[1].position.x) * 0.5;
      u.rotation.y = mix(u.rotation.y, 0, w);
      u.rotation.z = mix(u.rotation.z, 0, w * (1 - bow));
      u.rotation.x = mix(u.rotation.x, -0.05 * up + 0.03 * kick, w * (1 - bow));
      grab(1, x, hy, hz, w);
      grab(0, mix(x - 0.052, -0.13, load), mix(hy - 0.022, 1.02, load), mix(hz + 0.012, -0.16, load), w);
      // namlu, kol nasıl bükülürse bükülsün nişan yönüne bakar
      let g = guns.find((v) => v?.visible);
      if (g) g.quaternion.copy(q2.multiplyQuaternions(M[1].quaternion, d[1].quaternion).invert()).multiply(q1.setFromAxisAngle(pole.set(1, 0, 0), t + 0.16 * kick - 0.42 * (1 - a) + 0.05 * up));
      y && (y.rotation.x = mix(y.rotation.x, pitch * 0.55, w));
    };
    // 0: uç yukarı, 1: uç kolun doğrultusunda ileri
    c.userData.aimBlade = (k) => blade && (blade.rotation.x = -1.42 * k);
  }
  return (
    hero ||
      (e && r) ||
      ((y = headGeometry(i, a, s, hair)),
      y.position.copy(g.position),
      y.rotation.copy(g.rotation),
      y.scale.copy(g.scale),
      u.add(y)),
    !hero && y && (y.userData.shadowShape = headShadow(y.geometry)),
    !hero && y && (c.userData.speak = addMouth(y, { x: 0, y: -0.071, z: faceFront(y.geometry, -0.071), w: 0.022 })),
    // Uzakta sade baş ve saç yeter; üçgen sayısı yarıya iner.
    fine &&
      ((c.userData.near = !0),
      (c.userData.detail = (on) => {
        if (on === c.userData.near) return;
        c.userData.near = on;
        c.userData.heads ??= [y.geometry, headGeometry(i, a, !0, hair).geometry];
        fine.visible = on;
        y.geometry = c.userData.heads[on ? 0 : 1];
      })),
    (c.userData.dismount = (_, T) => {
      let E = T < 0 ? 1 : 0,
        w = 1 - E,
        R = Math.sin(Math.PI * _);
      ((h.position.y = 0.91 + 0.123 * R),
        (u.rotation.x = -0.28 * (1 - _) - 0.14 * R),
        (u.rotation.z = -T * 0.14 * R),
        (x[w].rotation.z = T * 0.57 * (1 - _)),
        x[E].rotation.set(0.68 * (1 - _) - 1.73 * R, 0, -T * (0.34 * (1 - _) + 0.6 * R)),
        (m[E].rotation.x = -1.13 * (1 - _)),
        (m[w].rotation.x = -0.64 * (1 - _)),
        M.forEach((v, b) => {
          ((v.rotation.x = 0.95 * (1 - _)),
            (v.rotation.z = (b ? 1 : -1) * 0.25 * R),
            (d[b].rotation.x = 0.24 * (1 - _)));
        }));
    }),
    (shoulder = M.map((q) => q.position.clone())),
    (c.userData.rig = { head: y, arms: M, elbows: d, thighs: x, knees: m, hips: h, chest: u, shoulder, fine }),
    // motorda: virajda başını ufka göre dik tutar ve gideceği yere bakar, gövdesini içeri verir
    e &&
      (c.userData.ride = (lean, yaw) => {
        let top = y || cap || g; // g: kasklı sıradan tiplerde kaskın kendisi
        u.rotation.z = lean * 0.13;
        top.rotation.z = -lean * 0.52;
        top.rotation.y = -Math.max(-0.42, Math.min(0.42, yaw * 0.34));
      }),
    e ||
      ((c.userData.sit = () => {
        h.position.y = 0.56;
        x.forEach((b, P) => {
          b.rotation.x = 1.5;
          m[P].rotation.x = -1.54;
        });
      }),
      // Siper ve arama duruşları. Her biri 0–1 ağırlıkla karışır: çömelirken koşmaya, koşarken yaslanmaya yumuşak geçer.
      (sneak = (s, { arm, leg, still, time }) => {
        let { duck, lean, peek, dash, look, point, torch, side = 0, cower = 0, turn = 0 } = s,
          // gövde kalçadan eğilir, omuzlar da onunla gider (kollar kalçaya bağlıdır)
          bend = (f, r = 0) => {
            u.rotation.x -= f;
            u.rotation.z += r;
            M.forEach((q, i) => {
              q.position.z -= 0.52 * Math.sin(f);
              q.position.y -= 0.52 * (1 - Math.cos(f)) - (i ? 0.2 : -0.2) * Math.sin(r);
              q.position.x -= 0.52 * Math.sin(r);
            });
          };
        if (duck > 0.01) {
          // bir diz yerde, öbürü göğse çekili; yaya ellerini başının üstüne kapatır, tayfa önündekine tutunur
          let q = 0.02 * Math.sin(time * 3.1);
          (leg(0, 1.78, -2.3, duck), leg(1, 0.72, -2.2, duck));
          h.position.y += (0.44 - h.position.y) * duck;
          bend((0.62 + 0.2 * cower + q) * duck);
          (arm(0, 0.98 + 1.5 * cower, 0.1, 0.12 - 0.5 * cower, 0.62 + 1.3 * cower, duck), arm(1, 0.62 + 1.86 * cower, -0.1, -0.08 + 0.46 * cower, 1.25 + 0.7 * cower, duck));
          y && (y.rotation.x += (0.42 - 0.72 * cower) * duck);
        }
        if (lean > 0.01) {
          // duvara yaslanmış: dizler kırık, duvar tarafındaki el duvarda
          let w = side < 0 ? 0 : 1,
            o = w ? 1 : -1;
          (leg(0, 0.34, -0.52, lean * still), leg(1, 0.02, -0.46, lean * still));
          h.position.y -= 0.06 * lean;
          h.position.x += 0.05 * o * lean;
          bend(0.12 * lean, -0.05 * o * lean);
          (arm(w, 0.5, 0, 0.62 * o, 1.05, lean), arm(1 - w, 0.72, 0, 0.16 * o, 1.75, lean));
        }
        if (peek > 0.01) {
          if (side) {
            // köşeden: gövde duvarın dışına yatar
            (leg(side < 0 ? 1 : 0, 0.2, -0.3, peek * still), bend(0.16 * peek, 0.3 * side * peek));
            h.position.x -= 0.1 * side * peek;
            arm(side < 0 ? 0 : 1, 0.75, 0, side < 0 ? -0.35 : 0.35, 1.1, peek);
          } else {
            // alçak siperin üstünden: yarı doğrulur, elleri siperin üstünde
            (leg(0, 1, -1.25, peek * still), leg(1, 0.16, -0.95, peek * still));
            h.position.y -= 0.15 * peek;
            bend(0.34 * peek);
            (arm(0, 0.95, 0.1, 0.04, 0.85, peek), arm(1, 0.95, -0.1, -0.04, 0.85, peek));
            y && (y.rotation.x += 0.24 * peek);
          }
        }
        if (dash > 0.01) {
          // başını eğip koşar; yaya elleriyle başını korur
          h.position.y -= 0.09 * dash;
          bend(0.5 * dash);
          y && (y.rotation.x += (0.3 - 0.42 * cower) * dash);
          cower && (arm(0, 2.3, 0.1, -0.36, 1.85, dash), arm(1, 2.3, -0.1, 0.36, 1.85, dash));
        }
        if (torch > 0.01) (arm(1, 1.12, -0.05, -0.06, 0.32, torch), (u.rotation.y += 0.1 * torch));
        else if (look > 0.01) {
          // eli alnında, sağa sola bakar
          arm(1, 1.78, -0.3, -0.34, 1.98, look);
          bend(0.07 * look);
        }
        if (point > 0.01) {
          (arm(1, 1.52 + 0.06 * Math.sin(time * 9), 0, -0.02, 0.06, point), (u.rotation.y += 0.2 * point));
          y && (y.rotation.y -= 0.12 * point);
        }
        if (turn && y) ((y.rotation.y -= 0.85 * turn), (u.rotation.y -= 0.16 * turn));
      }),
      // Kavga, düşme ve duygu hareketleri; her karede walk() ardından çağrılır.
      (c.userData.act = (p) => {
        h.quaternion.identity(); // yalnız savrulan gövde döndürür
        let { stance = 0, still = 1, mv = "", k = 0, guard = 0, hit = 0, hs = 1, lie = 0, rise = 0 } = p,
          { pose = "", time = 0, give = 0, blade = 0 } = p,
          mix = (v, to, w) => v + (to - v) * w,
          soft = (v) => ((v = Math.min(1, Math.max(0, v))), v * v * (3 - 2 * v)),
          arm = (q, sx, sy, sz, el, w = 1) => {
            let b = M[q].rotation;
            b.set(mix(b.x, sx, w), mix(b.y, sy, w), mix(b.z, sz, w));
            d[q].rotation.x = mix(d[q].rotation.x, el, w);
          },
          leg = (q, th, kn, w = 1) => {
            x[q].rotation.x = mix(x[q].rotation.x, th, w);
            m[q].rotation.x = mix(m[q].rotation.x, kn, w);
          };
        phone && (phone.visible = pose === "film" || pose === "call");
        for (let q of [...d, ...m]) q.rotation.y = q.rotation.z = 0;
        M.forEach((q, i) => ((q.position.x = shoulder[i].x), (q.position.y = shoulder[i].y)));
        c.userData.fists?.(blade > 0.1 || (stance > 0.3 && lie < 0.1) || !!mv);
        h.position.z = 0;
        u.position.z = 0;
        if (stance > 0.01) {
          let b = Math.sin(time * 7.5) * 0.035;
          leg(0, 0.36, -0.4, stance * still);
          leg(1, -0.2, -0.36, stance * still);
          h.position.y -= (0.05 + 0.4 * Math.abs(b)) * stance * still;
          u.rotation.x = mix(u.rotation.x, -0.17, stance);
          u.rotation.y = mix(u.rotation.y, 0.2, stance);
          arm(0, 0.92 + b, 0.12, 0.1, 1.72, stance);
          arm(1, 0.66 - b, -0.1, -0.08, 1.96, stance);
        }
        // bıçak elde: kol önde, dirsek kırık; yürürken de ucu ileri bakar
        if (blade > 0.01 && !mv) {
          (c.userData.aimBlade?.(0.3), arm(1, 0.72, -0.12, 0.05, 1.12, blade), arm(0, 0.55, 0.1, -0.16, 1.05, 0.55 * blade * still));
          u.rotation.y = mix(u.rotation.y, 0.16, blade * still);
        }
        if (baton && !mv && !pose) arm(1, 0.5 + 0.5 * M[1].rotation.x, 0, 0.06, 0.72, 0.8);
        if (p.sneak) sneak(p.sneak, { arm, leg, still, time });
        if (guard > 0.01) {
          arm(0, 1.14, 0.1, 0.26, 2.12, guard);
          arm(1, 1.14, -0.1, -0.26, 2.12, guard);
          u.rotation.x = mix(u.rotation.x, -0.26, guard);
          h.position.y -= 0.05 * guard;
          y && (y.rotation.x -= 0.24 * guard);
        }
        if (mv && k > 0 && k < 1) {
          let at = { sol: 0.35, sag: 0.38, kros: 0.41, tekme: 0.4, jop: 0.47, siyir: 0.5, savur: 10 / 28, capraz: 11 / 30, sapla: 17 / 42 }[mv] ?? 0.4,
            out = k < at ? soft(k / at) ** 1.4 : 1 - soft((k - at) / (1 - at)),
            load = k < at ? Math.sin((PI * k) / at) : 0;
          c.userData.aimBlade?.(mv === "sapla" ? 0.35 + 0.65 * out : mv === "savur" || mv === "capraz" ? 0.3 + 0.45 * Math.sin(PI * k) : 0.3);
          if (mv === "sol") {
            arm(0, 1.55, 0.05, 0.12, 0.06, out);
            M[0].position.z -= 0.15 * out;
            u.rotation.y -= 0.42 * out;
            u.rotation.x -= 0.1 * out;
            h.position.z -= 0.07 * out;
          } else if (mv === "sag") {
            arm(1, 0.35, 0, 0.12, 2.1, load * 0.7);
            arm(1, 1.57, -0.05, -0.14, 0.05, out);
            M[1].position.z -= 0.2 * out;
            M[0].position.z += 0.07 * out;
            u.rotation.y += 0.68 * out - 0.22 * load;
            u.rotation.x -= 0.16 * out;
            h.position.z -= 0.12 * out;
            leg(1, -0.42, -0.2, out * still);
          } else if (mv === "kros") {
            arm(0, 1.1, 0, -1.25, 1.5, load);
            arm(0, 1.62, 0.2, 0.5, 1.15, out);
            M[0].position.z -= 0.17 * out;
            u.rotation.y -= 0.85 * out - 0.5 * load;
            u.rotation.z += 0.12 * out;
            h.position.z -= 0.13 * out;
            h.position.y -= 0.07 * load;
          } else if (mv === "tekme") {
            let up = k < 0.2 ? soft(k / 0.2) : k > 0.75 ? soft((1 - k) / 0.25) : 1;
            leg(1, 1.66, -1.75 * (1 - out) - 0.05, up);
            leg(0, 0.08, -0.22, 0.9);
            u.rotation.x = mix(u.rotation.x, 0.42, out);
            u.rotation.y += 0.3 * out;
            arm(0, 0.8, 0, -0.35, 1.2, out);
            arm(1, 0.15, 0, 0.5, 0.9, out);
            h.position.z -= 0.13 * out;
          } else if (mv === "jop") {
            let raise = soft(k / (at * 0.7)) * (1 - soft((k - at * 0.72) / (at * 0.28)));
            let after = k > at ? 1 - soft((k - at) / (1 - at)) : soft((k - at * 0.72) / (at * 0.28));
            arm(1, 2.85, 0, 0.3, 1.25, raise);
            arm(1, 1.12, -0.1, -0.22, 0.12, after);
            M[1].position.z -= 0.17 * after;
            u.rotation.x += 0.16 * raise - 0.36 * after;
            u.rotation.y += -0.42 * raise + 0.5 * after;
            h.position.z -= 0.1 * after;
          } else if (mv === "savur" || mv === "capraz") {
            // yatay kesik: dıştan içe ya da içten dışa
            let s = mv === "savur" ? 1 : -1,
              go = k < at ? soft((k / at - 0.45) / 0.55) : 1,
              hold = k < at ? soft(k / (at * 0.45)) : 1 - soft((k - at) / (1 - at));
            arm(1, 1.38, 0, s * (1.02 - 1.75 * go) - 0.12, s > 0 ? 0.55 - 0.42 * go : 1.35 - 1.2 * go, hold);
            arm(0, 0.7, 0, -0.35, 1.35, hold * 0.8);
            u.rotation.y += s * (0.95 * go - 0.42) * hold;
            u.rotation.x -= 0.1 * hold;
            h.position.z -= 0.1 * go * hold;
            leg(s > 0 ? 1 : 0, 0.42, -0.3, hold * still);
          } else if (mv === "sapla") {
            (arm(1, -0.35, 0, 0.16, 1.75, load), arm(1, 1.46, -0.06, -0.12, 0.04, out));
            M[1].position.z -= 0.24 * out;
            arm(0, 0.4, 0, -0.4, 1.2, Math.max(load, out) * 0.8);
            u.rotation.y += 0.82 * out - 0.4 * load;
            u.rotation.x -= 0.2 * out;
            h.position.z -= 0.16 * out;
            h.position.y -= 0.05 * out;
            leg(1, 0.55, -0.4, out * still);
          } else if (mv === "siyir") {
            let q = Math.sin(PI * k);
            u.rotation.z = hs * 0.52 * q;
            u.rotation.x -= 0.24 * q;
            h.position.y -= 0.17 * q;
            h.position.x += -hs * 0.1 * q;
            leg(0, 0.62, -0.95, q * 0.8);
            leg(1, 0.34, -0.9, q * 0.8);
          }
        }
        if (hit > 0) {
          let q = Math.sin(Math.min(1, hit * 1.25) * PI * 0.5);
          u.rotation.x += 0.4 * q;
          u.rotation.y += hs * 0.5 * q;
          u.rotation.z += hs * 0.15 * q;
          h.position.y -= 0.06 * q;
          h.position.z += 0.06 * q;
          if (y) ((y.rotation.x += 0.22 * q), (y.rotation.y += hs * 0.6 * q));
          arm(0, 0.35, 0, -0.5, 0.6, q * 0.7);
          arm(1, 0.35, 0, 0.5, 0.6, q * 0.7);
        }
        if (give > 0.01) {
          let b = 0.03 * Math.sin(time * 9);
          (arm(0, 2.05 + b, 0, -0.42, 1.25, give), arm(1, 2.05 - b, 0, 0.42, 1.25, give));
          y && (y.rotation.x -= 0.16 * give);
        }
        if (pose === "rage") {
          arm(1, 2.2 + 0.13 * Math.sin(time * 15), 0, 0.28, 0.85 + 0.32 * Math.sin(time * 15 + 1));
          arm(0, 1.42, 0, 0.06 + 0.12 * Math.sin(time * 5), 0.12);
          u.rotation.x -= 0.13;
          y && (y.rotation.x += 0.06 * Math.sin(time * 11));
        } else if (pose === "film") arm(hand, 1.2, 0, hand ? -0.32 : 0.32, 0.96);
        else if (pose === "call") (arm(hand, 0.72, 0, hand ? 0.5 : -0.5, 2.36), y && (y.rotation.z = hand ? -0.1 : 0.1));
        else if (pose === "zeybek") {
          // kollar iki yana açık, ağır ağır dönen, diz kıran oyun
          let q = time * 2.1,
            dip = Math.max(0, Math.sin(q * 0.5)) ** 3;
          (arm(0, 0.34 + 0.12 * Math.sin(q), 0.3, -1.62 - 0.16 * Math.sin(q), 0.62), arm(1, 0.34 - 0.12 * Math.sin(q), -0.3, 1.62 - 0.16 * Math.sin(q), 0.62));
          (leg(0, 0.62 * Math.max(0, Math.sin(q)) + 0.5 * dip, -0.95 * Math.max(0, Math.sin(q)) - 0.9 * dip, 1), leg(1, 0.62 * Math.max(0, -Math.sin(q)) + 0.4 * dip, -0.95 * Math.max(0, -Math.sin(q)) - 0.8 * dip, 1));
          ((h.position.y -= 0.02 + 0.1 * dip), (u.rotation.z += 0.07 * Math.sin(q)), (u.rotation.y += 0.26 * Math.sin(q * 0.5)), y && (y.rotation.x -= 0.1));
        } else if (pose === "otur") {
          // arkasına yaslanmış, elleri dizinde; ara sıra çevresine bakar
          (leg(0, 1.5, -1.45), leg(1, 1.42, -1.5));
          (arm(0, 0.62, 0.1, -0.1, 0.5), arm(1, 0.58, -0.1, 0.1, 0.55));
          ((h.position.y -= 0.42), (u.rotation.x = 0.06), y && (y.rotation.y = 0.45 * Math.sin(time * 0.35) * Math.max(0, Math.sin(time * 0.13))));
        } else if (pose === "halay") {
          // omuz omuza: kollar yanındakinin omzunda, ayaklar davulla; tilt kaçıncı vuruşta olduğumuz
          let q = (p.tilt ?? time * 0.9) * PI,
            up = Math.abs(Math.sin(q)) ** 2,
            side = Math.sin(q * 0.5) > 0 ? 1 : 0;
          (arm(0, 0.5, 0.2, -1.5, 0.34), arm(1, 0.5, -0.2, 1.5, 0.34));
          (leg(side, 0.95 * up, -1.05 * up, 1), leg(1 - side, 0.1 * up, -0.26 * up, 1));
          ((h.position.y += 0.05 * Math.sin(q * 2 + 1.2) - 0.03), (u.rotation.x -= 0.05 + 0.09 * up), (u.rotation.z += 0.05 * Math.sin(q)), y && (y.rotation.x += 0.05 * Math.sin(q * 2)));
        } else if (pose === "comel") {
          // makasla çömelmiş: dizler kırık, eller önde kesiyor
          let q = Math.max(0, Math.sin(time * 5.2));
          (leg(0, 1.72, -2.2), leg(1, 0.62, -2.05));
          h.position.y -= 0.43;
          u.rotation.x -= 0.42;
          (arm(0, 0.98 - 0.12 * q, 0.2, 0.18, 0.5 + 0.2 * q), arm(1, 0.98 + 0.12 * q, -0.2, -0.18, 0.5 - 0.2 * q));
          y && (y.rotation.x -= 0.24);
        } else if (pose === "cuff") (arm(0, 1.16, 0.2, 0.16, 0.42), arm(1, 1.16, -0.2, -0.16, 0.42), (u.rotation.x -= 0.2));
        else if (pose === "topla") {
          // iki eliyle sırayla alıp göğsündeki çantaya doldurur
          let q = Math.sin(time * 8.5);
          (arm(0, 1.02 + 0.34 * q, 0.12, 0.12, 0.95 - 0.5 * q), arm(1, 1.02 - 0.34 * q, -0.12, -0.12, 0.95 + 0.5 * q));
          ((u.rotation.x -= 0.24), (u.rotation.y += 0.1 * q), y && (y.rotation.x -= 0.16));
        } else if (pose === "kurcala") {
          // eller göğüs hizasında kilitte, baş hafif eğik
          let q = 0.05 * Math.sin(time * 9) + 0.03 * Math.sin(time * 23);
          (arm(0, 0.98, 0.42, 0.06, 0.92), arm(1, 1.04 + q, -0.42, -0.06, 0.9 - q));
          ((u.rotation.x -= 0.12), y && ((y.rotation.x -= 0.14), (y.rotation.y += 0.12)));
        }
        else if (pose === "kol") {
          // bilek güreşi: sağ dirsek örsün üstünde, sol el örsün kenarında; tilt 1 olunca karşınınkini yatırmış olur
          let q = (p.tilt ?? 0.5) * 2 - 1,
            b = q * 1.18 + 0.05 * Math.sin(time * 31) * (1 - Math.abs(q)),
            // dirseği ve eli verilen yere götürür (kişinin ayak ucuna göre)
            reach = (k, elbow, hand) => {
              let T = M[k],
                rest = d[k].position.clone().normalize(),
                E = new Vector3(...elbow).sub(h.position).sub(T.position).normalize();
              T.quaternion.setFromUnitVectors(rest, E);
              E = d[k].position.clone().applyQuaternion(T.quaternion).add(T.position).add(h.position);
              let H = new Vector3(...hand).sub(E).applyQuaternion(T.quaternion.clone().invert()).normalize();
              d[k].quaternion.setFromUnitVectors(new Vector3(k ? 0.028 : -0.028, -0.36, -0.11).normalize(), H);
            };
          h.position.y -= 0.14;
          h.position.z -= 0.05;
          (leg(0, 0.62, -0.86), leg(1, -0.12, -0.52));
          u.rotation.x -= 0.3;
          u.rotation.z += 0.16 * q;
          u.rotation.y += 0.14;
          M[1].position.z -= 0.15;
          M[0].position.z -= 0.13;
          reach(1, [0.13, 1.06, -0.36], [-0.3 * Math.sin(b), 1.06 + 0.3 * Math.cos(b), -0.54]);
          reach(0, [-0.36, 1.14, -0.12], [-0.2, 1.03, -0.4]);
        } else if (pose === "fear")
          (arm(0, 2.72 + 0.24 * Math.sin(time * 13), 0, -0.2, 0.6), arm(1, 2.6 + 0.24 * Math.cos(time * 12), 0, 0.2, 0.6));
        y && pose !== "call" && (y.rotation.z = 0);
        if (rise > 0 && rise < 1) {
          // yerden kalkarken önce çömelir
          let q = Math.sin(PI * rise);
          leg(0, 1.35, -1.75, q);
          leg(1, 0.5, -1.55, q);
          h.position.y -= 0.36 * q;
          u.rotation.x -= 0.5 * q;
          arm(1, 0.9, 0, 0.2, 0.2, q);
        }
        p.rag?.apply(p.yaw, lie);
      }),
      (c.userData.grip = d[1]),
      (c.userData.aim = (_, T, E, w) => {
        (M[1].rotation.set(1.49 + 0.2 * _ - 0.8 * T, 0.12, -0.08),
          (d[1].rotation.x = 0.12 + 0.35 * T),
          M[0].rotation.set(1.26, 0.61, 0.13),
          (d[0].rotation.x = 0.34 + 0.5 * T),
          (u.rotation.x += 0.23 * w - 0.13 * E),
          (h.position.y -= 0.69 * E),
          x.forEach((R, v) => {
            ((R.rotation.x += (1.32 - v * 0.3) * E), (m[v].rotation.x -= 1.85 * E));
          }));
      })),
    (c.userData.greet = (_) => {
      let T = Math.sin(Math.PI * Math.max(0, Math.min(1, _ / 2.3)));
      ((M[0].rotation.x += 1.04 * T),
        (M[0].rotation.z += 0.34 * T),
        (d[0].rotation.x += 1.37 * T),
        (M[0].rotation.y += 0.38 * T * Math.sin(_ * 11)),
        (u.rotation.x -= 0.1 * T));
    }),
    (c.userData.walk = (_, T, E = 0, w = 1, R = 0) => {
      if (e) return;
      if (y) {
        let D = Math.max(0, 1 - Math.abs(T)),
          k = R || _ * 0.25;
        ((y.rotation.y = 0.17 * D * Math.sin(k * 1.1 + i) + 0.035 * Math.cos(_)),
          (y.rotation.x = g.rotation.x + 0.035 * D * Math.cos(k * 1.75 + i)));
      }
      let v = gait(_, T, E, w),
        { amp: b, swing: P, lift: B } = v;
      for (let D = 0; D < 2; D++) {
        let k = D ? gait(_ + Math.PI, T, E, w) : v;
        (x[D].rotation.set(k.thigh, 0, k.sideways), (m[D].rotation.x = k.knee));
        let V = s && i % 4 === 3 && D === 1;
        (M[D].rotation.set(V ? k.shoulder * 0.23 : k.shoulder, 0, -k.sideways * 0.28), L(D, k, V));
      }
      function L(D, k, V) {
        ((d[D].rotation.x = V ? 0 : k.elbow), (M[D].position.z = k.swing * 0.029 * w - 0.075 * B));
      }
      ((h.position.y = 0.91 - P * P * (0.071 + 0.031 * B - 0.075 * sprintOf(T)) * (w * w + 0.5 * E * E)),
        (h.position.x = Math.cos(_) * b * 0.021),
        (u.rotation.y = -P * (0.137 + 0.12 * sprintOf(T)) * w),
        (u.rotation.z = P * 0.025 - 0.055 * E * b),
        (u.rotation.x = -(0.135 * B + 0.15 * sprintOf(T)) * w),
        (u.scale.y = 1 + 0.006 * Math.sin(R * 2.65 + i) * (1 - b)));
    }),
    c
  );
}
function makeShooter(n, t, e, i) {
  let r = makePerson(n, t, !1, e),
    s = makeGun(r.userData.grip, i);
  (s.position.set(0.028, -0.32, -0.103), (s.rotation.x = -1.61), bake(s, !1));
  let o = new Mesh(new OctahedronGeometry(0.102), new MeshBasicMaterial({ color: 16764498, transparent: !0 }));
  return (
    o.position.set(0, 0.084, i ? -0.41 : -0.3),
    (o.scale.z = 1.8),
    s.add(o),
    (a, l, c, h, u, f, p, g, x, m) => {
      (r.position.set(l, 0, c),
        r.rotation.set(-x * 1.49, h, 0, "YXZ"),
        r.userData.walk(a * 6, m, 1, 0, a),
        r.userData.aim(u, f, p, g),
        (o.visible = u > 0.34),
        (o.rotation.z = a * 38));
    }
  );
}

export { makeKubra, HERO_STYLE, KUBRA_STYLE, STYLES, heroCloth, makePerson, makeShooter };
