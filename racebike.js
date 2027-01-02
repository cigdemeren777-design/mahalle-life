// Yarış motorlarının tam grenajlı gövdesi (13 Akrep, 14 Bora RR, 15 Fırtına).
// Gövde, yandan çizilen dış hattın motorun enine göre dışarı şişirilmesiyle yapılır; şerit ve yazılar aynı yüzeye serilir.
import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, LatheGeometry, Path, Shape, ShapeGeometry, TubeGeometry, Vector2, Vector3 } from "./three.module.min.js";
import { Bag, hull, outward, spin } from "./shell.js";

const { sin, cos, sqrt, max, min, abs, PI } = Math;
const clamp = (v) => max(0, min(1, v)),
  soft = (a, b, v) => ((v = clamp((v - a) / (b - a))), v * v * (3 - 2 * v));
/** Kırık çizgi: [x, y] noktaları arasında doğrusal değer */
function along(list, v) {
  let i = 1;
  while (i < list.length - 1 && list[i][0] < v) i++;
  let [a, b] = [list[i - 1], list[i]];
  return a[1] + (b[1] - a[1]) * clamp((v - a[0]) / (b[0] - a[0]));
}
/** Köşeleri hafifçe yuvarlar; [z, y, 1] ile verilen köşe keskin kalır. */
function rounded(list, r = 0.22) {
  let out = [];
  list.forEach((p, i) => {
    let a = list[(i + list.length - 1) % list.length],
      b = list[(i + 1) % list.length];
    if (p[2]) return out.push([p[0], p[1]]);
    for (let k = 0; k <= 3; k++) {
      let t = k / 3,
        s = [p[0] + (a[0] - p[0]) * r, p[1] + (a[1] - p[1]) * r],
        e = [p[0] + (b[0] - p[0]) * r, p[1] + (b[1] - p[1]) * r];
      out.push([0, 1].map((q) => s[q] * (1 - t) ** 2 + 2 * p[q] * t * (1 - t) + e[q] * t * t));
    }
  });
  return out;
}
/** Uzun kenarları üçgenlerle aynı yerlerden böler, kenar ile yüzey arasında yarık kalmaz. */
function halve(ring, fine) {
  for (let n = 0; n < 7; n++)
    ring = ring.flatMap((a, i) => {
      let b = ring[(i + 1) % ring.length];
      return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 > fine * fine ? [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]] : [a];
    });
  return ring;
}
/**
 * İki yana birden kabuk: outline [z, y] dış hattı, side(z, y) yarı en, lift yüzeyin üstüne kaldırma.
 * wrap: kenar 0..1 oranında ortaya döner (0 gövde kapalı, 1 kenar yok). holes havalandırma delikleri.
 */
