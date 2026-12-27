// Sokak kuralları: kavga, ölüm, kızan / kaçan / izleyen mahalleli, polis ve ekip arabası, arkadaşla ortak dövüş.
// Burada görüntü yok; her adım 1/60 saniyedir. Dünya bilgisi setWorld ile game.js'ten gelir.
// Kimin neyi görüp duyduğu senses.js'te; siper, arama ve haberleşme tactics.js'tedir.
import { pickLine, lineOf, linesOf, freshLine, holdFor, lengthOf, ownVoice } from "./talk.js";
import { voiceOf, heroVoice, groanOf, isCar } from "./cast.js";
import { BRIDGE, MIDSEA, ROADS, crossRoads, elevation, onBridge } from "./map.js";
import { LOUD, PACE, carBox, castShot, clamp, dist, hears, lastHit, learn, newMind, noise, open, refresh, sees, setSolids, sight, standsOut, toward, wrap } from "./senses.js";
import { MUZZLE, askAround, awayFrom, brave, carLooks, dodgeFire, drop, forgetAll, glance, gunfight, gunshot, hide, hunt, mindOf, minds, path, pinDown, radio, report, think, underGun } from "./tactics.js";

let W;
export function setWorld(w) {
  W = w;
  setSolids(w.walls, w.posts, w.standing);
}
export const world = () => W;

const { sin, cos, abs, PI, hypot, min, max, atan2, random } = Math;

/** Vuruşlar: d süre, at isabet anı, reach menzil, push savurma, stun sersemletme (tik). */
export const MOVES = {
  sol: { d: 20, at: 7, dmg: 8, reach: 1.62, push: 0.03, stun: 15 },
  sag: { d: 24, at: 9, dmg: 11, reach: 1.66, push: 0.045, stun: 19 },
  kros: { d: 32, at: 13, dmg: 18, reach: 1.68, push: 0.085, stun: 27 },
  tekme: { d: 38, at: 15, dmg: 19, reach: 2.1, push: 0.115, stun: 28 },
  jop: { d: 36, at: 17, dmg: 15, reach: 1.95, push: 0.05, stun: 22 },
  siyir: { d: 24 },
  // bıçak: daha ağır ve yavaş, menzili biraz uzun
  savur: { d: 28, at: 10, dmg: 21, reach: 1.78, push: 0.03, stun: 20, blade: true },
  capraz: { d: 30, at: 11, dmg: 25, reach: 1.78, push: 0.035, stun: 22, blade: true },
  sapla: { d: 42, at: 17, dmg: 38, reach: 1.9, push: 0.06, stun: 32, blade: true },
  // hareketi olmayanlar, isabeti anlatır: tabanca mermisi, araç çarpması
  mermi: { d: 10, at: 1, dmg: 24, reach: 60, push: 0.04, stun: 20 },
  araba: { d: 10, dmg: 60, reach: 6, push: 0.1, stun: 20 },
};
/** Sokakta merminin gücü ve ses menzili (Efe 6, Poyraz 12). */
const POWER = [36, 25],
  RANGE = 60;
const COMBO = ["sol", "sag", "kros"],
  BLADE = ["savur", "capraz", "sapla"];
/** Kaçanların hızı (m/sn). */
const FLEE = PACE.flee;
const HP = { w: 52, c: 58, p: 130 };
/** Aracın çarpması bu hızdan sonra öldürür (m/sn, saatte 40 km). */
const DEADLY = 11;
/** Ölen, yerde kalma sayacı buraya inince öylece yatar. */
const LYING = 300;
/** Ölümden kaç adım sonra ekip yola çıkar: silah sesi çabuk ihbar edilir. */
const CALL = { mermi: 2100, araba: 3000, bicak: 2400 };

/** Tarifesini bırakıp olaya karışan yaya ve tayfa üyeleri (benim ve arkadaşlarımın). */
export const busy = new Set();
export const crewBusy = new Set();
/** Tarifesinde yürürken konuşanlar: "w3", "c7", "car1" -> { say, t, wave } */
export const chat = new Map();
/** Görüntü ve ses katmanının her karede tükettiği olaylar. */
export const events = [];
export const emit = (k, o = {}) => events.length < 80 && events.push({ k, ...o });

const fresh = () => ({
  mv: "",
  mt: 0,
  md: 1,
  c: -1,
  last: -999,
  q: "",
  g: 0,
  hit: 0,
  hd: 1,
  hs: 1,
  down: 0,
  dd: 1,
  safe: 0,
  counter: 0,
  calm: 9999,
  px: 0,
  pz: 0,
  flash: 0,
  dmg: 0,
  tick: 0,
});
const lawless = () => ({ h: 0, eta: 0, lost: 0, cuff: 0, res: 0, cars: [], sent: 0 });
export const fightOf = (n) => (n.f ??= fresh());
export const lawOf = (n) => (n.law ??= lawless());
/** Polis peşinde mi (ya da çağrıldı mı)? */
export const wanted = (n) => !!n.law?.h;
/** Kayıttan gelen geçici sokak durumunu siler. */
export function forget(n) {
  for (const k of ["mob", "f", "law", "street", "atk", "tag", "wave", "honk", "racing", "lastHello", "knife", "pistol", "sh", "dance", "kp", "kgone", "brawl", "seat", "seatV", "mate", "dead", "tally", "hits", "hitAt", "cry", "pr", "mask", "rob", "join", "pay", "fare", "drag", "sit", "nos"]) delete n[k];
  if (!(n.life > 0)) delete n.life; // ölüyken kaydedildiyse sapasağlam başlar
  chat.clear();
  floor.clear();
  forgetAll();
  events.length = 0;
}

/** Araç üstünde mi? Arkadaşının aracında yolcu olan da (n.seat) sayılır; onun hızı aracın hızıdır. */
export const riding = (n) => !!(n.ride || n.seat);
/** Elinde bıçak ya da silah var mı? Çevrenin sözleri de buna göre seçilir. */
export const armed = (n) => !!(n.knife || n.pistol);
const armWord = (n, who) => (n.pistol ? "silah" : "bicak") + who;
const indoors = (n) => W.room(n.x, n.z) >= 0;
const where = (n) => (indoors(n) && n.door ? { x: n.door[0], z: n.door[1] } : n);
// Mizaç yayanın sırasına bağlıdır: aynı adam hep aynı adamdır.
const temper = (i) => ["kavgaci", "bagiran", "kavgaci", "korkak", "kavgaci", "bagiran", "korkak"][(i * 5 + 2) % 7];

// --- Konuşma sırası: sözler birbirine karışmasın diye sırayla konuşurlar. ---
const PATIENCE = 45, // sırası gelmeyen bu kadar adım bekler, sonra vazgeçer
  AT_ONCE = new Set(["korku", "bicakKorku", "silahKorku", "polis", "bicakPolis", "silahPolis", "haberTayfa", "haberPolis", "haberYaya", "olum", "olumTayfa"]); // çığlık, polis ve haber beklemez: iki ses üst üste binebilir
export let beat = 0; // sokağın saati
const floor = new Map(); // sesi duyulan -> sözünün biteceği an
/** Şu an başka kaç kişinin sesi duyuluyor? */
function talking(but) {
  let k = 0;
  for (const [a, end] of floor)
    if (end <= beat) floor.delete(a);
    else if (a !== but) k++;
  return k;
}
/** Laf olsun diye söylenen sözler sessizlik ister. */
export const quiet = (room = 1) => talking() < room;
const roomFor = (group) => (AT_ONCE.has(group) ? 2 : 1);

/** Söylenecek söz: gruptan herhangi biri, grubun belli bir sözü ya da adaylardan (linesOf) biri. */
const choose = (group, voice, line) => (Array.isArray(line) ? freshLine(line, voice) : line < 0 ? pickLine(group, voice) : lineOf(group, line));
/** Olaya karışan kişinin sözü: kendi sesinde kaydı olanlardan seçilir, balon ses bitene kadar durur. */
export function say(a, group, ticks = 150, line = -1) {
  if (talking(a) >= roomFor(group)) return void (a.next = [group, ticks, line, beat + PATIENCE]);
  const [voice] = voiceOf(a.k, a.i);
  a.next = null;
  a.say = choose(group, voice, line);
  a.sayT = a.sayD = holdFor(voice, a.say, ticks);
  floor.set(a, beat + lengthOf(voice, a.say) - 8);
  if (SCREAMS.has(group)) noise("çığlık", a.x, a.z); // çığlığı duyan dönüp bakar
}
const SCREAMS = new Set(["korku", "bicakKorku", "silahKorku", "olum"]);
/** Sırasını bekleyen, ortalık sakinleşince söyler. */
function takeTurn(a) {
  const [group, ticks, line, until] = a.next;
  if (beat > until) a.next = null;
  else if (talking(a) < roomFor(group)) say(a, group, ticks, line);
}
/** Kendi sözünü yarıda kesmez. */
export const midWord = (a) => a.sayT > 0 && (floor.get(a) ?? 0) > beat;
/** Kendi hâlindeki yaya, tayfa üyesi ya da Kübra; key: "w3", "c7", "k0". */
function chatter(key, group, ticks = 150, wave = false, line = -1) {
  const [voice] = voiceOf(key[0], +key.slice(1)),
    said = choose(group, voice, line);
  chat.set(key, { say: said, t: holdFor(voice, said, ticks), wave });
  floor.set(key, beat + lengthOf(voice, said) - 8);
}

/** Kendi hâlindeki kişi (people'dan gelen p) bir söz söyler. */
export const talkIdle = (p, group, line) => chatter(p.k + p.i, group, 130, false, line);

/** Hikâyenin sözü: sırası bellidir, kendi kaydıyla duyulur; o sürerken mahalleli laf atmaz. */
export function tell(key, line, ticks) {
  chat.set(key, { say: line, t: ticks, wave: false, tale: true });
  floor.set(key, beat + lengthOf(ownVoice(line), line) - 8);
}

/** Tarifedeki yaya veya boştaki tayfa üyesini olaya katılan kişiye çevirir. */
export function wake(n, p, st) {
  const a = {
    k: p.k,
    i: p.i,
    x: p.x,
    z: p.z,
    a: p.a || 0,
    hp: HP[p.k],
    st,
    t: 0,
    w: 0,
    mv: "",
    mt: 0,
    md: 1,
    hit: 0,
    hd: 1,
    hs: 1,
    down: 0,
    dd: 1,
    vx: 0,
    vz: 0,
    cd: 30 + random() * 45,
    say: -1,
    sayT: 0,
    pose: "",
    kos: 0,
    side: random() < 0.5 ? 1 : -1,
    mind: mindOf(p), // oyuncu hakkında ne biliyor (senses.js)
    look: 0, // başının gövdesine göre açısı
    low: false, // çömelmiş mi
    tac: "",
  };
  if (n.remote) ((a.foe = n.tag), (a.foeAt = beat)); // arkadaşımızla uğraşıyor
  minds.delete(p.k + p.i);
  (n.mob ??= []).push(a);
  if (a.k === "w") (busy.add(a.i), chat.delete("w" + a.i));
  if (a.k === "c") (crewBusy.add(a.i), chat.delete("c" + a.i));
  return a;
}

/** Oyuncunun çevresindeki herkes. idle: henüz olaya karışmamış. */
export function people(n, t, r = 7) {
  const out = [];
  for (const a of n.mob || []) if (dist(a, n) < r) out.push(a);
  W.crews.forEach((c, id) => {
    if (n.calm?.[id] > 0 || dist(n, c) > r + 4) return;
    W.crewPeople(c).forEach((p, j) => {
      const i = id * 5 + j;
      if (!crewBusy.has(i) && dist(p, n) < r) out.push({ k: "c", i, x: p.x, z: p.z, a: p.a, idle: true });
    });
  });
  if (t != null)
    for (let i = 0; i < W.walkers; i++) {
      if (busy.has(i)) continue;
      const [x, z, , , a] = W.walkerAt(i, t);
      if (hypot(x - n.x, z - n.z) < r) out.push({ k: "w", i, x, z, a, idle: true });
    }
  return out;
}

let pals = []; // bu adımdaki arkadaşlarımız
const downed = new Map(); // arkadaşımızın karşısında az önce devirdiğimiz: haberi dönene kadar yeniden vurulmaz
/** Çevredeki herkes: bizimkiler, boştakiler ve arkadaşlarımızın karşısındakiler (of: kiminle uğraştığı). */
function around(n, peers, t, r) {
  const out = people(n, t, r);
  for (const p of peers)
    for (const a of p.mob || []) if (dist(a, n) < r && beat - (downed.get(p.tag + a.k + a.i) ?? -999) > 150) out.push({ ...a, of: p.tag });
  return out;
}
/** Hiçbir oyuncu görmüyor mu? Kimse gözün önünde kaybolmaz. */
export const unseen = (x, z) => !W.onScreen?.(x, z) && !pals.some((p) => hypot(p.x - x, p.z - z) < 40);

// --- Savrulma ve ölüm ---
/** o'yu dir yönüne savurur. s yatay, u dikey hız (m/sn); kind: 0 yumruk, 1 mermi ya da bıçak, 2 araç çarpması, 3 araçtan yuvarlanma */
function fling(o, dir, s, u, kind) {
  ((o.fd = wrap(dir)), (o.fs = s), (o.fu = u), (o.fk = kind));
  o.fly = Math.round((u / 9.8) * (kind === 3 ? 60 : 120)); // havada geçen adım; araçtan düşen yere yakındır
}
/** Savrulanın ya da itilenin bir adımı: havadayken yavaşlamaz, yerde sürtünür, duvara çarpınca seker. o: yeri, m: hızı (mx, mz) taşıyan */
function drift(o, m, mx, mz, r) {
  const x = o.x + m[mx],
    z = o.z + m[mz];
  if (free(x, z, r, o)) ((o.x = x), (o.z = z));
  else if (m.down) {
    const a = free(x, o.z, r, o),
      b = free(o.x, z, r, o);
    if (a) o.x = x;
    else if (b) o.z = z;
    if (a || !b) m[mz] *= -0.3;
    if (b || !a) m[mx] *= -0.3;
    m.fly = 0;
  }
  const keep = !m.down ? 0.88 : m.fly > 0 ? 1 : m.fk === 3 ? 0.976 : 0.9;
  if (m.fly > 0) m.fly--;
  m[mx] *= keep;
  m[mz] *= keep;
  if (abs(m[mx]) + abs(m[mz]) < 0.002) m[mx] = m[mz] = 0;
}
/** Yarışta, hikâyenin kavgasında ve hikâyenin kişisinde ölüm yoktur, bayılma vardır. */
const mortal = (n, a) => !n.brawl && !n.racing && !a.boss && a.st !== "actor";
/**
 * Biri öldü. Her üç ölümün yalnızca birinde polis gelir; hangisinde geleceği belli olmaz.
 * Polis zaten peşindeyse yenisi çağrılmaz, kovalamaca uzar. Memurun ölümü sayılmaz, onun yerine de yenisi gelmez.
 */
