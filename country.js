// Ormanın ötesi: Pınarköy, göl kampı, çiftlik ve eski havaalanı.
// Yalnızca kurallar buradadır (nerede duvar, direk var, ne yapılır); görüntüleri countryview.js çizer.
// Ölçüler yerin ortasına göredir: u doğuya, v güneye doğru artar. Hepsi VALLEY yüksekliğindeki düzlüklerdedir.

/** Köy evleri: [u, v, en (u), boy (v), kat, kapının baktığı yan (-1 batı, 1 doğu), renk, çatı] */
export const COTTAGES = [
  [-17, -31, 9, 9, 1, 1, 0, 0],
  [-18, -17, 10, 9, 2, 1, 1, 1],
  [-17, 27, 9, 9, 2, 1, 2, 0],
  [-18, 40, 10, 9, 1, 1, 3, 1],
  [-39, -27, 9, 9, 1, 1, 4, 0],
  [-40, 34, 10, 9, 2, 1, 0, 1],
  [19, -18, 9, 9, 2, -1, 3, 0],
  [18, 21, 9, 9, 1, -1, 1, 1],
  [19, 36, 9, 9, 2, -1, 4, 0],
  [37, -20, 10, 9, 1, -1, 2, 1],
  [37, 5, 10, 9, 2, -1, 0, 0],
  [36, 24, 9, 9, 1, -1, 3, 1],
];
const box = (u, v, w, d, ...h) => [u - w / 2, v - d / 2, u + w / 2, v + d / 2, ...h];