export function shell(outline, side, { lift = 0, wrap = 0, holes = [], fine = 0.055, only = 0 } = {}) {
  let line = rounded(outline),
    shape = new Shape();
  line.forEach(([z, y], i) => (i ? shape.lineTo(z, y) : shape.moveTo(z, y)));
  let cuts = holes.map((h) => rounded(h, 0.15));
  for (let h of cuts) {
    let p = new Path();
    h.forEach(([z, y], i) => (i ? p.lineTo(z, y) : p.moveTo(z, y)));
    shape.holes.push(p);
  }
  let flat = new ShapeGeometry(shape),
    at = flat.attributes.position,
    ix = flat.index.array,
    tris = [];
  for (let i = 0; i < ix.length; i += 3) tris.push([0, 1, 2].map((k) => [at.getX(ix[i + k]), at.getY(ix[i + k])]));
  // uzun kenarları böl: kenarın bölünüp bölünmeyeceği yalnız boyuna bağlı olduğundan komşu üçgenler ayrılmaz
  for (let more = true, n = 0; more && n < 7; n++) {
    more = false;
    let next = [];
    for (let t of tris) {
      let mid = [0, 1, 2].map((k) => {
          let a = t[k],
            b = t[(k + 1) % 3];
          return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 > fine * fine ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : null;
        }),
        many = mid.filter(Boolean).length;
      if (!many) {
        next.push(t);
        continue;
      }
      more = true;
      let [A, B, C] = t,
        [ab, bc, ca] = mid;
      if (many === 3) next.push([A, ab, ca], [ab, B, bc], [ca, bc, C], [ab, bc, ca]);
      else if (many === 1) ab ? next.push([A, ab, C], [ab, B, C]) : bc ? next.push([A, B, bc], [A, bc, C]) : next.push([A, B, ca], [ca, B, C]);
      else if (!ab) next.push([ca, bc, C], [A, B, bc], [A, bc, ca]);
      else if (!bc) next.push([A, ab, ca], [ab, B, C], [ab, C, ca]);
      else next.push([ab, B, bc], [A, ab, bc], [A, bc, C]);
    }
    tris = next;
  }
  let pos = [],
    nor = [],
    X = (z, y) => max(0.001, side(z, y) + lift),
    normal = (z, y) => {
      let e = 0.012,
        a = (side(z + e, y) - side(z - e, y)) / (2 * e),
        b = (side(z, y + e) - side(z, y - e)) / (2 * e),
        l = sqrt(1 + a * a + b * b);
      return [1 / l, -b / l, -a / l];
    };
  for (let m of only ? [only] : [1, -1]) {
    for (let t of tris) {
      let turn = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]) > 0,
        order = turn === m > 0 ? [0, 2, 1] : [0, 1, 2];
      for (let k of order) {
        let [z, y] = t[k],
          v = normal(z, y);
        (pos.push(m * X(z, y), y, z), nor.push(m * v[0], v[1], v[2]));
      }
    }
    if (wrap >= 1) continue;
    for (let whole of [line, ...cuts]) {
      let ring = halve(whole, fine);
      let area = ring.reduce((s, p, i) => ((p2) => s + p[0] * p2[1] - p2[0] * p[1])(ring[(i + 1) % ring.length]), 0),
        out = (whole === line ? 1 : -1) * (area > 0 ? 1 : -1),
        deep = whole === line ? wrap : 0.8;
      for (let i = 0; i < ring.length; i++) {
        let a = ring[i],
          b = ring[(i + 1) % ring.length],
          dz = b[0] - a[0],
          dy = b[1] - a[1],
          l = Math.hypot(dz, dy) || 1,
          n = [0, (-dz / l) * out, (dy / l) * out],
          q = [
            [m * X(...a), a[1], a[0]],
            [m * X(...b), b[1], b[0]],
            [m * X(...b) * deep, b[1], b[0]],
            [m * X(...a) * deep, a[1], a[0]],
          ],
          f = [0, 1, 2, 0, 2, 3];
        if (out * m < 0) f.reverse();
        for (let k of f) (pos.push(...q[k]), nor.push(...n));
      }
    }
  }
  let g = new BufferGeometry();
  (g.setAttribute("position", new Float32BufferAttribute(pos, 3)), g.setAttribute("normal", new Float32BufferAttribute(nor, 3)));
  g.setAttribute("uv", new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setIndex(Array.from({ length: pos.length / 3 }, (_, i) => i));
  return g;
}

// Ana grenajın dış hattı: burun, cam altı, depo altı, arka kenar, karın, ön tekerin arkası.
const FAIRING = {
  // dik burunlu, kısa karınlı
  13: [[-0.93, 0.84], [-0.95, 0.93], [-0.84, 1.03], [-0.62, 1.1], [-0.47, 1.09, 1], [-0.42, 0.98], [-0.2, 0.88, 1], [0.0, 0.79], [0.07, 0.68, 1], [-0.04, 0.55], [0.05, 0.42], [0.3, 0.33, 1], [0.2, 0.2], [-0.12, 0.165], [-0.29, 0.22], [-0.345, 0.4], [-0.43, 0.62], [-0.58, 0.74], [-0.76, 0.77]],
  // sivri burunlu, uzun karınlı
  14: [[-1.0, 0.86], [-0.99, 0.91], [-0.86, 1.02], [-0.64, 1.1], [-0.46, 1.09, 1], [-0.41, 0.98], [-0.2, 0.88, 1], [0.0, 0.8], [0.1, 0.72, 1], [0.03, 0.58], [0.12, 0.45], [0.42, 0.33, 1], [0.32, 0.19], [-0.1, 0.16], [-0.29, 0.2], [-0.345, 0.4], [-0.43, 0.61], [-0.6, 0.72], [-0.82, 0.77]],
  // pist motoru: kapalı yüz, arkaya inen geniş yan
  15: [[-1.02, 0.84], [-1.0, 0.92], [-0.86, 1.04], [-0.64, 1.12], [-0.46, 1.11, 1], [-0.4, 0.99], [-0.2, 0.89, 1], [0.02, 0.81], [0.15, 0.71, 1], [0.12, 0.56], [0.2, 0.42], [0.46, 0.31, 1], [0.36, 0.18], [-0.1, 0.155], [-0.29, 0.19], [-0.345, 0.4], [-0.43, 0.61], [-0.6, 0.71], [-0.84, 0.76]],
};
// Havalandırma ağızları
const VENTS = {
  13: [[[-0.3, 0.72], [-0.16, 0.68], [-0.2, 0.46], [-0.27, 0.48]]],
  14: [[[-0.33, 0.7], [-0.25, 0.695], [-0.15, 0.47], [-0.22, 0.46]], [[-0.19, 0.67], [-0.12, 0.665], [-0.04, 0.5], [-0.1, 0.48]]],
  15: [[[-0.33, 0.69], [-0.27, 0.69], [-0.2, 0.46], [-0.26, 0.45]], [[-0.22, 0.68], [-0.16, 0.68], [-0.09, 0.47], [-0.15, 0.46]], [[-0.11, 0.67], [-0.05, 0.67], [0.02, 0.49], [-0.04, 0.48]]],
};
const WIDTH = { 13: 1, 14: 1.02, 15: 1.08 };
const GOLD = 0xd9a93a,
  TYRE = 0x1d1a16, // kahveye çalan siyah mat çizilir (suv.js, polish)
  LEATHER = 0x191612,
  PIT = 0x12100c; // deliklerin içi
