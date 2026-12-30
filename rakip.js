// Arkadaşlar arası işler: rekabet isteği ve taksi çağırma. Burada yalnızca kurallar vardır, her adım 1/60 saniyedir.
// Herkes yalnız kendi durumunu yayınlar; karşıdakinin durumunu okuyup kendi sonucunu çıkarır. Süreler iki tarafta da aynı
// anlaşmadan sonra başlar, bu yüzden iki ekran da aynı kazananı bulur.
import { emit } from "./street.js";
import { kerbOf } from "./route.js";
import { fareFor, freeCab, wayLength } from "./cab.js";
import { wayX } from "./map.js";

const { abs, hypot, max, min, floor, random, round } = Math;
const dist = (a, x, z) => hypot(a.x - x, a.z - z),
  int = (v, m) => (Number.isInteger(v) && v >= 0 && v <= m ? v : 0),
  tagOf = (v) => (typeof v === "string" ? v.slice(0, 80) : "");
/** Rekabet türleri. stat: sayılan iş, to: kaçta biter; line: başlangıç ve bitiş; hunt: hangi yerler gezilir. Yenileri sona eklenir. */
export const DUELS = [
  { name: "Kurye kapışması", text: "Üç paketi ilk teslim eden kazanır", stat: "xp", to: 3, unit: "paket", at: "Ege Kurye" },
  { name: "Taksici kapışması", text: "İki müşteriyi ilk indiren kazanır", stat: "yolcu", to: 2, unit: "müşteri", at: "Meydan Taksi" },
  { name: "Ekmek parası", text: "İlk 500 ₺’yi kazanan. Kurye, taksi, yarış, soygun: nasıl istersen", stat: "kaz", to: 500, unit: "₺" },
  { name: "Otoban düellosu", text: "Dinlenme tesisinin hizasından Yenişehir girişine, ilk varan kazanır", line: [[wayX(2780) - 5, 2780], [-4, 4020]] },
  { name: "Mahalle yarışı", text: "Meydandan köprüyü geçip Karşı Çarşı’ya, ilk varan kazanır", line: [[-3, 60], [2.6, 640]] },
  { name: "Köşe avı", text: "Beş köşeyi istediğin sırayla dolaş, ilk bitiren kazanır", hunt: ["Okul Bahçesi", "Pazar Yeri", "Devlet Hastanesi", "Saat Meydanı", "Sahil"], to: 5, unit: "köşe" },
  { name: "Gol kapışması", text: "Okul bahçesinde beş golü ilk atan kazanır", stat: "golls", to: 5, unit: "gol", at: "Okul Bahçesi" },
  { name: "Kavga ustası", text: "Sokakta dört kişiyi ilk yere seren kazanır", stat: "downs", to: 4, unit: "kişi" },
  // yan yana giderken tek dokunuşla istenir (SPRINT)
  { name: "Yol yarışı", text: "Hemen başlar: 1500 metreyi ilk tamamlayan kazanır, çarpan zaman kaybeder", stat: "yol", to: 1500, unit: "m" },
];
export const SPRINT = DUELS.length - 1;
const ASK = 30 * 60, // isteğin ömrü
  COUNT = 180; // geri sayım
let W = { places: [] };
/** places: PLACES */
export const setRival = (w) => void (W = w);
const spot = (name) => {
  const q = W.places.find((p) => p[0] === name);
  return q ? { name, ...kerbOf(q[1], q[2]) } : null;
};
const statOf = (n, k) => floor(n[k] || 0);
const bits = (v) => (v ? (v & 1) + bits(v >> 1) : 0);
const other = (n, peers, s) => peers.find((p) => p.tag === s.to);
/** Karşıdakinin bu rekabete ait durumu */
const theirs = (n, p, id) => (p?.rk?.id === id && p.rk.to === n.tag ? p.rk : null);

