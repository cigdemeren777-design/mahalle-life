// Zifir V6: neon çizgili siyah spor SUV (araç 16).
// Gövde shell.js'in kıvrımlı yüzeyidir; far, ızgara, cam yüzeyden kesilir, krom kemer, neon ve kapı aralığı üstüne serilir.
import { AdditiveBlending, Color, CylinderGeometry, Mesh, MeshBasicMaterial, MeshPhongMaterial, Path, Shape, ShaderMaterial, ShapeGeometry, TorusGeometry } from "./three.module.min.js";
import { Bag, bell, clamp, cross, curve, cut, face, hull, lay, mesh, minus, outward, region, silhouette, soft, sunk, surface, tinted, unit, wall, within } from "./shell.js";

const { sin, cos, min, max, abs, hypot, PI } = Math;
/** Dingilin yarısı, tekerin yarıçapı, tekerin yana uzaklığı */
export const AXLE = 1.41,
  TYRE = 0.345,
  TRACK = 0.835;

// Kesitler: yükseklik, burnun z'si, kuyruğun z'si, yarı en, ön köşenin derinliği, arka köşenin derinliği, köşelerin sertliği
const LOW = [
    [0.15, -1.99, 2.08, 0.87, 0.75, 0.5, 2.7, 4.2],
    [0.22, -2.09, 2.16, 0.905, 0.78, 0.54, 2.7, 4.0],
    [0.32, -2.13, 2.19, 0.915, 0.8, 0.6, 2.6, 3.7],
    [0.43, -2.14, 2.2, 0.92, 0.82, 0.66, 2.6, 3.3],
    [0.54, -2.128, 2.195, 0.93, 0.84, 0.72, 2.5, 3.0],
    [0.64, -2.112, 2.185, 0.94, 0.86, 0.72, 2.45, 2.95],
    [0.74, -2.092, 2.17, 0.948, 0.89, 0.72, 2.4, 2.9],
    [0.81, -2.055, 2.155, 0.946, 0.89, 0.72, 2.4, 2.9],
    [0.87, -1.985, 2.145, 0.94, 0.89, 0.72, 2.35, 2.9],
    [0.925, -1.86, 2.14, 0.928, 0.86, 0.72, 2.3, 2.85],
    [0.968, -1.7, 2.135, 0.912, 0.82, 0.72, 2.3, 2.8],
    [1.0, -1.52, 2.125, 0.896, 0.77, 0.72, 2.3, 2.7],
    [1.022, -1.33, 2.11, 0.88, 0.7, 0.72, 2.3, 2.6],
    [1.038, -1.13, 2.085, 0.868, 0.58, 0.72, 2.3, 2.5],
    [1.048, -0.95, 2.05, 0.854, 0.44, 0.72, 2.3, 2.45],
  ],
  HIGH = [
    [1.03, -0.94, 2.05, 0.855, 0.42, 0.72, 2.3, 2.45],
    [1.12, -0.795, 1.962, 0.826, 0.37, 0.71, 2.35, 2.45],
    [1.2, -0.648, 1.868, 0.795, 0.35, 0.7, 2.4, 2.45],
    [1.28, -0.525, 1.775, 0.763, 0.35, 0.69, 2.45, 2.45],
    [1.35, -0.42, 1.69, 0.735, 0.36, 0.68, 2.5, 2.5],
    [1.41, -0.315, 1.6, 0.71, 0.38, 0.66, 2.6, 2.6],
    [1.455, -0.225, 1.47, 0.688, 0.42, 0.62, 2.7, 2.7],
    [1.492, -0.13, 1.3, 0.66, 0.46, 0.58, 2.7, 2.7],
    [1.52, -0.035, 1.12, 0.615, 0.5, 0.5, 2.6, 2.6],
    [1.54, 0.06, 0.95, 0.52, 0.42, 0.4, 2.5, 2.5],
    [1.551, 0.18, 0.78, 0.34, 0.25, 0.25, 2.4, 2.4],
    [1.556, 0.3, 0.64, 0.12, 0.1, 0.1, 2.3, 2.3],
  ];
/** Yandaki kabarıklıklar: çamurluklar, arka omuz, içe çekik kapı altı */
function swell(z, y) {
  let r = min(hypot(z + AXLE, y - TYRE), hypot(z - AXLE, y - TYRE)),
    door = soft(-1.0, -0.7, z) * soft(1.05, 0.75, z);
  return (
    0.02 * soft(0.485, 0.45, r) +
    0.016 * bell((r - 0.4) / 0.24) +
    0.03 * bell((z - 1.38) / 0.5) * bell((y - 0.84) / 0.13) +
    0.012 * bell((z + 1.3) / 0.4) * bell((y - 0.86) / 0.12) -
    door * (0.034 * bell((y - 0.47) / 0.12) - 0.012 * bell((y - 0.33) / 0.06)) -
    0.012 * bell(z / 0.7) * soft(1.0, 0.8, y) +
    0.007 * soft(0.9, 0.925, y) * soft(0.985, 0.95, y) * door
  );
}
/** Kaputun ortası burna doğru daralan V biçiminde kabarıktır. */
const ridge = (z) => 0.2 + clamp((z + 1.95) / 0.95) * 0.36,
  hood = (x, z) => 0.017 * soft(0.05, -0.02, abs(x) - ridge(z)) * soft(-0.9, -1.12, z) * soft(-2.06, -1.8, z) - 0.012 * bell((abs(x) - ridge(z) - 0.1) / 0.06) * soft(-0.95, -1.2, z) * soft(-1.95, -1.6, z);
/** Ön tampondaki oyuk, V'nin çevresindeki kabarık çerçeve, far altındaki kırım: yüzeyden dışarı kaç metre */
const JAW = [[0.17, 0.455], [0.42, 0.5], [0.72, 0.512], [0.82, 0.45], [0.85, 0.3], [0.8, 0.205], [0.1, 0.2], [0.09, 0.27]],
  SHIELD = [[-0.17, 0.72], [0.17, 0.72], [0.02, 0.29], [-0.02, 0.29]];
