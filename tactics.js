// Sokaktakilerin aklı: bakar, dinler, bildiği yere gider, kaybedince arar, ateş altında sipere girer, çevresine haber verir.
// Neyi görüp duydukları senses.js'ten; yürüme, konuşma ve vuruş street.js'ten gelir. Kimse oyuncunun gerçek yerini bilmez,
// yalnızca hafızasındakini (a.mind) bilir.
import { EYES, PACE, audience, cast, clamp, covers, detour, dist, findCover, hears, lastHit, learn, newMind, open, perceive, reach, sees, sight, toldOf, toward, wrap } from "./senses.js";
import { armed, beat, copShot, crewBusy, emit, face, free, go, lawOf, midWord, people, quiet, say, talkIdle, wake, way, world } from "./street.js";
import { voiceOf } from "./cast.js";
import { voicesLine } from "./talk.js";

const { sin, cos, abs, PI, min, max, random } = Math;

/** Memurun el feneri: aydınlattığı uzaklık (m) ve yarı açısı */
export const TORCH = { far: 13, half: 0.38 };
/** Herkes bu kadar adımda bir bakıp dinler; sırayla, hepsi aynı adımda değil. */
const THINK = 6;
/** Kendi hâlindeki yaya ve tayfanın hafızası: "w3", "c7" */
export const minds = new Map();
/** Başlarının üstündeki işaret: "?" bir şey sezdi, "!" fark etti. */
export const marks = new Map();
const mark = (a, m, t = 85) => marks.set(a.k + a.i, { m, t });
export const mindOf = (p) => p.mind || minds.get(p.k + p.i) || minds.set(p.k + p.i, newMind()).get(p.k + p.i);
export function forgetAll() {
  minds.clear();
  marks.clear();
  said.clear();
}
export const cop = (a) => a.k === "p" || a.k === "z";
/** Tayfanın beşte ikisi gözü karadır: siperden çıkıp atılır. Hep aynı kişilerdir. */
export const brave = (a) => a.k === "c" && (a.i * 7 + 3) % 5 < 2;

// ------------------------------------------------------------ HABERLER ---
// Her haberin sözü talk.js'teki haberTayfa, haberPolis ve haberYaya listelerindeki sıradır.
// every: aynı taraf aynı haberi bu kadar adımdan önce yinelemez.
const NEWS = {
  gordu: { c: [0, 1], p: [0], z: [0], every: 420 },
  kose: { p: [1], z: [1], every: 540 },
  kayip: { c: [2, 3], p: [2], z: [2], every: 640 },
  ses: { c: [4], p: [3], z: [3], w: [2], every: 520 },
  silah: { w: [3], every: 400 },
  ates: { c: [5], p: [4], w: [0, 1], every: 460 },
  destek: { p: [5], every: 1800 },
  araba: { c: [6], w: [7], every: 460 },
  duvar: { c: [7], w: [1, 0], every: 460 },
  baski: { c: [8], p: [6], every: 420 },
  sarjor: { c: [9], p: [8], every: 200 },
  dolan: { c: [10], p: [7], every: 480 },
  vuruldum: { c: [11], every: 240 },
  dustu: { c: [12], p: [9], every: 600 },
  vazgec: { c: [13], every: 600 },
  baska: { c: [14], every: 420 },
  tamam: { p: [10], z: [10], every: 420 },
  bekle: { z: [11], every: 900 },
  tarif: { w: [4, 5], every: 260 },
  cikis: { w: [6], every: 420 },
};
const GROUP = { c: "haberTayfa", p: "haberPolis", z: "haberPolis", w: "haberYaya" };
const said = new Map();
/** Haberi alacak olanlar: tayfa tayfaya, polis telsizle bütün memurlara, yaya yayaya. */
const mates = (n, a) => (n.mob || []).filter((b) => b !== a && (cop(a) ? cop(b) && b.st === "cop" : b.k === a.k && b.st !== "actor"));
/**
 * Durum bildirir: sözünü söyler; duyanların hafızasına bildiği yer yazılır, onlar da ona göre davranır.
 * Bağıranı yakındakiler duyar (duvar arkasına az gider), polis telsizle hepsine ulaşır.
 */
