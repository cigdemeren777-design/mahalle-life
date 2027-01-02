// Harita: zeminin çizimi, yerlerin simgeleri, birbirine binmeyen yazılar ve parmakla gezilen büyük harita.
// Küçük harita aynı zemini ve simgeleri kullanır. Oyunun durumu buraya işlevlerle gelir (openAtlas).
import { BRIDGE, CITY, COUNTRY, EDGE, FAR_END, FAR_ROADS, LAKE, LOOKOUT, MAP_END, MIDSEA, PAVED, QUAY, REST, RIDGE, ROADS, TRAIL, WATERLINE, WAY, WOODS, wayX } from "./map.js";
import { BEACH, SITES } from "./places.js";
import { FAR_BLOCKS, FAR_SITES } from "./far.js";
import { COUNTRY_SOLIDS, STRIP } from "./country.js";
import { LOTS } from "./yeni.js";

const { abs, min, max, hypot, exp, round, PI } = Math;

// --- renkler ---
const INK = { field: "#33493a", town: "#2a383f", block: "#3d4f58", rim: "#50646e", road: "#8a979d", lane: "#6d7a81", water: "#2b6c8c", shore: "#4f93b0", sand: "#cdb882", quay: "#a2957d", dirt: "#a8977a", woods: "#2e5138", park: "#3f7048" };
/** Özel yerlerin zemini */
const SITE_TINT = { hastane: "#d9dde0", cami: "#cbbf9f", okul: "#c9a25c", lunapark: "#c778a8", pazar: "#c78b4a", dugun: "#b98aa0", benzinlik: "#7f8d99", zeytinlik: "#5f8a54", koru: "#4d7c4a", banka: "#cdbf9e", barinak: "#9fb7c4", carsi: "#cdb287", saha: "#3f8f55", villa: "#86a564", tepe: "#b08a62", sanayi: "#8b9298" };
const tintOf = (id) => SITE_TINT[id.replace(/\d/, "")];