function killed(n, a, what) {
  n.cry = { t: 28, x: a.x, z: a.z, c: a.k === "c" ? Math.floor(a.i / 5) : -1 };
  if (n.remote || a.k === "p" || n.brawl || n.racing) return;
  n.kills = (n.kills || 0) + 1;
  const l = lawOf(n),
    c = (n.tally ??= { k: 0, at: Math.floor(random() * 3) }),
    call = c.k++ === c.at;
  if (c.k > 2) delete n.tally;
  if (l.h) return void (l.lost = l.age = 0);
  if (!call) return;
  l.h = 1;
  l.lost = l.age = l.sent = 0;
  l.eta = CALL[what] || CALL.bicak;
  l.spot = { x: n.x, z: n.z, dx: 0, dz: 0, at: beat, ride: riding(n) }; // ihbar edilen yer: polis oraya gelir
  const w = n.mob?.find((q) => q.k === "w" && !q.down && ["watch", "shout", "flee"].includes(q.st));
  if (w) say(w, "bagiran", 190, 4);
}

export const free = (x, z, r, from) => !W.blocked(x, z, r) && !W.post(x, z, r, from);

/** Engelin çevresinden dolaşarak yürür. */
export function go(n, a, ang, speed) {
  const s = speed / 60;
  for (const o of [0, 0.5 * a.side, -0.5 * a.side, 1.05 * a.side, -1.05 * a.side, 1.6 * a.side, -1.6 * a.side]) {
    const x = a.x + s * sin(ang + o),
      z = a.z - s * cos(ang + o);
    if (!free(x, z, 0.3, a)) continue;
    a.x = x;
    a.z = z;
    a.a = wrap(a.a + clamp(wrap(ang + o - a.a), -0.16, 0.16));
    a.w = speed;
    if (abs(o) > 1 && random() < 0.01) a.side = -a.side;
    return true;
  }
  a.side = -a.side;
  return false;
}
/** Hedef bir ara sokaktaysa (ya da kendisi içerideyse) önce geçidin ağzına yürür. */
export function way(a, p) {
  const i = W.alleyAt(a.x, a.z),
    j = W.alleyAt(p.x, p.z);
  if (i === j) return p;
  const [x, z] = W.alleys[i >= 0 ? i : j],
    out = i >= 0 ? p : a,
    m = { x: abs(out.x - x + 1.6) < abs(out.x - x - 39.6) ? x - 1.6 : x + 39.6, z: z + 19 };
  // Ağza gelince içeri / dışarı döner; aynı hizada değilse önce kaldırımdan hizaya girer.
  return i < 0 && dist(a, m) < 2.2 ? { x: x + 19, z: m.z } : m;
}
export const face = (a, p, k = 0.2) => (a.a = wrap(a.a + clamp(wrap(toward(a, p) - a.a), -k, k)));

const fighting = (n) => !!n.mob?.some((a) => a.st === "fight" && !a.down);
export const inFight = (n) => fighting(n) || (n.f?.calm ?? 999) < 200;

/** Eldekini değiştirir: yumruk, bıçak, silah. Görenler kaçışır. */
function draw(n) {
  const f = fightOf(n),
    hold = n.knife && W.gunHold?.(n);
  if (n.pistol) n.pistol = false;
  else if (n.knife) ((n.knife = false), (n.pistol = !hold));
  else n.knife = true;
  f.c = -1;
  f.trig = 0;
  // Bıçaktan silaha geçerken arada çığlık kopmasın diye çevre birazdan fark eder.
  f.shew = 20;
  emit("blade", { x: n.x, z: n.z, on: armed(n), gun: n.pistol });
  return hold || "";
}
/** Elindekini cebine koyar. */
export function putAway(n) {
  if (!armed(n)) return;
  n.knife = n.pistol = false;
  if (n.f) n.f.trig = 0;
  emit("blade", { x: n.x, z: n.z, on: false });
}
/** p, oyuncunun elindekini görüyor mu? Arkası dönük olan ve duvarın ardındaki görmez. */
function notices(n, p) {
  const m = mindOf(p);
  if (!sees(m, beat) && !sight(p, n, light)) return false;
  learn(m, n, beat, "göz");
  if (n.pistol) m.gun = beat;
  return true;
}
/** Elinde bıçakla ya da silahla dolaşmak: gören yayalar kaçar, dövüşenlerin çoğu vazgeçer. */
function scare(n, t, r) {
  for (const p of people(n, t, r)) {
    if (p.down || p.k === "p" || p.cover || !notices(n, p)) continue;
    if (p.k === "c") {
      if (p.idle) chat.has("c" + p.i) || (p.i % 5 < 2 && chatter("c" + p.i, armWord(n, "Tayfa"), 170));
      else {
        if (random() < 0.4 && quiet()) say(p, armWord(n, "Tayfa"), 150);
        // silaha yumrukla karşı duran azdır; gözü kara olanlar sipere girip fırsat kollar
        if (n.pistol && !p.boss && !n.brawl && p.st === "fight" && !brave(p) && random() < 0.55) ((p.st = "flee"), (p.t = 0), (p.quit = true), (p.tac = "hide"));
      }
      continue;
    }
    if (p.idle && crowded(n)) continue;
    const a = p.idle ? wake(n, p, "flee") : p;
    if (a.st === "fight" && temper(a.i) === "kavgaci" && random() < (n.pistol ? 0.1 : 0.35)) continue; // gözü kara olan kalır
    a.st = "flee";
    a.t = 0;
    a.pose = "";
    a.tac = n.pistol ? "hide" : ""; // silahtan saklanır, bıçaktan uzaklaşır
    if (random() < 0.6 && quiet(2)) say(a, armWord(n, "Korku"), 150);
  }
}

/** Birinin vurulmasına kendisinin ve çevrenin tepkisi. */
function react(n, a, t) {
  const calm = !["fight", "cop"].includes(a.st);
  if (a.k === "c") {
    const id = Math.floor(a.i / 5);
    if (!n.mob.some((m) => m.k === "c" && m.st === "fight" && Math.floor(m.i / 5) === id)) {
      n.rep ??= [];
      n.rep[id] = max(-3, (n.rep[id] || 0) - 2);
      W.crewPeople(W.crews[id]).forEach((p, j) => {
        const i = id * 5 + j;
        const m = n.mob.find((q) => q.k === "c" && q.i === i) || wake(n, { k: "c", i, ...p }, "fight");
        m.st = "fight";
        m.t = 0;
        m.tac = "";
        m.cd = 50 + j * 45 + random() * 30;
        learn(m.mind, n, beat, "göz"); // vurulan bağırır, ateşin başındakiler dönüp bakar
      });
      const other = n.mob.find((m) => m.k === "c" && m !== a) || a;
      say(other, "tayfa", 170);
      gather(n, people(n, t, 11).filter((p) => p.idle && p.k === "w" && witness(n, p)));
    }
    return;
  }
  if (a.k !== "w" || !calm) return;
  const m = armed(n) ? "korkak" : temper(a.i);
  a.st = m === "korkak" ? "flee" : m === "bagiran" && random() < 0.65 ? "shout" : "fight";
  a.t = 0;
  // Yanındaki arkadaşı da karışır.
  const mates = people(n, t, 9).filter((p) => p.idle && p.k === "w" && witness(n, p));
  const pal = mates.find((p) => W.group(p.i) === W.group(a.i));
  if (pal && temper(pal.i) !== "korkak" && random() < 0.75) say(wake(n, pal, "fight"), "tayfa", 160);
  gather(n, mates.filter((p) => p !== pal));
}
/** Ölümü görenlerden biri bağırır; ölen tayfadansa kendi adamı. Kübra yakındaysa lafını esirgemez. */
function outcry(n) {
  const { x, z, c } = n.cry,
    at = { x, z },
    K = kubraFor(n);
  delete n.cry;
  const who = n.mob.filter((a) => !a.down && !a.dead && (c < 0 ? a.k === "w" : a.k === "c" && Math.floor(a.i / 5) === c) && dist(a, at) < 15).sort((a, b) => dist(a, at) - dist(b, at))[0];
  if (who) say(who, c < 0 ? "olum" : "olumTayfa", 170);
  else if (K && !kubraCool && dist(K, at) < 12) kubraSays("kubraOlum", 180);
}
/** Olaya karışan yaya sayısı sınırlıdır; yerde yatan ölüler sayılmaz. */
const crowded = (n) => n.mob.filter((a) => a.k === "w" && !a.dead).length > 9;
/** Olayı görüyor ya da sesinden duyuyor mu? Yumruk sesi on metreye gider, duvarın ardına pek geçmez. */
const witness = (n, p) => sight(p, n, light) > 0 || hears(p, { x: n.x, z: n.z, r: LOUD.yumruk }) > 0.12;
/** Yakındakiler durup bakar, telefonuyla çeker ya da kaçar. */
function gather(n, crowd) {
  for (const p of crowd.slice(0, 3)) {
    if (crowded(n)) break;
    const w = wake(n, p, temper(p.i) === "korkak" && dist(p, n) < 4 ? "flee" : "watch");
    w.pose = w.st === "watch" && random() < 0.45 ? "film" : "";
    w.cd = 20 + random() * 120;
  }
}

/** Yere serer: [yatay hız, dikey hız, türü], what: neyle. dead ise bir daha kalkmaz. */
function knock(n, a, dir, [s, u, kind], what, dead = false) {
  drop(a);
  noise("düşme", a.x, a.z);
  fling(a, dir, s, u, kind);
  a.vx = (sin(dir) * s) / 60;
  a.vz = (-cos(dir) * s) / 60;
  a.down = a.dd = dead ? 600 : Math.round((a.cut ? 520 : 300) + random() * 170);
  a.hit = a.mt = a.hp = 0;
  a.kos++;
  a.next = null;
  emit("fall", { x: a.x, z: a.z, p: min(1.6, s / 4), dead });
  if (dead) {
    ((a.dead = true), (a.st = "calm"), (a.t = a.sayT = 0), (a.say = -1), (a.pose = a.tac = ""), floor.delete(a));
    const c = a.k === "p" && lawOf(n).cars.find((q) => q.id === a.car);
    if (c) c.men = c.men.filter((j) => j !== a.i % 2); // arabaya dönecek kimse kalmayabilir
    killed(n, a, what);
  }
  const id = a.k === "c" ? Math.floor(a.i / 5) : -1,
    crew = id < 0 ? [] : n.mob.filter((m) => m.k === "c" && Math.floor(m.i / 5) === id);
  if (id >= 0 && !(n.calm?.[id] > 0) && !crew.some((m) => m.st === "fight" && !m.down)) {
    (n.calm ??= [])[id] = crew.some((m) => m.dead) ? 7200 : 3600;
    if (what !== "mermi" && !n.remote) n.crewWins = (n.crewWins || 0) + 1; // silahla dağıtılan kavga görevine sayılmaz
    emit("note", { text: W.crews[id].name + " dağıldı" });
    for (const m of crew) m.quit = true;
  }
  // Arkadaşının bıçakla ya da silahla düştüğünü gören kaçabilir.
  if (!a.cut) return;
  const saw = n.mob.filter((m) => m !== a && !m.down && dist(m, a) < 26 && open(m, a, 1.6, 0.6));
  for (const m of saw) if (m.st === "fight" && random() < 0.4) ((m.st = "flee"), (m.t = 0), (m.tac = n.pistol ? "hide" : ""), drop(m), say(m, m.k === "c" ? armWord(n, "Tayfa") : armWord(n, "Korku"), 150));
  const pal = saw.find((m) => (a.k === "c" ? m.k === "c" : a.k === "p" && m.k === "p"));
  if (pal) report(n, pal, "dustu");
}
/** Bir vuruşun savurması: [yatay hız, dikey hız, türü] */
const THROW = { sol: [2.6, 1.8, 0], sag: [3, 2, 0], kros: [4, 2.6, 0], tekme: [4.6, 2.4, 0], jop: [2.4, 1.4, 0], savur: [2.6, 1.6, 1], capraz: [2.8, 1.7, 1], sapla: [3.3, 1.9, 1], mermi: [4.2, 2.4, 1] };

/** Birine vuruş ya da mermi geldi: canı azalır, sersemler. Dönen: canı bitti mi */
function damage(n, a, what, dmg, dir, y) {
  const m = MOVES[what],
    fatal = m.blade || what === "mermi";
  a.hp -= dmg;
  a.hit = a.hd = what === "mermi" ? 24 : m.stun;
  a.hs = what === "sol" || (what === "mermi" && random() < 0.5) ? -1 : 1;
  a.mt = 0;
  a.a = wrap(dir + PI);
  a.vx = sin(dir) * m.push;
  a.vz = -cos(dir) * m.push;
  a.cut = !!fatal;
  emit("hit", {
    x: a.x,
    z: a.z,
    y: what === "mermi" ? clamp(y, 0.5, 1.7) : what === "tekme" ? 1.08 : m.blade ? 1.25 : 1.5,
    p: what === "mermi" ? 0.9 : dmg / (m.blade ? 34 : 20),
    dir,
    who: a.k + a.i,
    blade: m.blade,
    shot: what === "mermi",
    remote: n.remote,
    hz: groanOf(voiceOf(a.k, a.i)[0]),
  });
  return a.hp <= 0;
}
const fell = (n, a, dir, what) => knock(n, a, dir, THROW[what], what, a.cut && mortal(n, a));

