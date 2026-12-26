// Hafif insanlar: arabaların içindekiler, tezgâhtakiler, düğün davetlileri, sahildekiler.
// Her biri köşe renkli tek parçadır; aynı yerdekiler tek çizimde birleşir. Yüzleri -z'ye bakar.
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, SphereGeometry, TorusGeometry, Vector3, Quaternion } from "./three.module.min.js";
import { block, tint } from "./city.js";
import { LADY_WALKERS, carKind, ladyDrives, walkerTop } from "./cast.js";
import { STREET_LADIES } from "./hero.js";

const { PI, sin, cos, hypot } = Math;
const UP = new Vector3(0, 1, 0);
const orb = (r, x, y, z, hex, sx = 1, sy = 1, sz = 1, seg = 10) => tint(new SphereGeometry(r, seg, Math.max(6, Math.round(seg * 0.7))).scale(sx, sy, sz).translate(x, y, z), hex);
/** a noktasından b'ye incelen kol, bacak, tutam. */
const limb = (a, b, ra, rb, hex, seg = 8) => {
  const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    l = d.length();
  return tint(
    new CylinderGeometry(rb, ra, l, seg, 1)
      .applyQuaternion(new Quaternion().setFromUnitVectors(UP, d.normalize()))
      .translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2),
    hex,
  );
};
/** Halkalardan örülen gövde, etek, elbise. rings: [y, yarı en, yarı derinlik, z kayması] */
export function wrap(rings, hex, seg = 14, fold = 0) {
  const p = [],
    n = [],
    at = (i, k) => {
      const [y, w, d, z = 0] = rings[i],
        a = (k / seg) * PI * 2,
        f = 1 + fold * (i / (rings.length - 1)) * cos(a * 7);
      return [w * f * sin(a), y, z + d * f * cos(a)];
    };
  for (let i = 0; i < rings.length - 1; i++)
    for (let k = 0; k < seg; k++) {
      const q = [at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k)];
      // halkalar yukarıdan aşağıya da yazılsa yüzey hep dışa bakar
      const tri = rings[i][0] > rings[i + 1][0] ? [0, 3, 1, 1, 3, 2] : [0, 1, 3, 1, 2, 3];
      for (const t of tri) {
        p.push(...q[t]);
        const [, w, d, z = 0] = rings[t === 2 || t === 3 ? i + 1 : i],
          x = q[t][0] / (w * w || 1),
          v = (q[t][2] - z) / (d * d || 1),
          l = hypot(x, v) || 1;
        n.push(x / l, 0.12, v / l);
      }
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(n), 3));
  const c = new Color(hex),
    a = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 3) a.set([c.r, c.g, c.b], i);
  g.setAttribute("color", new BufferAttribute(a, 3));
  return g;
}

