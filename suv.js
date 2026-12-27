// Zifir V6: neon çizgili siyah spor SUV (araç 16).
// Gövde tek bir kıvrımlı yüzeydir: aşağıdan yukarı yatay kesitler (ROWS) arasında gerilir, sonra far, ızgara, cam gibi
// bölgeler bu yüzeyden kesilir. Çizgiler (krom kemer, neon, kapı aralığı) aynı yüzeyin üstüne serilir. Ön taraf eksi z.
import { AdditiveBlending, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, MeshPhongMaterial, Path, Shape, ShaderMaterial, ShapeGeometry, TorusGeometry } from "./three.module.min.js";

const { sin, cos, asin, acos, min, max, abs, hypot, PI, exp } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)),
  soft = (a, b, v) => ((v = clamp((v - a) / (b - a))), v * v * (3 - 2 * v)),
  bell = (v) => exp(-v * v);

/** Dingilin yarısı, tekerin yarıçapı, tekerin yana uzaklığı */
export const AXLE = 1.41,
  TYRE = 0.345,
  TRACK = 0.835;

// Kesitler: yükseklik, burnun z'si, kuyruğun z'si, yarı en, ön köşenin derinliği, arka köşenin derinliği, köşelerin sertliği
const LOW = [
    [0.15, -1.99, 2.08, 0.87, 0.75, 0.5, 2.7, 4.2],
    [0.22, -2.09, 2.16, 0.905, 0.78, 0.54, 2.7, 4.0],
    [0.32, -2.13, 2.19, 0.915, 0.8, 0.6, 2.6, 3.7],
    [0.43, -2.14, 2.2, 0.92, 0.82, 0.66, 2.6, 3.3],
    [0.54, -2.128, 2.195, 0.93, 0.84, 0.72, 2.5, 3.0],
    [0.64, -2.112, 2.185, 0.94, 0.86, 0.72, 2.45, 2.95],
    [0.74, -2.092, 2.17, 0.948, 0.89, 0.72, 2.4, 2.9],
    [0.81, -2.055, 2.155, 0.946, 0.89, 0.72, 2.4, 2.9],
    [0.87, -1.985, 2.145, 0.94, 0.89, 0.72, 2.35, 2.9],
    [0.925, -1.86, 2.14, 0.928, 0.86, 0.72, 2.3, 2.85],
    [0.968, -1.7, 2.135, 0.912, 0.82, 0.72, 2.3, 2.8],
    [1.0, -1.52, 2.125, 0.896, 0.77, 0.72, 2.3, 2.7],
    [1.022, -1.33, 2.11, 0.88, 0.7, 0.72, 2.3, 2.6],
    [1.038, -1.13, 2.085, 0.868, 0.58, 0.72, 2.3, 2.5],
    [1.048, -0.95, 2.05, 0.854, 0.44, 0.72, 2.3, 2.45],
  ],
  HIGH = [
    [1.03, -0.94, 2.05, 0.855, 0.42, 0.72, 2.3, 2.45],
    [1.12, -0.795, 1.962, 0.826, 0.37, 0.71, 2.35, 2.45],
    [1.2, -0.648, 1.868, 0.795, 0.35, 0.7, 2.4, 2.45],
    [1.28, -0.525, 1.775, 0.763, 0.35, 0.69, 2.45, 2.45],
    [1.35, -0.42, 1.69, 0.735, 0.36, 0.68, 2.5, 2.5],
    [1.41, -0.315, 1.6, 0.71, 0.38, 0.66, 2.6, 2.6],
    [1.455, -0.225, 1.47, 0.688, 0.42, 0.62, 2.7, 2.7],
    [1.492, -0.13, 1.3, 0.66, 0.46, 0.58, 2.7, 2.7],
    [1.52, -0.035, 1.12, 0.615, 0.5, 0.5, 2.6, 2.6],
    [1.54, 0.06, 0.95, 0.52, 0.42, 0.4, 2.5, 2.5],
    [1.551, 0.18, 0.78, 0.34, 0.25, 0.25, 2.4, 2.4],
    [1.556, 0.3, 0.64, 0.12, 0.1, 0.1, 2.3, 2.3],
  ];
/** Satırlar arasında yumuşak geçiş; ters yöne taşma olmaz. Aynı kesit üst üste istendiğinden son hesaplananlar saklanır. */
const kept = new Map();
function row(list, v) {
  let key = v + (list === LOW ? 0 : 100),
    q = kept.get(key);
  if (!q) {
    if (kept.size > 900) kept.clear();
    kept.set(key, (q = between(list, v)));
  }
  return q;
}
function between(list, v) {
  let i = clamp(Math.floor(v), 0, list.length - 2),
    t = v - i,
    [a, b] = [list[i], list[i + 1]],
    p = list[i - 1] || a,
    q = list[i + 2] || b;
  return a.map((_, k) => {
    let d = b[k] - a[k],
      l = i ? a[k] - p[k] : d,
      r = i + 2 < list.length ? q[k] - b[k] : d,
      m = l * d <= 0 ? 0 : (2 * l * d) / (l + d),
      n = r * d <= 0 ? 0 : (2 * r * d) / (r + d);
    return a[k] + m * t + (3 * d - 2 * m - n) * t * t + (m + n - 2 * d) * t * t * t;
  });
}
/** Yandaki kabarıklıklar: çamurluklar, arka omuz, içe çekik kapı altı */
function swell(z, y) {
  let r = min(hypot(z + AXLE, y - TYRE), hypot(z - AXLE, y - TYRE)),
    door = soft(-1.0, -0.7, z) * soft(1.05, 0.75, z);
  return (
    0.02 * soft(0.485, 0.45, r) +
    0.016 * bell((r - 0.4) / 0.24) +
    0.03 * bell((z - 1.38) / 0.5) * bell((y - 0.84) / 0.13) +
    0.012 * bell((z + 1.3) / 0.4) * bell((y - 0.86) / 0.12) -
    door * (0.034 * bell((y - 0.47) / 0.12) - 0.012 * bell((y - 0.33) / 0.06)) -
    0.012 * bell(z / 0.7) * soft(1.0, 0.8, y) +
    0.007 * soft(0.9, 0.925, y) * soft(0.985, 0.95, y) * door
  );
}
/** Kaputun ortası burna doğru daralan V biçiminde kabarıktır. */
const ridge = (z) => 0.2 + clamp((z + 1.95) / 0.95) * 0.36,
  hood = (x, z) => 0.017 * soft(0.05, -0.02, abs(x) - ridge(z)) * soft(-0.9, -1.12, z) * soft(-2.06, -1.8, z) - 0.012 * bell((abs(x) - ridge(z) - 0.1) / 0.06) * soft(-0.95, -1.2, z) * soft(-1.95, -1.6, z);
/** Ön tampondaki oyuk, V'nin çevresindeki kabarık çerçeve, far altındaki kırım: yüzeyden dışarı kaç metre */
const JAW = [[0.17, 0.455], [0.42, 0.5], [0.72, 0.512], [0.82, 0.45], [0.85, 0.3], [0.8, 0.205], [0.1, 0.2], [0.09, 0.27]],
  SHIELD = [[-0.17, 0.72], [0.17, 0.72], [0.02, 0.29], [-0.02, 0.29]];