function hurt(n, a, mv, t) {
  const m = MOVES[mv],
    f = n.f,
    dir = toward(n, a);
  f.calm = 0;
  noise("yumruk", a.x, a.z, true);
  if (a.k === "p" && random() < 0.22) {
    emit("block", { x: a.x, z: a.z });
    a.cd = min(a.cd, 12);
    lawOf(n).res = 300;
    return;
  }
  const dmg = m.dmg * (f.counter > 0 ? 1.5 : 1) * (0.86 + random() * 0.28);
  f.counter = 0;
  if (damage(n, a, mv, dmg, dir)) n.downs = (n.downs || 0) + 1;
  struck(n, a, t);
  if (a.hp <= 0) return fell(n, a, dir, mv);
  if (a.k !== "p" && (random() < 0.72 || a.say < 0) && !midWord(a)) say(a, a.st === "flee" ? "korku" : a.st === "shout" ? "bagiran" : "kizgin", 125);
}
/** Vurulan ve çevresi ne yapar? n vuran kişidir: biz ya da arkadaşımız. */
function struck(n, a, t) {
  if (a.k !== "p") return react(n, a, t);
  provoke(n, a);
  if (random() < 0.6 && !midWord(a)) say(a, "polis", 130, 6);
}
/** Memura el kalktı: karşılık verir, gitmekte olan döner. Yeni ekip çağrılmaz, olanlarla uğraşırsın. */
function provoke(n, a) {
  a.st = "cop";
  if (n.remote) return;
  const l = lawOf(n);
  l.res = 500;
  l.lost = l.age = 0;
  if (l.h) return;
  l.h = l.sent = 1;
  for (const b of n.mob) if (b.k === "p" && b.st === "leave") b.st = "cop";
}

/** Oyuncunun vuruşu tam isabet anında. */
function strike(n, mv, t, peers) {
  const m = MOVES[mv];
  let best = null,
    bd = m.reach;
  for (const p of around(n, peers, t, 3)) {
    if (p.down) continue;
    const d = dist(n, p);
    if (d < bd && (abs(wrap(toward(n, p) - n.a)) < 1.2 || d < 0.7)) ((best = p), (bd = d));
  }
  const K = kubraFor(n);
  if (!best && K && dist(n, K) < m.reach && abs(wrap(toward(n, K) - n.a)) < 1.2) return kubraSays("kubraKizgin", 170);
  if (best?.of) return hitAway(n, best, mv, m.dmg * (n.f.counter > 0 ? 1.5 : 1) * (0.86 + random() * 0.28), toward(n, best));
  if (best) return hurt(n, best.idle ? wake(n, best, "calm") : best, mv, t);
  const pal = peers.find((p) => !riding(p) && dist(n, p) < m.reach && abs(wrap(toward(n, p) - n.a)) < 1.2);
  if (pal) {
    n.atk = { to: pal.tag, n: ((n.atk?.n || 0) % 1e6) + 1, m: mv };
    emit("hit", { x: pal.x, z: pal.z, y: 1.45, p: m.dmg / 20, dir: toward(n, pal), blade: m.blade, clean: pal.style === 15, hz: groanOf(heroVoice(pal.style || 0)) });
  }
}

// --- Silah ---
const gunOf = (n) => W.guns[n.gun === 1 ? 1 : 0];
/** Yer değiştiren engeller: ekip arabaları, trafik, bizim ve arkadaşlarımızın arabaları. Işınlar ve siper arayanlar bunları da hesaba katar. */
function moversNear(n, peers, t) {
  const out = [],
    add = (x, z, a, moving, id = -1, [size, h] = []) => hypot(x - n.x, z - n.z) < RANGE + 5 && out.push(Object.assign(carBox(x, z, a, size, h), { v: moving, id }));
  for (const p of [n, ...peers]) {
    for (const c of p.law?.cars || []) add(c.x, c.z, c.a, abs(c.v) > 0.2);
    if (p.park?.car && !p.ride) add(p.park.x, p.park.z, p.park.a, abs(p.park.v || 0) > 0.2);
    if (p !== n && p.ride && isCar(p.b)) add(p.x, p.z, p.a, true);
  }
  if (t != null && (armed(n) || n.mob.length))
    for (let i = 0; i < W.cars; i++) {
      const c = W.trafficAt(i, t);
      add(c[0], c[1], c[3] ?? 0, true, i, W.carSize(i));
    }
  return out;
}
/**
 * Ekranın ortasındaki noktanın gösterdiği yer. n.f.ray kameradan çıkan ışındır (yükseklikler oyuncunun bastığı yere göre).
 * Mermi, hem gözün hem namlunun önü açıksa birine değer; duvarın, direğin, ağacın, arabanın arkasındaki vurulmaz.
 * Dönen: { x, y, z, a: oraya bakan açı, on: vurulan kişi, head, kind: "man" | "pal" | "kubra" | "car" | "wall" | "ground" | "air" }
 */
export function aimAt(n, t, peers = []) {
  const r = n.f?.ray;
  if (!r) return null;
  const h = hypot(r.dx, r.dz) || 1e-6,
    ux = r.dx / h,
    uz = r.dz / h,
    up = r.dy / h,
    s0 = (n.x - r.x) * ux + (n.z - r.z) * uz + 0.35, // kamera arkada: ışın oyuncunun hizasından başlar
    eye = { x: r.x + ux * s0, y: r.y + up * s0, z: r.z + uz * s0 },
    m = { x: n.x + 0.22 * cos(n.a), z: n.z + 0.22 * sin(n.a) },
    found = [],
    // Işının yüksekliği oyuncunun bastığı yere göredir; her noktada oranın kendi yerine göre söylenir.
    own = elevation(n.x, n.z),
    over = (x, z, y) => y + own - elevation(x, z);
  const look2 = (p, kind) => {
    const s = (p.x - r.x) * ux + (p.z - r.z) * uz,
      far = s - s0;
    if (far < 0.15 || far > RANGE) return;
    const side = (p.x - r.x) * uz - (p.z - r.z) * ux,
      y = over(p.x, p.z, r.y + up * s);
    // Uzaktaki hedefte nokta biraz yardım eder: telefonda parmakla nişan alınıyor.
    if (abs(side) > 0.3 + min(0.34, far * 0.013) || y < -0.25 || y > (p.low ? 1.18 : 1.95) + min(0.3, far * 0.01)) return; // çömelenin üstünden geçer
    // değeceği yer: gövdesinin noktaya en yakın yanı
    const k = clamp(side, -0.22, 0.22);
    found.push({ s, on: p, kind, x: p.x - uz * k, z: p.z + ux * k, y: clamp(y, 0.2, p.low ? 1.05 : 1.72) });
  };
  for (const p of around(n, peers, t, RANGE)) if (!p.down && p.st !== "actor") look2(p, "man");
  for (const p of peers) if (!riding(p) && !p.f?.down) look2(p, "pal");
  const K = kubraFor(n);
  if (K) look2(K, "kubra");
  const hit = found.sort((p, q) => p.s - q.s).find((q) => castShot(eye.x, eye.z, over(eye.x, eye.z, eye.y), q.x, q.z, q.y) >= 1 && castShot(m.x, m.z, BARREL, q.x, q.z, q.y) >= 1);
  if (hit) return { x: hit.x, y: hit.y, z: hit.z, a: atan2(hit.x - n.x, n.z - hit.z), on: hit.on, kind: hit.kind, head: hit.y > (hit.on.low ? 0.78 : 1.52), car: -1 };
  // Kimseye değmiyor: önüne çıkan ilk şey yer, duvar, eşya ya da arabadır. Alçak olanların üstünden geçer.
  let end = s0 + RANGE,
    kind = "air",
    car = -1;
  // Yokuşta yerin nerede kestiğini ışının kendisi bulur.
  if (up < 0 && !own && s0 - eye.y / up < end) ((end = s0 - eye.y / up), (kind = "ground"));
  const q = { x: r.x + ux * end, y: r.y + up * end, z: r.z + uz * end };
  // Önce gözün gördüğü yer bulunur, sonra namludan oraya giden yol: köşede mermi önündeki duvara çarpar.
  for (const o of [eye, { ...m, y: BARREL }]) {
    const k = castShot(o.x, o.z, over(o.x, o.z, o.y), q.x, q.z, over(q.x, q.z, q.y));
    if (k >= 1) continue;
    ((q.x = o.x + (q.x - o.x) * k), (q.y = o.y + (q.y - o.y) * k), (q.z = o.z + (q.z - o.z) * k));
    const stop = lastHit();
    ((kind = stop.kind === "araba" ? "car" : stop.kind === "yer" ? "ground" : "wall"), (car = stop.id ?? -1));
  }
  return { x: q.x, y: max(0.02, over(q.x, q.z, q.y)), z: q.z, a: atan2(q.x - n.x, n.z - q.z), on: null, kind, head: false, car };
}
/** Namlunun yüksekliği */
const BARREL = 1.44;
/** Merminin gücü */
const force = (n, head) => POWER[n.gun === 1 ? 1 : 0] * (head ? 2.1 : 1) * (0.88 + random() * 0.24);
/** Tetik: mermi, gürültüsü ve görenler. */
function shoot(n, t, peers) {
  const f = fightOf(n),
    g = gunOf(n),
    q = aimAt(n, t, peers);
  if (!q || f.wait > 0 || f.load > 0 || f.down || f.hit > 8) return;
  f.ammo = (f.ammo ?? g.capacity) - 1;
  f.wait = Math.round(g.delay * 60);
  f.shotAt = f.tick;
  f.calm = 0;
  n.a = q.a;
  n.shots = (n.shots || 0) + 1;
  const m = { x: n.x + 0.62 * sin(n.a) + 0.16 * cos(n.a), y: BARREL, z: n.z - 0.62 * cos(n.a) + 0.16 * sin(n.a) };
  n.sh = [((n.sh?.[0] || 0) % 1e6) + 1, q.x, q.y, q.z];
  emit("shot", { ...m, tx: q.x, ty: q.y, tz: q.z, on: q.kind, gun: n.gun === 1 ? 1 : 0, me: true, car: q.car });
  if (f.ammo <= 0) reload(n);
  noise("silah", n.x, n.z, true);
  if (q.kind === "man") q.on.of ? hitAway(n, q.on, "mermi", force(n, q.head), q.a, { y: q.y }) : shot(n, q.on.idle ? wake(n, q.on, "calm") : q.on, q, t);
  else if (q.kind === "kubra") kubraSays("kubraSilah", 170, false, 2);
  else if (q.kind === "pal") n.atk = { to: q.on.tag, n: ((n.atk?.n || 0) % 1e6) + 1, m: "mermi" };
  gunshot(n, t);
  pinDown(n, m, q);
}
function reload(n) {
  const f = fightOf(n);
  if (f.load > 0) return;
  f.load = Math.round(gunOf(n).load * 60);
  noise("şarjör", n.x, n.z, true); // yakındaki duyar: "şarjör değiştiriyor!"
  emit("load", { x: n.x, z: n.z });
}
/** Mermi birine değdi. */
function shot(n, a, q) {
  damage(n, a, "mermi", force(n, q.head), q.a, q.y);
  underFire(n, a);
  if (a.hp <= 0) return fell(n, a, q.a, "mermi");
  if (a.k === "c" && random() < 0.6) report(n, a, "vuruldum");
  else if (a.k !== "p" && !midWord(a)) say(a, a.k === "c" ? "kizgin" : "korku", 125);
}
/** Kurşun yiyen ve çevresi: tayfa dağılıp siper alır, gözü kara olanı oradan fırsat kollar; yaya kaçar, polis karşılık verir. */
function underFire(n, a) {
  if (a.k === "p") return provoke(n, a);
  if (a.k === "w") return void ((a.st = "flee"), (a.t = 0), (a.pose = ""), (a.tac = "hide"));
  const id = Math.floor(a.i / 5);
  n.rep ??= [];
  n.rep[id] = -3;
  W.crewPeople(W.crews[id]).forEach((p, j) => {
    const i = id * 5 + j;
    if (n.mob.some((m) => m.k === "c" && m.i === i)) return;
    const m = wake(n, { k: "c", i, ...p }, brave({ k: "c", i }) ? "fight" : "flee");
    m.quit = m.st === "flee";
    m.tac = m.quit ? "hide" : "";
    m.cd = 60 + j * 40;
    learn(m.mind, n, beat, "göz");
    m.mind.shot = m.mind.gun = beat;
  });
  if (!["fight", "flee"].includes(a.st)) a.st = "fight";
  a.mind.shot = beat;
  const other = n.mob.find((m) => m.k === "c" && m !== a && !m.down);
  if (other) say(other, "silahTayfa", 170);
}
/** Polisin atışı: uzaksan ve hareket ediyorsan ıskalar. parts: açıkta kalan yerlerin (tactics.js, exposed); az yerin açıktaysa vurulman zordur. */
export function copShot(n, a, P, d, parts) {
  const move = abs(n.v) > 4 ? 0.45 : abs(n.v) > 1 ? 0.7 : 1,
    hit = random() < clamp(0.66 - d * 0.024, 0.16, 0.6) * move * [0, 0.35, 0.65, 1][parts.length],
    dir = toward(a, P);
  noise("silah", a.x, a.z);
  let q = parts[Math.floor(random() * parts.length)],
    on = "man";
  if (!hit) {
    // yanından geçer, yolundaki ilk şeye çarpar
    const off = (random() < 0.5 ? -1 : 1) * (0.5 + random() * 0.7),
      k = d + 9;
    q = { x: a.x + k * sin(dir) + off * cos(dir), y: 0.9 + random(), z: a.z - k * cos(dir) + off * sin(dir) };
    const u = castShot(a.x, a.z, MUZZLE, q.x, q.z, q.y);
    on = u >= 1 ? "air" : lastHit().kind === "araba" ? "car" : "wall";
    if (u < 1) {
      const from = MUZZLE + elevation(a.x, a.z),
        y = from + (q.y + elevation(q.x, q.z) - from) * u;
      q = { x: a.x + (q.x - a.x) * u, z: a.z + (q.z - a.z) * u };
      q.y = y - elevation(q.x, q.z);
    }
  }
  emit("shot", { x: a.x + 0.6 * sin(dir) + 0.16 * cos(dir), y: BARREL, z: a.z - 0.6 * cos(dir) + 0.16 * sin(dir), tx: q.x, ty: q.y, tz: q.z, gun: 0, on, who: a.k + a.i });
  if (hit) take(n, a, "mermi", 0.5);
  else if (n.remote) tellHit(n.me, n.tag, "", a.i, "mermi", 0, dir); // ıskalayan mermiyi de görsün
}

