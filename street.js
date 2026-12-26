// Sokak kuralları: kavga, kızan / kaçan / izleyen mahalleli, zabıta, polis ve ekip arabası.
// Burada görüntü yok; her adım 1/60 saniyedir. Dünya bilgisi setWorld ile game.js'ten gelir.
// Kimin neyi görüp duyduğu senses.js'te; siper, arama ve haberleşme tactics.js'tedir.
import { pickLine, lineOf, holdFor, lengthOf, ownVoice } from "./talk.js";
import { voiceOf, heroVoice, groanOf } from "./cast.js";
import { ROADS as roads } from "./map.js";
import { LOUD, PACE, carBox, cast, clamp, dist, hears, lastHit, learn, noise, open, refresh, sees, setSolids, sight, standsOut, toward, wrap } from "./senses.js";
import { MUZZLE, askAround, awayFrom, brave, carLooks, dodgeFire, drop, exposed, forgetAll, glance, gunfight, gunshot, hide, hunt, mindOf, minds, path, pinDown, radio, report, think, underGun, waitBehind } from "./tactics.js";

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
  // tabanca mermisi: hareketi yoktur, isabeti anlatır
  mermi: { d: 10, at: 1, dmg: 24, reach: 60, push: 0.04, stun: 20 },
};
/** Sokakta merminin gücü ve ses menzili (Efe 6, Poyraz 12). */
const POWER = [36, 25],
  RANGE = 60;
const COMBO = ["sol", "sag", "kros"],
  BLADE = ["savur", "capraz", "sapla"];
/** Kaçanların hızı (m/sn). */
const FLEE = PACE.flee;
const HP = { w: 52, c: 58, z: 95, p: 130 };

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
const lawless = () => ({ h: 0, eta: 0, lost: 0, cuff: 0, res: 0, ko: 0, cars: [], sent: 0 });
export const fightOf = (n) => (n.f ??= fresh());
export const lawOf = (n) => (n.law ??= lawless());
/** 0 temiz, 1 zabıta, 2 polis, 3 takviye */
export const stars = (n) => {
  const h = n.law?.h || 0;
  return h >= 2.3 ? 3 : h >= 1.15 ? 2 : h >= 0.4 ? 1 : 0;
};
/** Kayıttan gelen geçici sokak durumunu siler. */
export function forget(n) {
  for (const k of ["mob", "f", "law", "street", "atk", "tag", "wave", "honk", "racing", "lastHello", "knife", "pistol", "sh", "dance", "kp", "kgone", "brawl", "seat", "seatV", "mate"]) delete n[k];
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
  AT_ONCE = new Set(["korku", "bicakKorku", "silahKorku", "polis", "bicakPolis", "silahPolis", "zabita", "haberTayfa", "haberPolis", "haberYaya"]); // çığlık, polis ve haber beklemez: iki ses üst üste binebilir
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

/** Olaya karışan kişinin sözü: kendi sesinde kaydı olanlardan seçilir, balon ses bitene kadar durur. */
export function say(a, group, ticks = 150, line = -1) {
  if (talking(a) >= roomFor(group)) return void (a.next = [group, ticks, line, beat + PATIENCE]);
  const [voice] = voiceOf(a.k, a.i);
  a.next = null;
  a.say = line < 0 ? pickLine(group, voice) : lineOf(group, line);
  a.sayT = a.sayD = holdFor(voice, a.say, ticks);
  floor.set(a, beat + lengthOf(voice, a.say) - 8);
  if (SCREAMS.has(group)) noise("çığlık", a.x, a.z); // çığlığı duyan dönüp bakar
}
const SCREAMS = new Set(["korku", "bicakKorku", "silahKorku"]);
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
    said = line < 0 ? pickLine(group, voice) : lineOf(group, line);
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

/** Suç: çevredekiler görür, haber verir. */
function crime(n, v, quiet = false) {
  if (n.racing || n.brawl) return; // yarışta ve hikâyedeki tayfa kavgasında polis karışmaz
  const l = lawOf(n);
  const before = stars(n);
  l.h = min(3, l.h + v);
  l.lost = l.age = 0;
  l.spot = { x: n.x, z: n.z, dx: 0, dz: 0, at: beat, ride: riding(n) }; // ihbar edilen yer: polis oraya gelir
  // Birkaç yumruk kimseyi getirmez. Olay büyürse biri telefona sarılır, ekip 35 saniye ile bir dakika arasında yola çıkar.
  if (stars(n) && !l.eta && !l.sent) {
    l.eta = n.pistol ? 2100 : n.knife ? 2400 : quiet ? 3900 : l.h > 1.1 ? 3000 : 3600;
    const w = n.mob?.find((a) => a.k === "w" && !a.down && ["watch", "shout", "flee"].includes(a.st));
    if (w) say(w, "bagiran", 190, 4);
  } else if (before && stars(n) > before && l.sent) l.more = 1200;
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
  const f = n.f;
  let seen = 0;
  for (const p of people(n, t, r)) {
    if (p.down || p.k === "p" || p.k === "z" || p.cover || !notices(n, p)) continue;
    seen++;
    if (p.k === "c") {
      if (p.idle) chat.has("c" + p.i) || (p.i % 5 < 2 && chatter("c" + p.i, armWord(n, "Tayfa"), 170));
      else {
        if (random() < 0.4 && quiet()) say(p, armWord(n, "Tayfa"), 150);
        // silaha yumrukla karşı duran azdır; gözü kara olanlar sipere girip fırsat kollar
        if (n.pistol && !p.boss && !n.brawl && p.st === "fight" && !brave(p) && random() < 0.55) ((p.st = "flee"), (p.t = 0), (p.quit = true), (p.tac = "hide"));
      }
      continue;
    }
    if (p.idle && busy.size > 9) continue;
    const a = p.idle ? wake(n, p, "flee") : p;
    if (a.st === "fight" && temper(a.i) === "kavgaci" && random() < (n.pistol ? 0.1 : 0.35)) continue; // gözü kara olan kalır
    a.st = "flee";
    a.t = 0;
    a.pose = "";
    a.tac = n.pistol ? "hide" : ""; // silahtan saklanır, bıçaktan uzaklaşır
    if (random() < 0.6 && quiet(2)) say(a, armWord(n, "Korku"), 150);
  }
  // Aynı bıçak ya da silah her saniye yeniden suç sayılmaz.
  if (seen && f.tick - (f.shown ?? -9999) > 900) {
    f.shown = f.tick;
    crime(n, n.pistol ? 0.3 : 0.22);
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
      crime(n, 0.14);
      gather(n, people(n, t, 11).filter((p) => p.idle && p.k === "w" && witness(n, p)));
    }
    return;
  }
  if (a.k !== "w" || !calm) return;
  const m = armed(n) ? "korkak" : temper(a.i);
  a.st = m === "korkak" ? "flee" : m === "bagiran" && random() < 0.65 ? "shout" : "fight";
  a.t = 0;
  crime(n, 0.11);
  // Yanındaki arkadaşı da karışır.
  const mates = people(n, t, 9).filter((p) => p.idle && p.k === "w" && witness(n, p));
  const pal = mates.find((p) => W.group(p.i) === W.group(a.i));
  if (pal && temper(pal.i) !== "korkak" && random() < 0.75) say(wake(n, pal, "fight"), "tayfa", 160);
  gather(n, mates.filter((p) => p !== pal));
}
/** Olayı görüyor ya da sesinden duyuyor mu? Yumruk sesi on metreye gider, duvarın ardına pek geçmez. */
const witness = (n, p) => sight(p, n, light) > 0 || hears(p, { x: n.x, z: n.z, r: LOUD.yumruk }) > 0.12;
/** Yakındakiler durup bakar, telefonuyla çeker ya da kaçar. */
function gather(n, crowd) {
  for (const p of crowd.slice(0, 3)) {
    if (busy.size > 9) break;
    const w = wake(n, p, temper(p.i) === "korkak" && dist(p, n) < 4 ? "flee" : "watch");
    w.pose = w.st === "watch" && random() < 0.45 ? "film" : "";
    w.cd = 20 + random() * 120;
  }
}

