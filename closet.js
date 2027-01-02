// Nermin Butik: satılan giyim eşyaları, oyuncunun dolabı ve üstündekiler. Yalnızca kurallar; çizimi closetview.js'tedir.
import { NERMIN, fair, payAt } from "./esnaf.js";

/** Yerler: 0 baş, 1 göz, 2 boyun, 3 sırt; 4 kapüşonun rengi (o, kıyafetin kendi rengidir) */
export const SLOT_NAMES = ["Şapka", "Gözlük", "Boyun", "Sırt", "Renk"];
/**
 * Eşyalar: [ad, yer, fiyat, tür, renk, ikinci renk]. Sıra kayda ve ağa girer: yenisi yalnızca sona eklenir.
 * Renklerde tür, COATS listesindeki sıradır.
 */
export const WEAR = [
  ["Siyah şapka", 0, 40, "sapka", 0x1b1d22, 0xf2b632],
  ["Kırmızı şapka", 0, 40, "sapka", 0xb3262c, 0xf4efe2],
  ["Ters şapka", 0, 45, "ters", 0xe9e4d6, 0x2a4f86],
  ["Gri bere", 0, 35, "bere", 0x7b828a, 0x5d646c],
  ["Lacivert bere", 0, 35, "bere", 0x24365c, 0x182744],
  ["Kasket", 0, 60, "kasket", 0x6d5a44, 0x54442f],
  ["Kırmızı bandana", 0, 25, "bandana", 0xb02a2e, 0xf4efe2],
  ["Fötr şapka", 0, 120, "fotr", 0x3a3230, 0x15120f],
  ["Siyah gözlük", 1, 45, "gozluk", 0x101216, 0x14161a],
  ["Altın çerçeve", 1, 90, "damla", 0xd8b24a, 0x2c2a22],
  ["Mavi cam", 1, 70, "gozluk", 0xe8e6df, 0x2a78c8],
  ["Numaralı gözlük", 1, 50, "numara", 0x3a2a1c, 0xdfeaf0],
  ["Altın zincir", 2, 250, "zincir", 0xe0b63f],
  ["Gümüş künye", 2, 120, "kunye", 0xcdd3d8],
  ["Kırmızı atkı", 2, 45, "atki", 0xa82a2c, 0x8a1f22],
  ["Çizgili atkı", 2, 45, "atki", 0xe6b93a, 0x1c2d5e],
  ["Sırt çantası", 3, 110, "canta", 0x2f4a3c, 0xc98f3a],
  ["Çapraz çanta", 3, 90, "capraz", 0x7a4a2a, 0x54301a],
  ["Bağlama kılıfı", 3, 160, "baglama", 0x24262c, 0xb23a34],
  ["Gri kumaş", 4, 80, 6],
  ["Beyaz kumaş", 4, 80, 7],
  ["Turuncu kumaş", 4, 80, 8],
  ["Mor kumaş", 4, 80, 9],
  ["Haki kumaş", 4, 80, 10],
  ["Pembe kumaş", 4, 80, 11],
];
const NAMES = WEAR.map((w) => w[0]);
/** Kapüşonun renkleri: ilk altısı karakter ekranında, sonrakiler dükkânda. Kayıtta sırası durur, yeniler sona eklenir. */
export const COATS = ["#196260", "#d38924", "#bc3837", "#414b83", "#e4dfce", "#1a1b21", "#7c838b", "#f3f1ea", "#d8601f", "#6d428c", "#6b7046", "#cf6f8f"];

export const owns = (n, i) => !!((n.dolap || 0) & (1 << i));
/** Üstündeki eşya; o yerde bir şey yoksa -1 */
export const wornAt = (n, slot) => (n.wear?.[slot] || 0) - 1;
export const priceOfWear = (n, i) => fair(n, NERMIN, WEAR[i][2]);
/** Ağdan gönderilen tek sayı: her yer için beş bit */
export const packWear = (wear) => (wear || []).reduce((s, v, i) => s | ((v || 0) << (5 * i)), 0);
export function readWear(v) {
  if (!Number.isInteger(v) || v <= 0 || v >= 1 << 20) return undefined;
  const list = [0, 1, 2, 3].map((i) => {
    const k = (v >> (5 * i)) & 31;
    return WEAR[k - 1]?.[1] === i ? k : 0;
  });
  return list.some(Boolean) ? list : undefined;
}
/** Üstüne geçirir; aynı şey takılıysa çıkarır. */
export function putOn(n, i) {
  const slot = WEAR[i][1];
  n.wear ??= [0, 0, 0, 0];
  n.wear[slot] = n.wear[slot] === i + 1 ? 0 : i + 1;
  return n.wear[slot] > 0;
}
/** giy12: 12. eşyayı alır ya da takar, çıkarır. Dükkânda (shop) yeni eşya da alınır, başka yerde yalnızca dolaptakiler. */
export function closetMove(n, t, shop) {
  const m = /^giy(\d+)$/.exec(t),
    w = m && WEAR[m[1]];
  if (!w) return null;
  const i = +m[1];
  let note = "";
  if (!owns(n, i)) {
    if (!shop) return "Önce Nermin Butik’ten al";
    note = payAt(n, NERMIN, priceOfWear(n, i));
    if (note === null) return "Bakiye yetersiz";
    n.dolap = (n.dolap || 0) | (1 << i);
    if (w[1] < 4 && wornAt(n, w[1]) !== i) putOn(n, i);
    return w[0] + " alındı" + note;
  }
  if (w[1] === 4) return "";
  return w[0] + (putOn(n, i) ? " takıldı" : " çıkarıldı");
}
/** Alışveriş mesajı mı? Nermin arkasından bir şey söyler. */
export const boughtWear = (text) => NAMES.some((q) => text.startsWith(q + " alındı"));
export function cleanCloset(n) {
  if (!(Number.isInteger(n.dolap) && n.dolap > 0)) delete n.dolap;
  else n.dolap &= (1 << WEAR.length) - 1;
  const worn = Array.isArray(n.wear) && readWear(packWear(n.wear.map((v) => (Number.isInteger(v) && v > 0 && v < 32 ? v : 0)).slice(0, 4)));
  if (worn) n.wear = worn.map((k) => (k && owns(n, k - 1) ? k : 0));
  else delete n.wear;
}
