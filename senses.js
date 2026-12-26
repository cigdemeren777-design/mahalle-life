// Sokaktakilerin duyuları: ışın, görüş konisi, işitme, hafıza, siper ve haberleşme.
// Burada görüntü yok, karar da yok; yalnızca "kim neyi görür, duyar, bilir, nereye saklanabilir" sorularının yanıtı var.
// Kararları tactics.js ile street.js verir. Zaman birimi oyun adımıdır (saniyede 60). Açı 0 iken kuzeye (−z) bakılır, doğuya doğru artar.

import { BRIDGE, WOODS, deckAt, elevation } from "./map.js";

const { sin, cos, abs, PI, hypot, min, max, atan2, floor, ceil, sqrt, random } = Math;
export const clamp = (v, a, b) => min(b, max(a, v));
export const wrap = (a) => atan2(sin(a), cos(a));
export const toward = (a, b) => atan2(b.x - a.x, a.z - b.z);
export const dist = (a, b) => hypot(a.x - b.x, a.z - b.z);

// ---------------------------------------------------------------- IŞIN ---
// Duvarlar kutu, ağaç ve eşyalar daire, arabalar dönmüş kutudur; hepsinin boyu vardır.
// Bu yüzden bir arabanın üstünden ayaktaki adamın başı görünür, arkasında çömelen görünmez.
// Yükseklikler hep basılan yere göre söylenir. Köprüde ve tepelerde yerin kendi yüksekliği burada eklenir; yokuşun sırtı da engeldir.

const CELL = 16, // engeller 16 metrelik karelere bölünür; ışın yalnızca geçtiği karelere bakar
  TALL = 1.75; // bundan alçak engelin arkasında çömelmek gerekir
let grid = new Map(),
  still = [], // yerinden oynamayan engeller
  carsNow = () => [],
  carsWere = null,
  movers = [], // ekip arabaları gibi yer değiştirenler
  struck = null,
  bullet = false, // atılan ışın mermi mi? İnce direğe yalnızca o takılır
  crawl = false; // ışın yerin yokuşunu izler (yürünebilir mi, arada kaç duvar var?)
const SOIL = { kind: "yer" };
const cellOf = (v) => floor(v / CELL) + 64;

/** top: engelin tepesi (deniz seviyesinden); köprünün korkuluğunda yolla birlikte yükselir. */
const wallBox = ([x0, z0, x1, z1, h = 10]) => ({ kind: "duvar", x0, z0, x1, z1, h, top: h + elevation((x0 + x1) / 2, (z0 + z1) / 2), rail: z0 > BRIDGE.z0 && z1 < BRIDGE.z1 && x0 > 100 && z1 - z0 > 99 });
const post = ([x, z, r, h = 3]) => ({ kind: h < TALL ? "eşya" : "ağaç", x, z, r, h, top: h + elevation(x, z), thin: r < 0.15, x0: x - r, z0: z - r, x1: x + r, z1: z + r });
/** Araba: yeri, açısı, [yarı en, yarı boy], tavan yüksekliği. */
export function carBox(x, z, a, [w, l] = [0.86, 2.08], h = 1.42) {
  const c = cos(a),
    s = sin(a),
    u = w * abs(c) + l * abs(s),
    v = w * abs(s) + l * abs(c);
  return { kind: "araba", x, z, c, s, w, l, h, top: h + elevation(x, z), x0: x - u, z0: z - v, x1: x + u, z1: z + v };
}
function build(list) {
  grid = new Map();
  for (const o of list)
    for (let i = cellOf(o.x0); i <= cellOf(o.x1); i++)
      for (let j = cellOf(o.z0); j <= cellOf(o.z1); j++) {
        const k = i * 256 + j;
        (grid.get(k) || grid.set(k, []).get(k)).push(o);
      }
}
/**
 * Dünyanın engelleri.
 * @param walls [x0, z0, x1, z1, boy] kutuları
 * @param posts [x, z, yarıçap, boy] daireleri; ince direk (yarıçapı 15 santimden az) kimseyi gizlemez, yalnızca mermiyi durdurur
 * @param cars duran arabaların listesini veren işlev: [x, z, açı]; liste değişince yenilenir
 */
