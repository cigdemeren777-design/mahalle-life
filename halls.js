// İçine girilen büyük yapılar. Yalnızca kurallar buradadır; içlerini ayrı dosyalar çizer (cami: mosque.js, banka, villalar ve daire: rooms.js, butik: closetview.js).
// Dükkânların küçük odaları game.js'tedir (KEEPERS). Ölçüler places.js'teki gibi adanın köşesine göredir.
import { SITES } from "./places.js";
import { FAR_SITES, VILLAS, yardAt } from "./far.js";

const { abs, hypot, min, max, PI } = Math;
/** roomAt bu sayıdan başlayan sıra verirse kişi büyük yapılardan birinin içindedir. */
export const FIRST_HALL = 100;

const hall = (id, o) => {
  const [a, b] = o.at || [...SITES, ...FAR_SITES].find((s) => s.id === id).at,
    box = ([u0, v0, u1, v1]) => [a + u0, b + v0, a + u1, b + v1],
    ball = ([u, v, r]) => [a + u, b + v, r];
  return { id, at: [a, b], ...o, door: [a + o.door[0], b + o.door[1]], in: [a + o.in[0], b + o.in[1], o.in[2]], area: box(o.area), solids: o.solids.map(box), posts: o.posts.map(ball), folk: o.folk.map(ball) };
};
// Namaz kılanların yerleri: erkekler imamın arkasındaki safta, kadınlar arka safta. İlkleri cemaatin, sonrakiler oyuncuların.
const MEN = [-2.1, -1.4, -0.7, 0, 0.7, 1.4, 2.1, 2.8].map((d) => [8.9, 19 + d]),
  WOMEN = [3, 3.7, 4.4, 5.1, 5.8, 6.5].map((d) => [17.4, 19 + d]);
export const FLOCK = { imam: [6.9, 19], men: MEN.slice(0, 4), women: WOMEN.slice(0, 2) };
/** Dört fil ayağı: [u, v] */
export const PIERS = [[7.6, 12.6], [20.4, 12.6], [7.6, 25.4], [20.4, 25.4]];

/** Bankanın içi. counter: gişe, wall: alarm panosunun duvarı, vault: kasanın önü, look: keşif noktaları (kamera, kasa, pano), back: arka kapının içi ve dışı, teller: boş gişenin önü */
export const BANK = {
  counter: [16, 9.2, 17.1, 22.4],
  wall: [16, 25.2, 17.1, 28.8],
  vault: [10.5, 19],
  look: [[27.2, 11], [18, 19.6], [18.1, 27]],
  back: [12.6, 9.9],
  out: [12.6, 2.2],
  teller: [18, 17.2],
};
/** Bankadakiler: [u, v, baktığı yön] – güvenlik, iki gişe görevlisi, iki müşteri, müdür */
export const BANK_FOLK = [[27.4, 21.8, -PI / 2], [15.2, 12.6, PI / 2], [15.2, 17.4, PI / 2], [18, 12.7, -PI / 2], [21.6, 16.2, -PI / 2], [12.4, 26.8, 0.5]];

