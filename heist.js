// Soygun: market, banka ve gece villa; gizli alıcı ve arkadaşla ortak iş. Burada yalnızca kurallar vardır, her adım 1/60 saniyedir.
// Alarm çalmadan çıkanın peşine kimse düşmez; çalarsa tek bir ekip gelir. İç mekânların ölçüleri halls.js'te, görüntüsü rooms.js'tedir.
import { BANK, BANK_HALL, CREAKS, EMPTY, FIRST_HALL, HALLS, SPOTS, homeAt } from "./halls.js";
import { VILLAS, WORKS, dice } from "./far.js";
import { beat, chatter, emit, inFight, lawOf, people, putAway, quiet, wanted } from "./street.js";
import { freshLine, lineOf, linesOf } from "./talk.js";
import { heroVoice } from "./cast.js";
import { fair, payAt } from "./esnaf.js";

let W;
/**
 * Oyunun geri kalanından gelenler. room(x, z), door(n): önünde durduğu kapının odası, gate(slot): kapının yeri [x, z],
 * enter(n, slot, peers), minute(): günün dakikası, day(): kaçıncı gün, fixed(): gökyüzü sabit mi, hold(n): hikâyenin engeli
 */
export const setHeist = (w) => void (W = w);

const { abs, floor, hypot, max, min, random, round } = Math;
const MASK = 1,
  BAG = 2,
  PICK = 4;
/** Kartal Silah'ta satılan malzeme; n.tools içindeki biti sırasıdır. */
export const GEAR = [
  { name: "Kar maskesi", price: 60, note: "Yüzünü gizler, her işte gerekir" },
  { name: "Spor çantası", price: 150, note: "Banka için şart; villada beş parça taşır" },
  { name: "Maymuncuk takımı", price: 90, note: "Gece villa kapısını sessizce açar" },
];
/** Villalardan çıkan mal: adı ve gizli alıcının ortalama fiyatı */
export const GOODS = [["Altın bilezik", 620], ["Kol saati", 540], ["Laptop", 480], ["Tablo", 760], ["Gümüş vazo", 360], ["Fotoğraf makinesi", 420], ["Antika şamdan", 300], ["Tablet", 380]];
/** need: malzeme, rest: aynı yere yeniden girmek için geçecek süre, eta: alarmdan polisin yola çıkmasına kadar geçen süre */
const JOBS = [
  { need: MASK, rest: 18000, eta: 2700 },
  { need: MASK | BAG, rest: 43200, eta: 2100, pins: 4, cash: 3000 },
  { need: MASK | PICK, rest: 28800, eta: 2400, pins: 2 },
];
/** Yerlerin sırası: 0 market, 1 banka, sonra villalar */
export const SLOTS = 2 + VILLAS.length;
const MARKET = 1, // marketin odası (KEEPERS)
  BANKA = FIRST_HALL + BANK_HALL;
export const slotOf = (room) => (room === MARKET ? 0 : room >= BANKA && room - BANKA < SLOTS - 1 ? 1 + room - BANKA : -1);
/** Satılık boş villa soyulmaz. */
const VACANT = 2 + EMPTY;
const jobOf = (slot) => JOBS[min(slot, 2)];
export const slotName = (slot) => (slot ? HALLS[slot + BANK_HALL - 1].name : "Çınar Market");
/** Kişi hangi yerin içinde? Değilse -1 */
const insideOf = (p) => slotOf(W.room(p.x, p.z));

const [BX, BZ] = HALLS[BANK_HALL].at,
  at = ([u, v]) => [BX + u, BZ + v],
  near = (p, [x, z], r) => hypot(p.x - x, p.z - z) < r;
/** Yazar kasa, kasa dairesi ve bankadaki keşif noktaları (dünya ölçüsünde) */
export const TILL = [28.1, -28.34],
  VAULT = at(BANK.vault),
  LOOKS = BANK.look.map(at),
  TELLER = at(BANK.teller),
  BACK = at(BANK.back);
const LOOK_SAYS = [
  "Kamera kapıyı görüyor: maskesiz iş yapılmaz",
  "Kasanın dört pimi var; iğneyi yeşilde durdurmak gerek",
  "Alarm panosu eski: çalana kadar 60 saniyen olur",
];
/** Gizli alıcının beklediği yer: karşı yakadaki sanayi avlusunda konteynerlerin arası */
export const BUYER = { x: WORKS[1].at[0] + 12.5, z: WORKS[1].at[1] + 28.4, a: 1.3 };

// --- saat ---
const night = (m) => m >= 1260 || m < 300,
  clock = (s) => floor(s / 60) + ":" + String(floor(s % 60)).padStart(2, "0"),
  until = (m, to) => clock((to - m + 1440) % 1440); // oyunda bir dakika, gerçekte bir saniye