function sculpt(x, y) {
  let v = x < 0.26 && y < 0.8 && y > 0.2 ? within(SHIELD, x, y) : 1,
    slope = clamp((x - 0.3) / 0.45),
    fold = y - (0.625 - 0.05 * slope);
  return (
    (y < 0.52 && y > 0.195 && x > 0.08 ? -0.03 * soft(0.0, -0.03, within(JAW, x, y)) : 0) +
    0.016 * soft(0.05, 0.02, v) -
    0.008 * bell((v - 0.07) / 0.02) * soft(0.76, 0.7, y) +
    soft(0.24, 0.36, x) * soft(0.84, 0.7, x) * (0.012 * soft(0.03, 0.0, fold) * soft(-0.07, -0.01, fold) - 0.008 * bell((fold - 0.03) / 0.022)) +
    0.012 * bell((y - 0.835) / 0.02) * soft(0.9, 0.7, x)
  );
}
const { at, end, front, rear, side, tiles, low, high } = surface(LOW, HIGH, (low, u, v, p, w) => {
  if (!low) return;
  p[0] += swell(p[2], p[1]) * soft(0.45, 0.85, u) * soft(2.6, 2.15, u);
  if (u >= 1) return;
  p[1] += hood(p[0], p[2]) * soft(7.6, 9, v) * soft(14, 12.6, v);
  if (p[1] >= 0.88) return;
  // öne ve biraz yana
  let d = sculpt(p[0], p[1]) * soft(1, 0.86, u),
    k = p[0] / w;
  ((p[2] -= d * Math.sqrt(1 - k * k * 0.8)), (p[0] += d * k * 0.6));
});
// ---- fotoğraftan ölçülen çizgiler
const ARC = curve([[-0.7, 1.044, 1], [-0.561, 1.149], [-0.369, 1.291], [-0.153, 1.4], [0.04, 1.452], [0.24, 1.474], [0.45, 1.481], [0.76, 1.466], [1.025, 1.424], [1.24, 1.358], [1.352, 1.306], [1.396, 1.25], [1.374, 1.192], [1.29, 1.13], [1.17, 1.1], [0.88, 1.08], [0.4, 1.063], [-0.08, 1.052]], true, 4),
  SCREEN = [[-0.75, 1.07], [0.75, 1.07], [0.735, 1.12], [0.585, 1.43], [0.545, 1.458], [-0.545, 1.458], [-0.585, 1.43], [-0.735, 1.12]],
  HATCH = [[-0.6, 1.088], [0.6, 1.088], [0.66, 1.125], [0.66, 1.2], [0.6, 1.345], [0.55, 1.385], [-0.55, 1.385], [-0.6, 1.345], [-0.66, 1.2], [-0.66, 1.125]],
  LAMP = curve([[0.335, 0.704, 1], [0.6, 0.768], [0.8, 0.822], [0.872, 0.832], [0.893, 0.79], [0.873, 0.71], [0.79, 0.662], [0.7, 0.662], [0.6, 0.684], [0.46, 0.688]], true, 3),
  V = [[-0.172, 0.703], [0.172, 0.703], [0.02, 0.3], [-0.02, 0.3]],
  DUCT = [[0.204, 0.393], [0.67, 0.45], [0.753, 0.285], [0.504, 0.23], [0.095, 0.226]],
  TAIL = curve([[0.346, 0.922, 1], [0.5, 0.94], [0.7, 0.956], [0.83, 0.954], [0.87, 0.915], [0.848, 0.862], [0.76, 0.828], [0.65, 0.816], [0.52, 0.852], [0.4, 0.894]], true, 3),
  PIPES = curve([[0.47, 0.335], [0.74, 0.335], [0.82, 0.3], [0.83, 0.2], [0.78, 0.155], [0.5, 0.152], [0.41, 0.18], [0.4, 0.27]], true, 3),
  GRID = [[-0.37, 0.28], [0.37, 0.28], [0.45, 0.155], [-0.45, 0.155]];
/** Çamurluk ağzı: alttan açık yuvarlak */
const mouth = (z, y) => {
  let d = min(abs(z + AXLE), abs(z - AXLE));
  return (y > TYRE ? hypot(d, y - TYRE) : d) - 0.388;
};
const NEON_LINES = [
  // ortadaki amblem V'nin üst çizgisini böler
  [[[-0.05, 0.692], [-0.152, 0.692]], front], [[[0.05, 0.692], [0.152, 0.692]], front],
  [[[-0.168, 0.668], [0, 0.312], [0.168, 0.668]], front],
];