// ------------------------------------------------------------------ rekabet
export function askRival(n, p, m) {
  if (n.rk) return "Önce süren rekabeti bitir";
  if (!DUELS[m] || !p) return "Arkadaşın odada değil";
  n.rk = { id: 1 + floor(random() * 1e9), to: p.tag, who: p.name, m, st: 1, p: 0, t: 0 };
  return "İstek gitti · " + p.name + " · " + DUELS[m].name;
}
const refused = new Set();
/** Bana gelen, henüz cevaplamadığım istek */
export const rivalCall = (n, peers) => (n.rk ? null : peers.find((p) => p.rk?.st === 1 && p.rk.to === n.tag && !refused.has(p.rk.id)) || null);
export function answerRival(n, p, yes) {
  const q = p?.rk;
  if (!q || n.rk) return "";
  if (!yes) {
    refused.add(q.id);
    n.no = { id: q.id, to: p.tag, m: q.m, t: 300 };
    return "";
  }
  n.rk = { id: q.id, to: p.tag, who: p.name, m: q.m, st: 2, p: 0, t: 0 };
  begin(n);
  return DUELS[q.m].name + " başladı";
}
function begin(n) {
  const s = n.rk,
    d = DUELS[s.m];
  Object.assign(s, { st: 2, t: 0, p: 0, seen: 0, base: d.stat ? statOf(n, d.stat) : 0, mask: 0 });
  if (d.line) Object.assign(s, { wait: 1, c: 0, ok: 0 });
  emit("rakip", { start: true, name: s.who, m: s.m });
}
export function quitRival(n) {
  if (!n.rk) return "";
  if (n.rk.st === 1 || n.rk.r) return delete n.rk, "Vazgeçtin";
  Object.assign(n.rk, { st: 4, r: -1, t: 300 });
  n.kayip = (n.kayip || 0) + 1;
  return "Rekabetten çekildin";
}
function settle(n, win, why = "") {
  const s = n.rk;
  s.r = win ? 1 : -1;
  s.hold = 300;
  win ? (n.kupa = (n.kupa || 0) + 1) : (n.kayip = (n.kayip || 0) + 1);
  emit("rakip", { done: true, win, name: s.who, m: s.m, to: s.to, t: s.t, why });
}
/** Araç geri sayımda yerinde tutulur */
export const rivalHolds = (n) => n.rk?.c > 0;
export function stepRival(n, peers) {
  if (n.no && --n.no.t <= 0) delete n.no;
  const s = n.rk;
  if (!s) return;
  const d = DUELS[s.m],
    p = other(n, peers, s),
    q = theirs(n, p, s.id);
  if (s.st === 4 || s.r) return void ((s.st === 4 ? --s.t : --s.hold) <= 0 && delete n.rk);
  if (s.st === 1) {
    if (q?.st === 5) return emit("rakip", { no: true, name: s.who }), void delete n.rk;
    if (q && (q.st === 2 || q.st === 3)) return begin(n);
    // ikimiz de aynı anda istediysek önceki sayılan istek geçerlidir
    const x = p?.rk;
    if (x?.st === 1 && x.to === n.tag && x.id < s.id) {
      n.rk = { id: x.id, to: s.to, who: s.who, m: x.m, st: 2, p: 0, t: 0 };
      return begin(n);
    }
    if (++s.t > ASK || !p) return emit("rakip", { late: true, name: s.who }), void delete n.rk;
    return;
  }
  // bağlantısı kopan arkadaş on saniye beklenir
  s.seen = q ? 0 : (s.seen || 0) + 1;
  if (s.seen > 600) return emit("rakip", { gone: true, name: s.who }), void delete n.rk;
  if (q?.st === 4) return settle(n, true, "çekildi");
  if (s.st === 3) {
    // aynı anda bitirdiysek süreler karşılaştırılır; haberin gelmesi için biraz beklenir
    if (q?.st === 3) return settle(n, s.t < q.t || (s.t === q.t && n.tag < s.to));
    if (++s.late > 100) settle(n, true);
    return;
  }
  if (d.line && s.wait) {
    const [x, z] = d.line[0];
    s.ok = dist(n, x, z) < 15 && abs(n.v) < 1.2 ? 1 : 0;
    if (s.c > 0) {
      if (--s.c % 60 === 0) emit("rakip", { count: s.c / 60 });
      if (s.c === 0) ((s.wait = 0), (s.t = 0));
    } else if (s.ok && (q?.ok || (q && !q.wait))) ((s.c = COUNT), emit("rakip", { count: 3 }));
    s.p = 0;
    return;
  }
  s.t++;
  if (d.stat === "yol" && n.ride) n.yol = (n.yol || 0) + max(0, n.v) / 60;
  let done;
  if (d.stat) {
    s.p = max(0, min(d.to, statOf(n, d.stat) - s.base));
    done = s.p >= d.to;
  } else if (d.hunt) {
    d.hunt.forEach((name, i) => {
      const at = spot(name);
      if (!at || s.mask & (1 << i) || dist(n, at.x, at.z) > 11) return;
      s.mask |= 1 << i;
      emit("rakip", { step: true, name, left: d.to - bits(s.mask) });
    });
    s.p = bits(s.mask);
    done = s.p >= d.to;
  } else {
    const [x, z] = d.line[1],
      left = dist(n, x, z);
    s.p = min(9999, round(left));
    done = left < 13;
  }
  if (done) return void Object.assign(s, { st: 3, late: 0 });
  if (q?.st === 3 && s.t >= q.t) settle(n, false);
}
/** Rekabetin gösterdiği yer; sayılan işlerde null: herkes kendi hedefine gider */
export function rivalAim(n) {
  const s = n?.rk,
    d = s && DUELS[s.m];
  if (!d || s.st !== 2) return null;
  if (d.line) return { name: s.wait ? (s.ok ? s.who + " bekleniyor" : "Başlangıç") : "Bitiş", x: d.line[s.wait ? 0 : 1][0], z: d.line[s.wait ? 0 : 1][1] };
  if (!d.hunt) return null;
  return d.hunt
    .map((name, i) => (s.mask & (1 << i) ? null : spot(name)))
    .filter(Boolean)
    .sort((a, b) => dist(n, a.x, a.z) - dist(n, b.x, b.z))[0];
}
/** Hedef kutusunun sonuna: iki tarafın sayısı */
export function rivalLine(n, peers) {
  const s = n.rk;
  if (!s || s.r) return "";
  const d = DUELS[s.m],
    q = theirs(n, other(n, peers, s), s.id);
  if (s.st === 1) return s.who + " cevap verecek";
  if (d.line) return s.wait ? "" : (q && !q.wait && q.st === 2 ? s.who + " " + q.p + " m" : s.who);
  return "Sen " + s.p + " · " + s.who + " " + (q?.p ?? 0) + " / " + d.to;
}

