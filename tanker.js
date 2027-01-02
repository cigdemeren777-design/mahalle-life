// Otobandaki yakıt tankeri: kıvrımlı kabin, parlak depo, üç dingilli dorse. Yakını ve uzağı birer parçadır.
import { Group, Mesh } from "./three.module.min.js";
import { tint } from "./city.js";
import { look, headlamps } from "./look.js";
import { glossMat } from "./rides.js";
import { Bag, bead, cut, hull, lay, letters, outward, spin, starter, sunk, surface, unit } from "./shell.js";

const { sin, cos, abs, max, PI } = Math,
  TYRE = 0.5,
  FRONT = -4, // ön dingil
  DRIVE = -2.35, // çekici dingil
  AXLES = [2.5, 3.62, 4.74]; // dorsenin dingilleri
const HUES = { paint: 0xf1f0ea, band: 0xe8731a, glass: 3425873, dark: 0x0b0905, matte: 0x1a1712, plastic: 0x2a2822, gap: 0x0b0905, tank: 0xb9c2ca, weld: 0xdfe6ea, rails: 0xb2b2b2, rim: 0xb2b2b2, hub: 0x8f8c86, tyre: 0x14120e, lamp: 0xdfe6ea, chrome: 0xe9edf0, amber: 0xe87d12, stop: 0x9c0d10, white: 0xf0efe9, blue: 0x1f4fb0, sign: 0xf39a2c, red: 0xc21f1a };

// Kabin. Kesitler: yükseklik, burnun z'si, arkanın z'si, yarı en, köşelerin derinliği ve sertliği (ön, arka)
const cabin = surface(
  [
    [0.5, -4.99, -3.1, 1.14, 0.3, 0.1, 3, 6],
    [0.6, -5.05, -3.1, 1.17, 0.33, 0.1, 3, 6],
    [0.8, -5.08, -3.1, 1.195, 0.35, 0.1, 3, 6],
    [1.1, -5.085, -3.1, 1.21, 0.36, 0.1, 3, 6],
    [1.5, -5.07, -3.1, 1.22, 0.36, 0.1, 3, 6],
    [1.85, -5.045, -3.1, 1.222, 0.35, 0.1, 3, 6],
    [2.06, -5.02, -3.1, 1.222, 0.34, 0.1, 3, 6],
  ],
  [
    [2.05, -5.022, -3.1, 1.222, 0.34, 0.1, 3, 6],
    [2.4, -4.95, -3.1, 1.212, 0.34, 0.1, 3, 6],
    [2.75, -4.87, -3.1, 1.195, 0.34, 0.1, 3, 6],
    [2.98, -4.8, -3.1, 1.175, 0.36, 0.1, 3, 6],
    [3.12, -4.67, -3.1, 1.15, 0.4, 0.11, 2.9, 5.5],
    [3.28, -4.46, -3.12, 1.11, 0.45, 0.12, 2.8, 5],
    [3.42, -4.22, -3.14, 1.04, 0.45, 0.14, 2.7, 4.5],
    [3.51, -4.02, -3.18, 0.92, 0.4, 0.16, 2.6, 4],
    [3.56, -3.86, -3.24, 0.7, 0.28, 0.16, 2.5, 3.5],
    [3.575, -3.72, -3.34, 0.36, 0.14, 0.12, 2.4, 3],
    [3.58, -3.62, -3.44, 0.05, 0.04, 0.04, 2.2, 2.6],
  ],
  () => {},
);