function head(o, y, z, list) {
  const { skin = 0xd9a37e, hair = 0x2a1c14, style = "kisa", lady, beard, shades, lips } = o,
    add = (...g) => list.push(...g);
  add(orb(0.1, 0, y + 0.012, z, skin, 0.84, 1.1, 0.98, 14), orb(0.073, 0, y - 0.055, z - 0.018, skin, lady ? 0.82 : 0.95, 0.86, 0.94, 10));
  add(limb([0, y - 0.2, z + 0.022], [0, y - 0.05, z + 0.012], lady ? 0.044 : 0.055, lady ? 0.04 : 0.05, skin));
  add(orb(0.016, 0, y - 0.018, z - 0.103, skin, 0.8, 1.25, 1.1, 6));
  for (const s of [-1, 1]) {
    add(orb(0.02, s * 0.085, y - 0.006, z + 0.006, skin, 0.5, 1.25, 0.9, 6));
    if (!shades) add(orb(0.0155, s * 0.035, y + 0.016, z - 0.083, 0xf7f3ec, 1.15, 0.72, 0.8, 7), orb(0.0092, s * 0.034, y + 0.016, z - 0.0935, 0x2a1a12, 1, 1.05, 0.6, 6));
    add(block(0.036, 0.0085, 0.012, s * 0.036, y + 0.043, z - 0.089, style === "kel" ? 0x3a2a20 : hair));
    if (shades) add(orb(0.03, s * 0.036, y + 0.014, z - 0.083, 0x101216, 1, 0.78, 0.5, 8), block(0.012, 0.006, 0.09, s * 0.078, y + 0.02, z - 0.045, 0x101216));
  }
  add(orb(0.018, 0, y - 0.062, z - 0.083, lips || (lady ? 0xb8434a : 0xb07060), 1.15, 0.42, 0.7, 7));
  if (beard) add(orb(0.078, 0, y - 0.066, z - 0.012, hair, 1.0, 0.8, 0.98, 9), orb(0.017, 0, y - 0.057, z - 0.09, 0xa3665a, 1.1, 0.36, 0.6, 6));
  const cap = (r, dy, dz, sy, tilt, len = 0.56, hex = hair) => add(tint(new SphereGeometry(r, 14, 9, 0, PI * 2, 0, PI * len).scale(0.89, sy, 1.02).rotateX(tilt).translate(0, y + dy, z + dz), hex));
  if (style === "kisa") (cap(0.109, 0.022, 0.012, 1.06, 0.42), orb && add(block(0.13, 0.022, 0.03, 0, y + 0.092, z - 0.066, hair)));
  else if (style === "kep") (cap(0.112, 0.03, 0.008, 0.98, 0.2, 0.5, o.capHue || 0x2f5d8a), add(block(0.13, 0.012, 0.09, 0, y + 0.052, z - 0.125, o.capHue || 0x2f5d8a)));
  else if (style === "ortu") {
    const h = o.scarf || 0xb8674f;
    cap(0.118, 0.014, 0.012, 1.1, 0.5, 0.66, h);
    add(wrap([[y - 0.02, 0.1, 0.1, z + 0.016], [y - 0.1, 0.088, 0.092, z + 0.01], [y - 0.17, 0.15, 0.115, z + 0.012], [y - 0.22, 0.17, 0.12, z + 0.01]], h, 12));
  } else if (style !== "kel") {
    cap(0.112, 0.02, 0.012, 1.08, 0.52, 0.58);
    const lock = (s, x1, y1, z1, r = 0.034) => add(limb([s * 0.078, y + 0.045, z + 0.01], [s * x1, y + y1, z + z1], r, r * 0.62, hair, 7));
    if (style === "uzun") {
      add(wrap([[y + 0.05, 0.088, 0.045, z + 0.062], [y - 0.06, 0.104, 0.05, z + 0.066], [y - 0.2, 0.11, 0.045, z + 0.075], [y - 0.31, 0.07, 0.026, z + 0.078]], hair, 12));
      for (const s of [-1, 1]) (lock(s, 0.094, -0.13, 0.01), lock(s, 0.105, -0.24, 0.0, 0.026));
    } else if (style === "dalga") {
      for (const s of [-1, 1]) for (let k = 0; k < 5; k++) add(orb(0.044 - k * 0.003, s * (0.086 + 0.012 * sin(k * 2.2)), y + 0.02 - k * 0.055, z + 0.028 + 0.012 * cos(k * 2), hair, 0.85, 1.1, 1.05, 7));
      for (let k = 0; k < 5; k++) add(orb(0.078 - k * 0.006, 0.014 * sin(k * 2), y + 0.01 - k * 0.062, z + 0.068, hair, 1.15, 0.8, 0.62, 8));
    } else if (style === "topuz") add(orb(0.054, 0, y + 0.075, z + 0.098, hair, 1.05, 0.95, 0.9, 9), orb(0.024, 0.058, y + 0.05, z + 0.08, o.flower || 0xf3e9ea, 1, 1, 1, 6));
    else if (style === "kuyruk") add(orb(0.036, 0, y + 0.062, z + 0.112, hair, 1, 1, 1, 7), limb([0, y + 0.06, z + 0.13], [0.02, y - 0.16, z + 0.15], 0.036, 0.014, hair, 7));
    else if (style === "kut") for (const s of [-1, 1]) (lock(s, 0.083, -0.06, 0.012, 0.04), add(orb(0.07, 0, y - 0.03, z + 0.05, hair, 1.25, 0.9, 0.7, 8)));
  }
}

/**
 * Oturan kişi (araçta): kalça noktası başlangıçtır.
 * o: { lady, skin, hair, style, top, cut: "tisort" | "tisort" | "gomlek", drive, size, ... }
 */
