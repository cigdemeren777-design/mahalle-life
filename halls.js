// İçine girilen büyük yapılar. Yalnızca kurallar buradadır; içlerini ayrı dosyalar çizer (cami: mosque.js).
// Dükkânların küçük odaları game.js'tedir (KEEPERS). Ölçüler places.js'teki gibi adanın köşesine göredir.
import { SITES } from "./places.js";

const { abs, hypot } = Math;
/** roomAt bu sayıdan başlayan sıra verirse kişi büyük yapılardan birinin içindedir. */
export const FIRST_HALL = 100;

const hall = (id, o) => {
  const [a, b] = SITES.find((s) => s.id === id).at,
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
];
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
  return x < h.area[0] + e || x > h.area[2] - e || z < h.area[1] + e || z > h.area[3] - e || h.solids.some((s) => x > s[0] - e && x < s[2] + e && z > s[1] - e && z < s[3] + e) || h.posts.some(hit) || (!see && h.folk.some(hit));
}
/** Kapısının önündeki yapı; r halkanın yarıçapı. */
export const hallDoor = (x, z, r) => HALLS.findIndex((h) => hypot(x - h.door[0], z - h.door[1]) <= r);

/** Boş bir namaz yeri: [x, z]. taken: içeride namaz kılan arkadaşların yerleri */
export function prayerSpot(girl, taken) {
  const [a, b] = HALLS[0].at,
    list = (girl ? WOMEN.slice(2) : MEN.slice(4)).map(([u, v]) => [a + u, b + v]);
  return list.find(([x, z]) => !taken.some((p) => abs(p[0] - x) < 0.4 && abs(p[1] - z) < 0.4)) || list.at(-1);
}