/** Tür → hangi kalıp, şerit renkleri, yan yazı ve numara; arms jantın [kol sayısı, biçimi: 1 düz, 2 çift, 3 çatallı], grip kaliper rengi */
const STYLE = {
  7: { form: 13, accent: 0xf3f3ee, line: 0x15171c, word: "RÜZGÂR", ink: "#16181d", number: "7", arms: [6, 1], grip: 0xc8ccd2 },
  9: { form: 14, accent: 0xf5c518, line: 0xf3f3ee, word: "YILDIRIM", ink: "#16181d", number: "24", arms: [5, 2], grip: GOLD },
  10: { form: 14, accent: 0x14161b, line: 0x9aa1a9, word: "KARAYEL", ink: "#e8ecf2", number: "10", arms: [5, 3], grip: GOLD },
  13: { form: 13, accent: 0xd8242a, line: 0x9aa1a9, word: "AKREP 900", ink: "#ffffff", number: "9", arms: [5, 3], grip: GOLD },
  14: { form: 14, accent: 0xf3f3ee, line: 0x15171c, word: "BORA RR", ink: "#14181c", number: "77", arms: [7, 1], grip: 0xd8242a },
  15: { form: 15, accent: 0xf5c518, line: 0xf3f3ee, word: "FIRTINA GP", ink: "#1a1a1a", number: "1", arms: [5, 3], grip: 0xe8ebee },
};
export const hasRaceBody = (t) => !!STYLE[t];

