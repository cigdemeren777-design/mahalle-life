// Karşı yakanın yerleri: villalar, gecekondu, sanayi, banka, barınak, meydan, halı saha ve seyir tepesi.
// Yalnızca kurallar buradadır (nerede duvar, direk, araba var); görüntüleri farview.js çizer.
// Ölçüler adanın köşesine göredir: u doğuya, v güneye doğru artar, ada 38 × 38 metredir.
import { LOOKOUT } from "./map.js";

/** Her telefonda aynı sonucu veren zar: 0–1 */
export const dice = (a, b = 0, c = 0) => {
  let h = Math.imul(a + 374761, 668265263) ^ Math.imul(b + 1274126, 1597334677) ^ Math.imul(c + 9, 1540483477);
  h = Math.imul(h ^ (h >>> 15), 709607);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const round = (v) => Math.round(v * 100) / 100;

// --- villalar: her adada iki bahçe; kapıları aradaki Villalar Caddesi'ne (x=−108) bakar ---
/** Bahçe ölçüleri: p kapıdan içeri doğru, q kapının soluna. */
const YARD = { deep: 38, wide: 18.4 };
export const VILLAS = [[-154, 602, 1], [-100, 602, -1], [-154, 656, 1], [-100, 656, -1]].flatMap(([a, b, s], i) =>
  [0, 1].map((k) => ({ at: [a, b], s, k, no: i * 2 + k, style: (i * 2 + k * 3 + (i >> 1)) % 3, v0: k ? 38 - YARD.wide : 0 })),
);
/** Bahçedeki (p, q) noktası adanın neresinde: [u, v] */
export const yardAt = (y, p, q) => [y.s > 0 ? 38 - p : p, y.v0 + q];
export const HOUSE = { p0: 15, q0: 3, p1: 29, q1: 15.4 };
export const POOL = { p0: 3.4, q0: 2.4, p1: 11.4, q1: 6.9 };
export const GATE = { q0: 10.6, q1: 14.6 };
const yardBox = (y, p0, q0, p1, q1, h) => {
  const [a, c] = [yardAt(y, p0, q0), yardAt(y, p1, q1)];
  return [Math.min(a[0], c[0]), a[1], Math.max(a[0], c[0]), c[1], h];
};
const villaSolids = (y) => [
  yardBox(y, HOUSE.p0, HOUSE.q0, HOUSE.p1, HOUSE.q1),
  yardBox(y, POOL.p0, POOL.q0, POOL.p1, POOL.q1, 0.3),
  yardBox(y, 0.2, 0.2, 0.5, GATE.q0, 1.25),
  yardBox(y, 0.2, GATE.q1, 0.5, 18.2, 1.25),
  yardBox(y, 37.5, 0.2, 37.8, 18.2, 1.9),
  yardBox(y, 0.5, y.k ? 17.9 : 0.2, 37.5, y.k ? 18.2 : 0.5, 1.9),
];

// --- gecekondu: dar aralıklı, eğri büğrü sıralanmış küçük evler ---
export const SHACKS = [[-154, 710], [-100, 710], [-154, 764], [-100, 764]].map(([a, b], n) => {
  const list = [];
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      const r = (k) => dice(n * 16 + j * 4 + i, k);
      if (r(0) < 0.13) continue; // avlu
      const w = 5.4 + 1.2 * r(1),
        d = 5.2 + 1.2 * r(2);
      list.push({ u: round(4.95 + i * 9.36 + 0.7 * (r(3) - 0.5)), v: round(4.95 + j * 9.36 + 0.7 * (r(4) - 0.5)), w: round(w), d: round(d), floors: r(5) < 0.3 ? 2 : 1, hue: Math.floor(r(6) * 6), roof: Math.floor(r(7) * 3), door: Math.floor(r(8) * 4), slot: j * 4 + i });
    }
  return { at: [a, b], list };
});

// --- sanayi: iki uzun atölye ya da depolu avlu ---
/** kind 0: karşılıklı iki atölye; 1: tek büyük depo ve konteynerli avlu. sheds: [u0, v0, u1, v1, saçak yüksekliği], boxes: konteynerler [u0, v0, u1, v1, kat, renk] */
export const WORKS = [[116, 656, 0], [116, 710, 1], [62, 764, 1], [116, 764, 0]].map(([a, b, kind], n) =>
  kind
    ? { at: [a, b], kind, no: n, sheds: [[3, 3, 35, 17, 7.5]], boxes: [[4, 24, 10.1, 26.5, 2, 0], [4, 27.6, 10.1, 30.1, 1, 1], [24, 30.6, 30.1, 33.1, 1, 2], [31.4, 22, 33.9, 28.1, 2, 3]], drums: [[14, 19.4], [14.8, 19.2], [14.3, 20.1]] }
    : { at: [a, b], kind, no: n, sheds: [[2.5, 3, 16, 31, 6.2], [22, 3, 35.5, 31, 6.2]], boxes: [[17.8, 4, 20.3, 10.1, 1, n % 4]], drums: [[17.6, 24], [18.3, 24.4], [20.6, 15]] },
);

