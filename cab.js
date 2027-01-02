// Taksicilik: duraktan sarı arabayı al, el kaldıran müşteriyi adresine götür. Burada yalnızca kurallar vardır, her adım 1/60 saniyedir.
// Müşteri, sokaktaki yayalardan biridir (cast.js): kendi sesiyle konuşur, inince kendi yoluna yürür.
// Sözler talk.js'teki takside (müşteri) ve taksiDurak (şoför) gruplarıdır.
import { BRIDGE, CITY, FAR_ROADS, MIDSEA, NEW_ROADS, NEW_XS, ROADS, onBridge } from "./map.js";
import { busy, emit, go, inFight, putAway, unseen, wake, wanted, world } from "./street.js";
import { REST_AT } from "./yeni.js";
import { clipOf, lineOf } from "./talk.js";
import { kerbOf } from "./route.js";
import { ownable, voiceOf } from "./cast.js";
import { halt } from "./drive.js";

const { abs, ceil, floor, hypot, max, min, random, round, PI, sin, cos } = Math;
/** Durağın arabası: VEHICLES içindeki sırası */
export const CAB = 12;
/** Müşterinin huyu sesine bağlıdır: 0 sıradan, 1 sakin gitmek ister, 2 acelesi var */
const MOOD = { e0: 0, k1: 0, e5: 1, e3: 2, k4: 2 };
let W;
/** places, dests: gidilebilecek adresler (PLACES sırası), stands: durakların yeri, fits(x, z, a, b, n, peers, t), hold(n): hikâyenin engeli, leave(n, peers): araçtan iner */
export const setCab = (w) => void (W = w);
const far = (z) => (z > 3e3 ? 2 : z > MIDSEA ? 1 : 0),
  dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
/** Sokaklardan giderek iki nokta arası; karşı yakaya köprüden geçilir. */
export const wayLength = (a, b) => (far(a.z) + far(b.z) > 2 || far(a.z) === far(b.z) ? abs(a.x - b.x) + abs(a.z - b.z) : abs(a.x - BRIDGE.x) + abs(a.z - b.z) + abs(b.x - BRIDGE.x));
/** Müşterinin ineceği yer: adresin önündeki yol kenarı */
const drops = [],
  placeAt = (k) => (drops[k] ??= { name: W.places[k][0], ...kerbOf(W.places[k][1], W.places[k][2]) });
/** Taksimetre: yolun uzunluğuna göre */
export const fareFor = (len) => 60 + round((min(len, 500) * 0.8 + max(0, len - 500) * 0.12) / 5) * 5;

// --- vardiya ---
/** Vardiyayı başlatmanın önündeki engel; yoksa boş yazı */
export function cabShut(n) {
  if (n.taksi) return "Zaten vardiyadasın";
  if (W.hold(n)) return W.hold(n);
  if (n.job) return "Önce elindeki paketi teslim et";
  if (wanted(n)) return "Önce polisi atlat";
  if (inFight(n) || n.brawl || n.racing || n.rob || n.join || n.seat) return "Şimdi sırası değil";
  return n.ride ? "Önce araçtan in" : "";
}
const still = (n) => (halt(n), n);
/** Arabayı alır: kendi aracın olduğu yerde bekler. */
export function startCab(n, t, peers = []) {
  const no = cabShut(n);
  if (no) return no;
  const s = W.stands.find((q) => dist(q, n) < 6);
  if (!s) return "Taksi durağına git";
  // durağın önündeki şerit; doluysa biraz ileri ya da geri
  const k = Math.sign(s.x),
    a = k > 0 ? 0 : PI,
    z = [0, 5, -5, -10, -15, -20].map((d) => s.z + d).find((z) => W.fits(k * 2.1, z, a, CAB, null, peers, t));
  if (z === undefined) return "Durağın önü dolu, biraz bekle";
  putAway(n);
  delete n.dance;
  n.taksi = { oz: { b: n.b, hp: n.hp, park: n.park || null }, st: 0, t: 0, n: 0, sum: 0, stars: 0, last: -1 };
  delete n.park;
  if (n.hps) delete n.hps[CAB];
  Object.assign(n, { x: k * 2.1, z, a, b: CAB, hp: 100, ride: true });
  still(n);
  emit("talk", { who: "Şoför", voice: "t0", line: lineOf("taksiDurak", floor(random() * 2)) });
  return "Vardiya başladı · el kaldıran müşteriyi al";
}
/** Arabayı bırakır, kendi aracın yerindedir. Kayıt yarıda kalmışsa da çalışır. */
function giveBack(n) {
  const oz = n.taksi?.oz || {},
    P = oz.park,
    ok = Number.isFinite;
  delete n.taksi;
  delete n.fare;
  n.b = ownable(oz.b) ? oz.b : 1;
  n.hp = ok(oz.hp) ? max(0, min(100, oz.hp)) : 100;
  n.ride = false;
  still(n);
  if (P && ok(P.x) && ok(P.z) && ok(P.a) && !world()?.blocked(P.x, P.z, 0.3)) n.park = { x: P.x, z: P.z, a: P.a, ...(P.car ? { car: true } : {}) };
  else delete n.park;
}
/** Vardiyayı bitirir. Durağın önündeysen şoför arabaya bakar. */
export function endCab(n, peers = [], forced = false) {
  const T = n.taksi;
  if (!T) return "Vardiyada değilsin";
  if (!forced) {
    if (n.fare || n.cd?.st === 1) return "Önce müşteriyi indir";
    if (n.ride && abs(n.v) > 0.6) return "Önce dur";
    if (n.ride && W.leave(n, peers) === false) return "İnmek için biraz boşluk bırak";
  }
  if (n.fare) letOut(n, n.ride ? n : n.park || n);
  release(n);
  const near = !forced && W.stands.some((q) => dist(q, n) < 26),
    harm = round(max(0, 70 - n.hp)),
    cost = min(harm, n.cash);
  n.cash -= cost;
  if (near) emit("talk", { who: "Şoför", voice: "t0", line: lineOf("taksiDurak", n.hp < 50 ? 3 : 2) });
  emit("taksi", { end: true, n: T.n, sum: T.sum, stars: T.n ? T.stars / T.n : 0, cost });
  giveBack(n);
  return "";
}

