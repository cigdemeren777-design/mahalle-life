// "Kızıl 07" hikâyesinin kuralları: bölüm, adım, hedef, güven; peşimizdeki kasklı, kaçan kedi, tayfa kavgası,
// bilek güreşi, Sanayi yarışı, gece alınan defter, dönme dolap, Nuri'yi gezdirme, 07'yi arama,
// Dış Cadde'deki pusu ile kovalamaca, Kübra'yla yarış, düğün sofrası, halay ve kızıl motor.
// Hikâye yalnızca tek başına ve erkek karakterle oynanırken işler. Grafik ve ses burada yoktur;
// dünya bilgisi setTale ile game.js'ten gelir, sözler script.js'tedir. Her adım 1/60 saniyedir.
import { ACROSS, BEHIND, CAST, MESSAGES, inScene } from "./script.js";
import { isCar, ownable } from "./cast.js";
import { brawl, brawlEnd, callOut, dismiss, sendBack, raid } from "./street.js";
import { finishOf, newRival, putRival, stepRival } from "./race.js";
import { BRIDGE, LOOKOUT, onBridge } from "./map.js";

let W;
/** @param w { room, blocked, post, alleyAt, alleys, crewPeople, crews, crewBusy, kubra, kubraFor, speed, dark, light, gift, cars } */
export const setTale = (w) => (W = w);

const { sin, cos, abs, hypot, min, max, atan2, PI } = Math;
const dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
const wrap = (a) => atan2(sin(a), cos(a));
export const toward = (a, b) => atan2(b.x - a.x, a.z - b.z);

// Hikâyenin yerleri
export const SPOT = {
  murat: { x: 25.95, z: 25 }, // tezgâhın arkası
  kurye: { x: 5, z: 4 },
  sahil: { x: 20, z: 172.4 },
  duvar: { x: -73.6, z: 22.6, y: 1.72, face: 20.73 }, // "TAYFA 07" yazısının önü
  masa: { x: 30.4, z: -77.1 }, // Demirciler'de bilek güreşi yapılan örs
  kose: { x: -60.8, z: -31.6, a: -1.57 }, // Tekel Arkası'nın ağzı: Kübra gece burada bekler
  defter: { x: -75, z: -31.55 }, // kasaların önü
  hastane: { x: 73.6, z: -81 },
  tasev: { x: -5, z: 69 }, // Taş Ev'in kapısı
  serkan: { x: -25.35, z: 81.3, a: -PI / 2 }, // içerideki sandalyesi
  dolap: { x: -27, z: 127 },
  nuri: { x: 7.42, z: 71.4, a: -PI / 2 }, // kendi sokağının başındaki taburesi
  mavi: { x: 4.36, z: 66.2, a: 0 }, // Murat'ın arabası
  cami: { x: -56.6, z: 81 },
  avlu: { x: -63, z: 80.5, a: PI / 2 }, // caminin kapısında konuşulan yer
  baris: { x: 25.95, z: -18 }, // tezgâhın arkası
  motorcu: { x: 5, z: -14 }, // Ada Motor'un kapısı
  araba: { x: 4.36, z: -17.6, a: 0 }, // satılık yarış arabası
  cizgi: { x: 66, z: 110 }, // Dış Cadde yarışının başladığı yer, düğün salonunun önü
  salon: { x: 80.4, z: 124.6 }, // düğün salonunun bahçesi
  halay: { x: 85.3, z: 133.7 }, // halayın ucu
};
const KEDILI = 4, // CREWS sırası
  DEMIRCI = 3,
  TEKEL = 5;
/** Sanayi'de motorun bırakıldığı yer ve yarışta Kübra'nın beklediği kaldırım. */
const SANAYI_PARK = { x: 63.6, z: 84.3, a: -PI / 2 },
  START_WALK = { x: 64.5, z: 60.3, a: 0 };
/** Kasklıyı atlatırken yol gösteren kavşaklar: düz ve uzun caddeler. */
const LOOPS = [
  [0, -54],
  [54, -54],
  [54, 54],
  [108, 54],
  [108, 108],
  [54, 108],
  [54, 0],
];
/** Nuri'yi gezdirirken yol gösteren kavşaklar; hepsi ışıklıdır. */
const TOUR = [
  [0, 54],
  [0, 0],
  [-54, 0],
  [-54, -54],
  [0, -54],
  [54, -54],
  [54, 0],
  [54, 54],
];
const LIGHTS = [-108, -54, 0, 54, 108]; // ışıklı yollar
const LENT = 2, // ödünç araba: Efe 1.6
  GIFT = 8, // Barış'ın verdiği araba: Ejder GT
  RED = 11, // Kübra'nın kızıl motoru; satılmaz, yalnızca hikâyenin sonunda verilir
  RED_HUE = "#c21f2b",
  OUTER = 2; // RACES'teki "Dış Cadde"
// 9. bölümün pusu yeri: köşedeki çitin arkası, yem olan motor, Barış'ın çömeldiği yer ve arabası
const HIDE = { x: 62.1, z: 119.7 },
  BAIT = { x: 65.4, z: 111.9, a: PI / 2 },
  CUT = { x: 66, z: 113, a: 0 },
  GETAWAY = { x: 80, z: 112.3, a: PI / 2 },
  GATE = { red: { x: 84.7, z: 114.4, a: PI / 2 }, kubra: { x: 83, z: 114.9, a: -1.6 }, me: { x: 81.4, z: 115.5 } }, // düğün salonunun kapısı
  SEA = { red: { x: 23.7, z: 172, a: 2.5 }, kubra: { x: 21.7, z: 172.8, a: -1.2 } };
// Düğün sofrası: iki masanın arasında; [kişi, x, z]
const SOFRA = {
  serkan: { x: 70.9, z: 126.5, a: PI / 2 },
  nuri: { x: 71.7, z: 124.2, a: 2.4 },
  me: { x: 72.6, z: 126.5 },
  kubra: { x: 73.8, z: 124.9, a: -2 },
  crew: [["d", 69.9, 128.2], ["v", 71.3, 128.6], ["p", 72.9, 128.9], ["t", 70.2, 124.9]],
};
/** Boncuk'un durakları: iskelenin ucu, iskelenin başı, kordon, büfenin yanı. */
export const HIDES = [
  [27, 206.4],
  [27, 178.4],
  [13, 172.2],
  [-10, 171.6],
];

/** Bölümlerin adımları; ilk adımdan başlanır. */
const STEPS = [
  ["bekle", "dukkan", "paket", "bin", "atlat", "sahil"],
  ["duvar", "pamuk", "ara", "getir", "anlat"],
  ["al", "demir", "bilek", "dov", "ors"],
  ["sanayi", "yaris", "kazandin"],
  ["gece", "pazar", "defter", "kac", "kiyi"],
  ["ilac", "tasev", "soyle", "dolap"],
  ["nuri", "gezdir", "cami"],
  ["bul", "baris", "disari"],
  // Dış Cadde. Kübra sana güveniyorsa: bulus, pusu, kovala. Güvenmiyorsa: cizgi, kovala. Arabayı aldıysan: cizgi, teke, yalniz.
  ["bulus", "cizgi", "pusu", "kovala", "tuzak", "teke", "yalniz"],
  ["davet", "halay", "kapida", "sur"], // Halay; arabayı alan yalnızca "davet"i görür
  ["tezgah", "orgu", "ozur"], // Gönül: yalnızca arabayı alana
  ["soz", "kopru", "abi"], // Seyir Tepesi: Serkan'ın iki yıl önce verdiği söz
  ["son"], // hikâye bitti; "son"da kalan eski kayıt yeni parça gelince kendiliğinden devam eder
];
/** Oynanabilen bölüm sayısı. */
export const LAST = STEPS.length - 1;
const PAY = [200, 300, 400, 300, 500, 300, 400, 500, 600, 700, 600, 500];
/** Bölümün ekranda yazan sırası: arabayı almayan "Gönül"ü hiç görmez, numara onun için atlamaz. */
export const chapterNo = (q, c) => c + (c > 10 && q.y.teklif < 2 ? 0 : 1);
/** Bölümün ilk adımı; 9. bölüm, Barış'a ne dediğine ve Kübra'nın güvenine göre başka yerden başlar. */
function startOf(n, c) {
  const q = taleOf(n);
  if (c !== 8) return STEPS[c][0];
  if (q.y.teklif < 2 && q.t < 4) q.f.yalniz = 1;
  else delete q.f.yalniz;
  return q.y.teklif > 1 || q.f.yalniz ? "cizgi" : "bulus";
}
/** Kübra'nın yanında yürüdüğü adımlar. */
const WALK = new Set(["demir", "bilek", "dov", "ors", "sanayi", "kazandin", "kac", "kiyi", "dolap", "nuri", "bul", "sur", "kopru"]);

/** Hikâye şu an işliyor mu? */
export const tellable = (n, room) => !room && n.style !== 15;

const fresh = () => ({ c: 0, s: "bekle", t: 0, k: STEPS.map(() => 0), m: [], o: {}, a: {}, f: {}, y: {}, p: 0 });
/** Kayıttaki hikâyeyi denetler; bozuksa ya da yoksa baştan başlar. */
export function taleOf(n) {
  const q = n.tale;
  if (q?.ok) return q;
  const num = (v) => (Number.isFinite(v) ? v : 0);
  if (!q || typeof q !== "object" || !STEPS[q.c] || !(q.s === "son" || STEPS[q.c].includes(q.s))) return (n.tale = fresh());
  q.t = max(-9, min(99, num(q.t)));
  q.p = num(q.p) | 0;
  q.k = STEPS.map((_, i) => num(q.k?.[i]));
  q.m = Array.isArray(q.m) ? [...new Set(q.m.filter((id) => MESSAGES[id]))] : [];
  // y: bölüm baştan oynansa da akılda kalanlar { teklif: 1 reddettin 2 aldın 3 geri verdin, hediye: araba bedava geldi, gonul, ad: adınla çağırıyor }
  for (const k of ["a", "f", "o", "y"]) if (!q[k] || typeof q[k] !== "object" || Array.isArray(q[k])) q[k] = {};
  for (const k of ["teklif", "hediye", "gonul", "ad"]) q.y[k] = num(q.y[k]);
  // yalnızca bellekte duran işaret: kayda yazılmaz
  Object.defineProperty(q, "ok", { value: true, enumerable: false });
  return q;
}

// Oynanırken tutulanlar; kayda girmez.
let run;
const calmRun = () => ({ tick: 0, tail: null, trail: [], len: 0, loop: 0, cat: null, say: null, still: 0, ding: 0, off: 0, nag: 0, chase: 0, t: 0, arm: null, sus: 0, over: 0, part: 0, folk: [], cars: [] });
/** Dünyaya girerken ve bölüm değişirken geçici şeyleri temizler. Kübra'yla yoldayken çıkılmışsa yine yanındadır. */
export function resetTale(n) {
  if (n && run?.flee) delete n.racing;
  run = calmRun();
  if (!n) return setThings();
  const q = taleOf(n);
  run.live = true;
  returnCar(n);
  if (n.ride && ["atlat", "sahil", "kiyi", "sur", "kopru"].includes(q.s)) n.kp = { on: true };
  // yarıda kalan kavga, yarış ve kaçış
  if (q.s === "dov" || q.s === "bilek") ((q.s = "demir"), (q.f.yine = 1));
  else if (q.s === "yaris") ((q.s = "sanayi"), (q.f.hazir = 1));
  else if (q.s === "kac") q.s = "kiyi";
  else if (q.s === "gezdir" || q.s === "cami") ((q.s = "nuri"), (q.f.gezi = 1));
  else if (q.s === "pusu" || q.s === "kovala" || q.s === "tuzak") ((q.s = q.f.yalniz ? "cizgi" : "bulus"), (q.f.yine = 1));
  else if (q.s === "teke" || q.s === "yalniz") ((q.s = "cizgi"), (q.f.hazir = 1));
  else if (q.s === "halay") ((q.s = "davet"), (q.f.yine = 1));
  else if (q.s === "abi" && !q.f.son) q.s = "kopru"; // tepede yarım kalan söz
  // bölümün son sözü söylenmiş, perde açılmadan çıkılmış
  if (q.f.son) endChapter(n);
  setThings(n);
}
/** Hikâyenin mahalleye koyduğu kişiler ve arabalar; çizen ve çarpan kod buradan okur. */
function setThings(n) {
  const q = n && taleOf(n),
    folk = [],
    cars = [];
  // satılık yarış arabası herkesin gözü önünde durur; Barış onu sana verince gider
  if (run.seven) cars.push({ id: "araba", ...run.seven, out: true });
  else if (!q || (q.y.teklif < 2 && q.c < 9 && !run.flee)) cars.push({ id: "araba", ...SPOT.araba });
  if (q) {
    if (q.c === 6 && q.s === "nuri") cars.push({ id: "mavi", ...SPOT.mavi });
    if (run.nuri) folk.push({ id: "nuri", ...run.nuri });
    else if (!run.guest) folk.push({ id: "nuri", ...SPOT.nuri, sit: true });
    if (run.serkan) folk.push(run.serkan);
    else if (q.c > 4 && q.c < 9) folk.push({ id: "serkan", ...SPOT.serkan, sit: true, in: 6 });
    if (run.baris) folk.push(run.baris); // kopyası değil kendisi: yürüyünce yeri değişir
  }
  run.folk = folk;
  run.cars = cars;
}
/** Tayfadan olmayan hikâye kişileri: Nuri, Serkan ve sokaktaki Barış. */
export const taleFolk = () => run.folk;
/** Hikâyenin duran arabaları: satılık yarış arabası ve Murat'ın mavisi. */
export const taleCars = () => run.cars;
/** Yürüyen kişi hikâyenin kişilerine çarpar mı? */
export const taleHit = (x, z, r, from) =>
  run.folk.some((p) => {
    const d = hypot(p.x - x, p.z - z);
    return d < 0.32 + r && (!from || d <= dist(from, p));
  }) ||
  // hikâyede başka yere konan kızıl motor
  (!!run.redAt && hypot(run.redAt.x - x, run.redAt.z - z) < 0.42 + r && (!from || hypot(run.redAt.x - x, run.redAt.z - z) <= dist(from, run.redAt)));