// --- ötekiler ---
const BANK = {
  id: "banka",
  at: [62, 602],
  solids: [[7, 5, 30, 33], [36.9, 1, 37.2, 12, 0.6], [36.9, 26, 37.2, 37, 0.6]],
  posts: [...[8.4, 13.6, 24.4, 29.6].map((v) => [32.6, v, 0.46]), [34.6, 11, 0.5, 0.9], [34.6, 27, 0.5, 0.9]],
  trees: [[34, 3.4, 5.4], [34, 34.6, 5.4]],
  cars: [[3.6, 10, 0, "#343542"], [3.6, 16.4, 0, "#d9d5c9"], [3.6, 26, 3.1416, "#8e2f2a"]],
};
const HARBOUR = {
  id: "barinak",
  at: [116, 602],
  solids: [[5, 19, 33, 33], [1.2, 1.2, 14.5, 1.5, 0.8], [23.5, 1.2, 36.8, 1.5, 0.8]],
  posts: [...[8, 14.4, 23.6, 30].flatMap((u) => [[u, 6, 0.62, 0.8], [u, 12, 0.62, 0.8]])],
  trees: [[2.6, 16, 5], [35.4, 16, 5]],
};
const SQUARE = {
  id: "carsi",
  at: [8, 656],
  solids: [[13.6, 2.4, 24.4, 3.8, 0.6], [13.6, 34.2, 24.4, 35.6, 0.6]],
  posts: [[19, 19, 3.1, 0.85], [8, 9, 0.62], [30.5, 9.5, 0.7, 1.4], ...[[8, 26], [30, 26], [12, 30.6], [26, 30.6]].map(([u, v]) => [u, v, 0.45, 0.8])],
  trees: [],
};
const PITCH = {
  id: "saha",
  at: [-46, 764],
  solids: [[3, 6, 35, 6.2, 0.5], [3, 31.8, 35, 32, 0.5], [3, 6, 3.2, 16, 0.5], [3, 22, 3.2, 32, 0.5], [34.8, 6, 35, 16, 0.5], [34.8, 22, 35, 32, 0.5]],
  posts: [[5, 16.6, 0.08], [5, 21.4, 0.08], [33, 16.6, 0.08], [33, 21.4, 0.08]],
  trees: [[2, 35.6, 5], [19, 35.4, 5.4], [36, 35.6, 5]],
};
/** Karşı yakanın binasız adaları; villalar, gecekondu ve sanayi de bunların içindedir. */
export const FAR_SITES = [
  BANK,
  HARBOUR,
  SQUARE,
  PITCH,
  ...VILLAS.filter((y) => !y.k).map((y) => {
    const two = VILLAS.filter((q) => q.at === y.at),
      each = (f) => two.flatMap(f);
    return {
      id: "villa" + y.no,
      at: y.at,
      solids: [...each(villaSolids), [0.5, 18.4, 37.5, 19.6, 1.9]],
      posts: each((q) => [GATE.q0, GATE.q1].map((g) => [...yardAt(q, 0.35, g), 0.3, 1.7])),
      trees: each((q) => [[12.6, 16.4, 4.2], [31.4, 3, 4.8], [34, 14, 5.2]].map(([p, r, h]) => [...yardAt(q, p, r), h])),
      cars: each((q) => (q.no % 3 === 2 || q.no === VILLAS.length - 1 ? [] : [[...yardAt(q, 8.2, 12.6), q.s > 0 ? 1.5708 : -1.5708, ["#1a1b21", "#c8202a", "#f1f3f6", "#1d4fc4"][q.no % 4]]])),
    };
  }),
  ...SHACKS.map(({ at, list }, n) => ({
    id: "tepe" + n,
    at,
    solids: list.map((h) => [round(h.u - h.w / 2), round(h.v - h.d / 2), round(h.u + h.w / 2), round(h.v + h.d / 2), h.floors * 2.7]),
    posts: [],
    trees: [[1.2, 14.4, 4.4], [36.6, 24, 4.6]],
  })),
  ...WORKS.map((w) => ({
    id: "sanayi" + w.no,
    at: w.at,
    solids: [...w.sheds, ...w.boxes.map(([a, b, c, d, n]) => [a, b, c, d, n * 2.6])],
    posts: w.drums.map(([u, v]) => [u, v, 0.32, 0.9]),
    trees: [],
    cars: w.kind ? [[20, 21, 1.5708, "#d9d5c9"]] : [[19, 34.6, 1.5708, "#5a6b4d"]],
  })),
];
/** Binalarla dolu adalar. */
export const FAR_BLOCKS = [[-46, 602], [8, 602], [-46, 656], [62, 656], [-46, 710], [8, 710], [62, 710], [8, 764]].map(([a, b]) => [a, b, a + 38, b + 38]);

