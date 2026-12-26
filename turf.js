// İki tayfanın çekişmesi: Çınarlılar ile Sanayililer yedi köşeyi paylaşır. Burada yalnızca kurallar vardır.
// Kavga yumruk yumruğadır, kimse ölmez; kazanan köşeyi alır. Zeminin rengi turfview.js'te çizilir.
// Sözler talk.js'teki bolge grubudur: 0 önce selam, 1 katıldın, 2 karşı taraftansın, 3–4 kendi adamına, 5 kavga, 6 pes, 7 geri aldık, 8 ayrılık, 9 tarafsıza.
import { brawl, brawlEnd, chatter, emit, inFight, putAway, wanted } from "./street.js";
import { lineOf } from "./talk.js";

const { hypot, max, min, random, floor } = Math;
const DAY = 86400,
  WARN = 10800; // saldırıya yetişmek için üç dakika
/** Taraflar; 0 yoktur. hue: haritada ve yerde rengi */
export const SIDES = [null, { name: "Çınarlılar", from: "Çınarlılardansın", hue: "#3f8fd0", cls: "y" }, { name: "Sanayililer", from: "Sanayililerdensin", hue: "#e07a2f", cls: "g" }];
/** Köşelerin ilk sahipleri (CREWS sırasıyla) */
const FIRST = [1, 1, 1, 2, 1, 2, 2];
export const CORNERS = FIRST.length;
/** Köşe şu an kimin? */
export const holder = (n, id) => n.bolge?.[id] || FIRST[id];
export const heldBy = (n, side) => FIRST.filter((_, id) => holder(n, id) === side).length;
/** Tayfanın adına konuşan: ikisi de kendi sesiyle söyler */
export const spokesman = (id) => (id % 2 ? "h3" : "h0");
export const DUES = 25; // köşe başına günlük bölge payı
const other = (s) => 3 - s;
let W;
/** crews: köşelerin yerleri; hold(n): hikâyenin engeli */
export const setTurf = (w) => void (W = w);

function flip(n, id, side) {
  (n.bolge ??= [...FIRST])[id] = side;
}
/** Kavga başlar: beşi birden kalkar. kind "al": köşeyi almak, "koru": geri almak */
function fight(n, id, kind) {
  putAway(n);
  n.savas = { id, kind, t: 0, over: 0, far: 0 };
  // arka arkaya yenilene biraz kolaylaşır
  brawl(n, id, -1, (kind === "koru" ? 0.72 : 0.86) - 0.12 * min(3, n.yenik || 0));
}
/** Kavgaya girmenin önündeki engel; yoksa boş yazı */
function refusal(n) {
  if (W.hold(n)) return W.hold(n);
  if (n.job) return "Önce elindeki paketi teslim et";
  if (wanted(n)) return "Önce polisi atlat";
  if (inFight(n) || n.brawl || n.racing || n.rob || n.taksi) return "Şimdi sırası değil";
  return (n.life ?? 100) < 60 ? "Bu canla olmaz, önce bir şeyler ye" : "";
}