/** Nuri şu an arabamızda mı? */
export const guestIn = () => !!run.guest;
/** Ödünç arabanın rengi; kendi aracımızdaysak boş. */
export const lentColor = () => (run.guest ? "#2f5da8" : "");
/** Barış'ın teklifini kabul ettiysen Kübra mahalleden gider; yalnızca hikâyenin gösterdiği yerlerde görünür. */
export const kubraLeft = (n) => {
  const q = n?.tale;
  if (!q?.ok || !run.live) return false;
  if (run.red || run.rival?.b === RED) return true; // motorunun üstünde
  if (run.leave || run.here || q.c < 8) return false;
  return q.y.teklif === 2 || (q.s === "cizgi" && !!q.f.yalniz && W.dark());
};
/** Kübra'nın motoru: { hide } biri sürüyor, { x, z, a } hikâyede başka yerde, { black } kızılı sana verdi, yenisi duruyor; null parktaki yerinde. */
export const redBike = (n) => (run.red || run.rival?.b === RED ? { hide: true } : run.redAt || (n?.fleet?.[RED] ? { black: true } : null));
/** Ada Motor'un tezgâhında kim var? 0 Barış, 1 kimse, 2 Serkan. */
export const shopKeeper = (n) => {
  const q = n && taleOf(n);
  if (!q || q.c < 8) return 0;
  if (q.c === 8) return W.dark() ? 1 : 0; // o gece Dış Cadde'de
  return q.c === 9 && q.s === "davet" ? 1 : 2;
};
/** Hikâye şu an araçtan inmeye ya da ışınlanmaya izin vermiyorsa nedeni. */
export const taleHold = (n) => (run.flee && n.ride ? "Barış kaçıyor, şimdi durulmaz" : run.guest && n.ride ? (taleOf(n).s === "cami" ? "Nuri’yi camiye götür" : "Nuri arabada, biraz daha gezdir") : run.amb && dist(n, HIDE) < 16 ? "Barış gelecek, ortalıkta görünme" : "");
/** Silah çekilmeyecek yer mi? Nedeni döner. */
export const gunHold = (n) => (n.brawl ? "Bu kavga yumrukla, silah yok" : run.guard && taleOf(n).s === "defter" ? "Silah sesi herkesi uyandırır" : run.amb ? "Silahı görürse Barış kaçar" : run.hall ? "Düğünde silah çekilmez" : "");
resetTale();
/** Hikâyede yolda giden öbür sürücüler: kasklı, rakip, kaçan Barış ve kızıl motordaki Kübra. */
export const taleRiders = () => [run.tail, run.rival, run.flee, run.red].filter(Boolean);
export const catOf = () => run.cat;

/** Tayfadan bir kişinin sırası: { i: genel sıra, id: tayfa, j: tayfadaki yeri }. */
const manOf = (who) => {
  const i = +CAST[who].key.slice(1);
  return { i, id: Math.floor(i / 5), j: i % 5 };
};
/** Nerede: hikâye için kalktıysa olduğu yer, değilse ateş başındaki yeri. */
const manAt = (n, who) => {
  const { i, id, j } = manOf(who);
  return n.mob?.find((a) => a.k === "c" && a.i === i && a.st === "actor") || W.crewPeople(W.crews[id])[j];
};
/** Şu an konuşulabilir mi? Tayfa dağıldıysa ya da kavgadaysa dönmesi beklenir. */
const manHere = (n, who) => {
  const { i, id } = manOf(who);
  return n.mob?.some((a) => a.k === "c" && a.i === i && a.st === "actor") || (!(n.calm?.[id] > 0) && !W.crewBusy.has(i));
};
const pamuk = () => W.crewPeople(W.crews[KEDILI])[1];
/** P ile (x,z) arası açık mı? Varil, tayfadan başkaları ve Kübra arada kalmasın. */
export function openTo(n, P, x, z) {
  const things = [];
  for (const [id, crew] of W.crews.entries()) {
    if (dist(crew, P) > 14) continue;
    things.push([crew.x, crew.z, 0.85]);
    W.crewPeople(crew).forEach((p, j) => W.crewBusy.has(id * 5 + j) || things.push([p.x, p.z, 0.5]));
  }
  for (const a of n.mob || []) things.push([a.x, a.z, 0.5]);
  if (n.kp && !n.kp.on) things.push([n.kp.x, n.kp.z, 0.42]);
  const L = hypot(P.x - x, P.z - z) || 1;
  return things.every(([a, b, r]) => {
    if (hypot(a - P.x, b - P.z) < 0.3) return true; // konuşanın kendisi
    const t = max(0, min(1, ((a - x) * (P.x - x) + (b - z) * (P.z - z)) / (L * L)));
    return hypot(x + (P.x - x) * t - a, z + (P.z - z) * t - b) > r;
  });
}
/** Sahnede karşımızdaki kişi nerede duruyor? low: oturuyorsa ne kadar alçakta */
export function placeOf(who, n) {
  if (who === "b") return n;
  if (who === "m") return SPOT.murat;
  if (who === "a") return SPOT.baris;
  if (who === "z") return run.baris || CUT;
  if (who === "r") return { ...SPOT.baris, low: 0.06 };
  if (who === "n") return run.nuri || { ...SPOT.nuri, low: 0.4 };
  if (who === "s") return { ...(run.serkan || SPOT.serkan), low: run.serkan && !run.serkan.sit ? 0 : 0.4 };
  if (who === "k") return W.kubraFor(n) || W.kubra;
  const p = manAt(n, who);
  return { x: p.x, z: p.z, low: p.st !== "actor" && manOf(who).j < 2 ? 0.34 : 0 };
}
/** Hikâye konuşmasında oyuncu, baktığı kişiye (P) döner. Ötekileri çizen kod kendi baktığına çevirir. */
export function faceSpeaker(n, P, dt) {
  if (P && !n.ride) n.a += max(-5 * dt, min(5 * dt, wrap(toward(n, P) - n.a)));
}
/** Tayfadan i sıradaki kişinin hikâyedeki hâli: { hide } ya da { x, z, a }; hikâyeyle işi yoksa null. */
export function castAt(n, i) {
  if (run.rival?.tag === "vites" && i === manOf("v").i) return { hide: true };
  if (run.guard && i === manOf("t").i) return run.guard;
  return null;
}
export const rivalOf = () => run.rival;
/** Bilek güreşi sürüyorsa kolların durumu: 0 yenildin, 1 yendin. */
export const armOf = () => run.arm;
/** Gece defteri alırken ne kadar fark edildin (0–1); o adımda değilsek -1. */
export const watchOf = (n) => (run.amb && !run.amb.caught ? run.sus : taleOf(n).s === "defter" && run.guard && dist(n, SPOT.defter) < 24 ? run.sus : -1);
export const guardLooks = () => !!(run.amb || run.guard)?.look;
/** Yarışta aradaki fark (m): artıysa rakip önde. */
export const raceGap = () => (run.rival ? run.rival.m - run.rival.me : 0);
/** Defter kasaların üstünde duruyor mu? */
export const bookThere = (n) => taleOf(n).c < 4 || ["gece", "pazar", "defter"].includes(taleOf(n).s);
/** 5. ve 9. bölüm gece geçer; düğün sofrası da akşam kurulur. */
export const taleNight = (n) => {
  const q = taleOf(n);
  return q.s !== "son" && (q.c === 4 || q.c === 8 || (q.c === 9 && (q.s !== "davet" || !!q.f.aksam)));
};
/** Kübra yanında mı (aracında ya da birkaç adım ötede)? */
const withK = (n) => !!n.kp && (n.kp.on || dist(n.kp, n) < 26);

/** Şu anki hedef: { name, x, z, far } ya da null. */
export function taleAim(n) {
  const q = taleOf(n),
    at = (name, p) => ({ name, x: p.x, z: p.z }),
    K = W.kubraFor(n);
  if (q.s === "dukkan") return at("Murat’a uğra", SPOT.kurye);
  if (q.s === "paket") return at("Paketi Kübra’ya ver", K || W.kubra);
  if (q.s === "anlat") return n.kp?.on ? at("Dur, Kübra’ya anlat", n) : at("Kübra’ya anlat", K || W.kubra);
  const fetch = () => (n.ride ? at("Kübra’yı al", K || W.kubra) : n.park ? at("Motoruna bin", n.park) : at("Motorlarım’dan motor çağır", n)),
    talk = (who, name, group) => (manHere(n, who) || !(n.calm?.[manOf(who).id] > 0) ? at(name + " konuş", manAt(n, who)) : at(group + " dönmesini bekle", manAt(n, who)));
  if (q.s === "bin" || q.s === "al") return fetch();
  if (q.s === "atlat") {
    const [x, z] = LOOPS[run.loop % LOOPS.length];
    return { ...at(run.tail ? "Kasklıyı atlat" : "Ana yoldan git", { x, z }), far: run.tail ? run.tail.gap : undefined };
  }
  if (q.s === "sahil") return at("Kübra’yı sahile götür", SPOT.sahil);
  if (q.s === "duvar") return at("Kedili Sokak’taki duvar", SPOT.duvar);
  if (q.s === "pamuk") return at(manHere(n, "p") ? "Pamuk’la konuş" : "Pamuk’un dönmesini bekle", pamuk());
  if (q.s === "ara") return run.cat && dist(run.cat, n) < 30 ? at("Boncuk’a yavaşça yaklaş", run.cat) : at("İskelede Boncuk’u ara", { x: HIDES[1][0], z: HIDES[1][1] });
  if (q.s === "getir") return at("Boncuk’u Pamuk’a götür", pamuk());
  if (["demir", "sanayi"].includes(q.s) && !withK(n)) return fetch();
  if (q.s === "demir") return talk("d", "Örs’le", "Demirciler’in");
  if (q.s === "ors") return talk("d", "Örs’le", "Örs’ün");
  if (q.s === "dov") return at("Demirciler’i yere ser", manAt(n, "d"));
  if (q.s === "bilek") return at("Örs’ün bileğini bük", SPOT.masa);
  if (q.s === "sanayi" && q.f.hazir && manHere(n, "v")) return at("Vites’le yeniden yarış", manAt(n, "v"));
  if (q.s === "sanayi" || q.s === "kazandin") return talk("v", "Vites’le", "Vites’in");
  if (q.s === "yaris") return at("Vites’i geç", manAt(n, "v"));
  if (q.s === "gece") return at("Kübra karanlıkta bekliyor", n.kp?.wait ? n.kp : SPOT.kose);
  if (q.s === "pazar") return talk("t", "Veresiye’yle", "Veresiye’nin");
  if (q.s === "defter") return at("Defteri al", SPOT.defter);
  if (q.s === "kac") return !n.ride && n.park && dist(n.park, n) < 60 ? at("Polisten kaç, motoruna bin", n.park) : at("Polisten kaç", SPOT.sahil);
  if (q.s === "kiyi") return at("Defteri sahilde açın", SPOT.sahil);
  if (q.s === "ilac") return at("Hastaneden ilacı al", SPOT.hastane);
  if (q.s === "tasev") return at("İlacı Taş Ev’e götür", W.room(n.x, n.z) === 6 ? SPOT.serkan : SPOT.tasev);
  if (q.s === "soyle") return at("Kübra’ya dön", K || W.kubra);
  if (["dolap", "nuri", "bul"].includes(q.s) && !withK(n)) return fetch();
  if (q.s === "dolap") return n.kp?.on && !n.ride ? { ...at("Kübra’yla dönme dolaptasın", SPOT.dolap), loose: true } : at("Kübra’yla lunaparka git", SPOT.dolap);
  if (q.s === "nuri") return at(q.f.gezi ? "Nuri’yi yeniden al" : "Kör Nuri’yle konuş", SPOT.nuri);
  if (q.s === "gezdir") {
    const [x, z] = TOUR[run.loop % TOUR.length];
    return { ...at(run.tail ? "Kasklıyı atlat" : "Nuri’yi gezdir", { x, z }), far: run.tail ? run.tail.gap : undefined };
  }
  if (q.s === "cami") return at("Caminin önüne çek", SPOT.cami);
  if (q.s === "bul") return q.f.isaret ? at("Ada Motor’un önündeki arabaya bak", SPOT.araba) : { ...at(q.f.ipucu ? "Yarış arabasını kim satıyor?" : "07 numarayı ara", n), loose: true };
  if (q.s === "baris") return at("Barış’la konuş", W.room(n.x, n.z) === 3 ? SPOT.baris : SPOT.motorcu);
  if (q.s === "disari") return at("Kübra kapıda bekliyor", n.kp || SPOT.motorcu);
  if (q.s === "bulus") return n.kp?.on ? at("Dur, Kübra’yla konuş", n) : at(q.f.yine ? "Kübra’nın yanına dön" : "Kübra parkta bekliyor", K || W.kubra);
  if (q.s === "cizgi") return at(q.y.teklif > 1 ? "Yarış çizgisine git" : "Dış Cadde’ye git, Kübra orada", SPOT.cizgi);
  if (q.s === "pusu") return run.amb?.st === "cut" ? at("Barış’a sessizce yaklaş", run.baris) : at("Köşede saklan, bekle", HIDE);
  if (q.s === "kovala") return run.flee ? { ...at(run.flee.stop ? "Barış’ın yolu kesildi, yetiş" : "Barış’ın peşini bırakma", run.flee), far: max(0, dist(n, run.flee)) } : at("Barış’ın peşini bırakma", SPOT.cizgi);
  if (q.s === "tuzak" || q.s === "yalniz") return at("Barış’la konuş", run.baris || SPOT.cizgi);
  if (q.s === "teke") return at("Kübra’yla yarış", SPOT.cizgi);
  if (q.s === "davet") return at(q.f.yine ? "Halaya dön" : "Düğün salonuna git", run.serkan || SPOT.salon);
  if (q.s === "halay") return at("Halayda sıra sende", SPOT.halay);
  if (q.s === "kapida") return at("Kübra salonun kapısında", n.kp?.wait ? n.kp : GATE.kubra);
  if (q.s === "sur") return !n.ride || !n.kp?.on ? (!n.ride && n.park ? at(n.b === RED ? "Kızıl motora bin" : "Motoruna bin", n.park) : fetch()) : at("Kübra’yla sahile sür", SPOT.sahil);
  if (q.s === "soz") return at("Serkan’a uğra, Ada Motor’da", W.room(n.x, n.z) === 3 ? SPOT.baris : SPOT.motorcu);
  if (q.s === "kopru") return !n.kp?.on && dist(n, LOOKOUT) < 30 && withK(n) ? at("Kübra’yla konuş", n.kp) : !n.ride || !n.kp?.on ? fetch() : at("Kübra’yı köprüden Seyir Tepesi’ne götür", LOOKOUT);
  if (q.s === "abi") return at("Serkan geldi", run.serkan || LOOKOUT);
  if (q.s === "tezgah") return at("Serkan’a uğra, Ada Motor’da", W.room(n.x, n.z) === 3 ? SPOT.baris : SPOT.motorcu);
  if (q.s === "orgu") return talk("d", "Örs’le", "Demirciler’in");
  if (q.s === "ozur") return at("Kübra sahilde", n.kp?.wait ? n.kp : SPOT.sahil);
  return null;
}

