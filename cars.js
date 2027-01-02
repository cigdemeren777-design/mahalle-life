// Efe (80'lerin köşeli dört kapılısı; taksi, polis ve trafikteki arabalar da budur) ve Ejder GT (alçak yarış arabası).
// Gövdeler shell.js'in kıvrımlı yüzeyidir: far, ızgara ve cam yüzeyden kesilir, kapı aralığı ve şeritler üstüne serilir.
import { MeshBasicMaterial, Mesh } from "./three.module.min.js";
import { Bag, bell, clip, cross, curve, cut, dense, face, hull, lay, mesh, minus, outward, region, silhouette, soft, solid, spin, sunk, surface, tinted, unit, wall } from "./shell.js";

const { sin, cos, min, max, abs, hypot, PI } = Math;

/** Dingilin yarısı, tekerin yarıçapı, tekerin yana uzaklığı */
export const AXLE = 1.24,
  TYRE = 0.32,
  TRACK = 0.765;
const ARCH = 0.368; // çamurluk ağzının yarıçapı
/** En yakın teker merkezine uzaklık */
const hub = (z, y) => min(hypot(z + AXLE, y - TYRE), hypot(z - AXLE, y - TYRE));

// Kesitler: yükseklik, burnun z'si, kuyruğun z'si, yarı en, köşelerin derinliği ve sertliği (ön, arka)
const efe = surface(
  [
    [0.2, -1.95, 1.97, 0.775, 0.42, 0.42, 4, 4],
    [0.26, -2.02, 2.04, 0.805, 0.44, 0.44, 4.4, 4.4],
    [0.34, -2.05, 2.07, 0.822, 0.45, 0.45, 4.8, 4.8],
    [0.42, -2.062, 2.082, 0.833, 0.45, 0.45, 5, 5],
    [0.5, -2.068, 2.09, 0.84, 0.45, 0.45, 5, 5],
    [0.58, -2.07, 2.094, 0.844, 0.45, 0.45, 5, 5],
    [0.66, -2.068, 2.095, 0.846, 0.45, 0.45, 5, 5],
    [0.73, -2.062, 2.092, 0.845, 0.45, 0.45, 5, 5],
    [0.78, -2.05, 2.085, 0.84, 0.44, 0.44, 4.8, 4.8],
    [0.806, -2.025, 2.078, 0.834, 0.42, 0.42, 4.6, 4.6],
    [0.822, -1.96, 2.068, 0.828, 0.38, 0.4, 4.6, 4.6],
    [0.84, -1.78, 2.055, 0.822, 0.32, 0.38, 4.6, 4.6],
    [0.858, -1.52, 2.035, 0.815, 0.28, 0.36, 4.6, 4.6],
    [0.873, -1.28, 1.99, 0.808, 0.24, 0.32, 4.6, 4.6],
    [0.886, -1.1, 1.8, 0.8, 0.2, 0.26, 4.4, 4.4],
    [0.896, -0.985, 1.5, 0.79, 0.2, 0.22, 4, 4],
    [0.902, -0.93, 1.24, 0.782, 0.2, 0.22, 3.6, 3.6],
  ],
  [
    [0.895, -0.955, 1.262, 0.768, 0.2, 0.22, 3.6, 3.6],
    [0.96, -0.875, 1.2, 0.752, 0.2, 0.22, 3.6, 3.6],
    [1.04, -0.775, 1.12, 0.732, 0.2, 0.22, 3.6, 3.6],
    [1.12, -0.675, 1.04, 0.71, 0.2, 0.22, 3.6, 3.6],
    [1.2, -0.575, 0.96, 0.688, 0.2, 0.22, 3.6, 3.6],
    [1.27, -0.488, 0.89, 0.668, 0.2, 0.22, 3.6, 3.6],
    [1.32, -0.425, 0.84, 0.652, 0.2, 0.22, 3.6, 3.6],
    [1.352, -0.375, 0.79, 0.637, 0.21, 0.23, 3.4, 3.4],
    [1.374, -0.31, 0.71, 0.612, 0.22, 0.24, 3.2, 3.2],
    [1.389, -0.2, 0.58, 0.56, 0.24, 0.26, 3, 3],
    [1.399, -0.05, 0.42, 0.42, 0.18, 0.18, 2.6, 2.6],
    [1.404, 0.07, 0.29, 0.2, 0.1, 0.1, 2.4, 2.4],
    [1.405, 0.13, 0.23, 0.05, 0.04, 0.04, 2.2, 2.2],
  ],
  (low, u, v, p, w) => {
    if (!low) return;
    const [x, y, z] = p,
      flank = soft(0.55, 0.9, u) * soft(2.45, 2.1, u);
    p[0] += flank * (0.01 * soft(0.43, 0.395, hub(z, y)) + 0.007 * bell((y - 0.745) / 0.022) - 0.005 * bell((y - 0.7) / 0.03));
    // kaputun ve bagajın ortası hafif kambur, kaputta alçak bir kabartma
    p[1] += soft(0.815, 0.84, y) * (0.014 * (1 - (x / w) ** 2) + 0.009 * soft(0.37, 0.33, x) * soft(-1.02, -1.2, z) * soft(-1.97, -1.8, z));
  },
  3,
);