let model = null;
/** Bütün parçalar bir kez hesaplanır, sonra her araç aynı biçimleri kullanır. */
function build() {
  let bag = new Bag(),
    tris = [...tiles(LOW, 3, 21, 18, 12), ...tiles(HIGH, 1.5, 12, 12, 11)];
  let ahead = (t) => t[0].u < 1.01 && t[1].u < 1.01 && t[2].u < 1.01,
    behind = (t) => t[0].u > 1.99 && t[1].u > 1.99 && t[2].u > 1.99,
    xy = (p) => [p[0], p[1]],
    zy = (p) => [p[2], p[1]],
    piece,
    take = (which, plane, poly) => (([piece, tris] = region(tris, which, plane, poly)), piece);
  // çamurluk ağızları
  [, tris] = cut(tris, (p) => (p[0] < 0.6 ? 1 : mouth(p[2], p[1])));
  // yan camlar ve aradaki direkler
  let panes = take((t) => t.some((q) => q.u > 0.3 && q.u < 2.8), zy, ARC),
    pillar = (p) => {
      let b = p[2] - (0.36 + (p[1] - 1.05) * 0.19), // B direği hafif yatık
        c = p[2] - (1.135 - (p[1] - 1.1) * 0.16);
      return min(abs(b) - 0.075, abs(c) - 0.019);
    };
  // ince direkler tek seferde kaçmasın diye önce ortalarından kesilir
  for (let f of [(p) => p[2] - (0.36 + (p[1] - 1.05) * 0.19), (p) => p[2] - (1.135 - (p[1] - 1.1) * 0.16)]) panes = cut(panes, f).flat();
  let [posts, clear] = cut(panes, pillar);
  bag.add("dark", posts);
  let glass = [...clear, ...take(ahead, xy, SCREEN), ...take(behind, xy, HATCH)];
  bag.add("glass", glass);
  // cam tavan
  let roof = take((t) => t.every((q) => q.p[1] > 1.45), (p) => [p[0], p[2]], [[-0.53, 0.06], [0.53, 0.06], [0.53, 0.98], [-0.53, 0.98]]);
  bag.add("gloss", roof);
  // farlar, ızgara, hava girişleri, stoplar, egzoz yuvaları
  bag.add("lamp", sunk(take(ahead, xy, LAMP), 0.02));
  bag.add("dark", wall(LAMP, front, 0.022));
  bag.add("dark", sunk(take(ahead, xy, V), 0.05));
  bag.add("dark", wall(V, front2, 0.052), 1);
  bag.add("dark", sunk(take(ahead, xy, DUCT), 0.06));
  bag.add("dark", wall(DUCT, front, 0.062));
  let wire = [];
  mesh(wire, V, front2, 0.052, 0.05);
  bag.add("wire", wire, 1);
  mesh((wire = []), DUCT, front, 0.06, 0.06);
  bag.add("wire", wire);
  bag.add("stop", sunk(take(behind, xy, TAIL), 0.008));
  bag.add("dark", sunk(take(behind, xy, PIPES), 0.05));
  bag.add("dark", wall(PIPES, rear, 0.052));
  bag.add("matte", sunk(take(behind, xy, GRID), 0.03));
  bag.add("paint", lay(PIPES, rear, [[-0.014, 0], [0, 0.012], [0.014, 0]], { closed: true, step: 0.08 }));
  bag.add("paint", lay([[0.42, 0.155], [0.36, 0.29], [0, 0.29]], rear, [[-0.014, 0], [0, 0.012], [0.014, 0]], { step: 0.08 }));
  bag.add("dark", sunk(take((t) => ahead(t) && t[0].p[1] > 0.88, (p) => [p[0], p[2]], [[0.33, -1.3], [0.4, -1.26], [0.36, -1.56], [0.26, -1.74], [0.235, -1.72]]), 0.012));
  // kaputun yan aralığı: kıvrım sert olduğundan üstüne serilmez, yüzeyin kendisinden kesilir
  {
    let edge = (z) => 0.8 + 0.017 * soft(-1.69, -1.35, z) - 0.02 * soft(-1.15, -0.9, z),
      near = [],
      far = [],
      slit;
    for (let t of tris) (t.every((q) => q.p[1] > 0.875 && q.p[1] < 1.05 && q.p[2] < -0.8) ? near : far).push(t);
    let [inner, outer] = cut(near, (p) => p[0] - edge(p[2]));
    [slit, outer] = cut(outer, (p) => p[0] - edge(p[2]) - 0.007);
    (bag.add("gap", slit), (tris = [...far, ...inner, ...outer]));
  }
  // alt dudaklar mat siyah, gerisi boya
  let skirt;
  [skirt, tris] = cut(tris, (p) => p[1] - 0.2);
  bag.add("matte", skirt);
  bag.add("paint", tris);
  // cam açıkken görünen iç yüz: tavan ve direklerin tersi
  bag.add("lining", [...tris, ...posts, ...roof].filter((t) => t.every((q) => q.p[1] > 1.05)).map((t) => [t[0], t[2], t[1]].map((q) => ({ p: q.p.map((c, k) => c - q.n[k] * 0.012), n: q.n.map((c) => -c) }))));

  // gövde ile cam arasındaki dar oluk: cam altı ızgarası, kemer altı
  {
    let rim = Array.from({ length: 41 }, (_, i) => [at(LOW, (i * 3) / 40, LOW.length - 1), at(HIGH, (i * 3) / 40, 0.12)]),
      out = [];
    for (let i = 0; i < 40; i++) face(out, ...[rim[i][0], rim[i + 1][0], rim[i + 1][1], rim[i][1]].map((p) => ({ p, n: [0, 1, 0] })));
    bag.add("dark", out);
  }
  // ---- krom kemer, kapı ve kapak aralıkları
  let bead = (w, h) => [[-w, 0], [-w * 0.6, h * 0.85], [w * 0.6, h * 0.85], [w, 0]],
    gap = (line, find, one = 0, w = 0.0045, up = 0.0045) => bag.add("gap", lay(line, find, [[-w, up], [w, up]], { step: 0.03 }), one);
  bag.add("chrome", lay(ARC, side, bead(0.0125, 0.012), { closed: true, step: 0.06 }));
  gap(curve([[-0.735, 1.0], [-0.755, 0.85], [-0.745, 0.6], [-0.735, 0.3], [-0.72, 0.245]]), side);
  gap(curve([[0.345, 1.045], [0.3, 0.85], [0.275, 0.6], [0.27, 0.245]]), side);
  gap(curve([[1.36, 1.1], [1.355, 0.98], [1.32, 0.82], [1.18, 0.66]]), side);
  gap([[-0.72, 0.245], [0.95, 0.245]], side);
  gap(curve([[0.676, 1.05], [0.68, 0.95], [0.675, 0.7], [0.665, 0.52], [0.62, 0.47], [0.4, 0.463], [0, 0.462]]), rear);
  gap(curve([[1.27, 0.93], [1.45, 0.93], [1.49, 0.89], [1.49, 0.8], [1.45, 0.765], [1.31, 0.765], [1.26, 0.8], [1.25, 0.88]], true).concat([[1.27, 0.93]]), side, -1, 0.0035);
  // kaput kenarı
  gap(curve([[0, 0.812], [0.35, 0.818], [0.62, 0.842], [0.8, 0.88]]), front);
  // bagaj kapağındaki parlak kırım ve arka tampon omuzu
  bag.add("paint", lay(curve([[0, 0.71], [0.45, 0.71], [0.78, 0.712]]), rear, [[-0.012, 0], [0, 0.009], [0.02, 0]], { step: 0.08 }));
  bag.add("paint", lay(curve([[0, 0.375], [0.4, 0.375], [0.62, 0.38], [0.8, 0.44]]), rear, [[-0.014, 0], [0, 0.016], [0.026, 0]], { step: 0.08 }));

  // ---- neon: parlak çekirdek ve çevresine yayılan ışık
  let NEAR = [1, 0.62, 0.52],
    EDGE = [1, 0.1, 0.05],
    OFF = [0, 0, 0],
    HALO = [1, 1, 1],
    DIM = [0.55, 0.55, 0.55],
    neon = (line, find, one, closed = false) => {
      bag.add("neon", lay(line, find, [[-0.011, 0.002, EDGE], [-0.005, 0.011, EDGE], [0, 0.014, NEAR], [0.005, 0.011, EDGE], [0.011, 0.002, EDGE]], { closed, step: 0.05 }), one);
      bag.add("halo", lay(line, find, [[-0.06, 0.012, OFF], [-0.022, 0.014, DIM], [0, 0.017, HALO], [0.022, 0.014, DIM], [0.06, 0.012, OFF]], { closed, step: closed ? 0.05 : 0.02, fade: 0.05 }), one);
    };
  for (let [line] of NEON_LINES) neon(line, front2, 1);
  neon(DUCT, front, 0, true);

  // ---- farlar: turuncu ışık çizgisi, mercek, çerçeve
  let AMBER = [1, 0.13, 0.0],
    HOT = [1, 0.36, 0.035],
    brow = curve([[0.365, 0.704], [0.6, 0.755], [0.79, 0.806], [0.85, 0.814]]);
  bag.add("lit", lay(brow, front, [[-0.017, -0.002, AMBER], [-0.006, 0.004, AMBER], [0.001, 0.005, HOT], [0.008, 0.004, AMBER], [0.014, -0.002, AMBER]], { step: 0.04 }));
  bag.add("glare", lay(brow, front, [[-0.05, 0.01, OFF], [0, 0.012, [0.75, 0.3, 0.0]], [0.05, 0.01, OFF]], { step: 0.03, fade: 0.06 }));
  bag.add("silver", lay(curve([[0.868, 0.725], [0.845, 0.692], [0.79, 0.674], [0.7, 0.674], [0.6, 0.694], [0.42, 0.7]]), front, bead(0.0055, 0.006), { step: 0.05, sink: 0.008 }));
  for (let [x, y, r] of [[0.735, 0.728, 0.042], [0.635, 0.722, 0.026]]) {
    let ring = Array.from({ length: 16 }, (_, i) => [x + r * cos((i * PI) / 8), y + r * sin((i * PI) / 8)]);
    bag.add("silver", lay(ring, front, bead(0.006, 0.012), { closed: true, step: 0.09, sink: 0.014 }));
    let c = front(x, y),
      rim = ring.map((q) => front(q[0], q[1]));
    bag.add("lens", outward(rim.map((q, i) => [{ p: c.p.map((s, k) => s + c.n[k] * 0.006), n: c.n }, ...[q, rim[(i + 1) % 16]].map((s) => ({ p: s.p.map((d, k) => d - s.n[k] * 0.012), n: unit(s.n.map((d, k) => d + (s.p[k] - c.p[k]) * 12)) }))]), [0, 0.7, 0]));
  }

  // ---- stoplar: ince kırmızı çerçeve, altta parlak bant, ortada gri cam
  let RED = [0.95, 0.03, 0.02],
    WINE = [0.42, 0.01, 0.01];
  bag.add("lit", lay(TAIL.map(([x, y]) => [0.61 + (x - 0.61) * 0.93, 0.887 + (y - 0.887) * 0.88]), rear, [[-0.006, 0, WINE], [0, 0.003, RED], [0.006, 0, WINE]], { closed: true, step: 0.06 }));
  bag.add("lit", lay(curve([[0.44, 0.888], [0.54, 0.858], [0.65, 0.833], [0.76, 0.845], [0.835, 0.872]]), rear, [[-0.016, 0, WINE], [0, 0.004, [1, 0.09, 0.05]], [0.013, 0, WINE]], { step: 0.05 }));
  bag.add("smoke", lay([[0.56, 0.913], [0.82, 0.915]], rear, [[-0.014, 0.001], [0.014, 0.001]], { step: 0.05 }));
  bag.add("lit", lay([[0.45, 0.352], [0.71, 0.354]], rear, [[-0.011, 0.012, [0.8, 0.02, 0.01]], [0.011, 0.012, [1, 0.05, 0.03]]], { step: 0.05 }));

  // fren lambası: stopların bandı ve kanatçıktaki üçüncü lamba
  bag.add("brake", lay(curve([[0.42, 0.9], [0.54, 0.864], [0.65, 0.842], [0.76, 0.852], [0.842, 0.885]]), rear, [[-0.03, 0.006], [0.028, 0.008]], { step: 0.05 }));
  bag.add("brake", (() => {
    let out = [];
    face(out, ...[[0, 1.402], [0.18, 1.4], [0.18, 1.386], [0, 1.388]].map(([x, y]) => ({ p: [x, y, 1.744], n: [0, 0, 1] })));
    return out;
  })());

  // ---- ön dudak (kanatçık) ve neonu
  let lip = [];
  for (let i = 0; i <= 26; i++) {
    let u = (i / 26) * 0.93,
      { p } = end(LOW, u, 0),
      n = unit([p[0] * 0.8, 0, -abs(p[2]) * 0.9 * (1 - u * 0.75)]),
      rise = 0.028 * soft(0.62, 0.93, u),
      out = 0.105 - 0.03 * u;
    lip.push([[p[0] * 0.97, 0.175, p[2] + 0.05], [p[0] + n[0] * out, 0.152 + rise, p[2] + n[2] * out], [p[0] + n[0] * (out + 0.004), 0.134 + rise, p[2] + n[2] * (out + 0.004)], [p[0] * 0.97, 0.13, p[2] + 0.06]]);
  }
  bag.add("dark", outward(hull(lip, false), [0, 0.15, -1.4]));
  let edge = lip.filter((q) => q[1][0] < 0.78).map((q) => q[1]),
    glowStrip = (pts, push, one) => {
      let core = [],
        halo = [];
      for (let i = 0; i < pts.length - 1; i++) {
        let [a, b] = [pts[i], pts[i + 1]],
          s = (p, up, away, c) => ({ p: [p[0] + push[0] * away, p[1] + up, p[2] + push[2] * away], n: push, c });
        for (let [u0, u1, c0, c1] of [[-0.027, -0.019, EDGE, EDGE], [-0.019, -0.012, EDGE, NEAR], [-0.012, -0.005, NEAR, EDGE], [-0.005, 0.003, EDGE, EDGE]]) face(core, s(a, u0, 0.008, c0), s(b, u0, 0.008, c0), s(b, u1, 0.008, c1), s(a, u1, 0.008, c1));
        for (let [u0, u1, c0, c1] of [[-0.05, -0.027, OFF, DIM], [0.003, 0.035, DIM, OFF]]) face(halo, s(a, u0, 0.013, c0), s(b, u0, 0.013, c0), s(b, u1, 0.013, c1), s(a, u1, 0.013, c1));
      }
      (bag.add("neon", core, one), bag.add("halo", halo, one));
    };
  glowStrip(edge, [0, 0, -1], 0);

  // ---- marşpiyel ve altındaki neon
  let sill = [[0.8, 0.262], [0.918, 0.25], [0.965, 0.186], [0.965, 0.155], [0.8, 0.14]],
    rings = [[-0.985, 0.93], [-0.93, 1], [0.93, 1], [0.985, 0.95]].map(([z, k]) => sill.map(([x, y]) => [0.8 + (x - 0.8) * k, y, z]));
  bag.add("dark", outward([...hull(rings)], [0.85, 0.2, 0]));
  glowStrip([-0.93, -0.5, 0, 0.5, 0.93].map((z) => [0.965, 0.158, z]), [1, 0, 0], 0);

  // ---- çamurluk ağzının iç kenarı, kemeri ve tekerlek boşluğu
  for (let z of [-AXLE, AXLE]) {
    let arc = [];
    for (let i = 0; i <= 26; i++) {
      let k = -0.32 + ((PI + 0.64) * i) / 26;
      arc.push([z + 0.388 * cos(k), TYRE + 0.388 * sin(k)]);
    }
    let edgeY = (q) => [q[0], max(0.16, q[1])],
      line = arc.map(edgeY);
    bag.add("gloss", lay(line, side, [[-0.012, -0.004], [0, 0.012], [0.034, 0.013], [0.05, 0]], { step: 0.2 }));
    bag.add("gloss", lay(line, side, [[0.012, -0.004], [0, 0.012], [-0.034, 0.013], [-0.05, 0]], { step: 0.2 }).slice(0, 0));
    let tub = line.map((q) => {
      let { p } = side(q[0], q[1]);
      return [[p[0] + 0.004, p[1], p[2]], [0.52, p[1], p[2]]];
    });
    bag.add("dark", outward(hull(tub, false), [0.75, 3, z]).map((t) => {
      // içeri baksın
      let n = unit([0, TYRE - t[0].p[1], z - t[0].p[2]]),
        g = cross(minus(t[1].p, t[0].p), minus(t[2].p, t[0].p)),
        s = g[1] * n[1] + g[2] * n[2];
      return (s < 0 ? [t[0], t[2], t[1]] : t).map((q) => ({ ...q, n }));
    }));
    bag.add("dark", hull([line.map((q) => [0.52, q[1], q[0]]), line.map(() => [0.52, 0.16, z])], false).map((t) => {
      let g = cross(minus(t[1].p, t[0].p), minus(t[2].p, t[0].p));
      return (g[0] < 0 ? [t[0], t[2], t[1]] : t).map((q) => ({ ...q, n: [1, 0, 0] }));
    }));
  }

  // ---- tavan arkası kanatçığı
  let wing = [];
  for (let i = 0; i <= 10; i++) {
    let x = (i / 10) * 0.6,
      back = 1.735 - 0.16 * (x / 0.6) ** 2.6,
      y = 1.418 - 0.025 * (x / 0.6) ** 2;
    wing.push([[x, y + 0.056, 1.36 - 0.05 * (x / 0.6) ** 2], [x, y + 0.044, 1.52 - 0.1 * (x / 0.6) ** 2], [x, y + 0.01, back], [x, y - 0.012, back + 0.004], [x, y - 0.085, back - 0.1]]);
  }
  bag.add("paint", outward(hull(wing, false, true), [0, 1.42, 1.55]));
  bag.add("paint", outward(hull([wing.at(-1), wing.at(-1).map(() => [0.6, 1.39, 1.45])], false), [0.3, 1.4, 1.5]));
  bag.add("lit", [[0, 0.17]].flatMap(([a, b]) => {
    let out = [];
    face(out, ...[[a, 1.4], [b, 1.399], [b, 1.388], [a, 1.389]].map(([x, y]) => ({ p: [x, y, 1.741], n: [0, 0, 1], c: [0.35, 0.01, 0.01] })));
    return out;
  }));
  return bag.done();
}
/** V ızgara ortayı geçtiği için eksi x'i de tanıyan önden bakış */
function front2(x, y) {
  let q = front(x, y);
  return x < 0 ? { p: [-q.p[0], q.p[1], q.p[2]], n: [-q.n[0], q.n[1], q.n[2]] } : q;
}

