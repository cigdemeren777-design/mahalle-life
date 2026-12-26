// Mahallenin özel yerleri: nerede oldukları, neresinin duvar olduğu ve orada ne yapılabildiği.
// Yalnızca kurallar buradadır (grafiksiz testlerde de çalışır); görüntüleri sites.js çizer.
// Ölçüler adanın köşesine göredir: u doğuya, v güneye doğru artar, ada 38 × 38 metredir. Karşı yakanınkiler far.js'tedir.
import { BRIDGE } from "./map.js";

/**
 * id, tabelalı giriş, adanın köşesi, duvarlar [u0, v0, u1, v1, yükseklik], direkler [u, v, yarıçap, yükseklik], ağaçlar [u, v, boy].
 * Yükseklik yazılmamışsa duvar bina boyunda, direk adam boyundan uzundur; görüş ve siper bu boylara göre hesaplanır.
 */
export const SITES = [
  {
    id: "hastane",
    gate: [0, 19, -1, 0],
    at: [62, -100],
    solids: [[15, 2, 36, 36]],
    posts: [[10.6, 15.6, 0.16], [10.6, 22.4, 0.16], [1.2, 6.4, 0.14], [3.2, 6.4, 0.14], ...[29, 32, 35].map((v) => [2.2, v, 0.45, 0.95])],
    trees: [[3, 1.6, 4.6], [3, 36.6, 4.6]],
    cars: [[8.4, 7.2, 0, "ambulans"], [7.4, 30, -1.5708, "#d9d5c9"], [7.4, 33.2, -1.5708, "#2f5d8a"]],
  },
  {
    id: "cami",
    gate: [38, 19, 1, 0],
    at: [-100, 62],
    solids: [[4, 9, 24, 29], [2, 2, 36, 2.4, 1.6], [2, 35.6, 36, 36, 1.6], [2, 2, 2.4, 36, 1.6], [35.6, 2, 36, 14.6, 1.6], [35.6, 23.4, 36, 36, 1.6]],
    posts: [[31, 19, 1.95, 1.05], [25.6, 6.6, 1.15], [25.6, 31.4, 1.15], ...[10.4, 14.7, 23.3, 27.6].map((v) => [27.4, v, 0.24]), [35.8, 14.8, 0.4], [35.8, 23.2, 0.4]],
    trees: [[9, 5.4, 6.4], [17, 5.4, 6], [9, 32.8, 6], [17, 32.8, 6.4]],
  },
  {
    id: "okul",
    gate: [19, 38, 0, 1],
    at: [-100, -100],
    solids: [[3, 2.5, 35, 12.5], [1.2, 1.2, 1.5, 36.8, 0.7], [36.5, 1.2, 36.8, 36.8, 0.7], [1.2, 36.5, 15.6, 36.8, 0.7], [22.4, 36.5, 36.8, 36.8, 0.7]],
    posts: [[12, 15.2, 0.1], [5.2, 20.4, 0.1], [5.2, 26.4, 0.1], [32.8, 20.4, 0.1], [32.8, 26.4, 0.1], [15.6, 36.6, 0.3], [22.4, 36.6, 0.3]],
    trees: [[4, 34, 5], [34, 34, 5.2]],
  },
  {
    id: "lunapark",
    gate: [19, 0, 0, -1],
    at: [-46, 116],
    solids: [[17.2, 5.4, 20.8, 9, 0.3], [3, 26, 14, 35, 0.7]],
    posts: [[12.6, 14.6, 0.5, 0.3], [25.4, 14.6, 0.5, 0.3], [12.6, 21.4, 0.5, 0.3], [25.4, 21.4, 0.5, 0.3], [30.6, 29.6, 3.5, 1.3], [31, 8, 1.1, 1.15], [7, 8, 1.1, 1.15], [14.8, 0.6, 0.25], [23.2, 0.6, 0.25]],
    trees: [[2, 3, 4.6], [36, 3, 4.6], [2, 20, 5], [36, 20, 5], [20, 36, 5]],
  },
  {
    id: "pazar",
    gate: [19, 0, 0, -1],
    at: [8, 116],
    solids: [...[6, 13, 25, 32].flatMap((u) => [[u - 1.5, 5, u + 1.5, 15, 1.1], [u - 1.5, 21, u + 1.5, 31, 1.1]])],
    posts: [[15.4, 0.7, 0.2], [22.6, 0.7, 0.2], ...[6, 13, 25, 32].flatMap((u) => [[u, 15.5, 0.3, 1.7], [u, 20.5, 0.3, 1.7]])],
    trees: [[2, 36, 5], [36, 36, 5], [36, 1.6, 5], [2, 1.6, 5]],
  },
  {
    id: "dugun",
    gate: [19, 0, 0, -1],
    at: [62, 116],
    solids: [[5, 19.3, 33, 36], [15.4, 17.3, 22.6, 18.1, 1], [1.2, 0.8, 14, 1.1, 1.1], [24, 0.8, 36.8, 1.1, 1.1], [1.2, 0.8, 1.5, 36.8, 1.1], [36.5, 0.8, 36.8, 36.8, 1.1]],
    posts: [[14, 1, 0.35], [24, 1, 0.35], ...[[7, 7], [7, 14], [31, 7], [31, 14]].map(([u, v]) => [u, v, 1.3, 1])],
    trees: [[3.4, 15.5, 4.4], [34.6, 15.5, 4.4]],
  },
  {
    id: "benzinlik",
    gate: [0, 19, -1, 0],
    at: [116, 8],
    solids: [[26, 6, 36, 32], [9.4, 11.4, 10.6, 14.6, 1.9], [9.4, 23.4, 10.6, 26.6, 1.9]],
    posts: [[10, 9.6, 0.2], [10, 28.4, 0.2], [18, 9.6, 0.2], [18, 28.4, 0.2], [1.6, 3, 0.3]],
    trees: [[36, 2, 5], [30, 2, 5], [36, 36, 5], [30, 36, 5]],
    cars: [[13.2, 13, 0, "#d9d5c9"]],
  },
  // Dinlenme yerleri: binasız iki ada
  {
    id: "zeytinlik",
    gate: [38, 21.6, 1, 0],
    at: [-154, -46],
    solids: [],
    posts: [[19, 19, 3.6, 0.6], [12, 14.6, 0.4, 0.8], [26, 23.4, 0.4, 0.8]],
    trees: Array.from({ length: 22 }, (_, i) => {
      const a = i * 2.4,
        r = 7.6 + ((i * 53) % 100) / 10;
      return [19 + r * Math.cos(a), 19 + r * Math.sin(a), 4 + (i % 4) * 0.7];
    }).filter(([u, v]) => u > 1.5 && u < 36.5 && v > 1.5 && v < 36.5),
  },
  {
    id: "koru",
    gate: [0, 22, -1, 0],
    at: [116, -100],
    solids: [],
    posts: [[10, 19, 0.4, 0.78], [28, 19, 0.4, 0.78]],
    trees: Array.from({ length: 34 }, (_, i) => [3 + ((i * 37) % 33), 3 + ((i * 61 + (i >> 3) * 5) % 33), 5 + (i % 5) * 0.8]).filter(([, v]) => Math.abs(v - 19) > 2.6),
  },
];
/** Meydanın köşesindeki taksi durağı: [duvar], bankı ve direği. */
export const TAXI = { x: -9.9, z: 40.6, solid: [-11.5, 39.3, -8.3, 41.9], posts: [[-9.9, 38, 0.45, 0.8]] };
/** Köprünün kumsala oturan başı boş kalır. */
const offBridge = ([x]) => Math.abs(x - BRIDGE.x) > BRIDGE.wall + 2.4;
/** Sahil büfesi, iskele ve kumsaldaki şemsiyeler. */
export const BEACH = {
  kiosk: [-3.2, 170.2, 3.2, 173.4],
  pier: { x: 27, z0: 176, z1: 212, w: 1.9 },
  fishers: [[28.35, 204], [25.65, 208.4]],
  shades: Array.from({ length: 17 }, (_, i) => [-136 + i * 17 + ((i * 29) % 5), 180.2 + ((i * 7) % 4)]).filter(([x]) => Math.abs(x) > 6 && Math.abs(x - 27) > 5).filter(offBridge),
  palms: Array.from({ length: 21 }, (_, i) => [-160 + i * 16, 174.4]).filter(([x]) => Math.abs(x) > 7 && Math.abs(x - 27) > 4).filter(offBridge),
};