/** Seyir tepesindeki eşyalar: çay ocağı, kuzeye bakan korkuluk, banklar, dürbünler ve bayrak direği. */
export const HUT = { x0: LOOKOUT.x + 3.6, z0: LOOKOUT.z + 1, x1: LOOKOUT.x + 8.6, z1: LOOKOUT.z + 5 };
export const FLAG = { x: LOOKOUT.x - 9, z: LOOKOUT.z - 5 };
export const BENCHES = [-6, -2, 2, 6].map((d) => [LOOKOUT.x + d, LOOKOUT.z - 6.4]);
export const SCOPES = [-4, 4].map((d) => [LOOKOUT.x + d, LOOKOUT.z - 9.1]);
const woodSolids = [[HUT.x0, HUT.z0, HUT.x1, HUT.z1, 2.7], [LOOKOUT.x - 8, LOOKOUT.z - 10, LOOKOUT.x + 8, LOOKOUT.z - 9.86, 1]];
const woodPosts = [[FLAG.x, FLAG.z, 0.3], ...BENCHES.map(([x, z]) => [x, z, 0.5, 0.8]), ...SCOPES.map(([x, z]) => [x, z, 0.14, 1.4])];

const inside = ([u0, v0, u1, v1, ...h], [a, b]) => [a + u0, b + v0, a + u1, b + v1, ...h];
export const farAt = (a, b) => FAR_SITES.find((s) => s.at[0] === a && s.at[1] === b);
export const FAR_SOLIDS = [...FAR_SITES.flatMap((s) => s.solids.map((q) => inside(q, s.at))), ...woodSolids];
export const FAR_POSTS = [...FAR_SITES.flatMap((s) => [...s.posts, ...s.trees.map(([u, v]) => [u, v, 0.22])].map(([u, v, r, h]) => [s.at[0] + u, s.at[1] + v, r, h])), ...woodPosts];
export const FAR_CARS = [
  ...FAR_SITES.flatMap((s) => (s.cars || []).map(([u, v, a, c]) => [s.at[0] + u, s.at[1] + v, a, c])),
  // çarşı taksi durağı ve kaldırım kenarındakiler
  [4.36, 681, 0, "taksi"],
  [4.36, 687, 0, "taksi"],
  [-4.36, 622, Math.PI, "#2f5d8a"],
  [-4.36, 725, Math.PI, "#8e2f2a"],
  [49.64, 668, Math.PI, "#d9d5c9"],
  [58.36, 731, 0, "#5a6b4d"],
  [-49.64, 676, 0, "#c9a227"],
  [-24, 652.36, Math.PI / 2, "#343542"],
  [76, 652.36, Math.PI / 2, "#8e2f2a"],
  [24, 751.64, -Math.PI / 2, "#2f5d8a"],
  [18, 598.36, Math.PI / 2, "#d9d5c9"],
  [-33, 598.36, Math.PI / 2, "#5a6b4d"],
  [103.64, 744, Math.PI, "#c9a227"],
];
/** Karşı yakada yapılabilecek işler; STOPS gibi, PLACES listesinin en sonuna eklenir. */
export const FAR_STOPS = [
  { name: "Boğaz Köprüsü", x: 113.2, z: 378, act: "", label: "" },
  { name: "Karşı Çarşı", x: 8 + 26, z: 656 + 13, act: "simit", label: "Simit al" },
  { name: "Çarşı Taksi", x: 7.4, z: 684, act: "taxi", label: "Taksiye bin" },
  { name: "Zeytin Bank", x: 62 + 35.4, z: 602 + 19, act: "", label: "" },
  { name: "Balıkçı Barınağı", x: 116 + 19, z: 602 + 9, act: "fish", label: "Balık ekmek ye" },
  { name: "Villalar", x: -108, z: 648, act: "", label: "" },
  { name: "Tepe Mahallesi", x: -108, z: 756, act: "", label: "" },
  { name: "Yeni Sanayi", x: 116 + 15, z: 710 + 26, act: "", label: "" },
  { name: "Seyir Tepesi", x: LOOKOUT.x + 3, z: LOOKOUT.z - 1.4, act: "tea", label: "Çay iç" },
];