/** Nermin Butik'in içi, adanın köşesine göre. window: vitrin, cabin: deneme kabini, racks: askılar, keeper: Nermin'in yeri, stand: kabinde durulan yer */
export const BUTIK = {
  at: [8, 8],
  area: [13.8, 1.2, 24.2, 10.6],
  window: [20.6, 1.2, 23.9, 2.5],
  cabin: [13.8, 1.2, 16.2, 2.9],
  racks: [[13.8, 5.4, 14.7, 9.2], [15.6, 9.8, 19.8, 10.6]],
  table: [17, 6.2, 19, 7.4],
  counter: [21.3, 6.2, 22.1, 9.2],
  keeper: [22.9, 7.7, -PI / 2],
  stand: [15, 2.05],
};
/** Villanın içi; ölçüler bahçedeki gibi (p kapıdan içeri, q). Duvarlar ve eşyalar: [p0, q0, p1, q1] */
export const HOME = {
  area: [15.2, 3.2, 28.8, 15.2],
  door: [13.3, 13.8],
  in: [17.6, 13.8],
  walls: [[23.2, 3.2, 23.4, 6.7], [23.2, 8.3, 23.4, 9.7], [23.4, 9.5, 28.8, 9.7], [20.2, 12.3, 20.4, 15.2]],
  bed: [25.5, 4.7, 28.6, 6.8],
  sofa: [17.4, 7.7, 21.2, 8.6],
  tv: [17.8, 3.2, 21, 3.65],
  table: [18.5, 5.6, 20.1, 6.5],
  shelf: [15.2, 4.4, 15.6, 7.4],
  console: [15.2, 9.6, 15.6, 11.6],
  kitchen: [21.2, 14.5, 28.2, 15.2],
  island: [23.4, 11.7, 26.2, 12.6],
  dresser: [23.8, 3.2, 25.3, 3.7],
  night: [28.2, 7.1, 28.75, 7.7],
};
/** Eşyaların durduğu yerler: [p, q, yükseklik, eşyanın sırası (heist.js, GOODS)] */
export const SPOTS = [
  [18.5, 3.42, 0.6, 2],
  [15.42, 5.9, 1.06, 4],
  [15.42, 10.6, 0.86, 5],
  [19.3, 6.05, 0.42, 7],
  [22.6, 14.85, 0.93, 6],
  [24.8, 12.15, 0.93, 1],
  [24.5, 3.45, 0.87, 0],
  [28.46, 7.4, 0.56, 1],
  [23.17, 4.9, 1.6, 3],
];
/** Basınca gıcırdayan tahtalar: [p, q, yarıçap] */
export const CREAKS = [[17.6, 11.3, 0.5], [21.6, 10.9, 0.5], [22.4, 7.5, 0.5], [24.6, 7.9, 0.45]];
const HOME_THINGS = ["bed", "sofa", "tv", "table", "shelf", "console", "kitchen", "island", "dresser", "night"];
/** Villanın içindeki (p, q) noktasının haritadaki yeri. */
export const homeAt = (y, p, q) => {
  const [u, v] = yardAt(y, p, q);
  return [y.at[0] + u, y.at[1] + v];
};
/** Satılık daire, villayla aynı plandadır; dükkânların olduğu sokakta, Lale Çay Ocağı'nın adasındadır. */
export const FLAT = { at: [47, 13.2], s: -1, k: 0, no: VILLAS.length, v0: 0 };
/** Satılık boş villa: karşı yakadakilerin sonuncusu */
export const EMPTY = VILLAS.length - 1;
const villa = (y) => {
  const spot = ([p, q]) => yardAt(y, p, q),
    box = ([p0, q0, p1, q1]) => {
      const [a, b] = [yardAt(y, p0, q0), yardAt(y, p1, q1)];
      return [min(a[0], b[0]), a[1], max(a[0], b[0]), b[1]];
    };
  return hall("villa" + y.no, {
    at: y.at,
    villa: y.no,
    name: y === FLAT ? "Huzur Apartmanı" : "Villa · No " + (y.no + 1),
    label: y === FLAT || y.no === EMPTY ? "Kapıyı aç" : "Zili çal",
    door: spot(HOME.door),
    in: [...spot(HOME.in), y.s > 0 ? -PI / 2 : PI / 2],
    area: box(HOME.area),
    solids: [...HOME.walls, ...HOME_THINGS.map((k) => HOME[k])].map(box),
    low: HOME_THINGS.length, // sondaki bu kadarı alçak eşyadır, kamera üstünden bakar
    posts: [],
    folk: [],
    ceil: 2.62,
  });
};

