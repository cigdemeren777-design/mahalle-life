// Caminin içi: halı, mihrap, minber, kürsü, fil ayakları, kubbe, avize, mahfil ve saf tutmuş cemaat.
// Namazın duruşları da buradadır (posePrayer); sırası ve süreleri prayer.js'tedir. Yer ölçüleri halls.js'e göredir: u doğuya, v güneye.
// Levhalardaki iki ad Amiri yazı tipinden çizim yoluna çevrildi (SIL Open Font License 1.1).
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MirroredRepeatWrapping,
  PlaneGeometry,
  Quaternion,
  RepeatWrapping,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "./three.module.min.js";
import { block, glows, tint, tube } from "./city.js";
import { wrap } from "./folk.js";
import { FLOCK, HALLS, PIERS } from "./halls.js";
import { prayerNow } from "./prayer.js";

const { PI, sin, cos, acos, abs, min, max, sqrt } = Math;
const NAMES = [
  "M-20 76Q-15 76 -14 82Q-13 85 -13 88Q-13 90 -14 94Q-15 99 -20 100Q-35 101 -40 85Q-44 91 -48 91Q-65 94 -74 88Q-78 84 -76 78Q-72 67 -63 60Q-59 56 -54 53Q-50 51 -45 49L-45 43Q-45 40 -42 34Q-40 30 -39 28Q-38 26 -37 25Q-36 23 -34 24Q-31 25 -31 26Q-31 27 -31 27Q-31 28 -31 28V29Q-31 29 -31 30Q-31 30 -31 31Q-31 31 -31 34Q-31 37 -31 43Q-30 48 -30 53Q-30 58 -29 63Q-28 72 -25 75Q-23 76 -20 76ZM-44 63Q-51 66 -56 69Q-54 69 -52 70Q-51 70 -49 70Q-47 69 -45 69Q-44 69 -44 69Q-44 67 -44 63ZM23 74Q27 75 29 81Q30 87 29 93Q28 98 27 99Q26 99 25 100Q25 100 24 100Q15 100 10 96Q8 93 6 91Q4 88 2 85Q-3 94 -7 97Q-12 100 -20 100Q-25 100 -28 94Q-31 88 -29 82Q-27 76 -20 76Q-9 76 -6 69Q-6 68 -6 66Q-6 64 -7 62L-11 42Q-12 35 -13 31Q-14 27 -14 24Q-15 19 -13 16L-7 8Q-6 7 -5 6Q-1 5 0 11Q0 11 1 15Q2 18 2 24Q5 42 8 53Q10 63 12 67Q16 73 23 74ZM7 -41Q8 -46 11 -45Q14 -45 14 -41Q14 -41 14 -41Q14 -41 14 -41Q13 -31 10 -24Q7 -16 -1 -15Q-5 -15 -8 -19Q-10 -17 -11 -15Q-13 -14 -15 -13Q-20 -11 -24 -12Q-36 -17 -28 -39Q-26 -43 -23 -42Q-22 -42 -22 -42Q-22 -42 -22 -42Q-19 -40 -20 -36Q-21 -35 -21 -35Q-21 -34 -21 -33Q-22 -27 -19 -27Q-14 -26 -11 -35Q-10 -36 -10 -37Q-10 -39 -9 -40Q-8 -44 -5 -44H-5Q-2 -43 -2 -40V-40Q-3 -39 -3 -38Q-3 -37 -3 -37Q-3 -32 0 -32H1Q5 -32 6 -39Q7 -39 7 -40Q7 -40 7 -41ZM-25 -97Q-23 -102 -19 -98Q-2 -79 -8 -49Q-8 -46 -10 -46Q-13 -45 -14 -49Q-16 -67 -27 -81Q-29 -83 -28 -86ZM28 11 37 53Q38 58 38 62Q39 65 39 67Q39 69 39 71Q39 74 39 76Q36 100 24 100Q16 100 12 91Q8 82 12 77Q16 73 22 74Q24 75 25 74Q25 71 24 66Q23 60 21 52Q19 44 17 37Q16 29 15 23Q14 17 20 9Q21 7 23 6Q27 6 28 11ZM65 -27Q69 -35 70 -23L74 21Q80 80 72 95Q70 98 68 97Q67 97 67 89Q67 82 65 66Q64 51 61 26L57 -4Q56 -7 58 -11Z",
  "M-21 47Q-20 52 -21 57Q-23 63 -27 63Q-41 62 -45 39Q-51 52 -59 56Q-63 57 -69 58Q-74 59 -83 59Q-107 59 -97 32Q-96 29 -94 29Q-93 29 -91 32Q-90 36 -87 36Q-70 39 -57 34Q-50 31 -49 26Q-49 25 -49 20Q-50 16 -51 7Q-53 -9 -54 -13Q-54 -16 -52 -21L-48 -30Q-47 -33 -45 -33Q-43 -33 -43 -30Q-40 -8 -38 6Q-36 20 -34 27Q-31 40 -27 41Q-22 43 -21 47ZM22 56Q14 56 6 53Q-2 51 -10 46Q-17 63 -27 63Q-31 63 -33 57Q-36 44 -30 42Q-29 41 -27 41Q-19 41 -14 37Q-11 29 -8 25Q-5 20 -2 17Q0 16 6 15Q17 14 24 23Q32 33 31 41Q29 48 26 52Q23 56 22 56ZM13 30Q2 23 -2 30Q10 37 20 37Q18 34 13 30ZM-10 0Q-5 -12 -1 -15Q6 -20 30 -11Q41 -8 49 -5Q58 -2 69 0Q81 2 94 3Q98 3 100 5Q100 7 100 9Q100 9 99 10L92 22Q90 24 86 24Q46 17 24 24Q1 30 -3 21L-4 19L-3 18Q6 12 25 9Q22 8 19 7Q15 6 12 6Q9 5 4 5Q0 5 -6 5Q-8 5 -9 3Q-10 2 -10 0ZM62 -22Q48 -22 34 -17Q21 -13 8 -5Q3 -2 0 -3Q-6 -4 -4 -12Q-3 -14 -2 -15Q16 -28 45 -36L44 -38Q42 -41 43 -45Q46 -50 48 -54Q50 -58 52 -60Q55 -63 59 -62L60 -62Q74 -55 79 -48Q82 -46 81 -41Q80 -38 77 -34Q75 -30 71 -26Q69 -22 62 -22Z",
];

// ------------------------------------------------------------------ duruşlar
/**
 * Her duruş: [uyluk, baldır, eğilme, boyun, başın dönüşü, sağ el x y z, avucun baktığı yön x y z, dirseğin yönü x y z, sol …].
 * Açılar düz aşağıdan öne doğrudur; ayaklar yerinde kalır, kalçanın yeri bacaklardan hesaplanır. El yeri ayak hizasına göredir (−z ön).
 */
const mirror = ([x, y, z, ...q]) => [-x, y, z, -q[0], q[1], q[2], -q[3], q[4], q[5]],
  pose = (legs, right, left = mirror(right)) => new Float32Array([...legs, ...right, ...left]);
const SIT = [1.08, -1.62],
  DOWN = [0.45, -1, 0.15],
  ON_KNEES = [0.13, 0.3, -0.27, 0, -1, -0.2, 0.7, -0.5, 0.5];