export function seated(o, list = []) {
  const s = o.size || 1,
    out = [],
    { lady, skin = 0xd9a37e, top = 0x4a6a8a } = o,
    cut = lady ? "gomlek" : o.cut || "tisort",
    w = lady ? 0.155 : 0.19,
    y = 0.47;
  out.push(
    wrap(
      cut === "askili"
        ? [[-0.05, w * 0.95, 0.11], [0.08, w * 0.76, 0.095], [0.24, w * 0.9, 0.112, -0.012], [0.33, w * 0.93, 0.108, -0.012], [0.375, w * 0.84, 0.09, 0]]
        : [[-0.05, w * 0.95, 0.12], [0.1, w * 0.86, 0.105], [0.28, w * 1.02, 0.118, -0.008], [0.4, w * 0.98, 0.1, 0], [0.455, w * 0.52, 0.066, 0.012]],
      top,
    ),
  );
  if (cut === "askili") {
    out.push(wrap([[0.36, w * 0.84, 0.09], [0.42, w * 0.86, 0.075, 0.006], [0.455, w * 0.46, 0.055, 0.014]], skin));
    for (const k of [-1, 1]) out.push(limb([k * w * 0.5, 0.35, -0.094], [k * w * 0.52, 0.445, 0], 0.009, 0.009, top, 5));
  }
  for (const k of [-1, 1]) {
    const sh = [k * w * 0.98, 0.405, 0.004],
      hand = o.drive ? [k * 0.13, 0.27 + 0.03 * k, -0.42] : [k * 0.1, 0.03, -0.24],
      el = o.drive ? [k * (w + 0.06), 0.18, -0.18] : [k * (w + 0.05), 0.13, -0.02],
      sleeve = cut === "askili" ? skin : top;
    out.push(orb(0.052, ...sh, sleeve, 1, 1, 1, 7), limb(sh, el, lady ? 0.041 : 0.05, lady ? 0.034 : 0.042, sleeve), orb(0.036, ...el, cut === "gomlek" ? top : skin, 1, 1, 1, 6), limb(el, hand, 0.034, 0.025, cut === "gomlek" ? top : skin), orb(0.034, ...hand, skin, 1, 0.8, 1.1, 6));
    out.push(limb([k * 0.09, 0, -0.04], [k * 0.11, 0.05, -0.42], 0.075, 0.055, o.bottom || 0x2c3240));
  }
  head(o, y + 0.17, 0.005, out);
  for (const g of out) list.push(s === 1 ? g : g.scale(s, s, s));
  return list;
}

/**
 * Ayakta duran kişi; ayak yere 0'dadır.
 * o.wear: "sort" | "etek" | "elbise" | "gece" | "pantolon" | "takim" | "mayo"
 */