/**
 * Yapılabilecek işler. where: halkanın yeri; key: act'e giden ad; near: halkanın yarıçapı.
 * PLACES listesine sırayla eklenir (8'e kadar olan eski sıralar değişmez).
 */
export const STOPS = [
  { name: "Devlet Hastanesi", x: 62 + 11.6, z: -100 + 19, act: "heal", label: "Muayene ol" },
  { name: "Merkez Camii", x: -100 + 34, z: 62 + 19, act: "water", label: "Şadırvandan su iç" },
  { name: "Meydan Taksi", x: -6.9, z: 40.6, act: "taxi", label: "Taksiye bin" },
  { name: "Benzinlik", x: 116 + 7, z: 8 + 19, act: "wash", label: "Aracını yıkat · 10 ₺" },
  { name: "Pazar Yeri", x: 8 + 19, z: 116 + 10, act: "fruit", label: "Tezgâha bak" },
  { name: "Lunapark", x: -46 + 19, z: 116 + 11, act: "wheel", label: "Dönme dolaba bin" },
  { name: "Düğün Salonu", x: 62 + 19, z: 116 + 12, act: "dance", label: "Halaya katıl" },
  { name: "Okul Bahçesi", x: -100 + 19, z: -100 + 30, act: "", label: "" },
  { name: "Sahil", x: 0, z: 168.6, act: "ice", label: "Sahil büfesi" },
];

const inside = ([u0, v0, u1, v1, ...h], [a, b]) => [a + u0, b + v0, a + u1, b + v1, ...h];
export const siteAt = (a, b) => SITES.find((s) => s.at[0] === a && s.at[1] === b);
/** Bütün özel yerlerin duvarları, harita ölçüsünde. */
export const SITE_SOLIDS = [...SITES.flatMap((s) => s.solids.map((q) => inside(q, s.at))), TAXI.solid, BEACH.kiosk];
export const SITE_POSTS = [
  ...SITES.flatMap((s) => [...s.posts, ...s.trees.map(([u, v]) => [u, v, 0.22])].map(([u, v, r, h]) => [s.at[0] + u, s.at[1] + v, r, h])),
  ...TAXI.posts,
  ...BEACH.shades.map(([x, z]) => [x, z, 0.12]),
  ...BEACH.palms.map(([x, z]) => [x, z, 0.22]),
  ...BEACH.fishers.map(([x, z]) => [x, z, 0.32, 1.7]),
];
export const SITE_CARS = SITES.flatMap((s) => (s.cars || []).map(([u, v, a, c]) => [s.at[0] + u, s.at[1] + v, a, c]));
/** İskelenin üstü mü? */
export const onPier = (x, z) => z > BEACH.pier.z0 - 0.4 && z < BEACH.pier.z1 && Math.abs(x - BEACH.pier.x) < BEACH.pier.w;