// --- simgeler: 24 birimlik karede [dolgu, çizgi, oyuk]; oyuk, simgenin zemin rengiyle üstüne çizilir ---
const SHAPES = {
  kutu: ["M12 3 21 7.4v9.2L12 21l-9-4.4V7.4z", "", "M3.6 7.8 12 12l8.4-4.2M12 12v8.4"],
  sepet: ["M3.5 9h17L18 19.5H6z", "M8 9l3-5.5M16 9l-3-5.5", "M9 12.2v4.4M12 12.2v4.4M15 12.2v4.4"],
  anahtar: ["M20.8 7.2a5.4 5.4 0 0 1-7 5.3l-6.6 6.6a2.3 2.3 0 0 1-3.3-3.3l6.6-6.6a5.4 5.4 0 0 1 6.9-6.9l-3.2 3.2.7 2.4 2.5.7z"],
  motor: ["M8 9.4h7l1.2 3.2H9.4z", "M5.6 16.4m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M18.4 16.4m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5.6 16.4 9 11h6.4l3 5.4-1.8-9h-2.8M9.4 12.6l3.4 3.8h2.6"],
  ekmek: ["M2.8 11c0-3.4 4-5.6 9.2-5.6s9.2 2.2 9.2 5.6c0 1.6-.9 2.6-2.2 2.9v4.7H5v-4.7c-1.3-.3-2.2-1.3-2.2-2.9z", "", "M8.3 8.8l1.6 3.4M12.8 8.2l1.6 3.4"],
  cay: ["M7 3.6h10c0 2.6-1.8 3.8-1.8 6.2 0 2.2 1.6 3.6 1.6 6 0 2-1.4 3.2-3 3.2h-3.6c-1.6 0-3-1.2-3-3.2 0-2.4 1.6-3.8 1.6-6C8.8 7.4 7 6.2 7 3.6z", "M5 21h14", "M8.3 8h7.4"],
  catal: ["M15.4 3c2.8 1.4 3.6 5.6 2 9.4h-2z", "M6.4 3.4v4.8c0 3 5 3 5 0V3.4M8.9 3.4v17.2M16.4 11v9.6"],
  saat: ["M12 12m-9 0a9 9 0 1 0 18 0 9 9 0 1 0-18 0", "", "M12 6.4V12l3.8 2.4"],
  silah: ["M2.6 6.4h18.8v4.4h-7.2l-1.1 3H9.4L8 19.2H3.8l1.8-8.4h-3z", "", "M10.2 10.8v2"],
  arti: ["M9.2 3.6h5.6v5.6h5.6v5.6h-5.6v5.6H9.2v-5.6H3.6V9.2h5.6z"],
  hilal: ["M15.4 3a9.3 9.3 0 1 0 5.4 13.6A7.7 7.7 0 1 1 15.4 3z"],
  taksi: ["M9.6 3.6h4.8v2.2h2.8l2.4 5.4 1 1.2v6.4h-3.2v-2H6.6v2H3.4v-6.4l1-1.2 2.4-5.4h2.8z", "", "M7 11h10M6.4 13.8h1.6M16 13.8h1.6"],
  benzin: ["M4.6 3.6h9.2v16.8H4.6z", "M14 9.6h1.6v6.6c0 2.4 3.6 2.4 3.6 0V9l-3-3.4", "M7 7h4.4v3H7z"],
  tezgah: ["M3.4 4h17.2l1.2 5H2.2zM4.4 11.4h15.2V20H4.4z", "", "M7.8 4.6v4M12 4.6v4M16.2 4.6v4M4.8 14.6h14.4"],
  donme: ["M10.4 11.6h3.2l3 9.4H7.4z", "M12 10m-7 0a7 7 0 1 0 14 0 7 7 0 1 0-14 0M12 3v14M5 10h14M7 5l10 10M17 5 7 15"],
  nota: ["M9.4 5.2 19.6 3v3.4L9.4 8.6zM7.2 17.6m-3 0a3 2.5 0 1 0 6 0 3 2.5 0 1 0-6 0M17.4 15.6m-3 0a3 2.5 0 1 0 6 0 3 2.5 0 1 0-6 0", "M9.4 5.4v12.2M19.6 4v11.6"],
  kalp: ["M12 20.4C5 15.4 2.8 12.2 2.8 8.8a4.8 4.8 0 0 1 9.2-2 4.8 4.8 0 0 1 9.2 2c0 3.4-2.2 6.6-9.2 11.6z"],
  okul: ["M12 4 1.6 9 12 14l10.4-5zM5.6 12.6v4.6c2.8 2.6 10 2.6 12.8 0v-4.6L12 15.8z", "M21 9.8v6"],
  dalga: ["", "M2.8 7.6c2.3-2.2 3.8-2.2 6.1 0s3.9 2.2 6.2 0 3.8-2.2 6.1 0M2.8 12.8c2.3-2.2 3.8-2.2 6.1 0s3.9 2.2 6.2 0 3.8-2.2 6.1 0M2.8 18c2.3-2.2 3.8-2.2 6.1 0s3.9 2.2 6.2 0 3.8-2.2 6.1 0"],
  kopru: ["", "M2 16.6h20M6.8 4.8v15M17.2 4.8v15M2 12.6c2.2-1 3.6-3 4.8-6.6 2 7.4 8.4 7.4 10.4 0 1.2 3.6 2.6 5.6 4.8 6.6"],
  banka: ["M12 2.8 2.6 8v2h18.8V8zM4.8 11.6h2.8V17H4.8zM10.6 11.6h2.8V17h-2.8zM16.4 11.6h2.8V17h-2.8zM3 18.4h18V21H3z"],
  balik: ["M2.4 12c3-5.4 9.4-6.6 14-2.2l5.2-3.6v11.6l-5.2-3.6C11.8 18.6 5.4 17.4 2.4 12z", "", "M7 10.8h.2"],
  ev: ["M12 3 2.4 11.6h2.8v8.8h13.6v-8.8h2.8z", "", "M10 20v-5.4h4V20"],
  dag: ["M1.6 19.4 8.8 6l4.2 7.2 2.6-4L22.4 19.4z"],
  fabrika: ["M2.8 20.4V10l5.4 3.2V10l5.4 3.2V10l2.2 1.3V3.6h3.4v8l2 1.2v7.6z"],
  maske: ["M2.4 8.8c6-3 13.2-3 19.2 0-.6 6.4-4.8 8.6-9.6 4.8-4.8 3.8-9 1.6-9.6-4.8z", "", "M6.6 10.6h2.4M15 10.6h2.4"],
  gomlek: ["M8 3.4 2 7l2.6 4.8 2.2-1.1V20.6h10.4v-9.9l2.2 1.1L22 7l-6-3.6c-.8 2.8-7.2 2.8-8 0z"],
  cadir: ["M12 3.6 1.8 20h20.4z", "", "M12 11.4 7.8 19.6M12 11.4l4.2 8.2"],
  peynir: ["M2.6 14.4 16.4 5.4c3 .6 5 2.8 5 5.6v8.6H2.6z", "", "M3 14.4h18M8.4 17h.2M15.6 17.2h.2M15 10.2h.2"],
  ucak: ["M12 2c1 0 1.7 1.3 1.7 3.2v4l8 4.8v2.2l-8-2.5v4.6l2.3 1.7V22L12 21l-4 1v-2l2.3-1.7v-4.6l-8 2.5V14l8-4.8v-4C10.3 3.3 11 2 12 2z"],
  canta: ["M4.6 8h14.8l1.2 13H3.4z", "M8.6 9.6V7a3.4 3.4 0 0 1 6.8 0v2.6"],
  agac: ["M12 2 5.4 10.4h2.8L3.8 16.6h6.8V21h2.8v-4.4h6.8l-4.4-6.2h2.8z"],
  yildiz: ["M12 2.6l2.8 6.3 6.8.7-5.1 4.6 1.5 6.8L12 17.5 6 21l1.5-6.8-5.1-4.6 6.8-.7z"],
  bayrak: ["M5 2.8h2.2v18.6H5zM8 4h12l-3.4 4.4L20 12.8H8z"],
};
const paths = {};
/** Yuvarlak rozetin içinde beyaz simge; (x, y) ortası, r yarıçapı */
export function drawIcon(g, name, x, y, r, hue, ring = "#0d171b") {
  const s = (paths[name] ??= (SHAPES[name] || SHAPES.bayrak).map((d) => d && new Path2D(d)));
  ((g.fillStyle = hue), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill());
  ring && ((g.strokeStyle = ring), (g.lineWidth = max(1, r * 0.13)), g.stroke());
  const k = (r * 1.34) / 24;
  (g.save(), g.translate(x - 12 * k, y - 12 * k), g.scale(k, k), (g.lineCap = g.lineJoin = "round"));
  s[0] && ((g.fillStyle = "#fff"), g.fill(s[0]));
  s[1] && ((g.strokeStyle = "#fff"), (g.lineWidth = 2.3), g.stroke(s[1]));
  s[2] && ((g.strokeStyle = hue), (g.lineWidth = 1.9), g.stroke(s[2]));
  g.restore();
}