export function setSolids(walls, posts, cars = () => []) {
  still = [...walls.map(wallBox), ...posts.map(post)];
  carsNow = cars;
  carsWere = null;
  refresh([]);
}
/** Her adımda bir kez: yeri değişen arabalar. */
export function refresh(moving) {
  const list = carsNow();
  if (list !== carsWere) (build([...still, ...list.map(([x, z, a]) => carBox(x, z, a))]), (carsWere = list));
  movers = moving;
}

/** Işın engele yolun neresinde girer? Değmiyorsa 2. İçinde durulan eşya sayılmaz (bankta oturan, ağaca yaslanan). */
function enter(o, ax, az, ay, dx, dz, dy) {
  let t0 = -1e9,
    t1 = 1e9,
    p,
    q;
  if (o.kind === "duvar") {
    if (dx) ((p = (o.x0 - ax) / dx), (q = (o.x1 - ax) / dx), (t0 = min(p, q)), (t1 = max(p, q)));
    else if (ax <= o.x0 || ax >= o.x1) return 2;
    if (dz) ((p = (o.z0 - az) / dz), (q = (o.z1 - az) / dz), (t0 = max(t0, min(p, q))), (t1 = min(t1, max(p, q))));
    else if (az <= o.z0 || az >= o.z1) return 2;
  } else {
    const ex = ax - o.x,
      ez = az - o.z;
    if (o.kind === "araba") {
      const u = ex * o.c + ez * o.s,
        v = ez * o.c - ex * o.s,
        du = dx * o.c + dz * o.s,
        dv = dz * o.c - dx * o.s;
      if (abs(du) > 1e-9) ((p = (-o.w - u) / du), (q = (o.w - u) / du), (t0 = min(p, q)), (t1 = max(p, q)));
      else if (abs(u) >= o.w) return 2;
      if (abs(dv) > 1e-9) ((p = (-o.l - v) / dv), (q = (o.l - v) / dv), (t0 = max(t0, min(p, q))), (t1 = min(t1, max(p, q))));
      else if (abs(v) >= o.l) return 2;
    } else {
      const A = dx * dx + dz * dz,
        B = ex * dx + ez * dz,
        D = B * B - A * (ex * ex + ez * ez - o.r * o.r);
      if (D <= 0) return 2;
      ((t0 = (-B - sqrt(D)) / A), (t1 = (-B + sqrt(D)) / A));
    }
    if (t1 >= 1) return 2;
  }
  if (t0 >= t1 || t0 <= 0 || t0 >= 1) return 2;
  const h0 = ay + dy * t0,
    h1 = ay + dy * min(1, t1),
    top = crawl ? o.h : o.rail ? o.h + deckAt(az + dz * t0) : o.top;
  if (h0 < top) return t0;
  return h1 < top ? t0 + ((h0 - top) / (h0 - h1)) * (min(1, t1) - t0) : 2; // üstünden girip içine iniyor
}
/** Işın köprünün sırtına ya da bir tepeye nerede girer? Girmiyorsa 2. */
function soil(ax, az, ay, dx, dz, dy, L) {
  const n = ceil(L / 1.5);
  let was = 1;
  for (let i = 1; i < n; i++) {
    const t = i / n,
      gap = ay + dy * t - elevation(ax + dx * t, az + dz * t);
    if (gap < 0) return (i - 1 + max(0, was) / (max(0, was) - gap)) / n;
    was = gap;
  }
  return 2;
}
const raised = (z) => z > BRIDGE.z0 && (z < BRIDGE.z1 || z > WOODS);
/**
 * (ax, az) noktasının ay yüksekliğinden (bx, bz) noktasının by yüksekliğine ışın atar.
 * Dönen: 0–1 arası, yolun neresinde çarptığı; 1 ise arası açık. Neye çarptığını lastHit söyler.
 */
