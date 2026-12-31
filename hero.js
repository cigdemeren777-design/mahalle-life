// Hikâyenin iki kişisi: oyuncu (kıvırcık saçlı, tek kaşlı, lacivert eşofmanlı) ve Kübra (küt saçlı, bordo eşofmanlı).
// Bir de sokaktaki kadınlar (LADIES): yazlık kıyafetliler ve düğünden dönenler. Hepsi Kübra'nın iskeletini kullanır.
// Gövde parçaları burada kurulur; eklemler ve hareketler game.js'teki makePerson iskeletinden gelir.
import { keepDrawn } from "./drawn.js";
import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Float32BufferAttribute,
  Matrix4,
  Mesh,
  MeshPhongMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
} from "./three.module.min.js";

const { PI, sin, cos, asin, abs, max, min, exp, hypot, sign, floor } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const smooth = (a, b, v) => ((v = clamp((v - a) / (b - a))), v * v * (3 - 2 * v));
const bump = (v, s) => exp(-(v / s) * (v / s));
/** Tablodan yumuşak ara değer: satırlar [t, a, b, ...]. */
function table(rows) {
  return (t) => {
    let i = 1;
    while (i < rows.length - 1 && rows[i][0] < t) i++;
    const p = rows[i - 1],
      q = rows[i],
      o = rows[i - 2] || p,
      r = rows[i + 1] || q,
      h = q[0] - p[0],
      k = clamp((t - p[0]) / h),
      k2 = k * k,
      k3 = k2 * k;
    return p.slice(1).map((v, j) => {
      const w = q[j + 1],
        m0 = o === p ? (w - v) / h : (w - o[j + 1]) / (q[0] - o[0]),
        m1 = r === q ? (w - v) / h : (r[j + 1] - v) / (r[0] - p[0]);
      return (2 * k3 - 3 * k2 + 1) * v + (k3 - 2 * k2 + k) * h * m0 + (3 * k2 - 2 * k3) * w + (k3 - k2) * h * m1;
    });
  };
}