/** Yer şu an kapalıysa nedeni; gökyüzü sabitse ayarı söyler. */
export function closed(slot) {
  const m = W.minute();
  if (slot === 1 && (m < 480 || m >= 1080)) return W.fixed() ? "Banka gündüz açık. Ayarlar’dan gökyüzünü gündüz yap" : "Banka 08.00’de açılıyor · " + until(m, 480) + " sonra";
  if (slot > 1 && !night(m)) return W.fixed() ? "Bu işe gece çıkılır. Ayarlar’dan gökyüzünü gece yap" : "Bu işe 21.00’den sonra çıkılır · " + until(m, 1260) + " sonra";
  return "";
}
/** Bu yeri şimdi soymanın önündeki engel; yoksa boş yazı. */
export function refusal(n, slot, peers = []) {
  const lack = GEAR.filter((_, i) => jobOf(slot).need & (1 << i) && !(n.tools & (1 << i)));
  if (slot === VACANT) return "Bu villa boş, içinde alacak bir şey yok";
  if (n.taksi) return "Önce vardiyayı bitir";
  if (n.brawl || n.racing) return "Şimdi sırası değil";
  if (W.hold(n)) return W.hold(n);
  if (wanted(n)) return "Önce polisi atlat";
  if (inFight(n)) return "Önce kavgayı bitir";
  if (peers.some((p) => p.rob?.s === slot)) return "Arkadaşın zaten bu işte";
  if (lack.length) return "Önce " + lack.map((g) => g.name.toLocaleLowerCase("tr")).join(" ve ") + " al · Kartal Silah";
  if (closed(slot)) return closed(slot);
  if (n.hot?.[slot] > 0) return (slot === 0 ? "Sevim hâlâ tetikte · " : slot === 1 ? "Banka hâlâ alarmda · " : "Mahalle hâlâ ayakta · ") + clock(n.hot[slot] / 60) + " bekle";
  if (slot === 1 && n.scout !== 7) return "Önce maskesiz gir; kamerayı, kasayı ve alarm panosunu incele";
  return "";
}

// --- sözler: içerideki kişinin sözü üstte yazar, kendi sesiyle duyulur ---
const OWNERS = ["e5", "k0", "e3"];
/** Biraz sonra söylenecek söz: r.says içinde [kalan süre, konuşan, ses, söz] */
function later(r, wait, who, voice, group, i) {
  const list = Array.isArray(i) ? i : [i];
  (r.says ??= []).push([wait, who, voice, lineOf(group, list[floor(random() * list.length)])]);
}
const owner = (r, i, wait = 1) => later(r, wait, "Ev sahibi", OWNERS[(r.s - 2) % 3], "evSahibi", i);
/** Köstebek'in sözü */
const mole = (...i) => {
  const line = lineOf("kostebek", i[floor(random() * i.length)]);
  emit("talk", { who: "Köstebek", voice: "z0", line });
  return "";
};

// --- kilit: iğne döner, yeşil bölgedeyken basılır ---
const ZONE = [0.22, 0.19, 0.165, 0.145],
  SPIN = [0.38, 0.47, 0.56, 0.64];
const frac = (v) => v - floor(v);
/** a iğne, z yeşil bölgenin ortası (tur), w yarı eni, v bir adımdaki dönüş, bad kaçırınca yanan kırmızı */
function newLock(pins, a = random()) {
  const k = min(pins, 3),
    dir = pins % 2 ? -1 : 1;
  return { a, v: (dir * SPIN[k]) / 60, z: frac(a + dir * (0.42 + 0.3 * random())), w: ZONE[k] / 2, bad: 0 };
}
function turnLock(l) {
  l.a = frac(l.a + l.v);
  if (l.bad > 0) l.bad--;
}
/** Dokunma geç gelebilir: kenarda biraz pay bırakılır. */
const onGreen = (l) => abs(frac(l.a - l.z + 0.5) - 0.5) <= l.w + 0.014;

