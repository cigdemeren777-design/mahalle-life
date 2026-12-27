// Modifiye: parçalar, fiyatları ve araca etkisi. Kurallar buradadır; boyayı, jantı, neonu game.js çizer.
// Her aracın kaydı n.fleet[b]: { color, kit, mo, tu, fr, la, eg, ni, ja, ne }. kit eski kayıtlardaki performans kitidir, 1. kademe motor sayılır.

export const PAINTS = ["#b32028", "#ffdeb0", "#188492", "#f0ac27", "#343542", "#f3f3ee", "#1d4fc4", "#1f8f4a", "#7a2fa8", "#ff6a1a", "#9aa3ad", "#e85a9b"];
export const PAINT_NAMES = ["Kırmızı", "Krem", "Turkuaz", "Sarı", "Siyah", "Beyaz", "Mavi", "Yeşil", "Mor", "Turuncu", "Gümüş", "Pembe"];
export const RIMS = [null, "#d8a531", "#d8242a", "#17181c", "#f3f3ee", "#1f6fe0", "#7adf2a"];
export const RIM_NAMES = ["Fabrika", "Altın", "Kırmızı", "Siyah", "Beyaz", "Mavi", "Yeşil"];
export const NEONS = [null, "#2f8bff", "#ff2f5a", "#38ff7a", "#b04bff", "#ffb020", "#20f0ff"];
export const NEON_NAMES = ["Yok", "Mavi", "Kırmızı", "Yeşil", "Mor", "Sarı", "Buz"];
export const COSTS = { boya: 50, jant: 90, neon: 120 };
/** Sırayla takılan parçalar: [ad, ne yaptığı, kademelerin [ad, fiyat] listesi] */
export const PARTS = {
  mo: ["Motor", "çekiş ve son hız", [["1. kademe", 200], ["2. kademe", 350], ["3. kademe", 600]]],
  tu: ["Turbo", "daha sert hızlanma", [["Turbo", 400]]],
  ni: ["Nitro", "düğmeye basınca 3 saniye tam güç", [["Nitro tüpü", 350]]],
  fr: ["Fren", "daha kısa durma", [["Spor balata", 120], ["Yarış freni", 220]]],
  la: ["Lastik", "virajda tutunma", [["Yumuşak lastik", 150], ["Yarış lastiği", 280]]],
  eg: ["Egzoz", "gür ses, koyu boru", [["Spor egzoz", 130], ["Yarış egzozu", 240]]],
};
const level = (o, k) => Math.max(+o?.[k] || 0, k === "mo" && o?.kit ? 1 : 0);
/** Takılı kademe: 0 yok */
export const partOf = level;
/** Nitro: bu kadar adım yanar, bu kadar adımda dolar */
export const NITRO = { burn: 180, fill: 60 * 18 };
const GEARED = 140 / 3.6;
/** o aracın kaydı, car VEHICLES'taki satırı. top son hız, pull çekiş, stop fren, hold tutunma çarpanı. */
export function tuneOf(o, car, nitro = false) {
  const mo = level(o, "mo"),
    tu = level(o, "tu"),
    race = car.max > 50, // yarış motorları zaten sınırda
    top = race ? [1, 1.01, 1.02, 1.03][mo] : car.max === GEARED ? [1, 1, 1.05, 1.1][mo] : [1, 1.15, 1.2, 1.25][mo],
    pull = race ? [1, 1.12, 1.2, 1.3][mo] : [1, 1.3, 1.42, 1.55][mo];
  return {
    top: top * (tu ? 1.02 : 1) * (nitro ? 1.1 : 1),
    pull: pull * (tu ? 1.14 : 1) * (nitro ? 1.7 : 1),
    stop: [1, 1.15, 1.3][level(o, "fr")],
    hold: [1, 1.06, 1.12][level(o, "la")],
  };
}
/** Arkadaşların da gördüğü parçalar tek sayıda: jant, neon, egzoz */
export const lookOf = (o) => (o ? (+o.ja || 0) + 8 * (+o.ne || 0) + 64 * level(o, "eg") : 0);
export const readLook = (v) => (Number.isInteger(v) && v > 0 && v < 192 && v % 8 < RIMS.length && (v >> 3) % 8 < NEONS.length ? v : 0);
export const rimOf = (v) => RIMS[v % 8] || null;
export const neonOf = (v) => NEONS[(v >> 3) % 8] || null;
export const pipeOf = (v) => v >> 6;

const PART = /^tak(mo|tu|ni|fr|la|eg)$/,
  PAINT = /^(color|jant|neon)(\d+)$/;