function knock(n, a, dir, power = 1, gun = false) {
  drop(a);
  noise("düşme", a.x, a.z);
  a.down = a.dd = Math.round((a.cut ? 520 : 300) + random() * 170);
  a.hit = 0;
  a.mt = 0;
  a.vx = sin(dir) * 0.085 * power;
  a.vz = -cos(dir) * 0.085 * power;
  a.hp = 0;
  a.kos++;
  a.next = null;
  lawOf(n).ko++;
  emit("fall", { x: a.x, z: a.z, p: power });
  if (a.k === "c" && n.mob.filter((m) => m.k === "c" && m.st === "fight" && !m.down).length === 0) {
    const id = Math.floor(a.i / 5);
    (n.calm ??= [])[id] = 3600;
    if (!gun) n.crewWins = (n.crewWins || 0) + 1;
    emit("note", { text: W.crews[id].name + " dağıldı" });
    for (const m of n.mob) if (m.k === "c") m.quit = true;
  }
  // Arkadaşının bıçakla ya da silahla düştüğünü gören kaçabilir.
  if (!a.cut) return;
  const saw = n.mob.filter((m) => m !== a && !m.down && dist(m, a) < 26 && open(m, a, 1.6, 0.6));
  for (const m of saw) if (m.st === "fight" && random() < 0.4) ((m.st = "flee"), (m.t = 0), (m.tac = n.pistol ? "hide" : ""), drop(m), say(m, m.k === "c" ? armWord(n, "Tayfa") : armWord(n, "Korku"), 150));
  const pal = saw.find((m) => (a.k === "c" ? m.k === "c" : a.k === "p" && m.k === "p"));
  if (pal) report(n, pal, "dustu");
}

function hurt(n, a, mv, t) {
  const m = MOVES[mv],
    f = n.f,
    dir = toward(n, a);
  f.calm = 0;
  noise("yumruk", a.x, a.z, true);
  if ((a.k === "p" || a.k === "z") && random() < 0.22) {
    emit("block", { x: a.x, z: a.z });
    a.cd = min(a.cd, 12);
    lawOf(n).res = 300;
    return;
  }
  const dmg = m.dmg * (f.counter > 0 ? 1.5 : 1) * (0.86 + random() * 0.28);
  f.counter = 0;
  a.hp -= dmg;
  a.hit = a.hd = m.stun;
  a.hs = mv === "sol" ? -1 : 1;
  a.mt = 0;
  a.a = wrap(dir + PI);
  a.vx = sin(dir) * m.push;
  a.vz = -cos(dir) * m.push;
  a.cut = !!m.blade;
  emit("hit", { x: a.x, z: a.z, y: mv === "tekme" ? 1.08 : m.blade ? 1.25 : 1.5, p: dmg / (m.blade ? 34 : 20), dir, who: a.k + a.i, blade: m.blade, hz: groanOf(voiceOf(a.k, a.i)[0]) });
  if (a.k === "p" || a.k === "z") {
    crime(n, a.k === "p" ? 0.5 : 0.8);
    lawOf(n).res = 420;
    if (random() < 0.6 && !midWord(a)) a.k === "p" ? say(a, "polis", 130, 6) : say(a, "zabita", 130, 5);
  } else {
    react(n, a, t);
    crime(n, m.blade ? 0.24 : 0.035);
  }
  if (a.hp <= 0) (n.downs = (n.downs || 0) + 1), a.k !== "p" && a.k !== "z" && crime(n, 0.14);
  if (a.hp <= 0) return knock(n, a, dir, mv === "tekme" || mv === "kros" || mv === "sapla" ? 1.25 : 0.8);
  if (a.k === "w" || a.k === "c")
    if ((random() < 0.72 || a.say < 0) && !midWord(a)) say(a, a.st === "flee" ? "korku" : a.st === "shout" ? "bagiran" : "kizgin", 125);
}