// --- iş ---
/** Halkada maskeyi takar. Markete ve bankaya girer; villada kilidin başına geçer. */
function begin(n, peers) {
  const slot = slotOf(W.door(n));
  if (slot < 0) return "Giriş halkasına yaklaş";
  const no = refusal(n, slot, peers);
  if (no) return no;
  (putAway(n), delete n.dance, delete n.join);
  n.mask = true;
  // s yer, st 0 başlamadı 1 sürüyor 2 dışarıda, take para, items villada kalanlar (bit), crew arkadaşların işteki süresi
  const r = (n.rob = { s: slot, st: 0, t: 0, take: 0, full: 0, goods: [], own: 0, items: 0, noise: 0, pins: 0, open: false, alarm: 0, lim: 0, out: 0, crew: {}, lock: 0 });
  if (slot > 1) return ((r.lock = newLock(0)), "Maymuncuk kilitte · iğne yeşile gelince bas");
  W.enter(n, slot, peers);
  if (slot === 0) later(r, 30, "Sevim", "s1", "soygunMarket", 0);
  else later(r, 40, "Güvenlik", "e1", ...(n.style === 15 ? ["maskeKorku", 1] : ["soygunBanka", 1]));
  return "";
}
function start(n, r, self = true) {
  r.st = 1;
  r.t = 0;
  n.hot ??= Array(SLOTS).fill(0);
  n.hot[r.s] = jobOf(r.s).rest;
  if (self) emit("talk", { who: "", voice: heroVoice(n.style), line: freshLine(linesOf("soygun", [0, 1, 2]), heroVoice(n.style)), me: true });
  if (r.s === 0) {
    r.full = 320 + 10 * floor(random() * 21);
    r.lim = 900 + floor(random() * 480);
    later(r, 80, "Sevim", "s1", "soygunMarket", [1, 2]);
  } else {
    r.full = JOBS[1].cash;
    r.lim = 3600;
    later(r, 85, "Güvenlik", "e1", "soygunBanka", 2);
    later(r, 330, "Müşteri", ...(random() < 0.5 ? ["k9", "soygunBanka", 6] : ["e4", "soygunBanka", 7]));
  }
}
/** Villanın kapısı açıldı. */
function open(n, r, peers) {
  W.enter(n, r.s, peers);
  r.st = 1;
  r.t = 0;
  r.lock = 0;
  r.noise *= 0.5;
  // dokuz yerden altısında eşya vardır
  for (const k of SPOTS.map((_, i) => [random(), i]).sort((a, b) => a[0] - b[0]).slice(0, 6)) r.items |= 1 << k[1];
  n.hot ??= Array(SLOTS).fill(0);
  for (let i = 2; i < SLOTS; i++) n.hot[i] = max(n.hot[i], i === r.s ? JOBS[2].rest : 5400);
}
/** Alarm: polis çağrılır ama yola hemen çıkmaz. */
function alarm(n, r, crew) {
  if (r.alarm) return;
  r.alarm = 1;
  const l = lawOf(n),
    [x, z] = W.gate(r.s);
  l.h = 1;
  l.eta = jobOf(r.s).eta + (crew.some((c) => c.role === "car") ? 720 : 0);
  l.lost = l.age = l.sent = l.siege = l.bare = 0;
  l.spot = { x, z, dx: 0, dz: 0, at: beat, ride: false };
  emit("alarm", { x, z });
}
/** Vazgeçti ya da eli boş çıktı. */
function quit(n, text) {
  delete n.rob;
  n.mask = false;
  text && emit("note", { text });
}
function lose(n) {
  const r = n.rob;
  delete n.rob;
  n.mask = false;
  if (r.take >= 10 || r.goods.length) emit("heist", { win: false, cash: tens(r.take), goods: r.goods });
}
const tens = (v) => round(v / 10) * 10;
/** Mal artık senin: para eşit bölünür, eşya sırayla dağıtılır. Arkadaş arttıkça toplam da artar. */
function win(n, r, peers) {
  const mates = Object.keys(r.crew).filter((tag) => r.crew[tag] >= 300 && peers.some((p) => p.tag === tag && p.join?.to === n.tag)),
    share = 1 + mates.length,
    cash = tens((r.take * (1 + 0.65 * mates.length)) / share),
    lots = Array.from({ length: share }, (_, k) => r.goods.filter((_, i) => i % share === k)),
    kind = min(r.s, 2);
  collect(n, cash, lots[0]);
  n.robs ??= [0, 0, 0, 0]; // market, banka, villa; sonuncusu kimseyi uyandırmadan bitenler
  n.robs[kind]++;
  if (kind === 2 && !r.awake) n.robs[3]++;
  if (mates.length) n.pay = { id: 1 + floor(random() * 1e9), cash, to: Object.fromEntries(mates.map((tag, k) => [tag, lots[k + 1]])), t: 600 };
  delete n.rob;
  n.mask = false;
  emit("heist", { win: true, cash, goods: lots[0], mates: mates.length, quiet: !r.alarm });
}
function collect(n, cash, goods) {
  n.cash += cash;
  if (!goods.length) return;
  n.goods ??= Array(GOODS.length).fill(0);
  for (const i of goods) n.goods[i]++;
}

// --- arkadaşlar: işe katılanın görevi durduğu yerden bellidir ---
/** "in" içeride kasacı, "eye" kapının önünde gözcü, "car" araç üstünde şoför; uzaktaysa boş */
export function roleOf(p, slot) {
  if (insideOf(p) === slot) return "in";
  const [x, z] = W.gate(slot),
    d = hypot(p.x - x, p.z - z);
  return p.ride ? (d < 60 ? "car" : "") : d < 45 && insideOf(p) < 0 ? "eye" : "";
}
export const ROLES = { in: "Kasacı", eye: "Gözcü", car: "Şoför" };
const crewOf = (n, peers) => peers.filter((p) => p.join && p.join.to === n.tag).map((p) => ({ p, role: roleOf(p, n.rob.s) }));
/** Yakındaki arkadaşın süren işi */
export const callOf = (n, peers) => (n.rob || n.join ? null : peers.find((p) => p.rob && p.rob.st < 2 && (insideOf(n) === p.rob.s || (insideOf(n) < 0 && near(n, W.gate(p.rob.s), 45)))));
/** Kişinin içinde olduğu işin sahibi: kendisi ya da katıldığı arkadaşı */
export const hostOf = (n, peers) => (n.rob ? n : n.join ? peers.find((p) => p.tag === n.join.to && p.rob) : null);
function part(n, text) {
  delete n.join;
  n.mask = false;
  text && emit("note", { text });
}
function stepJoin(n, peers) {
  const j = n.join;
  if (!j) return;
  const h = peers.find((p) => p.tag === j.to),
    mine = h?.pay && h.pay.id !== j.skip && h.pay.to[n.tag];
  if (mine) {
    collect(n, h.pay.cash, mine);
    emit("heist", { win: true, cash: h.pay.cash, goods: mine, by: h.name });
    return part(n);
  }
  if (n.dead || n.law?.jail) return part(n);
  if (j.lock) near(n, VAULT, 1.7) && h?.rob && !h.rob.open ? turnLock(j.lock) : (j.lock = 0);
  if (h?.rob) {
    j.gone = 0;
    if (!near(n, W.gate(h.rob.s), 280)) part(n, "Soygundan ayrıldın");
  } else if (++j.gone > 420) part(n, "İş bitti");
}

