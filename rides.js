// Araçların modeli: motorlar, arabalar, tekerlek, egzoz ateşi.
import { MeshPhongMaterial, BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape, TorusGeometry, Vector2, BoxGeometry, Mesh, MeshLambertMaterial, PlaneGeometry, AdditiveBlending, ConeGeometry, MeshBasicMaterial, DoubleSide, CatmullRomCurve3, Color, TubeGeometry, Vector3, EqualStencilFunc, IncrementStencilOp, ShaderMaterial, DataTexture, RedFormat, FloatType } from "./three.module.min.js";
import { block, tint } from "./city.js";
import { seated } from "./folk.js";
import { PI, part, box, rbox, rod, GREY, STEEL, DARK, canvasTex, addModel, makeChain, pitchHeight, mergeGeometries, glowMat, group, ball, bake } from "./kit.js";
import { drawBadge, AXLE, TYRE, polish, TRACK, brakeShape, suvBody, suvCaliper, suvShade, suvWheel, tintMat } from "./suv.js";
import { AXLE as CAR_AXLE, TRACK as CAR_TRACK, TYRE as CAR_TYRE, brakeOf, carBody, carWheel, deck, doorAt, farBody, livery, shadeOf, wheelShade } from "./cars.js";
import { hasRaceBody, raceBars, raceBody, raceFork, raceWheel } from "./racebike.js";
import { isCar } from "./cast.js";
import { look, headlamps } from "./look.js";
import { neonOf, pipeOf, rimOf } from "./tune.js";
import { MONO, classicBody, classicHub, isClassic } from "./klasik.js";
import { HILLS, GROUND_GLSL } from "./map.js";
import { makePerson } from "./people.js";

