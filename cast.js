// Kim kimdir: sokaktaki herkesin tipi ve sesi burada belirlenir.
// Aynı kişi her zaman aynı görünür ve aynı sesle konuşur; arkadaşının ekranında da.

/** Kadın yayalar: yaya sırası -> görünüş (hero.js'teki on tipten biri). */
export const LADY_WALKERS = { 1: 0, 3: 4, 6: 3, 8: 2, 10: 6, 12: 7, 14: 1, 15: 5, 17: 8, 19: 1, 22: 4, 25: 9, 28: 0, 30: 3, 33: 5, 35: 6 };
/** Erkeklerin altı yüz tipi vardır; yaya ve tayfa üyesi sırasına göre birini alır. */
export const walkerStyle = (i) => i + 1;
const TOPS = [1513506, 15324845, 10893089, 2315394, 5399360, 4272718, 12614952, 2394488, 7611188, 0x355c7d];
export const walkerTop = (i) => TOPS[(i * 7) % 10];
export const crewStyle = (i) => ((i % 5) + 3 * Math.floor(i / 5)) % 6;

// Özel araçların yolcu düzeni: tek kadın, tek erkek, aile, çift, anne ve çocuk ...
const CAR_KINDS = ["k", "e", "k", "aile", "e", "cift", "k", "anne", "e", "k", "baba"];
export const carKind = (i) => CAR_KINDS[i % CAR_KINDS.length];
export const ladyDrives = (i) => ["k", "anne"].includes(carKind(i)) || (carKind(i) === "cift" && i % 2 === 1);

// Oyuncunun seçebildiği kişilerden ikisinin kendi sesi vardır.
const HEROES = { 14: "bn", 15: "kb" };
export const heroVoice = (style) => HEROES[style] || "e" + (style % 6);

/** Araçlardan (VEHICLES) hangileri araba? 12 taksidir. */
export const isCar = (b) => b === 2 || b === 8 || b === 12 || b === 16;
/** Oyuncunun kendisinin olabilen araç (taksi durağındır) */
export const ownable = (b) => Number.isInteger(b) && b >= 0 && b <= 16 && b !== 12;

// Darbede çıkan "ah"ın kalınlığı (Hz); sesi belirgin kalın ya da ince olanlar ayrı yazılır.
const GROAN = { e1: 92, e2: 160, e4: 170, e5: 100, h1: 86, h2: 175, h5: 94, p0: 105, k7: 175, kb: 238, bn: 158 };
export const groanOf = (voice) => GROAN[voice] || (voice[0] === "k" ? 225 : 128);

/**
 * Konuşanın sesi: [ses kimliği, hız]. Kimlikler voicelist.js'teki kayıtlardır:
 * e0–e5 erkek yaya, k0–k9 kadın yaya, h0–h5 tayfa, p0–p1 polis, t0 taksici, d0 dolmuşçu,
 * kb Kübra, bn Kıvırcık, s0–s8 esnaf, n0 butikteki Nermin. Aynı tipten iki kişi hızdaki küçük farkla ayrılır.
 * @param kind w yaya, c tayfa, p polis, k Kübra, car sürücü
 */
export function voiceOf(kind, i = 0, type = "") {
  const own = 1 + (((i * 7) % 5) - 2) * 0.022;
  if (kind === "w") return [LADY_WALKERS[i] === undefined ? "e" + (walkerStyle(i) % 6) : "k" + LADY_WALKERS[i], own];
  if (kind === "c") return ["h" + crewStyle(i), own];
  if (kind === "p") return ["p" + (i % 2), own];
  if (kind === "k") return ["kb", 1];
  if (type === "taksi") return ["t0", own];
  if (type === "dolmus") return ["d0", own];
  return [ladyDrives(i) ? "k" + ((i * 3) % 10) : "e" + ((i * 5 + 1) % 6), own];
}