// --- her adım ---
/** Kasanın başındakiler doldurur; iki kişi iki kat hızlıdır. */
function fill(n, r, crew, spot, rate) {
  const hands = +near(n, spot, 1.4) + crew.filter((c) => c.role === "in" && near(c.p, spot, 1.6)).length;
  r.hands = hands;
  if (!hands || r.take >= r.full) return;
  r.take = min(r.full, r.take + rate * hands);
  if (r.t % 18 === 0) emit("cash", { x: spot[0], z: spot[1] });
  if (r.take >= r.full) emit("note", { text: r.s ? "Kasa boşaldı, kaç!" : "Yazar kasa boşaldı, kaç!" });
}
function stepAlarm(n, r, crew) {
  if (r.alarm) return;
  const left = r.lim + (crew.some((c) => c.role === "eye") ? 1200 : 0) - r.t;
  r.left = left;
  if (left < 210 && !r.warn) {
    r.warn = 1;
    emit("note", { text: r.s ? "Alarm çalmak üzere!" : "Sevim’in eli düğmeye gidiyor!" });
  }
  if (left > 0) return;
  alarm(n, r, crew);
  if (r.s === 0) later(r, 20, "Sevim", "s1", "soygunMarket", 3);
  else later(r, 60, "Gişe", "k3", "soygunBanka", 5);
}
/** Villada gürültü: koşmak, eşya almak ve gıcırdayan tahtalar uykudakini uyandırır. */
function stepNoise(n, r, crew) {
  const y = VILLAS[r.s - 2],
    walkers = [n, ...crew.filter((c) => c.role === "in").map((c) => c.p)];
  let on = 0;
  if (!r.awake)
    for (const [k, p] of walkers.entries()) {
      const v = abs(p.v);
      if (v > 2.6) r.noise += (v * 5) / 60;
      CREAKS.forEach(([q, s, d], i) => {
        if (v < 0.3 || !near(p, homeAt(y, q, s), d)) return;
        on |= 1 << i;
        if ((r.on & (1 << i)) || k) return;
        r.noise += 16;
        emit("creak", { x: p.x, z: p.z });
      });
    }
  r.on = on;
  r.noise = max(0, r.noise - 3.2 / 60);
  if (r.awake) {
    r.awake++;
    if (r.awake === 110) alarm(n, r, crew);
    if (r.awake % 460 === 0) owner(r, 4);
  } else if (r.noise >= 100) wake(r);
  else if (r.noise >= 60 && !r.hmm) ((r.hmm = 1), owner(r, [0, 1]));
  else if (r.noise < 40) r.hmm = 0;
}
function wake(r) {
  r.noise = 100;
  r.awake = 1;
  owner(r, 2);
  owner(r, 3, 130);
}
/** Uyuyan mahallede maskeli adam: gören ürker. */
function maskTalk(n, t) {
  if (!n.mask || beat % 50 || insideOf(n) >= 0 || !quiet() || random() < 0.45) return;
  const p = people(n, t, 8).find((q) => q.idle && !q.down && q.k === "w");
  if (p) chatter("w" + p.i, "maskeKorku", 150, false, linesOf("maskeKorku", [0, 1, 2, 3]));
}
export function stepHeist(n, peers, t) {
  if (n.hot) for (let i = 0; i < n.hot.length; i++) if (n.hot[i] > 0) n.hot[i]--;
  if (n.pay && --n.pay.t <= 0) delete n.pay;
  stepJoin(n, peers);
  maskTalk(n, t);
  const r = n.rob;
  if (!r) return;
  if (n.law?.jail || n.dead) return lose(n);
  r.t++;
  if (r.says) {
    for (const s of r.says) if (--s[0] <= 0) emit("talk", { who: s[1], voice: s[2], line: s[3] });
    r.says = r.says.filter((s) => s[0] > 0);
  }
  const inside = insideOf(n) === r.s,
    crew = crewOf(n, peers);
  for (const { p, role } of crew) if (role) r.crew[p.tag] = (r.crew[p.tag] || 0) + 1;
  if (r.st === 2) {
    r.out++;
    if (r.out >= 90 && (!r.alarm || !wanted(n))) win(n, r, peers);
    return;
  }
  if (r.s > 1 && r.st === 0) return stepDoor(n, r, peers, crew);
  if (!inside) {
    if (r.st === 0 || (!r.alarm && r.take < 10 && !r.goods.length)) return quit(n, "Maskeni çıkardın");
    r.st = 2;
    r.lock = 0;
    if (!r.alarm) emit("note", { text: "Alarm çalmadan çıktın!" });
    return;
  }
  // içerideki arkadaşların açtığı pimler ve topladıkları
  const help = crew.filter((c) => c.role === "in");
  if (r.s > 1) {
    for (const { p } of help)
      for (let k = 0; k < SPOTS.length; k++)
        if (p.join.got & r.items & (1 << k)) {
          r.items &= ~(1 << k);
          r.goods.push(SPOTS[k][3]);
          if (!r.awake) r.noise += 8;
        }
    return stepNoise(n, r, crew);
  }
  if (r.st === 0) {
    // güvenlik maskeliye uzun süre bakmaz
    if (r.s === 1 && r.t >= 600) (start(n, r, false), emit("note", { text: "Güvenlik anladı, iş başladı!" }));
    return;
  }
  stepAlarm(n, r, crew);
  if (r.s === 0) return fill(n, r, crew, TILL, 0.5);
  if (r.open) return fill(n, r, crew, VAULT, 3.6);
  r.sum = r.pins + help.reduce((s, c) => s + c.p.join.pins, 0);
  if (r.sum >= JOBS[1].pins) ((r.open = true), (r.lock = 0), emit("vault", { x: VAULT[0], z: VAULT[1] }), emit("note", { text: "Kasa açıldı!" }));
  else if (r.lock) near(n, VAULT, 1.7) ? turnLock(r.lock) : (r.lock = 0);
}
/** Villanın kapısında maymuncukla. */
function stepDoor(n, r, peers, crew) {
  if (!near(n, W.gate(r.s), 2.3)) return quit(n, "Vazgeçtin");
  turnLock(r.lock);
  r.noise = max(0, r.noise - 3 / 60);
  if (r.pins >= JOBS[2].pins) return void (open(n, r, peers), emit("unlock", { x: n.x, z: n.z }));
  if (r.noise < 100) return;
  // kapıda uyandı: içeri girilmez, kaçılır
  wake(r);
  alarm(n, r, crew);
  r.st = 2;
  r.lock = 0;
}
/** Alarm çalarken içeride mi? Polis izini kaybetmez, kapıda bekler (street.js). */
export const trapped = (n) => !!n.rob?.alarm && n.rob.st < 2 && insideOf(n) === n.rob.s;
/** Villada parmak uçlarında yürünür; koşma düğmesi gürültü pahasına hızlandırır. */
export const heistPace = (n, run) => (insideOf(n) > 1 && !run ? 0.45 : 1);