export const PLACES3 = [
  {
    id: "koy",
    at: [-80, 1130],
    solids: [
      ...COTTAGES.map(([u, v, w, d, n]) => box(u, v, w, d, n * 2.8)),
      box(-26, 5, 9, 12, 3.4), // köy kahvesi
      box(18, 3, 9, 9, 3.4), // bakkal
      box(-43, 12, 9, 9, 6), // köy camii
      box(-10.6, 17, 1, 3, 2.2), // çeşme
    ],
    posts: [[-36.4, 8, 0.95], [-14, 6, 0.6], [-17.5, 0.6, 0.62, 0.8], [-17.5, 10.8, 0.62, 0.8], [-12, 11.4, 0.62, 0.8], [9.6, -1, 0.1]],
    trees: [[-30, 44, 6], [30, 44, 6.4], [28, -34, 6], [-28, -40, 6.2], [46, 16, 5.6], [-50, -8, 6.4], [-50, 26, 6]],
    cars: [[8.2, 12.6, 0, "taksi"], [11.6, -30, 0.1, "#5a6b4d"], [-12.2, -40, 3.1416, "#d9d5c9"]],
  },
  {
    id: "kamp",
    at: [62, 1196],
    solids: [box(17, -6, 2.3, 5.4, 2.4)], // karavan
    posts: [[0, 0, 0.8, 0.5], [-9, -6, 1.7, 1.7], [-13, 2, 1.7, 1.7], [-8, 9, 1.7, 1.7], [9, 8, 1, 0.8], ...[[-3.2, 0], [0, -3.2], [0, 3.2]].map(([u, v]) => [u, v, 0.5, 0.45])],
    trees: [[-18, -8, 6.4], [-17, 11, 7], [20, 12, 6.6], [12, -14, 5.8]],
  },
  {
    id: "ciftlik",
    at: [-136, 1236],
    solids: [box(-10, -10, 14, 10, 7), box(12, 14, 8, 8, 3.4), box(-14, 14, 2.2, 4.2, 2), [2, -20, 24, -19.8, 1.1], [2, -4.2, 24, -4, 1.1], [2, -20, 2.2, -4, 1.1], [23.8, -20, 24, -4, 1.1]],
    posts: [[1, -10, 1.7], [-6, 6, 0.75, 1.3], [-4, 8, 0.75, 1.3], [-6.6, 8.6, 0.75, 1.3], [5.6, 14, 0.5, 1.1]],
    trees: [[20, 21, 6], [-22, 20, 6.4], [-23, -20, 6]],
  },
  {
    id: "pist",
    at: [0, 1350],
    solids: [box(-34, -28, 24, 14, 8), box(24, -29, 5, 5, 11), box(-96, 21, 30, 4, 2.4), box(66, -24, 1.7, 13, 2.2), box(66, -24, 15, 2.4, 1.9), box(52, 20, 6.1, 2.5, 2.6), box(58.6, 20, 6.1, 2.5, 2.6)],
    posts: [[-130, -12.6, 0.2], [-130, 12.6, 0.2], [90, -12.6, 0.2], [90, 12.6, 0.2], [44, -20, 0.1], ...[0, 1, 2, 3, 4, 5].map((k) => [-122 + k * 1.3, -13.4, 0.62, 0.75])],
    trees: [],
    cars: [[-18, -28, 0, "#8e2f2a"], [-14.6, -28.4, 0, "#2f5d8a"]],
  },
];
const inside = ([u0, v0, u1, v1, ...h], [a, b]) => [a + u0, b + v0, a + u1, b + v1, ...h];
export const COUNTRY_SOLIDS = PLACES3.flatMap((s) => s.solids.map((q) => inside(q, s.at)));
export const COUNTRY_POSTS = PLACES3.flatMap((s) => [...s.posts, ...s.trees.map(([u, v]) => [u, v, 0.3])].map(([u, v, r, h]) => [s.at[0] + u, s.at[1] + v, r, h]));
export const COUNTRY_CARS = PLACES3.flatMap((s) => (s.cars || []).map(([u, v, a, c]) => [s.at[0] + u, s.at[1] + v, a, c]));
/** Yapılabilecek işler; PLACES listesinin en sonuna eklenir. */
export const COUNTRY_STOPS = [
  { name: "Pınarköy", x: -80 - 15.4, z: 1130 + 3.4, act: "kahve", label: "Köy kahvesinde çay iç" },
  { name: "Köy Taksi", x: -80 + 5.6, z: 1130 + 14, act: "taxi", label: "Taksiye bin" },
  { name: "Göl Kampı", x: 62 + 3, z: 1196, act: "kamp", label: "Ateş başına geç" },
  { name: "Karataş Çiftliği", x: -136 + 6, z: 1236 + 11, act: "ciftlik", label: "Taze peynir al" },
  { name: "Eski Havaalanı", x: -138, z: 1350, act: "", label: "" },
];

// --- drag yarışı: eski pistte yan yana dört şerit, 220 metre ---
export const STRIP = { x0: -130, x1: 90, z: 1350, lanes: [-2, 2, -6, 6], half: 11 };
const LIGHTS = 180, // üç sarı, sonra yeşil
  MOST = 60 * 40, // bu kadar adımda bitiremeyen elenir
  TAKE = 100; // birincinin parası
const { hypot, abs, round, max, min, PI } = Math;
const waiting = (p) => p.drag && !p.drag.to && p.drag.st === 0;
const atLine = (n) => abs(n.x - STRIP.x0) < 12 && abs(n.z - STRIP.z) < 13;
/** Aynı yarıştakiler: başlatan ve ona katılanlar, kendisi dışında. */
const field = (n, peers) => {
  const d = n.drag;
  if (!d) return [];
  const host = d.to || n.tag;
  return peers.filter((p) => p.drag && (p.tag === host || (p.drag.to && p.drag.to === host)) && p.drag.k === d.k);
};
export const dragTime = (cs) => (cs / 100).toFixed(2).replace(".", ",") + " sn";