var paintMat = new MeshPhongMaterial({ vertexColors: !0, shininess: 38, specular: 6906206 });
/** Yandan görünüşü verilen gövdeyi enine kalınlaştırır. */
function extrudeSide(n, points, depth, color, bevel) {
  let x = new Shape(points.map(([d, M]) => new Vector2(-d, M))),
    m = new ExtrudeGeometry(x, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
  (m.translate(0, 0, -depth / 2), m.rotateY(PI / 2), part(n, m, color, 0, 0, 0));
}
/** Yarış numarası: kapılarda */
function racerMarks(o) {
  for (let q of [-1, 1]) decal(o, "07", "#15161a", 0.5, 0.32, q * (doorAt(!0, -0.07, 0.66) + 0.008), 0.59, -0.07, (q * PI) / 2);
}
var GLASS = 3425873,
  RUBBER = 0x14120e; // kahveye çalan siyah mat çizilir (suv.js, polish)
/** Dolmuş */
function makeVanBody(n, t, open) {
  let arch = (u) =>
    Array.from({ length: 11 }, (f, p) => [u - 0.4 * Math.cos((p * PI) / 10), 0.35 + 0.41 * Math.sin((p * PI) / 10)]);
  let hull = [[-2.62, 0.45], [-2.55, 0.33], ...arch(-1.6), ...arch(1.55), [2.62, 0.35], [2.69, 0.48]];
  if (open) {
    // camları açık gövde: alt yarı, tavan, direkler ve içi
    extrudeSide(n, [...hull, [2.675, 1.31], [-2.14, 1.31], [-2.24, 1.15], [-2.6, 1.0]], 1.8, t, 0.045);
    extrudeSide(n, [[2.665, 1.93], [2.5, 2.2], [-1.36, 2.22], [-1.66, 2.1], [-1.775, 1.93]], 1.8, t, 0.045);
    for (let u of [-0.905, 0.905]) {
      for (let z of [-1.5, -0.64, 0.27, 1.22, 2.22, 2.6]) box(n, t, u, 1.62, z, 0.07, 0.7, 0.09);
      rod(n, t, [u * 0.985, 1.3, -2.12], [u * 0.96, 1.96, -1.75], 0.045);
    }
    open.room.push(block(1.78, 0.03, 4.7, 0, 1.36, 0.25, 0x17181c), block(1.7, 0.12, 0.3, 0, 1.4, -1.92, 0x24262b));
    for (let z of [-0.92, 0.2, 1.12, 2.06]) for (let u of [-0.5, 0.5]) open.room.push(block(0.62, 0.32, 0.1, u, 1.5, z, 0x4a5a78));
    for (let [q, x, z] of open.people) open.folk.push(...seated(q).map((g) => g.translate(x, 1.08, z)));
  } else extrudeSide(n, [...hull, [2.66, 1.96], [2.5, 2.2], [-1.36, 2.22], [-1.66, 2.1], [-2.24, 1.15], [-2.6, 1.0]], 1.8, t, 0.045);
  let quad = (v, c) => {
    let g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(v.flat(), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g = g.toNonIndexed();
    (g.computeVertexNormals(), open ? open.glass.push(g) : part(n, g, c, 0, 0, 0));
  };
  quad([[0.8, 1.2, -2.274], [-0.8, 1.2, -2.274], [-0.74, 2.06, -1.747], [0.74, 2.06, -1.747]], GLASS);
  open ? open.glass.push(new BoxGeometry(1.42, 0.6, 0.014).toNonIndexed().translate(0, 1.6, 2.69)) : box(n, GLASS, 0, 1.6, 2.722, 1.42, 0.6, 0.014);
  for (let u of [-1, 1]) {
    for (let [z, w] of [
      [-1.06, 0.72],
      [-0.2, 0.86],
      [0.74, 0.9],
      [1.72, 0.92],
    ])
      open ? open.glass.push(new BoxGeometry(0.012, 0.62, w).toNonIndexed().translate(u * 0.925, 1.62, z)) : box(n, GLASS, u * 0.948, 1.62, z, 0.012, 0.58, w);
    box(n, 0x244f8f, u * 0.949, 1.06, 0.06, 0.01, 0.17, 5.1);
    box(n, 0xd9dde2, u * 0.95, 1.17, 0.06, 0.008, 0.03, 5.1);
    for (let z of [-1.48, -0.64, 0.27, 1.22]) box(n, DARK, u * 0.95, 1.3, z, 0.008, 1.72, 0.014);
    box(n, DARK, u * 0.95, 0.42, -0.02, 0.02, 0.09, 2.3);
    box(n, DARK, u * 0.955, 1.16, -0.86, 0.02, 0.035, 0.17);
    (rod(n, DARK, [u * 0.92, 1.42, -1.72], [u * 1.09, 1.5, -1.8], 0.018),
      rbox(n, DARK, u * 1.12, 1.52, -1.82, 0.12, 0.27, 0.07));
    (box(n, 0xfbf6e2, u * 0.7, 0.83, -2.655, 0.36, 0.2, 0.05),
      box(n, 0xf39a2c, u * 0.91, 0.83, -2.63, 0.08, 0.2, 0.07),
      box(n, 0xad1f1a, u * 0.86, 1.0, 2.72, 0.14, 0.42, 0.03),
      box(n, 0xf39a2c, u * 0.86, 1.29, 2.72, 0.14, 0.13, 0.03),
      box(n, DARK, 0, 0.47, u * 2.68, 1.86, 0.2, 0.14),
      box(n, 0xf6f4ea, 0, 0.62, u * 2.745, 0.5, 0.12, 0.02),
      box(n, DARK, 0, 0.62, u * 2.756, 0.34, 0.06, 0.006));
    for (let g of [-1.6, 1.55])
      for (let x = 0; x < 10; x++) {
        let m = (d) => [u * 0.945, 0.35 + 0.405 * Math.sin(d), g - 0.405 * Math.cos(d)];
        rod(n, DARK, m((PI * x) / 10), m((PI * (x + 1)) / 10), 0.018);
      }
  }
  box(n, DARK, 0, 0.84, -2.65, 0.92, 0.2, 0.05);
  for (let u = 0; u < 4; u++) box(n, GREY, 0, 0.77 + u * 0.045, -2.68, 0.88, 0.014, 0.012);
  (rbox(n, 0xf3f0e4, 0, 2.33, -1.35, 0.92, 0.2, 0.14), rod(n, DARK, [-0.6, 1.24, -2.25], [0.05, 1.3, -2.2], 0.012));
  for (let z of [-0.4, 0.8, 1.9]) rbox(n, 0xe3e4df, 0, 2.27, z, 1.1, 0.05, 0.6);
}
var labelTex = new Map();
/** Araca yapışan resim: key resmin adı, W ve H çizim boyu, w ve h araçtaki boyu */
function sticker(n, key, W, H, draw, w, h, x, y, z, ry, rx, emissive = 0x222222) {
  labelTex.has(key) || labelTex.set(key, canvasTex(W, H, draw));
  let m = new Mesh(new PlaneGeometry(w, h), new MeshLambertMaterial({ map: labelTex.get(key), transparent: !0, depthWrite: !1, emissive }));
  ((m.rotation.order = "YXZ"), m.rotation.set(rx, ry, 0), m.position.set(x, y, z), n.add(m));
}
/** Kendi çizdiğimiz amblem (suv.js) */
var badge = (n, kind, w, h, x, y, z, ry, rx) => sticker(n, "amblem " + kind, 128, 128, (c) => drawBadge(c, kind, 128), w, h, x, y, z, ry, rx, 0x333333);
/** Araç üstündeki yazı */
function decal(n, text, color, w, h, x, y, z, ry, rx = 0, bg = "") {
  let H = Math.round((256 * h) / w);
  sticker(n, text + color + bg, 256, H, (c) => {
    (bg && ((c.fillStyle = bg), c.fillRect(0, 0, 256, H)),
      (c.fillStyle = color),
      (c.font = "900 " + Math.round(H * 0.82) + "px sans-serif"),
      (c.textAlign = "center"),
      (c.textBaseline = "middle"),
      c.fillText(text, 128, H * 0.55, 244));
  }, w, h, x, y, z, ry, rx);
}
// Motorların plakası: ili üstte, gerisi altta
var PLATES = { 0: "ADA 050", 1: "CG 125", 3: "SRC 110", 4: "DGC 250", 5: "SMK 400", 6: "KRT 700", 7: "RZG 600", 9: "YLD 024", 10: "KRY 010", 11: "KZL 07", 13: "AKR 900", 14: "BRA 077", 15: "FRT 01" };
function plateText(o, t) {
  let [y, z, tilt] = o.userData.plate;
  sticker(o, "plaka" + t, 192, 128, (c) => {
    ((c.fillStyle = "#17181c"), (c.textAlign = "center"), (c.textBaseline = "middle"));
    for (let [text, size, Y] of [["34", 58, 37], [PLATES[t], 46, 92]]) ((c.font = `900 ${size}px sans-serif`), c.fillText(text, 106, Y, 146));
  }, 0.2, 0.133, 0, y, z, 0, tilt);
}
/** Ambulansın kırmızı şeridi, haçı ve yazıları (minibüs gövdesinin üstüne). */
function ambulanceMarks(o) {
  for (let q of [-1, 1]) {
    decal(o, "AMBULANS", "#c81e28", 1.9, 0.34, q * 0.968, 0.86, 0.3, (q * PI) / 2);
    decal(o, "+", "#ffffff", 0.42, 0.42, q * 0.972, 0.86, -0.98, (q * PI) / 2, 0, "#c81e28");
  }
  decal(o, "ACİL", "#ffffff", 0.86, 0.19, 0, 2.33, -1.423, PI, 0, "#c81e28");
  decal(o, "AMBULANS", "#c81e28", 1.1, 0.22, 0, 1.05, 2.76, 0);
}
function addLivery(o, job) {
  if (job === "ambulans") {
    for (let u of [-1, 1]) box(o, 0xc81e28, u * 0.9555, 1.06, 0.06, 0.012, 0.19, 5.12);
    (rbox(o, 0x2356e8, -0.42, 2.36, -0.9, 0.5, 0.15, 0.24), rbox(o, 0x2356e8, 0.42, 2.36, -0.9, 0.5, 0.15, 0.24), rbox(o, 0xe8edf2, 0, 2.33, -0.9, 1.5, 0.07, 0.3));
    return;
  }
  if (job === "taksi") {
    rbox(o, 0xffd23c, 0, 1.49, 0.1, 0.52, 0.16, 0.2);
    livery({ o, part }, job);
  } else {
    let blue = 0x16336f;
    (rbox(o, 0x14171d, 0, 1.44, 0.1, 1.06, 0.05, 0.26),
      rbox(o, 0x2356e8, -0.33, 1.51, 0.1, 0.42, 0.11, 0.22),
      rbox(o, 0xe02424, 0.33, 1.51, 0.1, 0.42, 0.11, 0.22),
      rbox(o, 0xd8dde4, 0, 1.51, 0.1, 0.2, 0.09, 0.2));
    livery({ o, part }, job);
    for (let u of [-1, 1]) rod(o, 0x20242c, [u * 0.55, 1.37, 0.55], [u * 0.55, 1.95, 0.8], 0.008);
    let [y, tilt] = deck(-1.5);
    box(o, blue, 0, y + 0.002, -1.5, 0.9, 0.012, 0.42).rotation.x = -tilt;
    (rod(o, 0x14171d, [-0.7, 0.42, -2.2], [0.7, 0.42, -2.2], 0.03), rod(o, 0x14171d, [-0.62, 0.72, -2.2], [0.62, 0.72, -2.2], 0.026));
    for (let u of [-0.6, 0.6]) rod(o, 0x14171d, [u, 0.4, -2.2], [u, 0.74, -2.2], 0.026);
  }
}
// Teker: [arka yarım dingil, yarıçap]; araç numarasına göre
var WHEEL = [
    [0.592, 0.247],
    [0.683, 0.325],
    [1.24, 0.32],
    [0.64, 0.292],
    [0.683, 0.325],
    [0.683, 0.325],
    [0.74, 0.325],
    [0.683, 0.325],
    [1.24, 0.32],
    [0.683, 0.325],
    [0.7, 0.33],
    [0.683, 0.325],
    [1.24, 0.32],
    [0.7, 0.328],
    [0.7, 0.33],
    [0.71, 0.332],
    [AXLE, TYRE],
  ],
  // Ada ile CG dışındaki motorlar: ön dingil, lastiğin yarı kalınlığı, çatal ve jant rengi, döküm jantın kol sayısı
  BIKES = {
    3: { front: 0.61, thick: 0.031, fork: 0xb9bec5, rim: 0xd3d6d9 },
    4: { front: 0.74, thick: 0.042, fork: 0xd29a2c, rim: 0x23252b },
    5: { front: 0.7, thick: 0.066, fork: 0x2a2c33, rim: 0x24262d, arms: 10 },
    6: { front: 0.94, thick: 0.062, fork: 0xd5dae0, rim: 0xd5dae0, arms: 14 },
    7: { front: 0.69, thick: 0.056, fork: 0xd8a531, rim: 0xe8c04a },
    9: { front: 0.69, thick: 0.056, fork: 0xd8a531, rim: 0xf2f4f6 },
    10: { front: 0.7, thick: 0.056, fork: 0x1a1c21, rim: 0x202228 },
    11: { front: 0.7, thick: 0.066, fork: 0x2a2c33, rim: 0x24262d, arms: 10 },
    13: { front: 0.7, thick: 0.056, fork: 0xd8a531, rim: 0xd8242a },
    14: { front: 0.7, thick: 0.056, fork: 0xd8a531, rim: 0x17181c },
    15: { front: 0.71, thick: 0.06, fork: 0x1a1c21, rim: 0xc9a13a },
  };
/** Yandan görünüşü verilen dolgun parça: list [z, y] noktaları, w en geniş yerindeki yarı eni, thin önde ve arkada ne kadar daraldığı. */
function puff(list, w, thin = [1, 1], power = 3, [cut, R] = [4, 7]) {
  let n = list.length,
    edge = [],
    at = (i) => list[(i + n) % n];
  for (let i = 0; i < n; i++)
    for (let k = 0; k < cut; k++) {
      let t = k / cut,
        [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
        f = (q) => b[q] + 0.4 * (c[q] - a[q]) * t + (3 * (c[q] - b[q]) - 0.8 * (c[q] - a[q]) - 0.4 * (d[q] - b[q])) * t * t + (2 * (b[q] - c[q]) + 0.4 * (c[q] - a[q]) + 0.4 * (d[q] - b[q])) * t * t * t;
      edge.push(k ? [f(0), f(1)] : b);
    }
  let zs = list.map((p) => p[0]),
    z0 = Math.min(...zs),
    z1 = Math.max(...zs),
    cz = list.reduce((s, p) => s + p[0], 0) / n,
    cy = list.reduce((s, p) => s + p[1], 0) / n,
    m = edge.length,
    pos = [],
    idx = [];
  for (let side of [1, -1])
    for (let r = 0; r <= R; r++) {
      let s = Math.sin((r / R) * PI * 0.5) ** 0.8,
        x = r === R ? 0 : w * (1 - s ** power) ** (1 / power);
      for (let i = 0; i <= m; i++) {
        let z = cz + (edge[i % m][0] - cz) * s,
          y = cy + (edge[i % m][1] - cy) * s,
          q = (z - z0) / (z1 - z0);
        pos.push(side * x * (q < 0.5 ? thin[0] + (1 - thin[0]) * Math.sin(q * PI) : thin[1] + (1 - thin[1]) * Math.sin(q * PI)), y, z);
        if (r && i) {
          let k = pos.length / 3 - 1,
            j = k - m - 1;
          side > 0 ? idx.push(j - 1, k - 1, k, j - 1, k, j) : idx.push(j - 1, k, k - 1, j - 1, j, k);
        }
      }
    }
  let g = new BufferGeometry();
  (g.setIndex(idx), g.setAttribute("position", new Float32BufferAttribute(pos, 3)), g.setAttribute("uv", new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)), g.computeVertexNormals());
  return g;
}
var glowMap;
/** Ortası parlak, kenarı sönen yumuşak leke */
function glowTex() {
  return (glowMap ??= canvasTex(64, 64, (c) => {
    let g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
    (g.addColorStop(0, "#fff"), g.addColorStop(0.45, "#8a8a8a"), g.addColorStop(1, "#000"), (c.fillStyle = g), c.fillRect(0, 0, 64, 64));
  }));
}
/** Nitro alevi: egzozdan arkaya uzanan mavi koni */
function nitroFlame(to, K) {
  let g = new ConeGeometry(0.1, 0.9, 8, 1, !0).rotateX(PI / 2).translate(0, 0, 0.45),
    m = new Mesh(g, new MeshBasicMaterial({ color: 0x4fa8ff, transparent: !0, opacity: 0.8, blending: AdditiveBlending, depthWrite: !1 }));
  // egzozun ağzı
  let at = K === SUV ? [0.606, 0.236, 2.2] : K === 8 ? [0.4925, 0.245, 2.13] : isCar(K) ? [-0.5, 0.25, 2.12] : K > 13 ? [0, 0.93, 0.9] : [0.18, 0.42, 0.9];
  (m.position.set(...at), (m.visible = !1), to.add(m));
  return m;
}
var SUV = 16, // Zifir V6 (suv.js)
  suvMat = polish(paintMat),
  glassMat = new MeshPhongMaterial({ color: 0x16242e, transparent: !0, opacity: 0.3, shininess: 120, specular: 0xb8c8d8, depthWrite: !1, side: DoubleSide }),
  folkMat = new MeshLambertMaterial({ vertexColors: !0 });
/** people: aracın içindekiler. Verilirse camlar saydam olur ve içi görünür. */
function makeVehicle(n, t, e, i = !1, r = !1, people = null, mod = 0) {
  let s = group(n),
    o = group(s),
    a = [],
    l = [],
    van = t === "van",
    c = van || isCar(t),
    suv = t === SUV,
    auto = c && !van && !suv, // Efe, taksi, polis, Ejder GT (cars.js)
    sport = t === 8,
    kit = { o, part, rbox, rod, ball, box, block, seated, decal: badge, ring: (p) => tint(new TorusGeometry(0.13, 0.013, 6, 18).rotateX(-0.42).translate(...p), 0x0d0e10) },
    fixed = [], // dönmeyen kaliperler
    late = null,
    h = t === 0,
    race = hasRaceBody(t),
    look5 = c ? null : BIKES[t],
    { thick = 0.043, fork: forkHue = STEEL, rim: rimHue = STEEL } = look5 || {},
    u = van ? 0.34 : suv ? TYRE : c ? CAR_TYRE : WHEEL[t][1],
    f = van ? 1.575 : suv ? AXLE : c ? CAR_AXLE : WHEEL[t][0],
    front = look5 ? look5.front : f,
    rim = rimOf(mod) && new Color(rimOf(mod)).getHex();
  if (rim) rimHue = rim;
  if (pipeOf(mod)) i = !0;
  for (let x of [-1, 1])
    for (let m of van ? [-0.84, 0.84] : suv ? [-TRACK, TRACK] : c ? [-CAR_TRACK, CAR_TRACK] : [0]) {
      let d = group(s, m, u, x < 0 ? -front : f);
      if (suv) {
        let k = group(s, m, u, x < 0 ? -front : f);
        (suvWheel(kit, d, Math.sign(m), rim), suvCaliper(kit, k, Math.sign(m), -x));
        for (let q of [d, k]) (bake(q), (q.children[0].material = suvMat));
        ((d.children[0].userData.shadowShape = wheelShade(u)), (k.children[0].userData.noShadow = !0));
        (a.push(d), fixed.push(k));
        continue;
      }
      if (auto) {
        (carWheel(kit, d, Math.sign(m), sport, rim), bake(d), (d.children[0].material = suvMat), (d.children[0].userData.shadowShape = wheelShade(u)), a.push(d));
        if (sport) {
          let k = group(s, m, u, x < 0 ? -front : f);
          (suvCaliper(kit, k, Math.sign(m), -x), bake(k), (k.children[0].material = suvMat), (k.children[0].userData.noShadow = !0), fixed.push(k));
        }
        continue;
      }
      if (race) {
        raceWheel(kit, d, t, x < 0, u, rimHue);
        x > 0 && addModel(d, "rear");
        if (i) for (let y of [-1, 1]) part(d, new TorusGeometry(u - 0.094, 0.005, 5, 32), 16756277, y * (x < 0 ? 0.05 : 0.073), 0, 0).rotation.y = PI / 2;
        (bake(d), (d.children[0].material = suvMat), a.push(d));
        continue;
      }
      if (
        (a.push(d),
        (part(
          d,
          new TorusGeometry(u - (c ? 0.094 : h ? 0.055 : thick), c ? 0.094 : h ? 0.055 : thick, 8, 28),
          RUBBER,
          0,
          0,
          0,
        ).rotation.y = PI / 2),
        (part(d, new TorusGeometry(u - (c ? 0.157 : h ? 0.117 : 0.048 + thick), 0.018, 8, 32), rimHue, 0, 0, 0).rotation.y =
          PI / 2),
        rod(d, GREY, [-0.075, 0, 0], [0.075, 0, 0], 0.077),
        c)
      ) {
        (rod(d, 3420986, [-0.047, 0, 0], [0.047, 0, 0], 0.209), rod(d, STEEL, [-0.09, 0, 0], [0.09, 0, 0], 0.078));
        for (let y of [-1, 1])
          part(d, new TorusGeometry(0.175, 0.013, 5, 18), STEEL, y * 0.067, 0, 0).rotation.y = PI / 2;
      }
      let cast = look5?.arms, // döküm jant: az ve kalın kol
        M = c ? 6 : h ? 10 : cast || 28;
      if (t === 4) for (let y = 0; y < 26; y++) {
        // arazi lastiğinin dişleri
        let q = (y * 2 * PI) / 26;
        box(d, RUBBER, y % 2 ? 0.026 : -0.026, u * Math.cos(q), u * Math.sin(q), 0.04, 0.03, 0.038).rotation.x = q;
      }
      if (!c && !h)
        for (let y of [-1, 1])
          ((part(d, new TorusGeometry(0.251, 0.008, 5, 36), STEEL, y * 0.024, 0, 0).rotation.y = PI / 2),
            rod(d, STEEL, [y * 0.06, 0, 0], [y * 0.076, 0, 0], 0.063),
            rod(d, GREY, [y * 0.076, 0, 0], [y * 0.084, 0, 0], 0.026));
      for (let y = 0; y < M; y++) {
        let _ = (y * 2 * PI) / M;
        rod(
          d,
          rim || (t === 8 ? 0xe0b040 : cast ? rimHue : STEEL),
          [c ? Math.sign(m) * 0.076 : y % 2 ? 0.038 : -0.038, Math.sin(_ + 0.43) * 0.05, Math.cos(_ + 0.43) * 0.05],
          [
            c ? Math.sign(m) * 0.067 : 0,
            Math.sin(_) * (u - (c ? 0.146 : 0.086)),
            Math.cos(_) * (u - (c ? 0.146 : 0.086)),
          ],
          h || c ? 0.021 : cast ? 0.017 : 0.0038,
        );
      }
      if (!c && isClassic(t)) classicHub(d, t, x, kit);
      if ((x === 1 && !c && (t > 3 || t === 1) && addModel(d, "rear"), i && !c))
        for (let y of [-1, 1])
          part(d, new TorusGeometry(u - (h ? 0.062 : 0.071), 0.006, 5, 32), 16756277, y * 0.019, 0, 0).rotation.y =
            PI / 2;
      (bake(d), (d.children[0].material = suvMat));
    }
  let open = c && people ? { people, glass: [], room: [], folk: [] } : null;
  if (suv) late = suvBody(kit, e, open, neonOf(mod));
  else if (c) (van ? makeVanBody(o, e, open) : (late = carBody(kit, e, open, sport)), typeof r === "string" && addLivery(o, r));
  else {
    for (let x of [-1, 1]) {
      let m = group(s, 0, u, x < 0 ? -front : f);
      l.push(m);
      for (let d of [-1, 1]) {
        let M = d * 0.091;
        if (x < 0) {
          let y = (front - 0.477) / (0.989 - u);
          if (race) {
            // ters çatal: kalın boru üstte, krom boru altta
            (rod(o, forkHue, [d * 0.098, u + 0.26, -front + 0.26 * y], [d * 0.098, 1.02, -front + (1.02 - u) * y], 0.03), d > 0 && raceFork(kit, m, t, y));
            continue;
          }
          (rod(o, forkHue, [M, u + 0.11, -front + 0.11 * y], [M, 0.989, -0.477], look5 ? 0.031 : 0.026),
            rod(m, GREY, [M, 0, 0], [M, 0.24, 0.24 * y], 0.037),
            rod(m, STEEL, [M, 0.214, 0.214 * y], [M, 0.23, 0.23 * y], 0.041));
        } else {
          rod(m, GREY, [M, 0, 0], [M, 0.412 - u, -f], 0.032);
          if (race || MONO[t]) continue; // tek amortisörü gövdenin içinde
          (rod(m, STEEL, [M, 0, 0], [M, 0.704 - u, 0.51 - f], 0.021));
          let y = [];
          for (let _ = 0; _ <= 84; _++) {
            let T = _ / 84,
              E = T * 14 * PI;
            y.push(new Vector3(M + 0.036 * Math.cos(E), 0.06 + T * (0.6 - u), T * (0.51 - f) + 0.036 * Math.sin(E)));
          }
          part(m, new TubeGeometry(new CatmullRomCurve3(y), 84, 0.008, 5), h ? GREY : STEEL, 0, 0, 0);
        }
      }
      (bake(m), (m.children[0].material = suvMat));
    }
    if (race) raceBars(kit);
    else for (let x of [-1, 1]) {
      (ball(o, 12112602, x * 0.343, 1.297, -0.536, 0.071, 0.046, 0.012),
        rod(o, STEEL, [x * 0.213, 1.12, -0.54], [x * 0.36, 1.118, -0.59], 0.009),
        rod(o, STEEL, [0, 0.949, -0.48], [x * 0.31, 1.116, -0.522], 0.02),
        rod(o, RUBBER, [x * 0.21, 1.116, -0.522], [x * 0.38, 1.116, -0.522], 0.029),
        rod(o, GREY, [x * 0.228, 1.1, -0.522], [x * 0.343, 1.297, -0.558], 0.009),
        ball(o, DARK, x * 0.343, 1.297, -0.558, 0.081, 0.056, 0.029));
      for (let m of [-0.6, 0.87]) ball(o, 15365144, x * 0.185, m < 0 ? 0.889 : 0.731, m, 0.044, 0.042, 0.048);
    }
    let tools = { o, t, e, kit: i, front, rear: f, part, rod, rbox, box, ball, puff, tilt: (m, x, y = 0) => ((m.rotation.x = x), (m.rotation.y = y), m), decal };
    race ? raceBody({ ...tools, wheel: u, dark: 0x1d1f26, black: 0x121318 }) : classicBody({ ...tools, u, model: (q) => addModel(o, q) });
  }
  if (r && !c) {
    let x = h ? 0.68 : 0.747;
    (rbox(o, 14962972, 0, 1.01, x, 0.465, 0.31, 0.367), rbox(o, 2501168, 0, 1.174, x, 0.477, 0.057, 0.378));
    for (let m of [-1, 1])
      (box(o, 2303531, m * 0.143, 1.02, x + 0.184, 0.032, 0.287, 0.012),
        box(o, 16772521, m * 0.234, 1.01, x, 0.006, 0.04, 0.314));
    box(o, 16770732, 0, 1.04, x + 0.186, 0.206, 0.095, 0.008);
    for (let m = 0; m < 3; m++) box(o, 12006680, 0, 1.015 + 0.024 * m, x + 0.193, 0.121 - m * 0.022, 0.009, 0.005);
  }
  bake(o);
  o.children[0].material = suvMat;
  if (suv || auto) o.children[0].userData.shadowShape = suv ? suvShade() : shadeOf(sport);
  c || (o.userData.late(), plateText(o, t));
  t === 8 && racerMarks(o);
  late?.();
  if (r === "taksi") for (let q of [0, PI]) decal(o, "TAKSİ", "#15161a", 0.46, 0.14, 0, 1.49, 0.1 + (q ? -0.103 : 0.103), q);
  if (r === "polis") {
    for (let q of [-1, 1]) decal(o, "POLİS", "#ffffff", 0.66, 0.15, q * (doorAt(!1, 0, 0.64) + 0.008), 0.62, 0.02, (q * PI) / 2);
    let [y, tilt] = deck(-1.5),
      [back, lean] = deck(1.72);
    (decal(o, "POLİS", "#ffffff", 0.8, 0.24, 0, y + 0.014, -1.5, PI, -PI / 2 + tilt), decal(o, "POLİS", "#16336f", 0.6, 0.16, 0, back + 0.007, 1.72, 0, -PI / 2 - lean));
  }
  if (van) {
    r === "ambulans" ? ambulanceMarks(o) : (decal(o, "DOLMUŞ", "#b3201c", 0.86, 0.17, 0, 2.33, -1.423, PI), decal(o, "ZEYTİNLİ", "#16336f", 0.62, 0.15, -0.36, 1.3, -2.215, PI, -0.55, "#f7f4e6"));
  }
  if (open) {
    let clean = (g) => (g.deleteAttribute("uv"), g.index ? g.toNonIndexed() : g),
      inside = new Mesh(mergeGeometries([...open.room, ...open.folk].map(clean)), folkMat),
      pane = new Mesh(mergeGeometries(open.glass.map(clean)), suv ? tintMat : glassMat);
    pane.renderOrder = 3;
    inside.userData.noShadow = pane.userData.noShadow = !0;
    (o.add(inside, pane), (s.userData.inside = inside));
  }
  let p = new Mesh(new BoxGeometry(c ? 0.39 : 0.16, c ? 0.12 : 0.07, 0.018), glowMat);
  (p.position.set(0, c ? 0.784 : race ? 1.146 : 0.714, c ? 2.097 : race ? 0.994 : 0.93), (p.visible = !1), s.add(p));
  race && p.scale.set(0.6, 0.5, 1);
  // minibüste iki stop lambası
  if (van) ((p.geometry = mergeGeometries([-1, 1].map((q) => new BoxGeometry(0.14, 0.3, 0.018).translate(q * 0.86, 0, 0)))), p.position.set(0, 1.0, 2.738));
  if (suv || auto) ((p.geometry = suv ? brakeShape() : brakeOf(sport)), p.position.set(0, 0, 0));
  let g = t === 1 || t === 4 || t === 5 || t === 7 || t > 9 ? makeChain(s) : null,
    lamps = headlamps(van ? "van" : suv ? "suv" : sport ? "racer" : c ? "car" : race ? "race" : h ? "scooter" : "moto");
  s.add(lamps);
  // Uzaktaki arabada dört teker tek, sade bir parçadır; gövdenin de sadesi çizilir.
  let plain, rough;
  s.userData.far = (on, bare = on) => {
    bare &&= auto && !sport;
    if (!c || ((plain?.visible ?? !1) === on && (rough?.visible ?? !1) === bare)) return;
    if (bare && !rough) {
      rough = group(o);
      farBody({ o: rough, part, box }, e, !open);
      typeof r === "string" && addLivery(rough, r);
      bake(rough);
      rough.children[0].material = suvMat;
    }
    if (rough) ((rough.visible = bare), (o.children[0].visible = !bare));
    if (!plain) {
      let list = [];
      for (let d of a) {
        let q = group(s, d.position.x, d.position.y, d.position.z);
        if (suv) q.scale.x = 1.28;
        (rod(q, RUBBER, [-0.095, 0, 0], [0.095, 0, 0], u), rod(q, STEEL, [-0.101, 0, 0], [0.101, 0, 0], u * (van ? 0.56 : 0.74)), rod(q, 0x34343a, [-0.106, 0, 0], [0.106, 0, 0], u * 0.2));
        list.push(q);
      }
      plain = group(s);
      for (let q of list) plain.attach(q);
      bake(plain);
      plain.children[0].material = suvMat;
    }
    plain.visible = on;
    for (let d of [...a, ...fixed]) d.visible = !on;
  };
  return (
    // x gidilen yol (m), m ön tekerin dönüşü, d fren, M öne arkaya eğim, side yana yatış (rad), back arka tekerin yolu
    (s.userData.roll = (x, m, d = !1, M = 0, side = 0, back = x) => {
      lamps.visible = look.night.value > 0.12;
      for (let y of l)
        ((y.position.y = pitchHeight(u, y.position.z, M)),
          y.position.z > 0 && (y.scale.y = (0.704 - y.position.y) / (0.704 - u)));
      ((p.visible = d), g?.(back, pitchHeight(u, f, M) - u));
      for (let y of a)
        ((y.position.y = pitchHeight(u, y.position.z, M) - y.position.x * Math.tan(side)),
          (y.rotation.order = "YXZ"),
          (y.rotation.x -= (y.position.z > 0 ? back : x) / u),
          y.position.z < 0 && (y.rotation.y = -m * (c ? 0.27 : 0.46)));
      fixed.forEach((y, k) => ((y.position.y = a[k].position.y), (y.rotation.y = a[k].rotation.y)));
    }),
    s
  );
}
// Yere düşen gölge: nesne güneş yönünde zemine yatırılıp bir kez daha çizilir.
// Zemin yüksekliği (yol, kaldırım, meydan) gölgelendiricide hesaplanır.
var planarMat = new ShaderMaterial({
  transparent: !0,
  side: DoubleSide,
  depthWrite: !1,
  stencilWrite: !0,
  stencilFunc: EqualStencilFunc,
  stencilRef: 0,
  stencilZPass: IncrementStencilOp,
  uniforms: { strength: { value: 0.44 }, least: { value: -1 }, hills: { value: Object.assign(new DataTexture(HILLS.y, HILLS.nx, HILLS.nz, RedFormat, FloatType), { needsUpdate: !0 }) } },
  // least: büyük yapıların içinde gölgenin düştüğü döşeme
  vertexShader: `${GROUND_GLSL}
    uniform float least;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      float g=max(ground(p.xz),least);
      vec2 q=p.xz+vec2(.667,-.452)*max(0.,p.y-g);
      g=max(ground(q),least);
      p.xz+=vec2(.667,-.452)*max(0.,p.y-g);
      p.y=g;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
  fragmentShader: "uniform float strength;void main(){gl_FragColor=vec4(.05,.055,.1,strength);}",
});
function castPlanar(root) {
  let list = [];
  root.traverse((m) => {
    m.isMesh && !m.isInstancedMesh && !m.material.transparent && !m.userData.noShadow && list.push(m);
  });
  return list.map((m) => {
    let s = new Mesh(m.userData.shadowShape || m.geometry, planarMat);
    return ((s.frustumCulled = !1), (s.renderOrder = 1), m.add(s), s);
  });
}
function disposeTree(n) {
  (n.removeFromParent(),
    n.traverse((t) => {
      (t.isMesh &&
        (t.isInstancedMesh && (t.dispose(), t.material.dispose()),
        t.geometry.dispose(),
        t.material.transparent &&
          !t.material.isShaderMaterial &&
          (t.parent?.parent?.userData.roll && t.material.map?.dispose(), t.material.dispose())),
        t.isSprite && (t.material.map.dispose(), t.material.dispose()));
    }));
}
function makeGarage(n, t) {
  (box(n, 3360594, 0, 3.44, -0.12, 12.66, 0.69, 0.3), box(n, 5527128, 0, 0.125, -3.45, 7.6, 0.04, 6.9));
  for (let l = 0; l < 7; l++) box(n, 3750201, 0, 0.148, -l - 0.6, 7.6, 0.005, 0.018);
  for (let l of [-1, 1]) {
    box(n, 3303288, 5.02 * l, 1.62, -3.45, 2.57, 3.24, 7);
    for (let c = 0; c < 14; c++) box(n, 3360594, l * (3.81 + c * 0.184), 1.58, 0.08, 0.026, 3.12, 0.07);
    (box(n, 15127475, l * 3.73, 1.66, -3.46, 0.08, 3.32, 6.92),
      box(n, 2643817, l * 3.66, 0.65, -3.46, 0.08, 1.3, 6.92),
      box(n, 16759600, l * 2.31, 0.15, -3, 0.068, 0.006, 6));
    for (let c = 0; c < 8; c++)
      box(n, 16759600, l * 2.11, 0.152, -c * 0.72 - 0.4, 0.29, 0.008, 0.11).rotation.y = l * 0.52;
    for (let c of [-1.35, -4.6])
      (box(n, 3360594, l * 1.85, 3.55, c, 2.1, 0.14, 0.31), box(n, 16774333, l * 1.85, 3.46, c, 1.98, 0.055, 0.24));
    (box(n, 11940387, l * 1.63, 0.62, -6.2, 2.45, 0.94, 1.02), box(n, 3360594, l * 1.63, 1.13, -6.2, 2.54, 0.11, 1.1));
    for (let c = 0; c < 5; c++)
      (box(n, 6956314, l * 1.63, 0.27 + c * 0.175, -5.681, 2.32, 0.022, 0.02),
        box(n, 15981742, l * 1.63, 0.34 + c * 0.175, -5.64, 0.69, 0.035, 0.054));
    for (let c = 0; c < 5; c++) {
      let h = l * (0.65 + c * 0.16);
      (rod(n, c % 2 ? 3360594 : 15981742, [h, 1.18, -5.97], [h, 1.43, -5.97], 0.066),
        rod(n, 11940387, [h, 1.43, -5.97], [h, 1.49, -5.97], 0.035));
    }
  }
  for (let l = 0; l < 3; l++) {
    box(n, 3360594, 3.18, 0.33 + l * 0.86, -3.78, 0.88, 0.07, 3.8);
    for (let c = 0; c < 6; c++)
      part(n, new TorusGeometry(0.29, 0.083, 8, 24), 2105122, 3.15, 0.75 + l * 0.86, -2.38 - c * 0.54);
  }
  for (let l of [-2, -5.56]) box(n, 3360594, 2.76, 1.47, l, 0.054, 2.8, 0.055);
  box(n, 11940387, -3, 0.24, -3.38, 1.27, 0.19, 2.85);
  let s = group(t, 8, 0, 14.33);
  s.rotation.y = -Math.PI / 2;
  let o = makeVehicle(s, 1, 10034201);
  (o.position.set(-3, 0.34, -3.38), (o.rotation.y = Math.PI));
  let a = makePerson(s, 3688550, !1, 3, !1, !0);
  return (a.position.set(2.23, 0.15, -4.98), (a.rotation.y = 2.67), s);
}

export { paintMat, suvMat as glossMat, WHEEL, BIKES, glowTex, nitroFlame, SUV, folkMat, makeVehicle, planarMat, castPlanar, disposeTree, makeGarage };