// --- Arkadaşlarla ortak dövüş ---
// Herkes kendi yanındakilerin canını kendisi tutar. Arkadaşımızın karşısındakine vurunca isabeti ona bildiririz; o uygular.
// Bizimkilerden biri arkadaşımıza dönmüşse (a.foe) onun vuruşu da arkadaşımıza aynı yolla gider.
let hitNo = Math.floor(Date.now() / 100) % 1e9; // yeniden bağlanınca da artarak gider
/** k: "" oyuncunun kendisine, değilse vurulanın türü. dmg 0: ıska. s: çarpan aracın hızı, y: isabetin yüksekliği */
function tellHit(n, to, k, i, m, dmg, dir, { s = 0, y = 1.3 } = {}) {
  n.hits = [...(n.hits || []).slice(-5), { id: ++hitNo, to, k, i, m, dmg: Math.round(dmg), dir: wrap(dir), s, y }];
  n.hitAt = beat;
}
/** Arkadaşımızın karşısındakine vurduk. Devirdiğimizi biz sayarız: öldürdüysek ihbar bize gelir, arkadaşımıza değil. */
function hitAway(n, p, what, dmg, dir, o = {}) {
  const m = MOVES[what],
    ran = what === "araba";
  n.f.counter = 0;
  tellHit(n, p.of, p.k, p.i, what, dmg, dir, o);
  emit("hit", { x: p.x, z: p.z, y: o.y ?? (what === "tekme" ? 1.08 : 1.4), p: ran ? 1.6 : what === "mermi" ? 0.9 : dmg / 20, dir, blade: m.blade, shot: what === "mermi", car: ran, hz: ran ? 0 : groanOf(voiceOf(p.k, p.i)[0]) });
  if (!ran && dmg < p.hp) return;
  downed.set(p.of + p.k + p.i, beat);
  if (downed.size > 30) downed.delete(downed.keys().next().value);
  if (ran ? o.s >= DEADLY : m.blade || what === "mermi") killed(n, p, what);
  else if (!ran) n.downs = (n.downs || 0) + 1;
}
const guests = new Map();
/** Arkadaşımız, bizim yanımızdakilerin gözünden: yeri ve elindeki onun, çevre bizim. { n, T: gördükleri, light } */
function guest(n, p) {
  let g = guests.get(p.tag);
  if (g?.at !== beat) {
    const q = { ...p, f: p.f || {}, mob: n.mob, law: lawOf(n), rep: [], calm: (n.calm ??= []), kp: null, brawl: false, racing: false, remote: true, me: n };
    guests.set(p.tag, (g = { at: beat, n: q, T: seenAs(p), light: lightAt(p) }));
  }
  return g;
}
/** a bir arkadaşımıza dönmüşse onu verir; arkadaş düştüyse, uzaklaştıysa ya da çoktan bıraktıysa yeniden bize bakar. */
function foeOf(n, a) {
  const p = pals.find((q) => q.tag === a.foe);
  if (p && !p.f?.down && !indoors(p) && dist(p, a) < 48 && beat - a.foeAt < (armed(p) ? 2400 : 900)) return guest(n, p);
  const spot = lawOf(n).spot;
  drop(a);
  a.foe = a.hunt = null;
  a.pose = a.tac = "";
  a.mind = newMind();
  if (a.st === "cop") spot && learn(a.mind, spot, spot.at, "haber");
  else if (a.st === "fight") ((a.st = "back"), (a.t = 0), (a.angry = true));
  return null;
}
/** Vurulan, vuran arkadaşımıza döner (q: guest). İki memur varsa biri ona, öteki bize bakar. */
function turnTo(q, a) {
  if (a.down || a.boss || a.st === "actor") return;
  if (a.foe !== q.tag) {
    const mate = a.k === "p" && q.mob.find((b) => b !== a && b.k === "p" && !b.down && b.foe === q.tag);
    if (mate && lawOf(q).h) return void (mate.foeAt = beat);
    drop(a);
    a.foe = q.tag;
    a.hunt = null;
    a.lost = a.blank = 0;
    a.mind = newMind();
  }
  a.foeAt = beat;
  learn(a.mind, q, beat, "göz");
  if (q.pistol) a.mind.gun = a.mind.shot = beat;
}
const heard = new Map(); // etiket -> [arkadaşın son işlenen vuruşu, son atışı]
/** Arkadaşlarımızın bizimkilere ve bize vuruşları, bizimkilerin yakınına ateşi. */
function fromFriends(n, t, myTag) {
  if (n.hits && beat - n.hitAt > 200) delete n.hits;
  for (const p of pals) {
    const last = heard.get(p.tag),
      hits = p.hits || [],
      seq = p.sh?.[0] ?? 0;
    heard.set(p.tag, [hits.reduce((v, h) => max(v, h.id), last?.[0] ?? 0), seq]);
    if (!last) continue; // yeni gelenin eski vuruşları sayılmaz
    const q = guest(n, p).n;
    if (seq && seq !== last[1]) friendShot(q, p.sh);
    for (const h of hits) {
      if (h.id <= last[0] || h.to !== myTag) continue;
      const a = h.k && n.mob.find((b) => b.k === h.k && b.i === h.i && !b.down);
      if (!h.k) hitMe(n, p, h);
      else if (a && a.st !== "actor" && dist(a, p) < (h.m === "mermi" ? RANGE + 6 : 8)) hitBy(q, a, h, t);
    }
  }
  if (heard.size > 12) for (const k of heard.keys()) pals.some((p) => p.tag === k) || heard.delete(k);
}
/** Arkadaşımız bizim karşımızdakine vurdu. */
function hitBy(q, a, h, t) {
  turnTo(q, a);
  if (h.m === "araba") return runOver(q, a, h.dir, h.s);
  damage(q, a, h.m, h.dmg, h.dir, h.y);
  h.m === "mermi" ? underFire(q, a) : struck(q, a, t);
  if (a.hp <= 0) fell(q, a, h.dir, h.m);
}
/** Arkadaşımızın yanındakilerden biri bize vurdu ya da ateş etti. */
function hitMe(n, p, h) {
  const from = { i: h.i, x: n.x - sin(h.dir), z: n.z + cos(h.dir) },
    a = p.mob?.find((b) => b.i === h.i && b.st === "cop");
  if (h.m === "mermi") {
    const off = h.dmg ? 0 : random() < 0.5 ? -0.8 : 0.8,
      far = h.dmg ? 0 : 7,
      o = a || { x: n.x - 12 * sin(h.dir), z: n.z + 12 * cos(h.dir) };
    emit("shot", { x: o.x + 0.6 * sin(h.dir), y: BARREL, z: o.z - 0.6 * cos(h.dir), tx: n.x + off * cos(h.dir) + far * sin(h.dir), ty: 1.2, tz: n.z + off * sin(h.dir) - far * cos(h.dir), gun: 0, on: h.dmg ? "man" : "air" });
  }
  if (h.dmg) take(n, from, h.m, h.dmg / MOVES[h.m].dmg);
}
/** Arkadaşımız ateş etti: yanından mermi geçen memur ona döner, olayı izleyen yaya kaçar. */
function friendShot(q, [, x, , z]) {
  noise("silah", q.x, q.z);
  for (const a of pinDown(q, q, { x, z })) if (a.k === "p" && a.st === "cop") turnTo(q, a);
  for (const a of q.mob)
    if (!a.down && a.k === "w" && ["watch", "shout", "calm", "back"].includes(a.st) && dist(a, q) < 40 && hears(a, { x: q.x, z: q.z, r: LOUD.silah })) ((a.st = "flee"), (a.t = 0), (a.pose = ""), (a.tac = "hide"), (a.mind.shot = beat));
}

const near = (n, list) => list.filter((p) => !p.down).sort((p, q) => dist(p, n) - dist(q, n))[0];

/** Kavga ve selam düğmeleri. Bu ad bir sokak hareketi değilse null döner. */
export function playerMove(n, name, t, peers = []) {
  if (!["selam", "vur", "sol", "sag", "tekme", "gard", "gard0", "siyir", "silah", "vur0"].includes(name)) return null;
  const f = fightOf(n);
  if (name === "gard0") return (f.g = 0), "";
  if (name === "vur0") return (f.trig = 0), "";
  if (riding(n)) return "Önce araçtan in";
  if (indoors(n)) return "İçeride olmaz";
  if (f.down || n.dead) return "";
  if (name === "selam") return greet(n, t);
  if (name === "gard") return (f.g = 1), "";
  if (name === "silah") return f.mt || f.hit ? "" : draw(n);
  if (name === "vur" && n.pistol) return (f.trig = 1), shoot(n, t, peers), "";
  if (f.hit > 6) return "";
  if (f.mt > 7) return (f.q = name), "";
  f.q = "";
  let mv = name;
  if (name === "siyir") {
    if (f.mt || f.tick - (f.dodged || -99) < 34) return "";
    f.dodged = f.tick;
    f.safe = 19;
    const foe = near(n, around(n, peers, t, 3.5)),
      ang = foe ? toward(n, foe) + (foe.side || 1) * 1.75 : n.a + 1.6;
    f.px = sin(ang) * 0.1;
    f.pz = -cos(ang) * 0.1;
    emit("whoosh", { x: n.x, z: n.z, p: 0.5 });
  } else {
    if (name !== "tekme") {
      f.c = f.tick - f.last < (n.knife ? 64 : 52) ? (f.c + 1) % 3 : 0;
      mv = (n.knife ? BLADE : COMBO)[f.c];
      f.last = f.tick;
    }
    // Yakındaki hedefe dön ve bir adım at.
    let foe = near(n, around(n, peers, t, 3.1));
    const pal = peers.filter((p) => !riding(p) && dist(p, n) < 2.6).sort((p, q) => dist(p, n) - dist(q, n))[0];
    if (pal && (!foe || dist(pal, n) < dist(foe, n))) foe = pal;
    if (foe) {
      const d = dist(n, foe);
      n.a = toward(n, foe);
      const s = clamp(d - 1.05, 0, 1.05) / 11;
      f.px += sin(n.a) * s;
      f.pz -= cos(n.a) * s;
    }
    emit("whoosh", { x: n.x, z: n.z, p: name === "tekme" ? 1 : 0.7 });
  }
  f.mv = mv;
  f.mt = f.md = MOVES[mv].d;
  return "";
}

function greet(n, t) {
  const p = near(n, people(n, t, 4.2)),
    K = kubraFor(n);
  if (K && dist(n, K) < 4.2 && (!p || dist(n, K) < dist(n, p))) {
    n.wave = 90;
    n.kubra = min(3, (n.kubra || 0) + 1);
    kubraSays("kubraSelam", 190, true, n.kubra - 1);
    return "";
  }
  if (!p) return "Biraz yaklaş";
  n.wave = 90;
  if (p.k === "c") {
    const id = Math.floor(p.i / 5);
    if (!p.idle) return "Şu an hiç havalarında değiller";
    n.rep ??= [];
    if (n.street?.id === id && n.street.hello) return "Zaten selam verdin";
    n.rep[id] = min(3, (n.rep[id] || 0) + 1);
    if (n.street) n.street.hello = true;
    chatter("c" + p.i, "tayfaSelam", 190, true, n.rep[id] > 1 ? linesOf("tayfaSelam", [4, 5], [6]) : linesOf("tayfaSelam", [3], [7]));
    if (n.rep[id] > 1) n.life = min(100, (n.life ?? 100) + 25);
    return "";
  }
  if (p.idle) {
    chatter("w" + p.i, "selam", 170, true);
    if (n.lastHello !== p.i) ((n.lastHello = p.i), (n.hellos = (n.hellos || 0) + 1));
  } else if (p.st === "cop") say(p, "polis", 150);
  else if (p.k === "p") say(p, "polisGitti", 150, 2);
  else if (p.st === "watch" || p.st === "back") say(p, p.angry ? "kacti" : p.k === "c" ? "tayfaSelam" : "selam", 150);
  else say(p, "kizgin", 140);
  return "";
}

// --- Kübra: parkın köşesinde, kendi motorunun yanında durur. Kavgaya girmez ama lafını esirgemez. ---
/** Kübra şu an nerede: parkta, bıraktığın yerde ya da hiçbir yerde (yanında gidiyor, başkasıyla, sen osun). */
export const kubraFor = (n) => (n.style === 15 || n.kgone || n.kp?.on ? null : n.kp || W.kubra);
let kubraCool = 0,
  kubraNear = false;
export function kubraSays(group, ticks = 180, wave = false, i = -1) {
  chatter("k0", group, ticks, wave, i);
  kubraCool = 420;
}
function stepKubra(n) {
  const K = kubraFor(n);
  if (!K) return;
  if (kubraCool > 0) kubraCool--;
  const d = dist(n, K);
  if (d > 9) kubraNear = false;
  if (n.ride && abs(n.v) > 4 && d < 2.1 && kubraCool < 200) return kubraSays("kubraKizgin", 160, false, 2);
  if (d > 4 || kubraNear || kubraCool || K.walk || K.wait || (riding(n) && abs(n.v) > 2) || !quiet()) return;
  kubraNear = true;
  if (n.pistol) kubraSays("kubraSilah", 180, false, random() < 0.5 ? 0 : 1);
  else if (n.knife) kubraSays("kubraBicak");
  else kubraSays("kubra", 200, false, n.kubra ? linesOf("kubra", [3, 4, 5], [1, 2, 3, 4]) : linesOf("kubra", [0, 1, 2], [0]));
}