// ------------------------------------------------------------------ arkadaşa taksi
/** Vardiyada ve boş mu? */
export const onDuty = (n) => (n.taksi && !n.fare && !n.cd && n.b === 12 ? 1 : 0);
export function callCab(n, p, k) {
  if (n.ct) return "Zaten taksi çağırdın";
  if (!p?.tk) return "Şoför şu an dolu";
  if (n.taksi) return "Önce vardiyayı bitir";
  n.ct = { id: 1 + floor(random() * 1e9), to: p.tag, who: p.name, k, st: 1, t: 0 };
  return "Haber gitti · " + p.name;
}
export const dropCab = (n) => void delete n.ct;
export const cabRequest = (n, peers) => (onDuty(n) ? peers.find((p) => p.ct?.to === n.tag && !refused.has(p.ct.id)) || null : null);
export function answerCab(n, p, yes) {
  const q = p?.ct;
  if (!q || n.cd) return "";
  refused.add(q.id); // bir kez sorulur
  if (yes && !onDuty(n)) return "";
  n.cd = { id: q.id, to: p.tag, who: p.name, k: q.k, st: yes ? 1 : 5, t: 0, pay: 0 };
  if (yes) freeCab(n);
  return yes ? p.name + " seni bekliyor" : "";
}
const goalOf = (k) => ({ name: W.places[k][0], ...kerbOf(W.places[k][1], W.places[k][2]) });
export function stepCalls(n, peers) {
  const c = n.ct,
    d = n.cd;
  if (c) {
    const p = other(n, peers, c),
      q = p?.cd?.id === c.id && p.cd.to === n.tag ? p.cd : null;
    c.t++;
    c.gone = p ? 0 : (c.gone || 0) + 1;
    const end = (e) => (emit("cagri", { name: c.who, ...e }), void delete n.ct);
    if (c.gone > 600) return end({ off: true });
    if (q?.st === 5) return end({ no: true });
    if (c.st === 1) {
      if (q?.st === 1) ((c.st = 2), emit("cagri", { name: c.who, yes: true }));
      else if (c.t > ASK) return end({ late: true });
    } else if (q?.st === 2) {
      const pay = min(q.pay, n.cash);
      n.cash -= pay;
      return end({ paid: pay });
    } else if (p && !q) return end({ off: true });
  }
  if (!d) return;
  d.t++;
  if (d.st !== 1) return void (d.t > 300 && delete n.cd);
  if (!n.taksi) return void Object.assign(d, { st: 5, t: 0 });
  const p = other(n, peers, d);
  d.gone = p && p.ct?.id === d.id ? 0 : (d.gone || 0) + 1;
  if (d.gone > (p ? 120 : 600)) return emit("cagri", { name: d.who, left: true }), void delete n.cd;
  if (!p) return;
  const aboard = p.seat === n.tag;
  if (aboard && !d.in) ((d.in = 1), (d.len = wayLength(n, goalOf(d.k))), emit("cagri", { name: d.who, board: true, to: W.places[d.k][0] }));
  // yolda inerse yine müşteridir, bekler
  if (!d.in) return;
  const g = goalOf(d.k);
  if (aboard && abs(n.v) < 0.7 && dist(n, g.x, g.z) < 12) {
    const pay = fareFor(d.len),
      T = n.taksi;
    n.cash += pay;
    T.n++;
    T.sum += pay;
    T.stars += 5;
    n.yolcu = (n.yolcu || 0) + 1;
    Object.assign(d, { st: 2, t: 0, pay });
    emit("cagri", { name: d.who, earned: pay });
  }
}
/** Şoförün hedefi: önce arkadaşı, sonra gideceği yer */
export function callAim(n, peers) {
  const d = n?.cd;
  if (d?.st !== 1) return null;
  const p = other(n, peers, d);
  if (p && p.seat !== n.tag) return { name: p.name, x: p.x, z: p.z, live: true };
  return goalOf(d.k);
}
export const priceTo = (n, k) => fareFor(wayLength(n, goalOf(k)));