/** Tayfayla sohbet (scene.js'in sohbet kipi). Her adım { line, note, ask, meter } verir. close(): kavga başlarken perdeyi kapatır */
export function crewTalk(n, id, done) {
  let acts = [];
  const voice = (i) => lineOf("bolge", i),
    step = (line, note, list) => ((acts = list), { line, note, ask: list.map((a) => a[0]) }),
    bye = ["Eyvallah", () => null],
    side = holder(n, id),
    name = SIDES[side].name,
    rep = () => n.rep?.[id] || 0;
  const join = () => {
    if (rep() < 1) return step(voice(0), "Önce selam ver", [["Selamünaleyküm!", greet], bye]);
    n.taraf = side;
    n.baskin = 36000 + floor(random() * 18000);
    done();
    return step(voice(1), "Artık " + SIDES[side].from, [bye]);
  };
  const greet = () => {
    (n.rep ??= [])[id] = min(3, rep() + 1);
    done();
    return step(voice(9), "Tayfa seni tanıdı", [["Size katılmak istiyorum", join], bye]);
  };
  const leave = () => step(voice(4), "Ayrılırsan bölge payı kesilir", [["Kararım kesin", () => ((n.taraf = 0), delete n.baskin, delete n.hedef, done(), step(voice(8), "Artık tarafsızsın", [bye]))], ["Yok, buradayım", () => menu()]]);
  const attack = () => {
    const no = refusal(n);
    if (no) return step(-1, no, [bye]);
    fight(n, id, "al");
    done();
    return null;
  };
  const menu = () => {
    const mine = n.taraf || 0;
    if (!mine) return step(voice(rep() > 0 ? 9 : 0), name + " · " + heldBy(n, side) + " köşe", [["Size katılmak istiyorum", join], ...(rep() < 1 ? [["Selamünaleyküm!", greet]] : []), bye]);
    if (mine === side) return step(voice(n.hedef ? 4 : 3), name + " · " + heldBy(n, mine) + "/" + CORNERS + " köşe · günde " + heldBy(n, mine) * DUES + " ₺", [["Durum nasıl?", () => step(voice(4), status(n), [["Tamamdır", () => menu()], bye])], ["Ayrılmak istiyorum", leave], bye]);
    return step(voice(2), "Bu köşe " + SIDES[side].name + (side === 1 ? "ın" : "in"), [["Burayı almaya geldim!", attack], ["Yok bir şey, geçiyordum", () => null]]);
  };
  return { open: menu, pick: (i) => acts[i]?.[1]() ?? null };
}
/** Tayfa savaşının tek satırlık durumu */
export function status(n) {
  if (!n.taraf) return "Bir tayfanın yanına gidip katılabilirsin";
  if (n.hedef) return W.crews[n.hedef.id].name + " saldırı altında · " + clock(n.hedef.t);
  const left = FIRST.map((_, id) => id).filter((id) => holder(n, id) !== n.taraf);
  return left.length ? "Karşı tarafta " + left.length + " köşe kaldı" : "Bütün mahalle sizin";
}
const clock = (t) => floor(t / 3600) + ":" + String(floor(t / 60) % 60).padStart(2, "0");
/** Sıradaki hedef köşe: saldırı altındaki, yoksa karşı tarafın en yakını; yoksa -1 */
export function nextCorner(n) {
  if (!n.taraf) return -1;
  if (n.hedef) return n.hedef.id;
  const list = FIRST.map((_, id) => id).filter((id) => holder(n, id) !== n.taraf);
  return list.sort((a, b) => hypot(n.x - W.crews[a].x, n.z - W.crews[a].z) - hypot(n.x - W.crews[b].x, n.z - W.crews[b].z))[0] ?? -1;
}