// ---- teker, çatal, gidon
const wheels = {};
/** Yarış tekeri: yuvarlak sırtlı lastik, ince kollu döküm jant, delikli diskler (önde çift, arkada tek) */
function wheelOf(kind, front, u) {
  const key = kind + (front ? "ön" : "arka");
  if (wheels[key]) return wheels[key];
  const bag = new Bag(),
    add = (name, tris, one = 1) => bag.add(name, tris, one),
    W = front ? 0.061 : 0.09, // lastiğin yarı eni
    H = front ? 0.052 : 0.048, // sırtının kabarıklığı
    R = 0.23, // jantın yarıçapı
    B = W * 0.78,
    [n, form] = STYLE[kind].arms,
    arc = Array.from({ length: 11 }, (_, i) => ((i / 5 - 1) * 105 * PI) / 180);
  add("tyre", spin([[-B, R], ...arc.map((q) => [W * sin(q), u - H + H * cos(q)]), [B, R]], 32, true));
  add("rim", spin([[B + 0.002, R + 0.014], [B + 0.006, R + 0.003], [B, R - 0.011], [B * 0.4, R - 0.026], [-B * 0.4, R - 0.026], [-B, R - 0.011], [-B - 0.006, R + 0.003], [-B - 0.002, R + 0.014]], 32));
  // kollar: altı köşe kesitli, kenara doğru incelir
  const ring = (r, w, h, a) => [[-h, -w * 0.5], [0, -w], [h, -w * 0.5], [h, w * 0.5], [0, w], [-h, w * 0.5]].map(([x, t]) => [x, sin(a) * r + cos(a) * t, cos(a) * r - sin(a) * t]),
    arm = (...rings) => {
      const mid = rings.flat().reduce((s, p) => s.map((v, k) => v + p[k] / (rings.length * 6)), [0, 0, 0]);
      add("rim", outward(hull(rings), mid));
    };
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * PI) / n;
    if (form === 1) arm(ring(0.035, 0.026, 0.026, a), ring(0.13, 0.015, 0.018, a), ring(R - 0.022, 0.021, 0.02, a));
    if (form === 2) for (const s of [-1, 1]) arm(ring(0.035, 0.017, 0.026, a + s * 0.3), ring(0.13, 0.011, 0.017, a + s * 0.17), ring(R - 0.022, 0.014, 0.02, a + s * 0.2));
    if (form === 3) {
      arm(ring(0.035, 0.026, 0.026, a), ring(0.135, 0.02, 0.019, a));
      for (const s of [-1, 1]) arm(ring(0.118, 0.012, 0.018, a + s * 0.05), ring(R - 0.022, 0.013, 0.019, a + s * 0.25));
    }
  }
  add("rim", spin([[-0.045, 0.03], [-0.045, 0.052], [0.045, 0.052], [0.045, 0.03]], 16));
  add("dark", spin([[-0.07, 0], [-0.07, 0.022], [0.07, 0.022], [0.07, 0]], 12));
  // diskler
  const [out, hole] = front ? [0.158, 0.1] : [0.11, 0.066],
    x = front ? 0.0685 : 0.064;
  const disc = [
    ...spin([[x + 0.003, out], [x + 0.003, hole]], 28),
    ...spin([[x - 0.003, hole], [x - 0.003, out]], 28),
    ...spin([[x - 0.003, out], [x + 0.003, out]], 28),
  ];
  add("disc", disc, front ? 0 : 1);
  add("seat", spin([[x + 0.004, hole + 0.006], [x + 0.004, hole - 0.012], [x - 0.012, 0.045]], 16), front ? 0 : 1);
  for (let i = 0; i < 26; i++) {
    const a = (i * 2 * PI) / 26,
      r = out - 0.014 - (i % 2) * 0.02 * (front ? 1 : 0.7),
      dot = Array.from({ length: 5 }, (_, k) => ({ p: [x + 0.0036, sin(a) * r + 0.0052 * sin(k * 1.2566), cos(a) * r + 0.0052 * cos(k * 1.2566)], n: [1, 0, 0] }));
    add("dark", [[dot[0], dot[2], dot[1]], [dot[0], dot[3], dot[2]], [dot[0], dot[4], dot[3]]], front ? 0 : 1);
  }
  return (wheels[key] = bag.done());
}
export function raceWheel({ part }, d, kind, front, u, rim) {
  const hues = { tyre: TYRE, rim, dark: PIT, disc: 0xb2b2b2, seat: front ? GOLD : 0x2a2d33 };
  for (const [name, g] of Object.entries(wheelOf(kind, front, u))) part(d, g, hues[name], 0, 0, 0);
}
let clasp = null;
/** Ters çatalın alt yarısı: krom boru, dingil yatağı ve kaliper. lean: çatalın yatıklığı */
export function raceFork({ part, rod }, m, kind, lean) {
  for (const s of [-1, 1]) {
    const at = (h) => [s * 0.098, h, h * lean];
    (rod(m, 0xd5dae0, at(0.03), at(0.33), 0.02), rod(m, 0x24262c, at(-0.036), at(0.085), 0.032));
  }
  if (!clasp) {
    // kaliper: diskin arkasını saran altı cıvatalı blok
    const bag = new Bag(),
      rows = [-0.5, -0.36, 0.36, 0.5].map((q, i) => {
        const a = PI / 2 - 0.42 - q,
          k = i % 3 ? 1 : 0.72;
        return [[0.05, 0.11], [0.05, 0.172], [0.064, 0.18], [0.09, 0.18], [0.104, 0.166], [0.104, 0.122], [0.092, 0.108]].map(([x, r]) => [0.077 + (x - 0.077) * k, cos(a) * r * (0.94 + 0.06 * k), sin(a) * r * (0.94 + 0.06 * k)]);
      }),
      mid = rows.flat().reduce((t, p) => t.map((v, k) => v + p[k] / 28), [0, 0, 0]);
    bag.add("t", outward(hull(rows), mid));
    for (const r of [rows[0], rows[3]]) {
      const n = [0, 0, 0].map((_, k) => r.reduce((t, p) => t + p[k], 0) / 7 - mid[k]),
        l = Math.hypot(...n);
      bag.add("t", outward(r.slice(2).map((p, i) => [r[0], r[i + 1], p].map((q) => ({ p: q, n: n.map((c) => c / l) }))), mid));
    }
    clasp = bag.done().t;
  }
  part(m, clasp, STYLE[kind].grip, 0, 0, 0);
}
/** Maşadan çıkan alçak gidon, kollar ve grenaja bağlı ince aynalar */
export function raceBars({ o, rod, ball, rbox }) {
  rbox(o, 0x2a2d33, 0, 1.012, -0.47, 0.25, 0.026, 0.08);
  for (const s of [-1, 1]) {
    (rod(o, 0x24262c, [s * 0.1, 1.03, -0.478], [s * 0.214, 1.114, -0.521], 0.014),
      rod(o, TYRE, [s * 0.21, 1.116, -0.522], [s * 0.372, 1.116, -0.522], 0.023),
      rod(o, 0xaab3b9, [s * 0.37, 1.116, -0.522], [s * 0.392, 1.116, -0.522], 0.019),
      rod(o, 0xaab3b9, [s * 0.225, 1.12, -0.548], [s * 0.37, 1.108, -0.584], 0.0075),
      rbox(o, 0x1c1e23, s * 0.222, 1.122, -0.53, 0.032, 0.05, 0.056));
    // ayna: dışı siyah, camı arkaya bakar
    (rod(o, 0x1c1e23, [s * 0.15, 1.1, -0.66], [s * 0.3, 1.238, -0.612], 0.011),
      (ball(o, 0x1c1e23, s * 0.345, 1.252, -0.604, 0.09, 0.043, 0.034).rotation.y = s * 0.16),
      (ball(o, 0xb8ccd8, s * 0.345 - s * 0.003, 1.252, -0.578, 0.077, 0.034, 0.014).rotation.y = s * 0.16));
  }
}