export function cast(ax, az, ay, bx, bz, by) {
  const dx = bx - ax,
    dz = bz - az,
    L = hypot(dx, dz),
    high = !crawl && (raised(az) || raised(bz));
  let best = 1;
  struck = null;
  if (L < 1e-4) return 1;
  if (high) ((ay += elevation(ax, az)), (by += elevation(bx, bz)));
  const dy = by - ay;
  if (high) {
    const t = soil(ax, az, ay, dx, dz, dy, L);
    if (t < 1) ((best = t), (struck = SOIL));
  }
  const i1 = cellOf(max(ax, bx)),
    j1 = cellOf(max(az, bz));
  for (let i = cellOf(min(ax, bx)); i <= i1; i++)
    for (let j = cellOf(min(az, bz)); j <= j1; j++) {
      const list = grid.get(i * 256 + j);
      // ışının uzağından geçtiği kareye bakılmaz
      if (!list || abs(((i - 63.5) * CELL - ax) * dz - ((j - 63.5) * CELL - az) * dx) > L * CELL * 0.71) continue;
      for (const o of list) {
        if (o.thin && !bullet) continue;
        const t = enter(o, ax, az, ay, dx, dz, dy);
        if (t < best) ((best = t), (struck = o));
      }
    }
  for (const o of movers) {
    const t = enter(o, ax, az, ay, dx, dz, dy);
    if (t < best) ((best = t), (struck = o));
  }
  return best;
}
/** Merminin yolu: aynı ışın, ince direkler de keser. */
export function castShot(ax, az, ay, bx, bz, by) {
  bullet = true;
  const t = cast(ax, az, ay, bx, bz, by);
  bullet = false;
  return t;
}
/** Son ışının çarptığı engel: { kind: "duvar" | "araba" | "eşya" | "ağaç" | "yer", ... } ya da null */
export const lastHit = () => struck;
/** İki nokta arası verilen yükseklikte açık mı? */
export const open = (a, b, ha = 1.45, hb = 1.2) => cast(a.x, a.z, ha, b.x, b.z, hb) >= 1;
/** Bir yöne bakınca göz kaç metre ileriyi görür? (görüş konisinin çizimi de bunu kullanır) */
export const reach = (x, z, y, ang, far) => far * cast(x, z, y, x + far * sin(ang), z - far * cos(ang), y);
/** Araya kaç duvar giriyor? */
function wallsBetween(a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    seen = new Set();
  crawl = true;
  for (let i = cellOf(min(a.x, b.x)); i <= cellOf(max(a.x, b.x)); i++)
    for (let j = cellOf(min(a.z, b.z)); j <= cellOf(max(a.z, b.z)); j++)
      for (const o of grid.get(i * 256 + j) || []) if (o.kind === "duvar" && o.h > 2.2 && !seen.has(o) && enter(o, a.x, a.z, 1.5, dx, dz, 0) < 1) seen.add(o);
  crawl = false;
  return seen.size;
}

// ------------------------------------------------------- GÖRÜŞ KONİSİ ---

/** fov: toplam görüş açısı (derece), far: gündüz kaç metre görür, wake: açıktaki birini kaç adımda fark eder. */
export const EYES = {
  w: { fov: 120, far: 22, wake: 30 }, // yaya
  c: { fov: 130, far: 26, wake: 22 }, // tayfa
  p: { fov: 140, far: 40, wake: 12 }, // polis
};
const BODY = [[0, 1.66], [0.24, 1.15], [-0.24, 1.15]], // bakılan yerler: baş, sağ ve sol göğüs [yana kayma, yükseklik]
  RIDER = [[0, 1.35], [0.5, 0.8], [-0.5, 0.8]],
  EYE = 1.62,
  EYE_LOW = 1; // çömelenin gözü

/** Konisinin yarı açısı ve menzili. */
export const fieldOf = (a, light = 1) => ({ half: (EYES[a.k].fov * PI) / 360, far: EYES[a.k].far * light });
/**
 * a, q'yu ne kadar görüyor? 0 hiç görmüyor, 1 dibinde ve apaçık.
 * Sırayla bakılır: menzil, görüş açısı, sonra gözden başa ve iki omza giden üç ışın. Üçü de kapalıysa duvarın arkasındadır.
 * @param a bakan: { k, x, z, a, look: başının gövdeye göre açısı, low: çömelmiş, seat: oturuyor }
 * @param q bakılan: { x, z, v, ride }
 * @param light bakılanın aydınlığı: 1 gündüz
 */