export const isTune = (t) => t === "kit" || PART.test(t) || PAINT.test(t);
/** Ustanın yaptığı iş. o aracın kaydı, pay(₺) parası yetiyorsa alır. Dönen: söz. */
export function tuneAct(o, t, pay) {
  if (!o) return "Önce kendi aracını al";
  const poor = "Bakiye yetersiz",
    m = PAINT.exec(t);
  if (m) {
    const i = +m[2],
      list = { color: PAINTS, jant: RIMS, neon: NEONS }[m[1]];
    if (i >= list.length) return null;
    if (m[1] === "color") {
      if (o.color === PAINTS[i]) return "Aracın zaten bu renkte";
      return pay(COSTS.boya) ? ((o.color = PAINTS[i]), "Boya yenilendi · " + PAINT_NAMES[i].toLocaleLowerCase("tr")) : poor;
    }
    const k = m[1] === "jant" ? "ja" : "ne",
      name = m[1] === "jant" ? RIM_NAMES[i] : NEON_NAMES[i];
    if ((+o[k] || 0) === i) return m[1] === "jant" ? "Jantların zaten böyle" : i ? "Neonun zaten bu renk" : "Neon takılı değil";
    if (i && !pay(COSTS[m[1]])) return poor; // sökmek bedava
    i ? (o[k] = i) : delete o[k];
    return m[1] === "jant" ? "Jantlar · " + name : i ? "Neon takıldı · " + name : "Neon söküldü";
  }
  const k = t === "kit" ? "mo" : PART.exec(t)?.[1];
  if (!k) return null;
  const at = level(o, k),
    [name, , steps] = PARTS[k];
  if (t === "kit" && at) return "Motor kiti zaten takılı";
  if (at >= steps.length) return name + " zaten en üst kademede";
  if (!pay(steps[at][1])) return poor;
  if (k === "mo" && !at) return ((o.kit = true), "Motor 1. kademe takıldı");
  o[k] = at + 1;
  return (steps.length > 1 && k === "mo" ? "Motor " : "") + steps[at][0] + " takıldı";
}
/** Nitro: düğme; yanıyorsa, doluyorsa ya da takılı değilse null. Sayaç n.nos: eksi dolarken, artı yanarken. */
export function nitroGo(n, o) {
  if (!level(o, "ni") || n.nos || !n.ride) return null;
  n.nos = NITRO.burn;
  return "";
}
export function stepNitro(n) {
  if (!n.nos) return;
  if (!n.ride && n.nos > 0) n.nos = -NITRO.fill;
  n.nos > 0 ? --n.nos || (n.nos = -NITRO.fill) : ++n.nos || delete n.nos;
}

/** Ustalar: Usta Garaj'ın öbür şubeleri. of: PLACES'taki hangi dükkânın işini görür (2 modifiye, 3 araç satışı), a: önünün baktığı yön */
export const BRANCHES = [
  { name: "Benzinlik Modifiye", x: 122.4, z: 42, a: -Math.PI / 2, of: 2 },
  { name: "Sanayi Modifiye", x: 142.5, z: 730.2, a: Math.PI, of: 2 },
  { name: "Karşı Motor Galerisi", x: 131.5, z: 744, a: Math.PI, of: 3 },
  { name: "Köy Tamircisi", x: -89, z: 1158, a: Math.PI / 2, of: 2 },
  { name: "Pist Modifiye", x: -137, z: 1331, a: Math.PI, of: 2 },
  { name: "Otoban Modifiye", x: 5, z: 2728, a: -Math.PI / 2, of: 2 },
  { name: "Yenişehir Modifiye", x: 92, z: 4085, a: Math.PI, of: 2 },
  { name: "Süper Motor Galerisi", x: 81, z: 4229.5, a: 0, of: 3 },
];
/** Çardağın ölçüsü: yarı en, yarı boy. Arka duvarı ve iki ön direği vardır, araçla içine girilir. */
export const SHED = { w: 3.1, d: 2.3, h: 3.1 };
const turn = ({ x, z, a }, u, v) => [x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a)]; // v arkaya doğru artar
/** Arka duvarlar: [x0, z0, x1, z1, yükseklik] */
export const SHED_SOLIDS = BRANCHES.map((q) => {
  const [a, b] = turn(q, -SHED.w, SHED.d - 0.12),
    [c, d] = turn(q, SHED.w, SHED.d + 0.12);
  return [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d), SHED.h];
});
export const SHED_POSTS = BRANCHES.flatMap((q) => [-1, 1].map((s) => [...turn(q, s * (SHED.w - 0.1), 0.1 - SHED.d), 0.12]));
/** Yakındaki şubenin gördüğü iş: 2, 3 ya da -1 */
export const branchNear = (n, r = 6) => BRANCHES.find((q) => Math.hypot(n.x - q.x, n.z - q.z) < r)?.of ?? -1;