function buildCab(bag, rough) {
  const { front, side } = cabin,
    job = starter(
      cabin,
      rough ? [[0, 2, 4, 6], [0, 0.3, 0.7], 3, [0, 0.6]] : [[0, 1, 2, 3, 4, 5, 6], [0, 0.08, 0.2, 0.35, 0.5, 0.65, 0.8, 0.92], 9, [0, 0.5, 0.95]],
      rough ? [[0, 3, 6, 10], [0, 0.3, 0.7], 1, [0, 0.6]] : [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [0, 0.08, 0.25, 0.45, 0.65, 0.85], 2, [0, 0.5, 0.95]],
      { axles: [FRONT], tyre: TYRE, arch: 0.62 },
    ),
    { nose, flank, pit, gap } = job,
    put = (kind, tris) => bag.add(kind, tris);
  job.bag = bag;
  const SCREEN = [[-1.04, 2.12], [1.04, 2.12], [1.085, 2.17], [1.05, 2.9], [1.0, 2.95], [-1.0, 2.95], [-1.05, 2.9], [-1.085, 2.17]],
    DOOR = [[-4.62, 2.02], [-4.53, 2.84], [-4.49, 2.88], [-3.76, 2.88], [-3.72, 2.84], [-3.72, 2.16]],
    GRILL = [[-0.02, 1.12], [0.8, 1.12], [0.84, 1.16], [0.9, 1.74], [0.86, 1.78], [-0.02, 1.78]],
    LAMP = [[0.62, 0.8], [1.08, 0.83], [1.12, 0.87], [1.1, 1.0], [0.98, 1.03], [0.66, 0.99], [0.62, 0.95]];
  const glass = [...nose(SCREEN), ...flank(DOOR)],
    grill = nose(GRILL),
    lamp = nose(LAMP),
    low = job.cut((p) => p[1] - 0.74),
    // kabini saran turuncu kuşak
    band = flank([[-4.9, 1.83], [-3, 1.83], [-3, 1.95], [-4.9, 1.95]]);
  (put("glass", glass), put("lamp", sunk(lamp, 0.008)), put("plastic", low), put("band", band));
  job.wells(0.5, rough ? null : [[0.02, -0.004], [0.01, 0.012], [-0.03, 0.012], [-0.045, 0]], "plastic", rough ? 8 : 18);
  if (rough) return (put("dark", grill), put("paint", job.tris));
  put("dark", sunk(grill, 0.035));
  put("paint", job.tris);
  // ızgaranın gövde renginde kanatları, kenar lastikleri, kapı ve tampon aralıkları
  for (let i = 0; i < 4; i++) put("paint", lay([[0, 1.2 + i * 0.155], [0.83 + i * 0.015, 1.2 + i * 0.155]], front, [[-0.05, 0], [-0.03, 0.016], [0.03, 0.016], [0.05, 0]], { step: 0.25, sink: 0.022 }));
  put("dark", lay(SCREEN.slice(1, 5).concat([[0, 2.95]]), front, bead(0.014, 0.008), { step: 0.2 }));
  put("dark", lay([[0, 2.12], [1.04, 2.12]], front, bead(0.014, 0.008), { step: 0.2 }));
  put("dark", lay(DOOR, side, bead(0.014, 0.008), { closed: true, step: 0.3 }));
  const line = (list, find) => put("gap", lay(list, find, [[-0.006, 0.004], [0.006, 0.004]], { step: 0.12 }));
  line([[-4.68, 1.98], [-4.72, 1.1], [-4.56, 0.86]], side);
  line([[-3.66, 2.9], [-3.64, 2.1], [-3.64, 1.02]], side);
  line([[0, 1.06], [0.95, 1.06], [1.19, 1.1]], front);
  put("chrome", lay(LAMP, front, bead(0.007, 0.01), { closed: true, step: 0.2 }));
  // basamaklar, sis farı, kapı kolu, güneşlik, tavan lambaları
  for (const y of [0.66, 0.92]) put("dark", lay([[-4.9, y], [-4.64, y]], side, [[-0.05, 0.003], [0.05, 0.003]], { step: 0.1 }));
  put("lamp", lay([[0.7, 0.62], [0.92, 0.63]], front, [[-0.04, 0.003], [0, 0.012], [0.04, 0.003]], { step: 0.1 }));
  put("matte", brick(1.232, 1.78, -3.82, 0.03, 0.05, 0.2));
  put("plastic", outward(hull([0, 0.5, 0.9, 1.06].map((x) => {
    const p = front(x, 2.97).p;
    return [[x, 3.03, p[2] + 0.02], [x, 2.99, p[2] - 0.2], [x, 2.96, p[2] - 0.2], [x, 2.97, p[2] + 0.02]];
  })), [0.5, 2.99, -4.85]));
  for (const x of [0, 0.42, 0.84]) bag.add("amber", brick(x, 3.2 - x * 0.02, front(x, 3.2).p[2] - 0.005, 0.12, 0.04, 0.05), x ? 0 : 1);
  // aynalar: biri büyük biri küçük, tek kolda
  for (const [y, h] of [[2.56, 0.4], [2.2, 0.2]]) (put("plastic", brick(1.43, y, -4.76, 0.2, h, 0.11)), put("chrome", plane([1.345, y - h / 2 + 0.025, -4.703], [1.515, y + h / 2 - 0.025, -4.703])));
  for (const y of [2.8, 2.05]) put("matte", pipe([1.16, y, -4.66], [1.43, y > 2.4 ? 2.74 : 2.12, -4.76], 0.014, 5));
}