const POSES = {
  dur: pose([0.045, -0.05, 0.02, -0.34, 0], [0.255, 0.79, -0.07, -1, 0, 0, ...DOWN]),
  tekbir: pose([0.045, -0.05, -0.02, -0.08, 0], [0.165, 1.6, -0.07, 0, 0, -1, 0.7, -1, 0]),
  kiyam: pose([0.045, -0.05, 0.02, -0.42, 0], [-0.025, 1.015, -0.215, 0, 0, 1, 0.8, -0.6, 0.3], [0.045, 0.99, -0.18, 0, 0, 1, -0.8, -0.6, 0.3]),
  ruku: pose([0.1, -0.02, 1.48, 0.12, 0], [0.145, 0.5, -0.09, 0, -0.4, 1, 0.8, 0.2, 0.1]),
  diz: pose([0.02, -1.62, 0.12, -0.3, 0], [0.19, 0.4, -0.5, -0.4, 0, 1, 0.6, -0.4, 0.6]),
  secde: pose([0.17, -1.62, 2.02, 0.5, 0], [0.24, 0.05, -0.98, 0, -1, 0, 1, 0.15, 0.7]),
  otur: pose([...SIT, 0.05, -0.4, 0], ON_KNEES),
  sag: pose([...SIT, 0.02, -0.06, -1.15], ON_KNEES),
  sol: pose([...SIT, 0.02, -0.06, 1.15], ON_KNEES),
  dua: pose([...SIT, 0.02, -0.2, 0], [0.115, 0.76, -0.33, 0, 1, 0.25, 0.7, -1, 0.1]),
};
// kadının namazında eller omuz hizasına kalkar, göğüs üstünde bağlanır; rükûda daha az eğilir, secdede toplanır
const LADY = {
  ...POSES,
  tekbir: pose([0.045, -0.05, 0, -0.1, 0], [0.17, 1.4, -0.13, 0, 0, -1, 0.5, -1, 0]),
  kiyam: pose([0.045, -0.05, 0.02, -0.42, 0], [-0.03, 1.2, -0.21, 0, 0, 1, 0.7, -0.8, 0.1], [0.05, 1.17, -0.18, 0, 0, 1, -0.7, -0.8, 0.1]),
  ruku: pose([0.08, -0.03, 1.12, 0, 0], [0.13, 0.62, -0.17, 0, -0.4, 1, 0.6, 0, 0.3]),
  secde: pose([0.3, -1.62, 2.216, 0.7, 0], [0.19, 0.05, -0.86, 0, -1, 0, 0.8, 0, 0.8]),
};
// oyuncunun boynu kısadır: alnı yere değsin diye gövdesi biraz daha eğilir
const HERO = { ...POSES, secde: pose([0.17, -1.62, 2.232, 0.71, 0], [0.24, 0.05, -0.98, 0, -1, 0, 1, 0.15, 0.7]) };
const THIGH = 0.4224, // uyluk ve baldır boyları, dururkenki eğimleri (kişilerin iskeleti ortaktır)
  SHIN = 0.3878,
  TILT = [0.0806, 0.1397],
  TIPS = [-0.028, 0.028].map((x) => new Vector3(x, -0.36, -0.11)),
  PALM = [new Vector3(1, 0, 0), new Vector3(-1, 0, 0)];
const [sh, el, to, dir, pole, ax, ay, az, bx] = Array.from({ length: 9 }, () => new Vector3()),
  [qa, qb, qc] = Array.from({ length: 3 }, () => new Quaternion()),
  [ma, mb] = Array.from({ length: 2 }, () => new Matrix4());
/** f yönü ve ona dikleştirilmiş p yönünden eksen takımı */
const basis = (m, f, p) => (ay.copy(f).normalize(), ax.copy(p).addScaledVector(ay, -p.dot(ay)), ax.lengthSq() < 1e-6 && ax.set(ay.y, -ay.x, 0), ax.normalize(), az.crossVectors(ax, ay), m.makeBasis(ax, ay, az));

/** Kişiyi namazın o anki duruşuna getirir. mix: prayer.js'ten; keep: duruşun yumuşatıldığı kayıt; w: önceki duruşla karışım */
export function posePrayer(human, mix, keep, dt, girl = false, up = false, w = 1) {
  const list = girl ? LADY : human.userData.rig.head?.position.y < 0.7 ? HERO : POSES,
    P = (keep.P ??= Float32Array.from(list[mix[0][0]])),
    k = 1 - Math.exp(-dt * (keep.rate || 13));
  for (let i = 0; i < P.length; i++) {
    let v = 0;
    // ayakta selam veren oturmaz
    for (const [name, a] of mix) v += (up && i !== 4 && (name === "sag" || name === "sol") ? list.dur : list[name])[i] * a;
    P[i] += (v - P[i]) * k;
  }
  const { hips, chest, head, arms, elbows, thighs, knees, shoulder } = human.userData.rig,
    kneel = min(1, max(0, (-P[1] - 0.06) / 1.55)),
    // çömelirken dizler öne, kalça geriye gider
    a = P[0] + 0.62 * sin(PI * kneel),
    b = P[1],
    ankle = 0.105 + 0.03 * kneel,
    kneeY = ankle + SHIN * cos(b),
    kneeF = -0.02 - SHIN * sin(b),
    set = (o, q) => (w < 1 ? o.quaternion.slerp(q, w) : o.quaternion.copy(q)),
    turn = (o, x, y = 0, z = 0) => set(o, qa.setFromAxisAngle(bx.set(1, 0, 0), x).premultiply(qb.setFromAxisAngle(bx.set(0, 1, 0), y)).multiply(qb.setFromAxisAngle(bx.set(0, 0, 1), z)));
  hips.quaternion.identity();
  human.userData.bow = w * min(1, kneel * 0.75 + max(0, P[2]) * 0.24); // ne kadar alçaldığı
  hips.position.lerp(sh.set(0, kneeY + THIGH * cos(a), -(kneeF - THIGH * sin(a))), w);
  for (const i of [0, 1]) (turn(thighs[i], a - TILT[0], 0, (i ? 1 : -1) * 0.05 * kneel), turn(knees[i], b + TILT[1] - (a - TILT[0])));
  turn(chest, -P[2]);
  if (head) turn(head, P[3], P[4]);
  const cs = cos(P[2]),
    sn = sin(P[2]);
  for (const i of [0, 1]) {
    const o = i ? 5 : 14,
      s = shoulder[i],
      rest = elbows[i].position,
      up1 = rest.length(),
      low = TIPS[i].length();
    arms[i].position.lerp(sh.set(s.x, s.y * cs + s.z * sn, -s.y * sn + s.z * cs), w);
    // omuzdan ele: dirsek verilen yöne bakar
    to.set(P[o], P[o + 1], P[o + 2]).sub(hips.position).sub(arms[i].position);
    const far = min(up1 + low - 0.004, max(abs(up1 - low) + 0.02, to.length()));
    dir.copy(to).normalize();
    pole.set(P[o + 6], P[o + 7], P[o + 8]);
    pole.addScaledVector(dir, -pole.dot(dir)).normalize();
    const c = max(-1, min(1, (up1 * up1 + far * far - low * low) / (2 * up1 * far)));
    el.copy(dir).multiplyScalar(up1 * c).addScaledVector(pole, up1 * sqrt(1 - c * c));
    qc.setFromUnitVectors(sh.copy(rest).normalize(), to.copy(el).normalize());
    // ön kol ele uzanır, avuç istenen yöne döner
    to.copy(dir).multiplyScalar(far).sub(el);
    basis(ma, to, pole.set(P[o + 3], P[o + 4], P[o + 5]));
    basis(mb, TIPS[i], PALM[i]);
    qb.setFromRotationMatrix(ma.multiply(mb.transpose()));
    qb.premultiply(qa.copy(qc).invert());
    set(arms[i], qc);
    set(elbows[i], qb);
  }
}