/** Oyuncu savrulup yere düşer. */
function throwMe(n, dir, [s, u, kind], ticks) {
  const f = fightOf(n);
  fling(f, dir, s, u, kind);
  f.px = (sin(dir) * s) / 60;
  f.pz = (-cos(dir) * s) / 60;
  f.down = f.dd = ticks;
  f.mt = f.hit = f.g = f.trig = 0;
  f.q = "";
}
/** Giderken araçtan inen, aracın hızıyla yuvarlanır. Canı pek az gider, bundan ölünmez. */
export function tumble(n, v, a) {
  const f = fightOf(n),
    s = abs(v),
    dir = v < 0 ? a + PI : a;
  throwMe(n, dir, [s, clamp(1.1 + s * 0.05, 1.2, 3), 3], Math.round(110 + 38 * Math.log(max(1, s))));
  f.dmg = Math.round(min(7, 2 + 0.12 * s));
  f.flash = 45;
  n.life = max(1, (n.life ?? 100) - f.dmg);
  noise("düşme", n.x, n.z, true);
  emit("fall", { x: n.x, z: n.z, p: 0.6 + min(1, s / 25), me: true, dir, roll: true, clean: n.style === 15, hz: groanOf(heroVoice(n.style || 0)) });
}
/** Bir vuruş oyuncuya geldi. Uzaktaki arkadaşımızaysa ona bildirilir. */
function take(n, from, mv, scale) {
  const m = MOVES[mv],
    dir = toward(from, n);
  if (n.remote) return tellHit(n.me, n.tag, "", from.i, mv, m.dmg * scale, dir);
  const f = fightOf(n);
  if (f.down || n.dead || riding(n)) return;
  f.calm = 0;
  if (f.safe > 0) {
    f.counter = 55;
    n.dodges = (n.dodges || 0) + 1;
    emit("dodge", { x: n.x, z: n.z });
    return;
  }
  let dmg = m.dmg * scale * (0.85 + random() * 0.3);
  const guard = f.g && abs(wrap(toward(n, from) - n.a)) < 1.9;
  if (guard) {
    dmg *= 0.16;
    emit("block", { x: n.x, z: n.z });
    f.px += sin(dir) * 0.02;
    f.pz -= cos(dir) * 0.02;
  } else {
    f.hit = f.hd = Math.round(m.stun * 0.72);
    f.hs = random() < 0.5 ? -1 : 1;
    f.mt = 0;
    f.q = "";
    f.px += sin(dir) * m.push * 0.8;
    f.pz -= cos(dir) * m.push * 0.8;
    const wound = mv === "mermi" ? "mermi" : m.blade ? "bıçak" : "";
    emit("hurt", { x: n.x, z: n.z, y: 1.45, p: dmg / 10, dir, wound, clean: n.style === 15, hz: groanOf(heroVoice(n.style || 0)) });
  }
  f.dmg = max(1, Math.round(dmg));
  f.flash = 45;
  n.life = max(0, (n.life ?? 100) - f.dmg);
  if (n.life) return;
  // Canı bitti. Jopla ve hikâyenin kavgasında düşen bayılır, sonra kalkar; ötekilerde ölür.
  const dead = mv !== "jop" && !n.brawl && !n.racing;
  throwMe(n, dir, THROW[mv] || THROW.sag, dead ? 600 : 260);
  if (dead) ((n.dead = { t: 0 }), (f.dead = true));
  emit("fall", { x: n.x, z: n.z, p: 1, me: true, dir, dead, wound: mv === "mermi" || !!m.blade, clean: n.style === 15 });
  for (const a of n.mob || [])
    if (a.st === "fight" && !a.foe) ((a.st = "back"), (a.t = 0), (a.angry = true), random() < 0.6 && quiet() && say(a, "yendi", 190));
}
/** Ölümden sonra: ekran kararır, hastanenin önünde sapasağlam uyanır. Peşindekiler dağılmış, elindeki cebine girmiştir. */
function stepDeath(n) {
  if (++n.dead.t === WAKE_UP) {
    const s = W.hospital;
    ((n.x = s.x), (n.z = s.z), (n.a = s.a), (n.v = 0));
    delete n.door;
    n.life = 100;
    n.f = fresh();
    n.knife = n.pistol = false;
    n.deaths = (n.deaths || 0) + 1;
    clearOut(n);
    n.law = Object.assign(lawless(), { cars: n.law.cars });
    emit("woke", {});
  } else if (n.dead.t > WAKE_UP + 100) delete n.dead;
}
export const WAKE_UP = 230;
/** Oyuncu başka yere götürüldü: çevresindekiler dağılır. Arkadaşımızın gözünün önündekiler kaybolmaz, yürüyüp gider. */
function clearOut(n) {
  const kept = (o) => pals.some((p) => dist(p, o) < 45);
  n.mob = n.mob.filter(kept);
  for (const a of n.mob) if (!a.down && !a.foe) (drop(a), (a.pose = ""), (a.st = a.k === "p" ? "leave" : "back"), (a.t = 0));
  lawOf(n).cars = lawOf(n).cars.filter(kept);
}

function giveUp(n, a, mute = false) {
  drop(a);
  a.hunt = null;
  a.lost = a.look = 0;
  a.tac = a.pose = "";
  a.st = "back";
  a.t = 0;
  a.angry = true;
  if (!mute && random() < 0.75 && quiet()) say(a, "kacti", 190);
}

/** Ölen öylece yatar. Kendisini de, yeniden belireceği yeri de kimse görmüyorken kaldırılır. */
function lieDead(n, a, t) {
  if (a.down > LYING) a.down--;
  if (a.t % 30 || a.t < (n.mob.filter((b) => b.dead).length > 6 ? 600 : 1600) || !unseen(a.x, a.z)) return;
  const h = a.k === "w" && W.walkerAt(a.i, t);
  if (!h || unseen(h[0], h[1])) a.gone = true;
}
function stepPerson(n, a, t, P, hidden) {
  a.t++;
  const her = a.vs && a.st === "fight" && ally(n); // hikâyede Kübra'ya saldıran
  if (her) P = her;
  if (a.sayT > 0) a.sayT--;
  if (a.next) takeTurn(a);
  if (a.cd > 0) a.cd--;
  if (a.vx || a.vz) drift(a, a, "vx", "vz", 0.3);
  a.w = 0;
  if (a.pose === "dash") a.pose = ""; // koşusu sürüyorsa toCover yeniden yazar
  const d = dist(a, P),
    m = a.mind,
    tale = her || n.brawl; // hikâyenin kavgasında herkes karşısındakini bilir
  if (a.dead) return lieDead(n, a, t);
  if (a.down) {
    if (a.dd - a.down === 80 && a.k !== "p") say(a, a.ran ? "ezildi" : "yerde", 150);
    if (!--a.down) {
      a.hp = HP[a.k] * 0.55;
      a.t = 0;
      if (a.boss) ((a.st = "actor"), (a.hp = 24)); // hikâyenin kişisi kaçmaz, konuşmak için kalkar
      else if (a.k === "p") a.st = "cop";
      else if (a.quit || a.k === "c") a.st = "flee";
      else if (a.ran) ((a.st = "shout"), (a.ran = 0));
      else a.st = temper(a.i) === "kavgaci" && a.kos < 2 && d < 8 ? "fight" : "flee";
    }
    return;
  }
  if (a.hit) return void a.hit--;
  if (a.mt) {
    a.mt--;
    const k = MOVES[a.mv];
    face(a, P, 0.09);
    if (a.md - a.mt === k.at + 7 && !hidden) {
      if (her) d < k.reach + 0.12 && allyHurt(n, her, a, a.mv);
      else if (d < k.reach + 0.12) take(n, a, a.mv, a.k === "p" ? 0.9 : a.k === "c" ? 0.56 : 0.62);
      else emit("whoosh", { x: a.x, z: a.z, p: 0.5 });
    }
    return;
  }
  if (a.st === "fight") {
    const known = tale || sees(m, beat),
      shot = !tale && a.k === "c" && underGun(n, a);
    // Uzaklaştığını görürse bırakır; göremiyorsa uzakta olduğunu da bilmez, arar.
    if (n.f?.down || hidden || (riding(n) && abs(n.v) > 2) || d > (known ? (tale ? 13 : a.k === "c" ? 22 : 15) : 60)) return giveUp(n, a, shot);
    if (a.quit || (a.hp < 15 && a.k === "w" && random() < 0.012)) {
      a.st = "flee";
      a.t = 0;
      return say(a, "korku", 130);
    }
    if (shot) {
      if (dodgeFire(n, a, P, d)) return;
    } else if (a.cover) drop(a);
    if (!known) {
      // köşeyi döndün, artık görmüyor: son gördüğü yere gider, çevreye bakar, bulamazsa vazgeçer
      if (hunt(n, a, a.lost && beat - a.lost < 200 ? PACE.fight : PACE.ara) < (a.k === "c" ? 560 : 260)) return;
      if (a.k === "c") report(n, a, "vazgec");
      return giveUp(n, a, a.k === "c");
    }
    if (a.pose === "look") a.pose = "";
    a.look = 0;
    const rank = n.mob.filter((b) => b !== a && b.st === "fight" && !b.down && !b.cover && !b.vs === !a.vs && dist(b, P) < d).length,
      front = rank < 2;
    if (a.rush > 0) a.rush--;
    // Bıçağa karşı uzaktan dolanır, arada bir atılır.
    const wary = armed(n) && !a.rush,
      want = wary ? 2.7 + (rank % 3) * 0.5 : front ? 1.12 : 2.6 + (rank % 3) * 0.35;
    if (wary && front && a.cd <= 0 && random() < 0.012) a.rush = 75;
    if (d > want + 0.2) go(n, a, toward(a, path(a, way(a, P))), d > 4 ? PACE.fight : d > 2 ? 2 : 1.7);
    else {
      face(a, P);
      if (wary && d < 2.2) {
        const g = a.a;
        go(n, a, toward(P, a), 1.8);
        a.a = g;
      } else if (!front || wary) {
        go(n, a, toward(a, way(a, P)) + 1.5 * a.side, 0.9);
        face(a, P, 1);
        if (random() < 0.004 && quiet()) say(a, a.k !== "c" ? "kizgin" : armed(n) ? armWord(n, "Tayfa") : "tayfa", 130);
      } else if (d < 0.78) {
        const g = a.a;
        go(n, a, toward(P, a), 1.4);
        a.a = g;
      } else if (a.cd <= 0 && !riding(n)) {
        const r = random();
        a.mv = r < 0.24 ? "tekme" : r < 0.56 ? "sol" : r < 0.88 ? "sag" : "kros";
        a.mt = a.md = MOVES[a.mv].d + 7;
        a.cd = 58 + random() * 62;
        if (!n.pistol) a.rush = 0;
      }
    }
    if (a.sayT <= 0 && random() < 0.0035 && quiet()) say(a, "kizgin", 120);
  } else if (a.st === "flee") {
    // silahtan kaçan en yakın sipere saklanır; bıçaktan kaçan, göremeyeceğin yöne uzaklaşır
    if (a.tac === "hide" && a.t < 2400 && !hidden && hide(n, a, P, d, FLEE)) return;
    if (a.cover) drop(a);
    if (d < 24 && a.t < 420) go(n, a, awayFrom(a, beat - m.at < 600 ? m : P) + 0.12 * sin(a.t / 25), FLEE);
    else ((a.st = "back"), (a.t = 0), (a.tac = ""));
    if (a.sayT <= 0 && a.t < 200 && random() < 0.012 && quiet(2)) say(a, "korku", 110);
  } else if (a.st === "shout") {
    face(a, P);
    if (d < 2.4) {
      const g = a.a;
      go(n, a, toward(P, a), 1.6);
      a.a = g;
    }
    if (a.sayT <= 0) say(a, "bagiran", 125);
    if (a.t > 330) ((a.st = "back"), (a.t = 0), (a.angry = true));
  } else if (a.st === "watch" && a.tac) {
    // sesin geldiği yana döner, ya da polise senin gittiğin yönü gösterir
    face(a, a.ear, 0.1);
    a.look = a.tac === "listen" ? 0.5 * sin(a.t / 18) : 0;
    if (a.tac === "listen" && sees(m, beat) && a.t > 40) ((a.tac = ""), (a.t = 0), (a.cd = 60), (a.look = 0));
    else if (a.t > (a.tac === "listen" ? 170 : 190)) ((a.st = "back"), (a.t = 0), (a.tac = a.pose = ""), (a.look = 0));
  } else if (a.st === "watch") {
    face(a, P, 0.08);
    if (d < 2.3) {
      const g = a.a;
      go(n, a, toward(P, a), 1.5);
      a.a = g;
    }
    if (a.cd <= 0) (quiet() && say(a, n.mob.some((b) => b.dead && dist(a, b) < 14) ? "olum" : "izleyen", 135), (a.cd = 190 + random() * 260));
    if (a.t > 160 && !inFight(n)) ((a.st = "back"), (a.t = 0), (a.pose = ""));
  } else if (a.st === "actor") d > 0.9 && face(a, P, 0.12);
  else if (a.st === "calm") ((a.st = "back"), (a.t = 0));
  else if (a.st === "back") {
    let h;
    if (a.k === "w") {
      const [x, z, , , q] = W.walkerAt(a.i, t);
      h = { x, z, a: q };
    } else h = W.crewPeople(W.crews[Math.floor(a.i / 5)])[a.i % 5];
    const away = a.k === "c" && n.calm?.[Math.floor(a.i / 5)] > 0,
      dh = dist(a, h);
    if (away) {
      go(n, a, toward(P, a), 1.9);
      if ((d > 25 || a.t > 900) && unseen(a.x, a.z)) a.gone = true;
    } else if (dh < 0.32) {
      a.a = wrap(a.a + clamp(wrap(h.a - a.a), -0.14, 0.14));
      if (abs(wrap(h.a - a.a)) < 0.2) a.gone = true;
    } else {
      go(n, a, toward(a, path(a, way(a, h))), dh > 7 ? 2 : 1.35);
      if (((a.t > 700 && d > 17 && dist(h, P) > 12) || a.t > 2400) && unseen(a.x, a.z) && unseen(h.x, h.z)) a.gone = true;
    }
  } else if (a.st === "cop") stepOfficer(n, a, P, d, hidden, t);
  else if (a.st === "leave") {
    const c = lawOf(n).cars.find((q) => q.id === a.car);
    if (c && a.k === "p") {
      go(n, a, toward(a, path(a, way(a, c))), PACE.ara);
      if (dist(a, c) < 1.7 || (a.t > 900 && unseen(a.x, a.z))) ((a.gone = true), c.crew++);
    } else {
      go(n, a, toward(P, a), 1.6);
      if ((d > 25 || a.t > 1500) && unseen(a.x, a.z)) a.gone = true;
    }
  }
}