export function sight(a, q, light = 1) {
  const d = dist(a, q),
    { half, far } = fieldOf(a, light * (q.ride ? 1.35 : 1));
  if (d > far) return 0;
  const off = abs(wrap(toward(a, q) - a.a - (a.look || 0)));
  // göz ucu: beş metreye kadar kıpırdayanı koninin biraz dışında da sezer; dibindekini her hâlde
  if (off > half + (d < 5 && abs(q.v || 0) > 1 ? 0.5 : 0) && d > 1.1) return 0;
  const eye = a.low ? EYE_LOW : a.seat ? 1.2 : EYE,
    ux = (q.z - a.z) / (d || 1),
    uz = (a.x - q.x) / (d || 1);
  let clear = 0;
  for (const [s, y] of q.ride ? RIDER : BODY) if (cast(a.x, a.z, eye, q.x + ux * s, q.z + uz * s, y) >= 1) clear++;
  return (clear / 3) * (1 - 0.75 * (d / far)) * (off < half * 0.5 ? 1 : 0.6);
}

// -------------------------------------------------------------- İŞİTME ---

/** Koşu hızları (m/sn): kaçan, dövüşen, polis; ara: çabuk yürüyüş. Oyuncu 9.4 ile koşar. */
export const PACE = { flee: 1.9, fight: 2.2, police: 2.6, ara: 1.8 };

/** Seslerin yayıldığı uzaklık (m). Yavaş yürüyen neredeyse duyulmaz. */
export const LOUD = { adım: 5.5, koşu: 13, sessiz: 1.6, yumruk: 10, düşme: 9, şarjör: 8, motor: 15, çarpma: 30, korna: 32, silah: 62, çığlık: 17, düdük: 40 };
const MUFFLE = [1, 0.6, 0.42]; // araya giren duvar sayısına göre: ses köşeden dolanır ama boğuklaşır
const sounds = [];
let soundId = 0;
/** Bir ses çıktı. mine: oyuncudan geldi (yerini ele verir). */
export function noise(kind, x, z, mine = false, r = LOUD[kind]) {
  sounds.push({ id: ++soundId, kind, x, z, r, mine });
  if (sounds.length > 24) sounds.shift();
}
/** Çizim için: şu sıradan sonra çıkan sesler. */
export const soundsAfter = (id) => sounds.filter((s) => s.id > id);
/** a bu sesi ne kadar duyuyor? 0 duymuyor, 1 dibinde. */
export function hears(a, s) {
  const d = dist(a, s);
  if (d >= s.r) return 0;
  const r = s.r * MUFFLE[min(2, wallsBetween(a, s))];
  return d < r ? 1 - d / r : 0;
}

// -------------------------------------------------------------- HAFIZA ---

const NEVER = -1e9;
/**
 * Bir kişinin oyuncu hakkında bildikleri. Oyuncunun gerçek yeri değil, onu en son nerede sandığıdır.
 * heed: fark etme 0–1; x, z: bildiği yer; dx, dz: gittiği yön; eye: son gördüğü an; at: son bilgi; src: "göz" | "kulak" | "haber";
 * gun: elinde silah gördüğü, shot: ateş duyduğu an
 */
export const newMind = () => ({ heed: 0, x: 0, z: 0, dx: 0, dz: 0, eye: NEVER, at: NEVER, src: "", ear: soundId, gun: NEVER, shot: NEVER });
export function learn(m, p, now, src) {
  ((m.x = p.x), (m.z = p.z), (m.at = now), (m.src = src));
  ((m.dx = p.dx || 0), (m.dz = p.dz || 0));
  if (src === "göz") m.eye = now;
}
/** Koşan, araç süren, silah ya da bıçak çeken uzaktan seçilir; duran ve sakin yürüyen (plain) menzilin ancak bu kadarında. */
const PLAIN = 0.62;
/** Oyuncu bu kişinin gözüne kaç kat uzaktan çarpar? Az önce gören gözünü ayırmaz: menzili kısalmaz. */
export const standsOut = (m, q, now) => (q?.plain && now - (m?.eye ?? NEVER) > 60 ? PLAIN : 1);
/**
 * Bakar ve dinler; hafızayı günceller.
 * @param q oyuncu (içerideyse null: kimse göremez)
 * @param step son bakıştan bu yana geçen adım
 * @returns { v: ne kadar gördüğü, loud: duyduğu en güçlü ses, near: ne kadar duyduğu }
 */