const ejder = surface(
  [
    [0.13, -1.95, 1.98, 0.83, 0.8, 0.5, 2.7, 3.4],
    [0.2, -2.06, 2.06, 0.862, 0.82, 0.54, 2.7, 3.4],
    [0.28, -2.1, 2.09, 0.876, 0.84, 0.58, 2.6, 3.3],
    [0.36, -2.112, 2.105, 0.882, 0.86, 0.6, 2.6, 3.2],
    [0.44, -2.1, 2.115, 0.886, 0.88, 0.62, 2.5, 3.1],
    [0.51, -2.055, 2.12, 0.889, 0.9, 0.62, 2.45, 3],
    [0.57, -1.97, 2.122, 0.89, 0.9, 0.62, 2.4, 3],
    [0.62, -1.84, 2.122, 0.889, 0.86, 0.62, 2.4, 3],
    [0.665, -1.68, 2.12, 0.886, 0.8, 0.62, 2.4, 3],
    [0.705, -1.5, 2.118, 0.882, 0.72, 0.62, 2.45, 3],
    [0.74, -1.32, 2.118, 0.876, 0.62, 0.62, 2.5, 3],
    [0.772, -1.14, 2.12, 0.868, 0.52, 0.62, 2.5, 3],
    [0.8, -0.97, 2.122, 0.858, 0.44, 0.6, 2.5, 3],
    [0.826, -0.83, 2.118, 0.846, 0.38, 0.58, 2.5, 3],
    [0.85, -0.72, 2.08, 0.832, 0.34, 0.54, 2.5, 3],
    [0.872, -0.66, 1.9, 0.816, 0.32, 0.5, 2.5, 2.9],
    [0.888, -0.63, 1.62, 0.8, 0.32, 0.46, 2.5, 2.8],
  ],
  [
    [0.876, -0.665, 1.7, 0.79, 0.34, 0.46, 2.5, 2.7],
    [0.93, -0.54, 1.5, 0.76, 0.34, 0.46, 2.5, 2.7],
    [0.99, -0.4, 1.28, 0.722, 0.34, 0.46, 2.5, 2.7],
    [1.05, -0.26, 1.05, 0.678, 0.34, 0.44, 2.5, 2.7],
    [1.1, -0.14, 0.86, 0.637, 0.34, 0.42, 2.55, 2.7],
    [1.14, -0.035, 0.7, 0.598, 0.32, 0.37, 2.6, 2.7],
    [1.17, 0.05, 0.57, 0.55, 0.22, 0.27, 2.6, 2.6],
    [1.19, 0.125, 0.47, 0.46, 0.14, 0.18, 2.5, 2.5],
    [1.201, 0.19, 0.39, 0.3, 0.08, 0.1, 2.4, 2.4],
    [1.205, 0.25, 0.33, 0.08, 0.035, 0.035, 2.2, 2.2],
  ],
  (low, u, v, p, w) => {
    if (!low) return;
    const [x, y, z] = p,
      top = soft(0.5, 0.66, y),
      r = hub(z, y);
    // dışa taşan çamurluklar, arka kalça, içe çekik kapı, kaputun ortasındaki oluk
    p[0] += soft(0.3, 0.8, u) * soft(2.75, 2.3, u) * (0.016 * soft(0.44, 0.4, r) + 0.03 * bell((z - 1.3) / 0.46) * bell((y - 0.68) / 0.2) + 0.014 * bell((z + 1.24) / 0.4) * bell((y - 0.58) / 0.16) - 0.03 * bell((z + 0.02) / 0.52) * bell((y - 0.47) / 0.15));
    p[1] += top * (0.062 * bell((z + 1.2) / 0.34) * bell((x - 0.69) / 0.17) + 0.05 * bell((z - 1.3) / 0.42) * bell((x - 0.72) / 0.18) * soft(0.74, 0.84, y)) - 0.012 * soft(0.64, 0.7, y) * bell((x - 0.4) / 0.1) * soft(-0.8, -1, z) * soft(-1.9, -1.7, z);
  },
  4,
);

/** Köşesi kırık dikdörtgen */
const frame = (x0, y0, x1, y1, r = 0.012) => [[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r]],
  bead = (w, h) => [[-w, 0], [-w * 0.6, h * 0.85], [w * 0.6, h * 0.85], [w, 0]],
  xy = (p) => [p[0], p[1]],
  zy = (p) => [p[2], p[1]],
  xz = (p) => [p[0], p[2]],
  /** Yanları ince, teker çevresi sık bölünmüş sütunlar: [nereden, nereye] z, kaç parça */
  columns = (z0, z1, list) => list.flatMap(([a, b, n]) => Array.from({ length: n }, (_, i) => (a + ((b - a) * i) / n - z0) / (z1 - z0))),
  /** Yüzeyi dolaşan çıkıntı (tampon): section [yükseklik farkı, dışarı] */
  rail = (S, us, y, section, center) =>
    outward(
      hull(us.map((u) => section.map(([h, out]) => {
        const { p, n } = S.round(u, y + h),
          l = hypot(n[0], n[2]) || 1;
        return [p[0] + (n[0] / l) * out, y + h, p[2] + (n[2] / l) * out];
      })), false, true),
      center,
    ),
  /** Tamponun ucu */
  cap = (S, u, y, section, center) => {
    const pts = section.map(([h, out]) => {
        const { p, n } = S.round(u, y + h),
          l = hypot(n[0], n[2]) || 1;
        return [p[0] + (n[0] / l) * out, y + h, p[2] + (n[2] / l) * out];
      }),
      out = [];
    for (let i = 1; i < pts.length - 1; i++) {
      const t = [pts[0], pts[i], pts[i + 1]],
        n = unit(cross(minus(t[1], t[0]), minus(t[2], t[0])));
      out.push(t.map((p) => ({ p, n })));
    }
    return outward(out, center);
  };