/** Oyuncunun vuruşu tam isabet anında. */
function strike(n, mv, t, peers) {
  const m = MOVES[mv];
  let best = null,
    bd = m.reach;
  for (const p of people(n, t, 3)) {
    if (p.down) continue;
    const d = dist(n, p);
    if (d < bd && (abs(wrap(toward(n, p) - n.a)) < 1.2 || d < 0.7)) ((best = p), (bd = d));
  }
  const K = kubraFor(n);
  if (!best && K && dist(n, K) < m.reach && abs(wrap(toward(n, K) - n.a)) < 1.2) return kubraSays("kubraKizgin", 170);
  if (best) return hurt(n, best.idle ? wake(n, best, "calm") : best, mv, t);
  const pal = peers.find((p) => !riding(p) && dist(n, p) < m.reach && abs(wrap(toward(n, p) - n.a)) < 1.2);
  if (pal) {
    n.atk = { to: pal.tag, n: ((n.atk?.n || 0) % 1e6) + 1, m: mv };
    emit("hit", { x: pal.x, z: pal.z, y: 1.45, p: m.dmg / 20, dir: toward(n, pal), blade: m.blade, clean: pal.style === 15, hz: groanOf(heroVoice(pal.style || 0)) });
  }
}

// --- Silah ---
const gunOf = (n) => W.guns[n.gun === 1 ? 1 : 0];
/** Yer değiştiren engeller: ekip arabaları, trafik, bizim duran arabamız. Işınlar ve siper arayanlar bunları da hesaba katar. */
function moversNear(n, peers, t) {
  const out = [],
    add = (x, z, a, moving, id = -1, [size, h] = []) => hypot(x - n.x, z - n.z) < RANGE + 5 && out.push(Object.assign(carBox(x, z, a, size, h), { v: moving, id }));
  for (const p of [n, ...peers]) for (const c of p.law?.cars || []) add(c.x, c.z, c.a, abs(c.v) > 0.2);
  if (n.park?.car && !n.ride) add(n.park.x, n.park.z, n.park.a, false);
  if (t != null && (armed(n) || n.mob.length))
    for (let i = 0; i < W.cars; i++) {
      const c = W.trafficAt(i, t);
      add(c[0], c[1], c[3] ?? 0, true, i, W.carSize(i));
    }
  return out;
}
/**
 * Ekranın ortasındaki noktanın gösterdiği yer. n.f.ray kameradan çıkan ışındır (yükseklikler oyuncunun bastığı yere göre).
 * Dönen: { x, y, z, a: oraya bakan açı, on: vurulan kişi, head, kind: "man" | "pal" | "kubra" | "car" | "wall" | "ground" | "air" }
 */