// --- zemin ---
/** Boğaz ve köprü */
function drawStrait(g, side) {
  ((g.fillStyle = INK.water), g.fillRect(-EDGE - side, WATERLINE, 2 * (EDGE + side), 2 * (MIDSEA - WATERLINE)));
  ((g.fillStyle = "#d5dade"), g.fillRect(BRIDGE.x - 8.4, PAVED, 16.8, 2 * (MIDSEA - PAVED)));
  ((g.fillStyle = "#7d868b"), g.fillRect(BRIDGE.x - 5, PAVED - 5, 10, 2 * (MIDSEA - PAVED) + 10));
}
const island = (g, a, b, hue, rim) => {
  ((g.fillStyle = hue), g.beginPath(), g.roundRect ? g.roundRect(a, b, 38, 38, 2.4) : g.rect(a, b, 38, 38), g.fill());
  rim && ((g.strokeStyle = rim), (g.lineWidth = 0.9), g.stroke());
};
/** Özel yerin adası: kendi rengi, göz yormasın diye zemine karıştırılmış */
const plot = (g, [a, b], hue) => (island(g, a, b, INK.block, hue), (g.globalAlpha = 0.5), island(g, a, b, hue), (g.globalAlpha = 1));
const all = () => true;
/** Karşı yakanın kıyısı, yolları, yerleri; orman yolu ve köy tarafı. near(a, b): bu ada çizilsin mi */
function drawFarLand(g, side, near = all) {
  const shore = 2 * MIDSEA,
    wide = 2 * (EDGE + side);
  for (const [hue, z, h] of [[INK.sand, shore - WATERLINE, 11], [INK.quay, shore - QUAY, 9], [INK.woods, WOODS, RIDGE - WOODS + 60], [INK.field, RIDGE + 60, FAR_END - RIDGE - 46]]) ((g.fillStyle = hue), g.fillRect(-EDGE - side, z, wide, h));
  ((g.fillStyle = INK.town), g.fillRect(-EDGE, shore - PAVED, 2 * EDGE, WOODS - shore + PAVED), (g.fillStyle = INK.road));
  for (const x of ROADS) g.fillRect(x - 6, shore - PAVED, 12, WOODS - shore + PAVED);
  for (const z of FAR_ROADS) g.fillRect(-EDGE, z - 6, 2 * EDGE, 12);
  for (const [a, b] of FAR_BLOCKS) near(a, b) && island(g, a, b, INK.block, INK.rim);
  for (const q of FAR_SITES) near(...q.at) && plot(g, q.at, tintOf(q.id));
  ((g.strokeStyle = INK.dirt), (g.lineWidth = 8), (g.lineJoin = g.lineCap = "round"), g.beginPath());
  for (const way of [TRAIL, ...COUNTRY]) way.forEach(([x, z], k) => (k ? (k % 3 && k < way.length - 1) || g.lineTo(x, z) : g.moveTo(x, z)));
  (g.stroke(), (g.fillStyle = INK.shore), g.beginPath());
  for (const [x, z, r] of LAKE) (g.moveTo(x + r, z), g.arc(x, z, r + 2, 0, 7));
  (g.fill(), (g.fillStyle = "#5d6468"), g.fillRect(-158, STRIP.z - STRIP.half, 316, 2 * STRIP.half), (g.fillStyle = INK.block));
  for (const [a, b, c, d] of COUNTRY_SOLIDS) g.fillRect(a, b, c - a, d - b);
  ((g.fillStyle = INK.dirt), g.beginPath(), g.arc(LOOKOUT.x, LOOKOUT.z, LOOKOUT.r, 0, 7), g.fill(), (g.lineCap = "butt"));
}
/** Otoban, dinlenme tesisi ve Yenişehir. zm: büyük haritada otobanı kısaltan ölçü */
function drawSouth(g, zm = (z) => z) {
  const tall = (a, b) => zm(b) - zm(a);
  ((g.fillStyle = INK.field), g.fillRect(-1400, zm(FAR_END + 30), 2800, tall(FAR_END + 30, MAP_END + 900)));
  ((g.strokeStyle = "#5d6468"), (g.lineWidth = 2 * WAY.half - 6), (g.lineJoin = "round"), g.beginPath());
  for (let z = WAY.z0 - 30; z <= WAY.z1 + 8; z += 20) g.lineTo(wayX(z), zm(z));
  (g.stroke(), (g.strokeStyle = "#e8d9a0"), (g.lineWidth = 1.6), g.stroke());
  ((g.fillStyle = "#7d7f80"), g.fillRect(REST.x0 + 6, zm(REST.z0), REST.x1 - REST.x0 - 6, tall(REST.z0, REST.z1)));
  ((g.fillStyle = INK.road), g.fillRect(-CITY.half, zm(CITY.z0), 2 * CITY.half, tall(CITY.z0, CITY.z1)));
  for (const [a, b, kind] of LOTS) ({ park: 1, meydan: 1, saha: 1 })[kind] ? plot(g, [a, zm(b)], { park: INK.park, meydan: INK.quay, saha: "#5f8a54" }[kind]) : island(g, a, zm(b), "#46586a", "#5d7186");
}
/** Mahalle: yollar, adalar, ara sokaklar, sahil. town: { blocks, alleys, gap } oyunun kendi listeleri */
function drawTown(g, town, side, near = all) {
  ((g.fillStyle = INK.town), g.fillRect(-EDGE, -EDGE, 2 * EDGE, EDGE + PAVED));
  ((g.fillStyle = INK.quay), g.fillRect(-EDGE - side, PAVED, 2 * (EDGE + side), 9), (g.fillStyle = INK.sand), g.fillRect(-EDGE - side, QUAY, 2 * (EDGE + side), 11));
  ((g.fillStyle = "#a07c4e"), g.fillRect(BEACH.pier.x - 2, QUAY, 4, 34), (g.fillStyle = INK.road));
  for (const r of ROADS) (g.fillRect(-EDGE, r - 6, 2 * EDGE, 12), g.fillRect(r - 6, -EDGE, 12, EDGE + PAVED));
  for (const [a, b] of town.blocks) near(a, b) && island(g, a, b, INK.block, INK.rim);
  island(g, -46, 8, INK.park, "#5b8f62");
  g.fillStyle = INK.lane;
  for (const [a, b] of town.alleys) g.fillRect(a - 0.5, b + town.gap[0], 39, town.gap[1] - town.gap[0]);
  for (const q of SITES) near(...q.at) && plot(g, q.at, tintOf(q.id));
}
/** Küçük haritanın zemini: (x, z) çevresinde görünen kadarı */
export function drawAround(g, town, x, z) {
  const near = (a, b) => abs(a + 19 - x) < 165 && abs(b + 19 - z) < 165;
  if (z < 340) drawTown(g, town, 60, near);
  if (z > 20) drawStrait(g, 60);
  if (z > 400) drawFarLand(g, 60, near);
  if (z > 1200) drawSouth(g);
}
/** Yolu haritalardaki gibi çizer: beyaz kenarlı mavi çizgi */
export function strokeRoute(g, path, w, zm = (z) => z) {
  ((g.lineJoin = g.lineCap = "round"), g.beginPath());
  for (const [x, z] of path) g.lineTo(x, zm(z));
  ((g.strokeStyle = "white"), (g.lineWidth = w), g.stroke());
  ((g.strokeStyle = "#1f7bff"), (g.lineWidth = w * 0.66), g.stroke(), (g.lineCap = "butt"));
}