// ------------------------------------------------------------------ yayın
export function packRival(s, n) {
  const r = n.rk;
  if (r) s.rk = [r.id, r.to, r.m, r.st, r.p, r.t, r.wait ? (r.ok ? 2 : 1) : 0];
  else if (n.no) s.rk = [n.no.id, n.no.to, n.no.m, 5, 0, 0, 0];
  if (n.ct) s.ct = [n.ct.id, n.ct.to, n.ct.k];
  if (n.cd) s.cd = [n.cd.id, n.cd.to, n.cd.st, n.cd.pay];
  if (onDuty(n)) s.tk = 1;
  if (n.kupa) s.kupa = n.kupa;
}
export function readRival(o, d) {
  const id = (v) => int(v, 1e9);
  if (Array.isArray(d.rk) && d.rk.length === 7 && id(d.rk[0]) && DUELS[d.rk[2]]) {
    const [i, to, m, st, p, t, w] = d.rk;
    o.rk = { id: i, to: tagOf(to), m, st: int(st, 5), p: int(p, 99999), t: int(t, 1e7), wait: w > 0, ok: w === 2 };
  }
  if (Array.isArray(d.ct) && d.ct.length === 3 && id(d.ct[0]) && W.places[d.ct[2]]) o.ct = { id: d.ct[0], to: tagOf(d.ct[1]), k: d.ct[2] };
  if (Array.isArray(d.cd) && d.cd.length === 4 && id(d.cd[0])) o.cd = { id: d.cd[0], to: tagOf(d.cd[1]), st: int(d.cd[2], 5), pay: int(d.cd[3], 1500) };
  if (d.tk === 1) o.tk = 1;
  o.kupa = int(d.kupa, 1e6);
}
/** Kayıttan gelen: yarım rekabet ve çağrı sürmez, kupalar kalır */
export function cleanRival(n) {
  for (const k of ["rk", "no", "ct", "cd", "yol"]) delete n[k];
  for (const k of ["kupa", "kayip", "kaz"]) if (!(Number.isInteger(n[k]) && n[k] > 0)) delete n[k];
}