// ---- parçalar; hepsi [{p, n}] üçgenleri, merkezden dışarı bakar
/** Köşeleri kırık kutu */
function brick(x, y, z, w, h, d, c = Math.min(w, h, d) * 0.22) {
  const ring = (u, k) => [[-h / 2 + k, -d / 2], [h / 2 - k, -d / 2], [h / 2, -d / 2 + k], [h / 2, d / 2 - k], [h / 2 - k, d / 2], [-h / 2 + k, d / 2], [-h / 2, d / 2 - k], [-h / 2, -d / 2 + k]].map(([a, b]) => [x + u, y + a * (1 - k / h), z + b * (1 - k / d)]),
    rings = [[-w / 2, c], [-w / 2 + c, c * 0.5], [w / 2 - c, c * 0.5], [w / 2, c]].map(([u, k]) => ring(u, k)),
    out = hull(rings);
  for (const [r, s] of [[rings[0], -1], [rings[3], 1]]) for (let i = 1; i < 7; i++) out.push([r[0], r[i], r[i + 1]].map((p) => ({ p, n: [s, 0, 0] })));
  return wound(outward(out, [x, y, z]));
}
/** Üçgeni yazılı normaline göre çevirir */
const wound = (tris) =>
  tris.map((t) => {
    const [a, b, c] = t.map((q) => q.p),
      u = [0, 1, 2].map((k) => b[k] - a[k]),
      v = [0, 1, 2].map((k) => c[k] - a[k]),
      n = t[0].n;
    return n[0] * (u[1] * v[2] - u[2] * v[1]) + n[1] * (u[2] * v[0] - u[0] * v[2]) + n[2] * (u[0] * v[1] - u[1] * v[0]) < 0 ? [t[0], t[2], t[1]] : t;
  });
/** Arkaya (s = 1) ya da öne (s = -1) bakan dikdörtgen: karşılıklı iki köşesi */
const plane = ([x0, y0, z], [x1, y1], s = 1) => wound([[[x0, y0], [x1, y0], [x1, y1]], [[x0, y0], [x1, y1], [x0, y1]]].map((t) => t.map(([x, y]) => ({ p: [x, y, z], n: [0, 0, s] }))));
/** İki nokta arasında boru */
function pipe(a, b, r, n = 8) {
  const d = unit(b.map((q, k) => q - a[k])),
    s = unit(abs(d[1]) > 0.9 ? [1, 0, 0] : [d[2], 0, -d[0]]),
    t = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]],
    at = (o, i) => {
      const w = (i * 2 * PI) / n,
        m = s.map((q, k) => q * cos(w) + t[k] * sin(w));
      return { p: o.map((q, k) => q + m[k] * r), n: m };
    },
    out = [];
  for (let i = 0; i < n; i++) out.push([at(a, i), at(b, i), at(b, i + 1)], [at(a, i), at(b, i + 1), at(a, i + 1)]);
  return wound(out);
}
/** Boyuna uzanan yuvarlak gövde: list [z, yarıçap], sx ve sy ezikliği */
const barrel = (list, n, cy, sx = 1, sy = 1, round = true) =>
  spin(list, n, round).map((t) => [t[0], t[2], t[1]].map(({ p, n: m }) => ({ p: [p[2] * sx, p[1] * sy + cy, p[0]], n: unit([m[2] / sx, m[1] / sy, m[0]]) })));
/** Teker: x dış yüzü, yarıçapı TYRE. Dönmediği belli olmasın diye jantı deliksizdir. */
function wheel(x, z, n, deep, rough) {
  const face = deep ? [[x - 0.01, 0.3], [x - 0.13, 0.27], [x - 0.14, 0.15], [x - 0.06, 0.13], [x - 0.05, 0]] : [[x - 0.01, 0.3], [x - 0.07, 0.26], [x - 0.02, 0.2], [x - 0.01, 0.1], [x + 0.01, 0]],
    move = (tris) => tris.map((t) => t.map((q) => ({ p: [q.p[0], q.p[1] + TYRE, q.p[2] + z], n: q.n })));
  if (rough) return [move(spin([[x - 0.34, 0.3], [x - 0.34, TYRE], [x, TYRE], [x - 0.005, 0.3]], n)), move(spin([[x - 0.05, 0.3], [x - 0.05, 0]], n))];
  return [move(spin([[x - 0.34, 0.3], [x - 0.34, TYRE - 0.05], [x - 0.3, TYRE], [x - 0.04, TYRE], [x, TYRE - 0.05], [x - 0.005, 0.3]], n)), move(spin(face.slice(0, 4), n)), move(spin(face.slice(3), 10))];
}