function sculpt(x, y) {
  let v = x < 0.26 && y < 0.8 && y > 0.2 ? within(SHIELD, x, y) : 1,
    slope = clamp((x - 0.3) / 0.45),
    fold = y - (0.625 - 0.05 * slope);
  return (
    (y < 0.52 && y > 0.195 && x > 0.08 ? -0.03 * soft(0.0, -0.03, within(JAW, x, y)) : 0) +
    0.016 * soft(0.05, 0.02, v) -
    0.008 * bell((v - 0.07) / 0.02) * soft(0.76, 0.7, y) +
    soft(0.24, 0.36, x) * soft(0.84, 0.7, x) * (0.012 * soft(0.03, 0.0, fold) * soft(-0.07, -0.01, fold) - 0.008 * bell((fold - 0.03) / 0.022)) +
    0.012 * bell((y - 0.835) / 0.02) * soft(0.9, 0.7, x)
  );
}
/** Yüzeydeki nokta. u: 0 burun ortası, 1 ön köşenin sonu, 2 arka köşenin başı, 3 kuyruk ortası. */
function at(list, u, v) {
  let [y, zf, zr, w, df, dr, pf, pr] = row(list, v),
    x = w,
    z;
  if (u <= 1) {
    let k = (u * PI) / 2;
    ((x = w * sin(k) ** (2 / pf)), (z = zf + df * (1 - max(0, cos(k)) ** (2 / pf))));
  } else if (u >= 2) {
    let k = ((3 - u) * PI) / 2;
    ((x = w * sin(k) ** (2 / pr)), (z = zr - dr * (1 - max(0, cos(k)) ** (2 / pr))));
  } else z = zf + df + (zr - dr - zf - df) * (u - 1);
  if (list === LOW) {
    x += swell(z, y) * soft(0.45, 0.85, u) * soft(2.6, 2.15, u);
    if (u < 1) {
      y += hood(x, z) * soft(7.6, 9, v) * soft(14, 12.6, v);
      if (y < 0.88) {
        // öne ve biraz yana
        let d = sculpt(x, y) * soft(1, 0.86, u),
          k = x / w;
        ((z -= d * Math.sqrt(1 - k * k * 0.8)), (x += d * k * 0.6));
      }
    }
  }
  return [x, y, z];
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  unit = (a) => {
    let l = hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
function normalAt(list, u, v) {
  let e = 0.012,
    top = list.length - 1,
    du = minus(at(list, min(3, u + e), v), at(list, max(0, u - e), v)),
    dv = minus(at(list, u, min(top, v + e * 3)), at(list, u, max(0, v - e * 3)));
  if (u < e) du[1] = du[2] = 0; // ortadaki dikiş izi görünmesin
  if (u > 3 - e) du[1] = du[2] = 0;
  return unit(cross(dv, du));
}
const vert = (list, u, v) => ({ p: at(list, u, v), n: normalAt(list, u, v), u });

// ---- kesme: üçgenleri bir işlevin sıfır çizgisinden ikiye ayırır, kenar pürüzsüz kalır
const mixV = (a, b, t) => ({ p: a.p.map((q, i) => q + (b.p[i] - q) * t), n: unit(a.n.map((q, i) => q + (b.n[i] - q) * t)), u: a.u + (b.u - a.u) * t });
function cut(tris, f) {
  let inside = [],
    rest = [];
  for (let t of tris) {
    let d = t.map((q) => f(q.p, q.n)),
      neg = d.filter((q) => q < 0).length;
    if (!neg) rest.push(t);
    else if (neg === 3) inside.push(t);
    else {
      let k = neg === 1 ? d.findIndex((q) => q < 0) : d.findIndex((q) => q >= 0),
        [a, b, c] = [t[k], t[(k + 1) % 3], t[(k + 2) % 3]],
        [da, db, dc] = [d[k], d[(k + 1) % 3], d[(k + 2) % 3]],
        ab = mixV(a, b, da / (da - db)),
        ac = mixV(a, c, da / (da - dc)),
        [one, two] = neg === 1 ? [inside, rest] : [rest, inside];
      (one.push([a, ab, ac]), two.push([ab, b, c], [ab, c, ac]));
    }
  }
  return [inside, rest];
}
/** Bölgeyi çokgenle keser. which: yüzeyin hangi yanı, plane: noktanın düzlemdeki yeri */
function region(tris, which, plane, poly) {
  let far = [],
    near = [];
  let xs = poly.map((q) => q[0]),
    ys = poly.map((q) => q[1]),
    [x0, x1, y0, y1] = [min(...xs), max(...xs), min(...ys), max(...ys)],
    close = (t) => {
      // çokgenin kutusuna değmeyen üçgene hiç bakılmaz
      let [a, b, c] = t.map((q) => plane(q.p));
      return max(a[0], b[0], c[0]) > x0 && min(a[0], b[0], c[0]) < x1 && max(a[1], b[1], c[1]) > y0 && min(a[1], b[1], c[1]) < y1;
    };
  for (let t of tris) (which(t) && close(t) ? near : far).push(t);
  let [inside, rest] = cut(near, (p) => within(poly, ...plane(p)));
  return [inside, [...far, ...rest]];
}
/** Çokgene işaretli uzaklık: içeride eksi */
function within(poly, x, y) {
  let d = 1e9,
    s = 1;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    let [ax, ay] = poly[i],
      [bx, by] = poly[j],
      ex = bx - ax,
      ey = by - ay,
      wx = x - ax,
      wy = y - ay,
      t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1));
    d = min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) s = -s;
  }
  return s * Math.sqrt(d);
}
/** Noktalardan geçen yumuşak çizgi; üçüncü elemanı 1 olan köşe keskin kalır */
function curve(list, closed = false, n = 5) {
  let out = [],
    m = list.length;
  for (let i = 0; i < (closed ? m : m - 1); i++) {
    let a = list[i],
      b = list[(i + 1) % m],
      p = a[2] ? a : (closed ? list[(i + m - 1) % m] : list[i - 1]) || a,
      q = b[2] ? b : (closed ? list[(i + 2) % m] : list[i + 2]) || b;
    for (let k = 0; k < n; k++) {
      let t = k / n;
      out.push([0, 1].map((c) => 0.5 * (2 * a[c] + (b[c] - p[c]) * t + (2 * p[c] - 5 * a[c] + 4 * b[c] - q[c]) * t * t + (3 * a[c] - p[c] - 3 * b[c] + q[c]) * t * t * t)));
    }
  }
  if (!closed) out.push(list[m - 1].slice(0, 2));
  return out;
}

// ---- düzlemdeki noktanın yüzeydeki yeri
function level(y) {
  let list = y <= LOW.at(-1)[0] ? LOW : HIGH,
    a = 0,
    b = list.length - 1;
  for (let i = 0; i < 26; i++) {
    let m = (a + b) / 2;
    row(list, m)[0] < y ? (a = m) : (b = m);
  }
  return [list, (a + b) / 2];
}
const end = (list, u, v) => ({ p: at(list, u, v), n: normalAt(list, u, v) }),
  /** önden bakışta (x, y) */
  front = (x, y) => {
    let [list, v] = level(y),
      q = row(list, v);
    return end(list, (asin(clamp(abs(x) / q[3]) ** (q[6] / 2)) * 2) / PI, v);
  },
  /** arkadan bakışta (x, y) */
  rear = (x, y) => {
    let [list, v] = level(y),
      q = row(list, v);
    return end(list, 3 - (asin(clamp(abs(x) / q[3]) ** (q[7] / 2)) * 2) / PI, v);
  },
  /** yandan bakışta (z, y) */
  side = (z, y) => {
    let [list, v] = level(y),
      [, zf, zr, , df, dr, pf, pr] = row(list, v),
      u = z < zf + df ? (acos(clamp((zf + df - z) / df) ** (pf / 2)) * 2) / PI : z > zr - dr ? 3 - (acos(clamp((z - zr + dr) / dr) ** (pr / 2)) * 2) / PI : 1 + (z - zf - df) / (zr - dr - zf - df);
    return end(list, u, v);
  },
  /** üstten bakışta (x, z): kaput */
  above = (x, z) => {
    let a = 0,
      b = LOW.length - 1;
    for (let i = 0; i < 26; i++) {
      let m = (a + b) / 2,
        q = row(LOW, m),
        d = max(0, (q[1] + q[4] - z) / q[4]);
      (abs(x) / q[3]) ** q[6] + d ** q[6] < 1 ? (a = m) : (b = m);
    }
    let q = row(LOW, a);
    return end(LOW, (asin(clamp(abs(x) / q[3]) ** (q[6] / 2)) * 2) / PI, a);
  };

