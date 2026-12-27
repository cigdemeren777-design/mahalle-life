// Otoban, dinlenme tesisi ve Yenişehir. Yalnızca kurallar buradadır (nerede duvar, direk var, ne yapılır);
// görüntüleri yeniview.js çizer. Ölçüler harita ölçüsündedir: x doğuya, z güneye doğru artar.
import { CITY, REST, WAY, wayX } from "./map.js";

/** Yenişehir'in adaları: köşesi, türü, kulelerin boyu, camın rengi */
export const LOTS = [
  [-100, 4058, "konut", 30, 0],
  [-46, 4058, "kule", 58, 1],
  [8, 4058, "kule", 44, 2],
  [62, 4058, "oto", 0, 0],
  [-100, 4112, "kule", 40, 3],
  [-46, 4112, "meydan", 0, 0],
  [8, 4112, "avm", 13, 0],
  [62, 4112, "kule", 66, 0],
  [-100, 4166, "konut", 36, 1],
  [-46, 4166, "kule", 74, 2],
  [8, 4166, "park", 0, 0],
  [62, 4166, "konut", 27, 2],
  [-100, 4220, "saha", 0, 0],
  [-46, 4220, "konut", 33, 3],
  [8, 4220, "kule", 52, 3],
  [62, 4220, "galeri", 11, 0],
];
/** Bir adadaki yapılar, adanın köşesine göre: [u0, v0, u1, v1, boy] */
export function massOf([, , kind, h]) {
  if (kind === "kule") return [[2, 2, 36, 36, 6], [8, 8, 30, 30, h]];
  if (kind === "konut") return [[3, 4, 17, 34, h], [21, 4, 35, 34, h - 6]];
  if (kind === "avm") return [[2, 3, 36, 35, h]];
  if (kind === "galeri") return [[3, 12, 35, 35, 9]];
  if (kind === "oto") return [[24, 4, 36, 20, 4.4]];
  return [];
}
const at = (a, b) => ([u0, v0, u1, v1, h]) => [a + u0, b + v0, a + u1, b + v1, h];
/** Dinlenme tesisinin binası, pompaları ve duran kamyonları */
export const REST_AT = { shop: [-12, 2664, 6, 2690, 5.2], pumps: [-30, 2676], food: [-9, 2712], trucks: [[-38, 2738], [-31, 2738]] };
const [px, pz] = REST_AT.pumps;
export const NEW_SOLIDS = [
  // kulenin duvarı podyumunkiyle birdir
  ...LOTS.flatMap((l) => massOf(l).slice(0, l[2] === "kule" ? 1 : 9).map(at(l[0], l[1]))),
  REST_AT.shop,
  ...[-6, 6].map((d) => [px - 0.6, pz + d - 1.6, px + 0.6, pz + d + 1.6, 1.9]),
  ...REST_AT.trucks.map(([x, z]) => [x - 1.3, z - 5, x + 1.3, z + 5, 3.8]),
  [REST_AT.food[0] - 2, REST_AT.food[1] - 1.2, REST_AT.food[0] + 2, REST_AT.food[1] + 1.2, 2.6],
];
export const NEW_POSTS = [
  // meydan: havuz; park: göletin kıyısı; otopark ve saha direkleri
  [-27, 4131, 5.2, 0.6],
  [27, 4185, 6.4, 0.4],
  ...[-8, 8].flatMap((d) => [[px, pz + d, 0.2]]),
  ...[-3.4, 0, 3.4].map((d) => [REST_AT.food[0] + d, REST_AT.food[1] + 5, 0.55, 0.8]),
  ...[[-96, 4239], [-66, 4239]].map(([x, z]) => [x, z, 0.12]),
];
/** Ağaçlar, adanın köşesine göre [u, v, boy] */
export const LOT_TREES = {
  meydan: [[4, 4, 5], [34, 4, 5], [4, 34, 5], [34, 34, 5]],
  park: [[4, 5, 6], [12, 3, 5.4], [30, 4, 6.2], [35, 14, 5.6], [34, 30, 6], [22, 35, 5.4], [6, 33, 6.2], [3, 19, 5.6]],
  saha: [[2, 2, 5], [36, 2, 5], [2, 36, 5], [36, 36, 5]],
};
export const NEW_FLOORS = LOTS.map(([a, b, kind]) => ({ at: [a, b], trees: LOT_TREES[kind] || [] }));
/** Duran arabalar */
export const NEW_CARS = [
  [70, 4064, 0, "#d9d5c9"], [74, 4064, 0, "#2f5d8a"], [78, 4064, 0, "#8e2f2a"], [70, 4090, 0, "#343542"],
  [-22, 2734, 0, "#d9d5c9"], [-18, 2734, 0, "#8e2f2a"],
  [-13.6, 4107.05, Math.PI / 2, "taksi"], [-8.4, 4107.05, Math.PI / 2, "taksi"],
];
/** Yapılabilecek işler; PLACES listesinin en sonuna eklenir. */
export const NEW_STOPS = [
  { name: "Otoban Dinlenme", x: REST_AT.food[0], z: REST_AT.food[1] + 2.2, act: "mola", label: "Köfte ekmek ye · 25 ₺" },
  { name: "Otoban Benzinlik", x: px + 3, z: pz, act: "wash", label: "Aracını yıkat · 10 ₺" },
  { name: "Yenişehir Taksi", x: -11, z: 4110.4, act: "taxi", label: "Taksiye bin" },
  { name: "Yenişehir AVM", x: 6.6, z: 4131, act: "avm", label: "Yemek katına çık · 40 ₺" },
  { name: "Yenişehir Parkı", x: 27, z: 4174, act: "park", label: "Banka otur, dinlen" },
];
/** Otobandaki yarışın köşeleri: güneye giden şeritlerin ortası, 100 metrede bir */
export const SPRINT = Array.from({ length: 25 }, (_, i) => {
  const z = 1520 + i * 100;
  return [Math.round((wayX(z) - 7) * 10) / 10, z];
});
/** Tabelalar: [z, yön (1 güneye giden okur), yazılar] */
export const SIGNS = [
  [1560, 1, ["YENİŞEHİR", "2,5 km · Dinlenme 1,1 km"]],
  [2440, 1, ["DİNLENME TESİSİ", "Yakıt · Köfte · Modifiye 250 m"]],
  [3400, 1, ["YENİŞEHİR", "Şehir merkezi 650 m"]],
  [3840, -1, ["PINARKÖY · ZEYTİNLİ", "2,5 km · Dinlenme 1,1 km"]],
  [2960, -1, ["DİNLENME TESİSİ", "Yakıt · Köfte · Modifiye 250 m"]],
  [1900, -1, ["PINARKÖY", "Havaalanı 500 m"]],
];
export { CITY, REST, WAY };