export function report(n, a, what) {
  const news = NEWS[what],
    key = (cop(a) ? "p" : a.k + (a.k === "c" ? Math.floor(a.i / 5) : "")) + what,
    own = a.k + a.i + what, // aynı kişi aynı sözü papağan gibi yinelemez
    fresh = beat - (said.get(key) ?? -9999) >= news.every && beat - (said.get(own) ?? -9999) >= (a.k === "w" ? 3600 : 1500);
  if (fresh && news[a.k] && !midWord(a)) {
    const line = voicesLine(GROUP[a.k], voiceOf(a.k, a.i)[0], news[a.k]);
    if (line >= 0) (said.set(key, beat), said.set(own, beat), say(a, GROUP[a.k], 120, line));
  }
  const m = a.mind;
  audience(a, mates(n, a), cop(a)).forEach((b, k) => {
    b.news = { what, at: beat + 12 + k * 7 + dist(a, b) * 0.8, x: m.x, z: m.z, dx: m.dx, dz: m.dz, know: m.at, gun: m.gun, shot: m.shot };
  });
}
/** Duyduğu habere göre davranır. */
function hearNews(n, a) {
  const { what, know, ...q } = a.news;
  a.news = null;
  if (a.down || a.st === "actor" || a.st === "back" || a.st === "leave") return;
  const m = a.mind,
    fresh = toldOf(m, { ...q, at: know }, beat);
  if (what === "gordu" && fresh) (a.hunt = null), mark(a, "!");
  if (["ates", "araba", "duvar", "baska"].includes(what)) m.shot = max(m.shot, q.shot);
  if (what === "sarjor" && brave(a) && a.st === "fight" && a.at) a.rush = lunge(8);
  if (what === "sarjor" && a.k === "p") a.move = 1;
  if (what === "vazgec" && a.hunt) a.hunt.t = 999;
  if (what === "dolan" && a.k === "p" && random() < 0.6) report(n, a, "tamam");
}

// ----------------------------------------------------------------- YOL ---

/** Hedefe giderken şimdi yürüyeceği yer: önü açıksa hedefin kendisi, değilse dolaşacağı köşe. */
export function path(a, p) {
  const v = a.nav;
  if (v && beat < v.t && dist(v.to, p) < 2.5) {
    if (!v.on) return p;
    if (dist(a, v) > 0.5) return v;
  }
  const q = detour(a, p, (x, z, r) => free(x, z, r, a), v?.on ? v : null),
    on = q !== p;
  a.nav = { on, x: q.x, z: q.z, to: { x: p.x, z: p.z }, t: beat + (on ? 45 : 9) };
  return on ? a.nav : p;
}

// ------------------------------------------------- BAKAR, DİNLER, ANLAR ---