// ---- malzemeler
const neonMats = new Map(),
  litMat = new MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  haloMats = new Map();
/** Neon çekirdeği; renk değişirse çizginin ortası yine açık kalır */
function neonMat(hex) {
  if (!neonMats.has(hex)) {
    let m = new MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
      c = new Color(hex);
    m.onBeforeCompile = (s) => {
      s.uniforms.hue = { value: c };
      s.fragmentShader = "uniform vec3 hue;\n" + s.fragmentShader.replace("#include <color_fragment>", "diffuseColor.rgb=mix(hue,vec3(1.),smoothstep(.1,.62,vColor.g)*.5);");
    };
    m.customProgramCacheKey = () => "suvneon";
    neonMats.set(hex, m);
  }
  return neonMats.get(hex);
}
function haloMat(hex) {
  if (!haloMats.has(hex))
    haloMats.set(
      hex,
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { hue: { value: new Color(hex) } },
        vertexShader: "attribute vec3 color;varying vec3 c;void main(){c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: "uniform vec3 hue;varying vec3 c;void main(){gl_FragColor=vec4(hue*c*c*.7,1.);\n#include <colorspace_fragment>\n}",
      }),
    );
  return haloMats.get(hex);
}
/** Koyu film kaplı cam: içi belli belirsiz görünür */
export const tintMat = new MeshPhongMaterial({ color: 0x06080a, transparent: true, opacity: 0.74, shininess: 160, specular: 0x9fb0c0, depthWrite: false });