/** Şu an yapılabilecek hikâye işi: { label, scene } ya da { label, act }; yoksa null. */
export function taleAct(n) {
  const q = taleOf(n);
  if (n.f?.down || n.law?.jail || n.mob?.some((a) => a.st === "fight" || a.st === "cop") || abs(n.v) > 4.2 || (n.ride && abs(n.v) > 2)) return null;
  const near = (p, r) => p && dist(n, p) < r;
  if (q.s === "dukkan") return W.room(n.x, n.z) === 0 ? { label: "Murat’la konuş", scene: "dukkan" } : null;
  if (q.s === "tasev") return W.room(n.x, n.z) === 6 ? { label: "Serkan’a ilacı ver", scene: "serkan" } : null;
  if (q.s === "baris") return W.room(n.x, n.z) === 3 ? { label: "Barış’la konuş", scene: "baris" } : null;
  if (q.s === "tezgah") return W.room(n.x, n.z) === 3 ? { label: "Serkan’la konuş", scene: "tezgah" } : null;
  if (q.s === "soz") return W.room(n.x, n.z) === 3 ? { label: "Serkan’la konuş", scene: "soz" } : null;
  if (W.room(n.x, n.z) >= 0) return null;
  if (q.s === "kopru") return near(LOOKOUT, 15) && n.kp && !n.kp.on && near(n.kp, 5) ? { label: "Kübra’yla konuş", scene: "tepe" } : null;
  if (q.s === "abi") return near(run.serkan, 6) ? { label: "Serkan’la konuş", scene: "abi" } : null;
  if (q.s === "ilac") return near(SPOT.hastane, 4.4) ? { label: "İlacı al", act: "ilac" } : null;
  if (q.s === "soyle") return near(W.kubraFor(n), 3.6) || n.kp?.on ? { label: "Kübra’yla konuş", scene: "soyle" } : null;
  if (q.s === "dolap") return near(SPOT.dolap, 5) && withK(n) ? { label: "Kübra’yla dolaba bin", act: "dolap" } : null;
  if (q.s === "nuri") return !near(SPOT.nuri, 5.2) || !withK(n) ? null : q.f.gezi ? { label: "Nuri’yi arabaya al", act: "araba" } : { label: "Nuri’yle konuş", scene: "nuri" };
  if (q.s === "bul") return near(SPOT.araba, 4.6) && withK(n) ? { label: "Kapıdaki numaraya bak", scene: "kapi" } : null;
  if (q.s === "disari") return n.kp && !n.kp.on && near(n.kp, 4) ? { label: "Kübra’yla konuş", scene: q.f.teklif === 2 ? "kirik" : "karar" } : null;
  if (q.s === "paket") return near(W.kubraFor(n), 3.6) || n.kp?.on ? { label: "Paketi ver", scene: "paket" } : null;
  if (q.s === "anlat") return near(W.kubraFor(n), 3.6) || n.kp?.on ? { label: "Kübra’ya anlat", scene: "donus" } : null;
  if (q.s === "duvar") return near(SPOT.duvar, 4.4) ? { label: "Duvara bak", scene: "duvar" } : null;
  if (q.s === "pamuk") return near(pamuk(), 4) && manHere(n, "p") ? { label: "Pamuk’la konuş", scene: "pamuk" } : null;
  if (q.s === "getir") return near(pamuk(), 4) && manHere(n, "p") ? { label: "Boncuk’u ver", scene: "boncuk" } : null;
  if (q.s === "ara") return !n.ride && near(run.cat, 1.75) && run.cat.st === "sit" ? { label: "Kucağına al", act: "kedi" } : null;
  const man = (who, r = 4) => near(manAt(n, who), r) && manHere(n, who);
  if (q.s === "demir") return man("d") && withK(n) ? { label: "Örs’le konuş", scene: q.f.yine ? "yine" : "demir" } : null;
  if (q.s === "ors") return man("d") ? { label: "Örs’le konuş", scene: "ors" } : null;
  if (q.s === "sanayi") return !man("v") || !withK(n) ? null : q.f.hazir ? { label: "Yeniden yarış", act: "yaris" } : { label: "Vites’le konuş", scene: "vites" };
  if (q.s === "kazandin") return man("v") ? { label: "Vites’le konuş", scene: "kazandin" } : null;
  if (q.s === "gece") return n.kp?.wait && near(n.kp, 3.4) ? { label: "Kübra’yla konuş", scene: "plan" } : null;
  if (q.s === "pazar") return man("t") ? { label: "Veresiye’yle konuş", scene: "pazar" } : null;
  if (q.s === "defter") return !n.ride && !run.cut && near(SPOT.defter, 2.35) ? { label: "Defteri al", act: "defter" } : null;
  if (q.s === "kiyi") return near(SPOT.sahil, 13) && n.kp && !n.kp.on && near(n.kp, 5) ? { label: "Defteri aç", scene: "okuma" } : null;
  if (q.s === "bulus") return !W.dark() || n.job || !(near(W.kubraFor(n), 3.6) || n.kp?.on) ? null : q.f.yine ? { label: "Dış Cadde’ye dönün", act: "don" } : { label: "Kübra’yla konuş", scene: "kizil" };
  if (q.s === "cizgi" && q.y.teklif > 1) return run.baris && near(run.baris, 5) ? (q.f.hazir ? { label: "Yarışa başla", act: "yaris" } : { label: "Barış’la konuş", scene: "rakip" }) : null;
  if (q.s === "pusu") return !n.ride && !run.cut && run.amb?.st === "cut" && near(run.baris, run.amb.caught ? 5 : 2.9) ? { label: "Suçüstü yakala", act: "yakala" } : null;
  if (q.s === "tuzak" || q.s === "yalniz") return near(run.baris, 6) ? { label: "Barış’la konuş", scene: q.s } : null;
  if (q.s === "davet") return !run.hall || !near(run.serkan, 5) ? null : q.f.yine ? { label: "Halaya gir", act: "halay" } : { label: q.y.teklif > 1 ? "Selam ver" : "Sofraya otur", scene: q.y.teklif > 1 ? "soguk" : "sofra" };
  if (q.s === "kapida") return n.kp?.wait && near(n.kp, 4.5) ? { label: "Kübra’yla konuş", scene: "anahtar" } : null;
  if (q.s === "sur") return near(SPOT.sahil, 13) && n.kp && !n.kp.on && near(n.kp, 5) ? { label: "Kübra’yla konuş", scene: "veda" } : null;
  if (q.s === "orgu") return man("d") ? { label: "Örs’le konuş", scene: "orgu" } : null;
  if (q.s === "ozur") return n.kp?.wait && near(n.kp, 4.5) ? { label: "Kübra’yla konuş", scene: "ozur" } : null;
  return null;
}
/** Sahne olmayan işler. */
export function taleDo(n, act) {
  if (act === "kedi") takeCat(n);
  else if (act === "defter") takeBook(n);
  else if (act === "yaris") toRace(n);
  else if (act === "ilac") {
    if (taleOf(n).s !== "ilac") return;
    emit("not", { text: "İlaç poşetini aldın", t: 2400 });
    go(n, "tasev");
  } else if (act === "dolap") emit("dolap");
  else if (act === "araba") toTour(n);
  else if (act === "yakala") {
    if (!run.amb || taleOf(n).s !== "pusu") return;
    run.amb.caught = true;
    emit("sahne", { id: "sucustu" });
  } else if (act === "don") emit("kes", { text: "Dış Cadde, gece yarısı", fn: () => (taleOf(n).f.gordu ? toChase(n) : toAmbush(n)) });
  else if (act === "halay") emit("kes", { fn: () => toDance(n) });
}

/** Sahnede kullanılan işaretler (script.js'teki "if" ve seçenek koşulu). extra, picked: bu sahnede kazanılan güven ve seçilenler. */
export function marksOf(n, extra = 0, picked = {}) {
  const q = taleOf(n),
    f = { ...q.f, ...picked },
    t = q.t + extra;
  return { dovdu: !!f.dovdu, dagildi: !manHere(n, "p"), guven: t >= 4, ortak: t >= 7, agzi: !!f.agzi, durust: !!f.durust, yalniz: !!f.yalniz, uyardi: !!f.uyardi, gonul: !!q.y.gonul, bilek: !!f.bilek, satin: !!f.satin, yakalandi: !!f.yakalandi, yuz: n.cash >= 100, ucyuz: n.cash >= 300, ikiyuzelli: n.cash >= 250 };
}

const out = []; // game.js'in her karede okuduğu olaylar
/**
 * Biriken olaylar: { k: "msg"|"bölüm"|"bitti"|"söz"|"not"|"miyav"|"hedef"|"sahne"|"insin"|"kazandı", ... },
 * "dolap": dönme dolaba binilsin; "kes": ekran kararır (text), karanlıkta fn çalışır, sonra varsa sahne başlar; "kol": bilek güreşi (halay: true ise halay);
 * "yarış": yarış başlasın; "ses": hikâyenin sesi (davul, zurna, siren, marş).
 */
export const taleEvents = () => out.splice(0);
const emit = (k, o = {}) => out.length < 40 && out.push({ k, ...o });

/** keep: sofrada ve kapıda duranlar yerinde kalsın */
function go(n, s, keep = false) {
  const q = taleOf(n);
  q.s = s;
  if (!keep) clearStage(n);
  run.still = run.nag = run.t = run.over = run.sus = 0;
  run.arm = run.guard = null;
  run.part = 0;
  if (s !== "atlat" && s !== "gezdir") ((run.tail = null), (run.trail = []), (run.len = 0), (run.chase = 0));
  if (s !== "ara") run.cat = null;
  setThings(n);
  emit("hedef");
}
function endChapter(n) {
  const q = taleOf(n),
    c = q.c,
    had = (q.p >> c) & 1,
    pay = had ? 0 : PAY[c] || 0;
  q.p |= 1 << c;
  n.cash += pay;
  run.ding = 400;
  if (n.kp) delete n.kp.wait;
  // yeniden deneme işaretleri bölümle birlikte biter; sonraki bölümün sahnesini atlatmasın
  for (const k of ["son", "yine", "hazir", "gezi", "gordu", "aksam", "fark"]) delete q.f[k];
  q.c++;
  if (q.c === 10 && q.y.teklif !== 2) q.c++; // gönül alma bölümü yalnızca arabayı alana
  q.k[q.c] = q.t;
  emit("bitti", { c, pay, next: q.c });
  go(n, startOf(n, q.c));
}
/** Hikâyenin sokağa çağırdığı kişileri ve kızıl motoru yerine yollar. */
function clearStage(n) {
  // perde kapalıyken gidilir: yürüyerek değil, hemen
  for (const i of run.guests || []) dismiss(n, i);
  if (run.guests && n.kp) delete n.kp.dance;
  run.guests = null;
  run.baris = run.redAt = run.seven = run.serkan = run.amb = run.flee = run.red = null;
  if (run.hall) run.nuri = null;
  if (n.racing) delete n.racing;
  run.hall = run.here = run.cut = false;
}
/** Kedilileri dövünce Pamuk konuşur ama Kübra bundan hoşlanmaz. */
function beaten(n) {
  const q = taleOf(n);
  q.t -= 1;
  delete q.f.kedi;
  go(n, "anlat");
}

