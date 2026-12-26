// Satılık iki ev: Huzur Apartmanı'ndaki daire ve karşı yakadaki boş villa. Anahtar Emlakçı Ali'dedir (Taş Ev).
// Burada yalnızca kurallar vardır; ölçüler halls.js'te, evin içi rooms.js'te çizilir.
import { ALI, late, owe, owed, settle, trust } from "./esnaf.js";
import { EMPTY, FIRST_HALL, FLAT, HALLS, HOME, hallOf, homeAt, planOf } from "./halls.js";
import { lineOf } from "./talk.js";

const { hypot, max, min, PI } = Math;
const DAY = 86400;
/** Satılık evler; n.ev içindeki biti sırasıdır. down: taksitle alırken peşinat */
export const HOMES = [
  { kind: "Daire", where: "Huzur Apartmanı", price: 3000, down: 1000, hall: hallOf("villa" + FLAT.no) },
  { kind: "Villa", where: "Villa · No " + (EMPTY + 1), price: 12000, down: 4000, hall: hallOf("villa" + EMPTY) },
];
export const hasHome = (n, i) => !!((n.ev || 0) & (1 << i));
/** Bu oda satılık evlerden hangisinin içi? Değilse -1 */
export const homeOf = (room) => HOMES.findIndex((h) => FIRST_HALL + h.hall === room);
/** İçindeki evin sahibi: kendi, evi olan bir arkadaş ya da kimse */
export const hostHere = (n, i, peers = []) => (hasHome(n, i) ? n : peers.find((p) => (p.ev || 0) & (1 << i)) || null);
/** Taksit üç günden çok gecikirse kilit değişir; borç ödenince açılır. */
const lockedOut = (n) => late(n, ALI) && n.borc[ALI][1] < -3 * DAY;
/** Kapıdan girmenin önündeki engel; yoksa boş yazı */
export function homeShut(n, i, peers) {
  if (hasHome(n, i)) return lockedOut(n) ? "Kilit değişmiş · önce Ali’ye taksitini öde" : "";
  return hostHere(n, i, peers) ? "" : HOMES[i].kind + " satılık · " + HOMES[i].price + " ₺ · Taş Ev’deki Ali ile konuş";
}

/** Evi alır. part: taksitle mi? Olmazsa nedenini söyler. */
export function buyHome(n, i, part) {
  const h = HOMES[i],
    now = part ? h.down : h.price;
  if (hasHome(n, i)) return "Bu ev zaten senin";
  if (part && owed(n, ALI)) return "Önce eski taksitin bitsin";
  if (part && trust(n, ALI) < 3) return "Taksit için dostluk 3 olmalı";
  if (n.cash < now) return (part ? "Peşinat " : "") + now + " ₺, bakiyen yetmiyor";
  n.cash -= now;
  n.ev = (n.ev || 0) | (1 << i);
  if (part) owe(n, ALI, h.price - h.down, 7 * DAY);
  return "";
}
/** Ali'nin satılık evleri: sohbetin içinde açılan liste. step(söz, not, cevaplar) sohbetin bir adımını, menu(söz, not) ana cevapları verir. */
export function houseTalk(n, done) {
  const left = HOMES.map((_, i) => i).filter((i) => !hasHome(n, i));
  if (!left.length) return null;
  const list = (menu, step) =>
      step(lineOf("sohbet6", 1), "", [
        ...left.map((i) => [i ? HOMES[i].where : HOMES[i].kind + " · " + HOMES[i].where, () => offer(i, menu, step)]),
        ["Şimdilik bakıyorum", () => menu(-1)],
      ]),
    offer = (i, menu, step) => {
      const h = HOMES[i],
        take = (part) => () => {
          const no = buyHome(n, i, part);
          if (no) return part && trust(n, ALI) < 3 ? menu(lineOf("sohbet6", 10), no) : step(-1, no, choices);
          done(i);
          return menu(part ? lineOf("sohbet6", 9) : -1, "Anahtar sende · " + h.where + (part ? " · kalan " + (h.price - h.down) + " ₺" : ""));
        },
        choices = [["Peşin · " + h.price + " ₺", take(false)], [h.down + " ₺ peşin, kalanı taksit", take(true)], ["Vazgeçtim", () => list(menu, step)]];
      return step(i ? lineOf("sohbet6", 2) : -1, h.where + (i ? " · havuzlu, karşı yakada" : " · çay ocağının sokağında"), choices);
    };
  return ["Satılık ev var mı?", list];
}

