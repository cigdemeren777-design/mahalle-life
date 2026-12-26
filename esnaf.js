// Esnafla sohbet, dostluk ve veresiye defteri. Burada yalnızca kurallar vardır; konuşma ekranı scene.js'teki sohbet kipidir.
// Sözler talk.js'teki sohbet0…sohbet9 gruplarıdır: 0 dostunu karşılar, 1–2 işler nasıl, 3 soru, 4 iyi, 5 kötü cevap, 6 ikinci soru, 7 iyi, 8 kötü,
// 9 veresiye olur, 10 olmaz, 11 borç bitince, 12 borç gecikince.
import { freshLine, lineOf, linesOf } from "./talk.js";

const { max, min, round, floor } = Math;
export const ALI = 6,
  NERMIN = 9;
/** Oyunda üç gün: borcun süresi. Sonra her gün için bir dostluk puanı gider. */
const DAY = 86400,
  TERM = 3 * DAY;
/**
 * Sıra dükkânın sırasıdır (KEEPERS); 9 Nermin Butik. per: dostluk başına deftere yazılan para
 * ask: iki soru, her cevabın yazısı ve dostluğa etkisi. Etki sıfır ya da eksiyse kötü cevaptır.
 */
export const FOLK = {
  0: {
    who: "Murat",
    ask: [
      [["Duruyorum abi.", 2], ["Acelem yoksa dururum.", 1], ["Işık mı varmış orada?", -1]],
      [["Özür diler, gülümserim.", 2], ["Paketi bırakır giderim.", 0], ["Ben daha yüksek bağırırım.", -1]],
    ],
  },
  1: {
    who: "Sevim",
    per: 25,
    ask: [
      [["Yiyorum Sevim abla.", 2], ["Tostun içinde domates var ya.", 1], ["Sebze mi? Yok artık.", -1]],
      [["Ver, ben taşırım.", 2], ["Acelem var, sonra.", -1]],
    ],
  },
  3: {
    who: "Barış",
    per: 150,
    ask: [
      [["İkisini de.", 2], ["Hız!", 1], ["Sana ne?", -1]],
      [["Veririm, kıymetini bil.", 2], ["Depoyu doldurursan.", 1], ["Motorum namusumdur.", -1]],
    ],
  },
  4: {
    who: "Hasan",
    per: 10,
    ask: [
      [["Bol susamlı!", 2], ["Fark etmez.", 1], ["Simit sevmem.", -1]],
      [["Taşırım usta.", 2, "simit"], ["Belim ağrıyor.", -1]],
    ],
  },
  5: {
    who: "Cem",
    per: 8,
    ask: [
      [["Bilirim, gel yenişelim.", 2], ["Öğretirsen öğrenirim.", 1], ["Bilmem, sevmem.", -1]],
      [["Kimseden. Barışsınlar.", 2], ["Çınarlılardan.", 0], ["Sanayililerden.", 0]],
    ],
  },
  6: {
    who: "Ali",
    ask: [
      [["Kapısı herkese açık olur.", 2], ["Selam verir, karışmaz.", 1], ["Komşuya bulaşmam.", -1]],
      [["Yok, motoru uzakta kapatıyorum.", 2], ["Oluyor. Hatta ben yapıyorum.", -1]],
    ],
  },
  8: {
    who: "Orhan",
    per: 60,
    ask: [
      [["Başka çare kalmayınca.", 2], ["Önce konuşurum.", 1], ["Canım isteyince.", -1]],
      [["Çok ıskaladım.", 2], ["Hiç!", -1]],
    ],
  },
  9: {
    who: "Nermin",
    per: 50,
    ask: [
      [["Çok yakışmış.", 2], ["Rengi güzel.", 1], ["Bence olmamış.", -1]],
      [["Fark ettim, çok güzel olmuş.", 2], ["Hangi vitrin?", -1]],
    ],
  },
};
const voiceOf = (k) => (k === NERMIN ? "n0" : "s" + k),
  says = (k, ...list) => freshLine(linesOf("sohbet" + k, list), voiceOf(k));