/** Örgü sıklığı: 1 yakın görünüş, 0,45 uzak görünüş ve yere düşen gölge. */
let Q = 1;
const q = (n, low = 5) => max(low, Math.round(n * Q));
/** Izgaradan yüzey: f(i/n, j/m) → [x, y, z, u, v]. flip verilmezse dış yüz hacimden bulunur. */
function sheet(n, m, f, flip) {
  const pos = [],
    uv = [],
    idx = [];
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const p = f(i / n, j / m);
      pos.push(p[0], p[1], p[2]);
      uv.push(p[3], p[4]);
      if (i < n && j < m) {
        const a = j * (n + 1) + i,
          b = a + 1,
          c = a + n + 1,
          d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
  if (flip === undefined) {
    const mid = [0, 1, 2].map((k) => pos.reduce((q, v, i) => q + (i % 3 === k ? v : 0), 0) / (pos.length / 3));
    let vol = 0;
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map((q) => mid.map((v, k) => pos[idx[i + q] * 3 + k] - v));
      vol += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
    }
    flip = vol < 0;
  }
  if (flip) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** Yüzeyi tersyüz eder. */
function turn(g) {
  const a = g.index.array;
  for (let i = 0; i < a.length; i += 3) [a[i + 1], a[i + 2]] = [a[i + 2], a[i + 1]];
  g.computeVertexNormals();
  return g;
}
/** Kapalı halkaların dikiş yerindeki ışık kırığını siler. */
function weld(g, n, m) {
  const a = g.attributes.normal;
  for (let j = 0; j <= m; j++) {
    const p = j * (n + 1),
      q = p + n,
      v = new Vector3(a.getX(p) + a.getX(q), a.getY(p) + a.getY(q), a.getZ(p) + a.getZ(q)).normalize();
    a.setXYZ(p, v.x, v.y, v.z);
    a.setXYZ(q, v.x, v.y, v.z);
  }
  return g;
}

// ---------- Baş ----------
const HEADS = {
  ben: {
    h: 0.43,
    // [yükseklik, yarı genişlik, ön, arka]; çene 0
    shape: table([
      [-0.014, 0.004, 0.06, -0.05],
      [-0.011, 0.02, 0.078, -0.026],
      [-0.002, 0.035, 0.092, 0.002],
      [0.014, 0.047, 0.1, 0.03],
      [0.036, 0.059, 0.103, 0.054],
      [0.064, 0.072, 0.103, 0.073],
      [0.1, 0.087, 0.103, 0.09],
      [0.15, 0.103, 0.104, 0.107],
      [0.2, 0.113, 0.104, 0.118],
      [0.25, 0.117, 0.104, 0.123],
      [0.3, 0.118, 0.105, 0.124],
      [0.345, 0.114, 0.101, 0.118],
      [0.385, 0.101, 0.086, 0.104],
      [0.413, 0.074, 0.058, 0.076],
      [0.428, 0.034, 0.024, 0.034],
      [0.43, 0.004, 0.002, 0.004],
    ]),
    nose: table([
      [0.064, 0, 0.021],
      [0.072, 0.008, 0.024],
      [0.079, 0.046, 0.0255],
      [0.091, 0.068, 0.0265],
      [0.107, 0.071, 0.0255],
      [0.133, 0.062, 0.021],
      [0.165, 0.05, 0.0155],
      [0.2, 0.042, 0.0145],
      [0.23, 0.026, 0.0145],
      [0.258, 0.012, 0.018],
      [0.285, 0, 0.022],
    ]),
    relief: (x, y) => {
      const a = abs(x);
      return (
        0.015 * bump(a - 0.029, 0.0125) * bump(y - 0.097, 0.0135) - // burun kanadı
        0.0125 * bump(a - 0.049, 0.027) * bump(y - 0.24, 0.019) + // göz çukuru
        0.0085 * bump(a - 0.049, 0.021) * bump(y - 0.236, 0.0135) +
        0.006 * bump(y - 0.288, 0.016) * bump(a, 0.08) + // kaş kemiği
        0.0065 * bump(a - 0.066, 0.026) * bump(y - 0.178, 0.03) - // elmacık
        0.005 * bump(a - 0.062, 0.02) * bump(y - 0.105, 0.03) +
        0.0085 * bump(x, 0.033) * bump(y - 0.0655, 0.0085) +
        0.0075 * bump(x, 0.028) * bump(y - 0.0515, 0.008) -
        0.004 * bump(x, 0.036) * bump(y - 0.0585, 0.0035) +
        0.006 * bump(x, 0.026) * bump(y - 0.016, 0.014)
      );
    },
    skin: "#d1935e",
    ear: [0.113, 0.212, 0.014, 0.05],
  },
  kubra: {
    h: 0.36,
    shape: table([
      [-0.012, 0.005, 0.066, -0.054],
      [-0.008, 0.024, 0.086, -0.026],
      [0.002, 0.042, 0.099, 0.004],
      [0.022, 0.061, 0.106, 0.036],
      [0.05, 0.082, 0.108, 0.064],
      [0.085, 0.102, 0.109, 0.088],
      [0.125, 0.115, 0.109, 0.106],
      [0.165, 0.121, 0.109, 0.116],
      [0.21, 0.123, 0.109, 0.12],
      [0.255, 0.12, 0.106, 0.117],
      [0.3, 0.107, 0.093, 0.104],
      [0.335, 0.078, 0.066, 0.076],
      [0.355, 0.037, 0.03, 0.036],
      [0.36, 0.004, 0.003, 0.004],
    ]),
    nose: table([
      [0.092, 0, 0.014],
      [0.098, 0.008, 0.0155],
      [0.107, 0.027, 0.0155],
      [0.116, 0.031, 0.0145],
      [0.13, 0.023, 0.012],
      [0.15, 0.014, 0.0105],
      [0.175, 0.006, 0.011],
      [0.2, 0, 0.014],
    ]),
    relief: (x, y) => {
      const a = abs(x);
      return (
        0.0068 * bump(a - 0.0165, 0.008) * bump(y - 0.106, 0.0085) -
        0.0085 * bump(a - 0.051, 0.028) * bump(y - 0.172, 0.018) +
        0.0068 * bump(a - 0.052, 0.023) * bump(y - 0.169, 0.0135) +
        0.0055 * bump(a - 0.068, 0.028) * bump(y - 0.118, 0.026) +
        0.0125 * bump(x, 0.034) * bump(y - 0.0755, 0.0092) +
        0.013 * bump(x, 0.029) * bump(y - 0.0575, 0.0098) -
        0.006 * bump(x, 0.036) * bump(y - 0.0675, 0.0036) +
        0.006 * bump(x, 0.024) * bump(y - 0.014, 0.013)
      );
    },
    skin: "#c98154",
    ear: [0.13, 0.152, 0.02, 0.043],
  },
};
/**
 * Sokaktaki kadınlar. Hepsi uzun kollu, kapalı yakalı üst ve uzun pantolon giyer.
 * cut: "dalgali" | "uzun" | "kut" | "topuz" | "kuyruk". print: "cicek" | "cizgi" | "".
 */
export const STREET_LADIES = [
  { skin: "#e6b48e", hair: "#c99a52", eye: "#4f7fa8", lips: "#c4574f", cut: "dalgali", wear: "pantolon", top: "#f3efe6", low: "#4d6f9a", shoe: "sandal", shades: true, bag: "#b0793f" },
  { skin: "#d9a37a", hair: "#4a2a19", eye: "#6d4524", lips: "#b8483f", cut: "uzun", wear: "pantolon", top: "#f0b93a", low: "#3a3f4c", print: "cicek", ink: "#fff6e0", shoe: "sandal" },
  { skin: "#cf9468", hair: "#17110f", eye: "#3c2415", lips: "#a8433e", cut: "kuyruk", wear: "pantolon", top: "#5fc0a4", low: "#f2eee4", shoe: "spor" },
  { skin: "#e9bd98", hair: "#7a5230", eye: "#5d7a3c", lips: "#c0504c", cut: "kut", wear: "pantolon", top: "#f4f4ef", low: "#2f4a74", print: "cizgi", ink: "#2f5f9e", shoe: "sandal", bag: "#e8dcc0" },
  { skin: "#dba67e", hair: "#1c1310", eye: "#4a2d18", lips: "#a52a35", cut: "topuz", wear: "pantolon", top: "#0f6b52", low: "#1f2a2a", shoe: "sandal", bag: "#d9b45a" },
  { skin: "#ebc09c", hair: "#d2a75f", eye: "#4c86a0", lips: "#b9474c", cut: "topuz", wear: "pantolon", top: "#27407e", low: "#1d2540", shoe: "sandal", bag: "#cfd3da" },
  { skin: "#e2ae86", hair: "#6a2f1c", eye: "#58743a", lips: "#b84a42", cut: "dalgali", wear: "pantolon", top: "#fbf9f4", low: "#2f5f86", shoe: "spor" },
  { skin: "#c68a5e", hair: "#120d0c", eye: "#2f1d12", lips: "#9c4038", cut: "uzun", wear: "pantolon", top: "#f0764a", low: "#6a6a48", shoe: "sandal", shades: true },
  { skin: "#dfab84", hair: "#5b3a24", eye: "#6b4a28", lips: "#b64c55", cut: "kuyruk", wear: "pantolon", top: "#a98bd0", low: "#4b4560", print: "cicek", ink: "#f6ecff", shoe: "sandal" },
  { skin: "#d39c70", hair: "#1a1211", eye: "#422818", lips: "#9f2f38", cut: "dalgali", wear: "pantolon", top: "#c39a4e", low: "#3a2a1c", shoe: "sandal", bag: "#3a2a1c" },
  // Çınar Market'in sahibi Sevim; sokakta dolaşmaz
  { skin: "#e3b08a", hair: "#3a2418", eye: "#5a3a22", lips: "#b4453d", cut: "topuz", wear: "pantolon", top: "#954330", low: "#3b2a24", shoe: "sandal" },
  // Nermin Butik'in sahibi; o da dükkânındadır
  { skin: "#ebc3a0", hair: "#e0b56a", eye: "#4c86a0", lips: "#c23a55", cut: "kut", wear: "pantolon", top: "#c2497d", low: "#2a2430", shoe: "sandal" },
];
const ladyOf = (kind) => (kind[0] === "w" ? STREET_LADIES[+kind.slice(1)] : null);
const ladyHeads = new Map();
const headOf = (kind) => {
  const L = ladyOf(kind);
  if (!L) return HEADS[kind];
  ladyHeads.has(kind) || ladyHeads.set(kind, { ...HEADS.kubra, skin: L.skin });
  return ladyHeads.get(kind);
};
/** Yüz dokusunda ön yüz daha çok yer kaplar; açı → u */
const wrapU = (t) => (abs(t) <= 1.7 ? 0.5 + (t / 1.7) * 0.41 : 0.5 + sign(t) * (0.41 + ((abs(t) - 1.7) / (PI - 1.7)) * 0.09));
const Y0 = -0.02;
const headV = (H, y) => (y - Y0) / (H.h + 0.03 - Y0);
/** Yüzeydeki nokta. t: ön orta 0, +x yönü pozitif */
function skull(H, t, y, out = 0) {
  const [w, f, b] = H.shape(y),
    c = cos(t),
    x = (w + out) * sin(t),
    mid = (b - f) / 2,
    deep = (b + f) / 2 + out;
  let z = mid - deep * sign(c) * abs(c) ** 0.86;
  if (c > 0) {
    const [p, s] = H.nose(y);
    z -= (p * bump(x, s) * (y > 0.28 && H === HEADS.ben ? 0 : 1) + H.relief(x, y)) * smooth(0, 0.35, c);
  }
  return [x, y, z];
}
function headShape(H, n = 54, m = 56) {
  ((n = q(n)), (m = q(m)));
  return weld(
    sheet(n, m, (i, j) => {
      const t = (i * 2 - 1) * PI,
        // alt ve üst uçta halkalar sıklaşır
        k = 0.5 - 0.5 * cos(PI * j),
        y = -0.014 * (H === HEADS.ben ? 1 : 0.857) + (H.h + 0.014 * (H === HEADS.ben ? 1 : 0.857)) * (0.55 * j + 0.45 * k);
      // ön yüzde sütunlar sıklaşır
      const q = t - 0.42 * sin(t);
      return [...skull(H, q, y), wrapU(q), headV(H, y)];
    }),
    n,
    m,
  );
}

/** Yüz boyama yardımcıları: koordinatlar metre (x: kişinin sağı artı, y: çeneden yukarı). */
function facePainter(H, S = 1024) {
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  const P = (x, y) => [wrapU(asin(clamp(x / max(0.01, H.shape(y)[0]), -1, 1))) * S, (1 - headV(H, y)) * S];
  const line = (pts, closed) => {
    const q = new CatmullRomCurve3(pts.map(([x, y]) => new Vector3(x, y, 0)), closed, "catmullrom", 0.5).getPoints(pts.length * 9);
    g.beginPath();
    q.forEach((v, i) => g[i ? "lineTo" : "moveTo"](...P(v.x, v.y)));
    closed && g.closePath();
  };
  return {
    g,
    c,
    P,
    S,
    fill(pts, color) {
      line(pts, true);
      g.fillStyle = color;
      g.fill();
    },
    stroke(pts, w, color) {
      line(pts, false);
      g.strokeStyle = color;
      g.lineWidth = w * S;
      g.lineCap = g.lineJoin = "round";
      g.stroke();
    },
    clip(pts, draw) {
      g.save();
      line(pts, true);
      g.clip();
      draw();
      g.restore();
    },
    soft(x, y, rx, ry, color, a) {
      const [X, Y] = P(x, y),
        sx = abs(P(x + 0.002, y)[0] - X) / 0.002,
        sy = S / (H.h + 0.03 - Y0);
      g.save();
      g.translate(X, Y);
      g.scale(rx * min(sx, 9000), ry * sy);
      g.globalAlpha = a;
      const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      q.addColorStop(0, color);
      q.addColorStop(0.5, color + "88");
      q.addColorStop(1, color + "00");
      g.fillStyle = q;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    },
    dot(x, y, rx, ry, color) {
      const [X, Y] = P(x, y),
        sx = abs(P(x + 0.002, y)[0] - X) / 0.002,
        sy = S / (H.h + 0.03 - Y0);
      g.fillStyle = color;
      g.beginPath();
      g.ellipse(X, Y, rx * sx, ry * sy, 0, 0, 7);
      g.fill();
    },
  };
}
const rand = (n) => ((n = sin(n * 127.1) * 43758.5453), n - floor(n));

function paintBen() {
  const H = HEADS.ben,
    p = facePainter(H),
    { g, S, P } = p;
  g.fillStyle = H.skin;
  g.fillRect(0, 0, S, S);
  // ten: yanakta kızıllık, çene ve şakakta gölge
  for (const q of [-1, 1]) {
    p.soft(q * 0.06, 0.15, 0.035, 0.05, "#c9774a", 0.35);
    p.soft(q * 0.058, 0.1, 0.022, 0.05, "#a8683c", 0.4);
    p.soft(q * 0.05, 0.03, 0.035, 0.03, "#9a6a45", 0.35);
    p.soft(q * 0.049, 0.232, 0.036, 0.028, "#a9673d", 0.5);
    p.soft(q * 0.022, 0.2, 0.012, 0.06, "#b0713f", 0.45);
  }
  p.soft(0, 0.15, 0.012, 0.08, "#eebc85", 0.6);
  p.soft(0, 0.1, 0.017, 0.016, "#e3a36e", 0.6);
  p.soft(0, 0.0745, 0.034, 0.0085, "#6e3b20", 0.75);
  p.soft(0, 0.325, 0.07, 0.03, "#e3ab74", 0.5);
  // burun kanadı çizgisi ve gülümseme çizgisi
  for (const q of [-1, 1]) {
    p.stroke([[q * 0.036, 0.115], [q * 0.0445, 0.1], [q * 0.038, 0.085]], 0.003, "#8a4c2aaa");
    p.soft(q * 0.029, 0.16, 0.008, 0.06, "#9c5c33", 0.45);
    p.stroke([[q * 0.05, 0.088], [q * 0.0555, 0.074], [q * 0.0535, 0.058]], 0.0024, "#a0643a55");
    p.dot(q * 0.015, 0.0775, 0.0065, 0.0028, "#5c2f1ccc");
  }
  // kirli sakal
  for (let k = 0; k < 620; k++) {
    const x = (rand(k) * 2 - 1) * 0.066,
      y = -0.004 + rand(k + 900) * 0.085;
    if (y > 0.074 - 0.2 * abs(x) + 0.03 * rand(k * 3) || (abs(x) < 0.028 && y > 0.045)) continue;
    p.dot(x, y, 0.0006, 0.0009, "#4a2f2255");
  }
  // gözler: ağır kapak, koyu kahve göz
  for (const q of [-1, 1]) {
    const X = (v) => q * (0.049 + v),
      eye = [[X(-0.0235), 0.2325], [X(-0.012), 0.2415], [X(0.002), 0.2455], [X(0.015), 0.2425], [X(0.0255), 0.2355], [X(0.014), 0.2265], [X(0), 0.2235], [X(-0.013), 0.2265]];
    p.fill([[X(-0.027), 0.233], [X(-0.014), 0.25], [X(0.002), 0.2565], [X(0.018), 0.252], [X(0.0295), 0.2365], [X(0.016), 0.232], [X(-0.013), 0.232]], "#b97a4b");
    p.fill(eye, "#e2e0da");
    p.clip(eye, () => {
      p.dot(X(-0.001), 0.2375, 0.0098, 0.0108, "#1a0f0a");
      p.dot(X(-0.001), 0.2375, 0.0084, 0.0094, "#4b2c18");
      p.dot(X(-0.001), 0.2375, 0.0046, 0.0052, "#0a0605");
      p.dot(X(-0.001) + 0.003, 0.2398, 0.0021, 0.0023, "#ffffff");
      p.fill([[X(-0.027), 0.235], [X(-0.012), 0.2395], [X(0.002), 0.2425], [X(0.015), 0.2405], [X(0.028), 0.236], [X(0.02), 0.256], [X(-0.02), 0.256]], "#b97a4b");
    });
    p.stroke([[X(-0.0235), 0.2325], [X(-0.012), 0.2392], [X(0.002), 0.2425], [X(0.015), 0.2405], [X(0.027), 0.2345]], 0.0042, "#1d120e");
    p.stroke([[X(-0.021), 0.2305], [X(-0.013), 0.226], [X(0), 0.223], [X(0.014), 0.226], [X(0.025), 0.2345]], 0.0016, "#7c4a30aa");
    p.stroke([[X(-0.024), 0.24], [X(-0.012), 0.2515], [X(0.002), 0.2565], [X(0.018), 0.2525], [X(0.029), 0.241]], 0.0018, "#7d492baa");
    p.stroke([[X(-0.018), 0.219], [X(0.002), 0.2135], [X(0.018), 0.2185]], 0.002, "#a5653c66");
  }
  // tek kaş: iki yay ortada birleşir (hacmi ayrıca eklenir)
  p.fill([[-0.093, 0.262], [-0.088, 0.279], [-0.07, 0.294], [-0.045, 0.297], [-0.02, 0.289], [0, 0.283], [0.02, 0.289], [0.045, 0.297], [0.07, 0.294], [0.088, 0.279], [0.093, 0.262], [0.075, 0.274], [0.048, 0.279], [0.02, 0.272], [0, 0.265], [-0.02, 0.272], [-0.048, 0.279], [-0.075, 0.274]], "#0d0d12");
  for (let k = 0; k < 70; k++) {
    const x = (k / 69) * 2 - 1,
      y = 0.272 + 0.012 * sin(abs(x) * 2.6) - 0.018 * smooth(0.75, 1, abs(x));
    p.stroke([[x * 0.092, y - 0.004], [x * 0.092 + sign(x) * 0.003, y + 0.01]], 0.0016, "#0d0d12");
  }
  // dudak
  p.fill([[-0.031, 0.0595], [-0.014, 0.068], [-0.004, 0.0705], [0, 0.069], [0.004, 0.0705], [0.014, 0.068], [0.031, 0.0595], [0.012, 0.0585], [-0.012, 0.0585]], "#bd7566");
  p.fill([[-0.031, 0.0595], [-0.012, 0.0585], [0.012, 0.0585], [0.031, 0.0595], [0.017, 0.0475], [0, 0.044], [-0.017, 0.0475]], "#cf8a7b");
  p.stroke([[-0.033, 0.0605], [-0.012, 0.058], [0.012, 0.058], [0.034, 0.0625]], 0.0022, "#6d3529");
  p.soft(0, 0.0515, 0.013, 0.004, "#f0b5a6", 0.6);
  // sağ yanaktaki ben
  p.dot(0.057, 0.196, 0.0054, 0.0062, "#0b0807");
  p.dot(-0.052, 0.034, 0.0014, 0.0014, "#3a2318");
  p.dot(0.06, 0.042, 0.0012, 0.0012, "#3a2318");
  // kazınmış yanlar: siyahtan tene nokta nokta geçer
  const grad = (y0, y1, a) => {
    const q = g.createLinearGradient(0, P(0, y1)[1], 0, P(0, y0)[1]);
    q.addColorStop(0, "#0b0b10");
    q.addColorStop(0.45, "#0b0b10e0");
    q.addColorStop(1, "#0b0b1000");
    g.fillStyle = q;
    g.globalAlpha = a;
  };
  grad(0.275, 0.35, 1);
  const [xl] = [wrapU(-1.12) * S],
    xr = wrapU(1.12) * S,
    top = 0,
    low = P(0, 0.27)[1];
  g.fillRect(0, top, xl, low);
  g.fillRect(xr, top, S - xr, low);
  g.globalAlpha = 1;
  // ensede saç daha aşağı iner; kulağın arkasında yumuşak başlar
  grad(0.15, 0.3, 0.1);
  for (let k = 0; k < 8; k++) {
    const t = 1.75 + k * 0.09;
    g.fillRect(0, top, wrapU(-t) * S, P(0, 0.14)[1]);
    g.fillRect(wrapU(t) * S, top, S, P(0, 0.14)[1]);
  }
  g.globalAlpha = 1;
  for (let k = 0; k < 2600; k++) {
    const t = (rand(k + 5) < 0.5 ? -1 : 1) * (0.98 + rand(k) * (PI - 0.98)),
      y = 0.262 + 0.085 * rand(k + 77) ** 0.7 - (abs(t) > 2 ? 0.05 : 0);
    if (abs(t) < 1.14 && y < 0.3) continue;
    g.fillStyle = "#0b0b10";
    g.globalAlpha = 0.35 + 0.65 * smooth(0.262, 0.31, y);
    g.fillRect(wrapU(t) * S, (1 - headV(H, y)) * S, 1.7, 2.3);
  }
  g.globalAlpha = 1;
  // tepe: saçın altı siyah, ön saç çizgisi
  g.fillStyle = "#0b0b10";
  g.fillRect(0, 0, S, P(0, 0.362)[1]);
  p.fill([[-0.13, 0.37], [-0.1, 0.33], [-0.07, 0.325], [-0.03, 0.335], [0.02, 0.35], [0.07, 0.352], [0.1, 0.345], [0.112, 0.33], [0.13, 0.37]], "#0b0b10");
  return p.c;
}

/** Kübra'nın yüzü; L verilirse aynı yüz o kadının teni, gözü, dudağı ve saç rengiyle boyanır. */
function paintKubra(L) {
  const H = L ? { ...HEADS.kubra, skin: L.skin } : HEADS.kubra,
    p = facePainter(H, L ? 512 : 1024),
    { g, S } = p,
    // Kübra'nın kendi rengi ya da tenin k katı
    own = (hex, k) => (L ? shade(L.skin, k) : hex),
    see = L ? 0.62 : 1;
  g.fillStyle = H.skin;
  g.fillRect(0, 0, S, S);
  for (const q of [-1, 1]) {
    p.soft(q * 0.07, 0.115, 0.036, 0.034, "#d0603f", L ? 0.22 : 0.4);
    p.soft(q * 0.08, 0.06, 0.03, 0.035, own("#9c5a37", 0.8), 0.4 * see);
    p.soft(q * 0.052, 0.186, 0.044, 0.024, own("#93502f", 0.76), 0.55 * see);
    p.soft(q * 0.016, 0.15, 0.008, 0.035, own("#a9653f", 0.84), 0.35 * see);
  }
  p.soft(0, 0.135, 0.008, 0.045, own("#e2a071", 1.1), 0.55);
  p.soft(0, 0.113, 0.01, 0.01, own("#e6a67c", 1.12), 0.5);
  p.soft(0, 0.0945, 0.022, 0.006, own("#8a4629", 0.7), 0.6 * see);
  p.soft(0, 0.02, 0.025, 0.018, own("#d99467", 1.08), 0.5);
  p.soft(0, 0.043, 0.025, 0.006, own("#8a4a2e", 0.7), 0.45 * see);
  for (const q of [-1, 1]) {
    p.dot(q * 0.0095, 0.0985, 0.0042, 0.002, own("#5b2718", 0.48) + "cc");
    p.stroke([[q * 0.0225, 0.113], [q * 0.0262, 0.105], [q * 0.022, 0.099]], 0.0018, own("#9a5534", 0.78) + "77");
  }
  for (const q of [-1, 1]) {
    const X = (v) => q * (0.052 + v),
      eye = [[X(-0.026), 0.1605], [X(-0.013), 0.1705], [X(0.002), 0.1745], [X(0.016), 0.1735], [X(0.03), 0.1705], [X(0.016), 0.1595], [X(0), 0.1562], [X(-0.014), 0.1575]];
    // far ve kapak
    p.fill([[X(-0.028), 0.162], [X(-0.015), 0.179], [X(0.003), 0.186], [X(0.02), 0.185], [X(0.035), 0.1755], [X(0.016), 0.17], [X(-0.013), 0.167]], own("#9d5a3a", 0.8));
    p.fill(eye, "#dedbd2");
    p.clip(eye, () => {
      p.dot(X(-0.001), 0.166, 0.0112, 0.0112, L ? shade(L.eye, 0.45) : "#24120a");
      p.dot(X(-0.001), 0.166, 0.0099, 0.0099, L ? L.eye : "#5b3418");
      p.dot(X(-0.001), 0.1635, 0.0072, 0.006, L ? shade(L.eye, 1.5) : "#8f5a2c");
      p.dot(X(-0.001), 0.166, 0.0046, 0.005, "#0a0604");
      p.dot(X(-0.001) + 0.0035, 0.17, 0.0022, 0.0022, "#ffffff");
      p.stroke([[X(-0.026), 0.163], [X(-0.013), 0.1735], [X(0.002), 0.1775], [X(0.016), 0.1765], [X(0.03), 0.173]], 0.008, "#30180f66");
    });
    // kuyruklu eyeliner
    p.fill([[X(-0.0275), 0.1605], [X(-0.013), 0.1722], [X(0.002), 0.1775], [X(0.017), 0.1772], [X(0.031), 0.1762], [X(0.0445), 0.1835], [X(0.036), 0.1725], [X(0.03), 0.1695], [X(0.016), 0.1728], [X(0.002), 0.1738], [X(-0.013), 0.1698]], "#120b0c");
    p.stroke([[X(-0.024), 0.1595], [X(-0.013), 0.1568], [X(0), 0.1555], [X(0.016), 0.1588], [X(0.031), 0.1702]], 0.0018, "#4a2417cc");
    for (let k = 0; k < 4; k++) p.stroke([[X(0.012 + k * 0.007), 0.1765], [X(0.017 + k * 0.0085), 0.1835 - k * 0.0006]], 0.0016, "#120b0c");
    p.stroke([[X(-0.024), 0.167], [X(-0.012), 0.181], [X(0.004), 0.1865], [X(0.022), 0.185], [X(0.035), 0.178]], 0.0016, own("#6d351f", 0.55) + "aa");
    // ince, yay kaş
    p.fill([[X(-0.03), 0.2], [X(-0.012), 0.2075], [X(0.01), 0.211], [X(0.028), 0.2065], [X(0.044), 0.194], [X(0.028), 0.2012], [X(0.01), 0.204], [X(-0.012), 0.2003], [X(-0.0295), 0.193]], L ? shade(L.hair, 0.62) : "#4a1a10");
  }
  // dolgun dudak
  p.fill([[-0.037, 0.0695], [-0.018, 0.0808], [-0.006, 0.0852], [0, 0.0825], [0.006, 0.0852], [0.018, 0.0808], [0.037, 0.0695], [0.014, 0.0675], [-0.014, 0.0675]], L ? shade(L.lips, 0.88) : "#96463b");
  p.fill([[-0.037, 0.0695], [-0.014, 0.0675], [0.014, 0.0675], [0.037, 0.0695], [0.021, 0.051], [0, 0.0455], [-0.021, 0.051]], L ? L.lips : "#ab5548");
  p.stroke([[-0.04, 0.0718], [-0.016, 0.0675], [0, 0.0682], [0.016, 0.0675], [0.04, 0.0718]], 0.0024, L ? shade(L.lips, 0.48) : "#511e19");
  p.soft(0.004, 0.0565, 0.015, 0.005, L ? shade(L.lips, 1.3) : "#d98c7c", 0.7);
  // sol yanakta ben
  if (!L) p.dot(-0.077, 0.142, 0.0026, 0.0028, "#1b0d08");
  // saç dibi
  g.fillStyle = L ? shade(L.hair, 0.8) : "#7c200f";
  g.fillRect(0, 0, S, p.P(0, L ? 0.262 : 0.245)[1]);
  g.fillRect(0, 0, wrapU(-1.85) * S, S);
  g.fillRect(wrapU(1.85) * S, 0, S, S);
  if (L && (L.cut === "topuz" || L.cut === "kuyruk"))
    for (const [t, y] of [[1.2, 0.205], [1.62, 0.1]]) (g.fillRect(0, 0, wrapU(-t) * S, p.P(0, y)[1]), g.fillRect(wrapU(t) * S, 0, S, p.P(0, y)[1]));
  return p.c;
}

// ---------- Kıyafet dokusu ----------
// 1024 kare: gövde üstte, kol ve bacak altta, düz renkler sağ altta. Kutular [x, y, en, boy].
const CELL = { torso: [0, 0, 1024, 512], arm: [0, 512, 384, 512], leg: [384, 512, 384, 512], fore: [768, 512, 256, 256] };
const FLAT = ["skin", "ear", "hair", "white", "sole", "main", "steel", "gold", "dark", "nail", "pants", "seam"];
const cell = (n, a, t) => {
  const [x, y, w, h] = CELL[n];
  return [(x + 2 + a * (w - 4)) / 1024, 1 - (y + 2 + t * (h - 4)) / 1024];
};
const flat = (n) => {
  const i = FLAT.indexOf(n);
  return [(768 + 32 + (i % 4) * 64) / 1024, 1 - (768 + 32 + floor(i / 4) * 64) / 1024];
};
const shade = (hex, k) => "#" + [1, 3, 5].map((i) => clamp(Math.round(parseInt(hex.slice(i, i + 2), 16) * k), 0, 255).toString(16).padStart(2, "0")).join("");

function paintCloth(kind, main) {
  const girl = kind === "kubra",
    c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d"),
    H = HEADS[kind],
    pants = girl ? main : "#0f1117",
    trim = girl ? "#e9d6c0" : "#e9ebf2",
    B = BODY[kind];
  const flats = { skin: H.skin, ear: shade(H.skin, 0.8), hair: girl ? "#8c1d10" : "#0e0e14", white: "#eef0f6", sole: "#d9d3c4", main, steel: "#cfd3da", gold: "#e0ad3c", dark: shade(main, 0.6), nail: "#e6b08c", pants, seam: "#b9bdc9" };
  FLAT.forEach((n, i) => ((g.fillStyle = flats[n]), g.fillRect(768 + (i % 4) * 64, 768 + floor(i / 4) * 64, 64, 64)));
  const put = (n, color) => ((g.fillStyle = color), g.fillRect(...CELL[n]));
  put("torso", main);
  put("arm", main);
  put("leg", pants);
  put("fore", H.skin);
  const at = (n, a, t) => {
    const [u, v] = cell(n, a, t);
    return [u * 1024, (1 - v) * 1024];
  };
  const poly = (n, pts, color) => {
    g.beginPath();
    pts.forEach(([a, t], i) => g[i ? "lineTo" : "moveTo"](...at(n, a, t)));
    g.fillStyle = color;
    g.fill();
  };
  /** Bir çizgi boyunca eni metreyle verilen şerit. path(t) → a, girth(t) → çevre (m) */
  const band = (n, t0, t1, path, wide, girth, color) => {
    const L = [],
      R = [];
    for (let k = 0; k <= 40; k++) {
      const t = t0 + ((t1 - t0) * k) / 40,
        a = path(t),
        d = (typeof wide === "function" ? wide(t) : wide) / girth(t) / 2;
      L.push([a - d, t]);
      R.unshift([a + d, t]);
    }
    poly(n, [...L, ...R], color);
  };
  // hafif kumaş gölgesi
  const crease = (n, count, s) => {
    const [x, y, w, h] = CELL[n];
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    for (let k = 0; k < count; k++) {
      const X = x + rand(k + s) * w,
        Y = y + rand(k + s + 50) * h,
        r = 20 + 50 * rand(k + s + 99),
        q = g.createRadialGradient(0, 0, 0, 0, 0, r);
      q.addColorStop(0, k % 2 ? "#0000002e" : "#ffffff12");
      q.addColorStop(1, "#00000000");
      g.save();
      g.translate(X, Y);
      g.rotate(rand(k + s + 7) * 3);
      g.scale(1.6, 0.35);
      g.fillStyle = q;
      g.fillRect(-r, -r, 2 * r, 2 * r);
      g.restore();
    }
    g.restore();
  };
  crease("torso", 40, 1);
  crease("arm", 26, 200);
  crease("leg", 34, 400);
  const around = (y) => {
      const [w, f, b] = B.torso(y);
      return PI * (w + (f + b) / 2);
    },
    T = (y) => (y - B.low) / (B.high - B.low),
    Yt = (t) => B.low + t * (B.high - B.low);
  if (!girl) {
    // omuzdan bileğe üç şerit, bilekte iki halka
    for (const side of [0.25, 0.75])
      for (const k of [-1, 0, 1]) band("torso", T(0.47), 1, (t) => side + (k * 0.021) / around(Yt(t)), 0.0115, (t) => around(Yt(t)), trim);
    for (const k of [-1, 0, 1]) band("arm", 0, 0.87, (t) => 0.5 + (k * 0.021) / (2 * PI * B.armR(t)), 0.0115, (t) => 2 * PI * B.armR(t), trim);
    for (const t of [0.87, 0.905]) poly("arm", [[-0.02, t], [1.02, t], [1.02, t + 0.018], [-0.02, t + 0.018]], trim);
    for (const k of [-1, 0, 1]) band("leg", 0, 1, (t) => 0.5 + (k * 0.017) / (2 * PI * B.legR(t)), 0.0055, (t) => 2 * PI * B.legR(t), "#c9ccd6");
    // pantolon beli
    poly("torso", [[-0.02, 0], [1.02, 0], [1.02, T(0.03)], [-0.02, T(0.03)]], pants);
    // yarım fermuar
    band("torso", T(0.5), 1, () => 0.5, 0.007, (t) => around(Yt(t)), "#0a0e18");
    band("torso", T(0.5), 1, () => 0.5, 0.0036, (t) => around(Yt(t)), "#c6cbd6");
    // göğüste iki küçük arma (bize ait işaretler)
    for (const s of [-1, 1]) {
      const y = 0.435,
        a = 0.5 + (s * 0.075) / around(y),
        [X, Y] = at("torso", a, T(y)),
        px = 1020 / around(y),
        py = 508 / (B.high - B.low);
      g.save();
      g.translate(X, Y);
      g.scale(px, -py);
      g.fillStyle = "#e9ebf2";
      g.beginPath();
      if (s > 0) for (const [u, v] of [[-0.013, -0.006], [0, 0.009], [0.013, -0.006], [0.006, -0.006], [0, 0.001], [-0.006, -0.006]]) g.lineTo(u, v);
      else for (let k = 0; k < 10; k++) g.lineTo((k % 2 ? 0.0045 : 0.011) * sin((k * PI) / 5), (k % 2 ? 0.0045 : 0.011) * cos((k * PI) / 5));
      g.fill();
      g.restore();
    }
  } else {
    // omuzdan dirseğe ve belden bileğe krem şerit
    for (const side of [0.25, 0.75]) {
      band("torso", T(0.4), 1, (t) => side, (t) => 0.05 + 0.012 * sin(t * 9), (t) => around(Yt(t)), trim);
      band("torso", 0, T(0.105), () => side, 0.05, (t) => around(Yt(t)), trim);
    }
    band("arm", 0, 0.47, () => 0.5, (t) => 0.056 - 0.02 * smooth(0.36, 0.47, t), (t) => 2 * PI * B.armR(t), trim);
    band("leg", 0, 0.93, () => 0.5, (t) => 0.05 - 0.014 * t, (t) => 2 * PI * B.legR(t), trim);
    // açık bel
    poly("torso", [[-0.02, T(0.122)], [1.02, T(0.122)], [1.02, T(0.185)], [-0.02, T(0.185)]], H.skin);
    poly("torso", [[-0.02, T(0.098)], [1.02, T(0.098)], [1.02, T(0.122)], [-0.02, T(0.122)]], shade(main, 0.82));
    // uzun fermuar
    band("torso", T(0.19), 1, () => 0.5, 0.013, (t) => around(Yt(t)), shade(main, 0.55));
    band("torso", T(0.19), 1, () => 0.5, 0.0068, (t) => around(Yt(t)), "#dfe2ea");
    // sol kolunda yılan dövmesi
    g.strokeStyle = "#1e2326";
    g.lineCap = g.lineJoin = "round";
    const [x, y, w, h] = CELL.fore;
    g.lineWidth = 9;
    g.beginPath();
    for (let k = 0; k <= 60; k++) {
      const q = k / 60;
      g[k ? "lineTo" : "moveTo"](x + w * (0.5 + 0.085 * sin(q * 11) * (1 - 0.35 * q)), y + h * (0.2 + 0.55 * q));
    }
    g.stroke();
    g.lineWidth = 6;
    for (const [a, b, d, e] of [[0.5, 0.2, 0.45, 0.13], [0.45, 0.13, 0.4, 0.16], [0.5, 0.2, 0.57, 0.15], [0.57, 0.15, 0.62, 0.12]]) {
      g.beginPath();
      g.moveTo(x + w * a, y + h * b);
      g.lineTo(x + w * d, y + h * e);
      g.stroke();
    }
  }
  return c;
}

/** Kadınların kıyafeti: aynı kutular; "fore" kutusunda etek kumaşı durur, çünkü ön kol düz ten rengidir. */
function paintLady(L) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d"),
    B = BODY.lady,
    dress = L.wear === "elbise" || L.wear === "gece";
  g.scale(0.5, 0.5);
  const flats = { skin: L.skin, ear: shade(L.skin, 0.84), hair: L.hair, white: "#f1f1ee", sole: "#cbb48e", main: L.top, steel: "#cfd3da", gold: "#e0ad3c", dark: "#17181c", nail: L.lips, pants: L.low, seam: L.bag || "#a8713c" };
  FLAT.forEach((n, i) => ((g.fillStyle = flats[n]), g.fillRect(768 + (i % 4) * 64, 768 + floor(i / 4) * 64, 64, 64)));
  const box = (n, t0, t1, color, a0 = -0.01, a1 = 1.01) => {
    const [x, y, w, h] = CELL[n];
    g.fillStyle = color;
    g.fillRect(x + w * a0, y + h * t0, w * (a1 - a0), h * (t1 - t0));
  };
  const print = (n, t0, t1, metre) => {
    // metre: kutunun eni kaç metre kumaş; desen böylece her yerde aynı irilikte kalır
    const [x, y, w, h] = CELL[n],
      px = w / metre;
    g.save();
    g.beginPath();
    g.rect(x, y + h * t0, w, h * (t1 - t0));
    g.clip();
    g.fillStyle = L.ink;
    if (L.print === "cizgi") for (let k = 0; k * 0.034 < metre; k++) g.fillRect(x + k * 0.034 * px, y, 0.011 * px, h);
    else if (L.print === "cicek")
      for (let k = 0; k < 150; k++) {
        const X = x + rand(k + 3) * w,
          Y = y + rand(k + 71) * h,
          r = (0.005 + 0.0045 * rand(k + 9)) * px;
        for (let q = 0; q < 5; q++) (g.beginPath(), g.arc(X + r * cos(q * 1.257), Y + r * sin(q * 1.257), r * 0.62, 0, 7), g.fill());
      }
    g.restore();
  };
  const T = (y) => (y - B.low) / (B.high - B.low),
    neck = 0.556; // yaka hep boynun dibinde: göğüs, sırt ve omuzlar kapalı
  box("torso", 0, 1, L.skin);
  box("torso", 0, T(neck), L.top);
  if (L.print) print("torso", 0, T(neck), 0.9);
  if (!dress) (box("torso", 0, T(0.135), L.low), box("torso", T(0.118), T(0.135), shade(L.low, 0.8)));
  else if (L.wear === "gece") box("torso", T(0.135), T(0.165), shade(L.top, 1.35));
  else box("torso", T(0.14), T(0.165), shade(L.top, 0.72));
  box("torso", T(neck) - 0.008, T(neck), shade(L.top, 0.82));
  // kollar: hepsinde uzun kol
  box("arm", 0, 1, L.skin);
  (box("arm", 0, 1, L.top), L.print && print("arm", 0, 1, 0.32), box("arm", 0.96, 1.01, shade(L.top, 0.82)));
  // uzun pantolon, yanda dikiş izi ve paça
  (box("leg", 0, 1.01, L.low), box("leg", 0, 1, shade(L.low, 0.86), 0.49, 0.51), box("leg", 0.97, 1.01, shade(L.low, 0.8)));
  // etek kumaşı
  box("fore", 0, 1, L.low);
  if (L.print) print("fore", 0, 1, 0.42);
  if (L.wear === "gece") {
    const [x, y, w, h] = CELL.fore,
      q = g.createLinearGradient(0, y, 0, y + h);
    (q.addColorStop(0, "#ffffff22"), q.addColorStop(0.5, "#ffffff00"), q.addColorStop(1, "#00000030"));
    ((g.fillStyle = q), g.fillRect(x, y, w, h));
  } else box("fore", 0.965, 1, shade(L.low, 0.8));
  return c;
}