/** h oyunun parça yardımcıları: o gövde, kind tür, e boya; rod, rbox, tilt, part, puff… */
export function raceBody(h) {
  let { o, t: kind, e, kit, front, rear, dark, black, tilt, part, rod, rbox, ball, puff, decal, wheel } = h,
    { form: t, accent, line, word, ink, number } = STYLE[kind],
    gp = t === 15,
    carbon = 0x1f2228,
    alloy = 0xb4bac0,
    w = WIDTH[t],
    outline = FAIRING[t],
    nose = outline.filter((p) => p[0] < -0.6),
    tip = min(...nose.map((p) => p[0])),
    add = (hue, g) => part(o, g, hue, 0, 0, 0),
    blob = (hue, x, list, thin, power) => add(hue, puff(list, x, thin, power)),
    /** a'dan b'ye uzanan tornalanmış parça: line [oran, yarıçap] */
    turned = (hue, a, b, line, sides = 18) => {
      let A = new Vector3(...a),
        d = new Vector3(...b).sub(A),
        L = d.length(),
        m = part(o, new LatheGeometry(line.map(([q, r]) => new Vector2(max(r, 1e-4), q * L)), sides), hue, ...a);
      m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.normalize());
    },
    /** Susturucu: konik giriş, dolgun gövde, koyu uç. kit takılıysa siyah gövde, turuncu uç */
    muffler = (a, b, r) => {
      turned(kit ? 0x26262b : 0xb9c0c7, a, b, [[0, r * 0.46], [0.1, r * 0.86], [0.2, r], [0.86, r], [0.87, r * 0.97]]);
      turned(kit ? 0xe1622d : 0x1f2228, a, b, [[0.85, r * 1.02], [0.95, r * 0.98], [1, r * 0.8], [1.005, r * 0.66], [0.97, r * 0.6]]);
      turned(PIT, a, b, [[0.97, r * 0.64], [0.972, 0]]);
      turned(0x8d949c, a, b, [[0.2, r * 1.015], [0.225, r * 1.03], [0.25, r * 1.015]]);
    },
    /** Noktalardan geçen boru */
    tube = (hue, r, list) => add(hue, new TubeGeometry(new CatmullRomCurve3(list.map((p) => new Vector3(...p))), list.length * 4, r, 9));
  // yarı en: yükseklikle değişir, omuz çizgisinde kırılır, burunda yuvarlanıp kapanır
  let side = (z, y) => {
    let shoulder = 0.87 - 0.13 * (z + 0.9),
      x = along([[0.15, 0.085], [0.21, 0.145], [0.34, 0.185], [0.5, 0.2], [0.62, 0.212], [0.8, 0.222], [1.2, 0.222]], y);
    x -= max(0, y - shoulder) * 0.16 + max(0, y - shoulder) ** 2 * 1.5; // omuzun üstü içe yatar
    x -= max(0, shoulder - 0.17 - y) * (y > 0.55 ? 0.16 : 0) * soft(-0.2, -0.5, z);
    // burnun dış hattı içinde kalan yer
    let lead = y > 0.9 ? along([[0.9, tip], [1.03, -0.86], [1.12, -0.6]], y) : along([[0.72, -0.6], [0.77, -0.82], [0.85, tip], [0.9, tip]], y),
      q = clamp((z - lead + 0.004) / 0.5),
      round = sqrt(max(0, 1 - (1 - q) ** 2.3));
    x *= 1 + (round - 1) * soft(0.6, 0.8, y);
    x *= 1 - 0.13 * soft(-0.12, -0.36, z) * soft(0.72, 0.6, y); // tekerin arkasında ön kenar içe kıvrılır
    x *= 1 - 0.1 * soft(0, 0.4, z);
    return max(0.004, x * w);
  };
  let vents = VENTS[t];
  add(e, shell(outline, side, { holes: vents }));
  // deliklerin arkasındaki karanlık ve peteği
  add(PIT, shell([[-0.36, 0.74], [0.04, 0.74], [0.04, 0.43], [-0.32, 0.43]], (z, y) => side(z, y) * 0.8, { wrap: 1, fine: 0.2 }));
  let skin = (hue, list, lift = 0.006) => add(hue, shell(list, side, { lift, wrap: 1 }));
  // karın boyası ve üstündeki ince şerit
  let tail = outline.reduce((a, p) => (p[2] && p[1] < 0.4 ? p : a), [0.4, 0.33]);
  skin(accent, [[-0.325, 0.36, 1], [-0.1, 0.33], [tail[0] - 0.06, tail[1] - 0.005, 1], [tail[0] - 0.12, 0.2], [0.1, 0.182], [-0.12, 0.177], [-0.285, 0.215]]);
  skin(line, [[-0.33, 0.395, 1], [-0.1, 0.362, 1], [tail[0] - 0.09, tail[1] + 0.022, 1], [tail[0] - 0.05, tail[1] + 0.004, 1], [-0.1, 0.343, 1], [-0.325, 0.372, 1]], 0.008);
  // burundan yana inen şimşek şeritler
  if (t === 14) {
    skin(accent, [[-0.9, 0.9, 1], [-0.62, 0.92, 1], [-0.3, 0.83, 1], [0.06, 0.73, 1], [-0.02, 0.75, 1], [-0.32, 0.775, 1], [-0.58, 0.845, 1]]);
    skin(line, [[-0.8, 0.868, 1], [-0.58, 0.83, 1], [-0.34, 0.76, 1], [-0.36, 0.742, 1], [-0.58, 0.8, 1]], 0.007);
    skin(line, [[-0.8, 1.0, 1], [-0.6, 1.045, 1], [-0.46, 1.03, 1], [-0.62, 1.01, 1]], 0.007);
  } else if (t === 15) {
    skin(accent, [[-0.72, 0.985, 1], [-0.45, 0.93, 1], [-0.18, 0.84, 1], [0.1, 0.71, 1], [0.09, 0.62, 1], [-0.02, 0.7, 1], [-0.24, 0.765, 1], [-0.5, 0.86, 1]]);
    skin(line, [[-0.7, 0.95, 1], [-0.5, 0.835, 1], [-0.26, 0.74, 1], [-0.28, 0.72, 1], [-0.52, 0.8, 1]], 0.007);
  } else {
    skin(accent, [[-0.88, 0.95, 1], [-0.64, 0.96, 1], [-0.4, 0.88, 1], [-0.02, 0.76, 1], [0.02, 0.72, 1], [-0.4, 0.84, 1], [-0.64, 0.925, 1]]);
    skin(accent, [[-0.4, 0.7, 1], [-0.33, 0.7, 1], [-0.28, 0.44, 1], [-0.32, 0.44, 1]], 0.007);
    skin(line, [[-0.62, 0.885, 1], [-0.4, 0.815, 1], [-0.06, 0.725, 1], [-0.08, 0.71, 1], [-0.42, 0.79, 1]], 0.007);
  }
  // hava girişi: burnun ortasındaki ağız
  blob(PIT, 0.06, [[tip - 0.008, 0.88], [tip + 0.03, 0.925], [tip + 0.1, 0.9], [tip + 0.08, 0.84], [tip + 0.02, 0.84]], [1, 1], 4);
  if (gp) skin(line, [[-0.965, 0.95, 1], [-0.82, 1.03, 1], [-0.72, 0.99, 1], [-0.78, 0.9, 1], [-0.93, 0.86, 1]], 0.007);
  else {
    // çekik gözler: siyah yuva, içinde beyaz ışık
    skin(PIT, [[tip + 0.03, 0.925, 1], [-0.82, 0.985, 1], [-0.68, 0.98, 1], [-0.78, 0.92, 1], [tip + 0.05, 0.895, 1]], 0.008);
    skin(0xf6f9ff, [[tip + 0.045, 0.925, 1], [-0.82, 0.968, 1], [-0.72, 0.968, 1], [-0.82, 0.945, 1], [tip + 0.055, 0.912, 1]], 0.013);
  }
  // ön cam: burnun üstünden geriye yükselen füme kabarcık
  blob(0x0e141a, 0.135, [[-0.84, 1.03], [-0.68, 1.16], [-0.5, 1.27], [-0.42, 1.27], [-0.44, 1.1], [-0.6, 1.05]], [0.45, 1], 2.4);
  // depo: üstü geniş, dizlerin yeri içe oyuk
  blob(e, 0.2, [[-0.42, 0.92], [-0.35, 1.03], [-0.2, 1.085], [-0.03, 1.05], [0.1, 0.92], [0.14, 0.83], [-0.1, 0.82], [-0.36, 0.86]], [0.85, 0.58], 2.6);
  blob(carbon, 0.15, [[-0.36, 0.9], [0.12, 0.86], [0.2, 0.76], [0.12, 0.6], [-0.3, 0.62]], [1, 0.75], 3);
  (rod(o, 0x8d949c, [0, 1.064, -0.2], [0, 1.096, -0.202], 0.045), rod(o, black, [0, 1.09, -0.2], [0, 1.1, -0.202], 0.03));
  // depo üstü şerit
  add(accent, stripe([[-0.36, 1.04], [-0.27, 1.077], [-0.2, 1.092], [-0.1, 1.082], [0.0, 1.032], [0.07, 0.962]], 0.05));
  // sele ve kalkık kuyruk
  blob(LEATHER, 0.155, [[0.07, 0.87], [0.2, 0.865], [0.4, 0.91], [0.48, 1.0], [0.52, 0.93], [0.42, 0.83], [0.14, 0.8]], [0.6, 0.85]);
  let seat = [[0.3, 0.83, 1], [0.44, 0.96], [0.52, 1.075, 1], [0.7, 1.13], [0.99, 1.165, 1], [1.0, 1.135, 1], [0.84, 1.03], [0.58, 0.9], [0.4, 0.8, 1]],
    seatSide = (z, y) => {
      let mid = 0.82 + (z - 0.3) * 0.46,
        x = 0.135 - 0.085 * soft(0.5, 1.05, z) - abs(y - mid) * 0.36;
      return max(0.02, x);
    };
  add(e, shell(seat, seatSide));
  let rump = (hue, list, lift = 0.006) => add(hue, shell(list, seatSide, { lift, wrap: 1 }));
  rump(accent, [[0.5, 1.02, 1], [0.72, 1.09, 1], [0.95, 1.14, 1], [0.8, 1.06, 1], [0.56, 0.955, 1]]);
  rump(line, [[0.45, 0.925, 1], [0.62, 0.97, 1], [0.84, 1.055, 1], [0.62, 0.945, 1], [0.44, 0.88, 1]], 0.007);
  gp || blob(LEATHER, 0.085, [[0.5, 1.07], [0.6, 1.13], [0.82, 1.17], [0.86, 1.15], [0.66, 1.08]], [0.9, 0.6]);
  tilt(rbox(o, 0xe0281e, 0, 1.146, 0.99, 0.075, 0.028, 0.02), -0.3);
  // kuyruk altı: plaka kolu, plaka ve ince sinyaller
  add(carbon, shell([[0.76, 0.995, 1], [0.93, 1.085], [0.985, 1.0], [1.045, 0.835, 1], [1.02, 0.825, 1], [0.945, 0.955], [0.86, 0.985]], (z, y) => 0.034 - 0.012 * soft(1.0, 0.86, y)));
  tilt(rbox(o, 0xf6f4ea, 0, 0.79, 1.058, 0.2, 0.15, 0.01), -0.34);
  tilt(rbox(o, 0x1f4fb0, -0.086, 0.7915, 1.0625, 0.018, 0.136, 0.006), -0.34);
  // çamurluklar: tekeri yandan da saran ince kabuk
  let guard = (hue, z0, a, b, x, r1, r2) => {
    let arc = [];
    for (let i = 0; i <= 8; i++) arc.push([z0 + sin(a + ((b - a) * i) / 8) * r2, wheel + cos(a + ((b - a) * i) / 8) * r2, 1]);
    for (let i = 8; i >= 0; i--) {
      let q = i / 8,
        r = r2 - (r2 - r1) * sin(PI * clamp(q * 0.9 + 0.05)) ** 0.6;
      arc.push([z0 + sin(a + (b - a) * q) * r, wheel + cos(a + (b - a) * q) * r, 1]);
    }
    add(hue, shell(arc, (z, y) => x - 0.9 * max(0, Math.hypot(z - z0, y - wheel) - r2 + 0.03), { fine: 0.09 }));
  };
  (guard(t === 13 ? carbon : e, -front, -0.95, 0.95, 0.082, 0.255, 0.352), guard(carbon, rear, -1.0, 0.25, 0.1, 0.27, 0.357));
  // motor bloğu ve yan kapakları
  (rbox(o, 0x6d7278, 0, 0.4, 0, 0.3, 0.3, 0.38), turned(0x8c9096, [-0.172, 0.4, 0.06], [0.172, 0.4, 0.06], [[0, 0], [0, 0.085], [0.06, 0.1], [0.94, 0.1], [1, 0.085], [1, 0]]));
  for (let m of [-1, 1]) {
    // salıncak, şasi kirişi, gidon korumaları, ayna kolu
    (rbox(o, alloy, m * 0.118, 0.35, 0.46, 0.045, 0.095, 0.54),
      rod(o, alloy, [m * 0.12, 0.4, 0.3], [m * 0.13, 0.66, 0.16], 0.048),
      rod(o, alloy, [m * 0.13, 0.66, 0.16], [m * 0.14, 0.9, -0.3], 0.042),
      rod(o, dark, [m * 0.1, 0.72, 0.16], [m * 0.07, 0.88, 0.62], 0.02),
      rod(o, dark, [m * 0.095, 0.35, 0.02], [m * 0.239, 0.35, 0.02], 0.02));
    // ayak dayama plakası
    add(alloy, shell([[0.0, 0.4, 1], [0.1, 0.5, 1], [0.17, 0.48, 1], [0.12, 0.34, 1], [0.02, 0.32, 1]], () => 0.17, { only: m, wrap: 0.9 }));
    // sinyal
    gp || (rod(o, dark, [m * 0.025, 0.955, 0.965], [m * 0.1, 0.95, 0.985], 0.007), ball(o, 0xff8a1e, m * 0.122, 0.949, 0.988, 0.03, 0.011, 0.014));
    // burun kanatları
    if (t === 13 || kind < 13) continue; // kanat yalnız en hızlı ikisinde
    let big = gp ? 0.95 : 0.8;
    let wx = side(-0.68, 0.88) * 0.96;
    (tilt(rbox(o, carbon, m * (wx + 0.065 * big), 0.905, -0.69, 0.15 * big, 0.014, 0.12), 0.24),
      tilt(rbox(o, gp ? accent : carbon, m * (wx + 0.135 * big), 0.862, -0.665, 0.014, 0.11 * big, 0.12), 0.24));
    tilt(rbox(o, carbon, m * (wx + 0.06 * big), 0.815, -0.645, 0.14 * big, 0.014, 0.11), 0.24);
    if (gp) (tilt(rbox(o, carbon, m * 0.255, 0.5, -0.3, 0.09, 0.012, 0.13), 0.2), tilt(rbox(o, carbon, m * 0.29, 0.47, -0.3, 0.012, 0.08, 0.13), 0.2));
  }
  // egzozlar: Akrep yanda çift, Bora sağda tek kalın, Fırtına kuyruk altında çift ve altta kısa
  if (t === 13) (muffler([0.15, 0.33, 0.2], [0.21, 0.47, 0.66], 0.05), muffler([0.15, 0.42, 0.18], [0.21, 0.57, 0.62], 0.05), tube(0xb9a88c, 0.027, [[0.08, 0.24, -0.06], [0.13, 0.27, 0.1], [0.15, 0.36, 0.2]]));
  else if (t === 14) (muffler([0.145, 0.28, 0.2], [0.215, 0.52, 0.72], 0.066), tube(0xb9a88c, 0.032, [[0.07, 0.23, -0.04], [0.12, 0.24, 0.08], [0.146, 0.284, 0.21]]));
  else {
    for (let m of [-1, 1]) muffler([m * 0.07, 0.86, 0.5], [m * 0.075, 1.01, 0.96], 0.036);
    muffler([0.14, 0.24, 0.24], [0.19, 0.32, 0.6], 0.045);
  }
  // yarış numaraları ve yan yazılar
  let write = (word, hue, z, y, W, H) => {
    for (let m of [-1, 1]) {
      let x = side(z, y) + 0.016,
        lean = Math.atan((side(z, y + 0.03) - side(z, y - 0.03)) / 0.06),
        turn = Math.atan((side(z + 0.05, y) - side(z - 0.05, y)) / 0.1);
      decal(o, word, hue, W, H, m * x, y, z, m * (PI / 2 + turn), lean);
    }
  };
  o.userData.plate = [0.7905, 1.0642, -0.34];
  o.userData.late = () => {
    write(word, ink, 0.0, 0.262, 0.4, 0.075);
    write(number, "#ffffff", gp ? -0.0 : -0.03, gp ? 0.58 : 0.6, 0.12, 0.12);
  };
}
/** Deponun sırtına serilen şerit: [z, y] noktaları, w yarı eni */
function stripe(list, w) {
  let pos = [],
    idx = [];
  list.forEach(([z, y], i) => {
    for (let k = -2; k <= 2; k++) pos.push((k / 2) * w, y + 0.004 - (k / 2) ** 2 * w * w * 1.6, z);
    if (i) for (let k = 0; k < 4; k++) ((a) => idx.push(a, a + 5, a + 1, a + 1, a + 5, a + 6))((i - 1) * 5 + k);
  });
  let g = new BufferGeometry();
  (g.setIndex(idx), g.setAttribute("position", new Float32BufferAttribute(pos, 3)), g.setAttribute("uv", new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)), g.computeVertexNormals());
  return g;
}
