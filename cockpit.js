// Sürücünün gözünden görünen kokpit: motorda depo, gidon, gösterge, eldivenli eller ve bacaklar; arabada direksiyon, konsol, kapılar.
// Yalnız kendi aracımız için, bakış "sürücü gözü" iken kurulur. Ölçüler aracın kendi eksenindedir: ön -z, sağ +x, yer y=0.
import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PMREMGenerator, Quaternion, SRGBColorSpace, Scene, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, BackSide, DoubleSide } from "./three.module.min.js";

const { PI, sin, cos, abs, min, max, sign, hypot, sqrt, round } = Math;
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => ((t = min(1, max(0, t))), t * t * (3 - 2 * t));
/** Sayı dizisinden yumuşak eğri: [[t, v], …] */
const curve = (list) => (t) => {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++)
    if (t <= list[i][0]) {
      const [a, b] = [list[i - 1], list[i]];
      return mix(a[1], b[1], ease((t - a[0]) / (b[0] - a[0])));
    }
  return list.at(-1)[1];
};
const BLACK = 0x0c0d0f,
  RUBBER = 0x111214,
  PLASTIC = 0x191b1f,
  IRON = 0x33363b,
  ALLOY = 0xb9bec4,
  CHROME = 0xe6e9ec,
  GOLD = 0xc9962f,
  RED = 0xe01f1c,
  LEATHER = 0x141517,
  SKIN = 0xd8a27c;

/** Motorun tipi: yaris, ciplak, klasik, arazi, sepet (scooter). bar: gidonun rengi, dash: gösterge */
const LOOK = {
  0: { kind: "sepet", dash: "tek" },
  1: { kind: "klasik", bar: CHROME, dash: "cift", name: "CG 125", trim: 0xc9a13a },
  3: { kind: "klasik", bar: CHROME, dash: "cift", name: "SERÇE", trim: 0xe9edf0 },
  4: { kind: "arazi", bar: GOLD, dash: "lcd", name: "DAĞCI" },
  5: { kind: "ciplak", bar: PLASTIC, dash: "lcd", name: "ŞİMŞEK" },
  6: { kind: "klasik", bar: CHROME, dash: "cift", name: "KARTAL", trim: 0xd5dae0, wide: 1 },
  7: { kind: "yaris", dash: "tft", name: "RÜZGÂR", panel: BLACK },
  9: { kind: "yaris", dash: "tft", name: "YILDIRIM", panel: 0xe9ecef },
  10: { kind: "yaris", dash: "tft", name: "KARAYEL", panel: BLACK },
  11: { kind: "ciplak", bar: ALLOY, dash: "tft", name: "KIZIL 07" },
  13: { kind: "ciplak", bar: ALLOY, dash: "tft", name: "AKREP" },
  14: { kind: "yaris", dash: "tft", name: "BORA RR", panel: BLACK },
  15: { kind: "yaris", dash: "tft", name: "FIRTINA", panel: BLACK },
};

let kit = null;
/** Ortak malzemeler ve yansıyan küçük gökyüzü. İlk kokpitte bir kez hazırlanır. */
function setup(renderer) {
  if (kit) return kit;
  const s = new Scene(),
    g = new SphereGeometry(10, 24, 16),
    n = g.attributes.position,
    col = new Float32Array(n.count * 3),
    c = new Color();
  for (let i = 0; i < n.count; i++) {
    const y = n.getY(i) / 10;
    y > 0.02 ? c.set(0xe9f4ff).lerp(new Color(0x4d9edb), ease(y * 1.5)) : c.set(0x4a4844).lerp(new Color(0x1c1c1e), ease(-y * 2));
    if (y > 0.55 && n.getX(i) < -1) c.multiplyScalar(2.2); // güneşin parladığı yan
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new BufferAttribute(col, 3));
  s.add(new Mesh(g, new MeshBasicMaterial({ vertexColors: true, side: BackSide })));
  const pm = new PMREMGenerator(renderer),
    env = pm.fromScene(s, 0.02).texture;
  const make = (roughness, metalness, envMapIntensity) => new MeshStandardMaterial({ vertexColors: true, roughness, metalness, envMap: env, envMapIntensity, side: DoubleSide });
  kit = { env, boya: make(0.24, 0.12, 0.85), mat: make(0.62, 0, 0.5), metal: make(0.3, 0.88, 1), kumas: make(0.95, 0, 0.32) };
  kit.cam = new MeshStandardMaterial({ color: 0x9fb6c6, transparent: true, opacity: 0.09, roughness: 0.08, metalness: 0.2, envMap: env, envMapIntensity: 1.2, side: DoubleSide, depthWrite: false });
  kit.base = Object.fromEntries(["boya", "mat", "metal", "kumas", "cam"].map((k) => [k, kit[k].envMapIntensity]));
  return kit;
}

/** Parçaları malzemesine göre toplar, sonunda her malzeme tek çizim olur. */
function collector(merge) {
  const bins = {};
  const add = (mat, hex, g) => {
    const n = g.attributes.position.count,
      a = new Float32Array(n * 3),
      c = new Color(hex);
    if (!g.attributes.tone) for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    else a.set(g.attributes.tone.array);
    g.deleteAttribute("uv");
    g.deleteAttribute("tone");
    g.setAttribute("color", new BufferAttribute(a, 3));
    (bins[mat] ??= []).push(g.index ? g.toNonIndexed() : g);
    return g;
  };
  const o = {
    add,
    tube: (mat, hex, r, pts, seg = 10, n = 20, taper) => {
      const cur = new CatmullRomCurve3(pts.map((p) => new Vector3(...p))),
        g = new TubeGeometry(cur, n, r, seg);
      if (taper) {
        const p = g.attributes.position,
          v = new Vector3(),
          k = new Vector3();
        for (let i = 0; i <= n; i++) {
          cur.getPointAt(i / n, k);
          const f = taper(i / n);
          for (let j = 0; j <= seg; j++) (v.fromBufferAttribute(p, i * (seg + 1) + j).sub(k).multiplyScalar(f).add(k), p.setXYZ(i * (seg + 1) + j, v.x, v.y, v.z));
        }
        g.computeVertexNormals();
      }
      return add(mat, hex, g);
    },
    rod: (mat, hex, a, b, r, r2 = r, seg = 18) => {
      const A = new Vector3(...a),
        d = new Vector3(...b).sub(A),
        g = new CylinderGeometry(r2, r, d.length(), seg);
      g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.clone().normalize()));
      g.translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2);
      return add(mat, hex, g);
    },
    ball: (mat, hex, x, y, z, a, b = a, c = a, n = 18) => add(mat, hex, new SphereGeometry(1, n, round(n * 0.7)).scale(a, b, c).translate(x, y, z)),
    /** Köşeleri yuvarlak kutu; rx, ry, rz kendi ekseninde döndürür */
    box: (mat, hex, x, y, z, w, h, d, r = 0.006, rx = 0, ry = 0, rz = 0) => {
      const g = new BoxGeometry(w, h, d, 5, 5, 5),
        p = g.attributes.position,
        q = [w / 2, h / 2, d / 2];
      r = min(r, ...q);
      for (let i = 0; i < p.count; i++) {
        const v = [p.getX(i), p.getY(i), p.getZ(i)].map((k, j) => {
            const u = k / q[j];
            return abs(u) > 0.99 ? k : sign(u) * (abs(u) < 0.3 ? (q[j] - r) * 0.5 : q[j] - r * 0.3);
          }),
          c = v.map((k, j) => max(-q[j] + r, min(q[j] - r, k))),
          e = v.map((k, j) => k - c[j]),
          l = hypot(...e) || 1;
        p.setXYZ(i, ...c.map((k, j) => k + (e[j] / l) * r));
      }
      g.computeVertexNormals();
      g.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z);
      return add(mat, hex, g);
    },
    ring: (mat, hex, x, y, z, R, r, rx = 0, ry = 0) => add(mat, hex, new TorusGeometry(R, r, 12, 40).rotateX(rx).rotateY(ry).translate(x, y, z)),
    /** fn(u, v) → [x, y, z]; tone(u, v) → renk */
    sheet: (mat, hex, n, m, fn, tone) => {
      const pos = [],
        idx = [],
        col = [],
        c = new Color();
      for (let i = 0; i <= n; i++)
        for (let j = 0; j <= m; j++) {
          pos.push(...fn(i / n, j / m));
          if (tone) (c.set(tone(i / n, j / m)), col.push(c.r, c.g, c.b));
          if (i < n && j < m) {
            const a = i * (m + 1) + j,
              b = a + m + 1;
            idx.push(a, b, a + 1, b, b + 1, a + 1);
          }
        }
      const g = new BufferGeometry();
      g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
      if (tone) g.setAttribute("tone", new BufferAttribute(new Float32Array(col), 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return add(mat, hex, g);
    },
    lathe: (mat, hex, pts, at, tilt = 0) => add(mat, hex, new LatheGeometry(pts.map((p) => new Vector2(...p)), 40).rotateX(tilt).translate(...at)),
    done(parent) {
      for (const [k, list] of Object.entries(bins)) {
        const m = new Mesh(merge(list), kit[k]);
        m.frustumCulled = false;
        if (k === "cam") m.renderOrder = 4;
        parent.add(m);
      }
      return parent;
    },
  };
  return o;
}