// ---------- Gövde ölçüleri ----------
const BODY = {
  ben: {
    low: -0.13,
    high: 0.625,
    shoulder: 0.172,
    hip: 0.096,
    // [yükseklik, yarı en, ön, arka]
    torso: table([
      [-0.13, 0.03, 0.03, 0.03],
      [-0.112, 0.03, 0.03, 0.03],
      [-0.095, 0.115, 0.08, 0.083],
      [-0.045, 0.16, 0.093, 0.102],
      [0, 0.17, 0.108, 0.12],
      [0.045, 0.176, 0.126, 0.134],
      [0.1, 0.163, 0.121, 0.122],
      [0.2, 0.158, 0.118, 0.118],
      [0.32, 0.176, 0.128, 0.127],
      [0.42, 0.194, 0.131, 0.132],
      [0.49, 0.198, 0.119, 0.124],
      [0.535, 0.17, 0.1, 0.11],
      [0.572, 0.12, 0.084, 0.094],
      [0.6, 0.092, 0.079, 0.083],
      [0.625, 0.088, 0.078, 0.08],
    ]),
    armR: (t) => table([[0, 0.05], [0.1, 0.068], [0.2, 0.071], [0.34, 0.066], [0.5, 0.06], [0.75, 0.055], [0.86, 0.052], [0.93, 0.0535], [1, 0.047]])(t)[0],
    legR: (t) => table([[0, 0.086], [0.1, 0.09], [0.22, 0.09], [0.5, 0.079], [0.75, 0.071], [1, 0.063]])(t)[0],
    neck: 0.066,
    head: [0, 0.636, -0.012],
  },
  kubra: {
    low: -0.13,
    high: 0.61,
    shoulder: 0.142,
    hip: 0.093,
    torso: table([
      [-0.13, 0.03, 0.03, 0.035],
      [-0.112, 0.03, 0.03, 0.03],
      [-0.095, 0.12, 0.09, 0.092],
      [-0.05, 0.168, 0.1, 0.121],
      [0, 0.177, 0.105, 0.135],
      [0.05, 0.166, 0.107, 0.127],
      [0.098, 0.141, 0.1, 0.108],
      [0.123, 0.133, 0.096, 0.101],
      [0.15, 0.124, 0.089, 0.093],
      [0.184, 0.124, 0.089, 0.092],
      [0.187, 0.145, 0.111, 0.107],
      [0.24, 0.146, 0.114, 0.107],
      [0.33, 0.152, 0.123, 0.11],
      [0.41, 0.158, 0.12, 0.113],
      [0.47, 0.159, 0.105, 0.108],
      [0.512, 0.139, 0.089, 0.098],
      [0.55, 0.096, 0.076, 0.086],
      [0.58, 0.075, 0.07, 0.076],
      [0.61, 0.073, 0.071, 0.074],
    ]),
    armR: (t) => table([[0, 0.042], [0.1, 0.057], [0.2, 0.06], [0.4, 0.057], [0.52, 0.059], [0.56, 0.054], [1, 0.05]])(t)[0],
    legR: (t) => table([[0, 0.095], [0.1, 0.0995], [0.2, 0.1], [0.45, 0.083], [0.7, 0.077], [0.9, 0.07], [1, 0.05]])(t)[0],
    neck: 0.05,
    head: [0, 0.6, -0.014],
  },
  lady: {
    low: -0.13,
    high: 0.61,
    shoulder: 0.142,
    hip: 0.093,
    torso: table([
      [-0.13, 0.03, 0.03, 0.035],
      [-0.112, 0.03, 0.03, 0.03],
      [-0.095, 0.118, 0.088, 0.09],
      [-0.05, 0.165, 0.098, 0.118],
      [0, 0.173, 0.103, 0.129],
      [0.05, 0.161, 0.103, 0.12],
      [0.1, 0.137, 0.096, 0.103],
      [0.15, 0.124, 0.088, 0.092],
      [0.2, 0.126, 0.09, 0.092],
      [0.27, 0.137, 0.103, 0.099],
      [0.34, 0.149, 0.115, 0.106],
      [0.41, 0.155, 0.114, 0.11],
      [0.47, 0.154, 0.1, 0.105],
      [0.512, 0.134, 0.085, 0.094],
      [0.55, 0.09, 0.07, 0.08],
      [0.578, 0.06, 0.057, 0.063],
      [0.598, 0.048, 0.05, 0.052],
      [0.61, 0.045, 0.046, 0.048],
    ]),
    armR: (t) => table([[0, 0.04], [0.1, 0.053], [0.2, 0.053], [0.4, 0.047], [0.5, 0.045], [1, 0.034]])(t)[0],
    legR: (t) => table([[0, 0.094], [0.1, 0.098], [0.2, 0.094], [0.45, 0.071], [0.52, 0.066], [0.62, 0.066], [0.75, 0.058], [0.92, 0.042], [1, 0.038]])(t)[0],
    neck: 0.047,
    head: [0, 0.6, -0.014],
  },
};