export const NEON_RED = "#ff1408";
const HUES = { gloss: 0x0a0b0e, glass: 3425873, lamp: 0x24262b, dark: 0x0b0905, matte: 0x1a1712, wire: 0x4a4038, stop: 0x5c0709, chrome: 0xf4f6f8, silver: 0xc9ced4, lens: 0x59636e, smoke: 0x55585e, gap: 0x030302 };
/**
 * Gövdeyi kurar. h: { o, part, rbox, rod, ball, box, block, seated, STEEL, bake sonrası için late }
 * open: içi görünen araçta { people, glass, room, folk }
 */
export function suvBody(h, paint, open, neon) {
  let { o, part, rbox, rod, ball, box, block, seated } = h;
  model ||= build();
  for (let [name, g] of Object.entries(model)) {
    if (name === "glass" && open) open.glass.push(g.clone());
    else if (name === "paint") part(o, g, paint, 0, 0, 0);
    else if (HUES[name] !== undefined) part(o, g, HUES[name], 0, 0, 0);
  }
  box(o, 0x0b0905, 0, 0.17, 0, 1.5, 0.03, 3.9);
  let black = HUES.gloss;
  part(o, FIN, black, 0, 0, 0);
  for (let q of [-1, 1]) {
    // ayna: kol, kabuk, altında ince parlak çizgi, arkasında cam
    (rod(o, black, [q * 0.84, 1.045, -0.5], [q * 0.98, 1.075, -0.47], 0.022), ball(o, paint, q * 1.02, 1.118, -0.47, 0.118, 0.068, 0.092));
    (ball(o, 0x1c2024, q * 1.02, 1.118, -0.392, 0.104, 0.058, 0.02), rod(o, 0xd5d9de, [q * 0.93, 1.082, -0.545], [q * 1.11, 1.092, -0.515], 0.004));
    // kapı kolları
    for (let [z, y] of [[0.14, 0.892], [1.14, 0.94]]) {
      let { p } = side(z, y);
      (rbox(o, 0x050503, q * (p[0] - 0.004), y - 0.012, z, 0.02, 0.05, 0.16), rbox(o, paint, q * (p[0] + 0.016), y, z, 0.022, 0.026, 0.21));
    }
    // ön çamurluktaki hava çıkışı
    let v = [[-0.79, 0.79], [-0.95, 0.775], [-0.84, 0.59], [-0.8, 0.585]].map(([z, y]) => side(z, y).p);
    (rod(o, 0x050503, [q * (v[0][0] + 0.001), v[0][1], v[0][2]], [q * (v[1][0] + 0.001), v[1][1], v[1][2]], 0.012), rod(o, 0x050503, [q * (v[1][0] + 0.001), v[1][1], v[1][2]], [q * (v[2][0] + 0.001), v[2][1], v[2][2]], 0.01));
    // dört egzoz ucu
    for (let x of [0.535, 0.677]) {
      let z = rear(0.606, 0.236).p[2] + 0.006;
      (part(o, pipeTube, 0xdde2e6, q * x, 0.236, z - 0.07), part(o, pipeHole, 0x040403, q * x, 0.236, z - 0.004), part(o, pipeRing, 0xeef1f4, q * x, 0.236, z));
    }
    rod(o, black, [q * 0.52, 1.075, -0.965 + 0.13], [q * 0.06, 1.082, -0.905], 0.008);
  }
  // difüzör yüzgeçleri, arka silecek, köpekbalığı anten
  for (let x of [-0.19, 0, 0.19]) rbox(o, 0x2a2b30, x, 0.21, 2.15, 0.014, 0.1, 0.07);
  (rod(o, black, [0.0, 1.1, 2.0], [-0.44, 1.115, 1.955], 0.011), rbox(o, black, -0.02, 1.095, 2.01, 0.09, 0.03, 0.04));
  if (open) {
    // koltuklar, göğüs, direksiyon ve içindekiler
    open.room.push(model.liningRoom ||= tinted(model.lining, 0x0c0c0e));
    open.room.push(block(1.56, 0.02, 2.6, 0, 1.0, 0.45, 0x0d0d0f), block(1.4, 0.1, 0.3, 0, 1.04, -0.55, 0x17181b));
    for (let x of [-0.37, 0.37]) (open.room.push(block(0.46, 0.4, 0.12, x, 1.08, 0.33, 0x1b1c20), block(0.24, 0.15, 0.09, x, 1.34, 0.36, 0x1b1c20)), open.room.push(block(0.5, 0.34, 0.12, x, 1.08, 1.28, 0x1b1c20), block(0.22, 0.12, 0.08, x, 1.3, 1.3, 0x1b1c20)));
    for (let [q, x, z] of open.people) open.folk.push(...seated({ ...q, size: 0.94 }).map((g) => g.translate(x, 0.6, z + 0.16)));
  }
  // bake sonrası: ışıklı parçalar ve amblemler
  return () => {
    let glow = (g, m, order = 0) => {
      let q = new Mesh(g.clone(), m);
      ((q.userData.noShadow = true), (q.renderOrder = order), o.add(q));
    };
    (glow(model.neon, neonMat(neon || NEON_RED)), glow(model.lit, litMat), glow(model.halo, haloMat(neon || NEON_RED), 4), glow(model.glare, haloMat("#ffffff"), 4));
    badges(o, h.decal);
  };
}
/** Frene basınca yanan parçalar */
export const brakeShape = () => (model ||= build()).brake.clone();
/** Yere düşen gölgenin sade biçimi */
let shade;
export const suvShade = () => (shade ||= silhouette({ tiles, low, high }));
/** Köpekbalığı yüzgeci anten */
const FIN = (() => {
  let bag = new Bag(),
    rib = [[1.05, 1.512, 0.002], [1.17, 1.553, 0.006], [1.215, 1.56, 0.004], [1.235, 1.5, 0.016], [1.05, 1.5, 0.02]];
  bag.add("t", outward([[0, 1, 4], [1, 3, 4], [1, 2, 3]].map((t) => t.map((k) => ({ p: [rib[k][2], rib[k][1], rib[k][0]], n: [1, 0.2, 0] }))), [-1, 1.5, 1.15]));
  return bag.done().t;
})();
const pipeRing = new TorusGeometry(0.058, 0.009, 6, 22),
  pipeTube = new CylinderGeometry(0.063, 0.063, 0.14, 22, 1, true).rotateX(PI / 2),
  pipeHole = new CylinderGeometry(0.056, 0.056, 0.004, 22).rotateX(PI / 2);