/** İki gövdenin de ortak işleri: bölge alma, çamurluk ağzı, teker boşluğu, iç yüz */
function starter(S, low, high) {
  const bag = new Bag(),
    job = { bag, tris: [...S.tiles(S.low, ...low), ...S.tiles(S.high, ...high)] },
    ahead = (t) => t[0].u < 1.01 && t[1].u < 1.01 && t[2].u < 1.01,
    behind = (t) => t[0].u > 1.99 && t[1].u > 1.99 && t[2].u > 1.99;
  /** Bölgeyi gövdeden ayırır. by: clip düz kenarlı, region kıvrımlı çokgen için */
  job.take = (which, plane, poly, by = clip) => {
    const [inside, rest] = by(job.tris, which, plane, poly),
      mid = [0, 1].map((k) => poly.reduce((s, q) => s + q[k], 0) / poly.length);
    job.tris = rest;
    // oyuğun tabanı kenarın biraz altına uzanır: arada ışık sızmaz
    inside.more = () => by(rest, which, plane, poly.map((q) => [0, 1].map((k) => q[k] + 0.02 * Math.sign(q[k] - mid[k]))))[0];
    return inside;
  };
  job.nose = (poly, by) => job.take(ahead, xy, poly, by);
  job.tail = (poly, by) => job.take(behind, xy, poly, by);
  job.flank = (poly, by) => job.take((t) => t.some((q) => q.u > 0.3 && q.u < 2.8), zy, poly, by);
  job.cut = (f) => {
    const [inside, rest] = cut(job.tris, f);
    job.tris = rest;
    return inside;
  };
  /** Oyuk: yüzeyden kesilen parça içeri çekilir, kenarına duvar örülür */
  job.pit = (kind, tris, poly, find, depth) => (bag.add(kind, sunk([...tris, ...tris.more()], depth)), bag.add("dark", wall(dense(poly), find, depth + 0.002)));
  job.gap = (line, find, one = 0, w = 0.004, up = 0.004) => bag.add("gap", lay(line, find, [[-w, up], [w, up]], { step: 0.05 }), one);
  // çamurluk ağızları
  job.cut((p) => {
    if (p[0] < 0.55) return 1;
    const d = min(abs(p[2] + AXLE), abs(p[2] - AXLE));
    return (p[1] > TYRE ? hypot(d, p[1] - TYRE) : d) - ARCH;
  });
  job.wells = (floor, lip, kind, n = 22) => {
    for (const z of [-AXLE, AXLE]) {
      const line = [];
      for (let i = 0; i <= n; i++) {
        const k = -0.34 + ((PI + 0.68) * i) / n;
        line.push([z + ARCH * cos(k), max(floor, TYRE + ARCH * sin(k))]);
      }
      if (lip) bag.add(kind, lay(line, S.side, lip, { step: 0.2 }));
      const inner = 0.5,
        tub = line.map((q) => {
          const { p } = S.side(q[0], q[1]);
          return [[p[0] + 0.004, p[1], p[2]], [inner, p[1], p[2]]];
        }),
        facing = (tris, look) =>
          tris.map((t) => {
            const g = cross(minus(t[1].p, t[0].p), minus(t[2].p, t[0].p)),
              n = look(t[0].p);
            return (g[0] * n[0] + g[1] * n[1] + g[2] * n[2] < 0 ? [t[0], t[2], t[1]] : t).map((q) => ({ ...q, n }));
          });
      bag.add("dark", facing(hull(tub, false), (p) => unit([0, TYRE - p[1], z - p[2]])));
      bag.add("dark", facing(hull([line.map((q) => [inner, q[1], q[0]]), line.map(() => [inner, floor, z])], false), () => [1, 0, 0]));
    }
  };
  /** Alt kapak: gövdenin dış çizgisini izler */
  job.floor = (y) => {
    const line = Array.from({ length: 25 }, (_, i) => S.round(i / 8, y).p),
      out = [];
    for (let i = 0; i < 24; i++) face(out, ...[line[i], line[i + 1], [0, line[i + 1][1], line[i + 1][2]], [0, line[i][1], line[i][2]]].map((p) => ({ p, n: [0, -1, 0] })));
    bag.add("dark", out);
  };
  /** Cam açıkken görünen iç yüz ve taban, gövdeyle cam arasındaki dar oluk */
  job.inside = (from, posts, v) => {
    const line = Array.from({ length: 31 }, (_, i) => S.round(i / 10, from + 0.02).p.map((q) => q * 0.99)),
      sole = [];
    for (let i = 0; i < 30; i++) face(sole, ...[line[i], line[i + 1], [0, from, line[i + 1][2]], [0, from, line[i][2]]].map((p) => ({ p: [p[0], from, p[2]], n: [0, 1, 0] })));
    bag.add("sole", sole);
    bag.add("lining", [...job.tris, ...posts].filter((t) => t.every((q) => q.p[1] > from)).map((t) => [t[0], t[2], t[1]].map((q) => ({ p: q.p.map((c, k) => c - q.n[k] * 0.012), n: q.n.map((c) => -c) }))));
    const rim = Array.from({ length: 61 }, (_, i) => [S.at(S.low, i / 20, S.low.length - 1.5), S.at(S.high, i / 20, v)].map(([x, y, z]) => [x * 0.997, y - 0.008, z])),
      out = [];
    for (let i = 0; i < 60; i++) face(out, ...[rim[i][0], rim[i + 1][0], rim[i + 1][1], rim[i][1]].map((p) => ({ p, n: [0, 1, 0] })));
    bag.add("dark", out);
  };
  return job;
}

const NOSE = [0, 0.02, 0.1, 0.2, 0.32, 0.44, 0.56, 0.68, 0.79, 0.88, 0.94, 0.985],
  REAR = NOSE.map((u) => 3 - u);