function line(n, lane) {
  Object.assign(n, { x: STRIP.x0, z: STRIP.z + STRIP.lanes[lane], a: PI / 2, v: 0, lift: 0, lean: 0, pitch: 0, turn: 0, yaw: 0, throttle: 0, shift: 0, gear: 1, braking: false, holdBrake: false });
}
/** Pistteki iş. Drag ile ilgisi yoksa null döner. block: başlamanın önündeki engel. drag.k yarışın sıra sayısıdır, yeni yarış eskisiyle karışmaz. */
export function dragMove(n, t, peers, block = "") {
  if (t === "dragIptal") return n.drag ? (delete n.drag, "Yarıştan çıktın") : "";
  if (t === "dragBasla") {
    if (!waiting(n)) return "";
    Object.assign(n.drag, { st: 1, t: 0 });
    return "";
  }
  if (t !== "drag") return null;
  if (n.drag && n.drag.st < 3) return "Zaten çizgidesin";
  if (!n.ride) return "Önce aracına bin";
  if (!atLine(n)) return "Başlangıç çizgisine yanaş";
  if (block) return block;
  delete n.drag;
  const host = peers.find((p) => waiting(p)),
    taken = peers.filter((p) => p.drag && p.drag.st < 2).map((p) => p.drag.lane),
    lane = STRIP.lanes.findIndex((_, i) => !taken.includes(i));
  if (lane < 0) return "Dört şerit de dolu, sıranı bekle";
  if (!host && peers.some((p) => p.drag && p.drag.st > 0 && p.drag.st < 3)) return "Pist dolu, yarış bitsin";
  line(n, lane);
  n.drag = { st: 0, t: 0, lane, to: host ? host.tag : "", k: host ? host.drag.k : (n.dragK = 1 + ((n.dragK || 0) % 9999)), cs: 0 };
  return host ? host.name + " ile yarışacaksın, ışıkları bekle" : "Çizgidesin";
}
/**
 * Bir adım. Dönen: "" ya da olay: "isik" (sarı yandı), "yesil", "bitti", "sonuc", "iptal".
 * Çizgide beklerken araç kıpırdamaz (held).
 */