/** Üçgen listelerini renk adına göre toplar; sonunda geometriye çevirir. Hepsi sağ yarıdır, sola aynalanır. */
class Bag {
  constructor() {
    this.kinds = {};
  }
  /** one: 1 yalnız sağ, -1 yalnız sol, 0 iki yan */
  add(kind, tris, one = 0) {
    let k = (this.kinds[kind] ||= { pos: [], nor: [], col: [] });
    for (let m of one ? [one] : [1, -1])
      for (let t of tris)
        for (let q of m > 0 ? t : [t[0], t[2], t[1]]) (k.pos.push(q.p[0] * m, q.p[1], q.p[2]), k.nor.push(q.n[0] * m, q.n[1], q.n[2]), q.c && k.col.push(...q.c));
  }
  done() {
    return Object.fromEntries(
      Object.entries(this.kinds).map(([name, { pos, nor, col }]) => {
        let g = new BufferGeometry();
        (g.setAttribute("position", new Float32BufferAttribute(pos, 3)), g.setAttribute("normal", new Float32BufferAttribute(nor, 3)));
        if (col.length) g.setAttribute("color", new Float32BufferAttribute(col, 3));
        else g.setAttribute("uv", new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
        return [name, g];
      }),
    );
  }
}
/**
 * Yüzeye çizgi serer. line: düzlemdeki noktalar, find: front | rear | side | above,
 * profile: [ortadan uzaklık, yüzeyden yükseklik, renk] sırası.
 */
function lay(line, find, profile, { closed = false, step = 0.04, sink = 0, fade = 0 } = {}) {
  let pts = [];
  for (let i = 0; i < line.length - (closed ? 0 : 1); i++) {
    let a = line[i],
      b = line[(i + 1) % line.length],
      n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 0; k < n; k++) pts.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  if (!closed) pts.push(line.at(-1));
  let spots = pts.map((q) => find(q[0], q[1])),
    m = spots.length,
    dim = [], // ışık çizginin uçlarında yavaşça söner
    long = spots.reduce((s, q, i) => ((dim[i] = i ? s + hypot(...minus(q.p, spots[i - 1].p)) : 0), dim[i]), 0);
  if (fade) dim = dim.map((q) => soft(0, fade, q) * soft(0, fade, long - q));
  let rows = spots.map(({ p, n }, i) => {
      let a = spots[closed ? (i + m - 1) % m : max(0, i - 1)].p,
        b = spots[closed ? (i + 1) % m : min(m - 1, i + 1)].p,
        s = unit(minus(p, a)),
        e = unit(minus(b, p)),
        t = unit([s[0] + e[0], s[1] + e[1], s[2] + e[2]]),
        wide = 1 / max(0.45, t[0] * (hypot(...minus(p, a)) ? s : e)[0] + t[1] * (hypot(...minus(p, a)) ? s : e)[1] + t[2] * (hypot(...minus(p, a)) ? s : e)[2]),
        o = unit(cross(n, t));
      return profile.map(([off, up, c], k) => {
        let l = k ? profile[k - 1] : null,
          r = profile[k + 1],
          tilt = ((r || profile[k])[1] - (l || profile[k])[1]) / ((r || profile[k])[0] - (l || profile[k])[0] || 1);
        if (fade && !closed) c = c.map((q) => q * dim[i]);
        return { p: p.map((q, j) => q + o[j] * off * wide + n[j] * (up - sink)), n: unit(n.map((q, j) => q - o[j] * tilt)), c };
      });
    }),
    out = [];
  for (let i = 0; i < m - (closed ? 0 : 1); i++) {
    let a = rows[i],
      b = rows[(i + 1) % m];
    for (let k = 0; k < profile.length - 1; k++) face(out, a[k], b[k], b[k + 1], a[k + 1]);
  }
  return out;
}
/** Dörtgen; yüzü normallerinin baktığı yana döner */
function face(out, a, b, c, d) {
  for (let t of [[a, b, c], [a, c, d]]) {
    let g = cross(minus(t[1].p, t[0].p), minus(t[2].p, t[0].p)),
      s = g[0] * t[0].n[0] + g[1] * t[0].n[1] + g[2] * t[0].n[2];
    out.push(s < 0 ? [t[0], t[2], t[1]] : t);
  }
}
/** Çokgenin kenarından içeri giren duvar (ızgara, far, egzoz yuvası) */
function wall(line, find, depth) {
  let spots = line.map((q) => find(q[0], q[1])),
    mid = [0, 1, 2].map((k) => spots.reduce((s, q) => s + q.p[k], 0) / spots.length),
    out = [];
  spots.forEach((a, i) => {
    let b = spots[(i + 1) % spots.length],
      n = unit(minus(mid, a.p)),
      down = ({ p, n: m }) => p.map((q, k) => q - m[k] * depth);
    face(out, { p: a.p, n }, { p: b.p, n }, { p: down(b), n }, { p: down(a), n });
  });
  return out;
}
const sunk = (tris, depth) => tris.map((t) => t.map((q) => ({ ...q, p: q.p.map((c, k) => c - q.n[k] * depth) })));
/** Baklava örgü tel: çokgenin içinde kalan çapraz çizgiler */
function mesh(out, poly, find, gap, depth, c = 0.62) {
  let xs = poly.map((q) => q[0]),
    ys = poly.map((q) => q[1]),
    [x0, x1, y0, y1] = [min(...xs), max(...xs), min(...ys), max(...ys)];
  for (let s of [1, -1])
    for (let k = Math.floor((x0 - (y1 - y0) / c) / gap); k * gap < x1 + (y1 - y0) / c; k++) {
      let line = [],
        n = 44,
        put = () => (line.length > 1 && out.push(...lay([line[0], line.at(-1)], find, [[-0.0026, 0], [0, 0.003], [0.0026, 0]], { step: 0.09, sink: depth - 0.004 })), (line = []));
      for (let i = 0; i <= n; i++) {
        let y = y0 + ((y1 - y0) * i) / n,
          x = k * gap + (s * (y - (y0 + y1) / 2)) / c;
        within(poly, x, y) < 0 ? line.push([x, y]) : put();
      }
      put();
    }
}
/** Düz yüzlü parça: noktaları verilen halkaları birbirine bağlar */
function hull(rings, closed = true, smooth = false) {
  let out = [];
  if (smooth) {
    // boyuna yumuşak, enine köşeli
    for (let k = 0; k < rings[0].length - 1; k++) {
      let flat = rings.slice(1).map((r, i) => unit(cross(minus(r[k + 1], rings[i][k]), minus(r[k], rings[i][k + 1])))),
        at = (i) => unit([0, 1, 2].map((c) => (flat[i - 1] || flat[i])[c] + (flat[i] || flat[i - 1])[c]));
      for (let i = 0; i < rings.length - 1; i++) {
        let v = (a, b) => ({ p: rings[a][b], n: at(a) }),
          [a, b, c, d] = [v(i, k), v(i, k + 1), v(i + 1, k + 1), v(i + 1, k)];
        out.push([a, b, c], [a, c, d]);
      }
    }
    return out;
  }
  for (let i = 0; i < rings.length - 1; i++)
    for (let k = 0; k < rings[i].length - (closed ? 0 : 1); k++) {
      let j = (k + 1) % rings[i].length,
        [a, b, c, d] = [rings[i][k], rings[i][j], rings[i + 1][j], rings[i + 1][k]],
        n = unit(cross(minus(c, a), minus(d, b)));
      out.push([a, b, c].map((p) => ({ p, n })), [a, c, d].map((p) => ({ p, n })));
    }
  return out;
}
/** Yüzleri merkezden dışarı baktırır */
const outward = (tris, m) =>
  tris.map((t) => {
    let n = t[0].n,
      s = [0, 1, 2].reduce((q, k) => q + n[k] * (t[0].p[k] + t[1].p[k] + t[2].p[k] - 3 * m[k]), 0);
    return s < 0 ? [t[0], t[2], t[1]].map((q) => ({ ...q, n: n.map((c) => -c) })) : t;
  });
const mirrorX = (line) => line.map(([x, y]) => [-x, y]);

// ---- fotoğraftan ölçülen çizgiler
const ARC = curve([[-0.7, 1.044, 1], [-0.561, 1.149], [-0.369, 1.291], [-0.153, 1.4], [0.04, 1.452], [0.24, 1.474], [0.45, 1.481], [0.76, 1.466], [1.025, 1.424], [1.24, 1.358], [1.352, 1.306], [1.396, 1.25], [1.374, 1.192], [1.29, 1.13], [1.17, 1.1], [0.88, 1.08], [0.4, 1.063], [-0.08, 1.052]], true, 4),
  SCREEN = [[-0.75, 1.07], [0.75, 1.07], [0.735, 1.12], [0.585, 1.43], [0.545, 1.458], [-0.545, 1.458], [-0.585, 1.43], [-0.735, 1.12]],
  HATCH = [[-0.6, 1.088], [0.6, 1.088], [0.66, 1.125], [0.66, 1.2], [0.6, 1.345], [0.55, 1.385], [-0.55, 1.385], [-0.6, 1.345], [-0.66, 1.2], [-0.66, 1.125]],
  LAMP = curve([[0.335, 0.704, 1], [0.6, 0.768], [0.8, 0.822], [0.872, 0.832], [0.893, 0.79], [0.873, 0.71], [0.79, 0.662], [0.7, 0.662], [0.6, 0.684], [0.46, 0.688]], true, 3),
  V = [[-0.172, 0.703], [0.172, 0.703], [0.02, 0.3], [-0.02, 0.3]],
  DUCT = [[0.204, 0.393], [0.67, 0.45], [0.753, 0.285], [0.504, 0.23], [0.095, 0.226]],
  TAIL = curve([[0.346, 0.922, 1], [0.5, 0.94], [0.7, 0.956], [0.83, 0.954], [0.87, 0.915], [0.848, 0.862], [0.76, 0.828], [0.65, 0.816], [0.52, 0.852], [0.4, 0.894]], true, 3),
  PIPES = curve([[0.47, 0.335], [0.74, 0.335], [0.82, 0.3], [0.83, 0.2], [0.78, 0.155], [0.5, 0.152], [0.41, 0.18], [0.4, 0.27]], true, 3),
  GRID = [[-0.37, 0.28], [0.37, 0.28], [0.45, 0.155], [-0.45, 0.155]];
/** Çamurluk ağzı: alttan açık yuvarlak */
const mouth = (z, y) => {
  let d = min(abs(z + AXLE), abs(z - AXLE));
  return (y > TYRE ? hypot(d, y - TYRE) : d) - 0.388;
};
const NEON_LINES = [
  // ortadaki amblem V'nin üst çizgisini böler
  [[[-0.05, 0.692], [-0.152, 0.692]], front], [[[0.05, 0.692], [0.152, 0.692]], front],
  [[[-0.168, 0.668], [0, 0.312], [0.168, 0.668]], front],
];

let model = null;
/** Bütün parçalar bir kez hesaplanır, sonra her araç aynı biçimleri kullanır. */
function build() {
  let bag = new Bag(),
    tris = [];
  for (let [list, steps, A, B, C] of [[LOW, 3, 21, 18, 12], [HIGH, 1.5, 12, 12, 11]]) {
    let us = [];
    for (let i = 0; i < A; i++) us.push(i / A);
    for (let i = 0; i < B; i++) us.push(1 + i / B);
    for (let i = 0; i <= C; i++) us.push(2 + i / C);
    let vs = Array.from({ length: Math.round((list.length - 1) * steps) + 1 }, (_, i) => min(list.length - 1, i / steps)),
      net = vs.map((v) => us.map((u) => vert(list, u, v)));
    for (let j = 0; j < vs.length - 1; j++)
      for (let i = 0; i < us.length - 1; i++) {
        let [a, b, c, d] = [net[j][i], net[j][i + 1], net[j + 1][i + 1], net[j + 1][i]];
        tris.push([a, c, b], [a, d, c]);
      }
    if (list === HIGH) {
      // tavanın ortası
      let last = net.at(-1);
      for (let i = 0; i < us.length - 1; i++) {
        let mid = (q) => ({ p: [0, q.p[1], q.p[2]], n: [0, 1, 0], u: 1 });
        tris.push([last[i], mid(last[i]), last[i + 1]], [last[i + 1], mid(last[i]), mid(last[i + 1])]);
      }
    }
  }
  tris = tris.map((t) => {
    // yüz, normalinin baktığı yana dönsün
    let g = cross(minus(t[1].p, t[0].p), minus(t[2].p, t[0].p)),
      n = t[0].n;
    return g[0] * n[0] + g[1] * n[1] + g[2] * n[2] < 0 ? [t[0], t[2], t[1]] : t;
  });
  let ahead = (t) => t[0].u < 1.01 && t[1].u < 1.01 && t[2].u < 1.01,
    behind = (t) => t[0].u > 1.99 && t[1].u > 1.99 && t[2].u > 1.99,
    xy = (p) => [p[0], p[1]],
    zy = (p) => [p[2], p[1]],
    any = () => true,
    piece,
    take = (which, plane, poly) => (([piece, tris] = region(tris, which, plane, poly)), piece);
  // çamurluk ağızları
  [, tris] = cut(tris, (p) => (p[0] < 0.6 ? 1 : mouth(p[2], p[1])));
  // yan camlar ve aradaki direkler
  let panes = take((t) => t.some((q) => q.u > 0.3 && q.u < 2.8), zy, ARC),
    pillar = (p) => {
      let b = p[2] - (0.36 + (p[1] - 1.05) * 0.19), // B direği hafif yatık
        c = p[2] - (1.135 - (p[1] - 1.1) * 0.16);
      return min(abs(b) - 0.075, abs(c) - 0.019);
    };
  // ince direkler tek seferde kaçmasın diye önce ortalarından kesilir
  for (let f of [(p) => p[2] - (0.36 + (p[1] - 1.05) * 0.19), (p) => p[2] - (1.135 - (p[1] - 1.1) * 0.16)]) panes = cut(panes, f).flat();
  let [posts, clear] = cut(panes, pillar);
  bag.add("dark", posts);
  let glass = [...clear, ...take(ahead, xy, SCREEN), ...take(behind, xy, HATCH)];
  bag.add("glass", glass);
  // cam tavan
  let roof = take((t) => t.every((q) => q.p[1] > 1.45), (p) => [p[0], p[2]], [[-0.53, 0.06], [0.53, 0.06], [0.53, 0.98], [-0.53, 0.98]]);
  bag.add("gloss", roof);
  // farlar, ızgara, hava girişleri, stoplar, egzoz yuvaları
  bag.add("lamp", sunk(take(ahead, xy, LAMP), 0.02));
  bag.add("dark", wall(LAMP, front, 0.022));
  bag.add("dark", sunk(take(ahead, xy, V), 0.05));
  bag.add("dark", wall(V, front2, 0.052), 1);
  bag.add("dark", sunk(take(ahead, xy, DUCT), 0.06));
  bag.add("dark", wall(DUCT, front, 0.062));
  let wire = [];
  mesh(wire, V, front2, 0.052, 0.05);
  bag.add("wire", wire, 1);
  mesh((wire = []), DUCT, front, 0.06, 0.06);
  bag.add("wire", wire);
  bag.add("stop", sunk(take(behind, xy, TAIL), 0.008));
  bag.add("dark", sunk(take(behind, xy, PIPES), 0.05));
  bag.add("dark", wall(PIPES, rear, 0.052));
  bag.add("matte", sunk(take(behind, xy, GRID), 0.03));
  bag.add("paint", lay(PIPES, rear, [[-0.014, 0], [0, 0.012], [0.014, 0]], { closed: true, step: 0.08 }));
  bag.add("paint", lay([[0.42, 0.155], [0.36, 0.29], [0, 0.29]], rear, [[-0.014, 0], [0, 0.012], [0.014, 0]], { step: 0.08 }));
  bag.add("dark", sunk(take((t) => ahead(t) && t[0].p[1] > 0.88, (p) => [p[0], p[2]], [[0.33, -1.3], [0.4, -1.26], [0.36, -1.56], [0.26, -1.74], [0.235, -1.72]]), 0.012));
  // kaputun yan aralığı: kıvrım sert olduğundan üstüne serilmez, yüzeyin kendisinden kesilir
  {
    let edge = (z) => 0.8 + 0.017 * soft(-1.69, -1.35, z) - 0.02 * soft(-1.15, -0.9, z),
      near = [],
      far = [],
      slit;
    for (let t of tris) (t.every((q) => q.p[1] > 0.875 && q.p[1] < 1.05 && q.p[2] < -0.8) ? near : far).push(t);
    let [inner, outer] = cut(near, (p) => p[0] - edge(p[2]));
    [slit, outer] = cut(outer, (p) => p[0] - edge(p[2]) - 0.007);
    (bag.add("gap", slit), (tris = [...far, ...inner, ...outer]));
  }
  // alt dudaklar mat siyah, gerisi boya
  let skirt;
  [skirt, tris] = cut(tris, (p) => p[1] - 0.2);
  bag.add("matte", skirt);
  bag.add("paint", tris);
  // cam açıkken görünen iç yüz: tavan ve direklerin tersi
  bag.add("lining", [...tris, ...posts, ...roof].filter((t) => t.every((q) => q.p[1] > 1.05)).map((t) => [t[0], t[2], t[1]].map((q) => ({ p: q.p.map((c, k) => c - q.n[k] * 0.012), n: q.n.map((c) => -c) }))));

  // gövde ile cam arasındaki dar oluk: cam altı ızgarası, kemer altı
  {
    let rim = Array.from({ length: 41 }, (_, i) => [at(LOW, (i * 3) / 40, LOW.length - 1), at(HIGH, (i * 3) / 40, 0.12)]),
      out = [];
    for (let i = 0; i < 40; i++) face(out, ...[rim[i][0], rim[i + 1][0], rim[i + 1][1], rim[i][1]].map((p) => ({ p, n: [0, 1, 0] })));
    bag.add("dark", out);
  }
  // ---- krom kemer, kapı ve kapak aralıkları
  let bead = (w, h) => [[-w, 0], [-w * 0.6, h * 0.85], [w * 0.6, h * 0.85], [w, 0]],
    gap = (line, find, one = 0, w = 0.0045, up = 0.0045) => bag.add("gap", lay(line, find, [[-w, up], [w, up]], { step: 0.03 }), one);
  bag.add("chrome", lay(ARC, side, bead(0.0125, 0.012), { closed: true, step: 0.06 }));
  gap(curve([[-0.735, 1.0], [-0.755, 0.85], [-0.745, 0.6], [-0.735, 0.3], [-0.72, 0.245]]), side);
  gap(curve([[0.345, 1.045], [0.3, 0.85], [0.275, 0.6], [0.27, 0.245]]), side);
  gap(curve([[1.36, 1.1], [1.355, 0.98], [1.32, 0.82], [1.18, 0.66]]), side);
  gap([[-0.72, 0.245], [0.95, 0.245]], side);
  gap(curve([[0.676, 1.05], [0.68, 0.95], [0.675, 0.7], [0.665, 0.52], [0.62, 0.47], [0.4, 0.463], [0, 0.462]]), rear);
  gap(curve([[1.27, 0.93], [1.45, 0.93], [1.49, 0.89], [1.49, 0.8], [1.45, 0.765], [1.31, 0.765], [1.26, 0.8], [1.25, 0.88]], true).concat([[1.27, 0.93]]), side, -1, 0.0035);
  // kaput kenarı
  gap(curve([[0, 0.812], [0.35, 0.818], [0.62, 0.842], [0.8, 0.88]]), front);
  // bagaj kapağındaki parlak kırım ve arka tampon omuzu
  bag.add("paint", lay(curve([[0, 0.71], [0.45, 0.71], [0.78, 0.712]]), rear, [[-0.012, 0], [0, 0.009], [0.02, 0]], { step: 0.08 }));
  bag.add("paint", lay(curve([[0, 0.375], [0.4, 0.375], [0.62, 0.38], [0.8, 0.44]]), rear, [[-0.014, 0], [0, 0.016], [0.026, 0]], { step: 0.08 }));

  // ---- neon: parlak çekirdek ve çevresine yayılan ışık
  let NEAR = [1, 0.62, 0.52],
    EDGE = [1, 0.1, 0.05],
    OFF = [0, 0, 0],
    HALO = [1, 1, 1],
    DIM = [0.55, 0.55, 0.55],
    neon = (line, find, one, closed = false) => {
      bag.add("neon", lay(line, find, [[-0.011, 0.002, EDGE], [-0.005, 0.011, EDGE], [0, 0.014, NEAR], [0.005, 0.011, EDGE], [0.011, 0.002, EDGE]], { closed, step: 0.05 }), one);
      bag.add("halo", lay(line, find, [[-0.06, 0.012, OFF], [-0.022, 0.014, DIM], [0, 0.017, HALO], [0.022, 0.014, DIM], [0.06, 0.012, OFF]], { closed, step: closed ? 0.05 : 0.02, fade: 0.05 }), one);
    };
  for (let [line] of NEON_LINES) neon(line, front2, 1);
  neon(DUCT, front, 0, true);

  // ---- farlar: turuncu ışık çizgisi, mercek, çerçeve
  let AMBER = [1, 0.13, 0.0],
    HOT = [1, 0.36, 0.035],
    brow = curve([[0.365, 0.704], [0.6, 0.755], [0.79, 0.806], [0.85, 0.814]]);
  bag.add("lit", lay(brow, front, [[-0.017, -0.002, AMBER], [-0.006, 0.004, AMBER], [0.001, 0.005, HOT], [0.008, 0.004, AMBER], [0.014, -0.002, AMBER]], { step: 0.04 }));
  bag.add("glare", lay(brow, front, [[-0.05, 0.01, OFF], [0, 0.012, [0.75, 0.3, 0.0]], [0.05, 0.01, OFF]], { step: 0.03, fade: 0.06 }));
  bag.add("silver", lay(curve([[0.868, 0.725], [0.845, 0.692], [0.79, 0.674], [0.7, 0.674], [0.6, 0.694], [0.42, 0.7]]), front, bead(0.0055, 0.006), { step: 0.05, sink: 0.008 }));
  for (let [x, y, r] of [[0.735, 0.728, 0.042], [0.635, 0.722, 0.026]]) {
    let ring = Array.from({ length: 16 }, (_, i) => [x + r * cos((i * PI) / 8), y + r * sin((i * PI) / 8)]);
    bag.add("silver", lay(ring, front, bead(0.006, 0.012), { closed: true, step: 0.09, sink: 0.014 }));
    let c = front(x, y),
      rim = ring.map((q) => front(q[0], q[1]));
    bag.add("lens", outward(rim.map((q, i) => [{ p: c.p.map((s, k) => s + c.n[k] * 0.006), n: c.n }, ...[q, rim[(i + 1) % 16]].map((s) => ({ p: s.p.map((d, k) => d - s.n[k] * 0.012), n: unit(s.n.map((d, k) => d + (s.p[k] - c.p[k]) * 12)) }))]), [0, 0.7, 0]));
  }

  // ---- stoplar: ince kırmızı çerçeve, altta parlak bant, ortada gri cam
  let RED = [0.95, 0.03, 0.02],
    WINE = [0.42, 0.01, 0.01];
  bag.add("lit", lay(TAIL.map(([x, y]) => [0.61 + (x - 0.61) * 0.93, 0.887 + (y - 0.887) * 0.88]), rear, [[-0.006, 0, WINE], [0, 0.003, RED], [0.006, 0, WINE]], { closed: true, step: 0.06 }));
  bag.add("lit", lay(curve([[0.44, 0.888], [0.54, 0.858], [0.65, 0.833], [0.76, 0.845], [0.835, 0.872]]), rear, [[-0.016, 0, WINE], [0, 0.004, [1, 0.09, 0.05]], [0.013, 0, WINE]], { step: 0.05 }));
  bag.add("smoke", lay([[0.56, 0.913], [0.82, 0.915]], rear, [[-0.014, 0.001], [0.014, 0.001]], { step: 0.05 }));
  bag.add("lit", lay([[0.45, 0.352], [0.71, 0.354]], rear, [[-0.011, 0.012, [0.8, 0.02, 0.01]], [0.011, 0.012, [1, 0.05, 0.03]]], { step: 0.05 }));

  // fren lambası: stopların bandı ve kanatçıktaki üçüncü lamba
  bag.add("brake", lay(curve([[0.42, 0.9], [0.54, 0.864], [0.65, 0.842], [0.76, 0.852], [0.842, 0.885]]), rear, [[-0.03, 0.006], [0.028, 0.008]], { step: 0.05 }));
  bag.add("brake", (() => {
    let out = [];
    face(out, ...[[0, 1.402], [0.18, 1.4], [0.18, 1.386], [0, 1.388]].map(([x, y]) => ({ p: [x, y, 1.744], n: [0, 0, 1] })));
    return out;
  })());

  // ---- ön dudak (kanatçık) ve neonu
  let lip = [];
  for (let i = 0; i <= 26; i++) {
    let u = (i / 26) * 0.93,
      { p } = end(LOW, u, 0),
      n = unit([p[0] * 0.8, 0, -abs(p[2]) * 0.9 * (1 - u * 0.75)]),
      rise = 0.028 * soft(0.62, 0.93, u),
      out = 0.105 - 0.03 * u;
    lip.push([[p[0] * 0.97, 0.175, p[2] + 0.05], [p[0] + n[0] * out, 0.152 + rise, p[2] + n[2] * out], [p[0] + n[0] * (out + 0.004), 0.134 + rise, p[2] + n[2] * (out + 0.004)], [p[0] * 0.97, 0.13, p[2] + 0.06]]);
  }
  bag.add("dark", outward(hull(lip, false), [0, 0.15, -1.4]));
  let edge = lip.filter((q) => q[1][0] < 0.78).map((q) => q[1]),
    glowStrip = (pts, push, one) => {
      let core = [],
        halo = [];
      for (let i = 0; i < pts.length - 1; i++) {
        let [a, b] = [pts[i], pts[i + 1]],
          s = (p, up, away, c) => ({ p: [p[0] + push[0] * away, p[1] + up, p[2] + push[2] * away], n: push, c });
        for (let [u0, u1, c0, c1] of [[-0.027, -0.019, EDGE, EDGE], [-0.019, -0.012, EDGE, NEAR], [-0.012, -0.005, NEAR, EDGE], [-0.005, 0.003, EDGE, EDGE]]) face(core, s(a, u0, 0.008, c0), s(b, u0, 0.008, c0), s(b, u1, 0.008, c1), s(a, u1, 0.008, c1));
        for (let [u0, u1, c0, c1] of [[-0.05, -0.027, OFF, DIM], [0.003, 0.035, DIM, OFF]]) face(halo, s(a, u0, 0.013, c0), s(b, u0, 0.013, c0), s(b, u1, 0.013, c1), s(a, u1, 0.013, c1));
      }
      (bag.add("neon", core, one), bag.add("halo", halo, one));
    };
  glowStrip(edge, [0, 0, -1], 0);

  // ---- marşpiyel ve altındaki neon
  let sill = [[0.8, 0.262], [0.918, 0.25], [0.965, 0.186], [0.965, 0.155], [0.8, 0.14]],
    rings = [[-0.985, 0.93], [-0.93, 1], [0.93, 1], [0.985, 0.95]].map(([z, k]) => sill.map(([x, y]) => [0.8 + (x - 0.8) * k, y, z]));
  bag.add("dark", outward([...hull(rings)], [0.85, 0.2, 0]));
  glowStrip([-0.93, -0.5, 0, 0.5, 0.93].map((z) => [0.965, 0.158, z]), [1, 0, 0], 0);

  // ---- çamurluk ağzının iç kenarı, kemeri ve tekerlek boşluğu
  for (let z of [-AXLE, AXLE]) {
    let arc = [];
    for (let i = 0; i <= 26; i++) {
      let k = -0.32 + ((PI + 0.64) * i) / 26;
      arc.push([z + 0.388 * cos(k), TYRE + 0.388 * sin(k)]);
    }
    let edgeY = (q) => [q[0], max(0.16, q[1])],
      line = arc.map(edgeY);
    bag.add("gloss", lay(line, side, [[-0.012, -0.004], [0, 0.012], [0.034, 0.013], [0.05, 0]], { step: 0.2 }));
    bag.add("gloss", lay(line, side, [[0.012, -0.004], [0, 0.012], [-0.034, 0.013], [-0.05, 0]], { step: 0.2 }).slice(0, 0));
    let tub = line.map((q) => {
      let { p } = side(q[0], q[1]);
      return [[p[0] + 0.004, p[1], p[2]], [0.52, p[1], p[2]]];
    });
    bag.add("dark", outward(hull(tub, false), [0.75, 3, z]).map((t) => {
      // içeri baksın
      let n = unit([0, TYRE - t[0].p[1], z - t[0].p[2]]),
        g = cross(minus(t[1].p, t[0].p), minus(t[2].p, t[0].p)),
        s = g[1] * n[1] + g[2] * n[2];
      return (s < 0 ? [t[0], t[2], t[1]] : t).map((q) => ({ ...q, n }));
    }));
    bag.add("dark", hull([line.map((q) => [0.52, q[1], q[0]]), line.map(() => [0.52, 0.16, z])], false).map((t) => {
      let g = cross(minus(t[1].p, t[0].p), minus(t[2].p, t[0].p));
      return (g[0] < 0 ? [t[0], t[2], t[1]] : t).map((q) => ({ ...q, n: [1, 0, 0] }));
    }));
  }

  // ---- tavan arkası kanatçığı
  let wing = [];
  for (let i = 0; i <= 10; i++) {
    let x = (i / 10) * 0.6,
      back = 1.735 - 0.16 * (x / 0.6) ** 2.6,
      y = 1.418 - 0.025 * (x / 0.6) ** 2;
    wing.push([[x, y + 0.056, 1.36 - 0.05 * (x / 0.6) ** 2], [x, y + 0.044, 1.52 - 0.1 * (x / 0.6) ** 2], [x, y + 0.01, back], [x, y - 0.012, back + 0.004], [x, y - 0.085, back - 0.1]]);
  }
  bag.add("paint", outward(hull(wing, false, true), [0, 1.42, 1.55]));
  bag.add("paint", outward(hull([wing.at(-1), wing.at(-1).map(() => [0.6, 1.39, 1.45])], false), [0.3, 1.4, 1.5]));
  bag.add("lit", [[0, 0.17]].flatMap(([a, b]) => {
    let out = [];
    face(out, ...[[a, 1.4], [b, 1.399], [b, 1.388], [a, 1.389]].map(([x, y]) => ({ p: [x, y, 1.741], n: [0, 0, 1], c: [0.35, 0.01, 0.01] })));
    return out;
  }));
  return bag.done();
}
/** V ızgara ortayı geçtiği için eksi x'i de tanıyan önden bakış */
function front2(x, y) {
  let q = front(x, y);
  return x < 0 ? { p: [-q.p[0], q.p[1], q.p[2]], n: [-q.n[0], q.n[1], q.n[2]] } : q;
}

// ---- malzemeler
const neonMats = new Map(),
  litMat = new MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  haloMats = new Map();
/** Neon çekirdeği; renk değişirse çizginin ortası yine açık kalır */
function neonMat(hex) {
  if (!neonMats.has(hex)) {
    let m = new MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
      c = new Color(hex);
    m.onBeforeCompile = (s) => {
      s.uniforms.hue = { value: c };
      s.fragmentShader = "uniform vec3 hue;\n" + s.fragmentShader.replace("#include <color_fragment>", "diffuseColor.rgb=mix(hue,vec3(1.),smoothstep(.1,.62,vColor.g)*.5);");
    };
    m.customProgramCacheKey = () => "suvneon";
    neonMats.set(hex, m);
  }
  return neonMats.get(hex);
}
function haloMat(hex) {
  if (!haloMats.has(hex))
    haloMats.set(
      hex,
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { hue: { value: new Color(hex) } },
        vertexShader: "attribute vec3 color;varying vec3 c;void main(){c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: "uniform vec3 hue;varying vec3 c;void main(){gl_FragColor=vec4(hue*c*c*.7,1.);\n#include <colorspace_fragment>\n}",
      }),
    );
  return haloMats.get(hex);
}
/** Koyu film kaplı cam: içi belli belirsiz görünür */
export const tintMat = new MeshPhongMaterial({ color: 0x06080a, transparent: true, opacity: 0.74, shininess: 160, specular: 0x9fb0c0, depthWrite: false });