/** Kendi amblemi: gümüş halkada kırmızı-siyah Z. Yanda beyaz üçgende alev. */
function badges(o, decal) {
  let f = front(0, 0.69).p,
    r = rear(0, 0.95).p;
  decal(o, "ring", 0.108, 0.108, 0, 0.69, f[2] - 0.022, PI, -0.04);
  decal(o, "ring", 0.115, 0.115, 0, 0.95, r[2] + 0.012, 0, 0.03);
  for (let q of [-1, 1]) {
    let p = side(-0.93, 0.872).p;
    decal(o, "flame", 0.1, 0.1, q * (p[0] + 0.006), 0.872, -0.93, (q * PI) / 2 + q * 0.03, 0);
  }
}
/** Amblemlerin çizimi */
export function drawBadge(c, kind, S) {
  c.clearRect(0, 0, S, S);
  c.translate(S / 2, S / 2);
  if (kind === "ring") {
    let disc = (r, fill) => (c.beginPath(), c.arc(0, 0, r * S, 0, 7), (c.fillStyle = fill), c.fill()),
      shine = c.createLinearGradient(0, -S / 2, 0, S / 2);
    (shine.addColorStop(0, "#ffffff"), shine.addColorStop(0.5, "#aeb4bc"), shine.addColorStop(1, "#eceff2"));
    (disc(0.49, shine), disc(0.4, "#0d0e11"));
    (c.save(), c.beginPath(), c.arc(0, 0, 0.375 * S, 0, 7), c.clip(), (c.fillStyle = "#b3121a"), c.beginPath(), c.moveTo(-S, S), c.lineTo(S, -S), c.lineTo(S, S), c.fill(), c.restore());
    c.fillStyle = "#f5f6f8";
    c.beginPath();
    for (let [x, y] of [[-0.21, -0.24], [0.24, -0.24], [0.24, -0.15], [-0.03, 0.14], [0.22, 0.14], [0.17, 0.24], [-0.25, 0.24], [-0.25, 0.15], [0.02, -0.14], [-0.26, -0.14]]) c.lineTo(x * S, y * S);
    c.fill();
  } else {
    ((c.fillStyle = "#f6f7f8"), c.beginPath(), c.moveTo(0, -0.46 * S), c.lineTo(0.48 * S, 0.42 * S), c.lineTo(-0.48 * S, 0.42 * S), c.fill());
    ((c.fillStyle = "#c4141c"), c.beginPath(), c.moveTo(0.02 * S, -0.16 * S));
    (c.bezierCurveTo(0.2 * S, 0.02 * S, 0.2 * S, 0.2 * S, 0.09 * S, 0.33 * S), c.lineTo(-0.1 * S, 0.33 * S), c.bezierCurveTo(-0.2 * S, 0.2 * S, -0.08 * S, 0.1 * S, 0.02 * S, -0.16 * S), c.fill());
  }
}