/** Efe'nin gövdesi. rough: uzaktan görünen sade hali, ince parçaları yoktur */
function buildEfe(rough) {
  const S = efe,
    { front, rear, side } = S,
    job = starter(
      S,
      rough ? [[0, 2.6, 7, 9, 11.5, 14.4, 16], [0, 0.06, 0.4], columns(-1.6, 1.64, [[-1.6, -0.86, 3], [-0.86, 0.86, 2], [0.86, 1.64, 3]]), [0, 0.34, 0.7, 0.95]] : [[0, 0.6, 1.2, 1.9, 2.6, 3.3, 4, 4.7, 5.4, 6.2, 7, 8, 9, 10, 11, 12, 13, 14.4, 16], [0, 0.03, 0.16, 0.34, 0.52, 0.7, 0.86], columns(-1.6, 1.64, [[-1.6, -0.86, 8], [-0.86, 0.86, 4], [0.86, 1.64, 8]]), [0, 0.14, 0.3, 0.48, 0.66, 0.84, 0.97]],
      rough ? [[0, 6, 8.5, 12], [0, 0.1, 0.6], 2, [0, 0.4, 0.9]] : [[0, 2, 4, 6, 7, 8, 9, 10, 11, 12], [0, 0.03, 0.25, 0.5, 0.75], 4, [0, 0.25, 0.5, 0.75, 0.97]],
    ),
    { bag, nose, tail, pit, gap } = job;
  // ---- yan camlar, siyah orta direk, ön ve arka cam
  let panes = job.flank([[-0.79, 0.935], [-0.322, 1.312], [-0.3, 1.32], [0.72, 1.32], [0.745, 1.31], [1.075, 0.965], [1.055, 0.935]]),
    posts;
  for (const f of [(p) => p[2] - 0.262, (p) => p[2] - 0.86]) panes = cut(panes, f).flat();
  [posts, panes] = cut(panes, (p) => min(abs(p[2] - 0.262) - 0.042, abs(p[2] - 0.86) - 0.011));
  const SCREEN = [[-0.685, 0.93], [0.685, 0.93], [0.7, 0.95], [0.596, 1.318], [0.575, 1.336], [-0.575, 1.336], [-0.596, 1.318], [-0.7, 0.95]],
    HATCH = [[-0.67, 0.945], [0.67, 0.945], [0.682, 0.965], [0.587, 1.305], [0.565, 1.322], [-0.565, 1.322], [-0.587, 1.305], [-0.682, 0.965]];
  bag.add("dark", posts);
  bag.add("glass", [...panes, ...nose(SCREEN), ...tail(HATCH)]);
  const LAMP = frame(0.4, 0.6, 0.655, 0.755),
    WINK = frame(0.667, 0.6, 0.738, 0.755, 0.008),
    GRILL = frame(-0.012, 0.598, 0.388, 0.757),
    TAIL = frame(0.452, 0.6, 0.786, 0.774),
    PANEL = frame(-0.012, 0.6, 0.44, 0.774);
  if (rough) {
    for (const [name, tris] of [["lamp", nose(LAMP)], ["amber", nose(WINK)], ["matte", nose(GRILL)], ["stop", tail(TAIL)], ["matte", tail(PANEL)], ["paint", job.tris]]) bag.add(name, tris);
    job.wells(0.2, null, "", 8);
    for (const [us, z] of [[[0, 0.3, 0.7, 0.985], -1.3], [[3, 2.7, 2.3, 2.015], 1.3]])
      (bag.add("dark", rail(S, us, 0.43, [[0.088, -0.01], [0.085, 0.06], [-0.085, 0.06], [-0.09, -0.01]], [0, 0.43, z])), bag.add("chrome", rail(S, us, 0.43, [[0.052, 0.068], [0.012, 0.068]], [0, 0.46, z])));
    return bag.done();
  }
  // cam lastikleri, tavan oluğu ve bel çizgisi krom
  bag.add("dark", lay([[0, 1.337], [0.575, 1.337], [0.597, 1.318], [0.701, 0.95], [0.685, 0.929], [0, 0.929]], front, bead(0.011, 0.008), { step: 0.12 }));
  bag.add("dark", lay([[0, 1.323], [0.565, 1.323], [0.588, 1.305], [0.683, 0.965], [0.67, 0.944], [0, 0.944]], rear, bead(0.011, 0.008), { step: 0.12 }));
  bag.add("chrome", lay([[-0.805, 0.927], [-0.326, 1.322], [-0.3, 1.332], [0.726, 1.332], [0.756, 1.32], [1.09, 0.967], [1.06, 0.927]], side, bead(0.007, 0.009), { closed: true, step: 0.12 }));
  // ---- ön: far, sinyal, ızgara
  bag.add("lamp", sunk(nose(LAMP), 0.006));
  bag.add("amber", sunk(nose(WINK), 0.004));
  pit("dark", nose(GRILL), GRILL, front, 0.024);
  for (let i = 0; i < 6; i++) bag.add("silver", lay([[0, 0.618 + i * 0.024], [0.38, 0.618 + i * 0.024]], front, bead(0.0035, 0.006), { step: 0.2, sink: 0.014 }));
  bag.add("chrome", lay(frame(0.392, 0.592, 0.746, 0.763), front, bead(0.006, 0.01), { closed: true, step: 0.2 }));
  bag.add("gap", lay([[0.661, 0.6], [0.661, 0.755]], front, bead(0.005, 0.004), { step: 0.2 }));
  for (let i = 1; i < 6; i++) bag.add("rib", lay([[0.4 + i * 0.0425, 0.606], [0.4 + i * 0.0425, 0.749]], front, [[-0.002, 0], [0.002, 0]], { step: 0.2, sink: 0.003 }));
  // kaput ağzı ve kapağı, bagaj kapağı: kıvrım sert olduğundan yüzeyin kendisinden kesilir
  gap([[0, 0.79], [0.7, 0.79], [0.752, 0.802]], front);
  for (const [f, x] of [[(q) => q.p[2] < -0.96 && q.p[1] > 0.79, 0.742], [(q) => q.p[2] > 1.27 && q.p[1] > 0.79, 0.73]]) {
    const near = job.tris.filter((t) => t.every(f)),
      far = job.tris.filter((t) => !t.every(f));
    let [slit, rest] = cut(near.flatMap((t) => cut([t], (p) => p[0] - x).flat()), (p) => abs(p[0] - x) - 0.0035);
    (bag.add("gap", slit), (job.tris = [...far, ...rest]));
  }
  gap([[0, 0.79], [0.69, 0.79], [0.735, 0.81]], rear);
  // ---- arka: stoplar, geri vites, sinyal, ortada siyah panel
  bag.add("amber", sunk(tail(frame(0.64, 0.692, 0.786, 0.774, 0.006)), 0.002));
  bag.add("white", sunk(tail(frame(0.452, 0.692, 0.556, 0.774, 0.006)), 0.002));
  bag.add("stop", sunk(tail(TAIL), 0.002));
  pit("matte", tail(PANEL), PANEL, rear, 0.012);
  bag.add("gap", lay(frame(0.446, 0.594, 0.792, 0.78), rear, bead(0.006, 0.01), { closed: true, step: 0.2 }));
  for (const l of [[[0.452, 0.69], [0.786, 0.69]], [[0.598, 0.69], [0.598, 0.774]]]) bag.add("gap", lay(l, rear, bead(0.0028, 0.004), { step: 0.2 }));
  bag.add("brake", lay([[0.46, 0.645], [0.778, 0.645]], rear, [[-0.04, 0.006], [0.04, 0.006]], { step: 0.1 }));
  // ---- alt: mat marşpiyel, gerisi boya
  bag.add("matte", job.cut((p) => p[1] - 0.25));
  job.inside(0.872, posts, 0.14);
  bag.add("paint", job.tris);
  job.floor(0.2);
  job.wells(0.2, [[0.012, -0.004], [0.002, 0.009], [-0.02, 0.009], [-0.032, 0]], "paint");
  // kapılar
  gap([[-0.672, 0.925], [-0.69, 0.72], [-0.665, 0.25]], side);
  gap([[0.262, 0.925], [0.262, 0.25]], side);
  gap(curve([[1.0, 0.925], [0.985, 0.84], [0.9, 0.745], [0.83, 0.6], [0.805, 0.42], [0.8, 0.25]]), side);
  // yan çıta: siyah, ortası krom
  for (const [a, b] of [[-0.83, -0.69], [-0.655, 0.25], [0.274, 0.8]]) {
    bag.add("dark", lay([[a, 0.495], [b, 0.495]], side, [[-0.024, 0], [-0.019, 0.014], [0.019, 0.014], [0.024, 0]], { step: 0.25 }));
    bag.add("chrome", lay([[a, 0.495], [b, 0.495]], side, [[-0.006, 0.0145], [0, 0.0175], [0.006, 0.0145]], { step: 0.25 }));
  }
  // ---- tamponlar: siyah plastik, üstünde krom çizgi
  const BUMP = [[0.088, -0.01], [0.085, 0.045], [0.06, 0.066], [-0.05, 0.07], [-0.088, 0.048], [-0.092, -0.01]],
    SHINE = [[0.052, 0.066], [0.046, 0.0765], [0.018, 0.0785], [0.012, 0.067]];
  for (const [us, z] of [[NOSE, -1.3], [REAR, 1.3]]) {
    (bag.add("dark", rail(S, us, 0.43, BUMP, [0, 0.43, z])), bag.add("dark", cap(S, us.at(-1), 0.43, BUMP, [0.6, 0.43, z * 1.6])));
    bag.add("chrome", rail(S, us.slice(0, -1), 0.43, SHINE, [0, 0.46, z]));
  }
  return bag.done();
}