export function standing(o, list = []) {
  // kadınlar uzun pantolon ve uzun kollu üst giyer; davettekiler takım renginde
  if (o.lady) o = { ...o, wear: "pantolon", cut: "gomlek", bottom: o.bottom ?? (o.wear === "gece" ? o.top : undefined) };
  const s = o.size || 1,
    out = [],
    { lady, skin = 0xd9a37e, top = 0x4a6a8a, bottom = 0x2c3240, wear = "pantolon", shoe = 0x1d1c1e, turn = 0 } = o,
    w = lady ? 0.165 : 0.2,
    cut = o.cut || "tisort",
    bare = lady && ["sort", "etek", "elbise"].includes(wear),
    long = wear === "gece";
  if (!long)
    for (const k of [-1, 1]) {
      const hip = [k * 0.082, 0.88, 0],
        knee = [k * 0.092, 0.49, -0.012],
        foot = [k * 0.1, 0.075, 0.018],
        cloth = bare || wear === "mayo" ? skin : bottom;
      out.push(limb(hip, knee, 0.078, 0.053, wear === "sort" && !lady ? bottom : cloth), orb(0.052, ...knee, cloth, 1, 1, 1, 6), limb(knee, foot, 0.05, 0.034, wear === "sort" && !lady ? skin : cloth));
      out.push(block(0.075, 0.06, 0.22, k * 0.1, 0.035, -0.035, shoe));
    }
  const hipW = lady ? 0.172 : 0.165;
  if (lady && (wear === "elbise" || long)) {
    const hem = long ? 0.03 : 0.52,
      flare = long ? 0.25 : 0.27;
    out.push(wrap([[1.3, w * 0.86, 0.1, -0.006], [1.24, w * 0.92, 0.115, -0.012], [1.1, w * 0.74, 0.098], [1.02, w * 0.78, 0.102], [0.9, hipW, 0.125, 0.006], [(0.9 + hem) / 2, hipW + (flare - hipW) * 0.5, 0.16, 0.006], [hem, flare, flare * 0.84, 0.01]], top, 18, 0.045), wrap([[1.24, w * 0.9, 0.112, -0.01], [1.38, w * 0.94, 0.092], [1.435, w * 0.48, 0.062, 0.012]], top));
    out.push(tint(new TorusGeometry(w * 0.76, 0.011, 5, 16).rotateX(PI / 2).scale(1, 1, 0.68).translate(0, 1.075, 0), o.belt || 0xf0e2c4));
  } else {
    out.push(wrap([[0.98, hipW * 0.97, 0.115], [0.9, hipW, 0.122], [0.82, hipW * 0.92, 0.112]], wear === "mayo" && lady ? top : bottom));
    if (wear === "sort") for (const k of [-1, 1]) out.push(wrap([[0.9, 0.092, 0.105], [lady ? 0.7 : 0.55, 0.096, 0.1]], bottom, 10).translate(k * 0.084, 0, 0));
    if (wear === "etek") out.push(wrap([[0.99, w * 0.82, 0.106], [0.88, hipW, 0.13], [0.56, 0.24, 0.2]], bottom, 18, 0.06));
    if (!(wear === "mayo" && !lady))
      out.push(wrap(cut === "askili" ? [[0.96, hipW * 0.98, 0.112], [1.08, w * 0.76, 0.098], [1.22, w * 0.92, 0.115, -0.012], [1.3, w * 0.9, 0.105, -0.008], [1.34, w * 0.82, 0.088]] : [[0.94, hipW * 1.02, 0.12], [1.08, w * 0.88, 0.108], [1.26, w * 1.02, 0.12, -0.008], [1.38, w * 0.98, 0.1], [1.435, w * 0.5, 0.066, 0.012]], top));
    else out.push(wrap([[0.94, hipW, 0.115], [1.1, w * 0.88, 0.105], [1.26, w * 1.02, 0.12], [1.38, w * 0.98, 0.1], [1.435, w * 0.5, 0.066, 0.012]], skin));
  }
  if (cut === "askili" && lady) {
    out.push(wrap([[1.28, w * 0.86, 0.092], [1.4, w * 0.88, 0.076, 0.006], [1.435, w * 0.46, 0.055, 0.014]], skin));
    for (const k of [-1, 1]) out.push(limb([k * w * 0.52, 1.3, -0.096], [k * w * 0.54, 1.425, 0], 0.01, 0.01, top, 5));
  }
  if (wear === "takim") out.push(wrap([[1.42, 0.028, 0.02], [1.18, 0.05, 0.02]], 0xf4f1ea, 8).translate(0, 0, -0.112), block(0.028, 0.2, 0.012, 0, 1.28, -0.138, o.tie || 0x8c1d2a));
  for (const k of [-1, 1]) {
    const sh = [k * w * 0.99, 1.385, 0.004],
      raise = o.arms === "yukari" ? 1 : o.arms === "one" ? 2 : o.arms === "bel" ? 3 : 0,
      el = [[k * (w + 0.075), 1.12, 0.02], [k * (w + 0.13), 1.5, -0.02], [k * (w + 0.05), 1.14, -0.05], [k * (w + 0.15), 1.16, 0.05]][raise],
      hand = [[k * (w + 0.085), 0.87, -0.03], [k * (w + 0.09), 1.76, -0.05], [k * 0.1, 1.08, -0.27], [k * (w - 0.02), 1.0, -0.02]][raise],
      sleeve = cut === "askili" || (wear === "mayo" && !lady) ? skin : top,
      fore = cut === "gomlek" || wear === "takim" ? top : skin;
    out.push(orb(0.054, ...sh, sleeve, 1, 1, 1, 7), limb(sh, el, lady ? 0.041 : 0.052, lady ? 0.034 : 0.043, sleeve), orb(0.037, ...el, fore, 1, 1, 1, 6), limb(el, hand, 0.034, 0.025, fore), orb(0.036, ...hand, skin, 0.8, 1.2, 0.8, 6));
  }
  head(o, 1.6, 0.005, out);
  for (const g of out) list.push(turn || s !== 1 ? g.scale(s, s, s).rotateY(turn) : g);
  return list;
}

const SKIN = [0xe3b392, 0xd9a37e, 0xc98f68, 0xe8bd9f, 0xb97f58],
  HAIR = [0x2a1c14, 0x4a2c1a, 0x120f10, 0x8a5a2c, 0xb98a4a, 0x5b3520];