// ---- tekerlek: beş yuvarlak delikli jant, ince yanaklı lastik
let dial = null;
function dialShape() {
  if (dial) return dial;
  let s = new Shape();
  s.absarc(0, 0, 0.287, 0, PI * 2);
  let holes = [];
  for (let i = 0; i < 5; i++) {
    let k = (i * 2 * PI) / 5 + PI / 2 + PI / 5,
      p = new Path();
    p.absarc(0.176 * cos(k), 0.176 * sin(k), 0.0985, 0, PI * 2, true);
    s.holes.push(p);
    holes.push(k);
  }
  let g = new ShapeGeometry(s, 11);
  dial = { plate: g, holes, ring: new TorusGeometry(0.1, 0.0062, 4, 22), rim: new TorusGeometry(0.286, 0.0115, 5, 36), tyre: tyreShape(), disc: new CylinderGeometry(0.17, 0.17, 0.03, 24) };
  return dial;
}
/** Lastik: basık, düz tabanlı */
function tyreShape() {
  let prof = [[-0.118, 0.288], [-0.134, 0.305], [-0.128, 0.333], [-0.1, TYRE], [0.1, TYRE], [0.128, 0.333], [0.134, 0.305], [0.118, 0.288]],
    out = [],
    n = 40;
  for (let i = 0; i < n; i++)
    for (let k = 0; k < prof.length - 1; k++) {
      let P = (j, [x, r], m) => {
          let a = (j * 2 * PI) / n;
          return { p: [x, r * sin(a), r * cos(a)], n: unit([m[0], m[1] * sin(a), m[1] * cos(a)]) };
        },
        [a, b] = [prof[k], prof[k + 1]],
        m = [-(b[1] - a[1]), b[0] - a[0]];
      face(out, P(i, a, m), P(i + 1, a, m), P(i + 1, b, m), P(i, b, m));
    }
  let bag = new Bag();
  bag.add("t", out, 1);
  return bag.done().t;
}
/** d: tekerin takımı, s: dış yanı (±1), rim: seçilen jant rengi ya da 0 */
export function suvWheel({ part, rod }, d, s, rim) {
  let q = dialShape(),
    face = rim || 0x222429,
    edge = rim || 0xe3e6ea,
    x = s * 0.112;
  part(d, q.tyre, 0x14120e, 0, 0, 0);
  // jantın içi (kova) ve fren diski
  (part(d, q.disc, 0x33353a, s * 0.03, 0, 0).rotation.z = PI / 2);
  (part(d, barrel(), 0x0f0e0b, 0, 0, 0));
  (part(d, q.plate, face, x, 0, 0).rotation.y = (s * PI) / 2);
  (part(d, q.rim, edge, x + s * 0.006, 0, 0).rotation.y = PI / 2);
  for (let k of q.holes) part(d, q.ring, edge, x + s * 0.011, 0.176 * sin(k), -0.176 * cos(k)).rotation.y = PI / 2;
  (rod(d, 0xc9ced4, [x, 0, 0], [x + s * 0.022, 0, 0], 0.034), rod(d, 0xb3121a, [x + s * 0.02, 0, 0], [x + s * 0.0235, 0, 0], 0.022));
  for (let i = 0; i < 5; i++) {
    let k = (i * 2 * PI) / 5 + PI / 2;
    rod(d, 0x9aa0a8, [x, 0.055 * sin(k), 0.055 * cos(k)], [x + s * 0.016, 0.055 * sin(k), 0.055 * cos(k)], 0.009);
  }
}
let tub = null;
/** Jant kovası: içeri bakan silindir ve arka kapak */
function barrel() {
  if (tub) return tub;
  let out = [],
    n = 28;
  for (let i = 0; i < n; i++) {
    let P = (j, x) => {
      let a = (j * 2 * PI) / n;
      return { p: [x, 0.285 * sin(a), 0.285 * cos(a)], n: [0, -sin(a), -cos(a)] };
    };
    face(out, P(i, -0.12), P(i + 1, -0.12), P(i + 1, 0.12), P(i, 0.12));
    for (let q of [1, -1]) {
      let flat = (v) => ({ p: [q * -0.012, v.p[1], v.p[2]], n: [q, 0, 0] });
      face(out, flat(P(i, 0)), flat(P(i + 1, 0)), { p: [q * -0.012, 0, 0], n: [q, 0, 0] }, { p: [q * -0.012, 0, 0], n: [q, 0, 0] });
    }
  }
  let bag = new Bag();
  bag.add("t", out, 1);
  return (tub = bag.done().t);
}
/** Dönmeyen kırmızı kaliper; ahead: aracın ortasına bakan yan (+1 geriye, -1 öne) */
export function suvCaliper({ part, rbox }, d, s, ahead) {
  for (let [k, l] of [[-0.42, 0.1], [0, 0.12], [0.42, 0.1]]) {
    let m = rbox(d, 0xd9100c, s * 0.058, 0.16 * sin(k) , ahead * 0.16 * cos(k), 0.07, l, 0.075);
    m.rotation.x = -ahead * k;
  }
}