/** Polis: yaklaşır, uyarır, direnene jop vurur, yakalarsa kelepçeler. Görmüyorsa arar, tanığa sorar. */
function stepOfficer(n, a, P, d, hidden, t) {
  const l = lawOf(n),
    f = fightOf(n),
    m = a.mind;
  a.torch = false;
  if (!n.remote) {
    if (l.jail) return void (drop(a), (a.pose = "cuff"), face(a, P));
    if (!l.h) return void (drop(a), (a.pose = ""), (a.st = "leave"), (a.t = 0));
    if (n.dead) return void (drop(a), (a.pose = ""), d > 2.4 ? go(n, a, toward(a, path(a, way(a, P))), PACE.ara) : face(a, P));
  }
  if (hidden) {
    drop(a);
    face(a, P);
    if (d > 2.5) go(n, a, toward(a, way(a, P)), PACE.ara);
    l.lost += 0.8;
    return;
  }
  // Silah çektiysen polis de çeker: siperin arkasından uyarır, bırakmazsan ateş eder.
  if (a.pose === "aim" && !n.pistol) a.pose = "";
  if (n.pistol && !n.ride && !f.down && d < 34 && beat - max(m.gun, m.shot) < 900 && gunfight(n, a, P, d)) return;
  const known = f.down || sees(m, beat);
  if (!known) {
    // gözden kaybetti: telsizdeki son yere gider, köşelere bakar, seni gören yayaya sorar
    if (a.cover) drop(a);
    if (!n.remote) askAround(n, a, t);
    a.torch = W.dark(); // gece fenerle arar
    a.pose = n.pistol ? "aim" : a.pose === "look" ? "look" : ""; // silahlı adamı silahı elinde arar
    return void hunt(n, a, a.lost && beat - a.lost > 260 ? PACE.ara : PACE.police);
  }
  if (a.pose === "look") a.pose = "";
  a.look = 0;
  if (a.cover) drop(a);
  const others = n.mob.filter((b) => b !== a && b.st === "cop" && !b.down && b.foe == a.foe && dist(b, P) < d).length,
    want = others ? 1.35 : 1.05;
  // İki memur üst üste binmesin.
  for (const b of n.mob)
    if (b !== a && !b.down && dist(b, a) < 0.7) {
      const q = toward(b, a);
      if (free(a.x + 0.012 * sin(q), a.z - 0.012 * cos(q), 0.3, a)) ((a.x += 0.012 * sin(q)), (a.z -= 0.012 * cos(q)));
    }
  if (d > want) go(n, a, toward(a, path(a, way(a, P))) + (others && d < 9 ? 0.25 * a.side : 0), d > 3 ? PACE.police : 2);
  else face(a, P);
  if (a.cd <= 0 && a.sayT <= 0) {
    say(a, armed(n) ? armWord(n, "Polis") : n.rob && random() < 0.6 ? "soygunPolis" : "polis", 150);
    a.cd = d < 2.2 ? 25 : 60;
  }
  const resist = l.res > 0 || armed(n) || (f.mt > 0 && f.mv !== "siyir");
  if (d < 1.55 && resist && !f.down) {
    a.pose = "";
    if (a.cd <= 34) {
      a.mv = "jop";
      a.mt = a.md = MOVES.jop.d + 7;
      a.cd = 70 + random() * 45;
    }
  } else if (!n.remote && (riding(n) ? d < 2.4 && abs(n.v) < 1.2 : d < 1.5)) {
    a.pose = "cuff";
    l.cuff += 1;
  } else a.pose = "";
}

// --- ekip arabası: yol ızgarasında oyuncunun en son görüldüğü ya da ihbar edildiği yere gider ---
// İki yakanın sokakları ızgaradır; birinden öbürüne yalnızca x=108 caddesinin köprüsünden geçilir.
const nearest = (list, v) => list.reduce((b, r) => (abs(r - v) < abs(b - v) ? r : b)),
  nearRoad = (v) => nearest(ROADS, v),
  crossNear = (z) => nearest(crossRoads(z), z),
  farSide = (z) => (z > 3e3 ? 2 : z > MIDSEA ? 1 : 0),
  /** Yakanın yol uçları: kuzey-güney yollarında z, doğu-batı yollarında x */
  SHORES = [[-164, 164], [592, 812], [4048, 4268]],
  WIDE = [164, 164, 110],
  zOf = (g) => (g.ax === "z" ? g.s : g.c);
/** Yolun arabayla gidilebilen iki ucu */
const spanOf = (ax, c, z) => (ax === "x" ? [-WIDE[farSide(z)], WIDE[farSide(z)]] : c === BRIDGE.x && farSide(z) < 2 ? [-164, 812] : SHORES[farSide(z)]);
function roadGoal(P) {
  if (onBridge(P.x, P.z)) return { ax: "z", c: BRIDGE.x, s: P.z };
  const zone = farSide(P.z),
    rx = clamp(nearRoad(P.x), zone > 1 ? -108 : -162, zone > 1 ? 108 : 162),
    rz = crossNear(P.z);
  return abs(P.x - rx) <= abs(P.z - rz)
    ? { ax: "z", c: rx, s: clamp(P.z, ...SHORES[zone]) }
    : { ax: "x", c: rz, s: clamp(P.x, -WIDE[zone], WIDE[zone]) };
}
let carId = 0;
function callCar(n, P) {
  const g = roadGoal(P);
  const [lo, hi] = spanOf(g.ax, g.c, zOf(g)),
    mid = g.ax === "z" ? [0, 702, 4158][farSide(g.s)] : 0,
    // köprüde uzağı görürsün: ekip daha uzaktan gelir
    way = onBridge(P.x, P.z) ? (g.s > MIDSEA ? 210 : -210) : 95 * (g.s > mid + 40 ? -1 : g.s < mid - 40 ? 1 : random() < 0.5 ? 1 : -1),
    s = clamp(g.s + way, lo, hi);
  // crew: arabada oturan memur sayısı, men: ekipten sağ kalanlar (0 ve 1)
  const c = { id: ++carId, ax: g.ax, c: g.c, s, v: 14, dir: g.s > s ? 1 : -1, crew: 2, men: [0, 1], st: "come", t: 0, off: 2 };
  place(c, 1);
  lawOf(n).cars.push(c);
  if (abs(way) > 95) lawOf(n).lost = -300; // yolu uzun: varana kadar izini kaybetmiş sayılmaz
}
function place(c, k) {
  // yönün sağındaki şerit; köşeler yumuşar
  const a = c.ax === "z" ? (c.dir > 0 ? PI : 0) : c.dir > 0 ? PI / 2 : -PI / 2,
    x = (c.ax === "z" ? c.c : c.s) + cos(a) * c.off,
    z = (c.ax === "z" ? c.s : c.c) + sin(a) * c.off;
  if (k === 1) return void ((c.x = x), (c.z = z), (c.a = a));
  c.turn = clamp(wrap(a - c.a), -1, 1);
  c.x += (x - c.x) * k;
  c.z += (z - c.z) * k;
  c.a = wrap(c.a + wrap(a - c.a) * k * 0.75);
}
function stepCar(n, c, t, P) {
  c.t++;
  // Ekipten kimse kalmadıysa araba olduğu yerde durur.
  if (!c.men.length) return void ((c.v = c.roll = 0), (c.gone = dist(c, P) > 75 && unseen(c.x, c.z)));
  const l = lawOf(n);
  let S = l.spot || P;
  // Araçla kaçanı gördüğü yere varıp bulamadıysa aynı yöne bir süre daha gider.
  if (c.st !== "go" && S.ride && beat - S.at > 60 && dist(c, S) < 16 && (S.on || 0) < 3 && abs(S.dx) + abs(S.dz) > 3) {
    const v = hypot(S.dx, S.dz);
    const ends = onBridge(S.x, S.z) ? [-166, 812] : SHORES[farSide(S.z)];
    l.spot = S = { ...S, x: clamp(S.x + (S.dx / v) * 46, -166, 166), z: clamp(S.z + (S.dz / v) * 46, ...ends), on: (S.on || 0) + 1 };
  }
  let g = roadGoal(S),
    to,
    turn;
  // hedef öbür yakadaysa önce köprünün caddesine çıkılır
  const over = c.st !== "go" && farSide(zOf(c)) !== farSide(zOf(g)) && !(c.ax === "z" && c.c === BRIDGE.x);
  if (over) g = { ax: "z", c: BRIDGE.x, s: zOf(g) };
  if (c.st === "go") to = c.s + c.dir * 40;
  else if (c.ax === g.ax && c.c === g.c) to = g.s;
  else if (c.ax !== g.ax) ((to = g.c), (turn = g));
  else {
    to = c.ax === "x" ? nearRoad(g.s) : crossNear(over ? c.s : g.s);
    turn = { ax: c.ax === "z" ? "x" : "z", c: to };
  }
  const gap = abs(to - c.s),
    chase = S.ride && (beat - S.at < 240 ? abs(n.v) > 3 : (S.on || 0) < 3 && abs(S.dx) + abs(S.dz) > 3);
  if (c.st !== "go" && gap > 1) c.dir = to > c.s ? 1 : -1;
  let vmax = c.st === "go" ? 10 : S.ride ? (gap > 45 ? 25 : 19) : gap > 45 ? 16 : 12; // yaya peşinde acele etmez
  if (turn) vmax = min(vmax, Math.sqrt(30 + 11 * gap));
  else if (c.st !== "go") vmax = min(vmax, Math.sqrt(max(0, 13 * (gap - (chase ? 4.5 : 6.5)))));
  // Önüne çıkan kimseyi ezmez: aradaki boşluğa göre frenler, dibindeyse durur.
  let near = 99;
  for (const [q, l2, w2] of [[P, riding(n) ? 1 : 0.35, 0.35], ...(n.mob || []).filter((m) => m.k !== "p" && !m.dead).map((m) => [m, 0.35, 0.3])]) {
    const dx = q.x - c.x,
      dz = q.z - c.z,
      y = dx * sin(c.a) - dz * cos(c.a);
    if (y > 0 && abs(dx * cos(c.a) + dz * sin(c.a)) < 1.1 + w2) near = min(near, y - 2.1 - l2);
  }
  vmax = min(vmax, Math.sqrt(max(0, 20 * (near - 1))));
  c.v += clamp(vmax - c.v, near < 6 ? -0.5 : -0.24, 0.13);
  if (c.v < 0.05 || near < 0.5) c.v = 0;
  c.s += (c.dir * c.v) / 60;
  if (turn && gap < max(0.35, c.v / 55)) {
    const s = c.c;
    c.ax = turn.ax;
    c.c = turn.c;
    c.s = s;
    const goal = c.ax === g.ax && c.c === g.c ? g.s : 0;
    c.dir = goal >= c.s ? 1 : -1;
  }
  // önünde trafik varsa ortadan geçer
  let ahead = false;
  if (t != null)
    for (let i = 0; i < W.cars; i++) {
      const [x, z] = W.trafficAt(i, t),
        [u, v] = c.ax === "z" ? [x - c.c, (z - c.s) * c.dir] : [z - c.c, (x - c.s) * c.dir];
      if (v > -4 && v < 15 && abs(u) < 3) ahead = true;
    }
  // yolunda yatan ölünün de yanından dolaşır
  for (const m of n.mob)
    if (m.dead) {
      const y = (m.x - c.x) * sin(c.a) - (m.z - c.z) * cos(c.a);
      if (y > -3 && y < 15 && abs((m.x - c.c) * (c.ax === "z") + (m.z - c.c) * (c.ax === "x")) > 0.6 && dist(m, c) < 16) ahead = true;
    }
  c.off += ((ahead ? 0 : 2) - c.off) * 0.05;
  const px = c.x,
    pz = c.z;
  place(c, 0.16);
  c.roll = hypot(c.x - px, c.z - pz) * 60;
  const d = dist(c, S);
  if (c.st === "go") {
    const [lo, hi] = spanOf(c.ax, c.c, zOf(c));
    if (dist(c, P) > (onBridge(c.x, c.z) ? 210 : 75) || c.s < lo - 1 || c.s > hi + 1) c.gone = true;
    return;
  }
  // Memurlar iner / yetişemezse geri biner.
  if (c.crew >= c.men.length && c.v < 0.6 && !turn && gap < 9 && d < 38 && !chase && l.h) {
    for (const j of c.men) {
      const s = j ? -1.35 : 1.35,
        a = wake(n, { k: "p", i: c.id * 2 + j, x: c.x + s * cos(c.a), z: c.z + s * sin(c.a), a: c.a }, "cop");
      a.car = c.id;
      a.cd = j * 60;
      learn(a.mind, S, S.at, "haber"); // ihbarı telsizden biliyor
    }
    c.crew = 0;
    emit("door", { x: c.x, z: c.z });
  } else if (c.crew < c.men.length && l.h) {
    const mine = n.mob.filter((a) => a.car === c.id && !a.dead);
    if (!mine.length) c.crew = c.men.length;
    else if (d > 24 && mine.every((a) => !a.down && !a.foe && dist(a, S) > 20)) {
      for (const a of mine) a.gone = true;
      c.crew = c.men.length;
    }
  }
}