// --- müşteri ---
const fareMan = (n) => n.mob?.find((a) => a.k === "w" && a.i === n.taksi.who);
/** Bekleyen müşteri yoluna gider. */
function release(n) {
  const a = n.taksi?.who >= 0 && !n.fare && fareMan(n);
  if (a && a.st === "actor") Object.assign(a, { st: "back", t: 0, pose: "" });
}
/** Arkadaşına giden taksi, el kaldıran müşteriyi bırakır. */
export function freeCab(n) {
  release(n);
  Object.assign(n.taksi, { st: 0, t: 0, who: -1 });
}
/** Yol kenarında, taksinin yanaşabileceği bir yer: [x, z, yola bakan yön] ya da null */
export function kerb(n, t, peers = []) {
  const w = world(),
    side = far(n.z);
  for (let k = 0; k < 24; k++) {
    const d = 62 + random() * 100,
      a = random() * 2 * PI,
      x = n.x + d * sin(a),
      z = n.z - d * cos(a);
    if (far(z) !== side || onBridge(x, z)) continue;
    const city = side === 2,
      cols = city ? NEW_XS : ROADS,
      rows = city ? NEW_ROADS : side ? FAR_ROADS : ROADS,
      near = (list, v) => list.reduce((b, c) => (abs(c - v) < abs(b - v) ? c : b)),
      cx = near(cols, x),
      cz = near(rows, z),
      up = abs(cx - x) < abs(cz - z), // yakın olan yol kuzey-güney mi
      c = up ? cx : cz,
      edge = up ? cols.at(-1) : rows.at(-1),
      s = c >= edge ? -1 : c <= (up ? cols[0] : rows[0]) ? 1 : random() < 0.5 ? 1 : -1,
      along = up ? z : x;
    // kavşağın dibinde ve haritanın ucunda durmaz
    if ((up ? rows : cols).some((r) => abs(r - along) < 13) || abs(x) > cols.at(-1) - 4 || (city && z < CITY.z0) || (!side && abs(z) > 158) || (side && (z < rows[0] - 4 || z > rows.at(-1) + 4))) continue;
    const at = up ? [c + s * 5.9, z] : [x, c + s * 5.9],
      lane = up ? [c + s * 2.4, z, s > 0 ? 0 : PI] : [x, c + s * 2.4, s > 0 ? PI / 2 : -PI / 2];
    if (w.blocked(...at, 0.5) || w.post(...at, 0.5) || !unseen(...at) || w.crews.some((q) => hypot(q.x - at[0], q.z - at[1]) < 15)) continue;
    if (!W.fits(...lane, CAB, null, peers, null)) continue;
    return [...at, up ? (s > 0 ? -PI / 2 : PI / 2) : s > 0 ? 0 : PI];
  }
  return null;
}
/**
 * Otobandaki dinlenme tesisinde sokak yoktur: müşteri dükkânın önünde, pompaların arasında, büfenin ya da duran
 * araçların yanında bekler. [x, z, arabanın yanaşacağı yön]
 */