/** door: halkanın yeri; in: girince durulan yer ve yön; area: yürünen alan; solids, posts, folk: içerideki eşya, sütun ve kişiler; ceil: kameranın çıkabileceği yükseklik */
export const HALLS = [
  hall("cami", {
    name: "Merkez Camii",
    label: "Camiye gir",
    door: [25.7, 19],
    in: [18.9, 19, -Math.PI / 2],
    area: [4.7, 9.7, 23.3, 28.3],
    solids: [[4.7, 13.1, 9.4, 14.5], [4.7, 26, 6.4, 27.8], [22.7, 13.4, 23.3, 16.4]], // minber, kürsü, ayakkabılık
    posts: PIERS.map(([u, v]) => [u, v, 0.72]),
    folk: [FLOCK.imam, ...FLOCK.men, ...FLOCK.women].map(([u, v]) => [u, v, 0.26]),
    ceil: 6.4,
  }),
  hall("banka", {
    name: "Zeytin Bank",
    label: "Bankaya gir",
    door: [31.9, 19],
    in: [26.4, 19, -PI / 2],
    area: [9.2, 9.2, 29.4, 28.8],
    solids: [BANK.wall, BANK.counter, [22.6, 9.2, 26.4, 10], [22.4, 26.8, 25.2, 28]], // pano duvarı, gişe, bekleme koltukları, müşteri masası
    low: 3,
    posts: [[28.7, 14.4, 0.34], [28.7, 25, 0.34]],
    folk: BANK_FOLK.map(([u, v]) => [u, v, 0.28]),
    ceil: 4.3,
  }),
  ...VILLAS.map(villa),
  // yenisi yalnızca sona eklenir: soygun yerlerinin sırası bankadan villaların sonuna kadardır
  hall("butik", {
    at: BUTIK.at,
    name: "Nermin Butik",
    label: "Butiğe gir",
    door: [19, -3.4],
    in: [19, 3.9, PI],
    area: BUTIK.area,
    solids: [[16.14, 1.2, 16.26, 2.9], BUTIK.window, ...BUTIK.racks, BUTIK.table, BUTIK.counter],
    low: 6,
    posts: [],
    folk: [[BUTIK.keeper[0], BUTIK.keeper[1], 0.28]],
    ceil: 2.9,
  }),
  villa(FLAT),
];
export const hallOf = (id) => HALLS.findIndex((h) => h.id === id);
/** Evlerin planı: villa numarası → bahçenin yeri ve yönü */
export const planOf = (h) => (h.villa === FLAT.no ? FLAT : VILLAS[h.villa]);
/** Bankanın HALLS içindeki sırası; villalar ondan sonra gelir. */
export const BANK_HALL = 1;
export function hallAt(x, z) {
  for (let i = 0; i < HALLS.length; i++) {
    const q = HALLS[i].area;
    if (x > q[0] && x < q[2] && z > q[1] && z < q[3]) return i;
  }
  return -1;
}
/** Yapının içinde (x, z) noktasının e yakınında duvar, eşya ya da kişi var mı? see: kamera için, kişiler görüşü kesmez */
export function hallBlocked(h, x, z, e, see = false) {
  const hit = (p) => hypot(x - p[0], z - p[1]) < p[2] + e * 0.8;
  const tall = see ? h.solids.length - (h.low || 0) : 99,
    into = (s, i) => i < tall && x > s[0] - e && x < s[2] + e && z > s[1] - e && z < s[3] + e;
  return x < h.area[0] + e || x > h.area[2] - e || z < h.area[1] + e || z > h.area[3] - e || h.solids.some(into) || h.posts.some(hit) || (!see && h.folk.some(hit));
}
/** Kapısının önündeki yapı; r halkanın yarıçapı. */
export const hallDoor = (x, z, r) => HALLS.findIndex((h) => hypot(x - h.door[0], z - h.door[1]) <= r);

/** Boş bir namaz yeri: [x, z]. taken: içeride namaz kılan arkadaşların yerleri */
export function prayerSpot(girl, taken) {
  const [a, b] = HALLS[0].at,
    list = (girl ? WOMEN.slice(2) : MEN.slice(4)).map(([u, v]) => [a + u, b + v]);
  return list.find(([x, z]) => !taken.some((p) => abs(p[0] - x) < 0.4 && abs(p[1] - z) < 0.4)) || list.at(-1);
}