const V = (p) => new Vector3(...p);
/**
 * Bükülü boru. pts: merkez noktalar, r(t): yarıçap, uv(a, t): doku. a = 0,5 dış yan (side yönü).
 * dome: uçlar yarım küreyle kapanır; cap verilirse kapaklar düz renktir (eklemde şerit titremez).
 */
function pipe(pts, r, uv, side, { n = 14, m = 14, dome0 = true, dome1 = true, flat: fl = 1, cap, tip = true } = {}) {
  const curve = new CatmullRomCurve3(pts.map(V), false, "centripetal"),
    X = new Vector3(side, 0, 0),
    plain = cap && flat(cap),
    rows = [],
    D = Q < 1 ? 2 : 4;
  ((n = q(n)), (m = q(m, 2)));
  if (dome0) for (let k = D; k >= 0; k--) rows.push([0, -k / D, -1]);
  for (let k = 0; k <= m; k++) rows.push([k / m, 0, 0]);
  if (dome1) for (let k = 0; k <= D; k++) rows.push([1, k / D, 1]);
  const M = rows.length - 1,
    p = new Vector3(),
    T = new Vector3(),
    A = new Vector3(),
    B = new Vector3();
  return weld(
    sheet(n, M, (i, j) => {
      const [t, end, isCap] = rows[Math.round(j * M)];
      curve.getPointAt(t, p);
      curve.getTangentAt(t, T);
      A.copy(X).addScaledVector(T, -X.dot(T)).normalize();
      B.crossVectors(T, A);
      const mono = plain && (tip === "both" ? isCap : isCap === (tip ? 1 : -1)),
        size = r(t) * (mono ? 0.996 : 1),
        R = size * max(0.02, cos((end * PI) / 2)),
        w = (i - 0.5) * 2 * PI;
      p.addScaledVector(T, sin((end * PI) / 2) * size)
        .addScaledVector(A, R * cos(w))
        .addScaledVector(B, R * fl * sin(w) * side);
      return [p.x, p.y, p.z, ...(mono ? plain : uv(i, t))];
    }),
    n,
    M,
  );
}
const swatch = (name) => {
  const q = flat(name);
  return () => q;
};
function dyed(g, name) {
  const [u, v] = flat(name),
    a = g.attributes.uv;
  for (let i = 0; i < a.count; i++) a.setXY(i, u, v);
  return g;
}
const egg = (name, x, y, z, a, b, c, n = 10, m = 8) => dyed(new SphereGeometry(1, q(n), q(m, 4)).scale(a, b, c), name).translate(x, y, z);
const wire = (name, pts, r, seg = 8, n = 5) => dyed(new TubeGeometry(new CatmullRomCurve3(pts.map(V)), Q < 1 ? 3 : seg, r, Q < 1 ? 3 : n), name);