export const NEON_RED = "#ff1408";
const HUES = { gloss: 0x0a0b0e, glass: 3425873, lamp: 0x24262b, dark: 0x0b0905, matte: 0x1a1712, wire: 0x4a4038, stop: 0x5c0709, chrome: 0xf4f6f8, silver: 0xc9ced4, lens: 0x59636e, smoke: 0x55585e, gap: 0x030302 };
/**
 * Gövdeyi kurar. h: { o, part, rbox, rod, ball, box, block, seated, STEEL, bake sonrası için late }
 * open: içi görünen araçta { people, glass, room, folk }
 */
export function suvBody(h, paint, open, neon) {
  let { o, part, rbox, rod, ball, box, block, seated } = h;
  model ||= build();
  for (let [name, g] of Object.entries(model)) {
    if (name === "glass" && open) open.glass.push(g.clone());
    else if (name === "paint") part(o, g, paint, 0, 0, 0);
    else if (HUES[name] !== undefined) part(o, g, HUES[name], 0, 0, 0);
  }
  box(o, 0x0b0905, 0, 0.17, 0, 1.5, 0.03, 3.9);
  let black = HUES.gloss,
    matte = HUES.matte;
  part(o, FIN, black, 0, 0, 0);
  for (let q of [-1, 1]) {
    // ayna: kol, kabuk, altında ince parlak çizgi, arkasında cam
    (rod(o, black, [q * 0.84, 1.045, -0.5], [q * 0.98, 1.075, -0.47], 0.022), ball(o, paint, q * 1.02, 1.118, -0.47, 0.118, 0.068, 0.092));
    (ball(o, 0x1c2024, q * 1.02, 1.118, -0.392, 0.104, 0.058, 0.02), rod(o, 0xd5d9de, [q * 0.93, 1.082, -0.545], [q * 1.11, 1.092, -0.515], 0.004));
    // kapı kolları
    for (let [z, y] of [[0.14, 0.892], [1.14, 0.94]]) {
      let { p } = side(z, y);
      (rbox(o, 0x050503, q * (p[0] - 0.004), y - 0.012, z, 0.02, 0.05, 0.16), rbox(o, paint, q * (p[0] + 0.016), y, z, 0.022, 0.026, 0.21));
    }
    // ön çamurluktaki hava çıkışı
    let v = [[-0.79, 0.79], [-0.95, 0.775], [-0.84, 0.59], [-0.8, 0.585]].map(([z, y]) => side(z, y).p);
    (rod(o, 0x050503, [q * (v[0][0] + 0.001), v[0][1], v[0][2]], [q * (v[1][0] + 0.001), v[1][1], v[1][2]], 0.012), rod(o, 0x050503, [q * (v[1][0] + 0.001), v[1][1], v[1][2]], [q * (v[2][0] + 0.001), v[2][1], v[2][2]], 0.01));
    // dört egzoz ucu
    for (let x of [0.535, 0.677]) {
      let z = rear(0.606, 0.236).p[2] + 0.006;
      (part(o, pipeTube, 0xe9e4dc, q * x, 0.236, z - 0.07), part(o, pipeHole, 0x040403, q * x, 0.236, z - 0.004), part(o, pipeRing, 0xfaf4ea, q * x, 0.236, z));
    }
    rod(o, black, [q * 0.52, 1.075, -0.965 + 0.13], [q * 0.06, 1.082, -0.905], 0.008);
  }
  // difüzör yüzgeçleri, arka silecek, köpekbalığı anten
  for (let x of [-0.19, 0, 0.19]) rbox(o, 0x2a2b30, x, 0.21, 2.15, 0.014, 0.1, 0.07);
  (rod(o, black, [0.0, 1.1, 2.0], [-0.44, 1.115, 1.955], 0.011), rbox(o, black, -0.02, 1.095, 2.01, 0.09, 0.03, 0.04));
  if (open) {
    // koltuklar, göğüs, direksiyon ve içindekiler
    open.room.push(model.liningRoom ||= tinted(model.lining, 0x0c0c0e));
    open.room.push(block(1.56, 0.02, 2.6, 0, 1.0, 0.45, 0x0d0d0f), block(1.4, 0.1, 0.3, 0, 1.04, -0.55, 0x17181b));
    for (let x of [-0.37, 0.37]) (open.room.push(block(0.46, 0.4, 0.12, x, 1.08, 0.33, 0x1b1c20), block(0.24, 0.15, 0.09, x, 1.34, 0.36, 0x1b1c20)), open.room.push(block(0.5, 0.34, 0.12, x, 1.08, 1.28, 0x1b1c20), block(0.22, 0.12, 0.08, x, 1.3, 1.3, 0x1b1c20)));
    for (let [q, x, z] of open.people) open.folk.push(...seated({ ...q, size: 0.94 }).map((g) => g.translate(x, 0.6, z + 0.16)));
  }
  // bake sonrası: ışıklı parçalar ve amblemler
  return () => {
    let glow = (g, m, order = 0) => {
      let q = new Mesh(g.clone(), m);
      ((q.userData.noShadow = true), (q.renderOrder = order), o.add(q));
    };
    (glow(model.neon, neonMat(neon || NEON_RED)), glow(model.lit, litMat), glow(model.halo, haloMat(neon || NEON_RED), 4), glow(model.glare, haloMat("#ffffff"), 4));
    badges(o, h.decal);
  };
}
/** Frene basınca yanan parçalar */
export const brakeShape = () => (model ||= build()).brake.clone();
/** Köpekbalığı yüzgeci anten */
const FIN = (() => {
  let bag = new Bag(),
    rib = [[1.05, 1.512, 0.002], [1.17, 1.553, 0.006], [1.215, 1.56, 0.004], [1.235, 1.5, 0.016], [1.05, 1.5, 0.02]];
  bag.add("t", outward([[0, 1, 4], [1, 3, 4], [1, 2, 3]].map((t) => t.map((k) => ({ p: [rib[k][2], rib[k][1], rib[k][0]], n: [1, 0.2, 0] }))), [-1, 1.5, 1.15]));
  return bag.done().t;
})();
const pipeRing = new TorusGeometry(0.058, 0.009, 6, 22),
  pipeTube = new CylinderGeometry(0.063, 0.063, 0.14, 22, 1, true).rotateX(PI / 2),
  pipeHole = new CylinderGeometry(0.056, 0.056, 0.004, 22).rotateX(PI / 2);