/** Kişinin elleri ne yapıyor? "topla" çantaya dolduruyor, "kurcala" kilitle uğraşıyor. robs: süren soygunlar */
export function handsOf(p, robs) {
  if (!p.mask || p.ride || abs(p.v) > 0.3) return "";
  for (const r of robs) {
    if (r.s > 1 && r.st === 0 && p.rob === r) return "kurcala";
    if (r.st !== 1 || r.s > 1 || !near(p, r.s ? VAULT : TILL, 1.6)) continue;
    return r.s && !r.open ? "kurcala" : r.take < r.full ? "topla" : "";
  }
  return "";
}

// --- düğmeler ---
/** Elinin yettiği eşyanın sırası, yoksa -1 */
function reach(n, slot, items) {
  const y = VILLAS[slot - 2];
  let best = -1,
    d = 1.5;
  SPOTS.forEach(([p, q], i) => {
    const [x, z] = homeAt(y, p, q),
      e = hypot(n.x - x, n.z - z);
    if (items & (1 << i) && e < d) ((best = i), (d = e));
  });
  return best;
}
const bits = (v) => (v ? (v & 1) + bits(v >> 1) : 0);
/** Villada kendi topladığı parça sayısı */
const carried = (r, j) => (r ? r.own : bits(j.got));
/** Taşıyabileceği parça sayısı */
export const roomFor = (n) => (n.tools & BAG ? 5 : 2);
const nearExit = (n, slot) => slot < 1 || near(n, [HALLS[slot + BANK_HALL - 1].in[0], HALLS[slot + BANK_HALL - 1].in[1]], 3);
const BUSY = /^(home|spawn|ride|buy|use|fix|kit|color|job|finish|deposit|withdraw|dance|kubra|taxi)/;