/** Parlak cila: siyahta da göğü ve ufku ayna gibi yansıtır. Kahverengiye çalan siyahlar (lastik, ızgara) mat kalır. */
export function polish(paintMat) {
  let m = paintMat.clone();
  ((m.shininess = 130), m.specular.set(0x8c8c8c));
  m.onBeforeCompile = (n) => {
    paintMat.onBeforeCompile(n);
    n.fragmentShader = n.fragmentShader
      // altı yola bakan yüzde çevre resminin dibi değil düz zemin görünür (orada resim bir noktada toplanır)
      .replace(
        "float glass=1.",
        `sky=mix(vec3(.08,.075,.068),sky,smoothstep(-.62,-.18,reflected.y));
    // çevre resmi gündüz çekilmiştir: gece yansıma da kararır
    float day=1.;
    #ifdef USE_FOG
    day-=.84*nightNow();
    #endif
    sky*=day;
    float glass=1.`,
      )
      // ayna gibi parlayan yalnız soğuk gri parçalar (krom, jant); beyaz boya boya gibi kalır
      .replace(
        "outgoingLight=mix(outgoingLight,gloss*(.13+.51*horizon)+sky*.47,chrome*.58);",
        `chrome*=smoothstep(.012,.03,vColor.b-vColor.r);
    // krom kendi rengiyle değil çevresiyle görünür: üstte parlak gök, ufkun hemen altında koyu bant, altta yol
    float low=smoothstep(.06,-.05,reflected.y)*smoothstep(-.85,-.1,reflected.y);
    vec3 seen=sky*(1.-.5*low)*1.1+vec3(.5,.56,.64)*.3*day*smoothstep(.1,.5,reflected.y);
    outgoingLight=mix(outgoingLight,min(vec3(1.05),vColor.rgb*1.3+.1)*seen+reflectedLight.directSpecular*.8,chrome*.86);`,
      )
      .replace("float glass=1.", "float flat_=step(.0015,vColor.r-vColor.b)*step(vColor.r,.03);float glass=1.")
      .replace(
        "outgoingLight+=gloss*(.18*fresnel+.11*pow(max(0.,1.-abs(reflected.y-.34)),14.));",
        `outgoingLight*=mix(vec3(1.),vec3(.26,.2,.17),glass);float ndv=abs(dot(normalize(vViewPosition),normal));
    vec3 mirror=texture2D(environment,vec2(az+.292,clamp(.45+reflected.y*.47,.09,.94)),2.6).rgb;
    float coat=.026+.36*pow(1.-ndv,4.);
    float strip=smoothstep(.16,.26,reflected.y)*smoothstep(.62,.4,reflected.y);
    float lum=dot(mirror,vec3(.3,.5,.2));
    outgoingLight+=(1.-flat_)*(1.-chrome*.7)*(1.-.6*glass)*day*(mix(mirror,vec3(lum),.55)*coat*1.25+vec3(.82,.88,.96)*(.02*strip+.05*fresnel));
    // lastik, deri: parlamaz; yalnız ışığı alır, kenarında hafif toz rengi belirir
    vec3 lit=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(vColor.rgb,vec3(.0008));
    lit=max(lit,vec3(.88)*max(lit.r,max(lit.g,lit.b)));
    // neredeyse siyah olan nötr görünür (köşe renkleri 8 bit: orada mavi sıfıra yuvarlanıp yeşile çalar); deri kendi renginde kalır
    vec3 dull=mix(vec3(dot(vColor.rgb,vec3(.3333))),vColor.rgb,smoothstep(.58,.7,(vColor.r-vColor.b)/max(vColor.r,.001))*smoothstep(.006,.012,vColor.r));
    outgoingLight=mix(outgoingLight,lit*(dull*.9+vec3(.016,.015,.014)*pow(1.-ndv,2.)),flat_);`,
      );
  };
  m.customProgramCacheKey = () => "suvpaint";
  return m;
}