export function perceive(a, m, q, now, step, light = 1) {
  const v = q ? sight(a, q, light * standsOut(m, q, now)) : 0;
  if (v > 0) {
    // Yakında ve açıktaki çabuk, uzaktaki ya da göz ucundaki yavaş fark edilir; zaten tetikte olan üç kat çabuk fark eder.
    m.heed = min(1, m.heed + (step / EYES[a.k].wake) * (0.2 + 1.3 * v) * (now - m.at < 900 ? 3 : 1));
    if (m.heed >= 1) learn(m, q, now, "göz");
  } else m.heed = max(0, m.heed - step / 220);
  let loud = null,
    near = 0;
  for (const s of sounds) {
    if (s.id <= m.ear) continue;
    const h = hears(a, s);
    if (h > near) ((near = h), (loud = s));
    if (h && s.kind === "silah") m.shot = now;
  }
  m.ear = soundId;
  if (loud && now - m.eye > 20) {
    m.heed = max(m.heed, min(0.8, 0.35 + near * 0.6));
    if (loud.mine) {
      // Sesin yönü bellidir, yeri yaklaşık: uzaktan ve duvar ardından gelen daha çok yanıltır.
      const err = (1 - near) * min(5, dist(a, loud) * 0.2);
      learn(m, { x: loud.x + (random() * 2 - 1) * err, z: loud.z + (random() * 2 - 1) * err }, now, "kulak");
    }
  }
  return { v, loud, near };
}
/** Şu an görüyor mu? (iki bakış arası kadar pay) */
export const sees = (m, now) => now - m.eye < 14;

// --------------------------------------------------------------- SİPER ---

/** p'den q'ya düz yürünebilir mi? Omuz genişliğinde iki ışınla, baldır boyunda bakılır. */
export function walkable(p, q) {
  const d = dist(p, q);
  if (d < 0.05) return true;
  const ux = ((q.z - p.z) / d) * 0.27,
    uz = ((p.x - q.x) / d) * 0.27;
  crawl = true;
  const clear = [-1, 1].every((s) => cast(p.x + ux * s, p.z + uz * s, 0.25, q.x + ux * s, q.z + uz * s, 0.25) >= 1);
  crawl = false;
  return clear;
}
/** Arabanın çevresinde, kendi eksenlerine göre bir nokta */
const beside = (o, u, v) => ({ x: o.x + u * o.c - v * o.s, z: o.z + u * o.s + v * o.c });
/**
 * Yol tarifi: önü kapalıysa kapatan engelin hangi köşesinden dolaşılacağını söyler.
 * @param was son dolaşılan köşe: iki köşe arasında gidip gelmesin
 * @returns p'nin kendisi (önü açık) ya da ara durak { x, z }
 */