function win(n) {
  const { id, kind } = n.savas,
    c = W.crews[id];
  brawlEnd(n);
  delete n.savas;
  delete n.hedef;
  n.yenik = 0;
  flip(n, id, n.taraf);
  const all = heldBy(n, n.taraf) === CORNERS,
    pay = (kind === "al" ? 150 : 100) + (all && !n.reis ? 1000 : 0);
  if (all) n.reis = 1;
  n.cash += pay;
  n.kazanc = (n.kazanc || 0) + 1; // kazanılan köşe kavgaları
  n.baskin = 43200 + floor(random() * 28800);
  chatter("c" + id * 5, "bolge", 200, true, kind === "al" ? 6 : 7);
  emit("bolge", { win: true, id, name: c.name, pay, all: all && pay > 999 });
}
function lose(n) {
  const { id, kind } = n.savas;
  brawlEnd(n);
  delete n.savas;
  n.yenik = min(3, (n.yenik || 0) + 1);
  n.life = max(45, n.life || 0);
  if (kind === "koru") (flip(n, id, other(n.taraf)), delete n.hedef);
  emit("bolge", { win: false, id, name: W.crews[id].name, lost: kind === "koru" });
}
/** Her adımda: süren kavga, yaklaşan saldırı ve günlük pay */
export function stepTurf(n) {
  if (!n.taraf) return;
  const s = n.savas;
  if (s) {
    s.t++;
    if (n.law?.jail || n.dead) return lose(n);
    const c = W.crews[s.id],
      gone = n.calm?.[s.id] > 0;
    // bayıldıysan kaybettin; yerdeyken başka bir şeye bakılmaz
    if (n.f?.down) return void (!n.life && n.f.down < 20 && lose(n));
    if (hypot(n.x - c.x, n.z - c.z) > 34 && !gone) return void (++s.far > 60 && lose(n));
    s.far = 0;
    if (gone || !n.mob?.some((a) => a.k === "c" && floor(a.i / 5) === s.id && (a.st === "fight" || a.down))) ++s.over > (gone ? 40 : 200) && win(n);
    else s.over = 0;
    return;
  }
  // karşı taraf ara sıra bir köşeye yürür; yetişirsen geri alırsın
  if (n.hedef) {
    const c = W.crews[n.hedef.id];
    if (hypot(n.x - c.x, n.z - c.z) < 7 && !n.ride && !(n.calm?.[n.hedef.id] > 0) && !refusal(n)) {
      fight(n, n.hedef.id, "koru");
      chatter("c" + n.savas.id * 5, "bolge", 150, true, 5);
      emit("bolge", { start: true, id: n.savas.id, name: c.name });
    } else if (!(n.job || n.rob || n.racing || n.taksi) && --n.hedef.t <= 0) {
      flip(n, n.hedef.id, other(n.taraf));
      emit("bolge", { win: false, id: n.hedef.id, name: c.name, lost: true, late: true });
      delete n.hedef;
      n.baskin = 43200 + floor(random() * 28800);
    }
  } else if (n.baskin > 0 && !n.job && !n.rob && !n.racing && !n.taksi && --n.baskin === 0) {
    const own = FIRST.map((_, id) => id).filter((id) => holder(n, id) === n.taraf);
    if (own.length < 2 || W.hold(n)) n.baskin = 18000;
    else {
      n.hedef = { id: own[floor(random() * own.length)], t: WARN };
      emit("bolge", { warn: true, id: n.hedef.id, name: W.crews[n.hedef.id].name });
    }
  }
  n.pay25 = (n.pay25 || 0) + 1;
  if (n.pay25 >= DAY) {
    n.pay25 = 0;
    const sum = heldBy(n, n.taraf) * DUES;
    n.cash += sum;
    emit("bolge", { dues: sum });
  }
}
/** Kavga sürerken silah ve bıçak çekilmez. */
export const fistsOnly = (n) => !!n.savas;

/** Kaydı onarır: süren kavga yarıda kalır, köşeler durur. */
export function cleanTurf(n) {
  const num = Number.isFinite;
  if (n.savas) delete n.brawl;
  delete n.savas;
  if (n.taraf !== 1 && n.taraf !== 2) delete n.taraf;
  if (Array.isArray(n.bolge) && n.bolge.length === CORNERS) n.bolge = n.bolge.map((s, id) => (s === 1 || s === 2 ? s : FIRST[id]));
  else delete n.bolge;
  const h = n.hedef;
  if (!n.taraf || !h || !(Number.isInteger(h.id) && h.id >= 0 && h.id < CORNERS) || !num(h.t)) delete n.hedef;
  if (!num(n.baskin)) delete n.baskin;
  if (n.taraf && !n.hedef && !(n.baskin > 0)) n.baskin = 36000;
  for (const k of ["pay25", "yenik", "kazanc"]) if (!num(n[k]) || n[k] < 0) delete n[k];
}