/** Ejder GT'nin gövdesi */
function buildEjder() {
  const S = ejder,
    { front, rear, side } = S,
    job = starter(
      S,
      [[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 13, 14, 15, 16], [0, 0.04, 0.1, 0.18, 0.27, 0.36, 0.45, 0.54, 0.63, 0.72, 0.81, 0.9], columns(-1.25, 1.5, [[-1.25, -0.84, 7], [-0.84, 0.84, 9], [0.84, 1.5, 11]]), [0, 0.06, 0.12, 0.2, 0.3, 0.42, 0.54, 0.68, 0.82, 0.95]],
      [1.5, 9, 9, 9],
    ),
    { bag, nose, tail, pit, gap } = job;
  // ---- camlar
  let panes = job.flank(curve([[-0.5, 0.935, 1], [-0.24, 1.06], [0, 1.135], [0.22, 1.158], [0.44, 1.135], [0.72, 1.055], [0.98, 0.955, 1], [0.86, 0.918], [0.3, 0.912], [-0.3, 0.918]], true, 3), region),
    posts;
  panes = cut(panes, (p) => p[2] - 0.4).flat();
  [posts, panes] = cut(panes, (p) => abs(p[2] - 0.4 - (1.03 - p[1]) * 0.25) - 0.03);
  const SCREEN = curve([[0, 0.9], [0.45, 0.905], [0.655, 0.925, 1], [0.6, 1.0], [0.485, 1.128], [0.43, 1.152], [0, 1.162], [-0.43, 1.152], [-0.485, 1.128], [-0.6, 1.0], [-0.655, 0.925, 1], [-0.45, 0.905]], true, 3),
    HATCH = [[-0.56, 0.945], [0.56, 0.945], [0.585, 0.965], [0.455, 1.12], [0.42, 1.135], [-0.42, 1.135], [-0.455, 1.12], [-0.585, 0.965]];
  bag.add("dark", posts);
  bag.add("glass", [...panes, ...nose(SCREEN), ...tail(HATCH)]);
  // ---- ön: ince far, geniş hava ağzı, yan kanallar
  const LAMP = [[0.4, 0.573], [0.56, 0.606], [0.7, 0.6345], [0.795, 0.652], [0.806, 0.632], [0.79, 0.6], [0.75, 0.58], [0.7, 0.565], [0.62, 0.552], [0.54, 0.549], [0.46, 0.557]],
    MOUTH = [[-0.5, 0.215], [0.5, 0.215], [0.565, 0.3], [0.5, 0.415], [0.42, 0.445], [-0.42, 0.445], [-0.5, 0.415], [-0.565, 0.3]],
    DUCT = [[0.625, 0.22], [0.735, 0.228], [0.77, 0.25], [0.8, 0.33], [0.785, 0.4], [0.76, 0.43], [0.65, 0.44], [0.625, 0.42], [0.612, 0.33], [0.61, 0.24]];
  pit("dark", nose(LAMP), LAMP, front, 0.02);
  pit("dark", nose(MOUTH), MOUTH, front, 0.07);
  pit("dark", nose(DUCT), DUCT, front, 0.06);
  let wire = [];
  mesh(wire, MOUTH.map(([x, y]) => [max(-0.03, x), y]), front, 0.06, 0.06);
  bag.add("wire", wire);
  bag.add("paint", lay([[0, 0.33], [0.56, 0.33]], front, bead(0.011, 0.014), { step: 0.1, sink: 0.03 }));
  for (const [x, y, r] of [[0.55, 0.578, 0.021], [0.65, 0.598, 0.023], [0.735, 0.617, 0.02]]) {
    const ring = Array.from({ length: 10 }, (_, i) => [x + r * cos((i * PI) / 5), y + r * sin((i * PI) / 5)]);
    bag.add("silver", lay(ring, front, bead(0.004, 0.008), { closed: true, step: 0.2, sink: 0.014 }));
    const c = front(x, y),
      rim = ring.map((q) => front(q[0], q[1]));
    bag.add("lens", outward(rim.map((q, i) => [{ p: c.p.map((s, k) => s + c.n[k] * 0.002), n: c.n }, ...[q, rim[(i + 1) % 10]].map((s) => ({ p: s.p.map((d, k) => d - s.n[k] * 0.012), n: unit(s.n.map((d, k) => d + (s.p[k] - c.p[k]) * 14)) }))]), [0, 0.4, 0]));
  }
  const WARM = [1, 0.93, 0.78];
  bag.add("lit", lay(curve([[0.43, 0.577], [0.56, 0.598], [0.7, 0.627], [0.782, 0.644]]), front, [[-0.006, 0, WARM], [0.005, 0, WARM]], { step: 0.07, sink: 0.004 }));
  // kaputtaki hava çıkışları
  const VENT = [[0.2, -1.36], [0.44, -1.22], [0.46, -1.07], [0.22, -1.2]];
  const out = job.take((t) => t[0].p[1] > 0.6 && t[0].p[1] < 0.86, xz, VENT);
  bag.add("dark", sunk([...out, ...out.more()], 0.014));
  // ---- yan: kapı arkasındaki büyük hava girişi
  const SCOOP = [[0.478, 0.69], [0.49, 0.705], [0.66, 0.74], [0.82, 0.747], [0.838, 0.735], [0.8, 0.61], [0.755, 0.48], [0.735, 0.45], [0.705, 0.432], [0.67, 0.445], [0.58, 0.545], [0.52, 0.622]];
  pit("dark", job.flank(SCOOP), SCOOP, side, 0.05);
  for (const k of [0.3, 0.6]) bag.add("matte", lay([[0.535 + k * 0.14, 0.69 - k * 0.22], [0.815 - k * 0.1, 0.725 - k * 0.24]], side, bead(0.008, 0.012), { step: 0.1, sink: 0.024 }));
  // ---- arka: boydan boya stop, plaka yuvası, difüzör
  const BAR = curve([[-0.012, 0.69], [0.5, 0.692], [0.76, 0.71], [0.79, 0.75], [0.77, 0.782], [0.5, 0.79], [-0.012, 0.79]], true, 2),
    SLOT = frame(-0.012, 0.49, 0.27, 0.62, 0.02),
    DIFF = [[-0.02, 0.15], [0.5, 0.15], [0.66, 0.2], [0.68, 0.33], [0.6, 0.385], [-0.02, 0.385]];
  bag.add("smoke", sunk(tail(BAR), 0.01));
  bag.add("gap", wall(BAR, rear, 0.012));
  pit("matte", tail(SLOT), SLOT, rear, 0.014);
  pit("matte", tail(DIFF), DIFF, rear, 0.05);
  const RED = [0.95, 0.04, 0.02],
    WINE = [0.3, 0.008, 0.008];
  bag.add("lit", lay([[0, 0.745], [0.5, 0.746], [0.74, 0.752]], rear, [[-0.011, 0, WINE], [0, 0.003, RED], [0.011, 0, WINE]], { step: 0.12, sink: 0.004 }));
  bag.add("brake", lay([[0.28, 0.742], [0.5, 0.743], [0.745, 0.75]], rear, [[-0.026, 0.004], [0.026, 0.004]], { step: 0.12 }));
  // ---- çift beyaz şerit ve kapıdaki numara yeri boyanın kendisinden kesilir
  job.inside(0.85, posts, 0.34);
  const top = (t) => t.every((q) => q.p[1] > 0.455) && t.every((q) => q.n[1] > 0.12 || q.p[2] < 0),
    strip = job.tris.filter(top),
    others = job.tris.filter((t) => !top(t)),
    [band, left] = cut(strip.flatMap((t) => cut([t], (p) => p[0] - 0.165).flat()), (p) => max(0.07 - p[0], p[0] - 0.255));
  (bag.add("stripe", band), (job.tris = [...others, ...left]));
  bag.add("stripe", job.flank(frame(-0.33, 0.42, 0.19, 0.76, 0.03)));
  bag.add("matte", job.cut((p) => p[1] - 0.2));
  bag.add("paint", job.tris);
  job.floor(0.14);
  job.wells(0.16, [[0.012, -0.004], [0.002, 0.011], [-0.018, 0.011], [-0.03, 0]], "gloss");
  // kapı, kaput ve bagaj aralıkları
  gap(curve([[-0.56, 0.9], [-0.68, 0.76], [-0.71, 0.55], [-0.64, 0.3], [-0.6, 0.22]]), side);
  gap(curve([[0.44, 0.9], [0.43, 0.72], [0.4, 0.5], [0.36, 0.22]]), side);
  gap(curve([[0, 0.845], [0.45, 0.845], [0.66, 0.84]]), rear);
  // ---- ön dudak, marşpiyel
  const lip = [];
  for (let i = 0; i <= 22; i++) {
    const u = (i / 22) * 0.665,
      { p } = S.round(u, 0.14),
      n = unit([p[0] * 0.8, 0, -abs(p[2]) * 0.9 * (1 - u * 0.75)]),
      out = 0.115 - 0.075 * u,
      rise = 0.02 * soft(0.4, 0.665, u);
    lip.push([[p[0] * 0.97, 0.168, p[2] + 0.05], [p[0] + n[0] * out, 0.15 + rise, p[2] + n[2] * out], [p[0] + n[0] * (out + 0.004), 0.132 + rise, p[2] + n[2] * (out + 0.004)], [p[0] * 0.97, 0.125, p[2] + 0.06]]);
  }
  bag.add("matte", outward(hull(lip, false), [0, 0.148, -1.4]));
  const sill = [[0.78, 0.25], [0.885, 0.235], [0.93, 0.175], [0.925, 0.145], [0.78, 0.13]];
  bag.add("matte", outward(hull([[-0.875, 0.1], [-0.85, 0.8], [-0.72, 1], [0.72, 1], [0.85, 0.8], [0.875, 0.1]].map(([z, k]) => sill.map(([x, y]) => [0.78 + (x - 0.78) * k, y, z]))), [0.83, 0.19, 0]));
  // ---- arka kanat: kanat biçimli kesit, ayaklar, yan plakalar
  const foil = [[-0.17, 0.0], [-0.13, 0.022], [-0.02, 0.03], [0.1, 0.02], [0.19, 0.004], [0.19, -0.004], [0.06, 0.002], [-0.08, -0.004], [-0.15, -0.014]],
    wing = Array.from({ length: 8 }, (_, i) => {
      const x = (i / 7) * 0.82,
        sag = 0.018 * (1 - (x / 0.82) ** 2);
      return foil.map(([z, y]) => [x, 1.155 + sag + y * 1.05 + z * 0.1, 1.86 + z]);
    });
  bag.add("matte", outward(hull(wing, true, true), [0.4, 1.16, 1.86]));
  const plate = [[1.64, 1.06], [1.7, 1.205], [1.78, 1.235], [2.06, 1.24], [2.08, 1.13], [2.02, 1.06]];
  for (const [x, s] of [[0.845, 1], [0.818, -1]]) {
    const out = [];
    for (let i = 1; i < plate.length - 1; i++) out.push([plate[0], plate[i], plate[i + 1]].map(([z, y]) => ({ p: [x, y, z], n: [s, 0, 0] })));
    bag.add("paint", out.map((t) => (cross(minus(t[1].p, t[0].p), minus(t[2].p, t[0].p))[0] * s < 0 ? [t[0], t[2], t[1]] : t)));
  }
  bag.add("paint", outward(hull([0.845, 0.818].map((x) => plate.map(([z, y]) => [x, y, z]))), [0.83, 1.15, 1.86]));
  bag.add("matte", outward(hull([[0.845, 1.79, 1.95], [0.93, 1.79, 1.94], [1.03, 1.775, 1.9], [1.17, 1.79, 1.9]].map(([y, a, b]) => [[0.505, y, a], [0.505, y, b], [0.53, y, b], [0.53, y, a]])), [0.517, 1, 1.86]));
  // difüzör yüzgeçleri
  for (const x of [0.06, 0.2, 0.34]) bag.add("matte", outward(hull([[1.98, 0.19], [2.065, 0.235]].map(([z, y]) => [[x - 0.007, y, z], [x + 0.007, y, z], [x + 0.007, 0.35, z], [x - 0.007, 0.35, z]])), [x, 0.25, 2.03]));
  return bag.done();
}