function tinted(g, hex) {
  let c = new Color(hex),
    q = g.clone(),
    n = q.attributes.position.count,
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  q.setAttribute("color", new Float32BufferAttribute(a, 3));
  return q;
}
/** Kendi amblemi: gümüş halkada kırmızı-siyah Z. Yanda beyaz üçgende alev. */
function badges(o, decal) {
  let f = front(0, 0.69).p,
    r = rear(0, 0.95).p;
  decal(o, "ring", 0.108, 0.108, 0, 0.69, f[2] - 0.022, PI, -0.04);
  decal(o, "ring", 0.115, 0.115, 0, 0.95, r[2] + 0.012, 0, 0.03);
  for (let q of [-1, 1]) {
    let p = side(-0.93, 0.872).p;
    decal(o, "flame", 0.1, 0.1, q * (p[0] + 0.006), 0.872, -0.93, (q * PI) / 2 + q * 0.03, 0);
  }
}
/** Amblemlerin çizimi */
export function drawBadge(c, kind, S) {
  c.clearRect(0, 0, S, S);
  c.translate(S / 2, S / 2);
  if (kind === "ring") {
    let disc = (r, fill) => (c.beginPath(), c.arc(0, 0, r * S, 0, 7), (c.fillStyle = fill), c.fill()),
      shine = c.createLinearGradient(0, -S / 2, 0, S / 2);
    (shine.addColorStop(0, "#ffffff"), shine.addColorStop(0.5, "#aeb4bc"), shine.addColorStop(1, "#eceff2"));
    (disc(0.49, shine), disc(0.4, "#0d0e11"));
    (c.save(), c.beginPath(), c.arc(0, 0, 0.375 * S, 0, 7), c.clip(), (c.fillStyle = "#b3121a"), c.beginPath(), c.moveTo(-S, S), c.lineTo(S, -S), c.lineTo(S, S), c.fill(), c.restore());
    c.fillStyle = "#f5f6f8";
    c.beginPath();
    for (let [x, y] of [[-0.21, -0.24], [0.24, -0.24], [0.24, -0.15], [-0.03, 0.14], [0.22, 0.14], [0.17, 0.24], [-0.25, 0.24], [-0.25, 0.15], [0.02, -0.14], [-0.26, -0.14]]) c.lineTo(x * S, y * S);
    c.fill();
  } else {
    ((c.fillStyle = "#f6f7f8"), c.beginPath(), c.moveTo(0, -0.46 * S), c.lineTo(0.48 * S, 0.42 * S), c.lineTo(-0.48 * S, 0.42 * S), c.fill());
    ((c.fillStyle = "#c4141c"), c.beginPath(), c.moveTo(0.02 * S, -0.16 * S));
    (c.bezierCurveTo(0.2 * S, 0.02 * S, 0.2 * S, 0.2 * S, 0.09 * S, 0.33 * S), c.lineTo(-0.1 * S, 0.33 * S), c.bezierCurveTo(-0.2 * S, 0.2 * S, -0.08 * S, 0.1 * S, 0.02 * S, -0.16 * S), c.fill());
  }
}