/** Olaya karışmış birinin duyuları: hafızası yenilenir, gördüğünü ve kaybettiğini çevresine bildirir. */
export function think(n, a, T, light) {
  const m = (a.mind ??= newMind());
  if (a.news && beat >= a.news.at) hearNews(n, a);
  if ((beat + a.i) % THINK || a.down || a.st === "actor" || a.st === "leave") return;
  // Gece feneri olanın ışığına giren, gündüz gibi görünür.
  if (a.torch && T && dist(a, T) < TORCH.far && abs(wrap(toward(a, T) - a.a - (a.look || 0))) < TORCH.half) light = 1;
  const was = m.eye,
    r = perceive(a, m, T, beat, THINK, light),
    d = T ? dist(a, T) : 99;
  // Dibindekinin yerini, arkasını dönse de bilir.
  if (T && d < 3.2 && beat - was < 90 && m.eye !== beat && open(a, T, 1.5, 1.2)) learn(m, T, beat, "göz");
  const now = m.eye === beat;
  if (now && n.pistol) m.gun = beat;
  if ((now && n.f?.load > 0) || r.loud?.kind === "şarjör") hearReload(n, a, d);
  // Dönerken silahı yeniden görürse yine saklanır.
  if (now && n.pistol && a.st === "back" && !cop(a) && d < 26 && beat - m.shot < 3600) ((a.st = "flee"), (a.t = 0), (a.tac = "hide"), mark(a, "!"));
  if (a.st !== "fight" && a.st !== "cop") return;
  // Siperde eğildiği için görmemesi kayıp sayılmaz; bakıp da göremediği süre sayılır.
  a.blank = now || (a.cover && !a.up) ? 0 : (a.blank || 0) + THINK;
  if (now) {
    a.look = 0;
    if (beat - was > 160 && a.lost) (mark(a, "!"), report(n, a, "gordu"));
    a.lost = 0;
    if (cop(a)) tellLaw(n, m);
  } else if (T && !a.lost && a.blank > 36 && beat - was < 900) {
    // az önce görüyordu, artık görmüyor
    a.lost = beat;
    mark(a, "?");
    // kaçarken kaybettiyse "köşeyi döndü" der; duranın önünden araba geçtiyse demez
    if (cop(a) && d < 26 && a.k !== "o" && abs(m.dx) + abs(m.dz) > 1) report(n, a, "kose");
  } else if (a.lost && !a.cover && beat - max(a.lost, m.at) > 230 && !a.asked) {
    a.asked = 1;
    report(n, a, "kayip");
  }
  if (!now && r.loud?.mine && beat - was > 120 && r.loud.kind !== "şarjör") {
    a.asked = 0;
    if (beat - (a.heard ?? -999) > 240) (mark(a, "?"), random() < 0.7 && report(n, a, "ses"));
    a.heard = beat;
  }
  if (now) a.asked = 0;
}
/** Üstüne atılanın süresi: varıp birkaç yumruk atacak kadar */
const lunge = (d) => 110 + d * 20;
/** Şarjör değiştirildiğini duyan ya da gören bağırır. */
function hearReload(n, a, d) {
  if (beat - (a.load ?? -999) < 200 || !["fight", "cop"].includes(a.st) || !a.cover) return;
  a.load = beat;
  if (brave(a) && d < 13) a.rush = lunge(d);
  if (a.k === "p") a.move = 1;
  if (brave(a) || a.k === "p") report(n, a, "sarjor");
}
/** Polis telsizi: birinin gördüğünü hepsi bilir. */
function tellLaw(n, m) {
  const l = lawOf(n);
  l.spot = { x: m.x, z: m.z, dx: m.dx, dz: m.dz, at: m.at, ride: !!(n.ride || n.seat) };
}
/** Memurlar telsizden gelen yeri hafızasına alır. */
export function radio(n) {
  const s = lawOf(n).spot;
  if (!s || beat % THINK) return;
  for (const a of n.mob) if (a.st === "cop" && a.mind && s.at > a.mind.at) toldOf(a.mind, s, beat);
}

/** Kendi hâlindekiler de bakar ve dinler. Silahı gören ya da ateş duyan saklanır, ses duyan durup bakar. */
export function glance(n, t, T, light) {
  for (const [k, c] of marks) if (--c.t <= 0) marks.delete(k);
  if (beat % THINK) return;
  const crowd = people(n, t, 38).filter((p) => p.idle);
  for (const p of crowd) {
    const m = mindOf(p),
      r = perceive(p.k === "c" && p.i % 5 < 2 ? { ...p, seat: true } : p, m, T, beat, THINK, light);
    if (m.eye === beat && n.pistol) m.gun = beat;
    if (!r.loud || r.loud.kind === "silah" || !world().room || busyMany(n)) continue;
    // kavga, çığlık ya da çarpma sesi: görmediyse durup o yana bakar
    if (p.k === "w" && ["yumruk", "çığlık", "çarpma"].includes(r.loud.kind) && r.near > 0.25 && m.eye !== beat && dist(p, n) < 18 && random() < 0.5) listen(n, p, r.loud);
  }
  if (minds.size > 90) for (const k of minds.keys()) if (minds.size > 60) minds.delete(k);
}
const busyMany = (n) => n.mob.filter((a) => a.k === "w").length > 9;
/** Yaya durur, sesin geldiği yana döner. */
function listen(n, p, s) {
  const a = wake(n, p, "watch");
  a.tac = "listen";
  a.ear = { x: s.x, z: s.z };
  a.cd = 400;
  mark(a, "?");
  if (random() < 0.6) report(n, a, "ses");
}