// ------------------------------------------------------------------ gösterge
const FONT = (px, w = 800) => `${w} ${px}px "Barlow Condensed",Barlow,system-ui,sans-serif`;
function screen(w, h, W, H) {
  const c = document.createElement("canvas");
  ((c.width = w), (c.height = h));
  const t = new CanvasTexture(c);
  ((t.colorSpace = SRGBColorSpace), (t.anisotropy = 4));
  const m = new Mesh(new PlaneGeometry(W, H), new MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, fog: false }));
  m.renderOrder = 2;
  return { c, g: c.getContext("2d"), t, m };
}
const DRAW = {
  /** Renkli ekran: devir şeridi, vites, hız */
  tft(g, w, h, s) {
    ((g.fillStyle = "#05070a"), g.fillRect(0, 0, w, h));
    const n = 22;
    for (let i = 0; i < n; i++) {
      const on = i / n < s.rev;
      ((g.fillStyle = i > 18 ? (on ? "#ff2a1f" : "#4a1210") : i > 14 ? (on ? "#ffb01f" : "#3f2f0c") : on ? "#f4f7fa" : "#252b31"), g.fillRect(14 + i * 10.4, 34 - i * 0.9, 8, 10 + i * 0.9));
    }
    (g.textBaseline = "alphabetic"), (g.textAlign = "left");
    ((g.fillStyle = s.rev > 0.93 ? "#ff3a2a" : "#ffffff"), (g.font = FONT(84)), g.fillText(s.gear, 16, 137), (g.textAlign = "right"), (g.fillStyle = "#ffffff"), (g.font = FONT(96)), g.fillText(s.kph, 240, 137));
    ((g.fillStyle = "#8fb7d6"), (g.font = FONT(19, 600)), g.fillText("km/sa", 240, 64), (g.textAlign = "left"), g.fillText(s.clock, 16, 64));
    ((g.fillStyle = "#1f2a33"), g.fillRect(14, 146, 228, 7), (g.fillStyle = s.fuel < 0.25 ? "#ff5a3a" : "#37c46a"), g.fillRect(14, 146, 228 * s.fuel, 7));
  },
  /** Açık zeminli sayısal gösterge */
  lcd(g, w, h, s) {
    ((g.fillStyle = "#c9d4cc"), g.fillRect(0, 0, w, h), (g.fillStyle = "#101512"));
    for (let i = 0; i < 24; i++) if (i / 24 < s.rev) g.fillRect(12 + i * 9.7, 26 - 10 * sin((i / 24) * PI), 7, 16);
    ((g.textAlign = "right"), (g.textBaseline = "alphabetic"), (g.font = FONT(100)), g.fillText(s.kph, 242, 134), (g.font = FONT(19, 600)), g.fillText("km/sa", 242, 150 + 6));
    ((g.textAlign = "left"), (g.font = FONT(58)), g.fillText(s.gear, 16, 132), (g.font = FONT(20, 600)), g.fillText(s.clock, 14, 72));
    ((g.strokeStyle = "#101512"), (g.lineWidth = 2), g.strokeRect(12, 142, 120, 9), g.fillRect(12, 142, 120 * s.fuel, 9));
  },
  dial(g, x, y, R, v, top, step, red, name, big) {
    const a = (k) => -PI * 1.25 + k * PI * 1.5;
    ((g.fillStyle = "#0b0c0e"), g.beginPath(), g.arc(x, y, R, 0, 7), g.fill());
    for (let k = 0; k <= top; k += step / 2) {
      const q = a(k / top),
        long = k % step === 0;
      ((g.strokeStyle = k >= red ? "#ff3b2b" : "#f3f1e8"), (g.lineWidth = long ? 4 : 2), g.beginPath(), g.moveTo(x + cos(q) * R * 0.92, y + sin(q) * R * 0.92), g.lineTo(x + cos(q) * R * (long ? 0.76 : 0.83), y + sin(q) * R * (long ? 0.76 : 0.83)), g.stroke());
      if (long) ((g.fillStyle = k >= red ? "#ff6a58" : "#f3f1e8"), (g.font = FONT(R * 0.2, 700)), (g.textAlign = "center"), (g.textBaseline = "middle"), g.fillText(k, x + cos(q) * R * 0.6, y + sin(q) * R * 0.6));
    }
    ((g.fillStyle = "#c9c6ba"), (g.font = FONT(R * 0.17, 600)), g.fillText(name, x, y + R * 0.36), (g.font = FONT(R * 0.3)), (g.fillStyle = "#ffd257"), g.fillText(big, x, y + R * 0.66));
    const q = a(min(1.02, v / top));
    ((g.strokeStyle = "#ff3a22"), (g.lineCap = "round"), (g.lineWidth = R * 0.055), g.beginPath(), g.moveTo(x - cos(q) * R * 0.16, y - sin(q) * R * 0.16), g.lineTo(x + cos(q) * R * 0.8, y + sin(q) * R * 0.8), g.stroke());
    ((g.lineCap = "butt"), (g.fillStyle = "#2a2c30"), g.beginPath(), g.arc(x, y, R * 0.12, 0, 7), g.fill());
  },
  cift(g, w, h, s) {
    (g.clearRect(0, 0, w, h), DRAW.dial(g, h / 2, h / 2, h / 2 - 2, s.kph, s.top, 20, 1e9, "km/sa", s.kph), DRAW.dial(g, w - h / 2, h / 2, h / 2 - 2, s.rpm / 1e3, s.red > 1e4 ? 14 : 10, 2, s.red / 1e3 - 0.8, "x1000", s.gear));
  },
  tek(g, w, h, s) {
    (g.clearRect(0, 0, w, h), DRAW.dial(g, w / 2, h / 2, h / 2 - 2, s.kph, s.top, 20, 1e9, "km/sa", s.clock));
  },
  /** Arabanın orta ekranı: saat, dışarısı, radyo */
  orta(g, w, h, s) {
    ((g.fillStyle = "#0a1118"), g.fillRect(0, 0, w, h), (g.fillStyle = "#13202b"), g.fillRect(8, 8, 118, h - 16), g.fillRect(134, 8, w - 142, 66), g.fillRect(134, 82, w - 142, h - 90));
    ((g.textAlign = "left"), (g.textBaseline = "alphabetic"), (g.fillStyle = "#fff"), (g.font = FONT(44)), g.fillText(s.clock, 18, 54), (g.font = FONT(20, 600)), (g.fillStyle = "#8fb7d6"), g.fillText("ZEYTİNLİ", 18, 80));
    ((g.fillStyle = "#ffca39"), (g.font = FONT(24)), g.fillText("♪ Mahalle FM", 142, 36), (g.fillStyle = "#dfe8ee"), (g.font = FONT(18, 600)), g.fillText("98.7 · Oyun havaları", 142, 60));
    ((g.fillStyle = "#37c46a"), (g.font = FONT(20, 600)), g.fillText("Yakıt %" + round(s.fuel * 100), 142, 110), (g.fillStyle = "#dfe8ee"), g.fillText("Vites " + s.gear, 142, 136));
    ((g.strokeStyle = "#2f8bff"), (g.lineWidth = 6), (g.lineJoin = "round"), g.beginPath(), g.moveTo(30, h - 18), g.lineTo(30, h - 44), g.lineTo(80, h - 44), g.lineTo(80, 96), g.stroke());
  },
};

// ------------------------------------------------------------------ eller ve kollar
/** Kavramış eldivenli el. Kavranan boru x ekseninde, merkezde; parmaklar öne dolanır, bilek arkada (+z). s: 1 sağ, -1 sol */
function glove(merge, s, band, thick = 0.017) {
  const g = new Group(),
    o = collector(merge),
    R = thick + 0.0115;
  // el sırtı ve ayası
  o.sheet("mat", LEATHER, 16, 20, (u, v) => {
    const a = v * 2 * PI,
      w = mix(0.043, 0.031, ease(u)) * (1 - 0.25 * ease((u - 0.86) / 0.14)),
      h = mix(0.021, 0.026, ease(u));
    return [s * 0.004 * u + sign(cos(a)) * abs(cos(a)) ** 0.72 * w, 0.02 - u * 0.012 + sin(a) * h, 0.012 + u * 0.082];
  });
  // parmaklar: borunun üstünden öne ve alta
  const tips = [];
  for (let i = 0; i < 4; i++) {
    const x = s * (-0.032 + i * 0.0215) * -1,
      r = [0.0108, 0.0116, 0.0112, 0.0098][i],
      f = new Group(),
      q = collector(merge),
      arc = (a) => [0, sin(a) * (R + 0.002), -cos(a) * (R + 0.002)];
    q.tube("mat", LEATHER, r, [[0, 0.028, 0.024], [0, 0.036, 0.004], ...[1.15, 0.6, 0, -0.65, -1.25].map(arc)], 10, 18, (t) => 1.06 - 0.16 * t);
    q.ball("mat", LEATHER, ...arc(-1.3), r * 0.92);
    // boğum koruması ve dikiş
    (q.ball("mat", 0x24272c, 0, 0.0365, 0.013, r * 1.05, 0.0075, 0.012), q.box("mat", band, 0, 0.0435, 0.0115, r * 0.9, 0.0022, 0.0085, 0.001));
    q.done(f);
    f.position.x = x;
    (g.add(f), tips.push(f));
  }
  // başparmak gidonun altından içe
  const th = new Group(),
    t = collector(merge);
  t.tube("mat", LEATHER, 0.0128, [[0, 0.006, 0.05], [-s * 0.024, 0.0, 0.026], [-s * 0.04, -0.01, 0.002], [-s * 0.046, -0.014, -0.018]], 10, 14, (k) => 1.1 - 0.25 * k);
  t.ball("mat", LEATHER, -s * 0.046, -0.014, -0.019, 0.0098);
  t.done(th);
  th.position.x = -s * 0.018;
  g.add(th);
  // manşet, bilek bandı, cırt
  o.tube("mat", 0x1b1d21, 0.0345, [[0, 0.009, 0.088], [0, 0.003, 0.118], [0, -0.004, 0.156]], 20, 10, (k) => 0.94 + 0.22 * k);
  o.tube("mat", band, 0.0405, [[0, 0.0045, 0.112], [0, 0.0005, 0.134]], 22, 4);
  o.box("mat", 0x08090a, s * 0.012, 0.0425, 0.123, 0.03, 0.005, 0.015, 0.002, 0.16);
  o.done(g);
  return { g, tips, thumb: th };
}
const V = () => new Vector3();
/** İki kemikli kol: omuzdan bileğe. Kol ve ön kol y ekseninde kurulur, her karede yerine döndürülür. */
function limb(merge, sleeve, bare, up = 0.29, low = 0.275) {
  const root = new Group(),
    a = new Group(),
    b = new Group(),
    p = collector(merge),
    q = collector(merge);
  // üst kol: bol kol yeni, ucu kıvrık
  p.tube("kumas", sleeve, 0.062, [[0, 0, 0], [0, up * 0.55, 0], [0, up + 0.03, 0]], 20, 14, (t) => 1.12 - 0.16 * t);
  p.ball("kumas", sleeve, 0, up + 0.006, 0, 0.0575, 0.05, 0.0575);
  // ön kol: dirsekten bileğe incelir
  if (bare) {
    q.tube("kumas", sleeve, 0.057, [[0, -0.012, 0], [0, 0.05, 0], [0, 0.092, 0]], 20, 8, (t) => 1 + 0.05 * sin(t * PI));
    q.ring("kumas", sleeve, 0, 0.092, 0, 0.0515, 0.0062, PI / 2);
    q.tube("kumas", bare, 0.046, [[0, 0.04, 0], [0, 0.15, 0.003], [0, low, 0]], 20, 16, (t) => 1.02 - 0.32 * ease(t) + 0.05 * sin(t * PI));
  } else q.tube("kumas", sleeve, 0.054, [[0, -0.012, 0], [0, 0.14, 0.004], [0, low, 0]], 20, 14, (t) => 1.03 - 0.24 * t);
  (p.done(a), q.done(b), root.add(a, b));
  const Y = new Vector3(0, 1, 0),
    d = V(),
    pole = V(),
    el = V();
  return {
    root,
    /** out: dirseğin açıldığı yön */
    reach(from, to, out) {
      d.copy(to).sub(from);
      const L = d.length();
      let U = up,
        W = low;
      if (L > U + W - 0.01) ((U *= (L + 0.01) / (up + low)), (W *= (L + 0.01) / (up + low))); // kol yetmezse azıcık uzar, kopuk görünmez
      const D = L;
      d.normalize();
      pole.copy(out).addScaledVector(d, -out.dot(d)).normalize();
      const c = max(-1, min(1, (U * U + D * D - W * W) / (2 * U * D)));
      el.copy(from).addScaledVector(d, U * c).addScaledVector(pole, U * sqrt(max(0, 1 - c * c)));
      (a.position.copy(from), a.quaternion.setFromUnitVectors(Y, d.copy(el).sub(from).normalize()), a.scale.set(1, U / up, 1));
      (b.position.copy(el), b.quaternion.setFromUnitVectors(Y, d.copy(to).sub(el).normalize()), b.scale.set(1, W / low, 1));
    },
  };
}