/** El: avuç, dört parmak, başparmak. c: bileğin ucu, s: dış yan, grip: yumruk kapalı. */
function hand(c, s, girl, grip) {
  const k = girl ? 0.88 : 1.06,
    [x, y, z] = c,
    out = [];
  if (Q < 1) return [grip ? egg("skin", x, y - 0.018, z - 0.016, 0.046 * k, 0.034 * k, 0.046 * k) : egg("skin", x - s * 0.006, y - 0.066 * k, z - 0.01, 0.022 * k, 0.074 * k, 0.045 * k)];
  if (grip) {
    out.push(egg("skin", x, y - 0.012, z - 0.004, 0.048 * k, 0.034 * k, 0.046 * k, 12, 9));
    for (let i = 0; i < 4; i++) {
      const q = x + (i - 1.5) * 0.0215 * k;
      out.push(pipe([[q, y + 0.004, z - 0.03], [q, y - 0.012, z - 0.054], [q, y - 0.04, z - 0.044], [q, y - 0.046, z - 0.02]], () => 0.0118 * k, swatch("skin"), s, { n: 7, m: 6 }));
    }
    out.push(pipe([[x - s * 0.03, y - 0.014, z + 0.004], [x - s * 0.047, y - 0.03, z - 0.018], [x - s * 0.03, y - 0.047, z - 0.034]], () => 0.013 * k, swatch("skin"), s, { n: 7, m: 5 }));
    return out;
  }
  out.push(pipe([[x, y + 0.012, z], [x - s * 0.002, y - 0.03 * k, z - 0.004], [x - s * 0.005, y - 0.066 * k, z - 0.006]], (t) => (0.034 + 0.012 * sin(t * PI)) * k, swatch("skin"), 1, { n: 12, m: 6, flat: 1 }).applyMatrix4(squash(x, 0.55)));
  for (let i = 0; i < 4; i++) {
    const q = z + (i - 1.5) * 0.0205 * k - 0.006,
      l = [0.05, 0.059, 0.055, 0.042][i] * k,
      b = y - 0.074 * k + 0.004 * abs(i - 1.3);
    out.push(pipe([[x - s * 0.003, b + 0.012, q], [x - s * 0.007, b - l * 0.5, q - 0.001], [x - s * 0.02, b - l, q + 0.001]], (t) => (0.0122 - 0.0022 * t) * k, swatch("skin"), s, { n: 7, m: 5 }));
  }
  out.push(pipe([[x - s * 0.004, y - 0.022, z - 0.03 * k], [x - s * 0.012, y - 0.05 * k, z - 0.054 * k], [x - s * 0.02, y - 0.083 * k, z - 0.055 * k]], (t) => (0.0145 - 0.003 * t) * k, swatch("skin"), s, { n: 7, m: 5 }));
  return out;
}

/** x çevresinde yassılaştırma */
const squash = (x, k) => new Matrix4().makeTranslation(x, 0, 0).multiply(new Matrix4().makeScale(k, 1, 1)).multiply(new Matrix4().makeTranslation(-x, 0, 0));