// --- yazıların yerleşimi ---
const hits = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
/**
 * Yazıları ne birbirinin, ne simgelerin, ne de düğmelerin üstüne koyar.
 * items: önem sırasıyla { x, y, r, w, h } (simgenin yeri ve yarıçapı, yazının eni ve boyu; w 0 ise yazısı yoktur)
 * over: noktaların (dot) üstüne binebilir; walls: üstüne yazı gelmeyecek dikdörtgenler; page: yazının sığacağı sayfa [x0, y0, x1, y1]
 * Her biri için yazının ortası [dx, dy] döner; yer kalmayana null.
 */
export function placeLabels(items, walls = [], page = null) {
  const icons = items.map((q) => [q.x - q.r, q.y - q.r, q.x + q.r, q.y + q.r]),
    put = [...walls];
  return items.map((q, i) => {
    if (!q.w) return null;
    const a = q.w / 2,
      b = q.h / 2,
      near = q.r + 2;
    // sayfanın içindeki bir simgenin yazısı da içeride durur
    const held = page && q.x > page[0] && q.x < page[2] && q.y > page[1] && q.y < page[3];
    for (const gap of [near, near + 7])
      for (const [dx, dy] of [[0, gap + b], [gap + a, 0], [-gap - a, 0], [0, -gap - b], [a * 0.7, gap + b], [-a * 0.7, gap + b], [a * 0.7, -gap - b], [-a * 0.7, -gap - b], [gap + a, gap], [-gap - a, gap]]) {
        const box = [q.x + dx - a, q.y + dy - b, q.x + dx + a, q.y + dy + b];
        if (held && (box[0] < page[0] || box[2] > page[2] || box[1] < page[1] || box[3] > page[3])) continue;
        if (put.some((p) => hits(box, p)) || icons.some((p, k) => k !== i && !(q.over && items[k].dot) && hits(box, p))) continue;
        put.push(box);
        return [dx, dy];
      }
    return null;
  });
}

// --- parmaklar ---
/**
 * Bir parmak sürükler ve bırakınca biraz kayar, iki parmak yakınlaştırır; kıpırdamadan bırakılan dokunuş "tap",
 * üst üste iki dokunuş "twice" olur. Hepsi yalnızca haritayı oynatır, arkadaki pencereyi asla.
 */