/** Hiçbir polis bu kadar adım (12 sn) seni görmezse izini kaybettirirsin. */
export const LOSE = 720;
/** Soyguncu içeriden çıkmazsa kapıdaki polis bu kadar adım bekler. */
const SIEGE = 1500;
/** Yakalanma: ceza ve karakol. Ceza her zaman aynıdır. */
export const FINE = 75;
function busted(n) {
  const l = lawOf(n),
    fine = min(n.cash, FINE);
  n.cash -= fine;
  l.h = l.cuff = l.eta = l.res = l.sent = 0;
  for (const a of n.mob) {
    if (a.foe) continue;
    if (["fight", "watch", "shout"].includes(a.st)) ((a.st = "back"), (a.t = 0));
    if (a.st === "cop") ((a.pose = "cuff"), (a.mt = 0)); // ekran kararana kadar bırakmazlar
  }
  n.busts = (n.busts || 0) + 1;
  n.knife = n.pistol = false;
  l.jail = { t: 0, fine };
  emit("busted", { fine });
}

function stepLaw(n, t, P, hidden) {
  const l = lawOf(n);
  if (l.jail) {
    // ekran kararır, sonra karakolun önünde
    if (++l.jail.t === 95) {
      if (n.ride) {
        n.park = { x: n.x, z: n.z, a: n.a, ...(isCar(n.b) ? { car: true } : {}) };
        n.ride = false;
      }
      const s = W.station;
      n.x = s.x;
      n.z = s.z;
      n.a = s.a;
      n.v = 0;
      delete n.door;
      n.life = max(70, n.life ?? 100);
      n.f = fresh();
      clearOut(n);
      emit("free", {});
    }
    if (l.jail.t > 190) n.law = Object.assign(lawless(), { cars: l.cars });
    return;
  }
  if (l.res > 0) l.res--;
  // İhbardan bir süre sonra tek bir ekip gelir; içinde iki memur vardır, takviye gelmez.
  if (l.h && l.eta && !--l.eta) {
    l.sent = 1;
    l.spot ||= { x: P.x, z: P.z, dx: 0, dz: 0, at: beat, ride: riding(n) };
    if (l.cars.length > 1) l.cars.sort((p, q) => dist(p, P) - dist(q, P)).length = 1;
    callCar(n, l.spot);
    emit("note", { text: "Polis yolda!" });
  }
  for (const c of l.cars) {
    if (c.crew && c.st !== "go") carLooks(n, c, eyesOn, light); // arabadakiler de dışarı bakar
    stepCar(n, c, t, P);
  }
  l.cars = l.cars.filter((c) => !c.gone);
  if (!l.h) {
    for (const c of l.cars) if (c.st !== "go" && (c.crew >= c.men.length || c.t > 5000 || !n.mob.some((a) => a.car === c.id && !a.dead))) c.st = "go";
    return;
  }
  if (n.dead) return;
  // Gelen ekipten kimse kalmadıysa kovalamaca biter.
  if (l.sent && !l.cars.some((c) => c.men.length)) return void ((l.h = l.cuff = l.sent = 0), delete l.spot, emit("note", { text: "Peşinde kimse kalmadı" }));
  // Gözden kaybolma: yakında olmaları yetmez, birinin seni gerçekten görmesi gerekir.
  const cops = n.mob.filter((a) => a.st === "cop" && !a.down && !a.foe);
  const seen = !hidden && (cops.some((a) => sees(a.mind, beat)) || l.cars.some((c) => c.crew && c.mind && sees(c.mind, beat)));
  l.seen = seen;
  // soygunda içeride sıkışan izini kaybettiremez; kapıya gelen ekip bir süre bekler, sonra içeri girer
  if (W.trapped?.(n)) {
    l.lost = l.age = 0;
    if (cops.some((a) => dist(a, P) < 5) && ++l.siege > SIEGE) return busted(n);
    if (l.siege === 1) ((l.siege = 2), emit("note", { text: "Polis kapıda, " + (SIEGE / 60) + " saniye sonra içeri girer!" }));
    return;
  }
  if (l.eta || seen) l.lost = 0;
  else l.lost++;
  // Uzun süre yeni bir olay çıkmazsa peşini bırakırlar.
  if (!l.eta) l.age = (l.age || 0) + 1;
  if (l.lost > (l.bare ? LOSE / 2 : LOSE) || (l.age > 3300 && !cops.some((a) => dist(a, P) < 7))) {
    if (l.sent) ((n.escapes = (n.escapes || 0) + 1), emit("escaped", {})); // peşinde kimse yoktuysa kaçmış sayılmazsın
    l.h = l.cuff = l.lost = l.sent = l.bare = 0;
    delete l.spot;
    for (const a of n.mob) if (a.st === "cop" && !a.foe) (drop(a), (a.pose = ""), (a.st = "leave"), (a.t = 0), a.down || say(a, "polisGitti", 150));
    return;
  }
  // Kelepçe
  if (l.cuff > 0) {
    if (!cops.some((a) => a.pose === "cuff")) l.cuff = max(0, l.cuff - 2);
    if (n.f?.down && cops.some((a) => dist(a, P) < 3)) l.cuff += 2;
    if (l.cuff > 95) return busted(n);
  }
  if (n.f?.down && n.f.fk !== 3 && n.f.down < 120 && cops.some((a) => dist(a, P) < 12)) busted(n);
}

// --- Hikâyede Kübra yanında yürür (n.kp.walk), gönderildiği yere gider (n.kp.to), kavgada yanında dövüşür. ---
const ally = (n) => (n.kp && !n.kp.on && n.kp.walk ? n.kp : null);
/** Kübra'ya gelen vuruş: çoğunu savuşturur, kalanı sendeletir; yere düşmez. */
function allyHurt(n, K, from, mv) {
  const m = MOVES[mv],
    dir = toward(from, K);
  if (K.mt && K.mv === "siyir") return emit("whoosh", { x: K.x, z: K.z, p: 0.5 });
  if (random() < 0.5) {
    K.mv = "siyir";
    K.mt = K.md = MOVES.siyir.d;
    K.vx = sin(dir + 1.4) * 0.05;
    K.vz = -cos(dir + 1.4) * 0.05;
    return emit("whoosh", { x: K.x, z: K.z, p: 0.5 });
  }
  K.mt = 0;
  K.hit = K.hd = Math.round(m.stun * 0.8);
  K.hs = random() < 0.5 ? -1 : 1;
  K.vx = sin(dir) * m.push * 0.7;
  K.vz = -cos(dir) * m.push * 0.7;
  emit("hit", { x: K.x, z: K.z, y: 1.4, p: m.dmg / 22, dir, remote: true, clean: true, hz: groanOf("kb") });
}
/** Kübra'nın vuruşu. Hikâyenin kişisini son vuruşta devirmez, onu sana bırakır. */
function allyStrike(n, K) {
  const m = MOVES[K.mv],
    a = n.mob.filter((q) => q.st === "fight" && !q.down && dist(q, K) < m.reach + 0.1 && abs(wrap(toward(K, q) - K.a)) < 1.2).sort((p, q) => dist(p, K) - dist(q, K))[0];
  if (!a) return emit("whoosh", { x: K.x, z: K.z, p: 0.6 });
  const dir = toward(K, a);
  a.hp -= m.dmg * (0.8 + random() * 0.3);
  if (a.boss) a.hp = max(14, a.hp);
  a.hit = a.hd = m.stun;
  a.hs = K.mv === "sol" ? -1 : 1;
  a.mt = 0;
  a.a = wrap(dir + PI);
  a.vx = sin(dir) * m.push;
  a.vz = -cos(dir) * m.push;
  a.cut = false;
  emit("hit", { x: a.x, z: a.z, y: K.mv === "tekme" ? 1.08 : 1.5, p: m.dmg / 22, dir, remote: true, hz: groanOf(voiceOf(a.k, a.i)[0]) });
  if (a.hp <= 0) (fell(n, a, dir, K.mv), (K.wins = (K.wins || 0) + 1));
  else if (random() < 0.4 && !midWord(a)) say(a, "kizgin", 125);
}
/** Dibine girersen Kübra yüzü sana dönük bir adım açılır, iç içe durmazsınız. */
function makeRoom(n, K, P) {
  const d = dist(K, P),
    a = K.a;
  K.shy = d < (K.shy ? 1.2 : 0.95);
  K.w = 0;
  if (!K.shy) return;
  go(n, K, d > 0.05 ? toward(P, K) : n.a + PI / 2, 1.7);
  K.a = a;
  face(K, P, 0.1);
}
function stepAlly(n, P) {
  const K = n.kp;
  if (!K || K.on) return;
  if (!(K.walk || K.to)) {
    // hikâyede yerinde bekliyorsa kıpırdamaz
    if (!K.wait && !n.ride && W.room(P.x, P.z) < 0) (K.side ??= 1), makeRoom(n, K, P);
    return;
  }
  if (W.room(P.x, P.z) >= 0) return void ((K.st = ""), (K.w = 0)); // dükkâna girersen kapıda bekler
  K.side ??= 1;
  K.cd = max(0, (K.cd || 0) - 1);
  K.w = 0;
  if (K.hit > 0) K.hit--;
  if (K.vx || K.vz) {
    const x = K.x + K.vx,
      z = K.z + K.vz;
    if (free(x, z, 0.3, K)) ((K.x = x), (K.z = z));
    K.vx *= 0.88;
    K.vz *= 0.88;
    if (abs(K.vx) + abs(K.vz) < 0.002) K.vx = K.vz = 0;
  }
  if (K.hit > 0) return;
  if (K.mt > 0) {
    K.mt--;
    const m = MOVES[K.mv];
    if (m.at && K.md - K.mt === m.at) allyStrike(n, K);
    return;
  }
  if (K.to) {
    const d = dist(K, K.to);
    K.st = "";
    if (d > 0.35) return void go(n, K, toward(K, way(K, K.to)), min(3.6, 0.8 + d * 1.6));
    return void (K.to.a != null && (K.a = wrap(K.a + clamp(wrap(K.to.a - K.a), -0.12, 0.12))));
  }
  // kavga: önce ona saldıran, yoksa sana saldıranların en yakını
  const foes = n.brawl && !n.f?.down ? n.mob.filter((a) => a.st === "fight" && !a.down).sort((p, q) => !!q.vs - !!p.vs || dist(p, K) - dist(q, K)) : [];
  if (foes.length) {
    const a = foes[0],
      d = dist(K, a);
    K.st = "fight";
    if (d > 1.32) go(n, K, toward(K, way(K, a)), d > 3 ? 3.2 : 2.2);
    else {
      face(K, a, 0.3);
      if (d < 0.75) {
        const g = K.a;
        go(n, K, toward(a, K), 1.4);
        K.a = g;
      } else if (!K.cd) {
        const q = random();
        K.mv = q < 0.4 ? "sol" : q < 0.75 ? "sag" : "tekme";
        K.mt = K.md = MOVES[K.mv].d + 2;
        K.cd = 44 + random() * 46;
        emit("whoosh", { x: K.x, z: K.z, p: 0.6 });
      }
    }
    return;
  }
  K.st = "";
  // yanında yürür: sen koşarsan o da koşar
  const d = dist(K, P);
  if (d > (K.moving ? 1.7 : 2.5)) {
    K.moving = true;
    const ok = go(n, K, toward(K, way(K, P)), d > 9 ? 9.2 : d > 4.5 ? max(4.2, min(9, abs(n.v) + 0.6)) : 2.4);
    K.lost = ok && d < 22 ? 0 : (K.lost || 0) + 1;
    // yolu bulamazsa arkandan yetişmiş olur; araçla gidiyorsan geride kalır
    if (K.lost > 150 && !n.ride)
      for (const r of [3, 2, 4])
        for (const o of [PI, PI - 0.7, PI + 0.7, 1.6, -1.6]) {
          const x = P.x + r * sin(n.a + o),
            z = P.z - r * cos(n.a + o);
          if (K.lost && free(x, z, 0.35)) ((K.x = x), (K.z = z), (K.lost = 0));
        }
  } else {
    K.moving = false;
    makeRoom(n, K, P);
    if (d > 0.6) face(K, P, 0.1);
  }
}
/** Hikâyenin tayfa kavgası: tayfa kalkar, ikisi Kübra'ya, kalanı sana gelir. boss: konuşacak olan, hp: ne kadar dayanıklılar. */
export function brawl(n, id, boss, hp = 1) {
  n.brawl = true;
  n.life = max(80, n.life ?? 100);
  W.crewPeople(W.crews[id]).forEach((p, j) => {
    const i = id * 5 + j,
      a = n.mob?.find((q) => q.k === "c" && q.i === i) || wake(n, { k: "c", i, ...p }, "fight");
    a.st = "fight";
    a.t = a.down = 0;
    a.quit = false;
    a.boss = j === boss;
    a.vs = n.kp && (j === 0 || j === 4) ? 1 : 0;
    a.hp = (a.boss ? 74 : HP.c) * hp;
    a.cd = 45 + j * 40 + random() * 30;
  });
}
/** Kavga biter: hikâyenin kişisi ayakta kalır, ötekiler çekilir. */
export function brawlEnd(n) {
  delete n.brawl;
  for (const a of n.mob || []) if (a.k === "c" && a.st === "fight") ((a.st = "back"), (a.t = 0));
}
/** Tayfadan birini hikâye için yerinden kaldırır; p verilirse oraya geçer. */
export function callOut(n, i, p) {
  const id = Math.floor(i / 5),
    a = n.mob?.find((q) => q.k === "c" && q.i === i) || wake(n, { k: "c", i, ...W.crewPeople(W.crews[id])[i % 5] }, "actor");
  Object.assign(a, { st: "actor", t: 0, down: 0, hit: 0, mt: 0, pose: "", vx: 0, vz: 0 }, p);
  crewBusy.add(i);
  return a;
}
/** Yerine yollar. */
export function sendBack(n, i) {
  const a = n.mob?.find((q) => q.k === "c" && q.i === i);
  if (a) ((a.st = "back"), (a.t = 0), (a.pose = ""), (a.boss = false));
}
/** Hemen gönderir: ekran karanlıkken ya da kimse görmezken. */
export function dismiss(n, i) {
  if (!n.mob) return;
  n.mob = n.mob.filter((q) => q.k !== "c" || q.i !== i);
  crewBusy.delete(i);
}
/** Baskın: tayfa dağılır, polis birazdan gelir. */
export function raid(n, id, wait) {
  const l = lawOf(n);
  W.crewPeople(W.crews[id]).forEach((p, j) => {
    const i = id * 5 + j,
      a = n.mob?.find((q) => q.k === "c" && q.i === i) || wake(n, { k: "c", i, ...p }, "flee");
    ((a.st = "flee"), (a.t = 0), (a.quit = true));
  });
  (n.calm ??= [])[id] = 3600;
  l.h = 1;
  l.eta = wait;
  l.lost = l.age = l.sent = 0;
  l.spot = { x: n.x, z: n.z, dx: 0, dz: 0, at: beat, ride: !!n.ride };
}