// ---- tekerlek: beş yuvarlak delikli jant, ince yanaklı lastik
let dial = null;
function dialShape() {
  if (dial) return dial;
  let s = new Shape();
  s.absarc(0, 0, 0.287, 0, PI * 2);
  let holes = [];
  for (let i = 0; i < 5; i++) {
    let k = (i * 2 * PI) / 5 + PI / 2 + PI / 5,
      p = new Path();
    p.absarc(0.176 * cos(k), 0.176 * sin(k), 0.0985, 0, PI * 2, true);
    s.holes.push(p);
    holes.push(k);
  }
  let g = new ShapeGeometry(s, 11);
  dial = { plate: g, holes, ring: new TorusGeometry(0.1, 0.0062, 4, 22), rim: new TorusGeometry(0.286, 0.0115, 5, 36), tyre: tyreShape(), disc: new CylinderGeometry(0.17, 0.17, 0.03, 24) };
  return dial;
}
/** Lastik: basık, düz tabanlı */
function tyreShape() {
  let prof = [[-0.118, 0.288], [-0.134, 0.305], [-0.128, 0.333], [-0.1, TYRE], [0.1, TYRE], [0.128, 0.333], [0.134, 0.305], [0.118, 0.288]],
    out = [],
    n = 40;
  for (let i = 0; i < n; i++)
    for (let k = 0; k < prof.length - 1; k++) {
      let P = (j, [x, r], m) => {
          let a = (j * 2 * PI) / n;
          return { p: [x, r * sin(a), r * cos(a)], n: unit([m[0], m[1] * sin(a), m[1] * cos(a)]) };
        },
        [a, b] = [prof[k], prof[k + 1]],
        m = [-(b[1] - a[1]), b[0] - a[0]];
      face(out, P(i, a, m), P(i + 1, a, m), P(i + 1, b, m), P(i, b, m));
    }
  let bag = new Bag();
  bag.add("t", out, 1);
  return bag.done().t;
}
/** d: tekerin takımı, s: dış yanı (±1), rim: seçilen jant rengi ya da 0 */
export function suvWheel({ part, rod }, d, s, rim) {
  let q = dialShape(),
    face = rim || 0x222429,
    edge = rim || 0xe3e6ea,
    x = s * 0.112;
  part(d, q.tyre, 0x14120e, 0, 0, 0);
  // jantın içi (kova) ve fren diski
  (part(d, q.disc, 0x33353a, s * 0.03, 0, 0).rotation.z = PI / 2);
  (part(d, barrel(), 0x0f0e0b, 0, 0, 0));
  (part(d, q.plate, face, x, 0, 0).rotation.y = (s * PI) / 2);
  (part(d, q.rim, edge, x + s * 0.006, 0, 0).rotation.y = PI / 2);
  for (let k of q.holes) part(d, q.ring, edge, x + s * 0.011, 0.176 * sin(k), -0.176 * cos(k)).rotation.y = PI / 2;
  (rod(d, 0xc9ced4, [x, 0, 0], [x + s * 0.022, 0, 0], 0.034), rod(d, 0xb3121a, [x + s * 0.02, 0, 0], [x + s * 0.0235, 0, 0], 0.022));
  for (let i = 0; i < 5; i++) {
    let k = (i * 2 * PI) / 5 + PI / 2;
    rod(d, 0x9aa0a8, [x, 0.055 * sin(k), 0.055 * cos(k)], [x + s * 0.016, 0.055 * sin(k), 0.055 * cos(k)], 0.009);
  }
}
let tub = null;
/** Jant kovası: içeri bakan silindir ve arka kapak */
function barrel() {
  if (tub) return tub;
  let out = [],
    n = 28;
  for (let i = 0; i < n; i++) {
    let P = (j, x) => {
      let a = (j * 2 * PI) / n;
      return { p: [x, 0.285 * sin(a), 0.285 * cos(a)], n: [0, -sin(a), -cos(a)] };
    };
    face(out, P(i, -0.12), P(i + 1, -0.12), P(i + 1, 0.12), P(i, 0.12));
    for (let q of [1, -1]) {
      let flat = (v) => ({ p: [q * -0.012, v.p[1], v.p[2]], n: [q, 0, 0] });
      face(out, flat(P(i, 0)), flat(P(i + 1, 0)), { p: [q * -0.012, 0, 0], n: [q, 0, 0] }, { p: [q * -0.012, 0, 0], n: [q, 0, 0] });
    }
  }
  let bag = new Bag();
  bag.add("t", out, 1);
  return (tub = bag.done().t);
}
/** Dönmeyen kırmızı kaliper; ahead: aracın ortasına bakan yan (+1 geriye, -1 öne) */
export function suvCaliper({ part, rbox }, d, s, ahead) {
  for (let [k, l] of [[-0.42, 0.1], [0, 0.12], [0.42, 0.1]]) {
    let m = rbox(d, 0xd9100c, s * 0.058, 0.16 * sin(k) , ahead * 0.16 * cos(k), 0.07, l, 0.075);
    m.rotation.x = -ahead * k;
  }
}