/** Bir sahne bitti: güven işlenir, sonraki adıma geçilir. */
export function sceneDone(n, id, trust = 0, picked = {}) {
  const q = taleOf(n);
  q.t += trust;
  Object.assign(q.f, picked);
  if (id === "dukkan") (delete n.kp, go(n, "paket"));
  else if (id === "paket") go(n, "bin");
  else if (id === "sahil") endChapter(n);
  else if (id === "duvar") q.f.dovdu ? beaten(n) : go(n, "pamuk");
  else if (id === "pamuk") go(n, "ara");
  else if (id === "boncuk") {
    q.f.kedi = 1;
    (n.rep ??= [])[KEDILI] = max(2, n.rep[KEDILI] || 0);
    go(n, "anlat");
  } else if (id === "donus") endChapter(n);
  else if (id === "demir" || id === "yine") {
    q.f.yine = 1;
    q.f.bilek ? startArm(n) : startBrawl(n);
  } else if (id === "ors") {
    sendBack(n, manOf("d").i);
    n.hp = 100;
    endChapter(n);
  } else if (id === "vites") toRace(n);
  else if (id === "kazandin") endChapter(n);
  else if (id === "plan") {
    if (q.f.satin) return go(n, "pazar");
    emit("not", { text: q.f.oyala ? "Kübra laf atınca ilerle, koşma" : "Göz kırmızı yanınca kıpırdama, sönünce ilerle", t: 4200 });
    if (q.f.oyala && n.kp) n.kp.to = { ...W.crews[TEKEL], x: W.crews[TEKEL].x - 2.9, z: W.crews[TEKEL].z + 2.3, a: 0.9 };
    go(n, "defter");
  } else if (id === "pazar") {
    if (q.f.odedi) ((n.cash = max(0, n.cash - 250)), emit("not", { text: "−250 ₺" }));
    go(n, "defter");
  } else if (id === "okuma") endChapter(n);
  else if (id === "serkan") go(n, "soyle");
  else if (id === "soyle") go(n, "dolap");
  else if (id === "dolap") {
    q.f.bindi = 1; // gerisi inince
    q.y.gonul = +q.f.gonul || 0;
  } else if (id === "nuri") toTour(n);
  else if (id === "foya") {
    q.f.son = 1;
    emit("kes", { text: "Nuri sokağına, araba Murat’a", fn: () => (backHome(n), endChapter(n)) });
  } else if (id === "kapi") {
    go(n, "baris");
    n.kp = { ...AT_DOOR, wait: true };
  } else if (id === "baris") go(n, "disari");
  else if (id === "karar") ((q.y.teklif = 1), endChapter(n));
  else if (id === "kirik") sold(n);
  else if (id === "kizil") emit("kes", { text: "Dış Cadde, gece yarısı", fn: () => toAmbush(n) });
  else if (id === "sucustu") {
    q.f.gordu = 1;
    emit("kes", { fn: () => toChase(n) });
  } else if (id === "rakip") toRace(n);
  else if (id === "tuzak" || id === "yalniz") {
    q.f.son = 1;
    emit("ses", { e: { k: "siren" } });
    emit("kes", { text: "Barış polise teslim edildi", wait: 500, fn: () => (delete n.kp, endChapter(n)) });
  } else if (id === "sofra") emit("kes", { fn: () => toDance(n) });
  else if (id === "soguk") {
    q.f.son = 1;
    emit("kes", { text: "Ertesi gün", fn: () => (delete n.kp, Object.assign(n, { x: 79.6, z: 114.8, a: PI, v: 0 }), endChapter(n)) });
  } else if (id === "anahtar") {
    giveRed(n, GATE.red);
    n.kp = { x: n.kp?.x ?? GATE.kubra.x, z: n.kp?.z ?? GATE.kubra.z, a: n.kp?.a ?? 0, walk: true };
    go(n, "sur", true); // sofradakiler arkanda kalır
    emit("not", { text: "Kızıl 07 artık senin", t: 3200 });
  } else if (id === "veda") theEnd(n);
  else if (id === "soz") go(n, "kopru");
  else if (id === "tepe") emit("kes", { wait: 200, id: "abi", fn: () => toHill(n) });
  else if (id === "abi") theEnd(n);
  else if (id === "tezgah") {
    dropGift(n);
    q.y.hediye = 0;
    go(n, "orgu");
  } else if (id === "orgu") go(n, "ozur");
  else if (id === "ozur") {
    giveRed(n, SEA.red);
    q.y.teklif = 3;
    theEnd(n);
  }
}

// --- 3. bölüm: Demirciler ---
function startBrawl(n) {
  const q = taleOf(n);
  go(n, "dov");
  brawl(n, DEMIRCI, manOf("d").j, 1 - 0.16 * min(3, +q.f.yenik || 0));
}
function stepBrawl(n) {
  const q = taleOf(n),
    ors = n.mob?.find((a) => a.boss),
    on = n.mob?.some((a) => a.k === "c" && (a.st === "fight" || a.down));
  run.t++;
  if (n.knife && !q.f.bicak) ((q.f.bicak = 1), q.t--, word("k", 110));
  if (run.t === 330 && !(n.calm?.[DEMIRCI] > 0)) word("k", 108);
  if (n.kp?.wins && !run.wins) ((run.wins = 1), word("k", 109));
  if (n.calm?.[DEMIRCI] > 0) {
    // hepsi dağıldı: Örs doğrulunca konuşulur
    if (!ors) return void (brawlEnd(n), callOut(n, manOf("d").i));
    if (ors.st === "actor" && !ors.down && !n.f?.down && ++run.over > 45) (brawlEnd(n), go(n, "ors"), emit("sahne", { id: "ors" }));
    return;
  }
  // düştün ya da uzaklaştın: baştan, ama bu sefer biraz daha kolay
  if (on && !n.f?.down && dist(n, W.crews[DEMIRCI]) < 38) return void (run.over = 0);
  if (n.f?.down ? n.f.down < 20 : ++run.over > 60) {
    brawlEnd(n);
    q.f.yenik = min(3, (+q.f.yenik || 0) + 1);
    n.life = max(70, n.life || 0);
    if (n.f) n.f.down = min(n.f.down, 1);
    word("k", 111);
    go(n, "demir");
  }
}
/** Bilek güreşi: örsün iki yanında karşı karşıya dururlar. */
function startArm(n) {
  const { x, z } = SPOT.masa;
  go(n, "bilek");
  Object.assign(n, { x: x - 0.54, z, a: PI / 2, v: 0 });
  callOut(n, manOf("d").i, { x: x + 0.54, z, a: -PI / 2, pose: "kol" });
  if (n.kp && !n.kp.on) Object.assign(n.kp, { x: x - 0.5, z: z - 2.1, a: PI, moving: false });
  run.arm = { p: 0.5, push: 0, t: 0, end: 0 };
  emit("kol");
}
/** Her dokunuş bileği biraz iter. */
export function armTap() {
  if (run.arm?.halay) return danceTap(run.arm);
  if (run.arm && !run.arm.end) run.arm.push = min(0.62, run.arm.push + 0.122);
}
function stepArm(n) {
  const A = run.arm,
    q = taleOf(n),
    ors = callOut(n, manOf("d").i, { pose: "kol" });
  if (!A) return go(n, "demir");
  A.t++;
  ors.tilt = A.p;
  if (A.end) {
    if (--A.end) return;
    if (A.p > 0.5) return (go(n, "ors"), emit("sahne", { id: "ors" }));
    q.f.guc = min(4, (+q.f.guc || 0) + 1);
    word("d", 108);
    sendBack(n, manOf("d").i);
    return go(n, "demir");
  }
  const s = A.t / 60,
    ease = 1 - 0.13 * (+q.f.guc || 0) - max(0, s - 25) * 0.03,
    // Örs dalga dalga yüklenir; ilk saniyede bekler
    pull = s < 0.8 ? 0 : (0.125 + 0.075 * sin(s * 1.9) + (A.p > 0.72 ? 0.04 : 0)) * max(0.25, ease);
  A.p += (A.push - pull) / 60;
  A.push *= 0.945;
  if (A.p > 0.66 && !A.said) ((A.said = 1), word("d", 107));
  if (A.p >= 1 || A.p <= 0) ((A.p = A.p > 0.5 ? 1 : 0), (A.end = 55), emit("kolbitti", { won: A.p === 1 }));
}

// --- 4. bölüm: Sanayi ---
export const TALE_RACE = 3; // RACES'teki sırası
function toRace(n) {
  const kubra = taleOf(n).c === 8; // 9. bölüm: Kübra'ya karşı
  go(n, kubra ? "teke" : "yaris");
  emit("yarış", { race: kubra ? OUTER : TALE_RACE });
}
/** Yarış başlayamadı (elinde paket var, polis peşinde): Vites'in yanında yeniden denenir. */
export function raceOff(n) {
  taleOf(n).f.hazir = 1;
  go(n, taleOf(n).c === 8 ? "cizgi" : "sanayi");
}
/** Yarış alanına geçilince: rakip çizgide, Kübra kaldırımda. */
export function raceReady(n) {
  if (taleOf(n).c === 8) {
    run.rival = newRival(OUTER, RED_RIDER);
    return void delete n.kp;
  }
  run.rival = newRival(TALE_RACE, { tag: "vites", name: "Vites", b: 5, style: 2, coat: 1, helmet: true, color: "#f0b429" });
  n.kp = { ...START_WALK, wait: true };
}
/** @returns rakip önce bitirdiyse true */
export function stepRace07(n, cars) {
  const f = run.rival,
    lead = f.m > f.me;
  const vites = f.tag === "vites",
    done = stepRival(f, n, [...cars.map(([x, z]) => [x, z, 2]), [n.x, n.z, 1.1]], vites ? 0.85 - 0.07 * min(4, +taleOf(n).f.kayip || 0) : 0.94);
  // öne geçen laf atar
  if (run.lead !== undefined && abs(f.m - f.me) > 5 && f.m > f.me !== run.lead) {
    run.lead = f.m > f.me;
    if (!(run.quip > run.tick - 700)) (vites ? (run.lead ? word("v", 110) : word("b", 114)) : word("k", run.lead ? 350 : 351), (run.quip = run.tick));
  }
  run.lead ??= lead;
  return done;
}
/** Yarış bitti: kazanınca bahis alınır, kaybedince verilir ve yeniden denenir. */
export function raceOver(n, won) {
  const q = taleOf(n),
    bet = +q.f.bahis || 0;
  run.lead = undefined;
  // Kübra'yla yarışta kimin geçtiği önemli değil: asıl iş çizgide oluyor
  if (q.c === 8) return emit("kes", { fn: () => ((run.rival = null), toTrap(n, "yalniz")), id: "yalniz" });
  if (won) {
    n.cash += bet;
    go(n, "kazandin");
  } else {
    n.cash = max(0, n.cash - bet);
    q.f.kayip = min(4, (+q.f.kayip || 0) + 1);
    q.f.hazir = 1;
    go(n, "sanayi");
  }
  emit("kes", {
    fn: () => {
      run.rival = null;
      atVites(n);
      won || (word("v", 119), word("k", 120));
    },
    id: won ? "kazandin" : "",
  });
}
/** Yarıştan sonra Vites'in yanında, motor geçidin ağzında. */
function atVites(n) {
  const v = manAt(n, "v"),
    car = isCar(n.b);
  n.ride = false;
  n.v = 0;
  n.hp = max(80, n.hp);
  n.park = { ...SANAYI_PARK, ...(car ? { car: true } : {}) };
  Object.assign(n, { x: v.x - 0.6, z: v.z + 1.9 });
  n.a = toward(n, v);
  n.kp = { x: v.x - 1.9, z: v.z + 1.6, a: 0.8, walk: true };
}

// --- 5. bölüm: Tekel Arkası ---
/** Kübra köşede bekler. */
const toCorner = (n) => (n.kp = { ...SPOT.kose, wait: true });
/** Veresiye bir ateşe, bir kasalara bakar. Baktığında görürse ya da koşarsan duyarsa şüphelenir. */
function stepGuard(n) {
  const q = taleOf(n),
    crew = W.crews[TEKEL],
    home = W.crewPeople(crew)[manOf("t").j],
    K = n.kp;
  if (n.calm?.[TEKEL] > 0 || W.crewBusy.has(manOf("t").i)) return void ((run.guard = null), (run.sus = 0));
  if (run.cut) return;
  const fark = min(3, +q.f.fark || 0),
    fooled = !!q.f.odedi || (q.f.oyala && K?.to && dist(K, K.to) < 0.8),
    g = (run.guard ||= { x: home.x, z: home.z, a: toward(home, crew), k: 95 }),
    T = 360,
    p = ++g.k % T,
    look = !fooled && p > 190 + fark * 25,
    a = q.f.odedi ? toward(g, crew) : fooled ? toward(g, K) : look ? toward(g, SPOT.defter) : toward(g, crew);
  g.a = wrap(g.a + max(-0.075, min(0.075, wrap(a - g.a))));
  // göz, başını kasalardan tamamen çevirene kadar kırmızı kalır; kırmızı değilken görmez
  g.look = look || (!fooled && abs(wrap(toward(g, SPOT.defter) - g.a)) < 0.95);
  if (q.f.oyala && fooled && !run.called) ((run.called = 1), word("k", 131));
  if (q.f.odedi) return void (run.sus = 0);
  const d = dist(n, g),
    v = abs(n.v),
    sees = g.look && d < 10.5 && abs(wrap(toward(g, n) - g.a)) < 0.85 && !walled(g, n);
  let up = -0.32;
  if (sees) up = max(0.35, 1.65 - d * 0.1) * (v > 4.4 ? 1.7 : v > 0.4 || d < 2.8 ? 1 : 0); // karanlıkta kıpırdamayanı seçemez
  if (n.ride && d < 17 && v > 0.5) up = max(up, 1.3); // motor sesi
  else if (v > 4.4 && d < 9.5) up = max(up, 0.85);
  if (dist(n, crew) < 2.9) up = max(up, 1.4);
  run.sus = max(0, min(1, run.sus + (up * (1 - 0.15 * fark)) / 60));
  if (run.sus > 0.45 && up > 0 && !(run.heard > run.tick - 500)) ((run.heard = run.tick), word("t", 105));
  if (run.sus < 1) return;
  q.f.fark = fark + 1;
  run.sus = 0;
  run.guard = null;
  run.cut = true;
  word("t", 104);
  word("k", 148);
  emit("kes", {
    wait: 900,
    fn: () => {
      run.cut = false;
      if (n.ride) ((n.ride = false), (n.park = { x: -52.4, z: -20, a: 0, ...(isCar(n.b) ? { car: true } : {}) }));
      Object.assign(n, { x: SPOT.kose.x + 0.2, z: SPOT.kose.z + 1.9, a: -PI / 2, v: 0 });
      const to = n.kp?.to;
      toCorner(n);
      if (to) n.kp.to = to;
      run.sus = 0;
      emit("not", { text: "Fark ettiler! Göz kırmızıyken kıpırdama" });
    },
  });
}
const walled = (a, b) => {
  const k = Math.ceil(dist(a, b) / 0.7);
  for (let i = 1; i < k; i++) if (W.blocked(a.x + ((b.x - a.x) * i) / k, a.z + ((b.z - a.z) * i) / k, 0.05)) return true;
  return false;
};
function takeBook(n) {
  const q = taleOf(n);
  if (q.s !== "defter" || run.cut || dist(n, SPOT.defter) > 2.4) return;
  word("b", 125);
  if (!q.f.odedi && !(n.calm?.[TEKEL] > 0)) word("t", 106);
  word("k", 132);
  word("t", 107);
  go(n, "kac");
  raid(n, TEKEL, 480);
  if (n.kp) (delete n.kp.wait, delete n.kp.to);
}
function stepEscape(n) {
  const q = taleOf(n);
  run.t++;
  if (n.law?.jail || n.dead) return void (run.jailed = 1); // vurulduysa da bölüm yakalanmış gibi sürer
  if (run.jailed) {
    run.jailed = 0;
    q.f.yakalandi = 1;
    delete n.kp;
    return go(n, "kiyi");
  }
  if (!n.ride && n.park && !run.hop && run.t > 200 && dist(n, n.park) < 16) ((run.hop = 1), word("k", 133));
  if (run.t < 500 || n.law?.h || n.law?.eta) return;
  if (n.kp) word("k", 134);
  go(n, "kiyi");
}

