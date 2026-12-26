// Namaz: vakitler, rekâtlar ve hareketlerin gerçek sırası. Burada yalnızca zaman ve duruş adları vardır; çizimi mosque.js yapar.
import { HALLS, hallAt, hallBlocked, prayerSpot } from "./halls.js";

const { PI, sin, cos, atan2, hypot, min, max } = Math;

/** Vakit: [ad, [[namaz, rekât], …]]. Hepsi bitince ikişer rekât nafileyle sürer. */
export const TIMES = [
  ["Sabah", [["sünnet", 2], ["farz", 2]]],
  ["Öğle", [["ilk sünnet", 4], ["farz", 4], ["son sünnet", 2]]],
  ["İkindi", [["sünnet", 4], ["farz", 4]]],
  ["Akşam", [["farz", 3], ["sünnet", 2]]],
  ["Yatsı", [["ilk sünnet", 4], ["farz", 4], ["son sünnet", 2], ["vitir", 3]]],
];
/** Günün dakikasına göre vakit; öğleden önce öğleninki beklenir. */
export const timeAt = (m) => (m < 270 || m >= 1200 ? 4 : m < 420 ? 0 : m < 960 ? 1 : m < 1110 ? 2 : 3);

/** Bir namaz: [duruş, geçiş sn, bekleme sn, rekât, yazı]. */
function rite(name, count) {
  const list = [["dur", 0.7, 1.7, 1, "Niyet"], ["tekbir", 0.7, 0.55, 1, "İftitah tekbiri"]];
  for (let r = 1; r <= count; r++) {
    list.push(["kiyam", r === 1 ? 0.7 : 1, r === 1 ? 7 : 5.6, r, "Kıyam"]);
    if (name === "vitir" && r === 3) list.push(["tekbir", 0.6, 0.35, r, "Kunut tekbiri"], ["kiyam", 0.6, 4.6, r, "Kunut duası"]);
    list.push(["ruku", 1, 2.7, r, "Rükû"], ["dur", 0.9, 0.8, r, "Doğrulma"], ["diz", 0.9, 0, r, "Secde"], ["secde", 0.8, 2.8, r, "Secde"], ["otur", 0.8, 0.8, r, "Ara oturuş"], ["secde", 0.8, 2.8, r, "Secde"]);
    if (r === count) list.push(["otur", 0.8, 8, r, "Son oturuş"], ["sag", 0.7, 1.3, r, "Selam"], ["sol", 1.1, 1.3, r, "Selam"]);
    else if (r === 2) list.push(["otur", 0.8, 5, r, "Oturuş"]);
    if (r < count) list.push(["diz", 0.8, 0, r + 1, "Kıyam"]);
  }
  list.push(["dua", 1, 5.4, 0, "Dua"], ["diz", 0.9, 0, 0, "Dua"]);
  return list;
}
/** Vaktin bütün namazları arka arkaya: { frames: [başlangıç, duruş, geçiş, rekât, yazı, namaz], end } */
const line = (list) => {
  let t = 0;
  const frames = list.flatMap(([name, count]) => rite(name, count).map(([pose, move, hold, r, text]) => [((t += move + hold), t - move - hold), pose, move, r, text, name]));
  return { frames, end: t };
};
const PLANS = TIMES.map(([, list]) => line(list)),
  EXTRA = line([["nafile", 2]]);
const soft = (v) => ((v = min(1, max(0, v))), v * v * (3 - 2 * v));

/** t saniye sonraki duruş: { from, to, w, r, text, name } */
function frameAt(k, t) {
  let plan = PLANS[k];
  if (t >= plan.end) ((t = (t - plan.end) % EXTRA.end), (plan = EXTRA));
  const { frames } = plan;
  let i = frames.length - 1;
  while (i > 0 && frames[i][0] > t) i--;
  const [at, to, move, r, text, name] = frames[i];
  return { from: i ? frames[i - 1][1] : plan === EXTRA ? "diz" : "dur", to, w: soft((t - at) / move), r, text, name };
}
const UPRIGHT = { dur: 1, tekbir: 1, kiyam: 1, ruku: 1 },
  // bitirirken: ayaktaysa ayakta, oturuyor ya da secdedeyse oturup selam verir
  ENDS = [
    [["dur", 0.7, 0.2], ["sag", 0.6, 0.7], ["sol", 0.9, 0.7], ["dur", 0.6, 0.1]],
    [["otur", 0.9, 0.3], ["sag", 0.6, 0.7], ["sol", 0.9, 0.7], ["otur", 0.5, 0], ["diz", 0.8, 0], ["dur", 0.9, 0.1]],
  ];

/**
 * Namaz kılanın şu anki duruşu. p: { s: 0 yerine yürüyor, 1 kılıyor, 2 bitiriyor; t: sn; k: vakit; f: bitirmeye başladığı an }
 * mix: [[duruş, ağırlık], …]; up: ayakta mı (selamı ayakta verir)
 */
