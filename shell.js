// Araba gövdesi araçları (suv.js ve cars.js kullanır).
// Gövde tek bir kıvrımlı yüzeydir: aşağıdan yukarı yatay kesitler arasında gerilir, sonra far, ızgara, cam gibi bölgeler
// bu yüzeyden kesilir; çizgiler aynı yüzeyin üstüne serilir. Yalnız sağ yarı hesaplanır, sola aynalanır. Ön taraf eksi z.
import { BufferGeometry, Color, Float32BufferAttribute } from "./three.module.min.js";

const { sin, cos, asin, acos, min, max, abs, hypot, PI, exp } = Math;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v)),
  soft = (a, b, v) => ((v = clamp((v - a) / (b - a))), v * v * (3 - 2 * v)),
  bell = (v) => exp(-v * v);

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
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  unit = (a) => {
    let l = hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
/**
 * Gövdenin yüzeyi. low: bel çizgisinin altı, high: üstü; kesitler aşağıdan yukarı:
 * [yükseklik, burnun z'si, kuyruğun z'si, yarı en, ön köşenin derinliği, arka köşenin derinliği, köşelerin sertliği ön, arka].
 * bend(alt mı, u, v, [x, y, z], yarı en): kabartma ve oyuklar; noktayı değiştirir.
 * refine: kabartma noktayı kaydırdıysa front, rear ve side'ın kaç kez düzelteceği.
 */
export function surface(low, high, bend, refine = 0) {
  // Satırlar arasında yumuşak geçiş; ters yöne taşma olmaz. Aynı kesit üst üste istendiğinden son hesaplananlar saklanır.
  const kept = new Map(),
    row = (list, v) => {
      let key = v + (list === low ? 0 : 100),
        q = kept.get(key);
      if (!q) {
        if (kept.size > 900) kept.clear();
        kept.set(key, (q = between(list, v)));
      }
      return q;
    };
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
    let p = [x, y, z];
    bend(list === low, u, v, p, w);
    return p;
  }
  function normalAt(list, u, v) {
    let e = 0.012,
      top = list.length - 1,
      du = minus(at(list, min(3, u + e), v), at(list, max(0, u - e), v)),
      dv = minus(at(list, u, min(top, v + e * 3)), at(list, u, max(0, v - e * 3)));
    if (u < e) du[1] = du[2] = 0; // ortadaki dikiş izi görünmesin
    if (u > 3 - e) du[1] = du[2] = 0;
    return unit(cross(dv, du));
  }
  // düzlemdeki noktanın yüzeydeki yeri
  function level(y) {
    let list = y <= low.at(-1)[0] ? low : high,
      a = 0,
      b = list.length - 1;
    for (let i = 0; i < 26; i++) {
      let m = (a + b) / 2;
      row(list, m)[0] < y ? (a = m) : (b = m);
    }
    return [list, (a + b) / 2];
  }
  /** İstenen yere düşene kadar aranan noktayı kaydırır. i j: düzlemin eksenleri */
  const settle = (find, i, j) => (a, b) => {
    let q = find(a, b),
      [c, d] = [a, b];
    for (let k = 0; k < refine; k++) {
      c += (i ? a : abs(a)) - q.p[i];
      d += b - q.p[j];
      q = find(c, d);
    }
    return q;
  };
  const end = (list, u, v) => ({ p: at(list, u, v), n: normalAt(list, u, v) }),
    /** önden bakışta (x, y) */
    front = settle((x, y) => {
      let [list, v] = level(y),
        q = row(list, v);
      return end(list, (asin(clamp(abs(x) / q[3]) ** (q[6] / 2)) * 2) / PI, v);
    }, 0, 1),
    /** arkadan bakışta (x, y) */
    rear = settle((x, y) => {
      let [list, v] = level(y),
        q = row(list, v);
      return end(list, 3 - (asin(clamp(abs(x) / q[3]) ** (q[7] / 2)) * 2) / PI, v);
    }, 0, 1),
    /** yandan bakışta (z, y) */
    side = settle((z, y) => {
      let [list, v] = level(y),
        [, zf, zr, , df, dr, pf, pr] = row(list, v),
        u = z < zf + df ? (acos(clamp((zf + df - z) / df) ** (pf / 2)) * 2) / PI : z > zr - dr ? 3 - (acos(clamp((z - zr + dr) / dr) ** (pr / 2)) * 2) / PI : 1 + (z - zf - df) / (zr - dr - zf - df);
      return end(list, u, v);
    }, 2, 1),
    /** çevresini dolaşan çizgi: u burundan kuyruğa 0…3, y yükseklik */
    round = (u, y) => {
      let [list, v] = level(y);
      return end(list, u, v);
    };
  /** Yüzeyin üçgenleri. steps: satır arasına düşen dilim ya da satırların kendisi; a b c: burun, yan ve kuyruktaki sütunların sayısı ya da yerleri (0…1) */
  function tiles(list, steps, a, b, c) {
    let part = (q, from) => (Array.isArray(q) ? q.map((t) => from + t) : Array.from({ length: q }, (_, i) => from + i / q)),
      us = [...part(a, 0), ...part(b, 1), ...part(c, 2), 3],
      tris = [],
      vs = Array.isArray(steps) ? steps : Array.from({ length: Math.round((list.length - 1) * steps) + 1 }, (_, i) => min(list.length - 1, i / steps)),
      net = vs.map((v) => us.map((u) => ({ ...end(list, u, v), u })));
    for (let j = 0; j < vs.length - 1; j++)
      for (let i = 0; i < us.length - 1; i++) {
        let [p, q, r, s] = [net[j][i], net[j][i + 1], net[j + 1][i + 1], net[j + 1][i]];
        tris.push([p, r, q], [p, s, r]);
      }
    if (list === high) {
      // tavanın ortası
      let last = net.at(-1),
        mid = (q) => ({ p: [0, q.p[1], q.p[2]], n: [0, 1, 0], u: 1 });
      for (let i = 0; i < us.length - 1; i++) tris.push([last[i], mid(last[i]), last[i + 1]], [last[i + 1], mid(last[i]), mid(last[i + 1])]);
    }
    return tris.map((t) => {
      // yüz, normalinin baktığı yana dönsün
      let g = cross(minus(t[1].p, t[0].p), minus(t[2].p, t[0].p)),
        n = t[0].n;
      return g[0] * n[0] + g[1] * n[1] + g[2] * n[2] < 0 ? [t[0], t[2], t[1]] : t;
    });
  }
  return { low, high, at, end, front, rear, side, round, tiles };
}
// ---- kesme: üçgenleri bir işlevin sıfır çizgisinden ikiye ayırır, kenar pürüzsüz kalır
const mixV = (a, b, t) => ({ p: a.p.map((q, i) => q + (b.p[i] - q) * t), n: unit(a.n.map((q, i) => q + (b.n[i] - q) * t)), u: a.u + (b.u - a.u) * t });
export function cut(tris, f) {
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
export function region(tris, which, plane, poly) {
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
/** region gibi, ama girintisiz çokgen için: her kenar boyunca düz kesilir, köşeler keskin kalır */
export function clip(tris, which, plane, poly) {
  let inside = [],
    rest = [],
    xs = poly.map((q) => q[0]),
    ys = poly.map((q) => q[1]),
    [x0, x1, y0, y1] = [min(...xs), max(...xs), min(...ys), max(...ys)],
    way = poly.reduce((s, [ax, ay], i) => (([bx, by] = poly[(i + 1) % poly.length]) => s + ax * by - bx * ay)(), 0) > 0 ? 1 : -1;
  for (let t of tris) {
    let [a, b, c] = t.map((q) => plane(q.p));
    (which(t) && max(a[0], b[0], c[0]) > x0 && min(a[0], b[0], c[0]) < x1 && max(a[1], b[1], c[1]) > y0 && min(a[1], b[1], c[1]) < y1 ? inside : rest).push(t);
  }
  poly.forEach(([ax, ay], i) => {
    let [bx, by] = poly[(i + 1) % poly.length],
      l = hypot(bx - ax, by - ay) || 1,
      [left, off] = cut(inside, (p) => {
        let [x, y] = plane(p);
        return (way * ((bx - ax) * (ay - y) - (ax - x) * (by - ay))) / l;
      });
    ((inside = left), rest.push(...off));
  });
  return [inside, rest];
}
/** Çokgene işaretli uzaklık: içeride eksi */
export function within(poly, x, y) {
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
export function curve(list, closed = false, n = 5) {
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

/** Üçgen listelerini renk adına göre toplar; sonunda geometriye çevirir. Hepsi sağ yarıdır, sola aynalanır. */
export class Bag {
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
export function lay(line, find, profile, { closed = false, step = 0.04, sink = 0, fade = 0 } = {}) {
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
export function face(out, a, b, c, d) {
  for (let t of [[a, b, c], [a, c, d]]) {
    let g = cross(minus(t[1].p, t[0].p), minus(t[2].p, t[0].p)),
      s = g[0] * t[0].n[0] + g[1] * t[0].n[1] + g[2] * t[0].n[2];
    out.push(s < 0 ? [t[0], t[2], t[1]] : t);
  }
}
/** Çokgenin kenarından içeri giren duvar (ızgara, far, egzoz yuvası) */
export function wall(line, find, depth) {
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
/** Çizgiyi sık noktalı yapar: uzun düz kenar kıvrımlı yüzeyden ayrılmasın */
export const dense = (poly, step = 0.06) =>
  poly.flatMap((a, i) => {
    let b = poly[(i + 1) % poly.length],
      n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / step));
    return Array.from({ length: n }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  });
/** Gövdenin kaba hali: yalnız yere düşen gölgede kullanılır. more: kanat gibi eklenecek üçgenler */
export function silhouette({ tiles, low, high }, more = []) {
  let bag = new Bag(),
    some = (list, q) => q.map((t) => t * (list.length - 1));
  bag.add("all", [...tiles(low, some(low, [0, 0.25, 0.55, 0.8, 1]), [0, 0.3, 0.6, 0.85], 2, [0, 0.15, 0.4, 0.7]), ...tiles(high, some(high, [0, 0.5, 0.75, 1]), [0, 0.4, 0.8], 1, [0, 0.2, 0.6]), ...more]);
  return bag.done().all;
}
export const sunk = (tris, depth) => tris.map((t) => t.map((q) => ({ ...q, p: q.p.map((c, k) => c - q.n[k] * depth) })));
/** Baklava örgü tel: çokgenin içinde kalan çapraz çizgiler */
export function mesh(out, poly, find, gap, depth, c = 0.62) {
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
export function hull(rings, closed = true, smooth = false) {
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
export const outward = (tris, m) =>
  tris.map((t) => {
    let n = t[0].n,
      s = [0, 1, 2].reduce((q, k) => q + n[k] * (t[0].p[k] + t[1].p[k] + t[2].p[k] - 3 * m[k]), 0);
    return s < 0 ? [t[0], t[2], t[1]].map((q) => ({ ...q, n: n.map((c) => -c) })) : t;
  });
/**
 * x ekseni çevresinde döndürülen kesit: list [x, yarıçap]. Yüzü, listenin gidişine göre sola bakar:
 * sağa bakan yüzde yarıçap küçülür, dışa bakan yüzde x büyür. round: kesitin köşeleri de yumuşar.
 */
export function spin(list, n, round = false) {
  let out = [],
    flat = list.slice(1).map((b, k) => unit([list[k][1] - b[1], b[0] - list[k][0], 0])),
    side = (k, q) => (round ? unit([0, 1, 2].map((c) => (flat[k + q - 1] || flat[k])[c] + (flat[k + q] || flat[k])[c])) : flat[k]);
  for (let i = 0; i < n; i++)
    for (let k = 0; k < list.length - 1; k++) {
      let at = (j, q) => {
        let w = (j * 2 * PI) / n,
          [x, r] = list[k + q],
          m = side(k, q);
        return { p: [x, r * sin(w), r * cos(w)], n: [m[0], m[1] * sin(w), m[1] * cos(w)] };
      };
      face(out, at(i, 0), at(i + 1, 0), at(i + 1, 1), at(i, 1));
    }
  return out;
}
/** Üçgen listesinden tek geometri */
export function solid(tris) {
  let bag = new Bag();
  bag.add("t", tris, 1);
  return bag.done().t;
}
/** Geometrinin her köşesini tek renge boyar */
export function tinted(g, hex) {
  let c = new Color(hex),
    q = g.clone(),
    n = q.attributes.position.count,
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  q.setAttribute("color", new Float32BufferAttribute(a, 3));
  return q;
}