// --- 6. bölüm: dönme dolap ---
/** Dolaba binildi: Kübra kabinde, karşında oturur. */
export function onWheel(n) {
  n.kp = { on: true, wait: true };
}
/** Dolaptan inildi. Konuşma yarıda kaldıysa yeniden binilebilir. */
export function offWheel(n) {
  const q = taleOf(n);
  n.kp = { x: n.x + 1.1, z: n.z + 0.5, a: -0.6 };
  if (q.s !== "dolap" || !q.f.bindi) return;
  word("k", 218);
  endChapter(n);
}

// --- 7. bölüm: Nuri'yi gezdirme ---
/** Kendi aracın bırakılır, Murat'ın mavi arabasına geçilir: Nuri önde, Kübra arkada. */
function toTour(n) {
  emit("kes", {
    fn: () => {
      const q = taleOf(n);
      q.f.oz = { b: n.b, hp: n.hp, park: n.park || null };
      delete n.park;
      Object.assign(n, { ...SPOT.mavi, b: LENT, hp: 100, ride: true });
      still(n);
      n.kp = { on: true, wait: true };
      run.guest = true;
      run.loop = run.len = 0;
      run.trail = [];
      go(n, "gezdir");
    },
  });
}
const still = (n) => Object.assign(n, { v: 0, lift: 0, lean: 0, pitch: 0, turn: 0, yaw: 0, throttle: 0, shift: 0, gear: 1, braking: false, holdBrake: false });
/** Ödünç araba geri verilir, kendi aracın bıraktığın yerdedir. Kayıt yarıda kalmışsa da çalışır. */
export function returnCar(n) {
  const oz = n?.tale?.f?.oz;
  if (!oz) return;
  delete n.tale.f.oz;
  run.guest = null;
  const ok = (v) => Number.isFinite(v),
    P = oz.park;
  n.b = ownable(oz.b) ? oz.b : 1;
  n.hp = ok(oz.hp) ? max(0, min(100, oz.hp)) : 100;
  n.ride = false;
  still(n);
  if (P && ok(P.x) && ok(P.z) && ok(P.a) && !W?.blocked(P.x, P.z, 0.3)) n.park = { x: P.x, z: P.z, a: P.a, ...(P.car ? { car: true } : {}) };
  else delete n.park;
}
/** Camideki konuşmadan sonra yine Nuri'nin sokağının başında. */
function backHome(n) {
  returnCar(n);
  run.nuri = null;
  delete n.kp;
  Object.assign(n, { x: SPOT.nuri.x - 1.7, z: SPOT.nuri.z + 0.5, a: PI / 2 });
}
/** Gözaltı gibi bir şey araya girdi: Nuri yerine döner, yeniden alınabilir. */
function tourOff(n) {
  returnCar(n);
  run.nuri = null;
  if (n.kp?.on) delete n.kp;
  taleOf(n).f.gezi = 1;
  go(n, "nuri");
}
/** Önümüzdeki kavşakta bize kırmızı mı yanıyor? */
function redAhead(n) {
  const fx = sin(n.a),
    fz = -cos(n.a),
    z = abs(fz) > abs(fx),
    way = Math.sign(z ? fz : fx),
    along = z ? n.z : n.x,
    side = z ? n.x : n.z;
  return abs(n.v) > 2.5 && LIGHTS.some((r) => abs(side - r) < 5.4) && LIGHTS.some((r) => (r - along) * way > 9 && (r - along) * way < 30) && W.light()[z ? "z" : "x"] === 2;
}
/** Önce kırmızı ışık, sonra arkadaki kasklı. */
function stepTour(n) {
  run.t++;
  track(n, TOUR);
  if (run.part === 0) {
    if (run.t < 150 || !redAhead(n)) return;
    for (const w of [["n", 207], ["b", 224], ["n", 208], ["k", 221]]) word(...w);
    run.part = 1;
    run.t = 0;
  } else if (run.part === 1) run.t > 840 && ((run.part = 2), (run.t = 0));
  else chaseBy(n, TOUR_TAIL);
}

// --- 8. bölüm: 07 ---
const AT_DOOR = { x: 6.6, z: -12.6, a: -1.2 }; // Kübra dükkânın önünde bekler
/** Birlikte ararsınız; uzarsa Kübra akıl verir, sonra yeri de gösterilir. */
function stepSearch(n) {
  const q = taleOf(n);
  if (!withK(n) || dist(n, SPOT.araba) < 9) return;
  run.t++;
  if (run.t === 100 && !q.f.ara) ((q.f.ara = 1), word("k", 226));
  if (!q.f.ipucu && run.t > 70 * 60) ((q.f.ipucu = 1), (run.t = 200), word("k", 227));
  else if (q.f.ipucu && !q.f.isaret && run.t > 45 * 60) ((q.f.isaret = 1), emit("hedef"));
}
function gift(n) {
  if (n.fleet[GIFT]) return;
  taleOf(n).y.hediye = 1;
  n.fleet[GIFT] = { color: W.gift, kit: false };
}
/** Anahtarı aldın: araba senin, Kübra gider. */
function sold(n) {
  const q = taleOf(n);
  q.f.son = 1;
  q.y.teklif = 2;
  run.leave = true;
  gift(n);
  (n.hps ??= {})[n.b] = n.hp;
  Object.assign(n, { b: GIFT, hp: 100, ride: false, park: { ...SPOT.araba, car: true } });
  still(n);
  setThings(n);
  emit("kes", {
    text: "Kübra gitti",
    fn: () => {
      run.leave = false;
      delete n.kp;
      endChapter(n);
      emit("not", { text: "Pişmansan telefondan 8. bölümü baştan oyna", t: 5200, wait: 5600 });
    },
  });
}
/** Bedava gelen arabayı geri verir. */
function dropGift(n) {
  if (!taleOf(n).y.hediye || !n.fleet[GIFT]) return false;
  delete n.fleet[GIFT];
  if (n.b === GIFT) {
    const b = Object.keys(n.fleet).map(Number)[0] ?? 1;
    Object.assign(n, { b, hp: n.hps?.[b] ?? 100, ride: false });
    delete n.park;
    still(n);
  }
  taleOf(n).y.hediye = 0;
  return true;
}
/** Bölüm baştan oynanınca Barış'ın arabası dükkânın önüne döner. */
function unsold(n) {
  if (dropGift(n)) emit("not", { text: "Barış’ın arabası dükkânın önüne döndü", t: 3200 });
  taleOf(n).y.teklif = 0;
}

// --- 9. bölüm: Dış Cadde ---
const RED_RIDER = { tag: "kizil", name: "Kübra", b: RED, style: 15, coat: 5, helmet: false, color: RED_HUE, kit: true };
const barisAt = (x, z, a, tool = false) => ({ id: "baris", x, z, a, v: 0, tool });
/** Küsse de bu sahnede Kübra var. */
const show = (n) => ((run.here = true), (n.kgone = false));
/** Araban altındaysa kendi motorlarından biri, yoksa ödünç CG: arabanın freni makasla kesilmez, arabayla da pusu kurulmaz. */
function needBike(n) {
  if (!isCar(n.b)) return;
  (n.hps ??= {})[n.b] = n.hp;
  const b = Object.keys(n.fleet).map(Number).find((i) => !isCar(i)) ?? 1;
  Object.assign(n, { b, hp: n.hps[b] ?? 100 });
}
/** Pusu başlar: motorun çizgide yem, Kübra'yla köşede saklanırsınız; Barış birazdan arabasının yanından gelir. */
function toAmbush(n) {
  go(n, "pusu");
  needBike(n);
  still(n);
  Object.assign(n, { ride: false, park: { ...BAIT }, x: HIDE.x, z: HIDE.z, a: toward(HIDE, BAIT) });
  n.kp = { x: 60.8, z: 120.9, a: 0.5, wait: true };
  run.redAt = { x: 59.4, z: 122, a: 0.5 };
  run.seven = GETAWAY;
  run.baris = barisAt(82.6, 113.9, -PI / 2, true);
  run.amb = { st: "come", t: 0, nag: 0, look: true };
  setThings(n);
}
/** Barış gelir, makasla çömelir; arada kafasını kaldırıp köşeye bakar. */
function stepAmbush(n) {
  const q = taleOf(n),
    A = run.amb,
    B = run.baris;
  if (run.cut) return;
  if (!A || n.law?.jail || n.f?.down || dist(n, BAIT) > 46) {
    q.f.yine = 1;
    if (n.kp && !n.kp.on) delete n.kp;
    emit("not", { text: "Barış geri döndü. Kübra’yla yeniden dene", t: 3200 });
    return go(n, "bulus");
  }
  A.t++;
  if (A.caught) return void (++A.wait > 120 && (A.caught = false));
  const easy = min(3, +q.f.fark || 0),
    turn = (a) => (B.a = wrap(B.a + max(-0.075, min(0.075, wrap(a - B.a)))));
  if (A.st === "come") {
    if (A.t === 30) word("k", 308);
    const to = B.x > CUT.x + 0.6 ? { x: CUT.x + 0.5, z: 113.9 } : CUT,
      d = dist(B, to),
      step = min(d, 1.5 / 60);
    if (d > 0.02) {
      B.x += ((to.x - B.x) / d) * step;
      B.z += ((to.z - B.z) / d) * step;
      B.v = 1.5;
      turn(toward(B, to));
    } else if (to === CUT) ((A.st = "cut"), (A.t = 0), (B.v = 0), word("k", 309));
  } else {
    const look = A.t % 330 > 215 + easy * 25,
      corner = { x: 62.4, z: 116.6 };
    turn(look ? toward(B, corner) : CUT.a);
    B.low = !look; // bakarken doğrulur
    A.look = look || abs(wrap(toward(B, corner) - B.a)) < 0.95;
    if (A.t - A.nag > 1200) ((A.nag = A.t), word("k", 312));
  }
  const d = dist(n, B),
    v = abs(n.v);
  let up = -0.32;
  if (A.look && d < 11 && abs(wrap(toward(B, n) - B.a)) < 0.9 && !walled(B, n)) up = max(0.35, 1.6 - d * 0.1) * (v > 4.4 ? 1.7 : v > 0.4 || d < 1.8 ? 1 : 0); // karanlıkta kıpırdamayanı seçemez
  if (n.ride) up = max(up, 2); // motor sesi
  else if (v > 4.4 && d < 9) up = max(up, 0.85);
  run.sus = max(0, min(1, run.sus + (up * (1 - 0.15 * easy)) / 60));
  if (run.sus < 1) return;
  q.f.fark = easy + 1;
  run.cut = true;
  word("z", 307);
  word("k", 313);
  emit("kes", {
    wait: 1500,
    fn: () => {
      toAmbush(n);
      emit("not", { text: "Göz kırmızıyken kıpırdama, koşma", t: 2600 });
    },
  });
}
/** Barış arabasıyla kaçar; Kübra kızıl motoru iki yıl sonra ilk kez çalıştırır. Kübra sana güvenmiyorsa ikisi çoktan yola çıkmıştır. */
function toChase(n) {
  const solo = !!taleOf(n).f.yalniz;
  go(n, "kovala");
  delete n.kp;
  still(n);
  n.hp = max(90, n.hp);
  n.racing = true; // polis karışmaz, araç az hasar alır
  run.flee = putRival(newRival(OUTER, { tag: "yedi", name: "Barış", b: GIFT, style: 5, coat: 1, helmet: false, color: W.gift, kit: true }), solo ? 46 : 13, solo ? 1.2 : 3.9);
  run.red = putRival(newRival(OUTER, { ...RED_RIDER, pal: true }), solo ? 32 : 7, solo ? -1.6 : 0.7);
  if (solo) {
    delete n.park;
    run.flee.v = run.red.v = 13;
    Object.assign(n, { ride: true, x: 66, z: 109.6, a: PI / 2 });
  } else {
    needBike(n);
    Object.assign(n, { ride: false, x: 64.9, z: 111.5, a: PI / 2, park: { x: 65, z: 110.2, a: PI / 2 } });
  }
}
const CATCH = 14; // bitiş çizgisinden bu kadar metre sonra tayfalar yolu keser
function stepChase(n) {
  const q = taleOf(n),
    solo = !!q.f.yalniz,
    F = run.flee,
    R = run.red;
  if (run.cut) return;
  if (!F || n.law?.jail || n.f?.down) {
    q.f.yine = 1;
    return go(n, solo ? "cizgi" : "bulus");
  }
  run.t++;
  if (!run.off) run.off = 0;
  if (!run.go) {
    if (run.t === 15) solo ? (word("b", 324), word("k", 325)) : word("k", 314);
    if (run.t === 130 && !solo) (word("k", 315), emit("ses", { e: { k: "mars", x: R.x, z: R.z } }));
    if (!(solo ? run.t > 40 : (n.ride && run.t > 260) || run.t > 900)) return;
    run.go = run.t;
    solo || word("k", 316);
    word("z", 309);
  }
  const cars = W.cars().map(([x, z]) => [x, z, 2]),
    me = [n.x, n.z, 1.1],
    end = finishOf(OUTER) + CATCH,
    near = dist(n, F);
  // kestirmeden gidip yetişen de peşinde sayılır
  if (near < 30) F.me = R.me = max(F.me, Math.round(F.m - near));
  if (F.me > end - 30) run.home = true; // turu tamamladı: artık yalnızca Barış beklenir
  const gap = run.home ? 0 : min(F.m - F.me, near < 60 ? near : 1e9),
    top = min(26, W.speed(n)) * (1 - 0.06 * min(3, +q.f.kacti || 0));
  let pace = 0.82 * top * max(0.45, min(1.22, 1 - (gap - 24) * 0.016));
  if (gap < 14) pace = max(pace, min(40, abs(n.v) + 3)); // dibine girince sıyrılır, kolay geçilmez
  F.stop = F.m > end - 1.5;
  stepRival(F, n, [...cars, me], 1, F.stop ? 0 : F.m > end - 26 ? min(pace, 0.6 * (end - F.m) + 1) : max(8, pace));
  // Kübra yanında sürer, Barış'ı geçmez
  stepRival(R, n, [...cars, me, [F.x, F.z, 2.2]], 1, max(0, min(36, abs(n.v) + (min(F.m - 9, R.me + 5) - R.m) * 0.8)));
  const said = (run.said ??= {}),
    once = (k, who, i) => said[k] || ((said[k] = 1), word(who, i));
  if (F.m > 170 && gap < 45) once("a", "z", 308);
  if (F.m > 330) solo ? once("b", "k", 326) : gap < 30 && once("b", "k", 317);
  if (F.m > end - 210) {
    once("c", "k", 319);
    run.guests || roadBlock(n);
  }
  if (run.nag > 0) run.nag--;
  if (gap > 60 && !run.nag && F.m < end - 60) (word("k", 318), (run.nag = 1000));
  if (F.stop && F.v < 0.6 && (near < 36 || run.home)) {
    run.cut = true;
    return emit("kes", { fn: () => toTrap(n, "tuzak"), id: "tuzak" });
  }
  run.off = n.ride ? 0 : run.off + 1;
  if (gap > 125 || run.off > 600) run.over++;
  else run.over = 0;
  if (run.over < 150) return;
  q.f.kacti = min(3, (+q.f.kacti || 0) + 1);
  run.cut = true;
  emit("kes", { text: "Barış’ı kaçırdın", fn: () => toChase(n) });
}
/** Hikâye için sokağa gelen tayfa: [kişi, x, z]. */
function invite(n, list, a) {
  run.guests = list.map(([who, x, z]) => callOut(n, manOf(who).i, { x, z, a: a ?? toward({ x, z }, n) }).i);
}
const roadBlock = (n) => invite(n, [["d", 56, 105.4], ["v", 56.4, 107.1], ["p", 56.3, 108.8], ["t", 56, 110.5]], -PI / 2);
/** Kaldırımda, düğün salonunun önünde yüzleşme. "tuzak": tayfalar da orada; "yalniz": Barış'ı Kübra tek başına yakalamış. */
function toTrap(n, s) {
  go(n, s);
  show(n);
  run.redAt = GATE.red;
  if (taleOf(n).y.teklif < 2) run.seven = GETAWAY;
  run.baris = barisAt(79, 114.2, PI, s === "yalniz");
  parkBy(n);
  setThings(n);
  placeTrap(n);
}
/** Aracını salonun önüne bırakır. */
function parkBy(n) {
  still(n);
  n.ride = false;
  n.park = isCar(n.b) ? { x: 75.2, z: 112.3, a: PI / 2, car: true } : { x: 74, z: 114.4, a: PI / 2 };
}
function placeTrap(n) {
  Object.assign(n, { x: 79, z: 115.9, a: 0, v: 0 });
  n.kp = { x: 80.75, z: 115.7, a: -0.9, wait: true };
  if (taleOf(n).s === "tuzak") invite(n, [["d", 77.4, 114.5], ["v", 77.2, 116], ["p", 76.2, 115.2]]);
}
/** Arabayı alan: çizgide Barış da Kübra da bekler. */
function lineUp(n) {
  show(n);
  run.baris = barisAt(64.9, 114.4, -0.4);
  run.redAt = { x: 69.4, z: 114.9, a: PI / 2 };
  n.kp = { x: 67.6, z: 115.2, a: -0.6, wait: true };
  setThings(n);
}