/** Şu an oyuncu bu kişinin gözüne ne kadar uzaktan çarpar (1: gündüz, dikkat çeken biri)? Görüş konisinin çizimi kullanır. */
export const rangeNow = (mind) => light * (eyesOn?.ride ? 1.35 : 1) * standsOut(mind, eyesOn, beat);
let cool = 0,
  light = 1, // oyuncunun durduğu yer ne kadar aydınlık (1 gündüz)
  eyesOn = null; // bakanların gördüğü oyuncu: içerideyse yoktur
/** Gece karanlıkta zor görülürsün; lambanın altında, farların açıkken ya da ateş edince görünürsün. */
function lightAt(n) {
  if (!W.dark()) return 1;
  if (n.f && n.f.tick - (n.f.shotAt ?? -999) < 20) return 1;
  if (riding(n)) return 0.85;
  return W.lamps.some(([x, z]) => abs(x - n.x) < 7 && abs(z - n.z) < 7) ? 0.8 : 0.5;
}
/** Bakanların gördüğü oyuncu */
const seenAs = (n) => ({ x: n.x, z: n.z, v: n.v, ride: riding(n), dx: sin(n.a) * n.v, dz: -cos(n.a) * n.v, plain: !riding(n) && !armed(n) && abs(n.v) < 4.2 });
/** Oyuncunun çıkardığı sesler: yavaş yürüyen duyulmaz, koşan ve motorlu olan yerini belli eder. */
function footsteps(n, f) {
  const v = abs(n.v);
  if (riding(n)) {
    if (f.tick % 24 === 0) noise("motor", n.x, n.z, true, 9 + min(30, v) * 0.75);
    if (n.honk && f.tick % 30 === 0) noise("korna", n.x, n.z, true);
  } else if (v > 0.3 && f.tick % (v > 5 ? 16 : 26) === 0) noise(v > 5 ? "koşu" : v > 2.2 ? "adım" : "sessiz", n.x, n.z, true);
}
/** Sokağın bir adımı. */
export function stepStreet(n, peers, t, myTag) {
  n.mob ??= [];
  n.life ??= 100;
  pals = peers;
  if (n.dead) stepDeath(n);
  const f = fightOf(n);
  const hidden = indoors(n),
    P = where(n);

  // Kim tarifesini bıraktı?
  busy.clear();
  crewBusy.clear();
  for (const p of peers)
    for (const a of p.mob || []) (a.k === "w" ? busy : a.k === "c" ? crewBusy : null)?.add(a.i);
  for (const p of peers) if (p.fare > 0) busy.add(p.fare - 1); // arkadaşının taksisinde oturan yaya sokakta görünmez
  if (myTag) n.mob = n.mob.filter((a) => !((a.k === "w" && busy.has(a.i)) || (a.k === "c" && crewBusy.has(a.i))) || !peers.some((p) => p.tag < myTag && p.mob?.some((b) => b.k === a.k && b.i === a.i)));
  for (const a of n.mob) (a.k === "w" ? busy : a.k === "c" ? crewBusy : null)?.add(a.i);
  if (n.fare > 0) busy.add(n.fare - 1);

  for (const [k, c] of chat) if (--c.t <= 0) chat.delete(k);
  if (n.calm) for (let i = 0; i < n.calm.length; i++) if (n.calm[i] > 0) n.calm[i]--;
  if (n.wave > 0) n.wave--;

  // --- oyuncu ---
  beat++;
  f.tick++;
  f.calm++;
  if (armed(n) && (riding(n) || hidden)) n.knife = n.pistol = false; // araçta ve içeride cepte
  if (n.pistol && W.gunHold?.(n)) putAway(n);
  if (f.shew > 0) --f.shew || (armed(n) && scare(n, t, n.pistol ? 12 : 9));
  else if (armed(n) && f.tick % 45 === 0) scare(n, t, n.pistol ? 6 : 4.2);
  for (const k of ["hit", "safe", "counter", "flash", "wait"]) if (f[k] > 0) f[k]--;
  if (f.load > 0) --f.load || (f.ammo = gunOf(n).capacity);
  if (n.pistol && !f.down && !n.dead) {
    if (f.ammo == null) f.ammo = gunOf(n).capacity;
    if (f.trig) shoot(n, t, peers);
    else if (f.ammo < gunOf(n).capacity && f.tick - f.shotAt > 260) reload(n); // ortalık durulunca kendisi doldurur
  } else f.trig = 0;
  if (f.down) {
    // ölen kalkmaz; bayılan kendine gelir, motordan yuvarlanan toparlanıp kalkar
    if (n.dead) f.down = max(LYING, f.down - 1);
    else if (!--f.down && !n.life) ((n.life = 45), emit("note", { text: "Ayağa kalktın" }));
  } else if (f.mt) {
    f.mt--;
    const m = MOVES[f.mv];
    if (m.at && f.md - f.mt === m.at) strike(n, f.mv, t, peers);
    if (f.mt === 6 && f.q) {
      const q = f.q;
      f.mt = 0;
      f.q = "";
      playerMove(n, q, t, peers);
    }
  }
  if (f.px || f.pz) riding(n) || hidden ? (f.px = f.pz = 0) : drift(n, f, "px", "pz", 0.42);
  if (f.calm > 480 && !n.dead && n.life < 100 && n.food > 0 && f.tick % 40 === 0) n.life++;

  // Arkadaşın yumruğu
  for (const p of peers) {
    const k = p.atk;
    if (!k || k.to !== myTag || !MOVES[k.m]?.at) continue;
    if (k.n !== p0.get(p.tag) && p0.has(p.tag) && dist(p, n) < (k.m === "mermi" ? RANGE + 4 : 3)) take(n, p, k.m, 0.7);
    p0.set(p.tag, k.n);
  }
  for (const p of peers) if (!p0.has(p.tag)) p0.set(p.tag, p.atk?.n || 0);
  fromFriends(n, t, myTag);

  // Duyular: herkes bakar, dinler, bildiğini hafızasına yazar.
  eyesOn = hidden ? null : seenAs(n);
  if (beat % 10 === 0) light = lightAt(n);
  refresh(moversNear(n, peers, t));
  if (!hidden) footsteps(n, f);
  glance(n, t, eyesOn, light);
  radio(n);
  for (const a of n.mob) {
    const g = a.foe && !a.down ? foeOf(n, a) : null; // karşısına arkadaşımızı almış mı?
    if (g) (think(g.n, a, g.T, g.light), stepPerson(g.n, a, t, g.n, false));
    else (think(n, a, eyesOn, light), stepPerson(n, a, t, P, hidden));
  }
  stepAlly(n, P);
  n.mob = n.mob.filter((a) => !a.gone);
  // Birbirinin içinden geçmesinler
  for (let i = 0; i < n.mob.length; i++)
    for (let j = i + 1; j < n.mob.length; j++) {
      const a = n.mob[i],
        b = n.mob[j],
        d = dist(a, b);
      if (a.down || b.down || d > 0.62 || d < 1e-4) continue;
      const u = ((b.x - a.x) / d) * 0.015,
        v = ((b.z - a.z) / d) * 0.015;
      if (free(a.x - u, a.z - v, 0.3, a)) ((a.x -= u), (a.z -= v));
      if (free(b.x + u, b.z + v, 0.3, b)) ((b.x += u), (b.z += v));
    }
  stepLaw(n, t, P, hidden);
  if (n.cry && --n.cry.t <= 0) outcry(n);
  crewTalk(n);
  stepKubra(n);
  if (t != null && !hidden) murmur(n, t);
  if (t != null && !hidden && !n.seat) contact(n, t);
}
const p0 = new Map();

function crewTalk(n) {
  const c = W.crews.findIndex((q) => dist(n, q) < 6);
  if (n.street && (c !== n.street.id || riding(n))) {
    if (dist(n, W.crews[n.street.id]) > 7.5 || riding(n)) delete n.street;
    return;
  }
  if (n.street || c < 0 || riding(n) || n.calm?.[c] > 0 || crewBusy.has(c * 5) || !quiet()) return;
  // Laf atmaları için içlerinden birinin seni fark etmesi gerekir: arkalarından sessizce geçebilirsin.
  if (![0, 1, 2, 3, 4].some((j) => (minds.get("c" + (c * 5 + j))?.heed ?? 0) > 0.55)) return;
  n.rep ??= [];
  n.street = { id: c };
  chatter("c" + c * 5, "tayfaSelam", 185, false, n.rep[c] < 0 ? linesOf("tayfaSelam", [1], [2, 3]) : n.rep[c] > 0 ? linesOf("tayfaSelam", [2], [4, 5]) : linesOf("tayfaSelam", [0], [0, 1]));
}
let hum = 400;
/** Kendi aralarında konuşanlar: yanlarından geçerken kulağına çalınır. */
function murmur(n, t) {
  if (--hum > 0) return;
  hum = 40;
  if (!quiet() || n.brawl || n.racing || n.mob.some((a) => !a.down && a.st !== "back" && a.st !== "leave" && a.pose !== "hail")) return;
  const p = people(n, t, 10).filter((p) => p.idle && !p.down && (p.k === "c" || (p.k === "w" && dist(n, p) < 6.5)) && !chat.has(p.k + p.i));
  if (!p.length) return;
  const q = p[Math.floor(random() * p.length)];
  chatter(q.k + q.i, q.k === "c" ? "tayfaLaf" : "yayaLaf", 150);
  hum = 480 + random() * 600;
}

/** Araç çarptı: hızlısı öldürür, yavaşı savurup yere serer. */
function runOver(n, a, dir, v) {
  const dead = v >= DEADLY && mortal(n, a);
  a.ran = 1;
  a.cut = false;
  a.a = wrap(dir + PI);
  if (!n.remote) emit("hit", { x: a.x, z: a.z, y: 1, p: 1.6, dir, car: true });
  noise("çarpma", a.x, a.z, !n.remote);
  if (a.k === "p") provoke(n, a);
  knock(n, a, dir, [clamp(0.55 * v, 2.5, 13), clamp(1.2 + 0.14 * v, 1.4, 6.5), 2], "araba", dead);
}
const bumps = new Map();
/** Giden araç önündekine çarpar. q aracın kendisi: süren biz (n) ya da sürücüsü atlayıp kayan araç (n.park; d gidiş yönü). */
export function ram(n, q, t) {
  const v = abs(q.v);
  if (v < 3) return;
  const own = q === n,
    car = own ? isCar(n.b) : !!q.car,
    way = (q.d ?? q.a) + (q.v > 0 ? 0 : PI),
    at = own ? n : { mob: n.mob, calm: n.calm, x: q.x, z: q.z },
    L = car ? 2.1 : 0.95,
    B = car ? 0.88 : q.tip ? 0.8 : 0.36;
  for (const p of around(at, pals, t, 5)) {
    if (p.down) continue;
    const dx = p.x - q.x,
      dz = p.z - q.z,
      along = dx * sin(way) - dz * cos(way),
      side = dx * cos(way) + dz * sin(way);
    if (along > -0.6 && along < L + 0.18 + v / 45 && abs(side) < B + 0.22) {
      const dir = wrap(way + clamp(side * 0.7, -0.7, 0.7));
      if (p.of) hitAway(n, p, "araba", MOVES.araba.dmg, dir, { s: v, y: 1 });
      else {
        runOver(n, p.idle ? wake(n, p, "calm") : p, dir, v);
        gather(n, people(at, t, 12).filter((w) => w.idle && w.k === "w" && witness(n, w)));
      }
      q.v *= car ? 0.72 : 0.5;
      n.hp = max(0, n.hp - v * (n.racing ? 0.08 : 0.35));
    } else if (own && v > 7 && !cool && along > -1 && along < 2.5 && abs(side) < B + 1.5) {
      cool = 100;
      if (p.idle) chatter(p.k + p.i, "kilpayi", 140);
      else if (p.k !== "p" && !p.of) say(p, "kilpayi", 140);
    }
  }
}
/** Yayaya omuz atma, araçla çarpma, sıyırıp geçme. */
function contact(n, t) {
  if (cool > 0) cool--;
  if (n.ride) return ram(n, n, t);
  const v = abs(n.v);
  if (v < 1.2 || cool) return;
  for (const p of people(n, t, 1.05)) {
    if (p.down || abs(wrap(toward(n, p) - n.a)) > 1.1) continue;
    cool = 75;
    emit("bump", { x: p.x, z: p.z });
    if (!p.idle) return;
    const key = p.k + p.i,
      b = (bumps.get(key) || 0) + 1;
    bumps.set(key, b);
    setSoon(key);
    if (b >= 4 && p.k === "w" && temper(p.i) !== "korkak") {
      bumps.delete(key);
      const a = wake(n, p, temper(p.i) === "kavgaci" ? "fight" : "shout");
      a.cd = 70;
      say(a, "kizgin", 150);
    } else chatter(key, "carpma", 130);
    return;
  }
}
function setSoon(key) {
  if (bumps.size > 30) for (const k of bumps.keys()) if (k !== key) return void bumps.delete(k);
}

/** Yürüyüş hızı çarpanı: vururken, korunurken, sersemken. */
export function walkScale(n) {
  const f = n.f;
  if (n.law?.jail || n.dead) return 0;
  if (!f) return 1;
  if (f.down || f.hit > 4) return 0;
  if (f.mt) return f.mv === "siyir" ? 0.5 : 0.22;
  return f.g ? 0.42 : 1;
}
/** Kavga sırasında oyuncunun bakacağı en yakın rakip. */
export const rival = (n) =>
  (n.mob || [])
    .filter((a) => (a.st === "fight" || (a.st === "cop" && n.law?.res > 0)) && !a.down && !a.foe && dist(a, n) < 6)
    .sort((p, q) => dist(p, n) - dist(q, n))[0];
export { chatter, toward };