export function detour(a, p, free, was) {
  if (walkable(a, p)) return p;
  const o = struck,
    m = 0.62;
  if (!o) return p;
  let turns;
  if (o.kind === "duvar") turns = [[o.x0 - m, o.z0 - m], [o.x1 + m, o.z0 - m], [o.x1 + m, o.z1 + m], [o.x0 - m, o.z1 + m]].map(([x, z]) => ({ x, z }));
  else if (o.kind === "araba") turns = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([u, v]) => beside(o, u * (o.w + m), v * (o.l + m)));
  else {
    const d = dist(a, o) || 1,
      r = (o.r + m) / d;
    turns = [1, -1].map((s) => ({ x: o.x + (o.z - a.z) * r * s, z: o.z - (o.x - a.x) * r * s }));
  }
  let best = p,
    low = 1e9;
  for (const c of turns) {
    if (dist(a, c) < 0.5 || !free(c.x, c.z, 0.28)) continue;
    const v = dist(a, c) + dist(c, p) + (walkable(a, c) ? 0 : 7) + (walkable(c, p) ? 0 : 3) - (was && dist(was, c) < 1 ? 4 : 0);
    if (v < low) ((low = v), (best = c));
  }
  return best;
}
/** Ateş edenin yerinden bakınca bu siperde duran gizleniyor mu? Namludan başa ve omuzlara giden ışınların hepsi kesilmeli. */
export function covers(c, foe) {
  const d = dist(c, foe) || 1,
    s = c.kind === "ağaç" ? 0.08 : 0.2,
    ux = ((foe.z - c.z) / d) * s,
    uz = ((c.x - foe.x) / d) * s,
    [head, chest] = c.low ? [0.92, 0.5] : [1.66, 1.1];
  return cast(foe.x, foe.z, 1.45, c.x, c.z, head) < 1 && [-1, 1].every((k) => cast(foe.x, foe.z, 1.45, c.x + ux * k, c.z + uz * k, chest) < 1);
}
/** Bir engelin çevresinde siper olabilecek yerler. peek: oradan uzanıp bakılan yer, ways: düz gidilemezse dolaşılacak yollar */
function spots(o, a, foe) {
  const out = [];
  if (o.kind === "duvar" && o.h >= TALL) {
    // Köşeler: duvara yaslanıp yarım adım içeride durulur. Ateş eden duvarla aynı hizadaysa daha içerisi gerekir.
    for (const [x, sx] of [[o.x0, -1], [o.x1, 1]])
      for (const [z, sz] of [[o.z0, -1], [o.z1, 1]]) {
        const ways = [[{ x: x + sx * 0.6, z: z + sz * 0.6 }]];
        for (const u of [0.6, 1.7, 3.4]) {
          if (u < o.z1 - o.z0) out.push({ x: x + sx * 0.46, z: z - sz * u, peek: { x: x + sx * 0.5, z: z + sz * 0.22 }, deep: u, ways });
          if (u < o.x1 - o.x0) out.push({ x: x - sx * u, z: z + sz * 0.46, peek: { x: x + sx * 0.22, z: z + sz * 0.5 }, deep: u, ways });
        }
      }
    return out;
  }
  if (o.kind === "duvar") {
    // alçak duvar, tezgâh: dibinde çömelinir, ayağa kalkınca üstünden görünür
    const x = clamp(a.x, o.x0 + 0.3, o.x1 - 0.3),
      z = clamp(a.z, o.z0 + 0.3, o.z1 - 0.3);
    if (o.x1 - o.x0 > 0.6) out.push({ x, z: o.z0 - 0.45 }, { x, z: o.z1 + 0.45 });
    if (o.z1 - o.z0 > 0.6) out.push({ x: o.x0 - 0.45, z }, { x: o.x1 + 0.45, z });
  } else if (o.kind === "araba") {
    // yanlarında ikişer, önünde ve arkasında birer yer; öbür yanına önünden ya da arkasından dolaşılır
    const at = (u, v) => beside(o, u, v),
      U = o.w + 0.45,
      V = o.l + 0.5;
    for (const u of [U, -U]) for (const s of [1, -1]) out.push({ ...at(u, s), ways: [[at(u, s * V)], [at(-u, s * V), at(u, s * V)]] });
    for (const v of [V, -V]) out.push({ ...at(0, v), ways: [[at(U, v)], [at(-U, v)]] });
  } else {
    const d = hypot(o.x - foe.x, o.z - foe.z) || 1,
      r = o.r + 0.42;
    out.push({ x: o.x + ((o.x - foe.x) / d) * r, z: o.z + ((o.z - foe.z) / d) * r });
    if (o.kind === "ağaç") out[0].peek = { x: out[0].x + ((foe.z - o.z) / d) * (o.r + 0.3), z: out[0].z - ((foe.x - o.x) / d) * (o.r + 0.3) };
  }
  for (const c of out) ((c.low = o.h < TALL), (c.peek ||= { x: c.x, z: c.z }));
  return out;
}
/** p noktasının a–b yoluna uzaklığı */
function offPath(p, a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    t = clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  return hypot(p.x - a.x - dx * t, p.z - a.z - dz * t);
}
/** Kişinin çevresinde, bir şeye dayanmayan aday yer */
const nook = (a, r, q) => ((c) => ((c.peek = { x: c.x, z: c.z }), c))({ x: a.x + r * sin(q), z: a.z - r * cos(q), low: true, kind: "kuytu" });
const POOR = { duvar: 0, araba: 0.8, eşya: 2, kuytu: 3, ağaç: 5 }; // ne kadar kötü bir siper (metre sayılır)
/**
 * En yakın iyi siper.
 * Önce çevredeki bütün adaylar uzaklığına göre sıralanır; sonra sırayla ışınla denetlenir: ateş edenden gizliyor mu, oraya yürünebiliyor mu?
 * @param a sığınacak kişi
 * @param foe ateş edenin yeri (bildiği yer)
 * @param o free(x, z, r): orada durulabilir mi; far: en çok kaç metre koşar; keep: ateş edene en az uzaklık; taken: başkasının tuttuğu yerler;
 *          shoot: oradan karşı ateş edecek (uzanınca görmesi gerekir); past: bundan daha yakına gelsin (yan kuşatma)
 * @returns { x, z, low: çömelmek gerekir, peek, path: geçilecek köşeler, kind, d } ya da null
 */