const WAITS = [[-13.2, 2668, -PI / 2], [-13.2, 2677, -PI / 2], [-13.2, 2686, -PI / 2], [-30, 2676, PI / 2], [-14.4, 2712.5, -PI / 2], [-20, 2730.6, 0], [-34.5, 2730.6, 0]];
const atRest = (n) => hypot(n.x - REST_AT.food[0], n.z - REST_AT.food[1]) < 130;
function restSpot(n, t, peers) {
  const w = world(),
    open = WAITS.filter(([x, z, a]) => hypot(x - n.x, z - n.z) > 16 && unseen(x, z) && !w.blocked(x, z, 0.4) && !w.post(x, z, 0.4) && W.fits(x + 3.5 * sin(a), z - 3.5 * cos(a), a + PI / 2, CAB, null, peers, null));
  return open.length ? open[floor(random() * open.length)] : null;
}
/** Yeni müşteri: ekranda görünmeyen bir yaya, bir sokak ötede el kaldırır. */
function call(n, t, peers) {
  const T = n.taksi,
    w = world(),
    free = [];
  for (let i = 0; i < w.walkers; i++) {
    if (busy.has(i) || i === T.who || !(voiceOf("w", i)[0] in MOOD)) continue;
    const [x, z] = w.walkerAt(i, t);
    if (unseen(x, z) && hypot(x - n.x, z - n.z) > 45) free.push(i);
  }
  const at = free.length && (atRest(n) ? restSpot(n, t, peers) : kerb(n, t, peers));
  if (!at) {
    // yakında sokak yoksa şoför boşuna beklemesin
    if (T.t >= 600 && T.t % 1800 < 20 && abs(n.v) < 3) emit("taksi", { note: "Buralarda müşteri yok, kalabalık bir yere git" });
    return;
  }
  const i = free[floor(random() * free.length)];
  wake(n, { k: "w", i, x: at[0], z: at[1], a: at[2] }, "actor").pose = "hail";
  Object.assign(T, { who: i, at, st: 1, t: 0 });
  emit("taksi", { call: true, far: round(wayLength(n, { x: at[0], z: at[1] })) });
}
/** Müşterinin gideceği adres: her dördüncüsü köprünün öte yanına geçer. */
export function pickDest(n, at, turn, last = -1) {
  const over = turn % 4 === 3,
    from = { x: at[0], z: at[1] },
    list = W.dests.filter((k) => {
      const q = placeAt(k),
        l = wayLength(from, q);
      return k !== last && (far(q.z) !== far(from.z)) === over && l > 120 && (over || l < 420);
    });
  if (list.length) return list[floor(random() * list.length)];
  // otobandan: en yakın üç adresten biri
  const close = W.dests.filter((k) => k !== last && wayLength(from, placeAt(k)) > 90).sort((a, b) => wayLength(from, placeAt(a)) - wayLength(from, placeAt(b)));
  return close[floor(random() * min(3, close.length))];
}
/** Müşteri, sesinde kaydı olan sözü söyler. */
function speak(n, i, wait = 0) {
  const T = n.taksi,
    line = lineOf("takside", i);
  if (!clipOf(T.v, line)) return false;
  if (wait) T.next = [i, wait];
  else emit("talk", { who: "Müşteri", voice: T.v, line });
  T.said = T.t;
  return true;
}
function board(n, t, peers) {
  const T = n.taksi,
    to = pickDest(n, T.at, T.n, T.last),
    len = wayLength(n, placeAt(to));
  n.mob = n.mob.filter((a) => !(a.k === "w" && a.i === T.who));
  busy.add(T.who);
  n.fare = T.who + 1; // arkadaşının ekranında da arabada oturur, sokakta görünmez
  const v = voiceOf("w", T.who)[0];
  Object.assign(T, { st: 3, t: 0, v, mood: MOOD[v], to, len, best: len, ease: 100, left: round((22 + len / (MOOD[v] === 2 ? 11 : 8.5)) * 60), hp: n.hp, fast: 0, off: 0, told: 0, said: 0, next: null });
  speak(n, MOOD[v], 30);
  emit("taksi", { board: true, name: placeAt(to).name });
}
/** Müşteri arabanın yanına iner ve yürür gider. */
function letOut(n, car) {
  const T = n.taksi,
    q = T.to >= 0 ? placeAt(T.to) : car,
    w = world(),
    right = (q.x - car.x) * cos(car.a) + (q.z - car.z) * sin(car.a) >= 0 ? 1 : -1;
  let at = [car.x, car.z];
  for (const s of [right, -right]) {
    const x = car.x + s * 1.5 * cos(car.a) - 0.7 * sin(car.a),
      z = car.z + s * 1.5 * sin(car.a) + 0.7 * cos(car.a);
    if (w.blocked(x, z, 0.35)) continue;
    at = [x, z];
    break;
  }
  delete n.fare;
  busy.delete(T.who);
  return wake(n, { k: "w", i: T.who, x: at[0], z: at[1], a: car.a + (right * PI) / 2 }, "back");
}
/** 1–5 yıldız: rahatlığa ve süreye göre */
export const starsFor = (ease, left) => max(1, (ease >= 85 ? 5 : ease >= 70 ? 4 : ease >= 50 ? 3 : ease >= 28 ? 2 : 1) - (left < -900 ? 1 : 0));
const TIP = [0, 0, 0, 0.1, 0.25, 0.5];
function arrive(n) {
  const T = n.taksi,
    stars = starsFor(T.ease, T.left),
    fare = fareFor(T.len),
    tip = round((fare * (TIP[stars] + (T.mood === 2 && T.left > 0 && stars > 3 ? 0.15 : 0))) / 5) * 5;
  speak(n, stars > 3 ? 9 : stars === 3 ? 10 : 11);
  letOut(n, n);
  T.n++;
  T.stars += stars;
  n.yolcu = (n.yolcu || 0) + 1; // bugüne kadar taşınan müşteri ve beş yıldızlar
  if (stars === 5) n.bes = (n.bes || 0) + 1;
  const bonus = T.n % 5 === 0 ? 100 : 0; // her beşinci müşteride durağın primi
  T.sum += fare + tip + bonus;
  n.cash += fare + tip + bonus;
  Object.assign(T, { st: 4, t: 0, last: T.to });
  emit("taksi", { done: true, stars, fare, tip, bonus });
}
/** Müşteri vazgeçer: yolda bırakılırsa para vermez. */
function giveUp(n, text) {
  const T = n.taksi;
  if (n.fare) (speak(n, 11), letOut(n, n.ride ? n : n.park || n), T.n++, (T.stars += 1));
  else release(n);
  Object.assign(T, { st: 0, t: -120 });
  emit("taksi", { lost: true, text });
}