// --- 10. bölüm: Halay ---
const sit = (P, id) => ({ id, ...P, sit: true });
function toHall(n) {
  taleOf(n).f.aksam = 1;
  run.cut = false;
  run.hall = true;
  show(n);
  run.serkan = sit(SOFRA.serkan, "serkan");
  run.nuri = { ...SOFRA.nuri, sit: true };
  run.redAt = GATE.red;
  parkBy(n);
  Object.assign(n, { x: 80.2, z: 118.4 });
  n.a = toward(n, SOFRA.serkan);
  n.kp = { ...SOFRA.kubra, wait: true };
  keepHall(n);
  setThings(n);
}
/** Dükkâna girip çıkınca sokak boşalır; sofradakiler yerinde kalır. */
function keepHall(n) {
  if (!run.guests || SOFRA.crew.some(([who]) => !n.mob?.some((a) => a.k === "c" && a.i === manOf(who).i && a.st === "actor"))) invite(n, SOFRA.crew);
  run.cat ||= { x: 70.7, z: 127.9, a: 2, v: 0, st: "home", y: 0 };
}
const BEAT = 66, // davulun iki vuruşu arası (tik)
  WARM = 3, // ilk vuruşlar ısınma
  STEPS_IN = 15; // sayılan adım
function toDance(n) {
  go(n, "halay", true);
  if (!run.hall) toHall(n);
  Object.assign(n, { ride: false, x: SPOT.halay.x, z: SPOT.halay.z, a: 0, v: 0 });
  n.kp = { x: SPOT.halay.x - 0.8, z: SPOT.halay.z, a: 0, wait: true, dance: true };
  keepHall(n);
  run.arm = { halay: true, p: 0.5, t: 0, hit: 0, good: 0, row: 0, last: 0, since: 0, said: 0, end: 0 };
  emit("kol", { halay: true });
}
/** Davula ne kadar uzaktayız: [kaçıncı vuruş, uzaklık (0–0.5)] */
const beatOf = (A) => {
  const k = Math.round(A.t / BEAT);
  return [k, abs(A.t / BEAT - k)];
};
const HIT = 0.17;
function danceTap(A) {
  const [k, off] = beatOf(A);
  if (A.end || k < WARM || A.hit === k) return;
  A.hit = k;
  A.since = 0;
  if (off < HIT) (A.good++, A.row++, (A.last = 1));
  else ((A.row = 0), (A.last = -1), (A.bad = 1));
}
// Halay ezgisi: [yarım vuruş sayısı, yarım ses (sol'den)]; kendi yazdığımız, hiçbir türküden alınmadı
const TUNE = [[1, 0], [1, 3], [2, 5], [1, 7], [1, 5], [1, 3], [1, 2], [2, 3], [1, 5], [1, 7], [1, 8], [1, 7], [2, 5], [1, 3], [1, 2], [2, 0], [2, 0], [1, 3], [1, 5], [1, 3], [1, 2], [2, 0]];
const TUNE_LEN = TUNE.reduce((m, [d]) => m + d, 0);
/** Halay sürerken her adımda: çubuk, davul, zurna, sözler. */
function stepDance(n) {
  const A = run.arm,
    q = taleOf(n);
  if (!A) return void ((q.f.yine = 1), go(n, "davet"));
  A.t++;
  A.since++;
  A.p = 0.5 + 0.5 * sin((PI * A.t) / BEAT);
  const half = A.t / (BEAT / 2);
  if (Number.isInteger(half)) {
    emit("ses", { e: { k: "davul", p: half % 2 ? 0.45 : 1, x: 81, z: 129 } });
    let at = half % TUNE_LEN;
    for (const [d, s] of TUNE) {
      if (at === 0) emit("ses", { e: { k: "zurna", f: 392 * 2 ** (s / 12), d: (d * BEAT) / 120, x: 81, z: 129 } });
      at -= d;
      if (at < 0) break;
    }
  }
  if (A.since > 34) A.last = 0;
  if (A.end) {
    if (--A.end) return;
    const won = A.good > 9;
    if (won && !q.f.halay) ((q.f.halay = 1), q.t++);
    go(n, "kapida", true);
    emit("kolbitti", { won: true });
    if (won) emit("not", { text: "Halay başı oldun! " + A.good + "/" + STEPS_IN, t: 2600 });
    return emit("kes", { fn: () => toGate(n), id: "anahtar" });
  }
  if (A.t === 24) word("k", 329);
  // vuruş kaçtı
  const k = Math.floor(A.t / BEAT);
  if (k >= WARM && A.hit < k && A.t / BEAT - k > HIT) ((A.hit = k), (A.row = 0), (A.last = -1), (A.bad = 1), (A.since = 0));
  if (A.bad && !(A.said & 1) && A.t > 330) ((A.said |= 1), word("k", 330));
  if (A.row === 5 && !(A.said & 2)) ((A.said |= 2), word("k", 331));
  if (k >= WARM + STEPS_IN) A.end = 45;
}
function toGate(n) {
  show(n);
  run.redAt = GATE.red;
  Object.assign(n, { ride: false, ...GATE.me, v: 0 });
  n.kp = { ...GATE.kubra, wait: true };
  n.a = toward(n, n.kp);
}
/** Kızıl motor artık senin; Kübra seni adınla çağırır. */
function giveRed(n, P) {
  taleOf(n).y.ad = 1;
  (n.hps ??= {})[n.b] = n.hp;
  n.fleet[RED] = { color: RED_HUE, kit: true };
  Object.assign(n, { b: RED, hp: 100, ride: false, park: { ...P } });
  still(n);
  run.redAt = null;
}
/** Son sahne bitti: perde, sonra son yazısı. */
/** Serkan tepeye bastonsuz çıkar: Kübra'nla durduğunuz yerin ardında belirir. */
function toHill(n) {
  go(n, "abi");
  run.serkan = { id: "serkan", x: LOOKOUT.x + 0.1, z: LOOKOUT.z - 4.9, a: 0 };
  setThings(n);
}
/** Köprüden tepeye giderken Kübra'nın sözleri; hızlanırsan hoşuna gider. */
function stepBridge(n) {
  const q = taleOf(n),
    said = (run.road ??= {}),
    once = (k, i) => said[k] || ((said[k] = 1), word("k", i));
  once("a", 400);
  if (onBridge(n.x, n.z)) {
    once("b", 401);
    if (n.z > BRIDGE.z0 + 130) (once("c", 402), (said.go ||= run.tick));
  }
  // hangi aracı sürüyorsan onun hızına göre
  if (said.go && !q.f.gaz && run.tick > said.go + 200 && n.z < 640 && n.v > 0.72 * W.speed(n)) {
    q.f.gaz = 1;
    q.t++;
    word("k", 403);
  }
}
function theEnd(n) {
  taleOf(n).f.son = 1;
  if (n.kp && !n.kp.on) n.kp.wait = true;
  emit("kes", { wait: 200, fn: () => endChapter(n) });
}

/** Bölüm bitti mi, yeniden oynanabilir mi? Eskisini tekrar oynayan, sonrakilere dönebilir. */
export const chapterDone = (q, c) => !!((q.p >> c) & 1);
export const canReplay = (q, c) => c < LAST && (c !== 10 || q.y.teklif > 1) && (c < q.c || chapterDone(q, c) || (c === 0 ? q.s !== "bekle" : chapterDone(q, c === 11 && q.y.teklif < 2 ? 9 : c - 1)));
/** Bölümü baştan oynatır; ödülü ikinci kez vermez. */
export function replay(n, c) {
  const q = taleOf(n);
  if (!canReplay(q, c)) return;
  returnCar(n);
  clearStage(n);
  // Barış'a verdiğin cevap 8. bölümde değişir; sonrakiler o cevapla oynanır
  if (c < 8) unsold(n);
  else if (c < 11 && q.y.teklif === 3) ((q.y.teklif = 2), gift(n));
  else if (c === 11 && q.y.teklif === 2) (dropGift(n), (q.y.hediye = 0), (q.y.teklif = 3)); // Kübra'yla barışılmış sayılır
  delete n.kp;
  q.c = c;
  q.t = q.k[c] || 0;
  q.f = {};
  q.s = startOf(n, c);
  resetTale(n);
  go(n, c ? startOf(n, c) : "dukkan");
  emit("bölüm", { c });
}

/** Kediyi kucağına alır. */
export function takeCat(n) {
  if (taleOf(n).s !== "ara" || !run.cat || dist(run.cat, n) > 2.2) return;
  emit("söz", { who: "b", i: 29 });
  go(n, "getir");
}