export function findCover(a, foe, { free, far = 15, keep = 4, taken = [], shoot = false, past = 0 } = {}) {
  const seen = new Set(),
    list = [],
    d0 = dist(a, foe),
    room = min(keep, d0) * 0.8; // siperine koşarken ateş edenin dibinden geçmez
  const add = (o) => {
    if (o.thin || seen.has(o)) return;
    seen.add(o);
    if (hypot(max(o.x0 - a.x, 0, a.x - o.x1), max(o.z0 - a.z, 0, a.z - o.z1)) > far) return;
    weigh(spots(o, a, foe), o);
  };
  const weigh = (found, o) => {
    for (const c of found) {
      const d = dist(a, c),
        df = dist(c, foe);
      if (d > far || df < keep || (past ? df > past : df < d0 - 6) || (shoot && c.deep > 1)) continue;
      c.kind ||= o.kind;
      // Ateş edene doğru koşulmaz; silahlı olan ne çok yakına ne çok uzağa gider.
      c.d = d + POOR[o.kind] + (past ? 0 : max(0, d0 - df) * 1.4) + (shoot ? max(0, 7 - df) + max(0, df - 24) : 0);
      list.push(c);
    }
  };
  for (let i = cellOf(a.x - far); i <= cellOf(a.x + far); i++) for (let j = cellOf(a.z - far); j <= cellOf(a.z + far); j++) for (const o of grid.get(i * 256 + j) || []) add(o);
  for (const o of movers) o.v || add(o);
  // Bir şeyin dibi olmasa da ateş edenin göremediği kuytular: köşenin gölgesinde kalan yerler
  if (!shoot && !past) weigh([1.4, 2.6, 4, 5.6, 7.4].flatMap((r) => Array.from({ length: 14 }, (_, k) => nook(a, r, (k * PI) / 7 + r))), 0);
  let spare = null;
  for (const c of list.sort((p, q) => p.d - q.d)) {
    if (taken.some((q) => dist(q, c) < 0.85) || !free(c.x, c.z, 0.3) || !covers(c, foe)) continue;
    c.path = [[], ...(c.ways || [])].find((w) => [...w, c].every((q, i) => ((p) => (i === w.length || free(q.x, q.z, 0.28)) && walkable(p, q) && offPath(foe, p, q) >= room)(i ? w[i - 1] : a)));
    if (!c.path) continue;
    if (!shoot || open(c.peek, foe)) return c;
    spare ||= c; // gizliyor ama oradan ateş edilemiyor
  }
  return spare;
}

// -------------------------------------------------------- HABERLEŞME ---

export const SHOUT = 18; // bağıranın sesi duvarsız bu kadar metreye gider
/** Seslenince kimler duyar? radio: telsizi olanlar uzaklığa bakmadan duyar. */
export const audience = (from, list, radio = false) => list.filter((b) => b !== from && !b.down && (radio || hears(b, { x: from.x, z: from.z, r: SHOUT }) > 0));
/** Duyduğu haber, görüldüğü anın saatiyle hafızasına yazılır; bildiği daha yeniyse onu bozmaz. */
export function toldOf(m, news, now) {
  if (now - m.eye < 30 || news.at <= m.at) return false;
  learn(m, news, news.at, "haber");
  if (news.gun > m.gun) m.gun = news.gun;
  if (news.shot > m.shot) m.shot = news.shot;
  m.heed = max(m.heed, 0.7);
  return true;
}