// ------------------------------------------------------------------ motor
function buildBike(b, paint, wear, merge) {
  const L = LOOK[b] || LOOK[5],
    race = L.kind === "yaris",
    scoot = L.kind === "sepet",
    old = L.kind === "klasik",
    dirt = L.kind === "arazi",
    root = new Group(),
    bar = new Group(),
    o = collector(merge),
    r = collector(merge),
    dark = new Color(paint).multiplyScalar(0.55).getHex(),
    // gidonun ucu: [x, y, z]; bar grubu dümen ekseninin çevresinde döner
    grip = race ? [0.315, -0.045, 0.06] : scoot ? [0.31, 0.02, 0.06] : dirt ? [0.375, 0.075, 0.09] : [0.35, 0.045, 0.085],
    sweep = race ? 0.42 : old ? 0.3 : dirt ? 0.16 : 0.2, // elciğin geriye kaçışı
    drop = race ? -0.16 : -0.06,
    pivot = [0, 1.05, -0.47];
  bar.position.set(...pivot);

  // --- depo ---
  if (!scoot) {
    const z0 = race ? -0.36 : -0.37,
      z1 = race ? 0.19 : dirt ? 0.12 : 0.17,
      wide = curve(race ? [[0, 0.085], [0.2, 0.15], [0.5, 0.182], [0.75, 0.15], [1, 0.082]] : old ? [[0, 0.06], [0.16, 0.112], [0.5, 0.142 + 0.02 * (L.wide || 0)], [0.8, 0.12], [1, 0.07]] : dirt ? [[0, 0.07], [0.25, 0.125], [0.6, 0.112], [1, 0.06]] : [[0, 0.09], [0.18, 0.165], [0.45, 0.172], [0.75, 0.125], [1, 0.07]]),
      top = curve(race ? [[0, 0.955], [0.3, 1.0], [0.55, 0.992], [0.85, 0.92], [1, 0.845]] : old ? [[0, 0.93], [0.25, 0.98], [0.6, 0.965], [1, 0.86]] : [[0, 0.945], [0.28, 0.998], [0.55, 0.985], [1, 0.85]]),
      pow = old ? 0.95 : 0.7;
    /** depo yüzeyi: u boyuna (0 ön), a yana açı; lift: yüzeyden yükseklik */
    const skin = (u, a, lift = 0) => {
      const w = wide(u) + lift,
        c = cos(a),
        s = sin(a),
        t = top(u) + lift,
        crease = old ? 0 : 0.012 * Math.exp(-(((abs(a) - 0.95) / 0.16) ** 2));
      return [sign(s) * abs(s) ** pow * (w + crease), t - (1 - abs(c) ** 0.9 * sign(c)) * (old ? 0.135 : 0.155) + crease * 0.5, mix(z0, z1, u) - 0.03 * (1 - c) * (u < 0.2 ? 1 : 0)];
    };
    o.sheet("boya", paint, 44, 64, (u, v) => skin(u, (v * 2 - 1) * 2.1));
    // ön ve arka ağız kapanır
    for (const u of [0, 1]) o.sheet("boya", paint, 4, 32, (k, v) => skin(u, (v * 2 - 1) * 2.1).map((q, j) => mix(q, [0, top(u) - 0.09, mix(z0, z1, u) + (u ? 0.012 : -0.012)][j], k)));
    if (old) {
      // yan yastıklar ve altın çizgi
      for (const s of [-1, 1]) {
        o.sheet("mat", RUBBER, 16, 10, (u, v) => skin(0.42 + u * 0.42, s * (1.28 + v * 0.6), 0.004 + 0.007 * sin(PI * u) ** 0.3 * sin(PI * v) ** 0.3));
        for (const [a, w] of [[0.98, 0.026], [1.06, 0.009]]) o.sheet("boya", L.trim, 40, 1, (u, v) => skin(0.06 + u * 0.86, s * (a + v * w + 0.1 * sin(u * PI)), 0.0016));
      }
    } else {
      // orta örtü: önde geniş, kapakta genişleyip arkaya sivrilir
      const half = curve([[0, 0.72], [0.22, 0.6], [0.5, 0.66], [0.72, 0.44], [1, 0.3]]),
        hue = race ? L.panel : L.kind === "ciplak" ? PLASTIC : 0xf1f0e8;
      if (!dirt) {
        o.sheet(hue === PLASTIC ? "mat" : "boya", hue, 40, 24, (u, v) => skin(u, (v * 2 - 1) * half(u), 0.0045));
        for (const s of [-1, 1]) o.sheet("mat", 0x050506, 40, 1, (u, v) => skin(u, s * (half(u) + v * 0.02), 0.0045 * (1 - v)));
      }
      // omuz kanatları ve hava ağızları
      for (const s of [-1, 1]) {
        o.sheet("boya", L.kind === "ciplak" ? dark : paint, 14, 8, (u, v) => {
          const p = skin(0.02 + 0.34 * u, s * (0.95 + 0.55 * v), 0.012 * sin(PI * u) ** 0.5 + 0.004);
          return [p[0] + s * 0.022 * (1 - u), p[1], p[2] - 0.03 * (1 - u)];
        });
        o.sheet("mat", BLACK, 8, 6, (u, v) => skin(0.12 + 0.13 * u + 0.05 * v, s * (1.26 + 0.24 * v), 0.0135));
        // keskin açık renk şerit
        o.sheet("boya", L.kind === "ciplak" ? 0xe9ecef : race && L.panel !== BLACK ? BLACK : 0xe9ecef, 12, 1, (u, v) => skin(0.36 + u * 0.4, s * (0.9 + 0.32 * u + v * 0.05 * (1 - u)), 0.0052));
      }
      // arka diz tarafı mat kaplama
      o.sheet("mat", RUBBER, 10, 20, (u, v) => skin(0.86 + u * 0.13, (v * 2 - 1) * 0.62, 0.006));
    }
    // yakıt kapağı: halka, cıvatalar, kilit
    const cu = old ? 0.4 : 0.56,
      cy = top(cu) + 0.006,
      cz = mix(z0, z1, cu),
      tilt = race ? 0.2 : 0.14,
      R = old ? 0.034 : 0.049,
      at = (x, z, h = 0) => [x, cy + h - z * sin(tilt), cz + z * cos(tilt)];
    (o.lathe("mat", BLACK, [[0, 0.004], [R * 1.22, 0.004], [R * 1.28, 0], [R * 1.28, -0.012]], [0, cy, cz], tilt), o.lathe("metal", old ? CHROME : 0x9aa0a6, [[0, 0.012], [R * 0.72, 0.012], [R * 0.8, 0.009], [R * 0.98, 0.0085], [R * 1.02, 0.004]], [0, cy, cz], tilt));
    if (!old) for (let i = 0; i < 6; i++) o.ball("metal", IRON, ...at(R * 0.89 * sin((i * PI) / 3), R * 0.89 * cos((i * PI) / 3), 0.009), 0.0042, 0.0025, 0.0042, 8);
    (o.box("metal", 0xc6cbd0, ...at(0, 0.006, 0.0135), 0.017, 0.006, 0.026, 0.002, tilt), o.box("mat", BLACK, ...at(0, 0.004, 0.0166), 0.003, 0.002, 0.011, 0.0005, tilt), o.box("mat", RED, ...at(0, -R * 0.52, 0.0125), R * 0.62, 0.002, 0.0035, 0.0008, tilt));
    // sele ucu
    o.sheet("kumas", 0x17181b, 16, 24, (u, v) => {
      const a = (v * 2 - 1) * 1.9,
        w = mix(0.075, 0.15, ease(u));
      return [sin(a) * w, 0.858 - 0.05 * (1 - cos(a)) + 0.012 * u, z1 - 0.012 + u * 0.42];
    });
  } else {
    // scooter: ön siper, döşeme ve sele
    o.sheet("boya", paint, 26, 32, (u, v) => {
      const a = (v * 2 - 1) * 1.35,
        w = curve([[0, 0.12], [0.3, 0.19], [0.75, 0.235], [1, 0.22]])(u);
      return [sin(a) * w, 1.0 - u * 0.62, -0.46 + 0.085 * (1 - cos(a)) + 0.05 * sin(u * PI) - 0.02 * u];
    });
    (o.box("mat", 0x2a2c31, 0, 0.34, -0.12, 0.42, 0.035, 0.5, 0.015), o.box("kumas", 0x3a241a, 0, 0.74, 0.36, 0.3, 0.12, 0.6, 0.05), o.box("boya", paint, 0, 0.62, 0.32, 0.27, 0.2, 0.5, 0.05));
    (o.box("mat", BLACK, 0, 0.83, -0.41, 0.1, 0.05, 0.02, 0.008), o.ring("metal", CHROME, 0, 0.76, -0.385, 0.018, 0.004));
  }

  // --- maşa ve üst tabla: gidonla döner ---
  const Y = (y) => y - pivot[1],
    Z = (z) => z - pivot[2];
  if (!scoot) {
    for (const s of [-1, 1]) {
      r.rod("metal", race || L.kind === "ciplak" ? GOLD : CHROME, [s * 0.098, Y(0.62), Z(-0.62)], [s * 0.098, Y(1.03), Z(-0.475)], 0.026);
      (r.rod("metal", 0x24262a, [s * 0.098, Y(1.012), Z(-0.482)], [s * 0.098, Y(1.034), Z(-0.474)], 0.031), r.rod("metal", race ? 0x2f7de0 : 0xc9962f, [s * 0.098, Y(1.034), Z(-0.474)], [s * 0.098, Y(1.044), Z(-0.4705)], 0.0165, 0.0165, 6), r.rod("metal", ALLOY, [s * 0.098, Y(1.044), Z(-0.4705)], [s * 0.098, Y(1.05), Z(-0.468)], 0.008));
    }
    // üst tabla: delikli, kıvrımlı döküm
    const tab = race ? 0x1c1e22 : L.bar === ALLOY ? 0xd0d4d8 : 0x2a2d32;
    r.sheet("metal", tab, 40, 8, (u, v) => {
      const x = (u * 2 - 1) * 0.128,
        d = 0.027 + 0.017 * cos((x / 0.128) * PI * 0.5) ** 2 + 0.014 * Math.exp(-(((abs(x) - 0.098) / 0.022) ** 2));
      const a = v * 2 * PI;
      return [x, Y(1.021) + sign(sin(a)) * abs(sin(a)) ** 0.4 * 0.0075 + 0.008 * 0, Z(-0.472) + cos(a) * d + 0.012];
    });
    (r.rod("metal", 0x9aa0a6, [0, Y(1.028), Z(-0.456)], [0, Y(1.041), Z(-0.4515)], 0.0195, 0.0195, 6), r.rod("metal", IRON, [0, Y(1.041), Z(-0.4515)], [0, Y(1.0425), Z(-0.451)], 0.0085));
    // kontak
    (r.rod("mat", BLACK, [0, Y(1.0), Z(-0.4)], [0, Y(1.028), Z(-0.392)], 0.0215), r.rod("metal", ALLOY, [0, Y(1.028), Z(-0.392)], [0, Y(1.031), Z(-0.391)], 0.0165), r.box("metal", 0xd8dcdf, 0.002, Y(1.043), Z(-0.387), 0.0035, 0.025, 0.017, 0.001, 0.2, 0.5), r.box("mat", RED, 0.004, Y(1.0), Z(-0.36), 0.02, 0.003, 0.05, 0.001, 0.9, 0.35));
  }
  // --- gidon borusu ---
  const hue = L.bar ?? PLASTIC,
    end = (s, k = 0) => [s * (grip[0] - 0.075 + k), grip[1] - (0 - k) * drop * 0.5, grip[2] - sweep * -(k - 0.075) * 1],
    gm = hue === PLASTIC ? "mat" : "metal";
  if (race) {
    for (const s of [-1, 1]) (r.rod("metal", 0x1c1e22, [s * 0.098, Y(0.99), Z(-0.49)], [s * 0.098, Y(1.012), Z(-0.482)], 0.036), r.box("metal", 0x1c1e22, s * 0.125, Y(1.0), Z(-0.478), 0.05, 0.02, 0.028, 0.007), r.rod("metal", 0x26282d, [s * 0.135, Y(1.002), Z(-0.478)], end(s, -0.03), 0.0125));
  } else if (scoot) {
    r.sheet("boya", paint, 36, 20, (u, v) => {
      const x = (u * 2 - 1) * 0.245,
        a = v * 2 * PI,
        k = cos((x / 0.245) * PI * 0.5);
      return [x, 0.02 + sin(a) * (0.032 + 0.034 * k), 0.03 + cos(a) * (0.032 + 0.07 * k) + sweep * 0.0 + 0.03 * (1 - k)];
    });
  } else {
    const rise = dirt ? 0.03 : 0.012;
    r.tube(gm, hue, 0.0125, [end(-1), [-0.17, Y(1.075) + rise, Z(-0.468)], [-0.075, Y(1.062), Z(-0.478)], [0, Y(1.062), Z(-0.478)], [0.075, Y(1.062), Z(-0.478)], [0.17, Y(1.075) + rise, Z(-0.468)], end(1)], 16, 60, (t) => 1 + 0.2 * Math.exp(-(((t - 0.5) / 0.14) ** 2)));
    for (const s of [-1, 1]) {
      (r.box("metal", old ? CHROME : 0x26282d, s * 0.045, Y(1.045), Z(-0.478), 0.03, 0.045, 0.04, 0.007), r.box("metal", old ? CHROME : 0x26282d, s * 0.045, Y(1.076), Z(-0.478), 0.028, 0.012, 0.042, 0.004));
      for (const k of [-1, 1]) r.rod("metal", 0x101113, [s * 0.045, Y(1.08), Z(-0.478) + k * 0.013], [s * 0.045, Y(1.0845), Z(-0.478) + k * 0.013], 0.0048, 0.0048, 8);
    }
    if (dirt) (r.rod("metal", hue, [-0.15, Y(1.125), Z(-0.47)], [0.15, Y(1.125), Z(-0.47)], 0.0075), r.box("mat", RED, 0, Y(1.125), Z(-0.47), 0.15, 0.04, 0.045, 0.016));
  }
  // --- elcikler, manetler, düğmeler, aynalar ---
  const hands = {},
    levers = {};
  for (const s of [-1, 1]) {
    const q = new Group(),
      p = collector(merge),
      k = s > 0 ? "sag" : "sol";
    q.position.set(s * grip[0], grip[1], grip[2]);
    q.rotation.set(0, -s * sweep, s * drop, "YXZ");
    // lastik elcik ve ucundaki ağırlık
    const twist = new Group(),
      e = collector(merge);
    e.rod("mat", RUBBER, [-0.062, 0, 0], [0.062, 0, 0], 0.0168);
    for (let i = 0; i < 12; i++) e.ring("mat", 0x1d1f22, -0.055 + i * 0.01, 0, 0, 0.0166, 0.0016, 0, PI / 2);
    (e.ring("mat", 0x1a1c1f, -s * 0.063, 0, 0, 0.0195, 0.0035, 0, PI / 2), e.done(twist), q.add(twist));
    (p.rod("metal", old ? CHROME : 0x3c4046, [s * 0.063, 0, 0], [s * 0.088, 0, 0], 0.0145, 0.0125), p.rod("metal", 0x222428, [s * 0.088, 0, 0], [s * 0.0895, 0, 0], 0.006));
    // düğme kutusu
    const x = -s * 0.098;
    (p.box("mat", PLASTIC, x, 0.001, 0, 0.046, 0.042, 0.04, 0.011), p.box("mat", 0x0a0b0c, x, 0.001, 0.0195, 0.038, 0.032, 0.004, 0.003));
    if (s > 0) (p.box("mat", RED, x, 0.012, 0.0235, 0.021, 0.0125, 0.008, 0.003, 0.25), p.box("mat", 0x2b2e33, x, -0.0085, 0.0225, 0.014, 0.0095, 0.005, 0.002));
    else (p.box("mat", 0x2b2e33, x - 0.008, 0.012, 0.0235, 0.013, 0.01, 0.007, 0.002), p.box("mat", 0xf0a21e, x + 0.009, 0.0115, 0.0235, 0.009, 0.008, 0.007, 0.002), p.box("mat", 0xc9ced2, x, -0.0075, 0.0235, 0.024, 0.008, 0.008, 0.003));
    // manet yuvası, hidrolik kap
    (p.box("metal", 0x24262a, -s * 0.142, 0.002, -0.006, 0.024, 0.026, 0.034, 0.006), p.rod("metal", 0x24262a, [-s * 0.146, 0, -0.012], [-s * 0.122, 0.002, -0.042], 0.0085));
    if (!scoot && (s > 0 || !old)) {
      const at = [-s * 0.15, 0.048, -0.042];
      race || L.kind === "ciplak"
        ? (p.rod("mat", s > 0 ? 0x8a5a24 : 0x6d4a22, [at[0], at[1] - 0.022, at[2]], [at[0], at[1] + 0.01, at[2]], 0.0185), p.rod("mat", BLACK, [at[0], at[1] + 0.01, at[2]], [at[0], at[1] + 0.019, at[2]], 0.0205), p.rod("mat", s > 0 ? RED : BLACK, [at[0], at[1] - 0.012, at[2]], [at[0], at[1] - 0.004, at[2]], 0.0192), p.rod("metal", 0x24262a, [at[0], at[1] - 0.045, at[2] + 0.02], [at[0], at[1] - 0.02, at[2]], 0.005))
        : s > 0 && (p.box("metal", 0x24262a, at[0], at[1] - 0.014, at[2], 0.05, 0.026, 0.032, 0.005), p.box("mat", BLACK, at[0], at[1] + 0.001, at[2], 0.052, 0.005, 0.034, 0.002));
    }
    // manet: parmaklar çekince döner
    const lv = new Group(),
      m = collector(merge);
    m.tube("metal", race ? 0x191a1d : old ? CHROME : 0x8f959b, 0.0062, [[0, 0, 0], [s * 0.03, -0.001, -0.012], [s * 0.09, -0.004, -0.011], [s * 0.15, -0.006, 0.002]], 10, 24, (t) => 1.25 - 0.35 * t);
    (m.ball("metal", race ? 0x191a1d : old ? CHROME : 0x8f959b, s * 0.151, -0.006, 0.002, 0.0085), m.done(lv));
    lv.position.set(-s * 0.12, -0.002, -0.045);
    q.add(lv);
    levers[k] = lv;
    // kablolar
    if (!scoot) p.tube("mat", BLACK, 0.0045, [[-s * 0.14, -0.004, -0.02], [-s * 0.18, 0.02, -0.075], [-s * 0.25, 0.0, -0.1], [-s * 0.3, -0.1, -0.06]], 8, 20);
    // ayna
    if (!race) {
      const h = old ? 0.2 : 0.165,
        mx = -s * 0.1 + s * (old ? 0.1 : 0.12);
      p.tube(old ? "metal" : "mat", old ? CHROME : BLACK, 0.0055, [[-s * 0.115, 0.012, -0.01], [-s * 0.1, 0.07, -0.02], [mx, h, -0.045]], 8, 16);
      if (old) (p.lathe("metal", CHROME, [[0, -0.012], [0.03, -0.011], [0.052, -0.002], [0.054, 0.004], [0.05, 0.006]], [mx, h + 0.045, -0.05], PI / 2 - 0.1), p.lathe("metal", 0x6f8fa8, [[0, 0.005], [0.049, 0.005]], [mx, h + 0.045, -0.05], PI / 2 - 0.1));
      else (p.box("mat", BLACK, mx, h + 0.028, -0.052, 0.125, 0.066, 0.02, 0.01, 0.1), p.box("metal", 0x6f8fa8, mx, h + 0.028, -0.0405, 0.113, 0.055, 0.003, 0.001, 0.1));
    }
    if (dirt) p.sheet("boya", 0x202227, 16, 8, (u, v) => [s * mix(-0.1, 0.1, u), (v - 0.5) * mix(0.06, 0.1, sin(u * PI)) - 0.004, -0.085 - 0.02 * sin(u * PI) + 0.03 * abs(v - 0.5) + 0.07 * max(0, u - 0.8) * 4]);
    p.done(q);
    const hand = glove(merge, s, wear.band);
    // bilek öne-aşağı eğik gelir: kol yukarıdan iner
    hand.g.rotation.x = 0.5;
    q.add(hand.g);
    bar.add(q);
    hands[k] = { ...hand, q, twist, s };
  }
  // --- gösterge ---
  const dials = L.dash === "cift",
    scr = dials ? screen(384, 192, 0.176, 0.088) : L.dash === "tek" ? screen(192, 192, 0.09, 0.09) : screen(256, 160, 0.105, 0.0656),
    face = new Group(),
    f = collector(merge);
  face.position.set(0, race ? 0.055 : scoot ? 0.076 : dials ? 0.098 : 0.092, race ? -0.115 : scoot ? 0.005 : -0.082);
  face.rotation.x = race ? -0.72 : scoot ? -0.95 : -0.85;
  scr.m.position.z = 0.0085;
  if (dials || L.dash === "tek") {
    for (const x of dials ? [-0.044, 0.044] : [0]) (f.lathe("mat", BLACK, [[0, -0.045], [0.036, -0.045], [0.046, -0.02], [0.048, 0.006], [0.0455, 0.0075]], [x, 0, 0], PI / 2), f.ring("metal", CHROME, x, 0, 0.008, 0.046, 0.0035), f.lathe("cam", 0xffffff, [[0, 0.013], [0.03, 0.012], [0.044, 0.0095]], [x, 0, 0], PI / 2));
    if (dials) (f.box("mat", PLASTIC, 0, -0.052, -0.004, 0.1, 0.024, 0.02, 0.006), [0xf0a21e, 0x37c46a, 0x2f7de0].forEach((c, i) => f.ball("mat", c, -0.028 + i * 0.028, -0.052, 0.007, 0.0055)));
  } else {
    (f.box("mat", BLACK, 0, 0, -0.008, 0.134, 0.09, 0.03, 0.012), f.box("mat", 0x202328, 0, 0, 0.0055, 0.117, 0.077, 0.005, 0.002), f.box("mat", PLASTIC, 0, 0.049, 0.008, 0.142, 0.01, 0.042, 0.004));
    [0x37c46a, 0xf0a21e, 0xe01f1c, 0x2f7de0].forEach((c, i) => f.ball("mat", c, -0.0425 + i * 0.0283, -0.0405, 0.009, 0.0032));
  }
  (f.done(face), face.add(scr.m));
  // gösterge kaplaması: yarışta gövdede durur, ötekilerde gidonla döner
  if (race) {
    face.position.set(0, pivot[1] + 0.045, pivot[2] - 0.155);
    root.add(face);
    // ön maske ve rüzgâr camı
    const nose = (u, a, k = 0) => {
      const w = curve([[0, 0.245], [0.4, 0.2], [0.75, 0.13], [1, 0.05]])(u) + k;
      return [sin(a) * w, 1.0 + 0.075 * cos(a) - 0.16 * u ** 1.6 + (abs(a) > 1.2 ? (1.2 - abs(a)) * 0.1 : 0), -0.6 - 0.34 * u - 0.035 * cos(a)];
    };
    o.sheet("boya", paint, 26, 40, (u, v) => nose(u, (v * 2 - 1) * 1.85));
    o.sheet("boya", BLACK, 20, 12, (u, v) => nose(u, (v * 2 - 1) * 0.5, 0.004).map((q, i) => (i === 1 ? q + 0.004 : q)));
    // maskenin sürücüye bakan ağzı
    o.sheet("mat", 0x101114, 6, 40, (u, v) => {
      const a = (v * 2 - 1) * 1.85,
        p = nose(0, a);
      return [mix(p[0], p[0] * 0.8, u), mix(p[1], p[1] - 0.055, u), p[2] + 0.004 - 0.05 * u];
    });
    // yan kollar: maskeden depoya
    for (const s of [-1, 1]) o.sheet("boya", paint, 22, 12, (u, v) => [s * (mix(0.238, 0.175, ease(u)) + 0.03 * sin(PI * v) * (1 - u * 0.4)), mix(0.975, 0.87, u) - v * 0.27, mix(-0.62, -0.2, u) - 0.05 * v]);
    const glass = collector(merge);
    glass.sheet("cam", 0xffffff, 18, 30, (u, v) => {
      const a = (v * 2 - 1) * 1.25,
        w = mix(0.17, 0.085, u ** 1.3);
      return [sin(a) * w, 1.06 + 0.135 * u * (0.55 + 0.45 * cos(a)), -0.63 + 0.17 * u - 0.075 * cos(a) * (1 - u * 0.4)];
    });
    glass.done(root);
    o.tube("mat", BLACK, 0.004, Array.from({ length: 13 }, (_, i) => ((a) => [sin(a) * 0.17, 1.06, -0.63 - 0.075 * cos(a)])(-1.25 + (i / 12) * 2.5)), 8, 40);
    for (const s of [-1, 1]) {
      // aynalar maskenin iki yanında
      (o.tube("mat", BLACK, 0.007, [[s * 0.18, 1.05, -0.68], [s * 0.25, 1.09, -0.69], [s * 0.31, 1.115, -0.67]], 8, 14), o.box("boya", paint, s * 0.345, 1.128, -0.675, 0.125, 0.056, 0.03, 0.014, 0.06, -s * 0.22), o.box("metal", 0x6f8fa8, s * 0.342, 1.128, -0.6585, 0.112, 0.045, 0.003, 0.001, 0.06, -s * 0.22));
      // gövdenin içindeki kablo ve hortumlar
      o.tube("mat", 0x0a0b0c, 0.007, [[s * 0.03, 1.0, -0.62], [s * 0.09, 0.97, -0.58], [s * 0.15, 0.9, -0.5], [s * 0.13, 0.8, -0.42]], 8, 18);
    }
    o.box("mat", 0x0e0f11, 0, 0.93, -0.6, 0.3, 0.02, 0.16, 0.008);
  } else {
    bar.add(face);
    if (L.kind === "ciplak") {
      // küçük siperlik ve far kabuğu
      r.sheet("boya", paint, 18, 28, (u, v) => {
        const a = (v * 2 - 1) * 1.45,
          w = curve([[0, 0.105], [0.4, 0.13], [1, 0.115]])(u);
        return [sin(a) * w, mix(0.135, -0.06, u) - 0.02 * (1 - cos(a)), -0.13 - 0.07 * cos(a) - 0.05 * sin(u * PI)];
      });
      r.sheet("mat", BLACK, 4, 28, (u, v) => {
        const a = (v * 2 - 1) * 1.45;
        return [sin(a) * mix(0.105, 0.085, u), 0.135 - 0.02 * (1 - cos(a)) - 0.02 * u, -0.13 - 0.07 * cos(a) + 0.025 * u];
      });
    } else if (old) {
      // farın sırtı: krom çanak
      (r.lathe("boya", b === 6 ? CHROME : paint, [[0, -0.085], [0.045, -0.08], [0.078, -0.05], [0.093, 0], [0.097, 0.05]], [0, 0.005, -0.19], -PI / 2), r.ring("metal", CHROME, 0, 0.005, -0.24, 0.0965, 0.006));
      for (const s of [-1, 1]) (r.rod("metal", CHROME, [s * 0.09, 0.0, -0.17], [s * 0.2, 0.004, -0.17], 0.006), r.ball("mat", 0xf08a1c, s * 0.225, 0.004, -0.17, 0.028, 0.028, 0.034));
    } else if (dirt) {
      r.sheet("boya", paint, 14, 20, (u, v) => [(v * 2 - 1) * mix(0.1, 0.125, u), mix(0.13, -0.09, u), -0.15 - 0.055 * cos((v * 2 - 1) * 1.3)]);
      r.sheet("boya", paint, 16, 16, (u, v) => [(v * 2 - 1) * mix(0.1, 0.045, u), -0.2 + 0.02 * cos((v * 2 - 1) * 1.4), -0.1 - u * 0.5]);
    }
  }
  if (scoot) for (const s of [-1, 1]) r.ball("mat", 0xf08a1c, s * 0.2, 0.0, -0.05, 0.026, 0.02, 0.026);
  // --- bacaklar: dizler depoyu sıkar ---
  for (const s of [-1, 1]) {
    const knee = scoot ? [s * 0.13, 0.76, -0.08] : [s * (race ? 0.245 : 0.225), 0.875, -0.03],
      foot = scoot ? [s * 0.14, 0.38, -0.16] : [s * 0.215, 0.42, 0.22];
    (o.tube("kumas", wear.legs, 0.087, [[s * 0.12, 0.89, 0.42], [mix(s * 0.12, knee[0], 0.62), 0.91, 0.19], knee], 22, 20, (t) => 1.06 - 0.24 * t), o.ball("kumas", wear.legs, ...knee, 0.071, 0.07, 0.072), o.tube("kumas", wear.legs, 0.062, [knee, [knee[0], (knee[1] + foot[1]) / 2 + 0.02, (knee[2] + foot[2]) / 2 - 0.02], foot], 18, 14, (t) => 1.08 - 0.2 * t));
    o.ball("mat", 0x16171a, foot[0], foot[1] - 0.07, foot[2] - 0.05, 0.05, 0.05, 0.12);
  }
  // gövdenin altı: aşağı bakınca boşluk görünmesin
  if (!scoot) (o.box("mat", 0x15171a, 0, 0.62, -0.02, 0.24, 0.32, 0.6, 0.05), o.box("metal", 0x3a3d42, 0, 0.45, -0.05, 0.36, 0.24, 0.32, 0.06), o.box("mat", 0x121316, 0, 0.8, -0.28, 0.15, 0.24, 0.28, 0.04));
  (o.done(root), r.done(bar), root.add(bar));

  const arms = {};
  for (const [k, s] of [["sag", 1], ["sol", -1]]) {
    const a = limb(merge, wear.sleeve, wear.bare);
    root.add(a.root);
    arms[k] = { ...a, from: new Vector3(s * 0.215, 1.27, 0.36), out: new Vector3(s * 0.75, -1, 0.25) };
  }
  let gas = 0,
    brake = 0,
    clutch = 0,
    rest = 0,
    thumb = 0;
  const w = V(),
    lap = new Vector3(-0.17, 0.985, 0.06),
    sol = hands.sol,
    home = sol.g.position.clone(),
    homeQ = sol.g.quaternion.clone(),
    away = new Quaternion();
  return {
    root,
    eye: race ? [0, 1.5, 0.25] : scoot ? [0, 1.53, 0.27] : [0, 1.55, 0.27],
    look: race ? -0.4 : -0.42,
    span: grip[0],
    scr,
    mode: L.dash,
    step(dt, s) {
      const e = 1 - Math.exp(-dt * 13);
      ((gas += (s.gas - gas) * e), (brake += (s.brake - brake) * e), (clutch += ((s.shift ? 1 : 0) - clutch) * (1 - Math.exp(-dt * 26))), (thumb += (s.horn - thumb) * e), (rest += ((s.still > 2.5 ? 1 : 0) - rest) * (1 - Math.exp(-dt * 4))));
      bar.rotation.y = -s.turn * 0.42;
      const R = hands.sag;
      // gaz bilekten çevrilir, frende iki parmak manete uzanır
      ((R.g.rotation.x = 0.5 + gas * 0.42), (R.twist.rotation.x = gas * 0.7), (levers.sag.rotation.y = -0.2 * brake), (levers.sol.rotation.y = 0.26 * clutch));
      R.tips.forEach((t, i) => (t.rotation.x = i > 1 ? (-0.42 + 0.3 * brake) * min(1, brake * 1.6) * 0.8 - gas * 0.05 : 0));
      sol.tips.forEach((t, i) => (t.rotation.x = i > 1 ? -0.34 * clutch : 0));
      ((sol.thumb.position.y = 0.012 * thumb), (sol.thumb.rotation.x = -0.5 * thumb));
      bar.updateMatrix();
      sol.q.updateMatrix();
      // dururken sol el gidondan inip dizin üstünde dinlenir
      if (rest > 0.002) {
        const inv = w.copy(lap).sub(bar.position).applyQuaternion(away.copy(bar.quaternion).invert()).sub(sol.q.position).applyQuaternion(away.copy(sol.q.quaternion).invert()),
          k = ease(rest);
        sol.g.position.set(mix(home.x, inv.x, k), mix(home.y, inv.y, k) + 0.09 * sin(k * PI), mix(home.z, inv.z, k));
        sol.g.quaternion.copy(homeQ).slerp(away.set(-0.1, 0.42, 0.12, 0.88).normalize(), k);
      } else (sol.g.position.copy(home), sol.g.quaternion.copy(homeQ));
      for (const k of ["sag", "sol"]) {
        const h = hands[k];
        (h.g.updateMatrix(), h.q.updateMatrix(), w.set(0, -0.003, 0.152).applyMatrix4(h.g.matrix).applyMatrix4(h.q.matrix).applyMatrix4(bar.matrix));
        arms[k].reach(arms[k].from, w, arms[k].out);
      }
    },
  };
}