export function prayerNow(p) {
  if (p.s === 0) return { mix: [["dur", 1]], text: "", up: true };
  if (p.s === 1) {
    const q = frameAt(p.k, p.t);
    return { mix: q.w < 1 ? [[q.from, 1 - q.w], [q.to, q.w]] : [[q.to, 1]], text: [TIMES[p.k][0], q.name, q.r ? q.r + ". rekât" : "", q.text].filter(Boolean).join(" · "), up: !!UPRIGHT[q.to], at: q };
  }
  const base = frameAt(p.k, p.f),
    up = !!UPRIGHT[base.to],
    list = ENDS[up ? 0 : 1];
  let t = p.t,
    i = 0;
  while (i < list.length - 1 && t >= list[i][1] + list[i][2]) (t -= list[i][1] + list[i][2]), i++;
  const w = soft(t / list[i][1]),
    was = i ? [[list[i - 1][0], 1 - w]] : [[base.from, (1 - base.w) * (1 - w)], [base.to, base.w * (1 - w)]];
  return { mix: [...was, [list[i][0], w]].filter((q) => q[1] > 0.001), text: list[i][0] === "sag" || list[i][0] === "sol" ? "Selam" : "Namaz bitiyor", up, done: i === list.length - 1 && t >= list[i][1] + list[i][2] };
}
/** Bitirme ne kadar sürer (sn) */
export const endLength = (p) => ENDS[UPRIGHT[frameAt(p.k, p.f).to] ? 0 : 1].reduce((s, q) => s + q[1] + q[2], 0);

/** Namaza başlar: önce saftaki yerine yürür. */
export function startPrayer(n, minute, girl, others) {
  const taken = others.filter((q) => q.pr).map((q) => [q.x, q.z]);
  n.pr = { s: 0, t: 0, k: timeAt(minute), f: 0, to: prayerSpot(girl, taken), girl };
}
export function endPrayer(n) {
  if (n.pr.s === 0) delete n.pr;
  else if (n.pr.s === 1) Object.assign(n.pr, { s: 2, f: n.pr.t, t: 0 });
}
const JOIN = 4.5; // ilk tekbir alınmış, kıyama geçilmiştir
const turn = (a, to, k) => {
  const d = atan2(sin(to - a), cos(to - a));
  return Math.abs(d) < k ? to : a + Math.sign(d) * k;
};
/** Bir adım (1/60 sn). Kıble, kapının karşısındaki duvardır. */
export function stepPrayer(n, others = []) {
  const p = n.pr,
    h = HALLS[hallAt(n.x, n.z)];
  if (!h) return void delete n.pr;
  // iki arkadaş aynı yere yürüdüyse önce varan kalır, öbürü yanındaki yere geçer
  if (p.s === 0 || (p.s === 1 && p.t < 3)) {
    const first = others.some((q) => q.pr?.s && hypot(q.x - p.to[0], q.z - p.to[1]) < 0.4 && (p.s === 0 || q.tag < n.tag));
    if (first) Object.assign(p, { s: 0, t: 0, to: prayerSpot(p.girl, others.filter((q) => q.pr).map((q) => [q.x, q.z])) });
  }
  p.t += 1 / 60;
  if (p.s === 1 && p.t > JOIN) {
    // arkadaşı önceden başladıysa tekbirini alıp bekler, o kıyama kalkınca ona uyar: birlikte eğilirler
    const lead = others.reduce((a, q) => (q.pr?.s === 1 && q.pr.t > (a?.t ?? p.t + 0.7) ? q.pr : a), null);
    if (lead) frameAt(lead.k, lead.t).to === "kiyam" ? ((p.t = lead.t), (p.k = lead.k)) : p.t < JOIN + 0.05 && (p.t = JOIN);
  }
  ((n.side = 0), (n.forward = 1));
  if (p.s === 0) {
    const dx = p.to[0] - n.x,
      dz = p.to[1] - n.z,
      d = hypot(dx, dz),
      q = atan2(dx, -dz);
    if (d < 0.05 || p.t > 14) {
      ((n.x = p.to[0]), (n.z = p.to[1]), (n.v = 0), (n.a = turn(n.a, -PI / 2, 0.09)));
      if (n.a === -PI / 2) ((p.s = 1), (p.t = 0));
      return;
    }
    // engelin çevresinden dolanır: gideceği yöne en yakın açık yön
    const s = min(d, 1.9 / 60),
      way = [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6].map((k) => q + k).find((a) => !hallBlocked(h, n.x + sin(a) * 0.3, n.z - cos(a) * 0.3, 0.2)) ?? q;
    ((n.x += sin(way) * s), (n.z -= cos(way) * s), (n.a = turn(n.a, way, 0.12)), (n.v = 1.9));
    return;
  }
  ((n.v = 0), (n.a = -PI / 2));
  if (p.s === 2 && p.t >= endLength(p)) delete n.pr;
}

/** Arkadaşa giden kısa biçimi ve geri okunuşu */
export const packPrayer = (p) => [p.s, Math.round(p.t * 10), p.k, Math.round(p.f * 10)];
export const readPrayer = (d) =>
  Array.isArray(d) && d.length === 4 && d.every((v) => Number.isInteger(v) && v >= 0 && v < 1e6) && d[0] < 3 && d[2] < TIMES.length ? { s: d[0], t: d[1] / 10, k: d[2], f: d[3] / 10 } : undefined;