export function fingersOn(c, o) {
  const fingers = new Map(),
    spot = (e) => {
      const r = c.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    },
    grip = () => {
      const [a, b = a] = [...fingers.values()];
      return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, hypot(a[0] - b[0], a[1] - b[1])];
    };
  let still = false,
    from = [0, 0],
    trail = [],
    slide = 0,
    pending = 0,
    lastTap = null;
  const stop = () => (cancelAnimationFrame(slide), (slide = 0));
  c.onpointerdown = (e) => {
    if (e.button) return;
    stop();
    fingers.set(e.pointerId, spot(e));
    ((still = fingers.size === 1), (from = spot(e)), (trail = [[e.timeStamp, ...from]]));
    try {
      c.setPointerCapture(e.pointerId);
    } catch {}
  };
  c.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) return;
    const now = spot(e);
    if (still && hypot(now[0] - from[0], now[1] - from[1]) < 9) return;
    const [ax, ay, ad] = grip();
    fingers.set(e.pointerId, now);
    const [bx, by, bd] = grip();
    still = false;
    o.pan(bx - ax, by - ay);
    if (ad > 12 && bd > 12) o.zoom(bd / ad, bx, by);
    // iki parmaktan kalan kaymaz
    trail = fingers.size > 1 ? [] : [...trail.filter((q) => e.timeStamp - q[0] < 110), [e.timeStamp, ...now]];
  };
  c.onpointerup = (e) => {
    if (!fingers.delete(e.pointerId)) return;
    if (still && !fingers.size) {
      const twice = lastTap && e.timeStamp - lastTap[0] < 300 && hypot(from[0] - lastTap[1], from[1] - lastTap[2]) < 34;
      clearTimeout(pending);
      if (twice) ((lastTap = null), o.twice(...from));
      else {
        lastTap = [e.timeStamp, ...from];
        const at = from;
        pending = setTimeout(() => c.isConnected && o.tap(...at), 230);
      }
    } else if (!fingers.size) {
      // parmak hızla kalktıysa harita aynı yöne yavaşlayarak kayar
      const a = trail[0],
        b = trail.at(-1),
        live = trail.length > 1 && e.timeStamp - b[0] < 60,
        span = live ? max(16, b[0] - a[0]) : 1;
      let [vx, vy] = live ? [max(-2.4, min(2.4, (b[1] - a[1]) / span)), max(-2.4, min(2.4, (b[2] - a[2]) / span))] : [0, 0],
        was = 0;
      if (hypot(vx, vy) > 0.14) {
        const glide = (t) => {
          const dt = was ? min(40, t - was) : 16;
          ((was = t), o.pan(vx * dt, vy * dt));
          const k = exp(-dt / 260);
          ((vx *= k), (vy *= k));
          if (hypot(vx, vy) > 0.02 && c.isConnected) slide = requestAnimationFrame(glide);
          else ((slide = 0), o.rest());
        };
        slide = requestAnimationFrame(glide);
      } else o.rest();
    }
    still = false;
  };
  c.onpointercancel = (e) => (fingers.delete(e.pointerId), (still = false), fingers.size || o.rest());
  c.onwheel = (e) => (e.preventDefault(), stop(), o.zoom(exp(-e.deltaY * 0.0022), ...spot(e)), o.rest());
  return stop;
}

// --- büyük harita ---
/** Boğaz ile otoban kısaltılır: iki yaka, köy ve Yenişehir bir sayfaya sığsın. */
const THIN = 0.3,
  SLIM = 0.09,
  farAt = 2 * MIDSEA - WATERLINE,
  cityAt = CITY.z0 - 8,
  wayAt = FAR_END + 6;
export const zm = (z) => (z <= WATERLINE ? z : z < farAt ? WATERLINE + (z - WATERLINE) * THIN : z - (farAt - WATERLINE) * (1 - THIN) - (min(z, cityAt) - min(z, wayAt)) * (1 - SLIM));
/** zm'nin tersi */
export const unzm = (y) => (y <= WATERLINE ? y : y < zm(farAt) ? WATERLINE + (y - WATERLINE) / THIN : y < zm(wayAt) ? y + farAt - zm(farAt) : y < zm(cityAt) ? wayAt + (y - zm(wayAt)) / SLIM : y + cityAt - zm(cityAt));
const W = 372,
  TOP = -182,
  LOW = zm(MAP_END + 10),
  /** Uzaktan görünen semt adları */
  LANDS = [["ZEYTİNLİ", 0, -135], ["BOĞAZ", -40, MIDSEA], ["KARŞI YAKA", 30, 783], ["OTOBAN", 70, 2100], ["YENİŞEHİR", -92, 3700]];
/** Haritanın son yakınlığı; 1: haritanın eni ekrana sığar */
export let mapZoom = 1.5;
const FONT = '"Barlow",system-ui,sans-serif',
  RANKS = [0, 0.95, 1.3, 1.9]; // bu yakınlıktan sonra simge olur, öncesinde nokta

/**
 * frame'in içine haritayı kurar.
 * o.me(), o.friends() → { x, z, a, name }; o.spots() → { i, x, z, name, icon, hue, rank }; o.target() → { x, z, i } ya da null;
 * o.route() → yolun noktaları ya da null; o.town: drawTown'a giden listeler; o.covers(): haritanın üstünde duran düğmeler;
 * o.pad(): kenarlarda kapalı kalan pay [üst, sağ, alt, sol]; o.pick(seçim): { friend } | { place } | { x, z }; o.open(): pencere açık mı
 */