/** Bağcıklı beyaz ayakkabı. (x, y, z) bilek; taban y - 0,1. */
function shoe(x, y, z, girl) {
  const out = [],
    k = girl ? 0.9 : 1,
    base = y - 0.1,
    // boy boyunca (topuk 0 → burun 1): yarı en, üst yükseklik
    form = table([
      [0, 0.03, 0.085],
      [0.05, 0.047, 0.115],
      [0.18, 0.053, 0.135],
      [0.34, 0.053, 0.137],
      [0.48, 0.056, 0.118],
      [0.62, 0.063, 0.093],
      [0.76, 0.067, 0.074],
      [0.89, 0.06, 0.06],
      [0.97, 0.041, 0.045],
      [1, 0.016, 0.03],
    ]),
    zed = (t) => z + 0.092 * k - t * 0.322 * k,
    up = (t) => form(t)[1] * k;
  const ring = (i, j, grow, y0, top, name) => {
    const [w] = form(j),
      a = i * 2 * PI,
      W = (w + grow) * k,
      s = sin(a),
      c = cos(a),
      h = (top - y0) / 2;
    // uçlar ortada kapanır
    if (j < 1e-6 || j > 1 - 1e-6) return [x, base + y0 + h, zed(j) + (j > 0.5 ? -grow : grow) * k, ...flat(name)];
    return [x + W * sign(s) * abs(s) ** 0.72, base + y0 + h + h * sign(c) * abs(c) ** 0.72, zed(j) + (j > 0.5 ? -grow : grow) * k, ...flat(name)];
  };
  const curveUp = (j) => 0.007 * smooth(0.7, 1, j);
  const N = q(18),
    K = q(18);
  out.push(weld(sheet(N, K, (i, j) => ring(i, j, 0, 0.022, max(0.03, up(j)), "white")), N, K));
  out.push(weld(sheet(N, K, (i, j) => ring(i, j, 0.0065, curveUp(j), 0.03 * k + curveUp(j), "sole")), N, K));
  // bilek yakası ve dil
  const hi = girl ? 0.018 : 0.04;
  out.push(pipe([[x, base + 0.08, z + 0.01], [x, base + 0.13, z + 0.006], [x, base + 0.13 + hi, z + 0.006]], (t) => (0.053 + (girl ? 0.004 : 0.015) * t) * k, swatch("white"), 1, { n: 16, m: 4, dome1: false, dome0: false, flat: 1.1 }));
  if (Q < 1) return out;
  out.push(wireRing("seam", x, base + 0.128 + hi, z + 0.006, (girl ? 0.054 : 0.066) * k, (girl ? 0.0595 : 0.0725) * k, 0.006));
  out.push(pipe([[x, base + 0.105, z - 0.056], [x, base + 0.15, z - 0.06], [x, base + 0.142 + hi, z - 0.07]], () => 0.036 * k, swatch("white"), 1, { n: 12, m: 6, flat: 0.32 }));
  // bağcık
  const rows = girl ? 4 : 5;
  for (let i = 0; i < rows; i++) {
    const t = 0.4 + (i / rows) * 0.27,
      h = base + up(t) + 0.003,
      q = zed(t),
      w = 0.03 * k,
      next = zed(t + 0.052),
      h2 = base + up(t + 0.052) + 0.001;
    out.push(wire("white", [[x - w, h - 0.008, q], [x, h + 0.0055, (q + next) / 2], [x + w, h2 - 0.007, next]], 0.0048));
    out.push(wire("white", [[x + w, h - 0.008, q], [x, h + 0.0035, (q + next) / 2], [x - w, h2 - 0.007, next]], 0.0048));
  }
  // dikişler: burun ve yan
  const seam = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * 2 - 1,
      t = 0.72 - 0.1 * (1 - a * a) + 0.03,
      [w] = form(t);
    seam.push([x + a * (w + 0.001) * k, base + 0.022 + (up(t) - 0.022) * (abs(a) > 0.98 ? 0.35 : 0.55 + 0.45 * (1 - a * a) ** 0.36), zed(t)]);
  }
  out.push(wire("seam", seam, 0.0016, 14, 4));
  return out;
}
/** Yazlık sandalet: çıplak ayak, ince taban, iki bant. */
function sandal(x, y, z) {
  const base = y - 0.1,
    k = 0.86,
    form = table([
      [0, 0.02, 0.05],
      [0.08, 0.034, 0.085],
      [0.22, 0.038, 0.1],
      [0.4, 0.038, 0.082],
      [0.58, 0.045, 0.055],
      [0.78, 0.05, 0.036],
      [0.93, 0.041, 0.029],
      [1, 0.014, 0.02],
    ]),
    zed = (t) => z + 0.078 * k - t * 0.3 * k,
    N = q(16),
    K = q(16),
    ring = (i, j, grow, y0, top, name) => {
      const [w] = form(j),
        a = i * 2 * PI,
        h = (top - y0) / 2,
        end = j < 1e-6 || j > 1 - 1e-6;
      return [x + (end ? 0 : (w + grow) * k * sin(a)), base + y0 + h + (end ? 0 : h * cos(a)), zed(j) + (j > 0.5 ? -grow : grow) * k, ...flat(name)];
    },
    out = [
      weld(sheet(N, K, (i, j) => ring(i, j, 0, 0.012, 0.022 + form(j)[1] * k, "skin")), N, K),
      weld(sheet(N, K, (i, j) => ring(i, j, 0.006, 0, 0.02, "sole")), N, K),
      pipe([[x, base + 0.05, z + 0.008], [x, y + 0.012, z + 0.002]], () => 0.036, swatch("skin"), 1, { n: 10, m: 2 }),
    ];
  if (Q < 0.6) return out;
  for (const [t, up] of [[0.72, 0.9], [0.5, 1]]) {
    const w = form(t)[0] * k,
      h = 0.022 + form(t)[1] * k * up;
    out.push(wire("seam", [[x - w - 0.002, base + 0.014, zed(t)], [x - w * 0.8, base + h * 0.8, zed(t)], [x, base + h + 0.004, zed(t)], [x + w * 0.8, base + h * 0.8, zed(t)], [x + w + 0.002, base + 0.014, zed(t)]], 0.0065, 10, 5));
  }
  return out;
}
/** Etek: belden hem yüksekliğine açılan, hafif pileli kumaş. Kalçayla döner, adıma göre sway ile genişler. */
const HEM = { tisort: -0.34, elbise: -0.37, gece: -0.83 };
const SKIRT = { tisort: [0.07, 0.11, 0.035], elbise: [0.085, 0.125, 0.045], gece: [0.1, 0.19, 0.03] };
function skirtShape(wear) {
  const B = BODY.lady,
    hem = HEM[wear],
    [wide, deep, fold] = SKIRT[wear],
    n = max(24, Math.round((54 * Q) / 8) * 8),
    m = q(20, 8),
    at = (t, j, inn) => {
      const y = 0.155 + (hem - 0.155) * j,
        [w, f, b] = B.torso(max(y, -0.01)),
        k = clamp((0.03 - y) / (0.03 - hem)),
        K = 0.8 * k + 0.2 * k * k,
        // kalçada bacakların üst ucunu da örter
        hip = y > 0.12 ? 0 : 0.095 + Math.sqrt(max(0, 0.0108 - max(0, y - 0.02) ** 2)),
        r = 1 + fold * k * cos(t * 8) + 0.4 * fold * k * sin(t * 13),
        c = cos(t),
        o = 0.009 - inn;
      return [(max(w + o, hip - inn) + wide * K) * r * sin(t), y, (c > 0 ? -(f + o + deep * K) * c ** 0.86 : (b + o + deep * K) * abs(c) ** 0.86) * r];
    },
    cloth = (i, j) => cell("fore", abs(((i * 4) % 2) - 1), j);
  return [
    weld(sheet(n, m, (i, j) => [...at((i * 2 - 1) * PI, j, 0), ...cloth(i, j)]), n, m),
    turn(sheet(q(28, 14), 3, (i, j) => [...at((i * 2 - 1) * PI, 0.55 + 0.45 * j, 0.008), ...flat("pants")])),
  ];
}
function wireRing(name, x, y, z, a, b, r) {
  const g = weld(
    sheet(
      18,
      6,
      (i, j) => {
        const t = i * 2 * PI,
          q = j * 2 * PI;
        return [x + (a + r * cos(q)) * sin(t), y + r * sin(q), z + (b + r * cos(q)) * cos(t), ...flat(name)];
      },
    ),
    18,
    6,
  );
  return g;
}

function ears(H) {
  const [x, y, z, r] = H.ear,
    out = [];
  for (const s of [-1, 1]) {
    // kepçe: dışa ve arkaya açılır, ortası çukur
    const lean = 0.62,
      fold = hypot(1, lean);
    out.push(
      weld(
        sheet(q(18), q(12, 6), (i, j) => {
          const a = i * 2 * PI,
            rad = sin(j * PI) ** 0.8,
            tear = 1 - 0.25 * smooth(0.1, -1, cos(a)),
            Y = r * cos(a) * rad * 1.05,
            W = r * 0.72 * sin(a) * rad * tear,
            T = 0.0095 * cos(j * PI) - 0.0125 * bump(j, 0.27);
          return [s * (x + 0.018 + (W * lean + T) / fold), y + Y, z + (W - T * lean) / fold, ...flat(j < 0.25 ? "ear" : "skin")];
        }),
        q(18),
        q(12, 6),
      ),
    );
    out.push(egg("skin", s * (x + 0.006), y - 0.004, z - 0.006, 0.013, r * 0.7, r * 0.42, 9, 7));
    out.push(egg("skin", s * (x + 0.016), y - r * 0.86, z - 0.006, 0.008, 0.011, 0.01, 8, 6));
  }
  return out;
}

/** Oyuncunun kıvırcık tepesi: iri, yuvarlak bukleler; perçem sol kaşa düşer. */
function curls(H) {
  const out = [],
    put = (x, y, z, r, k) => out.push(egg("hair", x, y, z, r * (0.98 + 0.12 * rand(k)), r * (0.94 + 0.1 * rand(k + 3)), r, 10, 8));
  out.push(egg("hair", 0, 0.388, 0.004, 0.112, 0.074, 0.113, 16, 10));
  let k = 0;
  for (const [n, rad, y, r] of [
    [15, 0.099, 0.382, 0.0285],
    [13, 0.086, 0.414, 0.0295],
    [9, 0.06, 0.436, 0.031],
    [5, 0.03, 0.448, 0.032],
  ])
    for (let i = 0; i < n; i++, k++) {
      const a = (i / n) * 2 * PI + k * 0.13 + n;
      put(rad * sin(a) - 0.004, y + 0.012 * rand(k + 11) - 0.022 * smooth(0.3, 1, -cos(a)) * 0, 0.008 - rad * 1.04 * cos(a), r * (0.92 + 0.2 * rand(k + 40)), k);
    }
  put(-0.006, 0.474, -0.012, 0.037, 60);
  // perçem
  for (const [x, y, z, r] of [
    [-0.012, 0.392, -0.112, 0.036],
    [-0.05, 0.385, -0.112, 0.039],
    [-0.09, 0.378, -0.088, 0.037],
    [-0.03, 0.354, -0.126, 0.033],
    [-0.066, 0.343, -0.121, 0.036],
    [-0.1, 0.342, -0.086, 0.032],
    [-0.046, 0.318, -0.128, 0.028],
    [-0.079, 0.313, -0.113, 0.029],
    [0.03, 0.397, -0.1, 0.034],
    [0.066, 0.39, -0.083, 0.033],
    [-0.062, 0.415, -0.092, 0.036],
    [0.012, 0.425, -0.09, 0.036],
  ])
    put(x, y, z, r, ++k);
  return out;
}
/** Tek kaşın hacmi */
function brow(H) {
  const n = q(40),
    pts = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 2 - 1,
      b = abs(a),
      x = a * 0.0925,
      y = 0.2735 + 0.0135 * sin(b * 2.75) - 0.019 * smooth(0.72, 1, b);
    const t = asin(clamp(x / H.shape(y)[0], -1, 1)),
      p = skull(H, t, y, 0.001);
    pts.push([p, 0.0125 * (1 - 0.72 * smooth(0.6, 1, b)) * (0.84 + 0.16 * smooth(0, 0.25, b)), t]);
  }
  return sheet(n, 6, (i, j) => {
    const [p, h, t] = pts[Math.round(i * n)],
      a = j * PI - PI / 2,
      o = 0.0068 * cos(a) * min(1, h / 0.008),
      q = h * sin(a) + 0.0012 * sin(i * 210) * abs(sin(a));
    return [p[0] + o * sin(t), p[1] + q, p[2] - o * cos(t), ...flat("hair")];
  });
}
/** Kübra'nın küt saçı: kalın kâkül, kulağın arkasından omuza inen düz kesim. */
function bob(H) {
  const n = q(80),
    m = q(24, 12),
    len = (t) => {
      const a = abs(t);
      // kâkül → kulak önü → arkada omuz hizası
      const fringe = 0.212 + 0.0016 * sin(t * 23),
        side = fringe - (fringe - 0.196) * smooth(0.98, 1.35, a);
      return side + (-0.07 + 0.002 * sin(t * 17) - side) * smooth(1.62, 1.96, a);
    };
  const at = (t, y, thick) => {
    const lift = 0.024 + 0.006 * smooth(0.2, 0.3, y),
      top = 0.386,
      yy = min(y, 0.3);
    let [w, f, b] = H.shape(max(yy, 0.17));
    // tepeye doğru kubbe
    const dome = y > 0.24 ? Math.sqrt(max(0, 1 - ((y - 0.24) / (top - 0.24)) ** 2.3)) : 1;
    if (y > 0.24) [w, f, b] = H.shape(0.24);
    const low = smooth(0.17, -0.08, y),
      a = abs(t),
      wave = (0.0016 * sin(t * 26) + 0.0012 * sin(t * 41 + 1) + 0.0008 * sin(t * 67)) * smooth(0.37, 0.28, y);
    const W = (w + lift + 0.012 * low + wave - thick) * dome,
      F = (f + lift + 0.006 * smooth(0.27, 0.215, y) + wave - thick) * dome,
      Bk = (b + lift + 0.012 * low + wave - thick) * dome,
      c = cos(t);
    return [W * sin(t), y, c > 0 ? -F * c ** 0.86 : Bk * abs(c) ** 0.86];
  };
  const shell = weld(
    sheet(n, m, (i, j) => {
      const t = (i * 2 - 1) * PI,
        end = len(t),
        // son sıralar içe kıvrılır: kesimin kalınlığı
        q = min(1, j / 0.84),
        k = max(0, (j - 0.84) / 0.16),
        y = 0.386 - (0.386 - end) * (1 - cos((q * PI) / 2)) ** 0.9;
      return [...at(t, y + (k > 0.5 ? 0.012 * (k - 0.5) : -0.003 * sin(k * PI)), 0.001 + 0.024 * k), ...flat("hair")];
    }),
    n,
    m,
  );
  // iç yüz: önden bakınca yanlarda boşluk görünmesin
  const inner = sheet(
    40,
    10,
    (i, j) => {
      const s = i * 2 - 1,
        t = PI + s * (PI - 1.93),
        y = 0.24 - j * (0.24 + 0.064);
      return [...at(t > PI ? t - 2 * PI : t, y, 0.02 - 0.017 * abs(s) ** 8), ...flat("hair")];
    },
  );
  return [shell, turn(inner)];
}