const models = {},
  modelOf = (sport) => (models[sport ? 1 : 0] ||= sport ? buildEjder() : buildEfe()),
  litMat = new MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  HUES = { gloss: 0x0a0b0e, glass: 3425873, dark: 0x0b0905, matte: 0x1a1712, wire: 0x3a3a3c, stop: 0x9c0d10, chrome: 0xe9edf0, silver: 0xa9afb5, lamp: 0xdfe6ea, rib: 0x8f999f, lens: 0xc4ccd2, amber: 0xe87d12, white: 0xe6e9ea, smoke: 0x2a0a0c, stripe: 0xf4f2ea, gap: 0x030302 };
/** Yere düşen gölgenin sade biçimi */
export const shadeOf = (sport) =>
  (models[sport ? "wide" : "tall"] ||= silhouette(sport ? ejder : efe, sport ? hull([0, 0.84].map((x) => [[x, 1.15, 1.69], [x, 1.18, 1.86], [x, 1.16, 2.05]])) : []));
/** Efe'nin uzaktan görünen sade gövdesi. shut: camı kapkara çizilir (içi görünmeyen araçta) */
export function farBody({ o, part, box }, paint, shut) {
  const model = (models.rough ||= buildEfe(true));
  for (const [name, g] of Object.entries(model)) if (name !== "glass" || shut) part(o, g, name === "paint" ? paint : HUES[name], 0, 0, 0);
  for (const q of [-1, 1]) box(o, HUES.dark, q * 0.925, 0.985, -0.66, 0.17, 0.105, 0.07);
  (box(o, 0xf6f4ea, 0, 0.43, -2.146, 0.46, 0.108, 0.01), box(o, 0xf6f4ea, 0, 0.69, 2.1, 0.46, 0.108, 0.01));
}
/** Frene basınca yanan parçalar */
export const brakeOf = (sport) => modelOf(sport).brake.clone();