/** Dostluk: 0–10, tanışınca 1 */
export const trust = (n, k) => n.dost?.[k] ?? 1;
export function like(n, k, d) {
  if (!FOLK[k]) return;
  (n.dost ??= {})[k] = max(0, min(10, trust(n, k) + d));
}
export const owed = (n, k) => n.borc?.[k]?.[0] || 0;
export const late = (n, k) => owed(n, k) > 0 && n.borc[k][1] <= 0;
/** Bütün borçlar: [dükkânın sırası, tutar, kalan süre (adım)] */
export const debts = (n) => Object.keys(n.borc || {}).filter((k) => owed(n, k)).map((k) => [+k, ...n.borc[k]]);
/** Bugün deftere daha ne kadar yazılabilir? Defter bir kez sorulup açılır. */
export const bookLeft = (n, k) => (FOLK[k]?.per && (n.defter || 0) & (1 << k) && !late(n, k) ? max(0, FOLK[k].per * trust(n, k) - owed(n, k)) : 0);
/** Dosta indirim: dostluk 6 olunca yüzde on */
export const fair = (n, k, price) => (trust(n, k) >= 6 ? round(price * 0.9) : price);
/** Parası ya da defterde yeri yetiyor mu? */
export const affords = (n, k, price) => n.cash + bookLeft(n, k) >= price;
/** Öder; eksik kalanı deftere yazdırır. Yetmezse null, yeterse mesajın sonuna eklenecek yazı. */
export function payAt(n, k, price) {
  if (!affords(n, k, price)) return null;
  const debt = max(0, price - n.cash);
  n.cash -= price - debt;
  if (!debt) return "";
  owe(n, k, debt);
  return " · " + debt + " ₺ deftere yazıldı";
}
export function owe(n, k, sum, term = TERM) {
  const old = (n.borc ??= {})[k];
  n.borc[k] = [(old?.[0] || 0) + sum, old?.[0] ? old[1] : term];
}
/** Borcu, eldeki para kadar kapatır: ödenen tutar. Zamanında biten borç dostluğu artırır. */
export function settle(n, k, most = n.cash) {
  const sum = min(owed(n, k), max(0, floor(most)));
  if (!sum) return 0;
  const wasLate = late(n, k);
  n.cash -= sum;
  n.borc[k][0] -= sum;
  if (!owed(n, k)) {
    delete n.borc[k];
    wasLate || like(n, k, 1);
  }
  return sum;
}
/** Her adımda: süresi dolan borcun sahibi haber yollar; note(dükkân, söz, oyuncu) */
export function tickDebts(n, note) {
  if (!n.borc) return;
  for (const k in n.borc) {
    const b = n.borc[k];
    if (!b[0] || b[1] < -30 * DAY) continue;
    b[1]--;
    if (b[1] > 0 || b[1] % DAY) continue;
    like(n, +k, -1);
    note(+k, lineOf("sohbet" + k, 12), n);
  }
}
/** Teslimattan sonra: Murat avansını keser, paketi alan esnaf da seni daha iyi tanır. Kesilen tutar. */
export function afterDelivery(n, shop, pay) {
  like(n, shop, 1);
  if (n.xp % 3 === 0) like(n, 0, 1);
  return settle(n, 0, round(pay / 3));
}

/** Bugün sorusunu sordu mu? Gün numarası değişince yeniden sorar. */
const asked = (n, k, day) => n.soru?.[k]?.[0] === day;
/**
 * Dükkânda sohbet. Her adım { line, note, ask: [düğme yazıları] } verir; pick(i) seçilenin ardından gelen adımı, sohbet bitince null döner.
 * w: { day(), buy(iş) → mesaj, house(n) → Ali'nin düğmesi [yazı, fn(menu, step)] ya da null, done() her değişiklikten sonra }
 */