// --- evin içinde yapılanlar ---
/** Evin içindeki (x, z) noktasının plandaki yeri: [p kapıdan içeri, q] */
export function inPlan(i, x, z) {
  const y = planOf(HALLS[HOMES[i].hall]),
    u = x - y.at[0];
  return [y.s > 0 ? 38 - u : u, z - y.at[1] - y.v0];
}
const boxFar = ([p0, q0, p1, q1], p, q) => hypot(max(p0 - p, 0, p - p1), max(q0 - q, 0, q - q1));
/** İçeride yakınında durulan şey: "yatak" | "dolap" | "buz" | "garaj" | "" */
export function homeSpot(n, i) {
  const [p, q] = inPlan(i, n.x, n.z);
  if (boxFar(HOME.bed, p, q) < 1) return "yatak";
  if (boxFar(HOME.dresser, p, q) < 1.1) return "dolap";
  if (boxFar([27.4, 14.5, 28.2, 15.2], p, q) < 1.15) return "buz";
  return hypot(p - HOME.in[0], q - HOME.in[1]) < 1.7 ? "garaj" : "";
}
let W;
/** room(x, z), fits(x, z, a, b, n, peers), isCar(b) */
export const setHome = (w) => void (W = w);
/** Evde yapılan işler: evBuz, evUyu ve evAl3; 3 numaralı aracı garajdan kapının önüne çıkarır, bakımını da yapar. Bunlardan biri değilse null. */
export function homeMove(n, t, peers = []) {
  const m = /^ev(Buz|Uyu|Al(\d+))$/.exec(t);
  if (!m) return null;
  const i = homeOf(W.room(n.x, n.z)),
    at = i < 0 || !hostHere(n, i, peers) ? "" : homeSpot(n, i);
  if (t === "evBuz") return at !== "buz" ? "Buzdolabına yaklaş" : n.food >= 100 ? "Karnın zaten tok" : ((n.food = 100), "Dolapta ne varsa yedin, karnın doydu");
  if (t === "evUyu") return at !== "yatak" ? "Yatağa yaklaş" : ((n.life = 100), "Dinlendin, canın yerine geldi");
  if (at !== "garaj" || !hasHome(n, i)) return "Garaj için evinin kapısına gel";
  const b = +m[2];
  if (b !== 1 && !n.fleet[b]) return "O araç sende yok";
  const [x, z, a] = PARK[i].ready;
  if (n.b === b && n.park && hypot(n.park.x - x, n.park.z - z) < 1) return ((n.hp = 100), "Zaten kapının önünde · bakımı yapıldı");
  if (!W.fits(x, z, a, b, null, peers)) return "Kapının önü dolu, biraz sonra dene";
  n.b = b;
  n.hp = (n.hps ??= {})[b] = 100;
  n.park = { x, z, a, ...(W.isCar(b) ? { car: true } : {}) };
  return "Kapının önünde hazır · bakımı yapıldı";
}
/** Araçların durduğu yerler: hazır bekleyen, duran motorlar ve arabalar. [x, z, a] */
const flat = { ready: [58.36, 26.4, 0], bikes: [0, 1, 2, 3, 4, 5].map((k) => [58.15, 19.2 - k * 1.1, -PI / 2 - 0.42]), cars: [[58.36, 10.9, 0]] };
const villa = (() => {
  const y = planOf(HALLS[HOMES[1].hall]),
    out = y.s > 0 ? PI / 2 : -PI / 2, // kapıdan sokağa bakan yön
    spot = (p, q, a) => [...homeAt(y, p, q), a];
  return { ready: spot(8.6, 12.6, out), bikes: [0, 1, 2, 3, 4, 5].map((k) => spot(3.2 + k * 1.25, 16.3, 0)), cars: [spot(6.4, 9, out), spot(2.6 + 8.5, 9, out)] };
})();
export const PARK = [flat, villa];
/** Garajın durduğu ev: villası olan villada, yoksa dairenin önünde */
export const garageAt = (n) => (hasHome(n, 1) ? 1 : hasHome(n, 0) ? 0 : -1);
let shown = { key: "", list: [] };
/** Kendi garajında duran araçlar: { x, z, a, b, car }. isCar(b) ve şu an kullanılan araç dışarıda kalır. */
export function garageOf(n, isCar) {
  const at = n ? garageAt(n) : -1;
  if (at < 0) return NONE;
  const key = at + ":" + n.b + ":" + Object.keys(n.fleet).join() + (n.taksi ? "t" + n.taksi.oz?.b : "");
  if (shown.key === key) return shown.list;
  const { bikes, cars } = PARK[at],
    list = [];
  let i = 0,
    j = 0;
  for (const b of Object.keys(n.fleet).map(Number)) {
    if (b === n.b || b === n.taksi?.oz?.b) continue;
    const car = isCar(b),
      s = car ? cars[j++] : bikes[i++];
    if (s) list.push({ x: s[0], z: s[1], a: s[2], b, car });
  }
  shown = { key, list };
  return list;
}
const NONE = [];

/** Kaydı onarır. */
export function cleanHome(n) {
  if (Number.isInteger(n.ev) && n.ev > 0) n.ev &= (1 << HOMES.length) - 1;
  if (!n.ev) delete n.ev;
}
/** Eldeki parayla taksit öder: ödenen tutar */
export const payHome = (n) => settle(n, ALI, min(n.cash, owed(n, ALI)));