/** Şimdiye kadar gelmiş olması gereken mesajlar, sırayla. */
function dueMessages(n, q) {
  const l = [];
  if (q.s !== "bekle" || q.c) l.push("murat1");
  if (q.c > 0) l.push("murat2", "kubra1");
  if (q.f.dovdu && (q.s === "anlat" || q.c > 1)) l.push("bilinmez");
  if (q.f.kedi) l.push("pamuk1");
  if (q.c > 1) l.push("kubra2");
  if (q.c > 1 && q.s !== "son") l.push("kubra3");
  if (q.c > 2 && !q.m.includes("murat3") && !q.m.includes("murat4")) l.push(q.f.bilek ? "murat4" : "murat3");
  if (q.c > 3) l.push("vites1");
  if (q.c > 3 && q.s !== "son") l.push("kubra4");
  if (q.c > 4) l.push("kubra5", "tehdit");
  if (q.c > 4 && q.s !== "son") l.push("kubra6");
  if (q.c > 5) l.push("serkan1");
  if (q.c > 5 && q.s !== "son") l.push("kubra7");
  if (q.c > 6) l.push("murat5");
  if (q.c > 6 && q.s !== "son") l.push("kubra8");
  const sold = q.y.teklif > 1;
  if (q.c > 7) l.push(...(sold ? ["baris2", "kubra10"] : ["baris1", "kubra9"]));
  if (q.c === 8) {
    if (q.s === "bulus") l.push("kubra11");
    if (q.s === "cizgi") l.push(sold ? "baris3" : "kubra12");
  }
  if (q.c > 8) l.push(...(sold ? ["nuri1"] : ["serkan2", "murat6"]));
  if (q.c > 9 && sold) l.push("serkan3");
  if (q.c > 10) l.push("serkan4", "kubra13", "murat7");
  if (q.c >= LAST) {
    l.push("kubra14");
    // hikâyeden sonra: mahallede yaptıklarını duyanlar yazar
    if ([7, 9, 10, 13, 14, 15].some((b) => n.fleet?.[b])) l.push("vites2");
    if (n.ev) l.push("murat8", "kubra15");
    if (n.reis) l.push("ors1");
  }
  return l;
}

/** Yolda söylenen söz: konuşan ve sırası. */
const word = (who, i) => emit("söz", { who, i });

/**
 * Bir oyun adımı.
 * @param n oyuncu
 * @param busy sahne ya da pencere açık: hikâye ilerlemez
 */
export function stepTale(n, busy = false) {
  const q = taleOf(n);
  run.tick++;
  if (q.s === "getir") run.cat = { ...carried(n), v: 0, st: "held" };
  if (q.s === "bilek") return stepArm(n);
  if (q.s === "halay") return stepDance(n);
  if (busy) return;
  const outdoors = W.room(n.x, n.z) < 0,
    trouble = n.law?.jail || n.f?.down || n.mob?.some((a) => a.st === "fight" || a.st === "cop");
  if (n.kp && !n.kp.on && W.room(n.kp.x, n.kp.z) >= 0) delete n.kp; // Kübra dükkânlara ve abisinin evine girmez, parka döner

  // telefon: mesajlar arka arkaya yığılmaz, kavga ederken gelmez
  if (!trouble && !["dov", "yaris", "defter", "kac", "gezdir", "cami", "baris", "disari", "pusu", "kovala", "tuzak", "teke", "yalniz"].includes(q.s) && --run.ding <= 0) {
    const id = dueMessages(n, q).find((m) => !q.m.includes(m));
    if (id && run.tick > 150) (q.m.push(id), emit("msg", { id }), (run.ding = 420));
    else run.ding = 20;
  }

  // Kedililer dağıldıysa kavgayla konuşturulmuş olur
  const calm = n.calm?.[KEDILI] || 0;
  if (q.c === 1 && calm > 3500 && !(run.calm > 0) && ["duvar", "pamuk", "ara", "getir"].includes(q.s)) {
    q.f.dovdu = 1;
    if (q.s !== "duvar") beaten(n);
  }
  run.calm = calm;
  if (q.f.kedi && dist(n, W.crews[KEDILI]) < 46) run.cat ||= { x: pamuk().x - 0.62, z: pamuk().z + 0.5, a: 2.4, v: 0, st: "home", y: 0 };

  const K = W.kubraFor(n),
    aboard = n.ride && !!n.kp?.on;
  if (n.kp && !n.kp.on) n.kp.wait || n.kp.to ? delete n.kp.walk : (n.kp.walk = WALK.has(q.s) || undefined);
  // Kübra kendi sokağına sokulmaz: motoru ağızda bıraktırır
  const arrive = (crew) => {
    if (aboard && abs(n.v) < 5 && dist(n, W.crews[crew]) < 34) (emit("insin"), run.told || word("k", 102), (run.told = 1));
  };
  // parkta bekliyorsa yanına yanaşınca kendisi atlar
  if (["dolap", "nuri", "bul", "sur", "kopru"].includes(q.s) && !withK(n) && n.ride && K && abs(n.v) < 3 && dist(n, K) < 5) n.kp = { on: true };
  // elinde paket varken başlamayan yerler: nedenini söyle
  if (n.job && outdoors && run.tick % 480 === 0 && ((q.s === "cizgi" && dist(n, SPOT.cizgi) < 28) || (q.s === "davet" && dist(n, SPOT.salon) < 32) || (q.s === "bulus" && K && dist(n, K) < 6)))
    emit("not", { text: "Önce elindeki paketi teslim et", t: 2600 });
  switch (q.s) {
    case "son":
      // önceki parçayı bitirmiş kayıt, yeni bölüm gelince kaldığı yerden sürer
      if (q.c < LAST && outdoors && !trouble && !n.job && run.tick > 240) (go(n, startOf(n, q.c)), emit("bölüm", { c: q.c }));
      break;
    case "al":
      if (aboard) (word("k", 100), word("k", 101), go(n, "demir"));
      else if (n.ride && K && abs(n.v) < 3 && dist(n, K) < 5 && !n.kp?.stay) n.kp = { on: true };
      break;
    case "demir":
      arrive(DEMIRCI);
      break;
    case "dov":
      stepBrawl(n);
      break;
    case "sanayi":
      if (aboard && !run.sana && dist(n, W.crews[6]) > 60) ((run.sana = 1), word("k", 147));
      arrive(6);
      break;
    case "gece":
      if (W.dark() && !n.kp?.wait) toCorner(n);
      break;
    case "defter":
      if (!n.ride && dist(n, W.crews[TEKEL]) < 7.5) n.street ||= { id: TEKEL }; // görmedikleri kişiye laf atmazlar
      stepGuard(n);
      break;
    case "kac":
      stepEscape(n);
      break;
    case "kiyi":
      if (!n.kp) n.kp = { x: SPOT.sahil.x + 1.7, z: SPOT.sahil.z + 0.4, a: -1.2, wait: true };
      if (aboard && dist(n, SPOT.sahil) < 10 && abs(n.v) < 1.2 && !trouble) {
        if (++run.still > 25) ((run.still = 0), emit("sahne", { id: "okuma" }));
      } else run.still = 0;
      break;
    case "gezdir":
    case "cami":
      if (!n.ride || !n.kp?.on || !run.guest) {
        if (!q.f.son && !n.law?.jail && ++run.off > 40) tourOff(n);
        break;
      }
      run.off = 0;
      if (q.s === "gezdir") stepTour(n);
      else if (dist(n, SPOT.cami) < 9.5 && abs(n.v) < 1.2 && !trouble) {
        if (++run.still > 25) ((run.still = 0), emit("sahne", { id: "foya" }));
      } else run.still = 0;
      break;
    case "bul":
      stepSearch(n);
      break;
    case "baris":
    case "disari":
      if (!n.kp || n.kp.on) n.kp = { ...AT_DOOR, wait: true };
      if (q.s === "disari" && outdoors && !n.ride && !trouble && !q.f.son && dist(n, n.kp) < 7 && ++run.t === 45) emit("sahne", { id: q.f.teklif === 2 ? "kirik" : "karar" });
      break;
    case "cizgi":
      if (!W.dark() || !outdoors || run.cut) break;
      if (q.y.teklif > 1) dist(n, SPOT.cizgi) < 80 && !run.baris && lineUp(n);
      else if (dist(n, SPOT.cizgi) < 28 && !trouble && !n.job) {
        run.cut = true;
        emit("kes", { text: "Dış Cadde, gece yarısı", fn: () => toChase(n) });
      }
      break;
    case "pusu":
      stepAmbush(n);
      break;
    case "kovala":
      stepChase(n);
      break;
    case "davet":
      if (run.hall) keepHall(n);
      else if (dist(n, SPOT.salon) < 32 && outdoors && !trouble && !n.job && !run.cut) {
        run.cut = true;
        emit("kes", { text: q.f.aksam ? "" : "Akşam oldu", fn: () => toHall(n) });
      }
      break;
    case "kapida":
      if (!n.kp?.wait) toGate(n);
      keepHall(n);
      break;
    case "sur":
      if (run.hall && dist(n, SPOT.salon) > 60) clearStage(n), setThings(n);
      if (aboard && n.v > 13 && !run.wind && ++run.t > 160) ((run.wind = 1), word("k", 342));
      if (aboard && dist(n, SPOT.sahil) < 10 && abs(n.v) < 1.2 && !trouble) {
        if (++run.still > 25) ((run.still = 0), emit("sahne", { id: "veda" }));
      } else run.still = 0;
      break;
    case "kopru":
      if (!aboard) break;
      stepBridge(n);
      if (dist(n, LOOKOUT) < 14 && abs(n.v) < 1.2 && !trouble) {
        if (++run.still > 25) ((run.still = 0), emit("sahne", { id: "tepe" }));
      } else run.still = 0;
      break;
    case "ozur":
      if (dist(n, SPOT.sahil) < 90 && !run.here) {
        show(n);
        run.redAt = SEA.red;
        n.kp = { ...SEA.kubra, wait: true };
      }
      break;
    case "bekle":
      // İlk teslimattan sonra başlar: oyuncu önce işi öğrenir.
      if (n.xp > 0 && !n.job && outdoors && !trouble && run.tick > 240) (go(n, "dukkan"), emit("bölüm", { c: 0 }));
      break;
    case "bin":
      if (aboard) go(n, q.f.atlatti ? "sahil" : "atlat");
      else if (n.ride && K && abs(n.v) < 3 && dist(n, K) < 5) n.kp = { on: true };
      if (aboard && !q.f.atlatti) word("k", 11);
      break;
    case "atlat":
      if (!aboard) {
        // motor kırıldıysa ya da inildiyse baştan, ama her seferinde biraz daha kolay
        if (++run.off > 60) ((run.off = 0), run.tail && (q.f.kacis = min(3, (+q.f.kacis || 0) + 1)), go(n, "bin"));
        break;
      }
      run.off = 0;
      track(n, LOOPS);
      chaseBy(n, SEA_TAIL);
      break;
    case "sahil":
      if (!aboard) {
        if (++run.off > 60) ((run.off = 0), go(n, "bin"));
        break;
      }
      run.off = 0;
      if (dist(n, SPOT.sahil) < 10 && abs(n.v) < 1.2 && !trouble) {
        if (++run.still > 25) ((run.still = 0), emit("sahne", { id: "sahil" }));
      } else run.still = 0;
      break;
    case "duvar":
    case "pamuk":
      // Kedililer Kübra'yı sokağa sokmaz: ağza gelince iner
      if (aboard && abs(n.v) < 5 && dist(n, W.crews[KEDILI]) < 34) (emit("insin"), word("k", 40));
      break;
    case "ara":
      stepCat(n);
      break;
    case "getir":
      if (run.tick % 520 === 0) emit("miyav", { x: n.x, z: n.z });
      break;
  }
}

/** Kucaktaki kedi: yürürken önünde, motorda arkanda, arabada içeride. */
export function carried(n) {
  const back = n.ride ? 0.62 : -0.3;
  return { x: n.x - sin(n.a) * back, z: n.z + cos(n.a) * back, a: n.a + (n.ride ? 0 : PI / 2), y: n.ride ? 0.78 : 0.79, held: true };
}

/** Geçtiğimiz yolu tutar; sıradaki kavşağa varınca bir sonrakini gösterir. */
function track(n, route) {
  const T = run.trail,
    last = T.at(-1);
  if (!last || hypot(n.x - last[0], n.z - last[1]) > 0.8) {
    if (last) run.len += hypot(n.x - last[0], n.z - last[1]);
    T.push([n.x, n.z]);
    if (T.length > 700) (T.shift(), run.tail && run.tail.i--);
  }
  const [gx, gz] = route[run.loop % route.length];
  if (hypot(n.x - gx, n.z - gz) < 7.5) run.loop++;
}
/** Takibin sözleri ve sonu. say: başlarken, nag: yavaş kalınca söylenir mi, lost: atlatınca */
const SEA_TAIL = {
    say: [["k", 12], ["b", 10], ["k", 13]],
    nag: true,
    lost(n) {
      taleOf(n).f.atlatti = 1;
      word("k", 15);
      go(n, "sahil");
    },
  },
  TOUR_TAIL = {
    say: [["n", 209], ["b", 225], ["n", 210]],
    lost(n) {
      word("n", 211);
      go(n, "cami");
    },
  };