/** Silah sesi: duyan herkes ne yapacağına karar verir. */
export function gunshot(n, t) {
  const from = { x: n.x, z: n.z, r: 62 };
  let told = 0;
  for (const p of people(n, t, 40)) {
    if (p.down || cop(p) || p.st === "actor") continue;
    const h = hears(p, from),
      d = dist(p, n);
    if (!h) continue;
    const m = mindOf(p),
      first = beat - m.shot > 2400; // bir süredir ateş duymamıştı
    m.shot = beat;
    if (p.idle) {
      // duvar arkasında, uzakta olan yalnızca sesi duyar
      if (d > (p.k === "c" ? 22 : 26) || (p.k === "w" && busyMany(n))) {
        if (p.k === "w" && first && !told && d < 30 && quiet() && voicesLine("haberYaya", voiceOf("w", p.i)[0], [3]) >= 0) ((told = 1), talkIdle(p, "haberYaya", 3));
        continue;
      }
      if (p.k === "c" && crewBusy.has(p.i)) continue;
      const a = wake(n, p, "flee");
      learn(a.mind, m.eye > beat - 30 ? n : { x: n.x + (random() - 0.5) * 5, z: n.z + (random() - 0.5) * 5 }, beat, m.eye > beat - 30 ? "göz" : "kulak");
      ((a.tac = "hide"), mark(a, "!"));
      a.cd = random() * 30;
    } else if (["watch", "shout", "calm", "back"].includes(p.st) || (p.st === "flee" && !p.tac && !p.quit)) ((p.st = "flee"), (p.t = 0), (p.tac = "hide"), (p.pose = ""), (p.gone = false));
  }
}
/** Mermi birinin yakınından geçti: siperdeyse başını kaldırmaz, açıktaysa sipere koşar. */
export function pinDown(n, m0, q) {
  const L = dist(m0, q) || 1,
    ux = (q.x - m0.x) / L,
    uz = (q.z - m0.z) / L;
  for (const a of n.mob) {
    const s = (a.x - m0.x) * ux + (a.z - m0.z) * uz;
    if (a.down || s < 1 || s > L + 2 || abs((a.x - m0.x) * uz - (a.z - m0.z) * ux) > 1.7) continue;
    a.mind && (a.mind.shot = beat);
    a.pin = 70 + random() * 50;
    if (a.at && random() < 0.35) report(n, a, "baski");
  }
}

// --------------------------------------------------------------- SİPER ---