export const LADIES = [
  { style: "dalga", hair: 0x4a2c1a, top: 0xf2c230 },
  { style: "uzun", hair: 0xc79a52, top: 0xf4f2ec, shades: 1 },
  { style: "topuz", hair: 0x120f10, top: 0x0f6b5c, skin: 0xc98f68 },
  { style: "kuyruk", hair: 0x5b3520, top: 0xd8455f, shades: 1 },
  { style: "kut", hair: 0x1b1416, top: 0x3f6fb8 },
  { style: "uzun", hair: 0x2a1c14, top: 0x7a1f3d },
  { style: "dalga", hair: 0xb98a4a, top: 0xe88f6a, skin: 0xe8bd9f },
  { style: "ortu", scarf: 0x7e9fb0, top: 0x4d6270, cut: "gomlek" },
];
export const GENTS = [
  { style: "kisa", hair: 0x1b1416, top: 0xf0eee6, beard: 1 },
  { style: "kisa", hair: 0x4a2c1a, top: 0x2f5d8a, shades: 1 },
  { style: "kep", capHue: 0x23262b, top: 0x8c9096 },
  { style: "kel", top: 0x5a6b4d, skin: 0xc98f68 },
  { style: "kisa", hair: 0x8f8a84, top: 0xc9b48c, cut: "gomlek" },
  { style: "kisa", hair: 0x120f10, top: 0x1c1d22, beard: 1, shades: 1 },
];
const lady = (i) => ({ lady: 1, cut: "tisort", skin: SKIN[i % 5], ...LADIES[i % LADIES.length] }),
  gent = (i) => ({ skin: SKIN[(i * 2) % 5], ...GENTS[i % GENTS.length] }),
  kid = (i) => ({ size: 0.72, lady: i % 2, cut: "tisort", skin: SKIN[i % 5], hair: HAIR[i % 6], style: i % 2 ? "kuyruk" : "kisa", top: [0xf0a93a, 0x59b7c9, 0xe35d6a, 0x86c06a][i % 4], lips: 0xb8605a });
export { lady, gent, kid };
/** Taksiye binen yaya (cab.js): sokaktaki saçı ve üstüyle oturur. */
export function fareLook(i) {
  const o = STREET_LADIES[LADY_WALKERS[i]],
    hex = (c) => new Color(c).getHex();
  if (!o) return { ...gent(i), top: walkerTop(i), shades: 0 };
  return { lady: 1, style: { dalgali: "dalga" }[o.cut] || o.cut, hair: hex(o.hair), top: hex(o.top), skin: hex(o.skin), lips: hex(o.lips), shades: o.shades ? 1 : 0 };
}

/** Aracın içindekiler: [kişi, x, z]. Çoğu tek kişidir; bazıları çift, aile ya da taksi yolcusudur. */
export function crewOf(i, type) {
  const driver = -0.36;
  if (type === "dolmus") {
    const list = [[{ ...gent(i + 2), drive: 1 }, -0.5, -1.2]];
    for (const [k, x, z] of [[1, 0.5, -1.12], [2, -0.55, -0.12], [3, 0.55, -0.18], [4, -0.52, 0.78], [5, 0.56, 0.82], [6, 0.02, 1.7], [7, -0.58, 1.72]])
      if ((i * 5 + k * 3) % 4) list.push([(i + k) % 2 ? lady(i + k * 3) : gent(i + k), x, z]);
    return list;
  }
  if (type === "polis") return [[{ style: "kep", capHue: 0x16203c, top: 0x16203c, cut: "gomlek", drive: 1 }, driver, 0], [{ style: "kep", capHue: 0x16203c, top: 0x16203c, cut: "gomlek", skin: 0xc98f68 }, 0.36, 0]];
  if (type === "taksi") {
    const list = [[{ ...gent(i * 3 + 4), drive: 1 }, driver, 0]];
    if (i % 3 === 0) list.push([lady(i + 1), 0.36, 0.86]);
    if (i % 3 === 1) list.push([gent(i + 1), 0.36, 0.86], [lady(i + 2), -0.3, 0.86]);
    return list;
  }
  // tek kadın, tek erkek, tek kadın, aile, tek erkek, çift, tek kadın, anne ve çocuk ...
  const kind = carKind(i),
    list = [[{ ...(ladyDrives(i) ? lady(i) : gent(i)), drive: 1 }, driver, 0]];
  if (kind === "aile") list.push([lady(i + 3), 0.36, 0], [kid(i), -0.32, 0.84], [kid(i + 1), 0.3, 0.84]);
  if (kind === "cift") list.push([i % 2 ? gent(i + 1) : lady(i + 1), 0.36, 0]);
  if (kind === "anne") list.push([kid(i), 0.34, 0.84]);
  if (kind === "baba") list.push([kid(i + 1), 0.34, 0.84], [kid(i), -0.3, 0.84]);
  return list;
}
