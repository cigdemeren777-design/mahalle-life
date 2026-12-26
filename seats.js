// Oturulan yerler: çay bahçesi sandalyeleri, banklar, tabureler, kütükler. Eşyanın kendisini başka dosyalar çizer; burada yeri ve yönü vardır.
import { BENCHES, FAR_SITES } from "./far.js";
import { PLACES3 } from "./country.js";
import { SITES, TAXI } from "./places.js";

const { PI, sin, cos, atan2, hypot } = Math;
/** Ana caddedeki masalar: [x, z, dönüklüğü]; her birinin iki yanında birer sandalye */
export const CAFE = [
  [-7.05, -17, 0.13],
  [-7.05, -14.4, -0.11],
  [-7.05, -11.8, 0.05],
  [7.05, 23.8, 0.07],
  [7.05, 26.8, -0.22],
  [7.05, 29.8, 0.08],
];
const at = (id) => (SITES.find((s) => s.id === id) || FAR_SITES.find((s) => s.id === id) || PLACES3.find((s) => s.id === id)).at,
  list = [],
  /** x, z, baktığı yön, oturağın yüksekliği */
  seat = (x, z, a, h = 0.46) => list.push({ x, z, a, h }),
  /** iki kişilik bank: r çizimdeki dönüklüğü; only verilirse yalnız o ucu boştur */
  bench = (x, z, r, only = 0) => {
    for (const s of [-1, 1]) if (!only || s === only) seat(x + 0.38 * s * cos(r), z - 0.38 * s * sin(r), -r);
  },
  on = (id, u, v, r) => bench(at(id)[0] + u, at(id)[1] + v, r);
for (const [x, z, r] of CAFE) for (const s of [-1, 1]) seat(x + 0.763 * s * sin(r), z + 0.763 * s * cos(r), (s > 0 ? 0 : PI) - r);
(on("okul", 30, 31.8, 0), on("okul", 8, 31.8, 0));
(on("lunapark", 16, 24.6, 0), on("lunapark", 22, 24.6, 0));
(on("zeytinlik", 12, 14.6, -1.1), on("zeytinlik", 26, 23.4, 2));
bench(TAXI.x, 38, PI, 1);
// düğündeki boş sandalyeler
[[7, 7], [7, 14], [31, 7], [31, 14]].forEach(([u, v], n) => {
  const k = (4 - n) % 4,
    r = k * 1.571 + 0.4 + n;
  seat(at("dugun")[0] + u + 1.02 * sin(r), at("dugun")[1] + v + 1.02 * cos(r), -r);
});
for (const [u, v] of [[30, 26], [12, 30.6]]) on("carsi", u, v, -atan2(19 - u, v - 19));
BENCHES.slice(1).forEach(([x, z]) => bench(x, z, 0));
// balıkçının tabureleri
[8, 14.4, 23.6, 30].forEach((u, i) =>
  [6, 12].forEach((v, j) => {
    const k = i * 2 + j;
    for (let q = 0; q < 4; q++) {
      const a = q * (PI / 2) + (k % 2 ? 0.5 : 0.1);
      if ((q + k) % 3 || k % 4 === 3) seat(at("barinak")[0] + u + 0.86 * sin(a), at("barinak")[1] + v - 0.86 * cos(a), a + PI);
    }
  }),
);
const [ku, kv] = at("koy"),
  [cu, cv] = at("kamp");
seat(ku - 16.7, kv + 0.6, -PI / 2);
for (const s of [-1, 1]) seat(ku - 12 + 0.8 * s, kv + 11.4, (-s * PI) / 2);
for (const u of [-0.45, 0.45]) seat(cu + u, cv - 3.2, PI);
seat(cu - 0.45, cv + 3.2, 0);

export const SEATS = list;
/** Yanındaki boş yerin sırası, yoksa -1. Arkadaşının oturduğu yer doludur. */
export function seatAt(n, peers = [], r = 1.35) {
  let best = -1,
    d = r;
  list.forEach((q, i) => {
    const l = hypot(n.x - q.x, n.z - q.z);
    if (l < d && !peers.some((p) => p.sit === i + 1 || hypot(p.x - q.x, p.z - q.z) < 0.45)) ((d = l), (best = i));
  });
  return best;
}
/** Oturanı yerinde tutar; çubuğa dokununca, vurulunca ya da araca binince kaldırır. */
export function stepSeat(n, moves) {
  const q = list[n.sit - 1];
  if (!q || n.ride || moves) return standUp(n);
  ((n.x = q.x), (n.z = q.z), (n.a = q.a), (n.v = 0));
  if (n.life > 0 && n.life < 100) n.life = Math.min(100, n.life + 1 / 60);
}
/** Önündeki adıma kalkar. */
export function standUp(n) {
  const q = list[n.sit - 1];
  delete n.sit;
  if (q && hypot(n.x - q.x, n.z - q.z) < 0.6 && !n.ride) ((n.x = q.x + 0.5 * sin(q.a)), (n.z = q.z - 0.5 * cos(q.a)));
}