/** En yakın siperi seçer; başkasının tuttuğu yere gitmez. */
export function pickCover(n, a, foe, o = {}) {
  drop(a);
  const taken = n.mob.filter((b) => b !== a && b.cover).map((b) => b.cover);
  if (a.bad) taken.push(...a.bad);
  const c = findCover(a, foe, { free: (x, z, r) => free(x, z, r, a), taken, ...o });
  if (c) ((a.cover = { x: c.x, z: c.z, low: !!c.low, kind: c.kind, path: c.path, peek: c.peek }), (a.run = 0), (a.best = 99));
  return !!c;
}
/** Siperini bırakır, doğrulur. */
export function drop(a) {
  a.cover = null;
  a.at = a.low = false;
  a.leg = a.up = 0;
  if (["duck", "lean", "peek", "dash"].includes(a.pose)) a.pose = "";
}
/** Siperine koşar; varınca true. Yolu bulamazsa orayı bırakıp başka yer seçer. */
function toCover(n, a, speed) {
  if (a.at) return true;
  const c = a.cover,
    turn = c.path[a.leg],
    g = turn || c,
    d = dist(a, g);
  if (turn) d < 0.45 && a.leg++;
  else if (d < 0.5) {
    ((a.x += (c.x - a.x) * 0.16), (a.z += (c.z - a.z) * 0.16), (a.w = 1.4));
    if (d < 0.08) return (a.at = true);
  }
  a.pose = "dash"; // eğilerek koşar
  if (d >= 0.45) go(n, a, toward(a, path(a, g)), speed);
  // Yaklaşamıyorsa orayı bırakır, başka siper seçer.
  if (d < a.best - 0.2 || turn !== c.path[a.leg]) ((a.best = turn !== c.path[a.leg] ? 99 : d), (a.run = 0));
  else if (++a.run > 70) ((a.bad = [...(a.bad || []).slice(-2), { x: c.x, z: c.z }]), drop(a));
  return false;
}
/** Siperde yerini alır: alçak siperde çömelir, köşede duvara yaslanır; yüzü ateş edene dönüktür. */
function settle(a, foe, up = false) {
  const c = a.cover,
    p = up ? c.peek : c;
  a.up = up;
  a.x += clamp(p.x - a.x, -0.045, 0.045);
  a.z += clamp(p.z - a.z, -0.045, 0.045);
  a.low = c.low && !up;
  a.look = 0;
  face(a, c.low || up ? foe : c.peek, 0.16);
  a.pose = up ? "peek" : c.low ? "duck" : "lean";
}
/** Ateş eden siperin öbür yanına geçtiyse orası artık siper değildir. Ara ara ışınla denetlenir. */
const flanked = (a, foe) => (beat + a.i * 7) % 20 === 0 && !covers(a.cover, foe);
const SPOKEN = { araba: "araba", duvar: "duvar" };

/** Nereye kaçsın? Uzaklaşan yönlerden, önü açık olan ve ateş edenin göremeyeceği yere çıkan seçilir. */
export function awayFrom(a, foe) {
  if (a.path && beat < a.path.till) return a.path.a;
  const away = toward(foe, a);
  let best = away,
    top = -99;
  for (const o of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
    const r = reach(a.x, a.z, 0.5, away + o, 11) - 0.5,
      e = { x: a.x + r * sin(away + o), z: a.z - r * cos(away + o) },
      v = min(r, 9) + (r > 2 && !open(foe, e, 1.5, 1.2) ? 5 : 0) + cos(o) * 3;
    if (v > top) ((top = v), (best = away + o));
  }
  a.path = { a: best, till: beat + 35 };
  return best;
}
/**
 * Yaya (ya da olaya karışmamış tayfa) saklanır: en yakın sipere koşar, çömelir, ortalık durulunca çıkar.
 * false dönerse yakında siper yoktur, kaçmayı sürdürür.
 */
export function hide(n, a, P, d, speed) {
  const m = a.mind,
    foe = beat - m.at < 1200 ? m : P;
  if (!a.cover) {
    if (a.bare > 0) return a.bare--, false;
    if (!pickCover(n, a, foe, { far: 17, keep: 5 })) return (a.bare = 60), false;
    if (random() < 0.45) report(n, a, SPOKEN[a.cover.kind] || "ates");
  }
  if (!toCover(n, a, speed)) return true;
  settle(a, foe);
  if (flanked(a, foe) || (d < 3.4 && armed(n) && sees(m, beat))) return drop(a), (a.t = 0), true;
  if (a.cd > 0) a.cd--;
  if (beat - max(m.shot, m.gun) < 400 || a.t < 260) a.tt = 55;
  else if (a.tt > 0) (a.tt--, settle(a, foe, true)); // çıkmadan önce başını uzatıp bakar; silahı görürse yine çömelir
  else {
    drop(a);
    ((a.tac = ""), (a.t = 0), (a.st = "back"));
    if (random() < 0.5 && quiet()) report(n, a, "cikis");
  }
  return true;
}
/** Tayfaya silah doğrultuldu mu, ateş edildi mi? (bildiği kadarıyla) */
export const underGun = (n, a) => n.pistol && !n.brawl && !a.boss && beat - max(a.mind.gun, a.mind.shot) < 600;
/**
 * Tayfa ateş altında. Silahları yoktur: sipere girer, birbirlerine seslenirler. Gözü kara olanlar şarjör değişirken
 * ya da sırtın dönükken atılır, bazen başka siperden dolanır; ötekiler fırsatını bulunca çekilir.
 * false dönerse atılmaktadır, yumruk yumruğa dövüş sürer.
 */