/** rough: uzaktan görünen sade hali */
function build(rough) {
  const bag = new Bag(),
    put = (kind, tris, one = 0) => bag.add(kind, tris, one),
    n = rough ? 16 : 36,
    CY = 2.3;
  buildCab(bag, rough);
  // ---- depo: uçları bombeli, yanlarında turuncu şerit
  const DISH = [[-2.78, 0], [-2.765, 0.42], [-2.7, 0.78], [-2.58, 1.02], [-2.44, 1.12], [-2.3, 1.15], [-2.15, 1.15], [4.72, 1.15], [4.87, 1.15], [5.01, 1.12], [5.15, 1.02], [5.27, 0.78], [5.335, 0.42], [5.35, 0]],
    half = (tris) => cut(tris, (p) => -p[0])[0];
  let tank = half(barrel(rough ? DISH.filter((_, i) => ![1, 3, 10, 12].includes(i)) : DISH, n, CY, 1.03, 0.94));
  for (const [y0, y1] of [[2.24, 2.44], [2.14, 2.18]]) {
    const on = (t) => t.every((q) => q.p[0] > 0.6 && q.p[2] > -2.3 && q.p[2] < 4.95),
      mid = tank.filter(on).flatMap((t) => cut([t], (p) => p[1] - (y0 + y1) / 2).flat()),
      [band, left] = cut(mid, (p) => abs(p[1] - (y0 + y1) / 2) - (y1 - y0) / 2);
    (put("band", band), (tank = [...tank.filter((t) => !on(t)), ...left]));
  }
  put("tank", tank);
  for (const z of rough ? [] : [-2.22, -1.0, 0.3, 1.6, 2.9, 4.2, 4.8]) put("weld", half(barrel([[z - 0.03, 1.15], [z - 0.02, 1.162], [z + 0.02, 1.162], [z + 0.03, 1.15]], n, CY, 1.03, 0.94, false)));
  // ---- şasi, ayaklar, yan korkuluk, hortum boruları, dolap
  put("plastic", brick(0.36, 1.0, -3.3, 0.12, 0.26, 2.4));
  put("plastic", brick(0.42, 1.02, 1.75, 0.14, 0.3, 7));
  const rows = [[DRIVE, true], ...AXLES.map((z) => [z, true])],
    sides = rough ? 12 : 22;
  for (const [x, z, deep] of [[1.19, FRONT, false], ...rows.map(([z, d]) => [1.2, z, d])]) {
    const [tyre, rim, hub] = wheel(x, z, sides, deep, rough);
    (put("tyre", tyre), put("rim", rim), rough || put("hub", hub));
  }
  // tekerlerin üstünü örten çamurluklar
  for (const z of [DRIVE, ...AXLES]) {
    const k = rough ? 4 : 9,
      arc = Array.from({ length: k + 1 }, (_, i) => 0.35 + ((PI - 0.7) * i) / k);
    put("plastic", wound(arc.slice(1).flatMap((b, i) => {
      const at = (w, x) => ({ p: [x, TYRE + 0.57 * sin(w), z + 0.57 * cos(w)], n: [0, sin(w), cos(w)] });
      return [[at(arc[i], 0.84), at(arc[i], 1.22), at(b, 1.22)], [at(arc[i], 0.84), at(b, 1.22), at(b, 0.84)]];
    })));
  }
  put("plastic", brick(0.6, 0.62, 5.28, 1.24, 0.16, 0.1));
  put("stop", brick(0.98, 0.95, 5.29, 0.3, 0.14, 0.05));
  put("amber", brick(0.72, 0.95, 5.29, 0.16, 0.14, 0.05));
  put("plastic", brick(0.6, 0.95, 5.25, 1.2, 0.18, 0.05));
  for (const y of [0.62, 0.9]) put("rails", brick(1.16, y, 0.35, 0.03, 0.13, 2.7));
  put("rails", brick(0.98, 1.16, 0.7, 0.34, 0.3, 1.0));
  if (!rough) {
    // turuncu tehlike levhası, kırmızı alev işaretli kare, plaka
    const sign = (x, y, w, h, one) => (put("dark", plane([x - w / 2, y - h / 2, 5.31], [x + w / 2, y + h / 2]), one), put("sign", plane([x - w / 2 + 0.018, y - h / 2 + 0.018, 5.313], [x + w / 2 - 0.018, y + h / 2 - 0.018]), one));
    sign(0.5, 1.26, 0.44, 0.3, -1);
    bag.add("dark", plane([-0.7, 1.252, 5.316], [-0.3, 1.268]), 1);
    put("white", brick(0, 0.95, 5.285, 0.52, 0.12, 0.02), 1);
    put("blue", plane([-0.25, 0.9, 5.297], [-0.215, 1.0]), 1);
    put("dark", letters("34 TNK 071", 0.028, 0.064).map((t) => t.map(({ p, n }) => ({ p: [p[0] + 0.02, p[1] + 0.95, 5.297], n }))), 1);
    for (let i = 0; i < 5; i++) put(i % 2 ? "white" : "red", plane([0.08 + i * 0.22, 0.57, 5.332], [0.3 + i * 0.22, 0.67]));
    // park ayağı, boru, vana kolları
    (put("rails", brick(0.72, 0.62, -1.15, 0.13, 0.86, 0.13)), put("plastic", brick(0.72, 0.16, -1.15, 0.26, 0.06, 0.26)));
    put("weld", pipe([1.06, 1.2, 1.4], [1.06, 1.2, 4.9], 0.075));
    for (const z of [0.42, 0.7, 0.98]) put("red", brick(1.165, 1.16, z, 0.03, 0.05, 0.12));
    // üstte yürüme yolu, korkuluk, kapaklar
    put("plastic", brick(0.14, 3.4, 1.3, 0.28, 0.04, 6.2));
    for (const z of [-0.6, 1.3, 3.2]) put("rails", barrelUp(0, 3.42, z, 0.27, 0.13), 1);
    for (const z of [-1.7, 0.35, 2.35, 4.3]) put("rails", pipe([0.42, 3.3, z], [0.42, 3.62, z], 0.014, 5));
    put("rails", pipe([0.42, 3.62, -1.7], [0.42, 3.62, 4.3], 0.014, 5));
    // arka merdiven (solda)
    for (const x of [-0.52, -0.12]) put("rails", pipe([x, 1.0, 5.42], [x, 3.3, 5.3], 0.018, 6), 1);
    for (let i = 0; i < 7; i++) put("rails", pipe([-0.52, 1.2 + i * 0.3, 5.41 - i * 0.0155], [-0.12, 1.2 + i * 0.3, 5.41 - i * 0.0155], 0.014, 5), 1);
    // kabinin arkasındaki emiş borusu ve hortumlar
    (put("plastic", pipe([-0.95, 1.3, -2.98], [-0.95, 3.2, -2.98], 0.09), 1), put("plastic", brick(-0.95, 3.28, -3.0, 0.24, 0.2, 0.24), 1));
    for (const x of [-0.2, 0, 0.2]) put("red", pipe([x, 1.5, -3.08], [x, 1.35, -2.7], 0.016, 5), 1);
  }
  return bag.done();
}
/** Dik duran yuvarlak kapak */
const barrelUp = (x, y, z, r, h) => spin([[0, r], [h * 0.8, r], [h, r * 0.85], [h, 0]], 14).map((t) => [t[0], t[2], t[1]].map(({ p, n }) => ({ p: [x + p[2], y + p[0], z + p[1]], n: [n[2], n[0], n[1]] }))).map((t) => wound([t])[0]);

const shapes = {};
// ölçüler çekicinin bağlantı yerinden verilir; araç çarpışma kutusunun (TANKER_BODY, yarı boy 5,26) ortasına kaydırılır
const MIDDLE = -0.17;
/** merge: three.js'in parça birleştiricisi */
function shapeOf(kind, merge) {
  return (shapes[kind] ||= merge(
    Object.entries(build(kind === "rough")).map(([name, g]) => {
      g.deleteAttribute("uv");
      return tint(g.translate(0, 0, MIDDLE), HUES[name]);
    }),
  ));
}
export function makeTanker(parent, merge) {
  const g = new Group(),
    fine = new Mesh(shapeOf("fine", merge), glossMat),
    rough = new Mesh(shapeOf("rough", merge), glossMat),
    lamps = headlamps("truck");
  fine.userData.shadowShape = rough.geometry;
  rough.userData.noShadow = true;
  rough.visible = false;
  g.add(fine, rough, lamps);
  Object.assign(g.userData, {
    roll: () => (lamps.visible = look.night.value > 0.12),
    far: (on) => ((rough.visible = on), (fine.visible = !on)),
    inside: new Group(),
  });
  parent.add(g);
  return g;
}