/** Soygunla ilgili düğmeler. Onlardan biri değilse null döner. */
export function heistMove(n, t, peers = []) {
  const r = n.rob,
    j = n.join,
    host = hostOf(n, peers),
    q = host?.rob,
    here = insideOf(n);
  if (/^gear[0-2]$/.test(t)) {
    const i = +t[4];
    if (W.room(n.x, n.z) !== 8) return "Kartal Silah’a gir";
    if (n.tools & (1 << i)) return "Zaten sende var";
    const note = payAt(n, 8, fair(n, 8, GEAR[i].price));
    if (note === null) return "Bakiye yetersiz";
    n.tools = (n.tools || 0) | (1 << i);
    return GEAR[i].name + " çantanda" + note;
  }
  if (/^(sat[0-7]|satHep|pazarlik)$/.test(t)) return deal(n, t);
  if (t === "maskeli") return r || j ? "Zaten bir işin içindesin" : begin(n, peers);
  if (t === "incele") {
    const k = here === 1 && !r ? LOOKS.findIndex((p, i) => !(n.scout & (1 << i)) && near(n, p, 1.6)) : -1;
    if (k < 0) return "İncelenecek bir şey yok";
    n.scout = (n.scout || 0) | (1 << k);
    return LOOK_SAYS[k] + (n.scout === 7 ? " · Keşif tamam, artık maskeyle gelebilirsin" : "");
  }
  if (t === "katil") {
    const h = callOf(n, peers);
    if (!h) return "Yakında süren bir iş yok";
    if (wanted(n)) return "Önce polisi atlat";
    if (W.hold(n) || n.brawl || n.racing) return W.hold(n) || "Şimdi sırası değil";
    putAway(n);
    n.join = { to: h.tag, pins: 0, got: 0, gone: 0, lock: 0, skip: h.pay?.id || 0 };
    n.mask = !!(n.tools & MASK);
    return h.name + " ile ortaksın · para eşit bölünür";
  }
  if (t === "soy") {
    if (!r || r.st || r.s > 1 || here !== r.s) return "Önce maskeyle gir";
    if (r.s === 0 && !near(n, TILL, 2.6)) return "Kasaya yaklaş";
    start(n, r);
    return "";
  }
  if (t === "kilit") {
    if (!q || q.s !== 1 || here !== 1 || q.st !== 1) return "";
    if (q.open) return "Kasa zaten açık";
    if (!near(n, VAULT, 1.5)) return "Kasanın önüne geç";
    (r || j).lock ||= newLock((r || j).pins);
    return "";
  }
  if (t === "pim") {
    const own = r || j,
      l = own?.lock;
    if (!l || l.bad > 8) return "";
    if (onGreen(l)) {
      own.pins++;
      own.lock = newLock(own.pins, l.a);
      emit("pin", { n: own.pins });
      return "";
    }
    l.bad = 26;
    if (r?.s > 1) r.noise += 24;
    else if (r) r.t += 180;
    emit("miss", {});
    return "";
  }
  if (t === "al") {
    if (!q || q.s < 2 || here !== q.s) return "";
    const k = reach(n, q.s, r ? r.items : q.items & ~j.got);
    if (k < 0) return "Burada alacak bir şey yok";
    if (carried(r, j) >= roomFor(n)) return n.tools & BAG ? "Çanta doldu" : "Ellerin dolu, çanta olsa alırdın";
    if (r) {
      r.items &= ~(1 << k);
      r.goods.push(SPOTS[k][3]);
      r.own++;
      if (!r.awake) r.noise += 8;
    } else j.got |= 1 << k;
    emit("grab", { x: n.x, z: n.z });
    return GOODS[SPOTS[k][3]][0];
  }
  if (t === "arka") {
    if (here !== 1 || !near(n, BACK, 2)) return "Arka kapıya yaklaş";
    if (!q) return "Yalnız personel girebilir";
    [n.x, n.z] = at(BANK.out);
    n.a = 0;
    n.v = 0;
    delete n.door;
    return "Arka sokağa çıktın";
  }
  if (t === "maske") {
    if (!r || r.st < 2 || !n.mask) return "";
    n.mask = false;
    const l = lawOf(n);
    if (!r.alarm) return "";
    if (l.seen) return "Polis gördü, maske işe yaramadı";
    l.bare = 1; // kimse görmeden çıkaran daha çabuk unutulur
    return "Kimse görmedi, kalabalığa karış";
  }
  if (r || j) {
    if (t === "leave" && q && q.st < 2 && here === q.s && !nearExit(n, here)) return here === 1 ? "Kapıya git; arkada da bir çıkış var" : "Girdiğin kapıya dön";
    if (r && r.st < 2 && here < 0 && BUSY.test(t)) return "Önce kilidi bırak";
    if (r && BUSY.test(t) && (r.st < 2 || (r.alarm && t === "home"))) return "Önce işi bitir";
  }
  return null;
}
/** Kapısı kilitli yere sıradan giriş: banka kapalı mı, villada kapıyı açan var mı? Girilebiliyorsa boş yazı. */
export function turnedAway(n, slot, peers) {
  if (slot === 1) return hostOf(n, peers)?.rob.s === 1 ? "" : closed(1) || (peers.some((p) => p.rob?.s === 1 && p.rob.st) ? "Kapı içeriden kilitli" : "");
  if (hostOf(n, peers)?.rob.s === slot && hostOf(n, peers).rob.st === 1) return "";
  return night(W.minute()) ? "Işıklar sönük, herkes uyuyor" : "Zil çaldı, kapıyı açan olmadı";
}