export function dodgeFire(n, a, P, d) {
  const m = a.mind,
    foe = sees(m, beat) ? P : m;
  if (a.rush > 0) {
    drop(a);
    return false;
  }
  if (!a.cover) {
    if (a.bare > 0) return a.bare--, run(n, a, foe);
    if (!pickCover(n, a, foe, { far: 16, keep: 4 })) return (a.bare = 50), run(n, a, foe);
    ((a.tt = 110 + random() * 120), report(n, a, SPOKEN[a.cover.kind] || "ates"));
  }
  if (!toCover(n, a, PACE.fight)) return true;
  if (a.pin > 0) a.pin--;
  // arada bir başını uzatıp bakar
  settle(a, foe, !(a.pin > 0) && a.tt < 34);
  if (flanked(a, foe)) return drop(a), random() < 0.5 && report(n, a, "baska"), true;
  if (--a.tt > 0) return true;
  a.tt = 110 + random() * 130;
  const back = abs(wrap(toward(P, a) - P.a)) > 1.6;
  if (brave(a)) {
    if (back && d < 11 && sees(m, beat)) a.rush = lunge(d);
    else if (d > 6 && pickCover(n, a, foe, { far: 14, keep: 3.4, past: d - 2 })) report(n, a, "dolan");
    else if (!a.cover) pickCover(n, a, foe, { far: 16, keep: 4 });
  } else if (random() < 0.45) ((a.st = "flee"), (a.t = 0), (a.quit = true), drop(a));
  return true;
}
/** Yakında siper yok: uzaklaşır, aramayı sürdürür. */
function run(n, a, foe) {
  a.pose = "dash";
  go(n, a, awayFrom(a, foe), PACE.fight);
  return true;
}

// --------------------------------------------------------------- ARAMA ---

/**
 * Gözden kaybedince arar: önce bildiği yere gider, sonra oyuncunun gittiği yöne, sonra çevredeki açıklıklara bakar.
 * Vardığı yerde durup sağı solu gözler. Dönen: kaç adımdır aradığı.
 */