/** Sokaktaki kadınların saçı. Alnı açık bırakır; uzun kesimler omuzda biter, sırtta iner. */
function mane(H, cut) {
  const loose = cut === "dalgali" || cut === "uzun" || cut === "kut",
    lift = loose ? 0.026 : 0.012,
    curl = cut === "dalgali" ? 0.0085 : 0.0018,
    back = { dalgali: -0.15, uzun: -0.19, kut: 0.012, topuz: 0.045, kuyruk: 0.045 }[cut],
    side = cut === "kut" ? 0.018 : loose ? -0.035 : 0.045,
    n = q(72, 30),
    m = q(26, 12),
    len = (t) => {
      const a = abs(t),
        line = 0.268 - 0.012 * smooth(0.1, 0.8, a) + 0.002 * sin(t * 19);
      if (!loose) return line + (0.212 - line) * smooth(0.75, 1.3, a) + (back - 0.212) * smooth(2.05, 2.5, a);
      return line + (side - line) * smooth(0.78, 1.12, a) + (back - side) * smooth(1.95, 2.5, a) + (curl > 0.005 ? 0.008 * sin(t * 9) : 0.002 * sin(t * 17));
    },
    at = (t, y, thick) => {
      const top = 0.386;
      let [w, f, b] = H.shape(max(min(y, 0.24), 0.17));
      const dome = y > 0.24 ? Math.sqrt(max(0, 1 - ((y - 0.24) / (top - 0.24)) ** 2.3)) : 1,
        low = smooth(0.17, -0.08, y),
        c = cos(t),
        wave = curl * sin(y * 74 + 1.6 * sin(t * 3)) * smooth(0.27, 0.12, y) + (0.0014 * sin(t * 27) + 0.001 * sin(t * 43 + 1)) * smooth(0.37, 0.28, y),
        // ortadan ayrılan saçın tepesindeki ince oluk
        part = 0.006 * bump(sin(t) * w, 0.007) * smooth(0.25, 0.32, y) * (c > 0 ? 1 : 0),
        o = lift + (loose ? 0.014 * low : 0) + wave - thick - part;
      return [(w + o) * dome * sin(t), y, c > 0 ? -(f + o) * dome * c ** 0.86 : (b + o) * dome * abs(c) ** 0.86];
    },
    out = [
      weld(
        sheet(n, m, (i, j) => {
          const t = (i * 2 - 1) * PI,
            q = min(1, j / 0.86),
            k = max(0, (j - 0.86) / 0.14),
            y = 0.386 - (0.386 - len(t)) * (1 - cos((q * PI) / 2)) ** 0.9;
          return [...at(t, y + (k > 0.5 ? 0.01 * (k - 0.5) : -0.003 * sin(k * PI)), 0.001 + (lift - 0.002) * k), ...flat("hair")];
        }),
        n,
        m,
      ),
    ];
  if (loose)
    out.push(
      turn(
        sheet(q(36, 14), q(10, 6), (i, j) => {
          const s = i * 2 - 1,
            t = PI + s * (PI - 1.12),
            T = t > PI ? t - 2 * PI : t;
          return [...at(T, 0.24 + (len(T) + 0.006 - 0.24) * j, 0.02 - 0.017 * abs(s) ** 8), ...flat("hair")];
        }),
      ),
    );
  if (cut === "topuz") (out.push(egg("hair", 0, 0.345, 0.115, 0.062, 0.058, 0.055, 14, 10)), Q > 0.6 && out.push(wire("hair", Array.from({ length: 13 }, (_, k) => [0.05 * cos(k * 0.72), 0.345 + 0.047 * sin(k * 0.72), 0.13 + 0.03 * sin(k * 0.36)]), 0.014, 26, 6)));
  if (cut === "kuyruk")
    out.push(
      egg("dark", 0, 0.3, 0.139, 0.025, 0.025, 0.018, 9, 7),
      pipe([[0, 0.3, 0.13], [0, 0.31, 0.19], [0.006, 0.23, 0.225], [0.012, 0.1, 0.212], [0.004, -0.02, 0.19]], (t) => 0.02 + 0.028 * sin(PI * (0.12 + 0.8 * t)), swatch("hair"), 1, { n: 12, m: 14, flat: 0.75 }),
    );
  return out;
}
/** Güneş gözlüğü */
function sunglasses(H) {
  const out = [];
  for (const s of [-1, 1]) {
    const p = skull(H, asin((s * 0.05) / 0.12), 0.166, 0.008);
    out.push(egg("dark", s * 0.05, 0.164, p[2] + 0.004, 0.035, 0.028, 0.012, 14, 9));
    out.push(wire("dark", [[s * 0.082, 0.172, p[2] + 0.012], [s * 0.128, 0.174, -0.05], [s * 0.134, 0.166, 0.02]], 0.0042, 8, 5));
  }
  out.push(wire("dark", [[-0.02, 0.17, -0.134], [0, 0.174, -0.14], [0.02, 0.17, -0.134]], 0.0042, 5, 5));
  return out;
}

const texture = (paint) => {
  const t = new CanvasTexture(paint());
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return keepDrawn(t, () => (t.image = paint()));
};
const faces = new Map(),
  cloths = new Map(),
  shapes = new Map();
const once = (map, key, make) => (map.has(key) || map.set(key, make()), map.get(key));

/**
 * Kişinin parçalarını eklemlere yerleştirir.
 * kit: { personLook, mergeGeometries, group }
 * rig: { h kalça, u gövde, ride, tight dizler bitişik, helmet }
 * Dönen: { head, arms, elbows, thighs, knees }
 */