export function keeperTalk(n, k, w) {
  const f = FOLK[k];
  let acts = [],
    told = 0;
  const step = (line, note, list) => ((acts = list), { line, note, ask: list.map((a) => a[0]), meter: trust(n, k) }),
    bye = ["Görüşürüz", () => null];
  const menu = (line, note = "") => {
    const list = [],
      debt = owed(n, k);
    if (k === 4) list.push(["Bir simit alayım · " + fair(n, 4, 8) + " ₺", () => menu(-1, w.buy("simitAl"))]);
    if (k === 5) list.push(["Bir çay ver · " + fair(n, 5, 5) + " ₺", () => menu(-1, w.buy("cayIc"))]);
    const house = k === ALI && w.house(n);
    if (house) list.push([house[0], () => house[1](menu, step)]);
    list.push(asked(n, k, w.day()) ? ["İşler nasıl?", chat] : ["Sohbet edelim", question]);
    if (debt) list.push([(k === 0 ? "Avansı öde · " : k === ALI ? "Taksit öde · " : "Borcumu öde · ") + min(debt, n.cash) + " ₺", pay]);
    else if (k === 0) list.push(["Avans verir misin?", advance]);
    else if (f.per && !(n.defter & (1 << k))) list.push(["Veresiye olur mu?", book]);
    list.push(bye);
    return step(line, note, list);
  };
  const chat = () => menu(says(k, 1 + (told++ % 2)));
  const question = () => {
    const i = (n.soru?.[k]?.[1] ?? 1) ^ 1; // iki soru dönüşümlü gelir
    (n.soru ??= {})[k] = [w.day(), i];
    return step(
      lineOf("sohbet" + k, i ? 6 : 3),
      "",
      f.ask[i].map(([text, d, gift]) => [
        text,
        () => {
          like(n, k, d);
          if (gift === "simit") n.food = min(100, n.food + 25);
          w.done();
          return menu(lineOf("sohbet" + k, (i ? 7 : 4) + (d > 0 ? 0 : 1)), d ? (d > 0 ? "Dostluk +" : "Dostluk −") + Math.abs(d) : "");
        },
      ]),
    );
  };
  const pay = () => {
    if (n.cash < 1) return menu(-1, "Cebinde para yok");
    const sum = settle(n, k);
    w.done();
    return owed(n, k) ? menu(-1, sum + " ₺ ödendi · kalan " + owed(n, k) + " ₺") : menu(lineOf("sohbet" + k, 11), sum + " ₺ ödendi, borcun bitti");
  };
  const advance = () => {
    if (trust(n, 0) < 3) return menu(lineOf("sohbet0", 10), "Avans için dostluk 3 olmalı");
    const sum = trust(n, 0) >= 6 ? 300 : 150;
    n.cash += sum;
    owe(n, 0, sum);
    w.done();
    return menu(lineOf("sohbet0", 9), "+" + sum + " ₺ avans");
  };
  const book = () => {
    if (trust(n, k) < 3) return menu(lineOf("sohbet" + k, 10), "Veresiye için dostluk 3 olmalı");
    n.defter = (n.defter || 0) | (1 << k);
    w.done();
    return menu(lineOf("sohbet" + k, 9), "Defter açıldı · " + bookLeft(n, k) + " ₺’ye kadar");
  };
  return {
    open: () => menu(late(n, k) ? lineOf("sohbet" + k, 12) : trust(n, k) >= 3 ? lineOf("sohbet" + k, 0) : w.hello(k), late(n, k) ? "Borcun gecikti" : ""),
    pick: (i) => acts[i]?.[1]() ?? null,
  };
}

/** Kaydı onarır: bozuk sayılar atılır. */
export function cleanEsnaf(n) {
  const map = (v, fix) => {
    if (!v || typeof v !== "object" || Array.isArray(v)) return undefined;
    const o = {};
    for (const k in FOLK) {
      const q = fix(v[k]);
      if (q !== undefined) o[k] = q;
    }
    return o;
  };
  const num = Number.isFinite;
  n.dost = map(n.dost, (v) => (num(v) ? max(0, min(10, round(v))) : undefined));
  n.borc = map(n.borc, (v) => (Array.isArray(v) && num(v[0]) && v[0] > 0 && num(v[1]) ? [min(20000, round(v[0])), round(v[1])] : undefined));
  n.soru = map(n.soru, (v) => (Array.isArray(v) && num(v[0]) ? [v[0], v[1] ? 1 : 0] : undefined));
  n.defter = Number.isInteger(n.defter) && n.defter > 0 ? n.defter & 1023 : undefined;
  for (const k of ["dost", "borc", "soru", "defter"]) n[k] === undefined && delete n[k];
}