export function openAtlas(frame, o) {
  const c = document.createElement("canvas"),
    g = c.getContext("2d");
  ((c.className = "bigmap"), c.setAttribute("aria-label", "Büyük harita"), frame.prepend(c));
  let vw = 1,
    vh = 1,
    sharp = 1,
    cx = 0, // açık alanın ortasındaki harita noktası
    cy = 0,
    tied = true, // sürüklenene kadar harita oyuncuyu izler
    asked = 0,
    fly = 0,
    laid = null, // yazıların son yerleşimi
    settled = false;
  const scale = () => (vw / W) * mapZoom,
    mid = () => {
      const [t, r, b, l] = o.pad();
      return [(l + vw - r) / 2, (t + vh - b) / 2, vw - l - r, vh - t - b];
    },
    lowest = () => {
      const [, , w, h] = mid();
      return min(w / vw, (h / (LOW - TOP) / vw) * W);
    };
  /** Yakınlığı ve ortayı haritanın sınırları içinde tutar */
  function settleView() {
    mapZoom = max(lowest(), min(8, mapZoom));
    if (tied) [cx, cy] = [o.me().x, zm(o.me().z)];
    const [, , w, h] = mid(),
      a = w / scale() / 2,
      b = h / scale() / 2;
    cx = a >= W / 2 ? 0 : max(a - W / 2, min(W / 2 - a, cx));
    cy = b >= (LOW - TOP) / 2 ? (LOW + TOP) / 2 : max(TOP + b, min(LOW - b, cy));
  }
  const toScreen = (x, z) => {
      const [mx, my] = mid();
      return [mx + (x - cx) * scale(), my + (zm(z) - cy) * scale()];
    },
    toMap = (px, py) => {
      const [mx, my] = mid();
      return [cx + (px - mx) / scale(), cy + (py - my) / scale()];
    };
  const redraw = () => (asked ||= requestAnimationFrame(() => ((asked = 0), c.isConnected && draw())));
  /** k kat yakınlaştırır; (px, py) ekranda yerinde kalır */
  function zoomBy(k, px, py) {
    const [x, y] = toMap(px, py);
    mapZoom = max(lowest(), min(8, mapZoom * k));
    if (!tied) {
      const [mx, my] = mid();
      ((cx = x - (px - mx) / scale()), (cy = y - (py - my) / scale()));
    }
    ((settled = false), redraw());
  }
  /** Ortayı ve yakınlığı yumuşakça değiştirir */
  function flyTo(x, y, zoom, done) {
    cancelAnimationFrame(fly);
    const from = [cx, cy, mapZoom],
      end = max(lowest(), min(8, zoom));
    let t0 = 0;
    const go = (t) => {
      t0 ||= t;
      const u = min(1, (t - t0) / 260),
        e = 1 - (1 - u) ** 3;
      ((cx = from[0] + (x - from[0]) * e), (cy = from[1] + (y - from[1]) * e), (mapZoom = from[2] * (end / from[2]) ** e), (settled = false));
      if (u < 1 && c.isConnected) ((fly = requestAnimationFrame(go)), draw());
      else ((fly = 0), done?.(), rest());
    };
    fly = requestAnimationFrame(go);
  }
  const rest = () => ((settled = false), (laid = null), redraw());
  /** Düğmeyle yakınlaştırma: izlerken oyuncunun, yoksa ortanın çevresinde */
  function step(k) {
    const was = tied;
    tied = false;
    flyTo(cx, cy, mapZoom * k, () => (tied = was));
  }
  const tool = (sign, name, fn) => {
    const b = document.createElement("button");
    ((b.textContent = sign), b.setAttribute("aria-label", name), (b.onclick = fn), frame.append(b));
  };
  tool("+", "Yakınlaştır", () => step(1.7));
  tool("−", "Uzaklaştır", () => step(1 / 1.7));
  tool("◎", "Bulunduğum yer", () => {
    tied = false;
    flyTo(o.me().x, zm(o.me().z), max(mapZoom, 1.5), () => (tied = true));
  });

  /** Arkadaşın işaretinin ekrandaki yeri (harita dışındaysa kenarda) ve gerçek yeri */
  const seat = (q) => {
    const [px, py] = toScreen(q.x, q.z),
      [t, r, b, l] = o.pad();
    return [max(l + 20, min(vw - r - 20, px)), max(t + 40, min(vh - b - 20, py)), px, py];
  };
  /** Hedefin kendi simgesi mi? Hikâye ve görev hedefleri de çoğu zaman bir yerin önündedir. */
  const isGoal = (q, goal) => !!goal && (q.i === goal.i || hypot(q.x - goal.x, q.z - goal.z) < 3);
  const wide = {},
    /** Yazının eni; aynı yazı bir kez ölçülür */
    widthOf = (t, size) => (wide[size + t] ??= ((g.font = "700 " + size + "px " + FONT), g.measureText(t).width + 6));
  /** Görünecek simgeler, önem sırasıyla; öbürlerine çok yakın düşenler nokta olur */
  function arrange() {
    const k = scale(),
      goal = o.target(),
      size = mapZoom < 1 ? 11.5 : 13,
      list = o.spots().map((q) => ({ q, rank: isGoal(q, goal) ? -1 : q.rank })).sort((a, b) => a.rank - b.rank || a.q.i - b.q.i),
      shown = [];
    for (const { q, rank } of list) {
      const x = q.x * k,
        y = zm(q.z) * k,
        r = mapZoom < 0.9 ? 9 : mapZoom < 1.3 ? 11 : 13,
        full = (rank < 0 || mapZoom >= RANKS[rank]) && !shown.some((p) => p.full && hypot(p.x - x, p.y - y) < p.r + r - 1);
      shown.push({ q, x, y, full, dot: !full, over: rank < 1, r: full ? r : 3.5, w: full && (rank < 0 || mapZoom > [0, 1, 1.3, 1.9][rank]) ? widthOf(q.name, size) : 0, h: size + 3 });
    }
    const [mx, my] = mid(),
      // ekrandaki dikdörtgenler haritanın kendi ölçüsüne
      toFlat = ([a, b, d, e]) => [a - mx + cx * k, b - my + cy * k, d - mx + cx * k, e - my + cy * k],
      me = o.me(),
      at = [me.x * k, zm(me.z) * k],
      walls = [[at[0] - 11, at[1] - 13, at[0] + 11, at[1] + 11]];
    if (goal) walls.push([goal.x * k - 12, zm(goal.z) * k - 34, goal.x * k + 12, zm(goal.z) * k]);
    if (settled) {
      for (const r of o.covers()) walls.push(toFlat(r));
      for (const [x, y] of o.friends().map(seat)) walls.push(toFlat([x - 60, y - 38, x + 60, y + 19]));
    }
    const spots = placeLabels(shown, walls, settled ? toFlat([4, 4, vw - 4, vh - 4]) : null);
    shown.forEach((s, i) => (s.at = spots[i]));
    return { shown, size, zoom: mapZoom };
  }
  function draw() {
    settleView();
    if (!laid || laid.zoom !== mapZoom) ((settled ||= !fly && !asked), (laid = arrange()));
    const [mx, my] = mid(),
      k = scale();
    (g.setTransform(1, 0, 0, 1, 0, 0), (g.fillStyle = INK.field), g.fillRect(0, 0, c.width, c.height));
    g.setTransform(k * sharp, 0, 0, k * sharp, (mx - cx * k) * sharp, (my - cy * k) * sharp);
    drawTown(g, o.town, 1400);
    (g.save(), g.translate(0, WATERLINE * (1 - THIN)), g.scale(1, THIN), drawStrait(g, 1400), g.restore());
    (g.save(), g.translate(0, zm(farAt) - farAt), drawFarLand(g, 1400), g.restore());
    drawSouth(g, zm);
    const way = o.route();
    way && strokeRoute(g, way, 7.5 / k, zm);
    // bundan sonrası ekran ölçüsünde: simgeler ve yazılar her yakınlıkta aynı boyda
    g.setTransform(sharp, 0, 0, sharp, 0, 0);
    const X = (x) => mx + x - cx * k,
      Y = (y) => my + y - cy * k,
      seen = (x, y, m) => x > -m && x < vw + m && y > -m && y < vh + m;
    ((g.textAlign = "center"), (g.textBaseline = "middle"), (g.lineJoin = "round"));
    if (mapZoom < 1.35) {
      g.globalAlpha = min(1, (1.35 - mapZoom) * 4);
      for (const [t, x, z] of LANDS) {
        const size = mapZoom < 1 ? 13 : 19;
        ((g.font = "800 " + size + "px " + FONT), (g.fillStyle = "#ffffff80"));
        if ("letterSpacing" in g) g.letterSpacing = "5px";
        g.fillText(t, X(x * k), Y(zm(z) * k));
        if ("letterSpacing" in g) g.letterSpacing = "0px";
      }
      g.globalAlpha = 1;
    }
    // önemsizler önce çizilir, önemliler üstte kalır
    for (const s of laid.shown.toReversed?.() || [...laid.shown].reverse()) {
      const x = X(s.x),
        y = Y(s.y);
      if (!seen(x, y, 120)) continue;
      if (s.full) drawIcon(g, s.q.icon, x, y, s.r, s.q.hue);
      else ((g.fillStyle = s.q.hue), (g.strokeStyle = "#0d171b"), (g.lineWidth = 1.2), g.beginPath(), g.arc(x, y, s.r, 0, 7), g.fill(), g.stroke());
    }
    const goal = o.target();
    for (const s of laid.shown) {
      if (!s.at || !seen(X(s.x), Y(s.y), 120)) continue;
      const mine = isGoal(s.q, goal);
      ((g.font = "700 " + laid.size + "px " + FONT), (g.strokeStyle = "#0d171be0"), (g.lineWidth = 3.6), (g.fillStyle = mine ? "#ffd45c" : "#fff"));
      const x = X(s.x) + s.at[0],
        y = Y(s.y) + s.at[1] + 0.5;
      (g.strokeText(s.q.name, x, y), g.fillText(s.q.name, x, y));
    }
    if (goal) {
      const [x, y] = toScreen(goal.x, goal.z);
      ((g.fillStyle = "#e5352b"), (g.strokeStyle = "white"), (g.lineWidth = 2), g.beginPath(), g.moveTo(x, y), g.arc(x, y - 21, 10.5, 2.6, 0.54), g.closePath(), g.fill(), g.stroke());
      ((g.fillStyle = "white"), g.beginPath(), g.arc(x, y - 21, 4, 0, 7), g.fill());
    }
    // Arkadaşlar: ekranın dışındakinin adı ve uzaklığı kenarda durur
    const me = o.me();
    for (const q of o.friends()) {
      const [x, y, px, py] = seat(q),
        away = hypot(px - x, py - y) > 24,
        text = q.name + (away ? " · " + round(hypot(q.x - me.x, q.z - me.z)) + " m" : "");
      (g.save(), g.translate(x, y), (g.fillStyle = "#4bfff555"), g.beginPath(), g.arc(0, 0, 18, 0, 7), g.fill());
      ((g.fillStyle = "#4bfff5"), (g.strokeStyle = "#06292b"), (g.lineWidth = 2.5), g.beginPath(), g.arc(0, 0, 11, 0, 7), g.fill(), g.stroke());
      (g.save(), g.rotate(away ? Math.atan2(px - x, y - py) : q.a), (g.fillStyle = "#06292b"), g.beginPath(), g.moveTo(0, -8), g.lineTo(5.5, 5.5), g.lineTo(0, 2.5), g.lineTo(-5.5, 5.5), g.closePath(), g.fill(), g.restore());
      g.font = "700 14px " + FONT;
      const w = g.measureText(text).width / 2 + 7,
        at = max(w + 4 - x, min(vw - w - 4 - x, 0));
      ((g.fillStyle = "#4bfff5"), g.fillRect(at - w, -37, 2 * w, 20), (g.fillStyle = "#06292b"), g.fillText(text, at, -26.5), g.restore());
    }
    const [x, y] = toScreen(me.x, me.z);
    (g.save(), g.translate(x, y), (g.fillStyle = "#1f7bff38"), g.beginPath(), g.arc(0, 0, 20, 0, 7), g.fill(), g.rotate(me.a), (g.fillStyle = "white"), (g.strokeStyle = "#12191c"), (g.lineWidth = 2.4));
    (g.beginPath(), g.moveTo(0, -14), g.lineTo(10, 11), g.lineTo(0, 5.5), g.lineTo(-10, 11), g.closePath(), g.stroke(), g.fill(), g.restore());
  }
  const fit = () => {
    const r = frame.getBoundingClientRect();
    if (!r.width) return;
    ((vw = r.width), (vh = r.height), (sharp = min(devicePixelRatio, 2)), (c.width = vw * sharp), (c.height = vh * sharp), (laid = null), (settled = false), draw());
  };
  new ResizeObserver(fit).observe(frame);
  fit();
  document.fonts?.ready.then(() => c.isConnected && (Object.keys(wide).forEach((q) => delete wide[q]), rest()));
  // oyun arkada sürerken haritadaki yerin de ilerler
  let was = "";
  const live = setInterval(() => {
    if (!c.isConnected || !o.open()) return clearInterval(live);
    const at = [o.me(), ...o.friends()].map((q) => round(q.x * 2) + "," + round(q.z * 2) + "," + q.a.toFixed(1)).join();
    if (at !== was && !fly) ((was = at), o.tick?.(), redraw());
  }, 120);

  fingersOn(c, {
    pan(dx, dy) {
      (cancelAnimationFrame(fly), (fly = 0), (tied = false), (cx -= dx / scale()), (cy -= dy / scale()), redraw());
    },
    zoom(k, x, y) {
      (cancelAnimationFrame(fly), (fly = 0), zoomBy(k, x, y));
    },
    rest,
    twice(x, y) {
      const [a, b] = toMap(x, y),
        [mx, my] = mid(),
        k = min(8, mapZoom * 2) / mapZoom;
      tied = false;
      flyTo(a - (x - mx) / (scale() * k), b - (y - my) / (scale() * k), mapZoom * k);
    },
    tap(px, py) {
      const near = (list, m) => list.map(([x, y, v]) => [hypot(x - px, y - py), v]).filter((q) => q[0] < m).sort((a, b) => a[0] - b[0])[0]?.[1],
        friend = near(o.friends().map((q) => [...seat(q), q]).map(([x, y, , , q]) => [x, y, q]), 24),
        place = friend ? null : near(laid.shown.map((s) => [...toScreen(s.q.x, s.q.z), s]).map(([x, y, s]) => [x, y, s]), 22) || named(px, py),
        [x, y] = toMap(px, py);
      o.pick(friend ? { friend } : place ? { place: place.q } : { x, z: unzm(y) });
      ((tied = false), (laid = null));
      // yolun iki ucu ekranda değilse harita ikinizi birden gösterecek kadar uzaklaşır
      const me = o.me(),
        to = o.target(),
        [, , w, h] = mid();
      if (!to) return rest();
      const out = [me, to].some((q) => {
        const [a, b] = toScreen(q.x, q.z),
          [t, r, d, l] = o.pad();
        return a < l + 8 || a > vw - r - 8 || b < t + 8 || b > vh - d - 8;
      });
      out ? flyTo((to.x + me.x) / 2, (zm(to.z) + zm(me.z)) / 2, min(mapZoom, min(w / (abs(to.x - me.x) + 60), h / (abs(zm(to.z) - zm(me.z)) + 70)) / (vw / W))) : rest();
    },
  });
  /** Yazısına dokunulan yer */
  function named(px, py) {
    return laid.shown.find((s) => {
      if (!s.at) return false;
      const [x, y] = toScreen(s.q.x, s.q.z);
      return abs(x + s.at[0] - px) < s.w / 2 + 3 && abs(y + s.at[1] - py) < s.h / 2 + 4;
    });
  }
  return { redraw: rest };
}