// --- gizli alıcı ---
export const buyerHere = () => night(W.minute());
export const nearBuyer = (n) => buyerHere() && !n.ride && hypot(n.x - BUYER.x, n.z - BUYER.z) < 2.6;
/** Bugünkü fiyat: her malın fiyatı güne göre oynar, pazarlık o gün için geçerlidir. */
export function priceOf(n, i) {
  const day = W.day();
  return tens(GOODS[i][1] * (0.8 + 0.4 * dice(day, i, 7)) * (n.deal?.[0] === day ? n.deal[1] : 1));
}
export const goodsLeft = (n) => (n.goods || []).reduce((s, v) => s + v, 0);
export const stockWorth = (n) => (n.goods || []).reduce((s, v, i) => s + v * priceOf(n, i), 0);
function deal(n, t) {
  if (!nearBuyer(n)) return "Köstebek geceleri karşı sanayideki konteynerlerin orada";
  if (!goodsLeft(n)) return mole(1);
  if (t === "pazarlik") {
    if (n.deal?.[0] === W.day()) return "Bu gece bir kez pazarlık ettin";
    const good = random() < 0.6;
    n.deal = [W.day(), good ? 1.15 + 0.05 * random() : 0.9];
    return mole(good ? 4 : 5);
  }
  let sum = 0;
  for (let i = 0; i < GOODS.length; i++)
    if (n.goods[i] && (t === "satHep" || t === "sat" + i)) {
      const c = t === "satHep" ? n.goods[i] : 1;
      sum += c * priceOf(n, i);
      n.goods[i] -= c;
    }
  if (!sum) return "Ondan sende yok";
  n.cash += sum;
  n.sold = (n.sold || 0) + sum;
  mole(...(goodsLeft(n) ? [2, 3] : [2, 3, 6]));
  return "+" + sum + " ₺";
}
export const greetBuyer = (n) => mole(goodsLeft(n) ? 0 : 1);

// --- ekrana yazılacaklar ---
/**
 * text: üstteki satır, main ve side: iki düğme [yazı, iş], dial: açılan kilit, leave: "Dışarı çık" görünsün mü,
 * bar: 0–1 arası gösterge (villada gürültü, bankada alarma kalan süre). Soygunla ilgisi yoksa null.
 */
export function heistHud(n, peers) {
  const here = insideOf(n),
    r = n.rob,
    j = n.join,
    q = hostOf(n, peers)?.rob;
  if (!q) {
    if (j) return { text: "Payını bekle", side: null };
    const door = here < 0 && !n.ride ? slotOf(W.door(n)) : -1,
      call = callOf(n, peers);
    if (call) return { side: ["Soyguna katıl", "katil"] };
    if (here === 1) {
      const k = LOOKS.findIndex((p, i) => !(n.scout & (1 << i)) && near(n, p, 1.6));
      return { main: k >= 0 ? ["İncele", "incele"] : near(n, TELLER, 1.7) ? ["Gişe", "gise"] : null };
    }
    if (door < 0 || door === VACANT || !(n.tools & MASK) || (door > 1 && !(n.tools & PICK))) return null;
    return { side: [door > 1 ? "Kilidi aç" : "Maskeli gir", "maskeli"] };
  }
  const o = { main: null, side: null, dial: null, leave: true },
    name = slotName(q.s),
    role = r ? "" : roleOf(n, q.s),
    police = r?.alarm && n.law?.eta ? " · polis " + clock(n.law.eta / 60) : q.alarm ? " · alarm çalıyor" : "";
  if (q.st === 2) {
    if (r) {
      o.text = !r.alarm ? "Sessizce uzaklaş" : n.law?.eta ? "Uzaklaş, saklan" + police : (n.law?.seen ? "Polis seni görüyor, kaç!" : "Saklan, izini kaybettir") + " · " + loot(r);
      if (n.mask && r.alarm) o.side = ["Maskeyi çıkar", "maske"];
    } else o.text = "Kaçış · payını bekle";
    return o;
  }
  if (here === q.s) {
    o.leave = nearExit(n, here);
    const lock = (r || j).lock;
    if (lock) {
      o.dial = lock;
      o.main = ["Pimi oturt", "pim"];
    }
    if (q.s === 0) {
      if (q.st === 0) ((o.text = "Kasaya yaklaş, soygunu başlat"), r && near(n, TILL, 2.6) && (o.main = ["Soygunu başlat", "soy"]));
      else o.text = "Kasa " + tens(q.take) + (q.full ? "/" + q.full : "") + " ₺" + (q.alarm ? police : r?.warn ? " · Sevim’in eli düğmede!" : near(n, TILL, 1.4) || q.take >= q.full ? "" : " · kasaya yaklaş");
    } else if (q.s === 1) {
      const time = q.alarm ? "Alarm çaldı" + police : q.st ? "Alarma " + clock((r ? r.left ?? r.lim : q.left) / 60) : "Herkes sana bakıyor";
      if (q.st === 0) r && (o.main = ["Soygunu başlat", "soy"]);
      else if (near(n, BACK, 2)) o.main = ["Arka kapıdan çık", "arka"];
      else if (!lock && !q.open && near(n, VAULT, 1.5)) o.main = ["Kasayı aç", "kilit"];
      o.text = time + (q.st === 0 ? "" : q.open ? " · " + tens(q.take) + "/" + JOBS[1].cash + " ₺" : lock ? " · pim " + min(4, (r ? r.sum : q.pins) || 0) + "/4" : " · arkadaki kasaya git");
      if (q.st && !q.alarm) o.bar = 1 - (r ? r.left ?? r.lim : q.left) / 3600;
    } else {
      const k = reach(n, q.s, r ? r.items : q.items & ~j.got),
        have = carried(r, j);
      if (k >= 0 && have < roomFor(n)) o.main = [GOODS[SPOTS[k][3]][0] + " · al", "al"];
      o.text = (q.awake ? "Ev sahibi uyandı" + police : "Sessiz ol") + " · çanta " + have + "/" + roomFor(n);
      o.bar = q.awake ? 1 : q.noise / 100;
    }
    if (role) o.text = "Kasacı · " + o.text;
    return o;
  }
  if (r) return { ...o, text: name + " · pim " + r.pins + "/2 · sessiz ol", dial: r.lock, main: ["Pimi oturt", "pim"], bar: r.noise / 100 };
  o.text = (ROLES[role] ? ROLES[role] + " · " : "Kapıya dön · ") + name + police;
  return o;
}
const loot = (r) => (r.goods.length ? r.goods.length + " parça" : tens(r.take) + " ₺");