/**
 * Gövdeyi kurar. h: { o, part, rbox, rod, ball, box, block, seated }
 * open: içi görünen araçta { people, glass, room, folk }
 */
export function carBody(h, paint, open, sport) {
  const { o, part, rbox, rod, box, block, seated } = h,
    S = sport ? ejder : efe,
    model = modelOf(sport),
    spot = (q, z, y, out = 0) => {
      const { p, n } = S.side(z, y);
      return [q * (p[0] + n[0] * out), p[1] + n[1] * out, p[2]];
    };
  for (const [name, g] of Object.entries(model)) {
    if (name === "glass" && open) open.glass.push(g.clone());
    else if (name === "paint") part(o, g, paint, 0, 0, 0);
    else if (HUES[name] !== undefined) part(o, g, HUES[name], 0, 0, 0);
  }
  // plaka: s 1 arkada, -1 önde; k küçültme
  const plate = (y, z, s, k = 1) => {
    (rbox(o, 0xf6f4ea, 0, y, z, 0.46 * k, 0.108 * k, 0.012), box(o, 0x1f4fb0, -0.205 * s * k, y, z + s * 0.007, 0.036 * k, 0.096 * k, 0.003));
    for (const [x, w] of [[-0.15, 0.022], [-0.115, 0.022], [-0.06, 0.026], [-0.022, 0.026], [0.016, 0.026], [0.075, 0.022], [0.112, 0.022], [0.149, 0.022]]) box(o, 0x17181c, x * s * k, y, z + s * 0.0072, w * k, 0.058 * k, 0.002);
  };
  // yuvarlak parça: ekseni z
  const round = (name, hue, x, y, z, s = 1) => (part(o, (model[name] ||= ROUND[name]()), hue, x, y, z).rotation.y = (-s * PI) / 2);
  for (const q of [-1, 1])
    if (sport) {
      const a = spot(q, -0.5, 0.9);
      (rod(o, HUES.gloss, a, [q * 0.9, 0.965, -0.47], 0.014), h.ball(o, paint, q * 0.945, 0.985, -0.46, 0.088, 0.05, 0.075), h.ball(o, 0x1c2024, q * 0.945, 0.985, -0.397, 0.076, 0.041, 0.018));
      for (const x of [0.43, 0.555]) (round("pipe", 0xd4d8dc, q * x, 0.245, 2.1), round("hole", HUES.dark, q * x, 0.245, 2.1));
      const d = spot(q, 0.28, 0.79, 0.006);
      rbox(o, HUES.gloss, ...d, 0.014, 0.022, 0.15);
    } else {
      const a = spot(q, -0.68, 0.945);
      (rod(o, HUES.dark, a, [q * 0.87, 0.965, -0.665], 0.016), rbox(o, HUES.dark, q * 0.925, 0.985, -0.66, 0.17, 0.105, 0.07), box(o, 0xc6ced4, q * 0.925, 0.985, -0.6235, 0.145, 0.082, 0.004));
      for (const z of [0.12, 0.72]) {
        const d = spot(q, z, 0.79, 0.004);
        (box(o, HUES.dark, ...d, 0.01, 0.046, 0.17), rbox(o, HUES.chrome, d[0] + q * 0.014, d[1] + 0.004, z, 0.018, 0.018, 0.145));
      }
      // silecekler
      const [w0, w1] = [S.front(0.3, 0.938).p, S.front(0.04, 0.985).p];
      q > 0 ? rod(o, HUES.dark, [w0[0], w0[1] + 0.006, w0[2] - 0.012], [-w1[0], w1[1] + 0.006, w1[2] - 0.016], 0.006) : rod(o, HUES.dark, [-0.12, w0[1] + 0.006, S.front(0.12, 0.938).p[2] - 0.012], [-0.47, 0.991, S.front(0.47, 0.985).p[2] - 0.016], 0.006);
    }
  if (sport) (plate(0.555, S.rear(0, 0.555).p[2] - 0.006, 1), plate(0.262, -2.075, -1, 0.72));
  else {
    (plate(0.43, S.front(0, 0.43).p[2] - 0.078, -1), plate(0.69, S.rear(0, 0.69).p[2] + 0.001, 1));
    (rod(o, 0x9a9da0, [-0.5, 0.262, 1.85], [-0.5, 0.25, 2.12], 0.03), rod(o, 0x040403, [-0.5, 0.25, 2.118], [-0.5, 0.25, 2.1215], 0.023));
    // ızgaradaki arma, kısa anten
    (round("badge", HUES.chrome, 0, 0.678, -2.072, -1), round("gem", 0xa31218, 0, 0.678, -2.072, -1));
    rod(o, 0x20242c, [0.66, 0.9, -0.98], [0.66, 1.32, -0.86], 0.0045);
  }
  if (open) {
    // içi: koltuklar, göğüs, direksiyon ve içindekiler
    const seat = sport ? 0x8c1d22 : 0x3a3d44,
      size = sport ? 0.84 : 1,
      wide = sport ? 1.3 : 1.44;
    open.room.push((model.room ||= tinted(model.lining, sport ? 0x131316 : 0x8d8a82)).clone(), (model.deck ||= tinted(model.sole, 0x17181c)).clone());
    open.room.push(block(wide - 0.14, 0.09, 0.2, 0, sport ? 0.9 : 0.935, sport ? -0.42 : -0.72, 0x24262b));
    for (const u of [-1, 1]) open.room.push(block(sport ? 0.38 : 0.42, sport ? 0.28 : 0.24, 0.1, u * (sport ? 0.27 : 0.36), sport ? 0.94 : 0.99, sport ? 0.42 : 0.2, seat), ...(sport ? [] : [block(0.22, 0.09, 0.07, u * 0.36, 1.17, 0.22, seat)]));
    sport || open.room.push(block(1.2, 0.22, 0.12, 0, 0.98, 0.98, seat));
    open.room.push(h.ring(sport ? [-0.27, 0.95, -0.18] : [-0.36, 1.0, -0.42]));
    for (const [q, x, z] of open.people) open.folk.push(...seated(sport ? { ...q, size } : q).map((g) => g.translate(x, sport ? 0.455 : 0.6, z + (sport ? 0.22 : 0.05))));
  }
  // bake sonrası: kendi ışığı olan parçalar
  return () => {
    if (!model.lit) return;
    const q = new Mesh(model.lit.clone(), litMat);
    ((q.userData.noShadow = true), o.add(q));
  };
}