/** Her adımda */
export function stepCab(n, t, peers = []) {
  const T = n.taksi;
  if (!T) return;
  T.t++;
  // karakola ya da hastaneye giderken araba, ekran karardıktan sonra geri alınır
  if (n.law?.jail || n.dead) return void ((n.dead ? n.dead.t > 160 : n.law.jail.t > 60) && endCab(n, peers, true));
  if (n.b !== CAB || n.racing) return void endCab(n, peers, true);
  if (T.next && --T.next[1] <= 0) (speak(n, T.next[0]), (T.next = null));
  if (n.cd?.st === 1) return; // arkadaşını taşıyor
  if (T.st === 0) T.t > 80 && T.t % 20 === 0 && n.ride && !wanted(n) && t != null && call(n, t, peers);
  else if (T.st < 3) meet(n, t, peers);
  else if (T.st === 3) carryFare(n);
  else if (T.t > 200) Object.assign(T, { st: 0, t: 0 });
}
/** Müşteri bekliyor (1), arabaya yürüyor (2) */
function meet(n, t, peers) {
  const T = n.taksi,
    a = fareMan(n);
  if (!a || a.st !== "actor" || a.down) return giveUp(n, "Müşteri kaçtı");
  if (wanted(n)) return giveUp(n, "Polisi gören müşteri vazgeçti");
  if (T.t > 14400 || dist(n, a) > 330) return giveUp(n, "Müşteri başka taksiye bindi");
  const stopped = n.ride && abs(n.v) < 0.7,
    d = dist(n, a);
  if (T.st === 1) {
    if (stopped && d < 7.5) (Object.assign(T, { st: 2, t: 0 }), (a.pose = ""));
    return;
  }
  if (!stopped || d > 9) return void (abs(n.v) > 2 && (Object.assign(T, { st: 1, t: 0 }), (a.pose = "hail")));
  // arka kapıya yürür
  const s = (a.x - n.x) * cos(n.a) + (a.z - n.z) * sin(n.a) >= 0 ? 1 : -1,
    x = n.x + s * 1.35 * cos(n.a) - 0.75 * sin(n.a),
    z = n.z + s * 1.35 * sin(n.a) + 0.75 * cos(n.a);
  if (hypot(a.x - x, a.z - z) < 0.45 || T.t > 420) return board(n, t, peers);
  go(n, a, Math.atan2(x - a.x, a.z - z), 2.3);
}
function hurt(T, k) {
  T.ease = max(0, T.ease - k);
}
/** Yolda: hız, çarpma, yanlış yol ve süre müşterinin keyfini belirler. */
function carryFare(n) {
  const T = n.taksi,
    q = placeAt(T.to),
    d = wayLength(n, q),
    v = abs(n.v),
    free = T.t - T.said > 300;
  T.left--;
  if (!n.ride) {
    // müşteri arabada bekler, uzun sürerse iner
    if (++T.off === 120) emit("taksi", { note: "Müşteri arabada bekliyor" });
    if (T.off > 1500) giveUp(n, "Müşteri beklemekten sıkılıp indi");
    return;
  }
  T.off = 0;
  if (wanted(n)) return void (giveUp(n, "Polis peşinde · müşteri korkup indi, para vermedi"));
  const drop = T.hp - n.hp;
  if (drop > 0.8) {
    hurt(T, min(38, 9 + drop * 1.6));
    if (T.t - (T.bang ?? -999) > 240 && speak(n, 4)) T.bang = T.t;
  }
  T.hp = 100;
  T.fast = v > 21 ? T.fast + 1 : max(0, T.fast - 2);
  if (T.fast > 100 && T.mood !== 2) {
    T.fast = -500;
    hurt(T, T.mood === 1 ? 14 : 9);
    speak(n, 3);
  }
  // yan yan gidince de tutunur
  T.skew = abs(n.slip || 0) > 0.2 && v > 5 ? (T.skew || 0) + 1 : 0;
  if (T.skew === 30 && T.mood !== 2) (hurt(T, T.mood === 1 ? 14 : 9), speak(n, 3));
  if (T.left < 0 && T.t % (T.mood === 2 ? 45 : 90) === 0) hurt(T, 1);
  T.best = min(T.best, d);
  if (d > T.best + 130 && free) {
    T.best = d;
    hurt(T, 6);
    speak(n, 12);
  }
  // laf lafı açar: köprüde manzara, yolda sohbet, iyi sürene övgü
  const done = 1 - d / T.len;
  if (free && !(T.told & 1) && onBridge(n.x, n.z)) (T.told |= 1), speak(n, 6);
  else if (free && !(T.told & 2) && done > 0.28) (T.told |= 2), speak(n, 7) || speak(n, 8);
  else if (free && !(T.told & 4) && done > 0.6 && T.ease > 88) (T.told |= 4), speak(n, 5);
  if (v < 0.7 && dist(n, q) < 10) arrive(n);
}

/** Sarı işaretin gösterdiği yer */
export function cabAim(n) {
  const T = n?.taksi;
  if (!T) return null;
  if (T.st === 1 || T.st === 2) return { name: "Müşteri", x: T.at[0], z: T.at[1] };
  return T.st === 3 ? placeAt(T.to) : { name: T.st === 4 ? "Müşteri indi" : "Müşteri aranıyor…", x: n.x, z: n.z, loose: true };
}
/** Hedef kutusunun sonuna yazılanlar: kalan süre ve müşterinin keyfi */
export function cabLine(n) {
  const T = n.taksi;
  if (T?.st !== 3) return "";
  const s = ceil(max(0, T.left) / 60);
  return " · " + (T.left > 0 ? floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : "gecikti") + " · " + starsFor(T.ease, T.left) + "★";
}
/** Kaydı onarır: yarım kalan vardiya geri alınır, müşteri sokağına döner. */
export function cleanCab(n) {
  if (n.taksi) giveBack(n);
  else if (n.b === CAB) ((n.b = 1), (n.ride = false), delete n.park);
  delete n.fare;
  for (const k of ["yolcu", "bes"]) if (!(Number.isInteger(n[k]) && n[k] > 0)) delete n[k];
}