/** Kasklı, geçtiğimiz yolu izler; böylece duvara ya da arabaya çarpmaz. Yavaş kalırsan dibine girer, hızlanırsan kaybeder. */
function chaseBy(n, o) {
  const T = run.trail;
  if (!run.tail) {
    if (run.len < 34) return;
    // uzun yoldan sonra en baştan değil, arkamızdan çıkar
    let i = T.length - 1;
    for (let far = 0; i > 0 && far < 40; i--) far += hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1]);
    i = min(i, T.length - 3);
    const [x, z] = T[i];
    run.tail = { tag: "kasklı", name: "", x, z, a: toward({ x, z }, { x: T[i + 2][0], z: T[i + 2][1] }), v: max(8, abs(n.v)), i, gap: 34, ride: true, b: 4, style: 3, coat: 5, helmet: true, color: "#17181c", fleet: {}, foe: true, lean: 0, turn: 0 };
    run.chase = (+taleOf(n).f.kacis || 0) * 900;
    for (const w of o.say) word(...w);
    return;
  }
  const f = run.tail;
  run.chase++;
  // kalan yol
  let gap = hypot(T[f.i][0] - f.x, T[f.i][1] - f.z);
  for (let i = f.i + 1; i < T.length; i++) gap += hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1]);
  f.gap = gap;
  // İlk 14 saniye peşini bırakmaz; sonra hızı kısıtlıdır ve gittikçe düşer: kimse burada takılı kalmaz.
  const age = run.chase / 60,
    top = age < 14 ? min(0.95 * W.speed(n), max(9, abs(n.v) + (gap - 26) * 0.35)) : max(4, min(13.5, 0.62 * W.speed(n)) - max(0, age - 40) * 0.24) * (W.alleyAt(n.x, n.z) >= 0 ? 0.6 : 1),
    want = gap < 9 || dist(f, n) < 6 ? 0 : gap < 15 ? min(top, abs(n.v)) : top;
  f.v += max(-9 / 60, min(6 / 60, want - f.v));
  let left = f.v / 60;
  while (left > 0 && f.i < T.length) {
    const [x, z] = T[f.i],
      d = hypot(x - f.x, z - f.z);
    if (d <= left) ((f.x = x), (f.z = z), (left -= d), f.i++);
    else ((f.x += ((x - f.x) / d) * left), (f.z += ((z - f.z) / d) * left), (left = 0));
  }
  f.i = min(f.i, T.length - 1);
  const [ax, az] = T[min(T.length - 1, f.i + 3)];
  if (hypot(ax - f.x, az - f.z) > 0.5) {
    const d = max(-0.06, min(0.06, wrap(toward(f, { x: ax, z: az }) - f.a) * 0.16));
    f.a = wrap(f.a + d);
    f.turn = max(-1, min(1, d * 14));
    f.lean += (max(-0.5, min(0.5, d * f.v * 1.1)) - f.lean) * 0.12;
  }
  if (run.nag > 0) run.nag--;
  // sözler bitmeden kopmaz; zaman geçtikçe daha az ara yeter, iki dakikaya varınca kendisi vazgeçer
  if (age > 9 && (gap > 58 - max(0, age - 40) * 0.6 || dist(f, n) > 80 || age > 115)) {
    if (++run.still > 40) {
      o.lost(n);
      emit("kazandı");
    }
    return;
  }
  run.still = 0;
  if (!o.nag || run.nag > 0 || run.chase < 600) return;
  if (dist(n, SPOT.sahil) < 48) (word("k", 16), (run.nag = 900));
  else if (gap < 17 && abs(n.v) < 13) (word("k", 14), (run.nag = 1100));
}

/** Boncuk: koşarak ya da motorla yaklaşırsan bir sonraki durağına kaçar, yavaş yürürsen bekler. */
function stepCat(n) {
  if (!run.cat) {
    if (dist(n, { x: HIDES[0][0], z: HIDES[0][1] }) > 90) return;
    run.cat = { x: HIDES[0][0], z: HIDES[0][1], a: PI, v: 0, i: 0, way: 1, st: "sit", y: 0 };
  }
  const c = run.cat,
    d = dist(c, n),
    fast = n.ride ? abs(n.v) > 1 && d < 10 : abs(n.v) > 4.4 && d < 6.5;
  if (c.st === "sit") {
    if (d < 13 && !run.seen) ((run.seen = 1), word("b", 27));
    if (d > 2.2) run.meow = (run.meow || 0) + 1;
    if (d < 32 && run.meow > 260) ((run.meow = 0), emit("miyav", { x: c.x, z: c.z }));
    c.a = wrap(c.a + max(-0.08, min(0.08, wrap((d < 9 ? toward(c, n) : PI) - c.a))));
    c.v = 0;
    if (!fast) return;
    if (c.i + c.way < 0 || c.i + c.way >= HIDES.length) c.way = -c.way;
    c.i += c.way;
    c.st = "run";
    emit("miyav", { x: c.x, z: c.z, p: 1 });
    if (!run.shy) word("b", 28);
    run.shy = 1;
    emit("not", { text: "Koşma! Yavaş yürüyerek yaklaş" });
    return;
  }
  const [x, z] = HIDES[c.i],
    far = hypot(x - c.x, z - c.z),
    s = min(far, 9 / 60);
  c.v = 9;
  c.a = toward(c, { x, z });
  if (far < 0.05) return void (c.st = "sit");
  c.x += ((x - c.x) / far) * s;
  c.z += ((z - c.z) / far) * s;
}

/** Sahne başlamadan araçtan inilir, ikisi yüz yüze durur. Kübra'nın durduğu yer ayarlanır. */
export function standFor(n, id) {
  const who = id === "duvar" ? "" : ACROSS[id] || "k";
  if (id === "foya") {
    // caminin kapısında: araba yolda kalır, Nuri koluna girilip indirilir
    const { x, z } = SPOT.avlu;
    run.nuri = { ...SPOT.avlu };
    if (n.ride) (still(n), (n.park = { x: n.x, z: n.z, a: n.a, car: true }), (n.ride = false));
    Object.assign(n, { x: x + 1.65, z: z + 0.75 });
    n.kp = { x: x + 1.55, z: z - 0.95, a: 0, wait: true };
    n.kp.a = toward(n.kp, SPOT.avlu);
    n.a = toward(n, SPOT.avlu);
    setThings(n);
    return;
  }
  if (id === "kapi") {
    const { x, z } = SPOT.araba;
    Object.assign(n, { x: x + 1.72, z: z - 1.15, v: 0 });
    n.kp = { x: x + 1.85, z: z + 0.4, a: 0, stay: true };
    n.kp.a = toward(n.kp, n);
    n.a = toward(n, n.kp);
    return;
  }
  if (id === "nuri" && n.kp?.on) n.kp = { x: n.x, z: n.z, a: 0 };
  if (id === "sucustu") {
    // motorun başında: Barış doğrulur, Kübra elinde telefonla köşeden çıkar
    const B = run.baris;
    Object.assign(B, { x: 66.2, z: 113.1, v: 0, low: false });
    Object.assign(n, { x: 65.3, z: 114.7, v: 0 });
    n.kp = { x: 67.2, z: 115, a: 0, wait: true };
    n.kp.a = toward(n.kp, B);
    n.a = toward(n, B);
    B.a = toward(B, n);
    return;
  }
  if (id === "rakip") {
    const B = run.baris;
    if (B) Object.assign(B, { x: 64.4, z: 114.5 });
    Object.assign(n, { x: 65.5, z: 116, v: 0 });
    n.kp = { x: 67.3, z: 115.1, a: 0, wait: true };
    n.kp.a = toward(n.kp, n);
    n.a = toward(n, B || n.kp);
    if (B) B.a = toward(B, n);
    return;
  }
  if (id === "tuzak" || id === "yalniz") {
    placeTrap(n);
    run.baris.a = toward(run.baris, n);
    return;
  }
  if (id === "sofra" || id === "soguk") {
    Object.assign(n, { ...SOFRA.me, v: 0 });
    n.a = toward(n, SOFRA.serkan);
    n.kp = { ...SOFRA.kubra, wait: true };
    n.kp.a = toward(n.kp, n);
    return;
  }
  if (id === "anahtar") return toGate(n);
  if (id === "tepe" || id === "abi") {
    // korkuluğun önünde; araç geldiği yerde kalır
    if (n.ride) (still(n), (n.park = { x: n.x, z: n.z, a: n.a, car: isCar(n.b) }), (n.ride = false));
    Object.assign(n, { x: LOOKOUT.x - 0.9, z: LOOKOUT.z - 8, v: 0 });
    n.kp = { x: LOOKOUT.x + 0.9, z: LOOKOUT.z - 8.2, a: 0, wait: true };
    if (id === "abi" && !run.serkan) toHill(n);
    const P = id === "abi" ? run.serkan : null;
    n.kp.a = toward(n.kp, P || n);
    n.a = toward(n, P || n.kp);
    if (P) P.a = toward(P, n.kp);
    return;
  }
  if (id === "plan") {
    // köşede, kaldırımda; yolun ortasında konuşulmaz
    Object.assign(n, { x: SPOT.kose.x + 0.1, z: SPOT.kose.z + 1.85 });
    n.kp = { ...SPOT.kose, a: 0, wait: true };
    n.a = toward(n, n.kp);
    return;
  }
  if (id === "duvar") {
    // yazıyı kapatmasın diye yana çekilir
    const x = SPOT.duvar.x - 2.3;
    if (!W.blocked(x, SPOT.duvar.z, 0.4) && !W.post(x, SPOT.duvar.z, 0.36)) ((n.x = x), (n.z = SPOT.duvar.z));
    n.a = 0.35;
    n.v = 0;
  }
  if (!who) return;
  if (who !== "k" && !(who in BEHIND)) {
    // tayfadan birinin ya da varilin dibinde değil, konuşacağı kişinin karşısında açık bir yer
    const P = placeOf(who, n),
      kp = n.kp,
      spots = [];
    if (kp && !kp.on) n.kp = null; // önce sana, sonra Kübra'ya yer bulunur
    for (const r of [1.6, 1.9, 1.35]) for (let o = 0; o < 6.2; o += 0.4) spots.push([P.x + r * sin(o), P.z - r * cos(o)]);
    const free = spots.filter(([x, z]) => !W.blocked(x, z, 0.4) && !W.post(x, z, 0.36) && openTo(n, P, x, z)).sort((a, b) => hypot(a[0] - n.x, a[1] - n.z) - hypot(b[0] - n.x, b[1] - n.z))[0];
    if (free) [n.x, n.z] = free;
    if (kp) n.kp = kp;
    if (kp && !kp.on && inScene(id, "k")) {
      // Kübra da konuşacaksa bir adım yanında durur; konuşmayacaksa olduğu yerde, dışarıda kalır
      const b = toward(P, n);
      beside: for (const r of [1.75, 2.1, 1.4])
        for (const o of [0.62, -0.62, 0.85, -0.85, 1.2, -1.2]) {
          const x = P.x + r * sin(b + o),
            z = P.z - r * cos(b + o);
          if (W.blocked(x, z, 0.38) || W.post(x, z, 0.34) || hypot(x - n.x, z - n.z) < 0.85 || !clearOf(n, x, z)) continue;
          Object.assign(kp, { x, z, a: toward({ x, z }, P), moving: false });
          break beside;
        }
    }
  }
  if (who === "k") {
    const K = W.kubraFor(n),
      home = K === W.kubra;
    // Araçtan yeni indiyse motorun öbür yanında kalmasın: açık bir yerde karşına geçer.
    if (!home) {
      const free = (x, z) => !W.blocked(x, z, 0.38) && !W.post(x, z, 0.34) && (!n.park || hypot(x - n.park.x, z - n.park.z) > (n.park.car ? 2.9 : 1.35)),
        base = n.park ? toward(n.park, n) : n.a;
      search: for (const r of [1.6, 1.35, 1.9, 2.3])
        for (const o of [0.7, -0.7, 0.2, -0.2, 1.3, -1.3, 2, -2, 2.8]) {
          const x = n.x + r * sin(base + o),
            z = n.z - r * cos(base + o);
          if (!free(x, z)) continue;
          n.kp = { x, z, a: wrap(base + o + PI), stay: true };
          break search;
        }
    }
  }
  n.a = toward(n, placeOf(who, n));
  n.v = 0;
}

/** (x,z) tayfadan birinin üstüne gelmesin. */
const clearOf = (n, x, z) => W.crews.every((c, id) => hypot(c.x - x, c.z - z) > 9 || (hypot(c.x - x, c.z - z) > 0.95 && W.crewPeople(c).every((p, j) => W.crewBusy.has(id * 5 + j) || hypot(p.x - x, p.z - z) > 0.8))) && (n.mob || []).every((a) => hypot(a.x - x, a.z - z) > 0.8);

/** Güvenin adı: Kübra sana ne diyor? */
export const trustName = (t) => (t >= 7 ? "Ortak" : t >= 4 ? "Kurye" : t >= 1 ? "Fena değil" : "Hırt");
export const unread = (n) => taleOf(n).m.filter((id) => !taleOf(n).o[id]).length;
/** Sıradaki sahnelerde konuşacakların sesleri, önce lazım olan başta. */
const VOICES = {
  dukkan: "mbk", paket: "kb", bin: "kb", atlat: "kb", sahil: "kb", duvar: "bpk", pamuk: "pbk", ara: "bp", getir: "pbk", anlat: "kb",
  al: "kdb", demir: "kdb", bilek: "dkb", dov: "kdb", ors: "dkb", sanayi: "kvb", yaris: "vbk", kazandin: "vkb",
  ilac: "sbk", tasev: "sbk", soyle: "kb", dolap: "kb", nuri: "nkb", gezdir: "nbk", cami: "nkb", bul: "kba", baris: "abk", disari: "kb",
  bulus: "kb", cizgi: "zkb", pusu: "kzb", kovala: "kzbdv", tuzak: "dzvkb", teke: "kbz", yalniz: "kzb",
  davet: "sbdvptnk", halay: "kn", kapida: "kb", sur: "kb", tezgah: "rb", orgu: "db", ozur: "kb",
  gece: "kbt", pazar: "tbk", defter: "ktb", kac: "ktb", kiyi: "kb",
};
export const taleVoices = (n) => [...(VOICES[taleOf(n).s] || "")].map((k) => CAST[k].voice + (taleOf(n).c < 2 ? "-1" : taleOf(n).c < 5 ? "-2" : taleOf(n).c < 8 ? "-3" : "-4"));