export function buildHero(kind, main, rig, kit) {
  const { h, u, ride, tight, helmet } = rig,
    { personLook, mergeGeometries, group } = kit,
    L = ladyOf(kind),
    girl = kind !== "ben",
    H = headOf(kind),
    B = L ? BODY.lady : BODY[kind],
    // sokaktakiler biraz daha seyrek örülür; aynı kesim ve aynı kıyafet bir kez örülür
    NEAR = L ? 0.8 : 1,
    FAR = L ? 0.4 : 0.45,
    model = L ? L.wear + L.shoe + (L.bag ? "c" : "") : kind;
  const skin = once(faces, kind, () =>
      personLook(new MeshPhongMaterial({ map: texture(() => (girl ? paintKubra(L) : paintBen())), shininess: 14, specular: 0x242424 })),
    ),
    cloth = once(cloths, kind + main, () => personLook(new MeshPhongMaterial({ map: texture(() => (L ? paintLady(L) : paintCloth(kind, main))), shininess: L?.wear === "gece" ? 34 : 16, specular: 0x262626 })));
  const parts = [];
  const shape = (key, make, detail) =>
    once(shapes, [key === "yuz" && L ? "kadin" : key === "sac" && L ? L.cut + !!L.shades + (L.wear === "gece") : model, ride ? (tight ? "bitisik" : "surus") : "yaya", key, detail].join(), () => {
      Q = detail;
      const g = make();
      Q = 1;
      return Array.isArray(g) ? mergeGeometries(g) : g;
    });
  /** fist: aynı parçanın yumruklu hâli */
  const mesh = (parent, key, make, mat = cloth, fist) => {
    const m = new Mesh(shape(key, make, NEAR), mat);
    m.name = key;
    m.castShadow = true;
    m.userData.shadowShape = shape(key, make, FAR);
    parent.add(m);
    parts.push({ m, set: (near, closed) => (m.geometry = shape(fist && closed ? key + "y" : key, fist && closed ? fist : make, near ? NEAR : FAR)) });
    return m;
  };
  // gövde
  mesh(u, "govde", () => {
    const n = q(40),
      m = q(44),
      list = [
        weld(
          sheet(n, m, (i, j) => {
            const t = (i * 2 - 1) * PI,
              y = B.low + j * (B.high - B.low),
              [w, f, b] = B.torso(y),
              c = cos(t);
            let z = c > 0 ? -f * c ** 0.8 : b * abs(c) ** 0.8;
            // göğüs: iki yumuşak hacim
            if (c > 0) z -= (girl ? 0.02 : 0.007) * bump(abs(w * sin(t)) - 0.062, 0.05) * bump(y - (girl ? 0.365 : 0.4), 0.06);
            return [w * sin(t), y, z, ...cell("torso", i, 1 - (1 - j))];
          }),
          n,
          m,
        ),
      ];
    const [cw, cf, cb] = B.torso(B.high);
    if (L) {
      list.push(pipe([[0, 0.5, 0.012], [0, 0.58, 0.004], [0, 0.66, -0.008]], () => B.neck, swatch("skin"), 1, { n: 16, m: 5 }));
      if (L.wear === "gece" && Q > 0.6) list.push(wire("gold", [[-0.062, 0.565, 0], [-0.052, 0.525, -0.062], [0, 0.492, -0.097], [0.052, 0.525, -0.062], [0.062, 0.565, 0]], 0.0034, 18, 4), egg("gold", 0, 0.486, -0.1, 0.008, 0.011, 0.006, 8, 6));
      return list;
    }
    // dik yaka
    if (Q < 1) return [...list, pipe([[0, 0.5, 0.012], [0, 0.58, 0.004], [0, 0.66, -0.008]], () => B.neck, swatch("skin"), 1, { n: 16, m: 5 })];
    list.push(
      weld(
        sheet(28, 5, (i, j) => {
          const t = (i * 2 - 1) * PI,
            c = cos(t),
            open = smooth(0.24, 0, abs(t)) * (girl ? 0.004 : 0.016),
            q = [[0, 0.0022], [0.55, 0.0035], [1, 0.002], [0.96, -0.008], [0, -0.012], [-0.3, -0.012]][Math.round(j * 5)],
            y = B.high - 0.012 + (girl ? 0.042 : 0.034) * q[0] - open * max(0, q[0]);
          return [(cw + q[1]) * sin(t), y + 0.006 * -c, (c > 0 ? -(cf + q[1]) : cb + q[1]) * abs(c) ** 0.86, ...flat(q[1] < -0.005 ? "dark" : "main")];
        }),
        28,
        5,
      ),
    );
    list.push(pipe([[0, 0.5, 0.012], [0, 0.58, 0.004], [0, 0.66, -0.008]], () => B.neck, swatch("skin"), 1, { n: 16, m: 5 }));
    // fermuar elciği
    const zy = girl ? 0.588 : 0.6;
    list.push(egg("white", 0, zy, -cf - 0.006, 0.0062, 0.0085, 0.005, 8, 6), wire("white", [[0, zy - 0.004, -cf - 0.008], [0.002, zy - 0.02, -cf - 0.013], [0.003, zy - 0.034, -cf - 0.015]], 0.0042, 5, 5));
    if (!girl)
      list.push(
        weld(
          sheet(40, 5, (i, j) => {
            const t = (i * 2 - 1) * PI,
              c = cos(t),
              [dy, o] = [[0.055, 0], [0.03, 0.007], [-0.006, 0.008], [-0.014, 0.004], [-0.012, -0.012], [0, -0.03]][Math.round(j * 5)],
              [w, f, b] = B.torso(0.012 + dy);
            return [(w + o) * sin(t), 0.012 + dy, c > 0 ? -(f + o) * c ** 0.8 : (b + o) * abs(c) ** 0.8, ...flat("main")];
          }),
          40,
          5,
        ),
      );
    if (girl) {
      // kısa üstün etek kenarı
      list.push(weld(sheet(40, 4, (i, j) => {
        const t = (i * 2 - 1) * PI,
          [w, f, b] = B.torso(0.2),
          c = cos(t),
          q = [[0, 0.001], [-0.35, 0.004], [-1, 0.002], [-1, -0.012], [-0.3, -0.02]][Math.round(j * 4)];
        return [(w + q[1]) * sin(t), 0.203 + 0.022 * q[0], (c > 0 ? -(f + q[1]) * c ** 0.8 : (b + q[1]) * abs(c) ** 0.8), ...flat("dark")];
      }), 40, 4));
    }
    return list;
  });
  // etek kalçaya bağlıdır
  let skirt = null;
  if (HEM[L?.wear]) {
    skirt = group(h, 0, 0, 0);
    mesh(skirt, "etek", () => skirtShape(L.wear));
  }
  // baş
  let head = null;
  if (!helmet) {
    head = group(u, ...B.head);
    head.scale.setScalar(girl ? 1.13 : 1.07);
    mesh(head, "yuz", () => headShape(H), skin);
    mesh(head, "sac", () => {
      const list = !L || L.cut === "topuz" || L.cut === "kuyruk" ? ears(H) : [];
      if (L) {
        list.push(...mane(H, L.cut));
        if (L.shades) list.push(...sunglasses(H));
        if (Q > 0.6 && list.length > 3) for (const s of [-1, 1]) list.push(egg("gold", s * 0.151, 0.1, 0.012, 0.006, 0.013, 0.006, 8, 6));
      } else if (girl) {
        list.push(...bob(H));
        if (Q < 1) return list;
        for (const s of [-1, 1])
          list.push(egg("gold", s * 0.149, 0.106, 0.012, 0.006, 0.006, 0.006, 8, 6), egg("gold", s * 0.15, 0.095, 0.012, 0.0055, 0.011, 0.0055, 8, 6));
        const p = skull(H, asin(-0.0235 / 0.11), 0.1075, 0.001);
        list.push(egg("steel", p[0], p[1], p[2] - 0.002, 0.0034, 0.0034, 0.0034, 7, 5));
      } else list.push(...curls(H), brow(H));
      return list;
    });
  }
  // kollar ve bacaklar
  const arms = [],
    elbows = [],
    thighs = [],
    knees = [];
  for (const s of [-1, 1]) {
    const sh = group(h, s * B.shoulder, girl ? 0.462 : 0.476, ride ? -0.098 : 0),
      hip = group(h, s * B.hip, 0, 0);
    arms.push(sh);
    thighs.push(hip);
    const el = [s * 0.05, -0.272, ride ? -0.171 : 0.03],
      wr = ride ? [s * (0.298 - B.shoulder), girl ? -0.223 : -0.233, -0.574] : [s * 0.078, -0.545, -0.06],
      kn = ride ? [s * (tight ? 0.036 : 0.128), tight ? -0.078 : -0.109, tight ? -0.369 : -0.335] : [0, -0.421, -0.034],
      an = ride ? (tight ? [s * 0.003, -0.396, -0.247] : [s * 0.088, -0.412, -0.08]) : [0, -0.805, 0.02];
    const sleeve = (a, b) => (i, t) => cell("arm", i, a + (b - a) * t),
      trouser = (a, b) => (i, t) => cell("leg", i, a + (b - a) * t);
    // Kübra'da kol dirsekte biter, ön kol çıplaktır.
    const lower = (from, to, top, fist = ride) => {
      const list = [],
        mid = from.map((v, i) => v + (to[i] - v) * 0.5 + (i === 2 ? 0.004 : 0));
      if (L) {
        list.push(pipe([from, mid, to], (t) => B.armR(0.5 + 0.5 * t) + 0.004, sleeve(0.5, 1), s, { n: 14, m: 9, dome0: top, cap: "main", tip: "both" }));
        // sol elde küçük çanta
        if (L.bag && s < 0 && !fist) list.push(dyed(new BoxGeometry(0.052, 0.105, 0.17), "seam").translate(to[0] + 0.004, to[1] - 0.2, to[2] - 0.012), wire("seam", [[to[0], to[1] - 0.15, to[2] - 0.07], [to[0], to[1] - 0.075, to[2] - 0.045], [to[0], to[1] - 0.075, to[2] + 0.02], [to[0], to[1] - 0.15, to[2] + 0.045]], 0.0055, 9, 5));
      } else if (girl) {
        const cut = from.map((v, i) => v + (to[i] - v) * 0.2);
        list.push(pipe([from, cut], (t) => 0.0595 + 0.003 * smooth(0.5, 1, t), sleeve(0.5, 0.56), s, { n: 16, m: 4, dome0: top, cap: "main", tip: "both" }));
        list.push(pipe([cut, mid, to], (t) => 0.046 - 0.014 * t, (i, t) => (s < 0 ? cell("fore", (i + 0.12) % 1, t) : flat("skin")), s, { n: 16, m: 10 }));
      } else {
        list.push(pipe([from, mid, to], (t) => B.armR(0.5 + 0.5 * t), sleeve(0.5, 1), s, { n: 16, m: 12, dome0: top, cap: "main", tip: "both" }));
        // boncuk bileklik
        if (Q === 1 && (s > 0 || !ride))
          for (let k = 0; k < 14; k++) {
            const a = (k / 14) * 2 * PI,
              e = to.map((v, i) => v + (v - mid[i]) * 0.13);
            ride ? 0 : list.push(egg("steel", e[0] + 0.043 * cos(a), e[1] - 0.012, e[2] + 0.043 * sin(a), 0.0062, 0.0062, 0.0062, 6, 4));
          }
      }
      const tip = to.map((v, i) => v + (v - mid[i]) * (girl ? 0.08 : 0.16));
      list.push(...hand(ride ? to : tip, s, girl, fist));
      return list;
    };
    const shank = (from, to, top) => {
      const list = [],
        mid = from.map((v, i) => v + (to[i] - v) * 0.45 + (i === 2 ? 0.006 : 0)),
        end = from.map((v, i) => v + (to[i] - v) * 0.93);
      if (girl) {
        list.push(pipe([from, mid, end], (t) => B.legR(0.5 + 0.5 * t) + (L ? 0.006 + 0.014 * smooth(0.3, 1, t) : 0), trouser(0.5, 1), s, { n: 18, m: 12, dome0: top, cap: "pants", tip: "both" }));
        list.push(pipe([end, to], () => 0.038, swatch("skin"), s, { n: 10, m: 2 }));
      } else list.push(pipe([from, mid, to.map((v, i) => v + (i === 1 ? 0.03 : 0))], (t) => B.legR(0.5 + 0.5 * t), trouser(0.5, 1), s, { n: 18, m: 12, dome0: top, cap: "pants", tip: "both" }));
      list.push(...(L?.shoe === "sandal" ? sandal(to[0], to[1], to[2]) : shoe(to[0], to[1], to[2], girl)));
      return list;
    };
    if (ride) {
      mesh(sh, "kol" + s, () => [
        pipe([[-s * 0.06, 0.044, 0], [s * 0.004, 0.012, 0], [el[0] * 0.8, el[1] * 0.5, el[2] * 0.42], el], (t) => B.armR(0.5 * t), sleeve(0, 0.5), s, { n: 16, m: 10, cap: "main" }),
        ...lower(el, wr, true),
      ]);
      mesh(hip, "bacak" + s, () => [
        pipe([[0, 0.02, 0], kn.map((v) => v * 0.5), kn], (t) => B.legR(0.5 * t), trouser(0, 0.5), s, { n: 18, m: 10, cap: "pants" }),
        ...shank(kn, an, true),
      ]);
    } else {
      const fore = group(sh, ...el),
        calf = group(hip, ...kn);
      elbows.push(fore);
      knees.push(calf);
      mesh(sh, "kol" + s, () => pipe([[-s * 0.06, 0.044, 0], [s * 0.004, 0.012, 0], [el[0] * 0.8, el[1] * 0.5, el[2] * 0.42], el], (t) => B.armR(0.5 * t), sleeve(0, 0.5), s, { n: 16, m: 10, cap: "main" }));
      const end = wr.map((v, i) => v - el[i]);
      mesh(fore, "on" + s, () => lower([0, 0, 0], end, true), cloth, () => lower([0, 0, 0], end, true, true));
      mesh(hip, "but" + s, () => pipe([[0, 0.02, 0], kn.map((v) => v * 0.5), kn], (t) => B.legR(0.5 * t) + (L ? 0.006 : 0), trouser(0, 0.5), s, { n: 18, m: L ? 16 : 10, cap: "pants" }));
      mesh(calf, "baldir" + s, () => shank([0, 0, 0], an.map((v, i) => v - kn[i]), true));
    }
  }
  let near = true,
    closed = false;
  const refresh = () => parts.forEach((p) => p.set(near, closed));
  const lip = girl ? 0.0672 : 0.0582;
  return {
    head,
    /** Dudakların arası: konuşurken açılan ağız buraya konur. */
    mouth: head && { x: 0, y: lip, z: skull(H, 0, lip)[2] - (girl ? 0.003 : 0.001), w: girl ? 0.0235 : 0.021 },
    arms,
    elbows,
    thighs,
    knees,
    /** Etek adıma göre öne arkaya açılır. a, b: iki bacağın kalça açısı */
    sway: skirt && ((a, b, ka = 0, kb = 0) => {
      const [, deep] = SKIRT[L.wear],
        hem = HEM[L.wear],
        front = min(1.1, max(0, a, b)),
        rear = min(1.1, max(0, -a, -b));
      let k = 1;
      // her yükseklikte bacağın ön ve arka kenarı kumaşın içinde kalmalı
      for (const y of [-0.1, -0.2, -0.3, -0.4]) {
        if (y < hem - 0.06) break;
        const q = clamp((0.03 - y) / (0.03 - hem)),
          out = deep * (0.8 * q + 0.2 * q * q),
          r = B.legR(-y * 1.19);
        k = max(k, (-y * Math.tan(front) + (r + 0.016) / cos(front)) / (0.11 + out), (-y * Math.tan(rear) + (r + 0.016) / cos(rear)) / (0.135 + out));
      }
      // uzun elbisede arkada kalan ayak bileği
      if (L.wear === "gece") k = max(k, (0.42 * sin(max(0, -a)) + 0.38 * sin(max(0, -a - ka)) + 0.05) / (0.135 + deep), (0.42 * sin(max(0, -b)) + 0.38 * sin(max(0, -b - kb)) + 0.05) / (0.135 + deep));
      skirt.scale.z = k > 1.001 ? min(k * (L.wear === "gece" ? 1.22 : 1.1), 1.8) : 1;
    }),
    detail: (on) => on !== near && ((near = on), refresh()),
    fists: (on) => on !== closed && ((closed = on), refresh()),
  };
}