// ------------------------------------------------------------------ araba
/** Gövde ölçüleri: x sürücünün yanı, eye göz, belt cam altı, roof tavan, front ön camın altı, half kapıların içi, back arka cam */
const CAB = {
  car: { x: -0.36, eye: [1.185, 0.1], belt: 0.87, roof: 1.335, front: -1.02, half: 0.735, top: 0.61, back: 1.32, ztop: -0.46, zback: 0.86 },
  racer: { x: -0.27, eye: [1.06, 0.12], belt: 0.79, roof: 1.2, front: -1.0, half: 0.73, top: 0.56, back: 0.95, ztop: -0.36, zback: 0.6 },
  suv: { x: -0.37, eye: [1.44, 0.14], belt: 1.08, roof: 1.62, front: -0.98, half: 0.78, top: 0.62, back: 1.9, ztop: -0.42, zback: 1.7 },
};
function buildCar(b, paint, wear, merge) {
  const C = CAB[b === 8 ? "racer" : b === 16 ? "suv" : "car"],
    lux = b === 16,
    sport = b === 8,
    root = new Group(),
    o = collector(merge),
    stitch = sport ? RED : lux ? 0xb3202a : 0x6d6f74,
    trim = lux ? 0x24262a : sport ? 0x1b1d20 : b === 12 ? 0x23252a : 0x2a2c31,
    seat = sport ? 0x191a1d : lux ? 0x3a0f13 : 0x3a3d44,
    { x: X, belt: B, half: H, front: F } = C,
    dz = F + 0.34; // konsolun sürücüye bakan yüzü
  // kaput: ön camın önünde, boya renginde; ortada iki çizgi
  const L0 = b === 8 ? -2.15 : b === 16 ? -2.3 : -2.02,
    hy = B + (sport ? -0.03 : lux ? 0.0 : -0.005),
    hoodAt = (u, a) => [a * mix(H + 0.08, H - 0.05, u), hy + 0.03 * cos(a * 1.5) - (sport ? 0.17 : 0.11) * u ** 1.7 - 0.05 * abs(a) ** 6 + 0.014 * Math.exp(-(((abs(a) - 0.52) / 0.07) ** 2)), mix(F - 0.02, L0 + 0.12 * abs(a) ** 3, u)];
  o.sheet("boya", paint, 24, 60, (u, v) => hoodAt(u, v * 2 - 1));
  o.sheet("boya", paint, 6, 40, (u, v) => ((p) => [p[0], p[1] - 0.32 * u, p[2] - 0.05 * sin(u * PI)])(hoodAt(1, v * 2 - 1)));
  if (sport) for (const s of [-1, 1]) o.sheet("boya", 0xf1f0e8, 24, 6, (u, v) => ((p) => [p[0], p[1] + 0.003, p[2]])(hoodAt(u, s * (0.08 + 0.13 * v))));
  if (b === 12) for (let i = 0; i < 12; i++) o.sheet("boya", 0x111214, 1, 1, (u, v) => ((p) => [p[0], p[1] + 0.003, p[2]])(hoodAt(0.86 + 0.05 * u + (i % 2) * 0.05, -0.9 + (i + v) * 0.15)));
  o.box("mat", BLACK, 0, hy + 0.006, F - 0.035, H * 1.9, 0.02, 0.09, 0.006);
  for (const x of [X - 0.12, X + 0.52]) (o.rod("mat", BLACK, [x, hy + 0.03, F - 0.05], [x + 0.42, hy + 0.055, F - 0.015], 0.006), o.rod("mat", 0x1a1b1e, [x - 0.04, hy + 0.038, F - 0.03], [x + 0.46, hy + 0.062, F + 0.0], 0.0045));
  for (const s of [-1, 1]) {
    const x = s * (H + 0.17),
      y = B + 0.09;
    (o.tube("mat", BLACK, 0.013, [[s * (H + 0.02), B + 0.01, F + 0.3], [s * (H + 0.08), y - 0.05, F + 0.29], [x, y - 0.03, F + 0.28]], 10, 10), o.box("boya", paint, x, y, F + 0.27, 0.19, 0.12, 0.07, 0.03, 0, -s * 0.24), o.box("mat", BLACK, x - s * 0.0085, y, F + 0.3035, 0.176, 0.106, 0.008, 0.004, 0, -s * 0.24), o.box("metal", 0x86a4b8, x - s * 0.01, y, F + 0.3085, 0.162, 0.092, 0.003, 0.001, 0, -s * 0.24));
    // yan gövde: aşağı bakınca dışarısı değil kapı görünür
    o.sheet("boya", paint, 2, 4, (u, v) => [s * (H + 0.075), mix(B + 0.012, B - 0.5, u), mix(F, C.back, v)]);
  }
  // camlar
  const pane = (a, b, c, d) => o.sheet("cam", 0xffffff, 1, 1, (u, v) => [0, 1, 2].map((i) => mix(mix(a[i], b[i], v), mix(c[i], d[i], v), u)));
  pane([-H, B, F], [H, B, F], [-C.top, C.roof, C.ztop], [C.top, C.roof, C.ztop]);
  // konsolun üstü: ön camın dibinden sürücüye kıvrılır
  o.sheet("mat", trim, 26, 40, (u, v) => {
    const x = (v * 2 - 1) * H,
      hood = 0.035 * Math.exp(-(((x - X) / 0.17) ** 2)),
      p = curve([[0, 0.0], [0.55, 0.012], [0.72, -0.006], [1, -0.25]])(u),
      z = curve([[0, F - 0.05], [0.55, dz - 0.05], [0.74, dz + 0.01], [1, dz - 0.03]])(u);
    return [x, B - 0.018 + p + hood * (u < 0.72 ? ease(u / 0.5) : 1 - ease((u - 0.72) / 0.18)), z];
  });
  // süs şeridi ve dikiş
  o.box(lux || sport ? "metal" : "boya", lux ? 0x8a6a4a : sport ? 0x4a4f55 : 0x8b9097, 0.17, B - 0.105, dz + 0.012, H * 1.2, 0.028, 0.008, 0.003);
  o.rod("mat", stitch, [-H * 0.98, B - 0.048, dz + 0.0125], [H * 0.98, B - 0.048, dz + 0.0125], 0.0014, 0.0014, 6);
  // havalandırma ızgaraları
  for (const x of [X - 0.265, 0.07 + X * 0.35, -X * 0.1 + 0.075, H - 0.11]) {
    (o.box("mat", BLACK, x, B - 0.085, dz + 0.0155, 0.1, 0.05, 0.012, 0.008), o.box("metal", 0x9aa0a6, x, B - 0.0585, dz + 0.021, 0.102, 0.003, 0.006, 0.001));
    for (let i = 0; i < 4; i++) o.box("mat", 0x33363b, x, B - 0.1 + i * 0.0105, dz + 0.022, 0.09, 0.0022, 0.008, 0.0008, 0.4);
  }
  // torpido kapağı
  (o.box("mat", new Color(trim).multiplyScalar(0.85).getHex(), -X * 0.98, B - 0.2, dz + 0.004, 0.36, 0.1, 0.02, 0.01), o.box("metal", 0x8b9097, -X * 0.98, B - 0.165, dz + 0.0165, 0.05, 0.01, 0.006, 0.002));
  // orta konsol: klima düğmeleri, vites, el freni
  (o.box("mat", trim, 0, B - 0.31, dz + 0.02, 0.23, 0.26, 0.09, 0.02, 0.18), o.box("mat", new Color(trim).multiplyScalar(0.8).getHex(), 0, B - 0.4, dz + 0.36, 0.2, 0.15, 0.7, 0.025));
  for (const x of [-0.062, 0, 0.062]) (o.rod("mat", BLACK, [x, B - 0.235, dz + 0.06], [x, B - 0.232, dz + 0.079], 0.02, 0.018), o.ring("metal", 0xb9bec4, x, B - 0.2325, dz + 0.078, 0.0185, 0.0015), o.box("mat", 0xf1f1ea, x, B - 0.219, dz + 0.0805, 0.002, 0.008, 0.002, 0.0005));
  const stick = new Vector3(0.0, B - 0.215, dz + 0.27);
  (o.lathe("mat", 0x131416, [[0.05, 0], [0.036, 0.022], [0.014, 0.05]], [stick.x, stick.y - 0.115, stick.z]), o.rod("metal", CHROME, [stick.x, stick.y - 0.09, stick.z], [stick.x, stick.y - 0.02, stick.z], 0.006), o.ball(sport ? "metal" : "mat", sport ? ALLOY : BLACK, stick.x, stick.y, stick.z, 0.024, 0.027, 0.024));
  (o.box("mat", 0x1b1c1f, 0.045, B - 0.3, dz + 0.55, 0.026, 0.026, 0.22, 0.01, 0.22), o.box("kumas", seat, 0, B - 0.3, dz + 0.82, 0.18, 0.06, 0.26, 0.025));
  // kapılar: iç kaplama, kolçak, kol, cam düğmeleri, hoparlör
  for (const s of [-1, 1]) {
    const q = s * H;
    (o.sheet("mat", trim, 12, 14, (u, v) => [q + s * 0.03 * sin(PI * v) ** 0.5, mix(B + 0.012, B - 0.55, v), mix(F + 0.1, C.back - 0.1, u)]), o.box("mat", 0x101113, q - s * 0.005, B + 0.008, (F + C.back) / 2, 0.07, 0.022, C.back - F - 0.15, 0.009));
    for (const z of [0.1, 0.98]) if (z < C.zback + 0.2) (o.box("kumas", seat, q - s * 0.035, B - 0.16, z, 0.075, 0.05, 0.42, 0.02), o.box("metal", 0xb9bec4, q - s * 0.012, B - 0.085, z - 0.2, 0.016, 0.02, 0.09, 0.005), o.box("mat", BLACK, q - s * 0.04, B - 0.132, z - 0.12, 0.04, 0.007, 0.1, 0.002), o.ring("mat", 0x1a1c1f, q - s * 0.004, B - 0.33, z - 0.22, 0.075, 0.008, 0, PI / 2));
    if (lux || sport) o.rod("mat", stitch, [q - s * 0.012, B - 0.045, F + 0.3], [q - s * 0.012, B - 0.045, C.back - 0.3], 0.0014, 0.0014, 6);
    // direklerin iç kaplaması ve tavan kenarı
    (o.tube("mat", lux || sport ? 0x141518 : 0xb9b4a8, 0.03, [[s * (H - 0.02), B, F + 0.02], [s * mix(H, C.top, 0.5), (B + C.roof) / 2 + 0.01, mix(F, C.ztop, 0.55)], [s * C.top, C.roof - 0.005, C.ztop + 0.01]], 12, 16), o.tube("mat", lux || sport ? 0x141518 : 0xb9b4a8, 0.026, [[s * C.top, C.roof - 0.005, C.ztop], [s * C.top, C.roof, C.zback]], 10, 8), o.box("mat", lux || sport ? 0x141518 : 0xb9b4a8, s * mix(H, C.top, 0.5), (B + C.roof) / 2, 0.34, 0.035, C.roof - B + 0.03, 0.07, 0.012, 0, 0, s * 0.22));
    // emniyet kemeri
    o.box("kumas", sport ? RED : 0x17181a, s * mix(H, C.top, 0.5) - s * 0.03, (B + C.roof) / 2 - 0.1, 0.33, 0.004, C.roof - B - 0.05, 0.036, 0.001, 0, 0, s * 0.18);
    // tutamak
    o.tube("mat", 0x2a2c31, 0.008, [[s * (C.top - 0.035), C.roof - 0.03, -0.02], [s * (C.top - 0.055), C.roof - 0.055, 0.04], [s * (C.top - 0.055), C.roof - 0.055, 0.12], [s * (C.top - 0.035), C.roof - 0.03, 0.18]], 8, 14);
    // güneşlik
    o.box("kumas", lux || sport ? 0x1b1c20 : 0xcfc9bb, s * 0.33, C.roof - 0.026, C.ztop + 0.075, 0.34, 0.014, 0.13, 0.006, 0.12);
  }
  // tavan ve arka cam çerçevesi
  (o.sheet("kumas", lux || sport ? 0x1b1c20 : 0xcfc9bb, 10, 16, (u, v) => [(v * 2 - 1) * C.top, C.roof - 0.012 + 0.018 * cos((v * 2 - 1) * 1.5), mix(C.ztop, C.zback, u)]), o.box("mat", trim, 0, B - 0.01, C.back - 0.1, H * 1.9, 0.02, 0.4, 0.008), o.box("mat", 0x101113, 0, B - 0.52, 0.1, H * 2, 0.03, C.back - F, 0.01));
  // tavan lambası ve iç ayna
  (o.box("mat", 0xe9e6dc, 0, C.roof - 0.02, C.ztop + 0.16, 0.12, 0.014, 0.06, 0.005), o.rod("mat", BLACK, [0, C.roof - 0.01, C.ztop + 0.02], [0, C.roof - 0.06, C.ztop + 0.045], 0.006), o.box("mat", BLACK, 0, C.roof - 0.085, C.ztop + 0.055, 0.225, 0.062, 0.022, 0.012, -0.05, -0.12), o.box("metal", 0x86a4b8, -0.0015, C.roof - 0.085, C.ztop + 0.0672, 0.208, 0.049, 0.003, 0.001, -0.05, -0.12));
  // koltuklar: yan destekli, dikişli
  const chair = (x, z, w = 0.46) => {
    (o.sheet("kumas", seat, 18, 22, (u, v) => {
      const a = v * 2 - 1,
        s = 0.05 * abs(a) ** 2.4;
      return [x + a * (w / 2) * (1 - 0.18 * u), mix(B - 0.36, C.roof - 0.31, u), z + 0.14 * u - s * (1 - 0.4 * u)];
    }), o.box("kumas", seat, x, (B + C.roof) / 2 - 0.17, z + 0.12, w * 0.94, 0.52, 0.09, 0.04, 0.24), o.box("kumas", seat, x, B - 0.35, z - 0.24, w, 0.13, 0.5, 0.05, 0.08), o.box("kumas", seat, x, C.roof - 0.2, z + 0.17, w * 0.56, 0.14, 0.085, 0.035, 0.15));
    for (const s of [-1, 1]) (o.rod("metal", ALLOY, [x + s * 0.06, C.roof - 0.33, z + 0.15], [x + s * 0.06, C.roof - 0.25, z + 0.17], 0.006), o.rod("mat", stitch, [x + s * w * 0.28, B - 0.27, z - 0.005], [x + s * w * 0.24, C.roof - 0.33, z + 0.12], 0.0016, 0.0016, 6));
  };
  (chair(X, 0.38), chair(-X, 0.38));
  if (!sport) (o.box("kumas", seat, 0, B - 0.33, 1.02, H * 1.7, 0.14, 0.46, 0.05, 0.08), o.box("kumas", seat, 0, B - 0.06, 1.3, H * 1.7, 0.5, 0.12, 0.05, 0.24));
  if (sport) for (const s of [-1, 1]) (o.rod("metal", 0xc8202a, [s * 0.5, B - 0.5, 0.75], [s * 0.47, C.roof - 0.04, 0.62], 0.02), o.rod("metal", 0xc8202a, [s * 0.47, B - 0.45, 0.72], [-s * 0.45, C.roof - 0.12, 0.66], 0.017));
  // gösterge tablosu
  const scr = screen(384, 192, 0.25, 0.125),
    mid = screen(256, 160, lux ? 0.27 : 0.2, lux ? 0.135 : 0.125);
  o.sheet("mat", BLACK, 10, 30, (u, v) => {
    const a = (v * 2 - 1) * 1.5;
    return [X + sin(a) * 0.152, B + 0.052 * cos(a) - 0.012 + 0.004 * u, mix(dz - 0.03, dz + 0.055, u)];
  });
  (o.box("mat", BLACK, X, B - 0.045, dz + 0.006, 0.29, 0.13, 0.02, 0.012, -0.22), scr.m.position.set(X, B - 0.042, dz + 0.0185), (scr.m.rotation.x = -0.22));
  (o.box("mat", BLACK, 0.03, B - (lux ? -0.02 : 0.02), dz + 0.022, lux ? 0.3 : 0.222, lux ? 0.158 : 0.146, 0.018, 0.008, -0.12, -0.1), mid.m.position.set(0.0285, B - (lux ? -0.02 : 0.02) + 0.0012, dz + 0.0325), mid.m.rotation.set(-0.12, -0.1, 0, "YXZ"));
  if (b === 12) (o.box("mat", BLACK, 0.03, B - 0.135, dz + 0.03, 0.13, 0.04, 0.03, 0.006), o.box("mat", RED, 0.03, B - 0.135, dz + 0.0465, 0.085, 0.02, 0.002, 0.0008)); // taksimetre
  // direksiyon
  const wheel = new Group(),
    rim = new Group(),
    grip = new Group(), // eller: çember çok dönünce üstünde kayarlar
    w = collector(merge),
    R = 0.172;
  wheel.position.set(X, B - 0.075, dz + 0.215);
  wheel.rotation.x = -0.36;
  w.add("mat", 0x17181b, new TorusGeometry(R, 0.0155, 16, 72));
  for (const a of [0.25, PI - 0.25]) w.add("mat", 0x24262a, new TorusGeometry(R, 0.0172, 14, 20, 0.62).rotateZ(a - 0.31));
  if (sport || lux) w.add("mat", RED, new TorusGeometry(R, 0.0162, 14, 8, 0.12).rotateZ(PI / 2 - 0.06));
  for (const [a, k] of [[0, 1], [PI, 1], [-PI / 2, 0.8]]) (w.tube("mat", 0x1b1d20, 0.017 * k, [[cos(a) * 0.05, sin(a) * 0.05, -0.024], [cos(a) * 0.11, sin(a) * 0.11, -0.016], [cos(a) * (R - 0.006), sin(a) * (R - 0.006), 0]], 12, 12), w.box("metal", 0x9aa0a6, cos(a) * 0.115, sin(a) * 0.115, 0.0005, abs(cos(a)) > 0.5 ? 0.06 : 0.014, abs(cos(a)) > 0.5 ? 0.014 : 0.05, 0.006, 0.003));
  (w.lathe("mat", 0x1b1d20, [[0, 0.012], [0.03, 0.0105], [0.052, 0.004], [0.06, -0.012], [0.05, -0.05]], [0, 0, 0], PI / 2), w.ring("metal", ALLOY, 0, 0, 0.0135, 0.0165, 0.0022), w.ball("mat", sport ? RED : 0x2f3237, 0, 0, 0.0115, 0.0145, 0.0145, 0.004));
  for (const s of [-1, 1]) for (const y of [-0.004, 0.008]) w.box("mat", 0xd9dde0, s * 0.092, y, 0.0045, 0.008, 0.003, 0.002, 0.0008);
  (w.done(rim), wheel.add(rim), rim.add(grip));
  (o.rod("mat", BLACK, [X, B - 0.09, dz + 0.02], [X, B - 0.078, dz + 0.19], 0.03, 0.038), o.rod("mat", 0x24262a, [X - 0.04, B - 0.055, dz + 0.15], [X - 0.19, B - 0.03, dz + 0.16], 0.0055), o.rod("mat", 0x24262a, [X + 0.04, B - 0.055, dz + 0.15], [X + 0.19, B - 0.04, dz + 0.16], 0.0055));
  const hands = {},
    arms = {};
  for (const [k, s] of [["sag", 1], ["sol", -1]]) {
    // çember düşey tutulur: el yana yatar
    const h = glove(merge, s, wear.band, 0.0155),
      hold = new Group(),
      turn = new Group();
    turn.rotation.set(0.1, 0, s * (PI / 2 - 0.12));
    (turn.add(h.g), hold.add(turn));
    h.g.rotation.x = 0.35;
    hold.position.set(s * R * 0.985, 0.03, 0);
    grip.add(hold);
    const a = limb(merge, wear.sleeve, wear.bare, 0.27, 0.27);
    root.add(a.root);
    hands[k] = { ...h, hold, turn };
    arms[k] = { ...a, from: new Vector3(X + s * 0.19, B + 0.09, 0.3), out: new Vector3(s * 0.8, -1, 0.1) };
  }
  // bacaklar
  for (const s of [-1, 1]) o.tube("kumas", wear.legs, 0.08, [[X + s * 0.09, B - 0.24, 0.24], [X + s * 0.12, B - 0.2, -0.04], [X + s * 0.11, B - 0.29, dz + 0.1]], 18, 16, (t) => 1.08 - 0.22 * t);
  (o.done(root), root.add(wheel, scr.m, mid.m));
  let turn = 0,
    reach = 0,
    thumb = 0;
  const p = V(),
    q = V(),
    m4 = root.matrix.clone();
  return {
    root,
    eye: [X, ...C.eye],
    look: -0.17,
    scr,
    mid,
    mode: "cift",
    step(dt, s) {
      turn += (s.turn - turn) * (1 - Math.exp(-dt * 10));
      // az dönüşte eller çemberle birlikte gider, çok dönünce çember elin içinden kayar; kollar görüşü kapatmaz
      rim.rotation.z = -turn * 1.75;
      const held = max(-0.7, min(0.7, rim.rotation.z));
      grip.rotation.z = held - rim.rotation.z;
      reach += ((s.shift && !lux ? 1 : 0) - reach) * (1 - Math.exp(-dt * 12));
      thumb += (s.horn - thumb) * (1 - Math.exp(-dt * 14));
      const g = hands.sag;
      (wheel.updateMatrix(), rim.updateMatrix(), grip.updateMatrix());
      m4.multiplyMatrices(wheel.matrix, rim.matrix).multiply(grip.matrix);
      // vites değişirken sağ el kola iner
      p.copy(stick).add(q.set(0, 0.03, 0.02)).applyMatrix4(m4.clone().invert());
      const k = ease(reach);
      g.hold.position.set(mix(R * 0.985, p.x, k), mix(0.03, p.y, k), mix(0, p.z, k) + 0.05 * sin(k * PI));
      g.turn.rotation.set(0.1 - 0.3 * k, 0, mix(PI / 2 - 0.12, 0.1 - held, k));
      hands.sol.thumb.rotation.x = -0.5 * thumb;
      for (const n of ["sag", "sol"]) {
        const h = hands[n];
        (h.hold.updateMatrix(), h.turn.updateMatrix(), h.g.updateMatrix());
        p.set(0, -0.003, 0.15).applyMatrix4(h.g.matrix).applyMatrix4(h.turn.matrix).applyMatrix4(h.hold.matrix).applyMatrix4(m4);
        arms[n].reach(arms[n].from, p, arms[n].out);
      }
    },
  };
}