export function aimAt(n, t, peers = []) {
  const r = n.f?.ray;
  if (!r) return null;
  const h = hypot(r.dx, r.dz) || 1e-6,
    ux = r.dx / h,
    uz = r.dz / h,
    up = r.dy / h,
    s0 = (n.x - r.x) * ux + (n.z - r.z) * uz + 0.35; // kamera arkada: ışın oyuncunun hizasından başlar
  let end = RANGE + s0,
    kind = "air",
    on = null;
  const look2 = (p, what) => {
    const s = (p.x - r.x) * ux + (p.z - r.z) * uz;
    if (s < s0 + 0.15 || s > end) return;
    const far = s - s0,
      side = abs((p.x - r.x) * uz - (p.z - r.z) * ux),
      y = r.y + up * s;
    // Uzaktaki hedefte nokta biraz yardım eder: telefonda parmakla nişan alınıyor.
    if (side > 0.3 + min(0.34, far * 0.013) || y < -0.25 || y > (p.low ? 1.18 : 1.95) + min(0.3, far * 0.01)) return; // çömelenin üstünden geçer
    ((end = s), (on = p), (kind = what));
  };
  for (const p of people(n, t, RANGE)) if (!p.down && p.st !== "actor") look2(p, "man");
  for (const p of peers) if (!riding(p) && !p.f?.down) look2(p, "pal");
  const K = kubraFor(n);
  if (K) look2(K, "kubra");
  // Önüne çıkan ilk şey: yer, duvar, eşya ya da araba. Alçak olanların üstünden geçer.
  let stop = on ? end - 0.45 : end,
    car = -1;
  const y0 = r.y + up * s0,
    floorAt = up < 0 ? s0 + y0 / -up : 1e9;
  if (floorAt < stop) ((stop = end = floorAt), (kind = "ground"), (on = null));
  const k = cast(r.x + ux * s0, r.z + uz * s0, y0, r.x + ux * stop, r.z + uz * stop, r.y + up * stop);
  if (k < 1) {
    const o = lastHit();
    ((end = s0 + (stop - s0) * k), (kind = o.kind === "araba" ? "car" : "wall"), (on = null), (car = o.id ?? -1));
  }
  const x = r.x + ux * end,
    z = r.z + uz * end,
    y = max(0.02, r.y + up * end);
  // Köşede namlunun önü kapalıysa mermi oraya çarpar.
  const m = { x: n.x + 0.22 * cos(n.a), z: n.z + 0.22 * sin(n.a) },
    far = hypot(x - m.x, z - m.z);
  if (far > 0.8) {
    const u = min(2.6, far - 0.5) / far,
      q = { x: m.x + (x - m.x) * u, z: m.z + (z - m.z) * u },
      c = cast(m.x, m.z, 1.6, q.x, q.z, 1.6);
    if (c < 1 && lastHit().kind === "duvar") {
      ((q.x = m.x + (q.x - m.x) * c), (q.z = m.z + (q.z - m.z) * c));
      return { ...q, y: 1.4, a: toward(n, q), on: null, kind: "wall" };
    }
  }
  return { x, y, z, a: atan2(x - n.x, n.z - z), on, kind, head: !!on && y > (on.low ? 0.78 : 1.52), car };
}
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
  const m = { x: n.x + 0.62 * sin(n.a) + 0.16 * cos(n.a), y: 1.44, z: n.z - 0.62 * cos(n.a) + 0.16 * sin(n.a) };
  n.sh = [((n.sh?.[0] || 0) % 1e6) + 1, q.x, q.y, q.z];
  emit("shot", { ...m, tx: q.x, ty: q.y, tz: q.z, on: q.kind, gun: n.gun === 1 ? 1 : 0, me: true, car: q.car });
  if (f.ammo <= 0) reload(n);
  noise("silah", n.x, n.z, true);
  const crowd = people(n, t, LOUD.silah).some((p) => !p.down && hears(p, { x: n.x, z: n.z, r: LOUD.silah }));
  if (q.kind === "man") shot(n, q.on.idle ? wake(n, q.on, "calm") : q.on, q, t);
  else if (q.kind === "kubra") kubraSays("kubraSilah", 170, false, 2);
  else if (q.kind === "pal") n.atk = { to: q.on.tag, n: ((n.atk?.n || 0) % 1e6) + 1, m: "mermi" };
  gunshot(n, t);
  pinDown(n, m, q);
  // Silah sesini duyan polisi arar; ıssızda kimse duymaz.
  if (crowd && !n.brawl && !n.racing) {
    const l = lawOf(n);
    l.gun = 1;
    if (l.h < 1.2) l.h = max(l.h, 1.05);
    crime(n, 0.16);
  }
}
function reload(n) {
  const f = fightOf(n);
  if (f.load > 0) return;
  f.load = Math.round(gunOf(n).load * 60);
  noise("şarjör", n.x, n.z, true); // yakındaki duyar: "şarjör değiştiriyor!"
  emit("load", { x: n.x, z: n.z });
}
/** Mermi birine değdi. */
function shot(n, a, q, t) {
  const dir = q.a,
    cop = a.k === "p" || a.k === "z";
  a.hp -= POWER[n.gun === 1 ? 1 : 0] * (q.head ? 2.1 : 1) * (0.88 + random() * 0.24);
  a.hit = a.hd = 24;
  a.hs = random() < 0.5 ? -1 : 1;
  a.mt = 0;
  a.a = wrap(dir + PI);
  a.vx = sin(dir) * 0.03;
  a.vz = -cos(dir) * 0.03;
  a.cut = true;
  emit("hit", { x: a.x, z: a.z, y: clamp(q.y, 0.5, 1.7), p: 0.9, dir, who: a.k + a.i, shot: true, hz: groanOf(voiceOf(a.k, a.i)[0]) });
  if (cop) {
    crime(n, 1);
    lawOf(n).res = 500;
  } else {
    crime(n, 0.35);
    if (a.k === "c") {
      // tayfası dağılıp siper alır; gözü kara olanlar oradan fırsat kollar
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
    } else if (a.k === "w") ((a.st = "flee"), (a.t = 0), (a.pose = ""), (a.tac = "hide"));
  }
  if (a.hp <= 0) return knock(n, a, dir, 0.7, true); // kavga görevlerine sayılmaz
  if (a.k === "c" && random() < 0.6) report(n, a, "vuruldum");
  else if (!cop && !midWord(a)) say(a, a.k === "c" ? "kizgin" : "korku", 125);
}
/** Polisin atışı: uzaksan, hareket ediyorsan ya da bir şeyin arkasındaysan ıskalar. bare: ne kadarın açıkta (0–1) */
export function copShot(n, a, P, d, bare = 1) {
  const move = abs(n.v) > 4 ? 0.45 : abs(n.v) > 1 ? 0.7 : 1,
    hit = random() < clamp(0.66 - d * 0.024, 0.16, 0.6) * move * (bare > 0.9 ? 1 : bare > 0.5 ? 0.65 : 0.35),
    dir = toward(a, P);
  noise("silah", a.x, a.z);
  const u = !hit && bare < 0.9 ? cast(a.x, a.z, MUZZLE, P.x, P.z, 0.9) : 1;
  if (u < 1 && d * (1 - u) < 4.5) {
    // arkasına saklandığın arabaya ya da duvara çarptı
    const o = lastHit();
    return emit("shot", { x: a.x + 0.6 * sin(dir), y: 1.44, z: a.z - 0.6 * cos(dir), tx: a.x + (P.x - a.x) * u, ty: MUZZLE - (MUZZLE - 0.9) * u, tz: a.z + (P.z - a.z) * u, gun: 0, on: o.kind === "araba" ? "car" : "wall", who: a.k + a.i });
  }
  const off = hit ? 0 : (random() < 0.5 ? -1 : 1) * (0.5 + random() * 0.7),
    k = hit ? d : d + 9;
  emit("shot", {
    x: a.x + 0.6 * sin(dir) + 0.16 * cos(dir),
    y: 1.44,
    z: a.z - 0.6 * cos(dir) + 0.16 * sin(dir),
    tx: a.x + k * sin(dir) + off * cos(dir),
    ty: hit ? 1.2 : 0.9 + random(),
    tz: a.z - k * cos(dir) + off * sin(dir),
    gun: 0,
    on: hit ? "man" : "air",
    who: a.k + a.i,
  });
  if (hit) take(n, a, "mermi", 0.5);
}

const near = (n, t, r) =>
  people(n, t, r)
    .filter((p) => !p.down)
    .sort((p, q) => dist(p, n) - dist(q, n))[0];

/** Kavga ve selam düğmeleri. Bu ad bir sokak hareketi değilse null döner. */
export function playerMove(n, name, t, peers = []) {
  if (!["selam", "vur", "sol", "sag", "tekme", "gard", "gard0", "siyir", "silah", "vur0"].includes(name)) return null;
  const f = fightOf(n);
  if (name === "gard0") return (f.g = 0), "";
  if (name === "vur0") return (f.trig = 0), "";
  if (riding(n)) return "Önce araçtan in";
  if (indoors(n)) return "İçeride olmaz";
  if (f.down) return "";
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
    const foe = near(n, t, 3.5),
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
    let foe = near(n, t, 3.1);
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
  const p = near(n, t, 4.2),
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
    chatter("c" + p.i, "tayfaSelam", 190, true, n.rep[id] > 1 ? 4 : 3);
    if (n.rep[id] > 1) n.life = min(100, (n.life ?? 100) + 25);
    return "";
  }
  if (p.idle) {
    chatter("w" + p.i, "selam", 170, true);
    if (n.lastHello !== p.i) ((n.lastHello = p.i), (n.hellos = (n.hellos || 0) + 1));
  } else if (p.st === "cop") a_say(p);
  else if (p.k === "z" || p.k === "p") say(p, "polisGitti", 150, 2);
  else if (p.st === "watch" || p.st === "back") say(p, p.angry ? "kacti" : p.k === "c" ? "tayfaSelam" : "selam", 150);
  else say(p, "kizgin", 140);
  return "";
}
const a_say = (a) => say(a, a.k === "z" ? "zabita" : "polis", 150);