export function hunt(n, a, speed) {
  const m = a.mind;
  if (a.hunt?.at !== m.at) {
    const h = (a.hunt = { at: m.at, x: m.x, z: m.z, k: 0, look: 0, t: 0, on: 0, away: a.i % 2 ? 1 : -1 });
    // arkadaşı oraya gidiyorsa yanına, bir adım öteye gider
    if (partners(n, a).some((p) => dist(p, m) < 1.6)) {
      const q = toward(a, m) + 1.57 * h.away,
        r = min(2.4, reach(m.x, m.z, 0.5, q, 3) - 0.6);
      if (r > 1) ((h.x += r * sin(q)), (h.z -= r * cos(q)));
    }
  }
  const h = a.hunt;
  h.t++;
  if (h.look > 0) {
    h.look--;
    a.look = 1 * sin(h.look / 12);
    a.a = wrap(a.a + 0.012 * h.away);
    if (a.pose !== "aim") a.pose = "look";
    if (h.look <= 0) (step(n, a, h), (a.look = 0), a.pose === "look" && (a.pose = ""));
    return h.t;
  }
  if (dist(a, h) > 0.9 && ++h.on < 420) {
    a.look = 0.4 * sin(beat / 22 + a.i);
    if (!go(n, a, toward(a, path(a, way(a, h))), speed)) h.on += 12;
  } else ((h.look = 60 + random() * 60), (h.on = 0));
  return h.t;
}
/** Aynı işi yapan arkadaşlarının aradığı yerler: dağılmak için */
const partners = (n, a) => n.mob.filter((b) => b !== a && b.hunt && !b.down && b.st === a.st && (cop(a) ? cop(b) : b.k === a.k)).map((b) => b.hunt);
/** Bakacağı sonraki yer: açık, yeni ve arkadaşlarının bakmadığı bir yer. İlk seferde oyuncunun kaçtığı yön öne geçer. */
function step(n, a, h) {
  const m = a.mind,
    pals = partners(n, a),
    ran = ++h.k === 1 && abs(m.dx) + abs(m.dz) > 1 ? Math.atan2(m.dx, -m.dz) + h.away * 0.25 : null;
  let top = -99;
  for (let k = ran == null ? 0 : -1; k < 8; k++) {
    const q = k < 0 ? ran : a.a + h.away * 0.5 + (k * PI) / 4,
      r = reach(a.x, a.z, 0.5, q, 12) - 0.8,
      p = { x: a.x + r * sin(q), z: a.z - r * cos(q) },
      v =
        min(r, 9) +
        random() * 5 +
        cos(q - a.a) * 2.5 +
        (ran == null ? 0 : 7 * cos(q - ran)) -
        max(0, dist(p, m) - 14) -
        pals.reduce((s, b) => s + max(0, 8 - dist(p, b)), 0);
    if (r > 2.5 && v > top) ((top = v), (h.x = p.x), (h.z = p.z));
  }
}
/** Aranırken yakındaki tanığa sorulur: seni gören yaya nereye gittiğini söyler, eliyle gösterir. */
export function askAround(n, a, t) {
  if ((beat + a.i * 11) % 40) return;
  const l = lawOf(n),
    know = max(a.mind.at, l.spot?.at ?? -1e9),
    w = people(n, t, 60).find((p) => p.k === "w" && !p.down && dist(p, a) < 7 && mindOf(p).eye > know + 40 && beat - mindOf(p).eye < 1500);
  if (!w || !hears(a, { x: w.x, z: w.z, r: 9 })) return;
  const q = w.idle ? wake(n, w, "watch") : w,
    m = q.mind;
  ((q.st = "watch"), (q.t = 0), (q.cd = 300), (q.tac = "tell"), (q.ear = { x: m.x + m.dx * 2, z: m.z + m.dz * 2 }));
  q.pose = "point";
  report(n, q, "tarif");
  l.spot = { x: m.x + clamp(m.dx, -6, 6), z: m.z + clamp(m.dz, -6, 6), dx: m.dx, dz: m.dz, at: beat, ride: !!(n.ride || n.seat) };
  for (const b of n.mob) if (b.st === "cop") (toldOf(b.mind, l.spot, beat), (b.asked = 0));
  if (random() < 0.7) report(n, a, "tamam");
}

// ----------------------------------------------------- POLİSİN ÇATIŞMASI ---

/** Arabanın üstünden doğrultulan tabancanın yüksekliği */
export const MUZZLE = 1.55;
/** Memurdan oyuncuya kaç ışın ulaşıyor? 0 tam siperde, 1 apaçık. */
export function exposed(a, P, ride) {
  const d = dist(a, P) || 1,
    ux = ((P.z - a.z) / d) * 0.24,
    uz = ((a.x - P.x) / d) * 0.24;
  let k = 0;
  for (const [s, y] of ride ? [[0, 1.3], [1, 0.9], [-1, 0.9]] : [[0, 1.62], [1, 1.38], [-1, 1.38]]) if (cast(a.x, a.z, MUZZLE, P.x + ux * s, P.z + uz * s, y) >= 1) k++;
  return k / 3;
}
/**
 * Silahlı oyuncuya karşı polis. Uyarırken bile yakındaki siperin arkasında durur; ateş edilince çömelir, uzanır, ateş eder,
 * yeniden çömelir. İki kişiyseler biri korurken öbürü başka siperden dolanır. false: yapacak bir şey yok, aramaya geçer.
 */