/** Parlak cila: siyahta da göğü ve ufku ayna gibi yansıtır. Kahverengiye çalan siyahlar (lastik, ızgara) mat kalır. */
export function polish(paintMat) {
  let m = paintMat.clone();
  ((m.shininess = 130), m.specular.set(0x8c8c8c));
  m.onBeforeCompile = (n) => {
    paintMat.onBeforeCompile(n);
    n.fragmentShader = n.fragmentShader
      .replace("float glass=1.", "float flat_=step(.0015,vColor.r-vColor.b)*step(vColor.r,.03);float glass=1.")
      .replace(
        "outgoingLight+=gloss*(.18*fresnel+.11*pow(max(0.,1.-abs(reflected.y-.34)),14.));",
        `outgoingLight*=mix(vec3(1.),vec3(.26,.2,.17),glass);float ndv=abs(dot(normalize(vViewPosition),normal));
    vec3 mirror=texture2D(environment,vec2(atan(reflected.x,-reflected.z)/3.14159+.292,clamp(.45+reflected.y*.47,.09,.94)),2.6).rgb;
    float coat=.026+.36*pow(1.-ndv,4.);
    float strip=smoothstep(.16,.26,reflected.y)*smoothstep(.62,.4,reflected.y);
    float lum=dot(mirror,vec3(.3,.5,.2));
    outgoingLight+=(1.-flat_)*(1.-chrome*.7)*(1.-.6*glass)*(mix(mirror,vec3(lum),.55)*coat*1.25+vec3(.82,.88,.96)*(.02*strip+.05*fresnel));
    outgoingLight=mix(outgoingLight,vColor.rgb*1.1+vec3(.007)*smoothstep(-.2,.9,reflected.y),flat_);`,
      );
  };
  m.customProgramCacheKey = () => "suvpaint";
  return m;
}