// ---- tekerlekler
const ROUND = {
  pipe: () => solid(spin([[-0.11, 0.05], [0.026, 0.051], [0.03, 0.046], [-0.03, 0.043]], 16)),
  hole: () => solid(spin([[-0.02, 0.046], [-0.02, 0]], 16)),
  badge: () => solid(spin([[0, 0.04], [0.01, 0.038], [0.013, 0.031], [0.009, 0.028]], 18)),
  gem: () => solid(spin([[0.009, 0.029], [0.013, 0.014], [0.0135, 0]], 18)),
};
const wheels = {};
function wheelOf(sport) {
  if (wheels[sport ? 1 : 0]) return wheels[sport ? 1 : 0];
  const bag = new Bag(),
    add = (kind, tris) => bag.add(kind, tris, 1),
    u = TYRE,
    R = sport ? 0.264 : 0.238; // lastiğin iç yarıçapı
  add("tyre", spin([[-0.084, R], [-0.1, u - 0.05], [-0.086, u - 0.006], [-0.066, u], [0.066, u], [0.086, u - 0.006], [0.1, u - 0.03], [0.1, R + 0.018], [0.084, R]], sport ? 32 : 22));
  add("lip", spin([[0.084, R + 0.008], [0.094, R + 0.002], [0.092, R - 0.005], [0.078, R - 0.012]], sport ? 32 : 22));
  // arkası kapalı: içten bakınca koyu
  add("dark", spin([[-0.084, R + 0.002], [-0.05, 0.02]], 14));
  if (sport) {
    // beş çift kol, derin göbek, fren diski
    add("dark", spin([[-0.02, 0], [-0.02, 0.25], [0.08, 0.25]], 24).map((t) => [t[0], t[2], t[1]].map((q) => ({ ...q, n: q.n.map((c) => -c) }))));
    (add("disc", spin([[0.0, 0.172], [0.0, 0.1]], 24)), add("rim", spin([[0.045, 0.25], [0.078, 0.236], [0.082, 0.252]], 32)));
    for (let i = 0; i < 5; i++)
      for (const s of [-1, 1]) {
        const a = (i * 2 * PI) / 5 + s * 0.09,
          b = (i * 2 * PI) / 5 + s * 0.23,
          ring = (r, w, k, x0, x1) => {
            const c = [sin(k), cos(k)],
              d = [cos(k), -sin(k)];
            return [[x0, -w], [x1, -w * 0.7], [x1, w * 0.7], [x0, w]].map(([x, t]) => [x, c[0] * r + d[0] * t, c[1] * r + d[1] * t]);
          },
          m = [0.05, 0.14 * sin(b), 0.14 * cos(b)];
        add("rim", outward(hull([ring(0.03, 0.017, a, 0.02, 0.058), ring(0.14, 0.014, (a + b) / 2, 0.03, 0.068), ring(0.245, 0.015, b, 0.045, 0.084)]), m));
      }
    add("rim", spin([[0.058, 0.052], [0.066, 0.044], [0.066, 0]], 12));
    add("hub", spin([[0.0665, 0.024], [0.074, 0.02], [0.075, 0]], 10));
  } else {
    // sac jant: kenara doğru kabaran tabak, soğutma delikleri, krom göbek
    add("rim", spin([[0.08, 0.228], [0.058, 0.212], [0.056, 0.17], [0.07, 0.12], [0.07, 0.07]], 22));
    for (let i = 0; i < 10; i++) {
      const w = (i * 2 * PI) / 10,
        c = [0.19 * sin(w), 0.19 * cos(w)],
        pts = Array.from({ length: 7 }, (_, k) => {
          const z = (k * 2 * PI) / 7;
          return { p: [0.0585, c[0] + 0.019 * sin(z), c[1] + 0.019 * cos(z)], n: [1, 0, 0] };
        }),
        mid = { p: [0.0585, ...c], n: [1, 0, 0] };
      add("dark", pts.map((p, k) => [mid, pts[(k + 1) % 7], p]).map((t) => (cross(minus(t[1].p, t[0].p), minus(t[2].p, t[0].p))[0] < 0 ? [t[0], t[2], t[1]] : t)));
    }
    add("hub", spin([[0.07, 0.074], [0.084, 0.07], [0.097, 0.05], [0.1, 0.026], [0.1, 0]], 14));
  }
  return (wheels[sport ? 1 : 0] = bag.done());
}
const shades = {};
export const wheelShade = (r) => (shades[r] ||= solid(spin([[0.1, 0], [0.1, r], [-0.1, r], [-0.1, 0]], 12)));
/** d: tekerin takımı, s: dış yanı (±1), rim: seçilen jant rengi ya da 0 */
export function carWheel({ part }, d, s, sport, rim) {
  const hues = { tyre: 0x14120e, dark: 0x0b0905, disc: 0x8b9096, lip: 0xe3e6ea, rim: rim || (sport ? 0xd9a93a : 0xb9bfc4), hub: sport ? 0x17181c : 0xe9edf0 };
  for (const [name, g] of Object.entries(wheelOf(sport))) part(d, g, hues[name], 0, 0, 0).rotation.y = s > 0 ? 0 : PI;
}

/** Taksinin damalı kuşağı, polisin mavi kuşağı: yüzeyin üstüne serilir */
let dress = null;
export function livery({ o, part }, job) {
  if (!dress) {
    const bag = new Bag(),
      tile = (kind, a, b, y, w) => bag.add(kind, lay([[a, y], [b, y]], efe.side, [[-w, 0.004], [w, 0.004]], { step: 0.12 }));
    for (let k = 0; k < 17; k++) (tile(k % 2 ? "kara" : "ak", -0.645 + k * 0.083, -0.645 + (k + 1) * 0.083, 0.655, 0.021), tile(k % 2 ? "ak" : "kara", -0.645 + k * 0.083, -0.645 + (k + 1) * 0.083, 0.613, 0.021));
    (tile("mavi", -0.66, 0.8, 0.62, 0.085), tile("al", -0.66, 0.8, 0.722, 0.012));
    dress = bag.done();
  }
  for (const [name, hue] of job === "taksi" ? [["kara", 0x15161a], ["ak", 0xfdfdf5]] : [["mavi", 0x16336f], ["al", 0xd42a2a]]) part(o, dress[name], hue, 0, 0, 0);
}
/** Kaputun (z < 0) ya da bagajın ortasındaki nokta: yazılar buraya yatırılır. [yükseklik, eğim] */
export function deck(z) {
  const find = z < 0 ? efe.front : efe.rear,
    at = (q) => {
      let [a, b] = [0.8, 0.9];
      for (let i = 0; i < 24; i++) {
        const m = (a + b) / 2;
        (z < 0 ? find(0, m).p[2] < q : find(0, m).p[2] > q) ? (a = m) : (b = m);
      }
      return find(0, a).p[1];
    };
  return [at(z), Math.atan2(at(z + 0.1) - at(z - 0.1), 0.2)];
}
/** Kapının yüzeyi: yan yazılar için yana uzaklık */
export const doorAt = (sport, z, y) => (sport ? ejder : efe).side(z, y).p[0];