export function gunfight(n, a, P, d) {
  const l = lawOf(n),
    f = n.f,
    m = a.mind,
    now = sees(m, beat),
    foe = now ? P : m,
    hot = beat - m.shot < 900 || l.res > 0; // ateş edildi mi?
  if (!now && beat - max(m.eye, m.shot) > 320) return drop(a), false;
  if (a.pin > 0) a.pin--;
  if (!a.cover) {
    if (a.bare > 0) a.bare--;
    else if (pickCover(n, a, foe, { far: hot ? 17 : 8, keep: 5, shoot: true })) hot && report(n, a, "ates");
    else a.bare = 70;
  }
  if (a.cover && !toCover(n, a, PACE.police)) return true;
  a.gt = (a.gt ?? (l.res > 0 ? 55 : 150)) - 1;
  if (a.cover) {
    if (flanked(a, foe)) return drop(a), true;
    if (!hot) settle(a, foe, true);
    else {
      a.tt = (a.tt ?? 50) - 1;
      if (a.tt <= 0) ((a.up = !a.up && !(a.pin > 0)), (a.tt = a.up ? 62 : 55 + random() * 50), a.up && (a.gt = 26 + random() * 14));
      if (a.pin > 0 && a.up && a.pin > 60) ((a.up = false), (a.tt = 60));
      settle(a, foe, a.up);
      advance(n, a, foe, d, f);
      if (!a.cover || !a.up) return true;
    }
    a.pose = "aim";
  } else {
    // siper yok: arayı açık tutar, yerinde durmaz
    a.pose = "aim";
    const g = a.a;
    if (d > 9 + (a.i % 2) * 2) go(n, a, toward(a, path(a, way(a, foe))), PACE.ara);
    else if (d < 4.5) go(n, a, toward(P, a), 1.9);
    else if (hot) go(n, a, toward(a, foe) + 1.55 * a.side, 1.5);
    a.a = g;
    face(a, foe, 0.14);
  }
  if (a.cd <= 0 && a.sayT <= 0 && now) (say(a, "silahPolis", 150), (a.cd = 260 + random() * 220));
  if (a.gt <= 0 && now) {
    const open3 = exposed(a, P, !!(n.ride || n.seat));
    a.gt = 80 + random() * 80;
    if (open3) copShot(n, a, P, d, open3);
    else if (a.cover && (a.blind = (a.blind || 0) + 1) > 2) ((a.blind = 0), drop(a)); // buradan vuramıyor: yer değiştirir
  }
  return true;
}
/** Zabıtanın silahı yoktur: siperin arkasından gözler, polisi bekler. */
export function waitBehind(n, a, P, d) {
  const foe = sees(a.mind, beat) ? P : a.mind;
  if (a.pin > 0) a.pin--;
  if (!a.cover) {
    if (a.bare > 0) return a.bare--, false;
    if (!pickCover(n, a, foe, { far: 18, keep: 8 })) return (a.bare = 60), false;
    report(n, a, "bekle");
  }
  if (!toCover(n, a, PACE.fight)) return true;
  settle(a, foe, !(a.pin > 0) && beat % 260 < 90);
  if (flanked(a, foe) || (d < 5 && sees(a.mind, beat))) drop(a);
  return true;
}
/** Kuşatma: arkadaşı korurken ya da sen şarjör değiştirirken daha yakındaki bir sipere geçer. */
function advance(n, a, foe, d, f) {
  a.wait = (a.wait ?? 240) - 1;
  if (!(a.move || a.wait <= 0) || a.up || d < 8) return;
  const pal = n.mob.find((b) => b !== a && b.k === "p" && b.st === "cop" && !b.down && dist(b, foe) < 26);
  a.move = 0;
  a.wait = 260 + random() * 200;
  if (!pal && !(f.load > 0)) return;
  // arkadaşı da yer değiştiriyorsa bekler: biri hep korur
  if (pal && pal.cover && !pal.at) return;
  const old = a.cover;
  if (!pickCover(n, a, foe, { far: 13, keep: 5.5, past: d - 2, shoot: true })) return void ((a.cover = old), (a.at = true));
  pal && report(n, pal, "dolan");
}

/** Ekip arabasındaki iki memur da dışarı bakar. Gördüklerini telsizden bildirirler. */
export function carLooks(n, c, T, light) {
  const m = (c.mind ??= newMind());
  if ((beat + c.id) % THINK) return;
  perceive({ k: "o", x: c.x, z: c.z, a: c.a }, m, T, beat, THINK, light);
  if (m.eye === beat) tellLaw(n, m);
}
EYES.o = { fov: 230, far: 46, wake: 8 };
export { lastHit, sight };