// ------------------------------------------------------------------ giyim
const ball = (r, x, y, z, hex, sx = 1, sy = 1, sz = 1, seg = 12) => tint(new SphereGeometry(r, seg, 8).scale(sx, sy, sz).translate(x, y, z), hex);
const limb = (a, b, ra, rb, hex, seg = 12) => {
  const d = new Vector3().subVectors(b, a),
    l = d.length();
  return tint(new CylinderGeometry(rb, ra, l, seg, 1, true).applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), hex);
};
const cloth = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
/** Halkalardan örülen, önü istenirse açık kumaş. rings: [yükseklik, yarı en, yarı derinlik, z kayması, açıklığın yarı açısı] */
export function veil(rings, hex, N = 28) {
  const pos = [],
    index = [];
  rings.forEach(([y, w, d, z, gap = 0], j) => {
    for (let i = 0; i <= N; i++) {
      const a = gap + ((2 * PI - 2 * gap) * i) / N, // 0 önü gösterir
        k = j * (N + 1) + i;
      pos.push(w * sin(a), y, z - d * cos(a));
      if (j < rings.length - 1 && i < N) index.push(k, k + N + 2, k + 1, k, k + N + 1, k + N + 2);
    }
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return tint(g, hex);
}
// yüzü açık başörtüsü (başla döner) ve omuzlara inen parçası (gövdeyle eğilir)
const HOOD = [[0.398, 0.004, 0.004, 0.004], [0.392, 0.055, 0.058, 0.004], [0.37, 0.1, 0.106, 0.002], [0.335, 0.13, 0.138, -0.001], [0.3, 0.142, 0.15, -0.003], [0.262, 0.146, 0.156, -0.004], [0.25, 0.1465, 0.157, -0.004, 0.42], [0.228, 0.147, 0.158, -0.005, 0.6], [0.19, 0.146, 0.158, -0.006, 0.68], [0.145, 0.141, 0.154, -0.007, 0.66], [0.1, 0.132, 0.146, -0.006, 0.58], [0.06, 0.122, 0.138, -0.004, 0.46], [0.03, 0.114, 0.13, -0.002, 0.28], [0.008, 0.11, 0.124, 0, 0.05], [-0.03, 0.112, 0.118, 0.004], [-0.07, 0.128, 0.12, 0.008]],
  CAPE = [[0.665, 0.112, 0.118, -0.008], [0.6, 0.122, 0.126, -0.008], [0.545, 0.16, 0.138, -0.008], [0.495, 0.205, 0.152, -0.008], [0.42, 0.238, 0.172, -0.008], [0.32, 0.252, 0.192, -0.008], [0.2, 0.262, 0.206, -0.006], [0.1, 0.268, 0.212, -0.004]];
/** Kişiye cübbe ya da namaz elbisesi giydirir; kumaş gövdeye, kollara ve bacaklara ayrı ayrı bağlıdır, her duruşta onlarla gider. */
function drape(human, { hex, trim = hex, veiled = false }, merge) {
  const { hips, chest, arms, elbows, thighs, knees, head } = human.userData.rig,
    list = [],
    on = (parent, ...parts) => {
      const m = new Mesh(merge(parts), cloth);
      ((m.frustumCulled = false), parent.add(m), list.push(m));
    },
    k = 1 / (chest.scale.x || 1);
  const gown = [[0.575, 0.075, 0.075], [0.545, 0.17, 0.1], [0.5, 0.238, 0.135], [0.3, 0.24, 0.172], [0.1, 0.236, 0.172], [-0.08, 0.25, 0.186]];
  const body = veiled
    ? [veil(CAPE, hex), wrap([[0.3, 0.215, 0.165], [0.1, 0.222, 0.172], [-0.08, 0.24, 0.186]], hex, 20)]
    : [wrap(gown, hex, 20), quads(gown.slice(1).map(([y, , d], i) => [[0.022, gown[i][0], -gown[i][2] - 0.005], [0.022, y, -d - 0.005], [-0.022, y, -d - 0.005], [-0.022, gown[i][0], -gown[i][2] - 0.005]]), trim)];
  for (const g of body) g.scale(k, 1, 1);
  on(chest, ...body);
  // eğilince belde ve kalçada açık yer kalmaz
  on(hips, veiled ? ball(0.2, 0, -0.03, 0.005, hex, 1.17, 0.95, 0.9, 18) : ball(0.2, 0, -0.03, 0.005, hex, 1.2, 0.9, 0.86, 18));
  if (veiled) on(head, veil(HOOD, hex));
  for (const i of [0, 1]) {
    const e = elbows[i].position.clone(),
      kn = knees[i].position.clone(),
      tip = TIPS[i].clone().multiplyScalar(veiled ? 0.84 : 0.7),
      r = veiled ? 0.08 : 0.092,
      foot = new Vector3(0, -0.36, 0.05);
    on(arms[i], limb(new Vector3(0, 0.03, 0), e, r, r, hex), ball(r, ...e.toArray(), hex));
    on(elbows[i], limb(new Vector3(0, 0.02, 0), tip, r, r + 0.014, hex));
    on(thighs[i], limb(new Vector3(0, 0.05, 0), kn, 0.165, 0.15, hex, 14), ball(0.15, ...kn.toArray(), hex));
    // eteğin ucu diz çökünce içeriyi göstermez
    const low = [limb(new Vector3(0, 0.03, 0), foot, 0.15, 0.165, hex, 14), tint(new CircleGeometry(0.16, 14).toNonIndexed().rotateX(PI / 2).translate(0, -0.33, 0.05), hex)];
    if (veiled) low.push(ball(0.05, 0, -0.41, -0.045, 0xf1ede6, 0.8, 1.05, 2.5)); // çorap
    on(knees[i], ...low);
  }
  return list;
}
/** Mahallelinin kulakları ve saçı gövdesine bağlıdır; selamda başla dönsün diye başına taşınır. Takkenin altındaki saç, cübbenin altındaki kapüşon çizilmez. */
function ownHead(human, cap, robe) {
  // kolye ve cübbenin dışına taşan yaka
  const outside = (i) => {
    const y = at.getY(i),
      x = at.getX(i),
      z = at.getZ(i);
    return y > 0.3 && y < 0.7 && (robe ? (x / 0.17) ** 2 + (z / 0.105) ** 2 > 1 : z < -0.055 && y > 0.38 && col && max(col.getX(i), col.getY(i)) > 0.45);
  };
  const { chest, head, fine } = human.userData.rig,
    body = chest.children.find((m) => m.isMesh && m !== head && m.geometry.attributes.color && m.geometry.attributes.position.count > 500);
  if (!body) return;
  human.updateMatrixWorld(true);
  const from = body.geometry.index ? body.geometry.toNonIndexed() : body.geometry.clone(),
    at = from.attributes.position,
    col = from.attributes.color,
    keep = [[], []];
  for (let i = 0; i < at.count; i += 3) {
    const y = min(at.getY(i), at.getY(i + 1), at.getY(i + 2));
    if (cap && y > 0.845) continue;
    if (outside(i) && outside(i + 1) && outside(i + 2)) continue;
    keep[y > 0.74 ? 1 : 0].push(i, i + 1, i + 2);
  }
  const take = (list) => {
    const g = new BufferGeometry();
    for (const [name, a] of Object.entries(from.attributes)) {
      const v = new a.array.constructor(list.length * a.itemSize);
      list.forEach((q, i) => { for (let j = 0; j < a.itemSize; j++) v[i * a.itemSize + j] = a.array[q * a.itemSize + j]; });
      g.setAttribute(name, new BufferAttribute(v, a.itemSize, a.normalized));
    }
    return g;
  };
  if (!keep[1].length) return;
  body.geometry = take(keep[0]);
  const part = new Mesh(take(keep[1]), body.material);
  part.userData.noShadow = true;
  chest.add(part);
  head.attach(part);
  fine && head.attach(fine);
}
const sockOf = new WeakMap();
/** Halıya ayakkabıyla basılmaz: içeride ayakkabının yerinde çorap görünür. */
function socks(human, on) {
  for (const k of human.userData.rig.knees)
    k.traverse((m) => {
      if (!m.isMesh || m.material === cloth) return;
      const worn = m.userData.worn;
      if (!on) return void (worn && m.geometry === worn[1] && ((m.geometry = worn[0]), (m.userData.worn = null)));
      if (worn && m.geometry === worn[1]) return;
      let g = sockOf.get(m.geometry);
      if (!g) {
        g = m.geometry.clone();
        const p = g.attributes.position,
          sole = -0.488;
        for (let i = 0; i < p.count; i++) {
          const y = p.getY(i),
            f = min(1, max(0, (-0.3 - y) / 0.06));
          if (f <= 0) continue;
          (p.setX(i, p.getX(i) * (1 - 0.2 * f)), p.setY(i, y + (sole + (y - sole) * 0.66 - y) * f), p.setZ(i, p.getZ(i) * (1 - 0.1 * f)));
        }
        sockOf.set(m.geometry, g);
      }
      m.userData.worn = [m.geometry, g];
      m.geometry = g;
    });
}

// ------------------------------------------------------------------ yapı
const MID = [14, 19], // kubbenin ortası
  D = 6.4, // fil ayaklarının ortaya uzaklığı
  SPRING = 5.2, // kemerlerin başladığı yükseklik
  R1 = 6.05,
  R0 = 5.42,
  RING = SPRING + R1,
  FLOOR = 0.15; // dışarının kaldırımından yüksektedir
const IVORY = 0xf2ead9,
  SAND = 0xdccfb4,
  BRICK = 0xb0543f,
  NAVY = 0x1d3f6e,
  TEAL = 0x2c8a8c,
  GILT = 0xd9b24a,
  WOOD = 0x6b4226,
  MARBLE = 0xe9e4d8;

/** Yüzleri tek tek verilen parça: [köşe, köşe, köşe, köşe] */
export function quads(list, hex) {
  const pos = [];
  for (const [a, b, c, d] of list) pos.push(...a, ...b, ...c, ...a, ...c, ...d);
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  return tint(g, hex);
}
/** Duvara asılan düz parça: w × h, ortası (x, y, z), a yönüne bakar; desen boyu verilirse döşenir. */
export function panel(w, h, x, y, z, a, uw = w, uh = h, ox = 0) {
  const g = new PlaneGeometry(w, h),
    uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / uw + ox, (uv.getY(i) * h) / uh);
  return g.toNonIndexed().rotateY(a).translate(x, y, z);
}

export function makeMosque(scene, { canvasTex, mergeGeometries, makePerson, castPlanar }) {
  const [A, B] = HALLS[0].at,
    g = new Group(),
    lights = [];
  g.position.set(A, FLOOR, B);
  g.visible = false;
  scene.add(g);
  const mat = new MeshLambertMaterial({ vertexColors: true }),
    basic = (o) => new MeshBasicMaterial(o);
  const merge = (list) => {
    for (const v of list) for (const k of Object.keys(v.attributes)) ["position", "normal", "color", "uv"].includes(k) || v.deleteAttribute(k);
    return mergeGeometries(list.map((v) => (v.index ? v.toNonIndexed() : v)));
  };
  const add = (list, m, order = 0) => {
    const o = new Mesh(merge(list), m);
    o.renderOrder = order;
    g.add(o);
    return o;
  };
  const repeat = (t, u = RepeatWrapping) => ((t.wrapS = u), (t.wrapT = RepeatWrapping), t);

  // --- desenler
  const tile = () =>
    repeat(
      canvasTex(128, 128, (c) => {
        // çini: beyaz üstüne lacivert, turkuaz ve mercan kırmızısı çiçek
        c.fillStyle = "#eef2ee";
        c.fillRect(0, 0, 128, 128);
        const flower = (x, y, r) => {
          for (let k = 0; k < 8; k++) {
            const a = (k * PI) / 4;
            c.fillStyle = k % 2 ? "#23529b" : "#2a8f96";
            c.beginPath();
            c.ellipse(x + r * 0.62 * cos(a), y + r * 0.62 * sin(a), r * 0.42, r * 0.2, a, 0, 7);
            c.fill();
          }
          c.fillStyle = "#b8382c";
          c.beginPath();
          c.arc(x, y, r * 0.26, 0, 7);
          c.fill();
        };
        c.strokeStyle = "#23529b";
        c.lineWidth = 3;
        for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128]]) (c.beginPath(), c.arc(x, y, 62, 0, 7), c.stroke());
        c.strokeStyle = "#2a8f96";
        c.lineWidth = 2;
        for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128]]) (c.beginPath(), c.arc(x, y, 54, 0, 7), c.stroke());
        flower(64, 64, 34);
        for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128]]) flower(x, y, 40);
        c.strokeStyle = "rgba(60,80,90,.35)";
        c.lineWidth = 1.5;
        c.strokeRect(0, 0, 128, 128);
      }),
    );
  const rugTex = () =>
    repeat(
      canvasTex(128, 224, (c) => {
        // saf halısı: her kişiye bir mihraplı bölme, önde çizgili bordür
        c.fillStyle = "#8c1f25";
        c.fillRect(0, 0, 128, 224);
        c.fillStyle = "#6f151c";
        c.beginPath();
        (c.moveTo(18, 214), c.lineTo(18, 96), c.quadraticCurveTo(20, 60, 64, 36), c.quadraticCurveTo(108, 60, 110, 96), c.lineTo(110, 214), c.fill());
        c.strokeStyle = "#d9b46a";
        c.lineWidth = 3;
        c.stroke();
        c.fillStyle = "#a63a35";
        c.beginPath();
        c.ellipse(64, 128, 13, 26, 0, 0, 7);
        c.fill();
        c.fillStyle = "#d9b46a";
        for (const [x, y, r] of [[64, 128, 5], [64, 66, 5], [64, 176, 5], [40, 128, 3], [88, 128, 3]]) (c.beginPath(), c.arc(x, y, r, 0, 7), c.fill());
        (c.fillStyle = "#1f2f56"), c.fillRect(0, 0, 128, 20);
        (c.fillStyle = "#d9b46a"), c.fillRect(0, 0, 128, 3), c.fillRect(0, 18, 128, 3);
        for (let k = 0; k < 8; k++) (c.beginPath(), c.arc(8 + k * 16, 10.5, 3.6, 0, 7), c.fill());
        (c.fillStyle = "rgba(20,4,6,.35)"), c.fillRect(0, 21, 1.5, 203), c.fillRect(126.5, 21, 1.5, 203);
      }),
    );
  const domeTex = () => {
    const t = canvasTex(128, 512, (c) => {
      // kubbe bezemesi: etekten göbeğe; iki yana aynalanarak döner
      c.fillStyle = "#f3ecdc";
      c.fillRect(0, 0, 128, 512);
      const band = (y, h, hex) => ((c.fillStyle = hex), c.fillRect(0, y, 128, h));
      (band(0, 92, "#1d3f6e"), band(92, 7, "#d9b24a"), band(478, 34, "#1d3f6e"), band(470, 8, "#d9b24a"), band(404, 5, "#b0543f"));
      const petal = (y, h, w, hex, x = 0) => {
        c.fillStyle = hex;
        c.beginPath();
        (c.moveTo(x, y), c.quadraticCurveTo(x + w, y + h * 0.35, x, y + h), c.quadraticCurveTo(x - w, y + h * 0.35, x, y), c.fill());
      };
      (petal(106, 150, 92, "#b0543f"), petal(122, 118, 62, "#e9c98a"), petal(138, 84, 36, "#1d3f6e"));
      (petal(196, 150, 78, "#2c8a8c", 128), petal(214, 112, 48, "#f3ecdc", 128), petal(228, 78, 26, "#b0543f", 128));
      (petal(292, 104, 60, "#1d3f6e"), petal(304, 78, 38, "#e9c98a"));
      for (let k = 0; k < 4; k++) (c.fillStyle = k % 2 ? "#d9b24a" : "#e8f0ee"), c.beginPath(), c.arc(16 + k * 32, 495, 7, 0, 7), c.fill();
      for (let k = 0; k < 5; k++) (c.fillStyle = "#d9b24a"), c.beginPath(), c.arc(k * 32, 60, 8, 0, 7), c.fill();
      c.strokeStyle = "#2c8a8c";
      c.lineWidth = 4;
      c.beginPath();
      for (let k = 0; k <= 32; k++) c.lineTo(k * 4, 437 + 12 * sin((k / 32) * PI * 4));
      c.stroke();
    });
    return repeat(t, MirroredRepeatWrapping);
  };
  const glassTex = () =>
    canvasTex(128, 224, (c) => {
      // alçı pencere: kemerli, renkli camlar
      c.clearRect(0, 0, 128, 224);
      c.beginPath();
      (c.moveTo(4, 220), c.lineTo(4, 66), c.arc(64, 66, 60, PI, 0), c.lineTo(124, 220), c.closePath());
      c.fillStyle = "#8d8574";
      c.fill();
      c.clip();
      const hue = ["#3f8fd0", "#e8b93a", "#cf4436", "#3aa276", "#f4ecd2"];
      for (let y = 0; y < 9; y++)
        for (let x = 0; x < 5; x++) {
          c.fillStyle = hue[(x * 2 + y * 3) % 5];
          c.beginPath();
          c.ellipse(12 + x * 26, 16 + y * 26, 10.5, 10.5, 0, 0, 7);
          c.fill();
          if (x < 4 && y < 8) ((c.fillStyle = "#f8f0d6"), c.beginPath(), c.arc(25 + x * 26, 29 + y * 26, 5, 0, 7), c.fill());
        }
      c.strokeStyle = "#cfc4a8";
      c.lineWidth = 9;
      c.beginPath();
      (c.moveTo(4, 224), c.lineTo(4, 66), c.arc(64, 66, 60, PI, 0), c.lineTo(124, 224), c.stroke());
    });

  /** Parça parça kurar: hepsi bir kareye sığmaz. */
  function* raise() {
    const p = [],
      chini = [],
      paint = [],
      panes = [],
      beam = [];
    const [U0, V0, U1, V1] = [4.6, 9.6, 23.4, 28.4],
      ring = (r, t, y, hex, x = MID[0], z = MID[1], seg = 48) => tint(new TorusGeometry(r, t, 6, seg).rotateX(PI / 2).translate(x, y, z), hex);
    // duvarlar: altı çini, üstü badana
    const WALLS = [[U0, MID[1], PI / 2], [U1, MID[1], -PI / 2], [MID[0], V0, 0], [MID[0], V1, PI]];
    for (const [x, z, a] of WALLS) {
      const n = [sin(a), cos(a)],
        put = (d, y, w, h, hex) => p.push(tint(panel(w, h, x + n[0] * d, y, z + n[1] * d, a), hex));
      (put(0, RING / 2 + 1.2, 18.8, RING - 2.4, IVORY), put(0.02, 2.62, 18.8, 0.42, NAVY), put(0.03, 2.86, 18.8, 0.06, GILT), put(0.03, 2.4, 18.8, 0.06, GILT), put(0.02, 7.55, 18.8, 0.22, SAND), put(0.02, 10.9, 18.8, 0.5, TEAL), put(0.03, 10.62, 18.8, 0.06, GILT));
      chini.push(panel(18.8, 2.28, x + n[0] * 0.01, 1.26, z + n[1] * 0.01, a, 0.57, 0.57));
      put(0.04, 0.07, 18.8, 0.14, MARBLE);
      // yazı kuşağı yerine altın geçmeler
      for (let k = 0; k < 47; k++) {
        const s = (k - 23) * 0.4;
        p.push(tint(new CircleGeometry(0.09, 4).toNonIndexed().rotateY(a).translate(x + n[0] * 0.03 + cos(a) * s, 2.62, z + n[1] * 0.03 - sin(a) * s), GILT));
      }
      const west = a === PI / 2;
      for (const s of west ? [-7.7, -5.4, 5.4, 7.7] : [-7.7, -4.9, -1.7, 1.7, 4.9, 7.7]) {
        const at = (d, y, w, h) => panel(w, h, x + n[0] * d + cos(a) * s, y, z + n[1] * d - sin(a) * s, a);
        (panes.push(at(0.05, 5.35, 1.3, 2.3), at(0.05, 9.1, 1.15, 2)), p.push(tint(at(0.03, 5.3, 1.62, 2.62), SAND), tint(at(0.03, 9.05, 1.44, 2.3), SAND)));
      }
    }
    // mermer eşik ve halı
    p.push(block(18.8, 0.02, 18.8, MID[0], -0.012, MID[1], 0x5c1318), block(1.1, 0.02, 4.4, 22.85, 0.004, 19, MARBLE));
    yield;
    // tavan (yan nefler) ve dört büyük kemer
    for (const s of [-1, 1]) {
      p.push(tint(new PlaneGeometry(18.8, 3).rotateX(PI / 2).translate(MID[0], RING, MID[1] + s * 7.9), IVORY), tint(new PlaneGeometry(3, 12.8).rotateX(PI / 2).translate(MID[0] + s * 7.9, RING, MID[1]), IVORY));
      for (const turn of [0, 1]) {
        const at = (l, y, d) => (turn ? [MID[0] + l, y, MID[1] + s * d] : [MID[0] + s * d, y, MID[1] + l]),
          N = 26,
          near = D - 0.35,
          far = D + 0.35,
          tone = [[], []],
          back = [];
        for (let k = 0; k < N; k++) {
          const [a, b] = [(k * PI) / N, ((k + 1) * PI) / N],
            P = (r, t, d) => at(r * cos(t), SPRING + r * sin(t), d);
          tone[k % 2].push([P(R0, a, near), P(R0, b, near), P(R0, b, far), P(R0, a, far)], [P(R0, a, near), P(R1, a, near), P(R1, b, near), P(R0, b, near)], [P(R0, a, far), P(R0, b, far), P(R1, b, far), P(R1, a, far)]);
          back.push([P(R1, a, far), P(R1, b, far), at(R1 * cos(b), RING, far), at(R1 * cos(a), RING, far)]);
        }
        for (const e of [-1, 1]) back.push([at(e * R1, SPRING, far), at(e * 7, SPRING, far), at(e * 7, RING, far), at(e * R1, RING, far)]);
        // yüzler hangi yandan bakılırsa bakılsın görünsün diye iki yönlü çizilir
        const both = (list) => [...list, ...list.map(([a, b, c, d]) => [d, c, b, a])];
        p.push(quads(both(tone[0]), BRICK), quads(both(tone[1]), IVORY), quads(both(back), IVORY));
      }
    }
    // pandantifler: kubbenin yuvarlağını kareye bağlayan küre parçaları
    const R = R1 * Math.SQRT2;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const list = [],
        at = (i, j) => {
          const h = (i / 9) * R1,
            r = sqrt(R * R - h * h),
            e = acos(min(1, R1 / r)),
            a = e + ((PI / 2 - 2 * e) * j) / 8;
          return [MID[0] + sx * r * cos(a), SPRING + h, MID[1] + sz * r * sin(a)];
        };
      for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) list.push(sx * sz > 0 ? [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)] : [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]);
      p.push(quads(list, 0xe7dcc4));
      // ortasında madalyon
      const c = new Vector3(sx, 0, sz).normalize(),
        y = SPRING + R1 * 0.56,
        r = sqrt(R * R - (R1 * 0.56) ** 2) - 0.1;
      for (const [q, hex, d] of [[0.95, NAVY, 0], [0.86, GILT, 0.02], [0.78, TEAL, 0.04], [0.3, GILT, 0.06]]) {
        const m = new CircleGeometry(q, 24).toNonIndexed(),
          f = new Vector3(-c.x * r, -(y - SPRING), -c.z * r).normalize();
        p.push(tint(m.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), f)).translate(MID[0] + c.x * (r - d) , y, MID[1] + c.z * (r - d)), hex));
      }
    }
    yield;
    // fil ayakları: altı çini, bilezikli, mukarnaslı başlık
    for (const [u, v] of PIERS) {
      const c = new CylinderGeometry(0.68, 0.68, 2.28, 16, 1, true),
        uv = c.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 8, uv.getY(i) * 4);
      chini.push(c.toNonIndexed().translate(u, 1.36, v));
      p.push(tube(0.76, 0.24, u, 0.12, v, MARBLE, 16), tube(0.66, 2.3, u, 3.8, v, IVORY, 16), ring(0.7, 0.05, 2.54, GILT, u, v, 20), ring(0.7, 0.07, 0.26, GILT, u, v, 20), tube(0.7, 0.3, u, 2.72, v, NAVY, 16), ring(0.7, 0.04, 2.9, GILT, u, v, 20));
      for (let k = 0; k < 3; k++) p.push(tube(0.66 + k * 0.1, 0.16, u, 4.82 + k * 0.15, v, [SAND, GILT, IVORY][k], 16, 0.76 + k * 0.1));
      p.push(block(1.7, 0.14, 1.7, u, 5.2, v, SAND));
    }
    // kasnak, pencereleri ve kubbe
    p.push(tint(new CylinderGeometry(R1, R1, 1.8, 48, 1, true).scale(-1, 1, 1).translate(MID[0], RING + 0.9, MID[1]), IVORY), ring(R1 - 0.05, 0.13, RING + 0.02, GILT), ring(R1 - 0.03, 0.09, RING + 1.78, GILT), ring(R1 - 0.02, 0.2, RING - 0.16, NAVY));
    for (let k = 0; k < 20; k++) {
      const a = ((k + 0.5) * PI) / 10;
      panes.push(panel(0.78, 1.36, MID[0] + (R1 - 0.12) * sin(a), RING + 0.95, MID[1] + (R1 - 0.12) * cos(a), a + PI));
    }
    const bowl = new SphereGeometry(R1, 48, 14, 0, PI * 2, 0, PI / 2).scale(-1, 0.86, 1),
      uv = bowl.attributes.uv;
    // desen etekten göbeğe: tuvalin üstü göbektir
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 24, (uv.getY(i) - 0.5) * 2);
    paint.push(bowl.toNonIndexed().translate(MID[0], RING + 1.8, MID[1]));
    p.push(tint(new CircleGeometry(0.5, 24).rotateX(PI / 2).translate(MID[0], RING + 1.8 + R1 * 0.86 - 0.05, MID[1]), GILT));
    yield;
    // mihrap: mermer çerçeve, çinili niş, kat kat daralan kavsara
    const M = MID[1];
    p.push(block(0.3, 5.1, 3.1, 4.7, 2.55, M, MARBLE), block(0.36, 0.2, 3.4, 4.72, 5.16, M, GILT), block(0.32, 0.26, 3.2, 4.72, 5.36, M, MARBLE));
    for (let k = -4; k <= 4; k++) p.push(tint(new ConeGeometry(0.15, 0.4, 4).translate(4.74, 5.66, M + k * 0.36), k % 2 ? GILT : MARBLE));
    (p.push(block(0.05, 4.6, 2.5, 4.86, 2.36, M, NAVY)), chini.push(panel(2.26, 4.4, 4.89, 2.32, M, PI / 2, 0.4, 0.4)));
    {
      // niş yarım silindirdir; yüzeyi duvarın önünde koyulaşarak derin görünür
      const list = [],
        tone = new Color();
      for (let j = 0; j < 9; j++)
        for (let i = 0; i < 12; i++) {
          const y0 = j < 5 ? j * 0.5 : 2.5 + (j - 5) * 0.32,
            y1 = j < 4 ? y0 + 0.5 : j === 4 ? 2.5 : y0 + 0.32,
            w = (y) => (y <= 2.5 ? 0.74 : 0.74 * sqrt(max(0, 1 - ((y - 2.5) / 1.28) ** 1.5))),
            q = (y, k) => [4.91, y, M + w(y) * cos((k * PI) / 12)],
            dark = 0.42 + 0.58 * abs(cos(((i + 0.5) * PI) / 12)) ** 1.4;
          tone.set(j < 5 ? 0x2f8f8a : [0xd9b24a, 0x1d3f6e, 0xe9e4d8, 0xd9b24a][j - 5]).multiplyScalar(dark);
          list.push(quads([[q(y0, i), q(y0, i + 1), q(y1, i + 1), q(y1, i)]], tone));
        }
      p.push(...list);
    }
    for (const s of [-1, 1]) {
      p.push(tube(0.09, 2.6, 4.98, 1.3, M + s * 0.88, MARBLE, 10), ball(0.12, 4.98, 2.64, M + s * 0.88, GILT));
      // şamdanlar
      p.push(tube(0.26, 0.1, 5.5, 0.05, M + s * 1.5, GILT, 14, 0.2), tube(0.06, 0.7, 5.5, 0.44, M + s * 1.5, GILT, 10), ball(0.12, 5.5, 0.5, M + s * 1.5, GILT), tube(0.2, 0.07, 5.5, 0.82, M + s * 1.5, GILT, 14, 0.24), tube(0.11, 0.9, 5.5, 1.3, M + s * 1.5, 0xf6efdc, 12));
      lights.push([5.5, 1.84, M + s * 1.5, 0.32]);
    }
    p.push(tint(new CircleGeometry(1.02, 32).rotateY(PI / 2).translate(4.63, 8.2, M), SAND));
    // imamın seccadesi
    p.push(block(1.5, 0.012, 0.86, 6.35, 0.006, M, 0x1f5a48), block(1.36, 0.014, 0.72, 6.35, 0.007, M, 0x2a7560), block(0.9, 0.016, 0.06, 6.35, 0.008, M, GILT));
    // minber: kıbleye doğru çıkan merdiven, köşkü ve külahı
    const m0 = 13.8;
    for (let k = 0; k < 10; k++) p.push(block(0.36, 0.25 * (k + 1), 1.02, 9 - k * 0.36, 0.125 * (k + 1), m0, MARBLE), block(0.36, 0.012, 0.66, 9 - k * 0.36, 0.25 * (k + 1) + 0.006, m0, 0x8c1f25));
    for (const s of [-1, 1]) {
      const z = m0 + s * 0.56;
      p.push(quads(s > 0 ? [[[9.2, 0, z], [9.2, 0.95, z], [5.5, 3.45, z], [5.5, 0, z]]] : [[[9.2, 0, z], [5.5, 0, z], [5.5, 3.45, z], [9.2, 0.95, z]]], 0xe2d9c4));
      p.push(quads([[[9.2, 0.95, z - 0.05], [5.5, 3.45, z - 0.05], [5.5, 3.45, z + 0.05], [9.2, 0.95, z + 0.05]].reverse()], GILT));
      for (let k = 0; k < 4; k++) p.push(tint(new CircleGeometry(0.24 + k * 0.1, 8).toNonIndexed().rotateY(s > 0 ? 0 : PI).translate(8.2 - k * 0.72, 0.5 + k * 0.42, z + s * 0.012), k % 2 ? TEAL : NAVY), tint(new CircleGeometry(0.12 + k * 0.05, 8).toNonIndexed().rotateY(s > 0 ? 0 : PI).translate(8.2 - k * 0.72, 0.5 + k * 0.42, z + s * 0.018), GILT));
      for (const u of [4.8, 5.5]) p.push(tube(0.05, 2.1, u, 3.5, z - s * 0.06, MARBLE, 8));
      p.push(tube(0.06, 2.6, 9.22, 1.3, z - s * 0.02, MARBLE, 8));
    }
    (p.push(block(0.9, 0.14, 1.24, 5.15, 2.5, m0, MARBLE), block(0.12, 2.5, 1.2, 4.72, 1.25, m0, MARBLE), block(0.95, 0.26, 1.3, 5.15, 4.6, m0, GILT), block(0.1, 0.34, 1.2, 9.22, 2.66, m0, GILT), block(0.02, 1.9, 0.8, 9.2, 1.15, m0, 0x1f5a48)));
    p.push(tint(new ConeGeometry(0.66, 2.3, 8, 1, true).translate(5.15, 5.85, m0), 0x2c6f62), ball(0.12, 5.15, 7.06, m0, GILT), tint(new TorusGeometry(0.15, 0.03, 6, 14, PI * 1.5).rotateZ(PI * 0.75).rotateY(PI / 2).translate(5.15, 7.36, m0), GILT));
    // vaaz kürsüsü
    p.push(block(1.4, 0.9, 1.4, 5.5, 0.45, 26.9, WOOD), block(1.2, 0.1, 1.2, 5.5, 0.94, 26.9, 0x1f5a48), block(0.08, 0.9, 1.4, 4.84, 1.3, 26.9, WOOD), block(1.4, 0.4, 0.08, 5.5, 1.06, 27.56, WOOD), block(1.4, 0.4, 0.08, 5.5, 1.06, 26.24, WOOD));
    for (let k = 0; k < 3; k++) p.push(block(0.3, 0.3 * (k + 1), 0.7, 6.34 + (2 - k) * 0.3, 0.15 * (k + 1), 26.9, WOOD));
    yield;
    // mahfil: girişin üstündeki ahşap balkon, kafesli korkuluk
    p.push(block(2.9, 0.16, 18.8, 21.95, 3.36, MID[1], WOOD), block(0.1, 0.34, 18.8, 20.5, 3.36, MID[1], 0x7d5230));
    for (let k = 0; k <= 47; k++) p.push(block(0.045, 0.86, 0.045, 20.52, 3.9, V0 + k * 0.4, 0x7d5230));
    for (const y of [3.66, 3.98, 4.34]) p.push(block(0.07, 0.06, 18.8, 20.52, y, MID[1], WOOD));
    for (const v of [15.8, 22.2]) p.push(tube(0.12, 3.3, 20.7, 1.65, v, 0x7d5230, 12), block(0.4, 0.14, 0.4, 20.7, 3.2, v, GILT), block(0.36, 0.14, 0.36, 20.7, 0.07, v, MARBLE));
    for (let k = 0; k < 6; k++) (p.push(ball(0.1, 22, 3.2, V0 + 1.6 + k * 3.12, 0xfff0cf)), lights.push([22, 3.16, V0 + 1.6 + k * 3.12, 0.5]));
    // kapı: geçmeli ahşap, deri perde
    p.push(block(0.1, 3, 2.7, 23.36, 1.5, 19, SAND), block(0.1, 2.75, 2.3, 23.32, 1.37, 19, WOOD), block(0.03, 2.6, 0.03, 23.26, 1.3, 19, GILT));
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p.push(block(0.02, 0.5, 0.84, 23.265, 0.42 + k * 0.62, 19 + s * 0.56, k % 2 ? 0x7d5230 : 0x8a5c36), tint(new CircleGeometry(0.14, 8).toNonIndexed().rotateY(-PI / 2).translate(23.25, 0.42 + k * 0.62, 19 + s * 0.56), GILT));
    // ayakkabılık ve kitaplık
    p.push(block(0.56, 0.06, 3, 23.02, 1.62, 14.9, WOOD), block(0.03, 1.6, 3, 23.32, 0.8, 14.9, WOOD));
    for (let j = 0; j < 4; j++) {
      p.push(block(0.54, 0.04, 3, 23.02, 0.08 + j * 0.38, 14.9, 0x8a5c36));
      for (let k = 0; k < 8; k++) if ((j * 5 + k * 3) % 7 > 1) for (const e of [-0.055, 0.055]) p.push(tint(new BoxGeometry(0.26, 0.09, 0.09).translate(22.98, 0.15 + j * 0.38, 13.62 + k * 0.36 + e), [0x2a2320, 0xf0ede4, 0x5a3a24, 0x1c1d22, 0x3a4a66][(j * 3 + k) % 5]));
    }
    for (const v of [13.38, 16.42]) p.push(block(0.56, 1.64, 0.05, 23.02, 0.82, v, WOOD));
    p.push(block(0.4, 2.1, 0.05, 23.16, 1.05, 22, WOOD), block(0.4, 2.1, 0.05, 23.16, 1.05, 25, WOOD), block(0.03, 2.1, 3, 23.34, 1.05, 23.5, 0x4d2f1b));
    for (let j = 0; j < 5; j++) {
      p.push(block(0.38, 0.04, 3, 23.16, 0.06 + j * 0.5, 23.5, WOOD));
      if (j < 4) for (let k = 0; k < 34; k++) p.push(block(0.22, 0.3 + ((k * 7) % 5) * 0.02, 0.066, 23.18, 0.24 + j * 0.5, 22.1 + k * 0.084, [0x1f5a48, 0x7a1f24, 0x1d3f6e, 0x3a2a1c, 0x8a6a2a][(k * 3 + j) % 5]));
    }
    // oyuncunun girişte bıraktığı ayakkabılar
    for (const e of [-0.07, 0.07]) p.push(tint(new BoxGeometry(0.28, 0.1, 0.1).translate(22.7, 0.07, 17.4 + e), 0xf4f2ec), tint(new BoxGeometry(0.14, 0.07, 0.09).translate(22.77, 0.13, 17.4 + e), 0xf4f2ec));
    // rahleler
    for (const [u, v, a] of [[9.6, 25.6, 0.3], [10.6, 26.6, -0.2], [9.8, 11.9, 0.1]]) {
      for (const s of [-1, 1]) p.push(tint(new BoxGeometry(0.34, 0.5, 0.03).rotateX(s * 0.55).rotateY(a).translate(u, 0.21, v), WOOD), tint(new BoxGeometry(0.28, 0.015, 0.2).rotateX(s * 0.38).translate(0, 0.44, s * 0.1).rotateY(a).translate(u, 0, v), 0xf6f0de));
    }
    yield;
    // avize: kubbeden inen zincirler, iki kat kandil halkası
    p.push(ring(2.9, 0.045, 3.45, GILT), ring(2.9, 0.03, 3.62, GILT), ring(1.6, 0.04, 3.95, GILT), ring(1.6, 0.025, 4.1, GILT), tube(0.02, 11, MID[0], 9.4, MID[1], 0x8a7440, 5), ball(0.22, MID[0], 3.95, MID[1], GILT));
    const bulbs = [];
    for (let k = 0; k < 28; k++) {
      const a = (k * PI) / 14,
        [x, z] = [MID[0] + 2.9 * sin(a), MID[1] + 2.9 * cos(a)];
      (bulbs.push(tint(new SphereGeometry(0.075, 8, 6).scale(1, 1.35, 1).translate(x, 3.34, z), 0xfff1cc)), lights.push([x, 3.34, z, 0.34]));
      if (k % 4 === 0) p.push(limb(new Vector3(x, 3.6, z), new Vector3(MID[0] + 0.3 * sin(a), 8.6, MID[1] + 0.3 * cos(a)), 0.012, 0.012, 0x8a7440, 4), limb(new Vector3(x, 3.45, z), new Vector3(MID[0], 3.95, MID[1]), 0.014, 0.014, GILT, 4));
    }
    for (let k = 0; k < 14; k++) {
      const a = ((k + 0.5) * PI) / 7,
        [x, z] = [MID[0] + 1.6 * sin(a), MID[1] + 1.6 * cos(a)];
      (bulbs.push(tint(new SphereGeometry(0.07, 8, 6).scale(1, 1.35, 1).translate(x, 3.84, z), 0xfff1cc)), lights.push([x, 3.84, z, 0.32]));
    }
    // yan neflerin küçük avizeleri
    for (const [u, v] of [[14, 11.1], [14, 26.9]]) {
      p.push(ring(0.7, 0.03, 3.6, GILT, u, v, 24), tube(0.012, 7.6, u, 7.4, v, 0x8a7440, 4));
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4;
        (bulbs.push(tint(new SphereGeometry(0.07, 8, 6).translate(u + 0.7 * sin(a), 3.5, v + 0.7 * cos(a)), 0xfff1cc)), lights.push([u + 0.7 * sin(a), 3.5, v + 0.7 * cos(a), 0.34]));
      }
    }
    // güneşin pencerelerden süzülüşü
    for (const [u, y] of [[9.1, 5.4], [12.3, 5.4], [15.7, 5.4], [18.9, 5.4]]) {
      const drop = y - 0.05;
      for (const s of [-0.3, 0.3]) beam.push([[u - 0.55 + s, y + 1.1, V1], [u + 0.55 + s, y + 1.1, V1], [u + 0.55 + s + 0.667 * drop, 0.05, V1 - 1.25 * drop], [u - 0.55 + s + 0.667 * drop, 0.05, V1 - 1.25 * drop]]);
    }
    yield;

    // köşeler ve üst taraflar koyulaşır, zemine yakın yerler halının kızıllığını alır
    const shell = merge(p),
      pos = shell.attributes.position,
      col = shell.attributes.color;
    yield;
    for (let i = 0; i < pos.count; i++) {
      const [x, y, z] = [pos.getX(i), pos.getY(i), pos.getZ(i)],
        edge = min(x - U0, U1 - x, z - V0, V1 - z),
        k = (0.86 + 0.14 * min(1, y / 2.2)) * (1 - 0.16 * max(0, min(1, (y - 6) / 8))) * (0.9 + 0.1 * min(1, max(0, edge) / 2)),
        warm = 0.05 * max(0, 1 - y / 2.6);
      col.setXYZ(i, min(1, col.getX(i) * k * (1 + warm)), col.getY(i) * k * (1 - warm), col.getZ(i) * k * (1 - warm));
    }
    g.add(new Mesh(shell, mat));
    yield;
    add(chini, new MeshLambertMaterial({ map: tile() }));
    yield;
    add(paint, new MeshLambertMaterial({ map: domeTex(), side: DoubleSide }));
    yield;
    {
      // halı: bölmeler kıbleye bakar, saf çizgileri 1,25 m arayla
      const [w, l] = [18.8, 17.7],
        rug = new PlaneGeometry(w, l),
        q = rug.attributes.uv;
      for (let i = 0; i < q.count; i++) q.setXY(i, (q.getX(i) - 0.5) * (w / 0.7) + 0.5, ((q.getY(i) - 1) * l) / 1.25 + (4.6 + 1.25 * 4 - 9.05) / 1.25);
      rug.rotateX(-PI / 2).rotateY(PI / 2).translate(4.6 + l / 2, 0.004, MID[1]);
      add([rug.toNonIndexed()], new MeshLambertMaterial({ map: rugTex() }));
    }
    yield;
    const day = basic({ map: glassTex(), transparent: true, depthWrite: false }),
      round = canvasTex(128, 128, (c) => {
        const hue = ["#3f8fd0", "#e8b93a", "#cf4436", "#3aa276"];
        c.fillStyle = "#8d8574";
        c.beginPath();
        (c.arc(64, 64, 62, 0, 7), c.fill());
        for (const [n, r, s] of [[14, 50, 9], [9, 29, 8], [1, 0, 12]]) for (let k = 0; k < n; k++) (c.fillStyle = hue[k % 4]), c.beginPath(), c.arc(64 + r * cos((k * 2 * PI) / n), 64 + r * sin((k * 2 * PI) / n), s, 0, 7), c.fill();
      }),
      rose = basic({ map: round, transparent: true, depthWrite: false });
    (add(panes, day, 1), add([panel(1.8, 1.8, 4.68, 8.2, M, PI / 2)], rose, 1));
    const shaft = quads(beam, 0xffffff),
      sc = shaft.attributes.color,
      sp = shaft.attributes.position;
    for (let i = 0; i < sc.count; i++) {
      const f = max(0, min(1, sp.getY(i) / 6)) ** 0.8;
      sc.setXYZ(i, f, f * 0.93, f * 0.78);
    }
    const rays = basic({ vertexColors: true, transparent: true, opacity: 0.1, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
    add([shaft], rays, 5);
    // levhalar
    NAMES.forEach((d, i) => {
      const t = canvasTex(256, 256, (c) => {
          c.fillStyle = "#c79a35";
          (c.beginPath(), c.arc(128, 128, 127, 0, 7), c.fill());
          c.fillStyle = "#12241f";
          (c.beginPath(), c.arc(128, 128, 113, 0, 7), c.fill());
          (c.translate(128, 128), c.scale(0.8, 0.8));
          c.fillStyle = "#efcf72";
          c.fill(new Path2D(d));
        }),
        m = new Mesh(new CircleGeometry(0.92, 40), new MeshLambertMaterial({ map: t }));
      m.position.set(4.72, 5.1, M + (i ? 3.05 : -3.05));
      m.rotation.y = PI / 2;
      g.add(m);
    });
    {
      // namaz vakitleri panosu
      const t = canvasTex(256, 160, (c) => {
          c.fillStyle = "#0d0f12";
          c.fillRect(0, 0, 256, 160);
          c.strokeStyle = "#c79a35";
          c.lineWidth = 6;
          c.strokeRect(3, 3, 250, 154);
          c.font = "bold 17px sans-serif";
          c.textAlign = "left";
          [["İMSAK", "04:30"], ["GÜNEŞ", "07:00"], ["ÖĞLE", "13:00"], ["İKİNDİ", "16:00"], ["AKŞAM", "18:30"], ["YATSI", "20:00"]].forEach(([a, b], i) => {
            c.fillStyle = "#f0ead8";
            c.fillText(a, 20, 31 + i * 23);
            c.fillStyle = "#ff5a3c";
            c.fillText(b, 170, 31 + i * 23);
          });
        }),
        m = new Mesh(new PlaneGeometry(1.5, 0.94), new MeshBasicMaterial({ map: t }));
      m.position.set(4.68, 3.7, 25.9);
      m.rotation.y = PI / 2;
      g.add(m);
    }
    const bulb = basic({ vertexColors: true });
    add(bulbs, bulb);
    const halo = glows(g, lights.map(([x, y, z, r]) => [x + A, y + FLOOR, z + B, r]), 0xffc67a);
    Object.assign(look, { day, rose, rays, halo });
    yield;
    // cemaat: imam, safta dört kişi, arkada iki kadın
    const face = -PI / 2;
    function* folk(at, make, o) {
      const spot = new Group();
      spot.position.set(at[0], 0.005, at[1]);
      spot.rotation.y = -face;
      g.add(spot);
      const human = make(spot),
        { head } = human.userData.rig;
      yield;
      if (!o.girl) ownHead(human, !!o.cap, !!o.dress);
      socks(human, true);
      yield;
      o.dress && drape(human, o.dress, mergeGeometries);
      if (o.girl) head.getObjectByName("sac").visible = false;
      if (o.cap) {
        // takke ya da imamın sarığı
        const hue = { sarik: 0x7a1f24, koyu: 0x26324a }[o.cap] || 0xf4f1e8;
        const list = [tint(new SphereGeometry(1, 18, 8, 0, PI * 2, 0, PI * 0.54).scale(0.103, o.cap === "sarik" ? 0.135 : 0.108, 0.127).rotateX(0.1).translate(0, 0.066, 0.013), hue)];
        if (o.cap === "sarik") for (let k = 0; k < 3; k++) list.push(tint(new TorusGeometry(0.105, 0.026, 7, 20).scale(0.98, 1.2, 1).rotateX(PI / 2 + 0.12).translate(0, 0.074 + k * 0.028, 0.012), k % 2 ? 0xf7f4ec : 0xece7da));
        head.add(new Mesh(mergeGeometries(list), cloth));
      }
      human.traverse((m) => (m.castShadow = false));
      castPlanar(human);
      flock.push({ human, girl: !!o.girl, keep: { rate: 7 + ((flock.length * 5) % 4) } });
      yield;
    }
    yield* folk(FLOCK.imam, (s) => makePerson(s, 0x2a2b30, false, 9, false, true, false, "", 0x5a544c), { dress: { hex: 0x1b1c20, trim: 0xe8e2d2 }, cap: "sarik" });
    const MEN = [[0x3f5a78, 0, 0xb9b5ad, "takke"], [0x6d5a43, 5, 0x4a4038, "takke"], [0x53604a, 4, 0x8f8b84, "takke"], [0x7a6a58, 1, 0x3a2f28, "koyu"]];
    for (const [i, at] of FLOCK.men.entries()) {
      const [hue, type, hair, cap] = MEN[i];
      yield* folk(at, (s) => makePerson(s, hue, false, type, false, true, false, "", hair), { cap });
    }
    for (const [i, at] of FLOCK.women.entries()) {
      yield* folk(at, (s) => makePerson(s, 0xffffff, false, 1, false, false, false, ["w1", "w7"][i]), { girl: true, dress: { hex: [0xdfe6ea, 0xcdb9c6][i], veiled: true } });
    }
    return true;
  }
  const flock = [],
    look = {};
  let work = null,
    ready = false,
    // cemaatin saati: oyuncu ya da arkadaşı kılarken onunla birlikte, o bırakınca namaz bitene kadar kendi başına
    clock = null;
  const step = () => {
    work ??= raise();
    if (work.next().done) ready = true;
    return ready;
  };
  return {
    /** Oyuncunun ve arkadaşların içerideki görünüşü: çorap, kadınlarda namaz elbisesi. */
    dress(human, inside, girl) {
      const d = human.userData;
      if (!inside && !d.indoors) return;
      socks(human, inside);
      if (inside && girl && !d.robe) d.robe = drape(human, { hex: 0xe4dcea, veiled: true }, mergeGeometries);
      for (const m of d.robe || NONE) m.visible = inside;
      if (d.robe) d.rig.head.getObjectByName("sac").visible = !inside;
      d.indoors = inside;
    },
    /** at: oyuncu; inside: içeride mi; near: kapıya yakın mı (önceden kurulur); players: namazı izlenecek oyuncular. Yeni kurulan parçaları verir. */
    update(dt, t, at, inside, near, night, players) {
      let fresh = null;
      if (!ready && (inside || near)) {
        if (inside) while (!step());
        else step();
        if (ready) fresh = g;
      }
      g.visible = inside && ready;
      if (!g.visible) return fresh;
      look.day.color.setRGB(1.05 - 0.93 * night, 1.03 - 0.89 * night, 1 - 0.78 * night);
      look.rose.color.copy(look.day.color);
      look.rays.opacity = 0.1 * (1 - night);
      look.halo.material.uniforms.power.value = 0.55 + 0.45 * night;
      const prayers = players.flatMap((q) => q.pr || []),
        lead = prayers.find((p) => p.s === 1) || prayers.find((p) => p.s === 2);
      if (lead) clock = { s: 1, t: lead.s === 1 ? lead.t : lead.f + lead.t, k: lead.k, f: 0 };
      else if (clock) {
        clock.t += dt;
        const q = prayerNow(clock);
        if (q.at.text === "Dua" && q.at.to === "diz") clock = null;
      }
      const mix = clock ? prayerNow(clock).mix : [["otur", 1]];
      flock.forEach((q, i) => {
        posePrayer(q.human, mix, q.keep, dt, q.girl);
        // beklerken hafifçe sallanır, tespih çeker
        if (!clock) q.human.userData.rig.chest.rotation.x -= 0.02 + 0.02 * sin(t * 1.1 + i * 1.7);
      });
      return fresh;
    },
  };
}
const NONE = [];