/** Kokpiti kurar. car: araba mı; wear: { sleeve, bare, legs, band } */
export function makeCockpit(renderer, merge, { b, car, paint, wear }) {
  setup(renderer);
  const c = (car ? buildCar : buildBike)(b, new Color(paint).getHex(), wear, merge),
    root = c.root;
  let was = "",
    wait = 0;
  return {
    root,
    eye: c.eye,
    look: c.look,
    span: c.span || 0,
    /** s: { kph, gear, rpm, red, top, fuel, clock, gas, brake, shift, turn, horn, still, night } */
    update(dt, s) {
      c.step(dt, s);
      if ((wait -= dt) <= 0) {
        wait = 0.06;
        s.rev = min(1, s.rpm / s.red);
        const now = [s.kph, s.gear, round(s.rev * 40), s.clock, round(s.fuel * 20)].join();
        if (now !== was) {
          was = now;
          DRAW[c.mode](c.scr.g, c.scr.c.width, c.scr.c.height, s);
          c.scr.t.needsUpdate = true;
          if (c.mid) (DRAW.orta(c.mid.g, c.mid.c.width, c.mid.c.height, s), (c.mid.t.needsUpdate = true));
        }
      }
      // gece ve tünelde yansıma söner
      for (const k in kit.base) kit[k].envMapIntensity = kit.base[k] * (1 - 0.86 * s.night);
    },
    dispose() {
      root.removeFromParent();
      root.traverse((m) => {
        if (!m.isMesh) return;
        m.geometry.dispose();
        if (m.material.map) (m.material.map.dispose(), m.material.dispose());
      });
    },
  };
}
export const skinOf = (kubra) => (kubra ? 0xe0ab84 : SKIN);