// --- arkadaşlara gönderilen kısa biçim; okurken her değer denetlenir ---
export function packHeist(s, n) {
  const r = n.rob,
    j = n.join,
    p = n.pay;
  if (n.mask) s.mask = n.tools & BAG ? 2 : 1;
  if (r) s.rob = [r.s, r.st, r.alarm ? 1 : 0, r.open ? 1 : 0, r.awake ? 1 : 0, r.sum ?? r.pins, round(r.noise), r.items, round(r.take), r.full, max(0, round(r.left ?? r.lim)), r.hands ? 1 : 0];
  if (j) s.join = [j.to, j.pins, j.got];
  if (p) s.pay = [p.id, p.cash, ...Object.entries(p.to).map(([tag, g]) => [tag, ...g])];
}
export function readHeist(o, d) {
  const int = (v, m) => (Number.isInteger(v) && v >= 0 && v <= m ? v : 0),
    str = (v) => (typeof v === "string" ? v.slice(0, 80) : "");
  o.mask = d.mask === 1 || d.mask === 2;
  o.bag = d.mask === 2;
  const r = d.rob;
  if (Array.isArray(r) && r.length === 12)
    o.rob = { s: int(r[0], SLOTS - 1), st: int(r[1], 2), alarm: int(r[2], 1), open: r[3] === 1, awake: int(r[4], 1), pins: int(r[5], 9), noise: int(r[6], 100), items: int(r[7], 511), take: int(r[8], 9000), full: int(r[9], 9000), left: int(r[10], 9000), hands: int(r[11], 1) };
  if (Array.isArray(d.join) && d.join.length === 3 && str(d.join[0])) o.join = { to: str(d.join[0]), pins: int(d.join[1], 9), got: int(d.join[2], 511) };
  const p = d.pay;
  if (Array.isArray(p) && p.length > 2 && p.length < 11 && int(p[0], 1e9 + 1))
    o.pay = { id: p[0], cash: int(p[1], 6000), to: Object.fromEntries(p.slice(2).filter((q) => Array.isArray(q) && str(q[0])).map(([tag, ...g]) => [str(tag), g.slice(0, 9).filter((i) => Number.isInteger(i) && i >= 0 && i < GOODS.length)])) };
}

/** Kaydı onarır: bozuk sayılar atılır, işin ortasında kapatılan oyunda alınan mal oyuncuda kalır. */
export function cleanHeist(n) {
  const list = (v, len, top) => (Array.isArray(v) ? Array.from({ length: len }, (_, i) => (Number.isFinite(v[i]) ? min(top, max(0, floor(v[i]))) : 0)) : undefined),
    put = (k, v) => (v === undefined ? delete n[k] : (n[k] = v)),
    int = (v, top) => (Number.isInteger(v) && v > 0 ? min(v, top) : undefined);
  put("tools", int(n.tools, 7));
  put("scout", int(n.scout, 7));
  put("hot", list(n.hot, SLOTS, 43200));
  put("goods", list(n.goods, GOODS.length, 99));
  put("robs", list(n.robs, 4, 9999));
  put("sold", int(n.sold, 1e9));
  if (!Array.isArray(n.deal) || !Number.isInteger(n.deal[0]) || !(n.deal[1] > 0.5 && n.deal[1] < 1.5)) delete n.deal;
  const r = n.rob;
  if (r?.st === 2 && Array.isArray(r.goods) && Number.isFinite(r.take)) collect(n, tens(min(6000, max(0, r.take))), r.goods.filter((i) => Number.isInteger(i) && i >= 0 && i < GOODS.length).slice(0, 9));
  // villanın içinde kaydedilen oyun kapının önünde açılır
  const h = HALLS.find((q) => q.villa != null && n.x > q.area[0] && n.x < q.area[2] && n.z > q.area[1] && n.z < q.area[3]);
  if (h && Number.isFinite(n.x)) ([n.x, n.z] = h.door), delete n.door;
  for (const k of ["mask", "rob", "join", "pay"]) delete n[k];
}
/** Testler ve görüntü için: villadaki eşyanın yeri [x, z, yükseklik, mal] */
export const spotAt = (slot, i) => [...homeAt(VILLAS[slot - 2], SPOTS[i][0], SPOTS[i][1]), SPOTS[i][2], SPOTS[i][3]];