// --- Kübra: parkın köşesinde, kendi motorunun yanında durur. Kavgaya girmez ama lafını esirgemez. ---
/** Oyuncu Kübra olarak oynuyorsa parkta Kübra yoktur. */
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
  else kubraSays("kubra", 200, false, (n.kubra ? 3 : 0) + Math.floor(random() * 3));
}

/** Bir vuruş oyuncuya geldi. */
function take(n, from, mv, scale) {
  const f = fightOf(n),
    m = MOVES[mv],
    dir = toward(from, n);
  if (f.down || riding(n)) return;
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
  if (!n.life) {
    f.down = f.dd = 260;
    f.g = 0;
    f.fall = cos(wrap(dir - n.a)) > 0 ? -1 : 1;
    emit("fall", { x: n.x, z: n.z, p: 1, me: true, dir, wound: mv === "mermi" || !!m.blade, clean: n.style === 15 });
    for (const a of n.mob || [])
      if (a.st === "fight") ((a.st = "back"), (a.t = 0), (a.angry = true), random() < 0.6 && quiet() && say(a, "yendi", 190));
  }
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

function stepPerson(n, a, t, P, hidden) {
  a.t++;
  const her = a.vs && a.st === "fight" && ally(n); // hikâyede Kübra'ya saldıran
  if (her) P = her;
  if (a.sayT > 0) a.sayT--;
  if (a.next) takeTurn(a);
  if (a.cd > 0) a.cd--;
  if (a.vx || a.vz) {
    const x = a.x + a.vx,
      z = a.z + a.vz;
    if (free(x, z, 0.3, a)) ((a.x = x), (a.z = z));
    a.vx *= 0.88;
    a.vz *= 0.88;
    if (abs(a.vx) + abs(a.vz) < 0.002) a.vx = a.vz = 0;
  }
  a.w = 0;
  if (a.pose === "dash") a.pose = ""; // koşusu sürüyorsa toCover yeniden yazar
  const d = dist(a, P),
    m = a.mind,
    tale = her || n.brawl; // hikâyenin kavgasında herkes karşısındakini bilir
  if (a.down) {
    if (a.dd - a.down === 80 && a.k !== "p" && a.k !== "z") say(a, a.ran ? "ezildi" : "yerde", 150);
    if (!--a.down) {
      a.hp = HP[a.k] * 0.55;
      a.t = 0;
      if (a.boss) ((a.st = "actor"), (a.hp = 24)); // hikâyenin kişisi kaçmaz, konuşmak için kalkar
      else if (a.k === "p" || a.k === "z") a.st = "cop";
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
    if (a.t === 150) crime(n, 0.06);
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
    if (a.cd <= 0) (quiet() && say(a, "izleyen", 135), (a.cd = 190 + random() * 260));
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
      if (d > 25 || a.t > 900) a.gone = true;
    } else if (dh < 0.32) {
      a.a = wrap(a.a + clamp(wrap(h.a - a.a), -0.14, 0.14));
      if (abs(wrap(h.a - a.a)) < 0.2) a.gone = true;
    } else {
      go(n, a, toward(a, path(a, way(a, h))), dh > 7 ? 2 : 1.35);
      if (a.t > 700 && d > 17 && dist(h, P) > 12) a.gone = true;
      if (a.t > 2400) a.gone = true;
    }
  } else if (a.st === "cop") stepOfficer(n, a, P, d, hidden, t);
  else if (a.st === "leave") {
    const c = lawOf(n).cars.find((q) => q.id === a.car);
    if (c && a.k === "p") {
      go(n, a, toward(a, path(a, way(a, c))), PACE.ara);
      if (dist(a, c) < 1.7 || a.t > 900) ((a.gone = true), c.crew++);
    } else {
      go(n, a, toward(P, a), 1.6);
      if (d > 25 || a.t > 1500) a.gone = true;
    }
  }
}

/** Zabıta ve polis: yaklaş, uyar, direnirse jop, yakalarsa kelepçe. Görmüyorsa arar, tanığa sorar. */
function stepOfficer(n, a, P, d, hidden, t) {
  const l = lawOf(n),
    f = fightOf(n),
    m = a.mind;
  a.torch = false;
  if (l.jail) return void (drop(a), (a.pose = "cuff"), face(a, P));
  if (!l.h) return void (drop(a), (a.pose = ""), (a.st = "leave"), (a.t = 0));
  if (hidden) {
    drop(a);
    face(a, P);
    if (d > 2.5) go(n, a, toward(a, way(a, P)), PACE.ara);
    l.lost += 0.8;
    return;
  }
  // Zabıta bıçağa ve silaha tek başına girmez: uzakta durur, polisi çağırır.
  const shy = a.k === "z" && armed(n);
  if (shy && !l.called && sees(m, beat)) {
    l.called = 1;
    crime(n, 0.5);
    n.pistol ? say(a, "silahPolis", 170, 1) : say(a, "bicakPolis", 170, 2);
  }
  // Silah çektiysen polis de çeker: siperin arkasından uyarır, bırakmazsan ateş eder. Zabıta silahsızdır, siperde bekler.
  if (a.pose === "aim" && !n.pistol) a.pose = "";
  if (n.pistol && !n.ride && !f.down && d < 34 && beat - max(m.gun, m.shot) < 900 && (a.k === "p" ? gunfight : waitBehind)(n, a, P, d)) return;
  const known = f.down || sees(m, beat);
  if (!known) {
    // gözden kaybetti: telsizdeki son yere gider, köşelere bakar, seni gören yayaya sorar
    if (a.cover) drop(a);
    askAround(n, a, t);
    a.torch = W.dark(); // gece fenerle arar
    a.pose = a.k === "p" && n.pistol ? "aim" : a.pose === "look" ? "look" : ""; // silahlı adamı silahı elinde arar
    return void hunt(n, a, a.lost && beat - a.lost > 260 ? PACE.ara : a.k === "p" ? PACE.police : PACE.guard);
  }
  if (a.pose === "look") a.pose = "";
  a.look = 0;
  if (a.cover) drop(a);
  const others = n.mob.filter((b) => b !== a && b.st === "cop" && !b.down && dist(b, P) < d).length,
    want = shy ? (n.pistol ? 9 : 4) : others ? 1.35 : 1.05,
    run = a.k === "p" ? PACE.police : PACE.guard;
  // İki memur üst üste binmesin.
  for (const b of n.mob)
    if (b !== a && !b.down && dist(b, a) < 0.7) {
      const q = toward(b, a);
      if (free(a.x + 0.012 * sin(q), a.z - 0.012 * cos(q), 0.3, a)) ((a.x += 0.012 * sin(q)), (a.z -= 0.012 * cos(q)));
    }
  if (d > want) go(n, a, toward(a, path(a, way(a, P))) + (others && d < 9 ? 0.25 * a.side : 0), d > 3 ? run : 2);
  else face(a, P);
  if (shy) return void (a.pose = "");
  if (a.cd <= 0 && a.sayT <= 0) {
    armed(n) ? say(a, armWord(n, "Polis"), 150, n.pistol && a.k === "z" ? 1 : -1) : a_say(a);
    a.cd = max(a.cd, 0);
    if (d > 7 && a.k === "z") emit("whistle", { x: a.x, z: a.z });
    a.talk = 230 + random() * 160;
    a.cd = a.k === "p" && d < 2.2 ? 25 : 60;
  }
  const resist = l.res > 0 || armed(n) || (f.mt > 0 && f.mv !== "siyir");
  if (d < 1.55 && resist && !f.down) {
    a.pose = "";
    if (a.cd <= 34 && a.k === "p") {
      a.mv = "jop";
      a.mt = a.md = MOVES.jop.d + 7;
      a.cd = 70 + random() * 45;
    } else if (a.k === "z" && a.cd <= 0) {
      a.mv = "sag";
      a.mt = a.md = MOVES.sag.d + 9;
      a.cd = 110;
    }
  } else if (d < 1.5 && !riding(n)) {
    a.pose = "cuff";
    l.cuff += 1;
  } else if (d < 2.4 && riding(n) && abs(n.v) < 1.2) {
    a.pose = "cuff";
    l.cuff += 1;
  } else a.pose = "";
}

// --- ekip arabası: yol ızgarasında oyuncunun en son görüldüğü ya da ihbar edildiği yere gider ---
const nearRoad = (v) => roads.reduce((b, r) => (abs(r - v) < abs(b - v) ? r : b));
function roadGoal(P) {
  const rx = nearRoad(P.x),
    rz = nearRoad(P.z);
  return abs(P.x - rx) <= abs(P.z - rz)
    ? { ax: "z", c: rx, s: clamp(P.z, -164, 164) }
    : { ax: "x", c: rz, s: clamp(P.x, -164, 164) };
}
let carId = 0;
function callCar(n, P, flip) {
  const g = roadGoal(P);
  let s = g.s + (flip ? -95 : 95) * (g.s > 40 ? -1 : g.s < -40 ? 1 : random() < 0.5 ? 1 : -1);
  s = clamp(s, -164, 164);
  const c = { id: ++carId, ax: g.ax, c: g.c, s, v: 14, dir: g.s > s ? 1 : -1, crew: 2, st: "come", t: 0, off: 2 };
  place(c, 1);
  lawOf(n).cars.push(c);
  return c;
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
  const l = lawOf(n);
  let S = l.spot || P;
  // Araçla kaçanı gördüğü yere varıp bulamadıysa aynı yöne bir süre daha gider.
  if (c.st !== "go" && S.ride && beat - S.at > 60 && dist(c, S) < 16 && (S.on || 0) < 3 && abs(S.dx) + abs(S.dz) > 3) {
    const v = hypot(S.dx, S.dz);
    l.spot = S = { ...S, x: clamp(S.x + (S.dx / v) * 46, -166, 166), z: clamp(S.z + (S.dz / v) * 46, -166, 166), on: (S.on || 0) + 1 };
  }
  const g = roadGoal(S);
  let to, turn;
  if (c.st === "go") to = c.s + c.dir * 40;
  else if (c.ax === g.ax && c.c === g.c) to = g.s;
  else if (c.ax !== g.ax) ((to = g.c), (turn = g));
  else ((to = nearRoad(g.s)), (turn = { ax: c.ax === "z" ? "x" : "z", c: nearRoad(g.s) }));
  const gap = abs(to - c.s),
    chase = S.ride && (beat - S.at < 240 ? abs(n.v) > 3 : (S.on || 0) < 3 && abs(S.dx) + abs(S.dz) > 3);
  if (c.st !== "go" && gap > 1) c.dir = to > c.s ? 1 : -1;
  let vmax = c.st === "go" ? 10 : S.ride ? (gap > 45 ? 25 : 19) : gap > 45 ? 16 : 12; // yaya peşinde acele etmez
  if (turn) vmax = min(vmax, Math.sqrt(30 + 11 * gap));
  else if (c.st !== "go") vmax = min(vmax, Math.sqrt(max(0, 13 * (gap - (chase ? 4.5 : 6.5)))));
  // Önüne çıkan kimseyi ezmez: aradaki boşluğa göre frenler, dibindeyse durur.
  let near = 99;
  for (const [q, l2, w2] of [[P, riding(n) ? 1 : 0.35, 0.35], ...(n.mob || []).filter((m) => m.k !== "p").map((m) => [m, 0.35, 0.3])]) {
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
  c.off += ((ahead ? 0 : 2) - c.off) * 0.05;
  const px = c.x,
    pz = c.z;
  place(c, 0.16);
  c.roll = hypot(c.x - px, c.z - pz) * 60;
  const d = dist(c, S);
  if (c.st === "go") return dist(c, P) > 75 || abs(c.s) > 165 ? void (c.gone = true) : undefined;
  // Memurlar iner / yetişemezse geri biner.
  if (c.crew === 2 && c.v < 0.6 && !turn && gap < 9 && d < 38 && !chase && l.h) {
    for (const s of [1, -1]) {
      let x = c.x + s * 1.35 * cos(c.a),
        z = c.z + s * 1.35 * sin(c.a);
      const a = wake(n, { k: "p", i: c.id * 2 + (s > 0 ? 0 : 1), x, z, a: c.a }, "cop");
      a.car = c.id;
      a.cd = s > 0 ? 0 : 60;
      learn(a.mind, S, S.at, "haber"); // ihbarı telsizden biliyor
    }
    c.crew = 0;
    emit("door", { x: c.x, z: c.z });
  } else if (c.crew < 2 && l.h) {
    const mine = n.mob.filter((a) => a.car === c.id);
    if (!mine.length) c.crew = 2;
    else if (d > 24 && mine.every((a) => !a.down && dist(a, S) > 20)) {
      for (const a of mine) a.gone = true;
      c.crew = 2;
    }
  }
}

/** Hiçbir polis bu kadar adım (12 sn) seni görmezse izini kaybettirirsin. */
export const LOSE = 720;
/** Yakalanma: ceza ve karakol. Ceza her zaman aynıdır. */
export const FINE = 75;
function busted(n, P) {
  const l = lawOf(n),
    s = stars(n),
    polis = n.mob.some((a) => a.k === "p" && a.st === "cop");
  const fine = min(n.cash, FINE);
  n.cash -= fine;
  l.h = 0;
  l.cuff = 0;
  l.eta = l.res = l.sent = 0;
  for (const a of n.mob) {
    if (a.st === "fight" || a.st === "watch" || a.st === "shout") ((a.st = "back"), (a.t = 0));
    if (a.st !== "cop") continue;
    // Ekran kararana kadar polisler oyuncuyu bırakmaz.
    if (polis && a.k === "p") ((a.pose = "cuff"), (a.mt = 0));
    else ((a.st = "leave"), (a.t = 0), (a.pose = ""));
  }
  if (!polis) {
    const z = n.mob.find((a) => a.k === "z");
    if (z) say(z, "zabita", 190, 4);
    n.tickets = (n.tickets || 0) + 1;
    emit("ticket", { fine });
    return;
  }
  n.busts = (n.busts || 0) + 1;
  n.knife = n.pistol = false;
  l.jail = { t: 0, fine, s };
  emit("busted", { fine, s });
}

function stepLaw(n, t, P, hidden) {
  const l = lawOf(n);
  if (l.jail) {
    // ekran kararır, sonra karakolun önünde
    if (++l.jail.t === 95) {
      if (n.ride) {
        n.park = { x: n.x, z: n.z, a: n.a, ...(n.b === 2 || n.b === 8 ? { car: true } : {}) };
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
      n.mob = [];
      l.cars = [];
      emit("free", {});
    }
    if (l.jail.t > 190) n.law = lawless();
    return;
  }
  if (l.res > 0) l.res--;
  const s = stars(n);
  if (l.eta && !--l.eta && l.h) {
    l.sent = s;
    const S = (l.spot ||= { x: P.x, z: P.z, dx: 0, dz: 0, at: beat, ride: riding(n) });
    if (s === 1) {
      const g = [
        [0, 22],
        [0, -22],
        [22, 0],
        [-22, 0],
      ]
        .map(([x, z]) => ({ x: S.x + x, z: S.z + z }))
        .filter((q) => free(q.x, q.z, 0.4) && dist(q, P) > 14)
        .sort((p, q) => cos(toward(P, p) - n.a) - cos(toward(P, q) - n.a))[0] || { x: P.x, z: P.z + 15 };
      const a = wake(n, { k: "z", i: 0, ...g, a: toward(g, S) }, "cop");
      a.cd = 0;
      learn(a.mind, S, S.at, "haber");
      emit("whistle", { x: a.x, z: a.z });
      emit("note", { text: "Zabıta geliyor" });
    } else {
      callCar(n, S, false);
      emit("note", { text: "Polis yolda!" });
    }
  }
  // Olay büyürse takviye
  if (l.more > 0) l.more--;
  if (l.sent && s > l.sent && !l.more) {
    l.sent = s;
    if (l.cars.length < 2) callCar(n, l.spot || P, l.cars.length > 0);
    emit("note", { text: s === 3 ? "Takviye ekip çağrıldı!" : "Polis yolda!" });
  }
  for (const c of l.cars) {
    if (c.crew && c.st !== "go") carLooks(n, c, eyesOn, light); // arabadakiler de dışarı bakar
    stepCar(n, c, t, P);
  }
  l.cars = l.cars.filter((c) => !c.gone);
  // Kimse aranmıyorsa küçük olaylar yavaşça unutulur.
  if (l.h && !s && !l.eta && !l.sent && (n.f?.calm ?? 999) > 500) l.h = max(0, l.h - 0.0004);
  if (!l.h) {
    for (const c of l.cars)
      if (c.st !== "go" && (c.crew === 2 || c.t > 5000 || !n.mob.some((a) => a.car === c.id))) c.st = "go";
    if (!l.cars.length && !n.mob?.some((a) => a.k === "z" || a.k === "p")) l.sent = l.ko = l.gun = 0;
    return;
  }
  // Gözden kaybolma: yakında olmaları yetmez, birinin seni gerçekten görmesi gerekir.
  const cops = n.mob.filter((a) => a.st === "cop" && !a.down);
  const seen = !hidden && (cops.some((a) => sees(a.mind, beat)) || l.cars.some((c) => c.crew && c.mind && sees(c.mind, beat)));
  l.seen = seen;
  if (l.eta || seen) l.lost = 0;
  else l.lost++;
  // Uzun süre yeni bir olay çıkmazsa peşini bırakırlar.
  if (!l.eta) l.age = (l.age || 0) + 1;
  if (l.lost > LOSE || (l.age > 3300 && !cops.some((a) => dist(a, P) < 7))) {
    l.h = 0;
    l.cuff = 0;
    l.lost = 0;
    delete l.spot;
    for (const a of n.mob) if (a.st === "cop") (drop(a), (a.pose = ""), (a.st = "leave"), (a.t = 0), say(a, "polisGitti", 150));
    if (l.sent) ((n.escapes = (n.escapes || 0) + 1), emit("escaped", {})); // peşinde kimse yoktuysa kaçmış sayılmazsın
    return;
  }
  // Kelepçe
  if (l.cuff > 0) {
    if (!cops.some((a) => a.pose === "cuff")) l.cuff = max(0, l.cuff - 2);
    if (n.f?.down && cops.some((a) => dist(a, P) < 3)) l.cuff += 2;
    if (l.cuff > 95) busted(n, P);
  }
  if (n.f?.down && cops.length && n.f.down < 120) busted(n, P);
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
  if (a.hp <= 0) (knock(n, a, dir, 1), (K.wins = (K.wins || 0) + 1));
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
  l.h = max(l.h, 1.6);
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
  const f = fightOf(n);
  n.mob ??= [];
  n.life ??= 100;
  const hidden = indoors(n),
    P = where(n);

  // Kim tarifesini bıraktı?
  busy.clear();
  crewBusy.clear();
  for (const p of peers)
    for (const a of p.mob || []) (a.k === "w" ? busy : a.k === "c" ? crewBusy : null)?.add(a.i);
  if (myTag) n.mob = n.mob.filter((a) => !((a.k === "w" && busy.has(a.i)) || (a.k === "c" && crewBusy.has(a.i))) || !peers.some((p) => p.tag < myTag && p.mob?.some((b) => b.k === a.k && b.i === a.i)));
  for (const a of n.mob) (a.k === "w" ? busy : a.k === "c" ? crewBusy : null)?.add(a.i);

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
  if (n.pistol && !f.down) {
    if (f.ammo == null) f.ammo = gunOf(n).capacity;
    if (f.trig) shoot(n, t, peers);
    else if (f.ammo < gunOf(n).capacity && f.tick - f.shotAt > 260) reload(n); // ortalık durulunca kendisi doldurur
  } else f.trig = 0;
  if (f.down) {
    if (!--f.down) ((n.life = 45), emit("note", { text: "Ayağa kalktın" }));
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
  if (f.px || f.pz) {
    if (!riding(n) && !hidden) {
      const x = n.x + f.px,
        z = n.z + f.pz;
      if (free(x, z, 0.42, n)) ((n.x = x), (n.z = z));
    }
    f.px *= 0.87;
    f.pz *= 0.87;
    if (abs(f.px) + abs(f.pz) < 0.002) f.px = f.pz = 0;
  }
  if (f.calm > 480 && n.life < 100 && n.food > 0 && f.tick % 40 === 0) n.life++;

  // Arkadaşın yumruğu
  for (const p of peers) {
    const k = p.atk;
    if (!k || k.to !== myTag || !MOVES[k.m]?.at) continue;
    if (k.n !== p0.get(p.tag) && p0.has(p.tag) && dist(p, n) < (k.m === "mermi" ? RANGE + 4 : 3)) take(n, p, k.m, 0.7);
    p0.set(p.tag, k.n);
  }
  for (const p of peers) if (!p0.has(p.tag)) p0.set(p.tag, p.atk?.n || 0);

  // Duyular: herkes bakar, dinler, bildiğini hafızasına yazar.
  eyesOn = hidden ? null : { x: n.x, z: n.z, v: n.v, ride: riding(n), dx: sin(n.a) * n.v, dz: -cos(n.a) * n.v, plain: !riding(n) && !armed(n) && abs(n.v) < 4.2 };
  if (beat % 10 === 0) light = lightAt(n);
  refresh(moversNear(n, peers, t));
  if (!hidden) footsteps(n, f);
  glance(n, t, eyesOn, light);
  radio(n);
  for (const a of n.mob) (think(n, a, eyesOn, light), stepPerson(n, a, t, P, hidden));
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
  crewTalk(n, peers);
  stepKubra(n);
  if (t != null && !hidden && !n.seat) contact(n, t);
}
const p0 = new Map();

function crewTalk(n, peers) {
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
  chatter("c" + c * 5, "tayfaSelam", 185, false, n.rep[c] < 0 ? 1 : n.rep[c] > 0 ? 2 : 0);
}

const bumps = new Map();
/** Yayaya omuz atma, araçla çarpma, sıyırıp geçme. */
function contact(n, t) {
  if (cool > 0) cool--;
  const v = abs(n.v);
  if (n.ride) {
    if (v < 3) return;
    const car = n.b === 2 || n.b === 8,
      s = n.v > 0 ? 1 : -1,
      L = car ? 2.1 : 0.95,
      B = car ? 0.88 : 0.36;
    for (const p of people(n, t, 5)) {
      if (p.down) continue;
      const dx = p.x - n.x,
        dz = p.z - n.z,
        along = (dx * sin(n.a) - dz * cos(n.a)) * s,
        side = dx * cos(n.a) + dz * sin(n.a);
      if (along > -0.6 && along < L + 0.18 + v / 45 && abs(side) < B + 0.22) {
        const a = p.idle ? wake(n, p, "calm") : p,
          dir = wrap((s > 0 ? n.a : n.a + PI) + clamp(side * 0.7, -0.7, 0.7));
        a.ran = 1;
        a.a = wrap(dir + PI);
        emit("hit", { x: a.x, z: a.z, y: 1, p: 1.6, dir, car: true });
        noise("çarpma", a.x, a.z, true);
        const cop = a.k === "p" || a.k === "z";
        knock(n, a, dir, clamp(v / 5.5, 1, 3));
        n.v *= car ? 0.72 : 0.5;
        n.hp = max(0, n.hp - v * (n.racing ? 0.08 : 0.35));
        crime(n, cop ? 1.4 : 0.42);
        if (cop) lawOf(n).res = 500;
      } else if (v > 7 && !cool && along > -1 && along < 2.5 && abs(side) < B + 1.5) {
        cool = 100;
        if (p.idle) chatter((p.k === "w" ? "w" : "c") + p.i, "kilpayi", 140);
        else if (p.k === "w" || p.k === "c") say(p, "kilpayi", 140);
      }
    }
    return;
  }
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
  if (n.law?.jail) return 0;
  if (!f) return 1;
  if (f.down || f.hit > 4) return 0;
  if (f.mt) return f.mv === "siyir" ? 0.5 : 0.22;
  return f.g ? 0.42 : 1;
}
/** Kavga sırasında oyuncunun bakacağı en yakın rakip. */
export const rival = (n) =>
  (n.mob || [])
    .filter((a) => (a.st === "fight" || (a.st === "cop" && n.law?.res > 0)) && !a.down && dist(a, n) < 6)
    .sort((p, q) => dist(p, n) - dist(q, n))[0];
/** Trafik için yoldaki engeller. */
export const obstacles = (n) => [...(n.mob || []), ...(n.law?.cars || []).map((c) => ({ ...c, b: 2, ride: true }))];
export { chatter, crime, toward };