export function stepDrag(n, peers) {
  const d = n.drag;
  if (!d) return "";
  if (!n.ride || n.seat || n.f?.down || n.law?.h) return (delete n.drag, "iptal");
  if (d.st < 2) {
    if (!atLine(n)) return (delete n.drag, "iptal");
    line(n, d.lane);
    if (d.to) {
      const h = peers.find((p) => p.tag === d.to)?.drag;
      // başlatan gittiyse yarış düşer; ışıklar onun saatiyle yanar
      if (!h || h.k !== d.k) {
        d.lost = (d.lost || 0) + 1;
        return d.lost > 90 ? (delete n.drag, "iptal") : "";
      }
      d.lost = 0;
      if (h.st > 0 && d.st === 0) Object.assign(d, { st: 1, t: h.st === 1 ? min(LIGHTS - 1, max(0, round(h.t))) : LIGHTS - 1 });
    }
    if (d.st === 0) return "";
    d.t++;
    if (d.t < LIGHTS) return d.t % 60 === 1 ? "isik" : "";
    Object.assign(d, { st: 2, t: 0 });
    return "yesil";
  }
  d.t++;
  if (d.st === 2) {
    if (n.x >= STRIP.x1) {
      // çizgiyi adımın neresinde geçtiği de sayılır
      const over = min(1, (n.x - STRIP.x1) / max(0.01, abs(n.v) / 60));
      Object.assign(d, { st: 3, cs: max(1, round(((d.t - over) * 100) / 60)), t: 0 });
      d.best = !(n.dragBest <= d.cs);
      if (d.best) n.dragBest = d.cs;
      return "bitti";
    }
    if (d.t > MOST || abs(n.z - STRIP.z) > 24 || n.x < STRIP.x0 - 14) return (delete n.drag, "iptal");
    return "";
  }
  // bitti: ötekiler de bitirince (ya da en çok 20 saniye) sıra belli olur
  if (!d.told) {
    const all = field(n, peers);
    for (const p of all) (d.seen ??= {})[p.tag] = { name: p.name, cs: p.drag.st === 3 ? p.drag.cs : d.seen?.[p.tag]?.cs || 0 };
    if (all.some((p) => p.drag.st < 3) && d.t < 1200) return "";
    const list = Object.values(d.seen || {}).filter((q) => q.cs);
    d.told = true;
    d.rank = 1 + list.filter((q) => q.cs < d.cs).length;
    d.of = 1 + Object.keys(d.seen || {}).length;
    d.foe = list.sort((a, b) => a.cs - b.cs)[0];
    if (d.of > 1 && d.rank === 1) n.cash += TAKE;
    d.t = 0;
    return "sonuc";
  }
  if (d.t > 360) delete n.drag;
  return "";
}
/** Işıklar yanana kadar gaz işlemez. */
export const held = (n) => !!n.drag && n.drag.st < 2;
/** Üst satır ve düğmeler; pistte değilse null. */
export function dragHud(n, peers) {
  const d = n.drag;
  if (!d) {
    if (!n.ride || n.seat || !atLine(n) || abs(n.v) > 4) return null;
    const host = peers.find(waiting);
    return { main: [host ? "Yarışa katıl · " + host.name : "Drag yarışı", "drag"] };
  }
  const all = field(n, peers);
  if (d.st === 0) {
    const who = all.length ? all.map((p) => p.name).join(", ") + " hazır" : "arkadaşını bekle ya da tek başla";
    return d.to ? { text: "Hazır · " + (all.find((p) => p.tag === d.to)?.name || "arkadaşın") + " başlatacak", side: ["Vazgeç", "dragIptal"] } : { text: "Drag · " + who, main: ["Işıkları yak", "dragBasla"], side: ["Vazgeç", "dragIptal"] };
  }
  if (d.st === 1) return { text: "Yeşili bekle" };
  if (d.st === 2) return { text: dragTime((d.t * 100) / 60) + " · " + max(0, round(STRIP.x1 - n.x)) + " m kaldı" };
  return { text: "Süren " + dragTime(d.cs) + (d.told ? (d.of > 1 ? " · " + d.rank + ". oldun" : "") : " · arkadaşın geliyor") };
}
/** Yarış bitince çıkan yazı */
export function dragSays(n) {
  const d = n.drag;
  if (d.of > 1) return (d.rank === 1 ? "Kazandın! · +" + TAKE + " ₺" : d.foe.name + " kazandı · " + dragTime(d.foe.cs)) + " · süren " + dragTime(d.cs);
  return (d.best ? "En iyi süren! · " : "Süren · ") + dragTime(d.cs) + (d.best ? "" : " · en iyisi " + dragTime(n.dragBest));
}
/** Pistin ışıkları: kaç sarı yanıyor (0–3), 4 yeşil; kimse yarışmıyorsa 0 */
export function lightsOf(n, peers) {
  let on = 0;
  for (const p of [n, ...peers]) {
    const d = p.drag;
    if (d?.st === 1) on = max(on, min(3, 1 + Math.floor(d.t / 60)));
    if (d?.st === 2 && d.t < 240) on = 4;
  }
  return on;
}
export function packDrag(s, n) {
  const d = n.drag;
  if (d) s.drag = [d.st, round(d.t), d.lane, d.to, d.k, d.cs];
}
export function readDrag(o, d) {
  const int = (v, m) => (Number.isInteger(v) && v >= 0 && v <= m ? v : 0),
    r = d.drag;
  if (Array.isArray(r) && r.length === 6 && typeof r[3] === "string") o.drag = { st: int(r[0], 3), t: int(r[1], 9999), lane: int(r[2], 3), to: r[3].slice(0, 80), k: int(r[4], 9999), cs: int(r[5], 9999) };
}
export function cleanDrag(n) {
  delete n.drag;
  if (n.dragBest !== undefined && !(Number.isInteger(n.dragBest) && n.dragBest > 100 && n.dragBest < 9999)) delete n.dragBest;
  if (n.dragK !== undefined && !Number.isInteger(n.dragK)) delete n.dragK;
}
