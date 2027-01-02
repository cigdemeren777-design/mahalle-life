// Araçların modeli: motorlar, arabalar, tekerlek, egzoz ateşi.
import { MeshPhongMaterial, BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape, TorusGeometry, Vector2, BoxGeometry, Mesh, MeshLambertMaterial, PlaneGeometry, AdditiveBlending, ConeGeometry, MeshBasicMaterial, DoubleSide, CatmullRomCurve3, Color, TubeGeometry, Vector3, EqualStencilFunc, IncrementStencilOp, ShaderMaterial, DataTexture, RedFormat, FloatType } from "./three.module.min.js";
import { block, tint } from "./city.js";
import { seated } from "./folk.js";
import { PI, part, box, rbox, rod, GREY, STEEL, DARK, canvasTex, addModel, makeChain, pitchHeight, mergeGeometries, glowMat, group, ball, bake } from "./kit.js";
import { drawBadge, AXLE, TYRE, polish, TRACK, brakeShape, suvBody, suvCaliper, suvWheel, tintMat } from "./suv.js";
import { raceBody, hasRaceBody } from "./racebike.js";
import { isCar } from "./cast.js";
import { look, headlamps } from "./look.js";
import { neonOf, pipeOf, rimOf } from "./tune.js";
import { MONO, classicBody, classicHub, isClassic } from "./klasik.js";
import { HILLS, GROUND_GLSL } from "./map.js";
import { makePerson } from "./people.js";

var paintMat = new MeshPhongMaterial({ vertexColors: !0, shininess: 38, specular: 6906206 });
function makeCarBody(n, t, open) {
  function r(u, f, p, g) {
    let x = new Shape(u.map(([d, M]) => new Vector2(-d, M))),
      m = new ExtrudeGeometry(x, { depth: f, bevelSize: g, bevelThickness: g, bevelSegments: 2 });
    (m.translate(0, 0, -f / 2), m.rotateY(PI / 2), part(n, m, p, 0, 0, 0));
  }
  let s = (u) =>
    Array.from({ length: 11 }, (f, p) => [u - 0.383 * Math.cos((p * PI) / 10), 0.346 + 0.38 * Math.sin((p * PI) / 10)]);
  r(
    [
      [-2.044, 0.424],
      [-1.96, 0.313],
      ...s(-1.24),
      ...s(1.24),
      [1.996, 0.323],
      [2.04, 0.44],
      [2.007, 0.827],
      [1.21, 0.893],
      [-0.949, 0.866],
      [-1.979, 0.748],
    ],
    1.626,
    t,
    0.035,
  );
  let o = [
      [0.858, 0.764, -1.119, 1.446],
      [1.331, 0.657, -0.499, 0.931],
      [1.365, 0.629, -0.451, 0.876],
    ],
    a = new BufferGeometry(),
    l = [],
    c = [];
  for (let [u, f, p, g] of o) l.push(-f, u, p, f, u, p, f, u, g, -f, u, g);
  for (let u = 0; u < 8; u++) {
    let f = u % 4 === 3 ? u - 3 : u + 1;
    c.push(u, u + 4, f, f, u + 4, f + 4);
  }
  (a.setAttribute("position", new Float32BufferAttribute(l, 3)), a.setIndex(c));
  let h = a.toNonIndexed();
  h.computeVertexNormals();
  open ? open.glass.push(h) : part(n, h, 3425873, 0, 0, 0);
  rbox(n, t, 0, 1.37, 0.215, 1.349, 0.079, 1.45);
  if (open) {
    // içi: döşeme, ön koltuklar, arka sıra, gösterge ve direksiyon
    let seat = 0x3a3d44,
      dark = 0x17181c;
    open.room.push(block(1.56, 0.03, 2.3, 0, 0.918, 0.15, dark), block(1.36, 0.1, 0.2, 0, 0.93, -0.79, 0x24262b), block(1.24, 0.22, 0.12, 0, 0.98, 1.04, seat));
    for (let u of [-0.36, 0.36]) (open.room.push(block(0.42, 0.24, 0.1, u, 0.99, 0.2, seat), block(0.22, 0.09, 0.07, u, 1.17, 0.22, seat)), u < 0 && open.room.push(tint(new TorusGeometry(0.13, 0.013, 6, 18).rotateX(-0.42).translate(u, 1.01, -0.5), 0x0d0e10)));
    for (let [q, x, z] of open.people) open.folk.push(...seated(q).map((g) => g.translate(x, 0.6, z + 0.05)));
  }
  for (let u of [-1, 1]) {
    let f = u * 0.77,
      p = u * 0.656;
    for (let [g, x, m] of [
      [-1.114, -0.497, 0.037],
      [0.093, 0.132, 0.041],
      [1.436, 0.927, 0.06],
    ])
      rod(n, g === 0.093 ? 2106409 : t, [f, 0.86, g], [p, 1.361, x], m);
    (box(n, 12763577, u * 0.812, 0.888, 0.17, 0.027, 0.021, 2.539),
      box(n, 2106409, u * 0.849, 0.485, 0, 0.02, 0.053, 1.664));
    for (let g of [-0.072, 0.798])
      (box(n, 2106409, u * 0.85, 0.784, g, 0.025, 0.049, 0.178),
        box(n, 12763577, u * 0.866, 0.799, g, 0.016, 0.018, 0.164));
    (box(n, 2106409, u * 0.849, 0.613, 0.126, 0.008, 0.528, 0.012),
      box(n, 2106409, u * 0.849, 0.648, -0.824, 0.009, 0.45, 0.009),
      box(n, 2106409, u * 0.849, 0.736, 0.967, 0.009, 0.292, 0.009),
      box(n, 12763577, u * 0.851, 0.545, 0, 0.014, 0.009, 1.68));
    for (let g of [-1, 1])
      for (let x = 0; x < 10; x++) {
        let m = (d) => [u * 0.852, 0.346 + 0.366 * Math.sin(d), g * 1.24 - 0.369 * Math.cos(d)];
        rod(n, 2106409, m((PI * x) / 10), m((PI * (x + 1)) / 10), 0.013);
      }
    (rod(n, 2106409, [f, 0.9, -0.824], [u * 0.934, 0.967, -0.815], 0.023),
      rbox(n, t, u * 0.938, 0.989, -0.815, 0.196, 0.105, 0.112),
      box(n, 12763577, u * 0.949, 0.998, -0.759, 0.145, 0.07, 0.013),
      box(n, 2106409, 0, 0.455, 2.072 * u, 1.734, 0.154, 0.127),
      box(n, 12763577, 0, 0.504, 2.141 * u, 1.709, 0.019, 0.017),
      box(n, 16446952, 0, 0.608, u * 2.1, 0.461, 0.122, 0.025),
      box(n, 2573202, -0.204, 0.608, u * 2.118, 0.043, 0.122, 0.007));
    for (let g = 0; g < 7; g++) box(n, 2106409, g * 0.048 - 0.153, 0.608, u * 2.118, 0.023, 0.067, 0.006);
    (box(n, 2106409, u * 0.566, 0.676, -2.061, 0.499, 0.155, 0.09),
      box(n, 16449518, u * 0.547, 0.68, -2.113, 0.383, 0.122, 0.027),
      box(n, 15964708, u * 0.769, 0.68, -2.108, 0.071, 0.119, 0.027),
      box(n, 2106409, u * 0.586, 0.682, 2.041, 0.477, 0.22, 0.081),
      box(n, 11343384, u * 0.586, 0.663, 2.09, 0.45, 0.141, 0.045),
      box(n, 15631136, u * 0.735, 0.76, 2.089, 0.149, 0.045, 0.038),
      box(n, 15132107, u * 0.424, 0.76, 2.089, 0.15, 0.045, 0.038),
      rod(n, 2106409, [u * 0.29, 0.898, -1.05], [u * 0.28 - 0.362, 0.941, -1.024], 0.013));
  }
  box(n, 2106409, 0, 0.675, -2.067, 0.668, 0.18, 0.056);
  for (let u = 0; u < 4; u++) box(n, GREY, 0, 0.614 + u * 0.04, -2.103, 0.625, 0.014, 0.013);
  (rod(n, GREY, [-0.574, 0.322, 1.85], [-0.574, 0.295, 2.149], 0.041),
    rod(n, 2106409, [-0.574, 0.295, 2.149], [-0.574, 0.295, 2.151], 0.033));
}
/** Yandan görünüşü verilen gövdeyi enine kalınlaştırır. */
function extrudeSide(n, points, depth, color, bevel) {
  let x = new Shape(points.map(([d, M]) => new Vector2(-d, M))),
    m = new ExtrudeGeometry(x, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
  (m.translate(0, 0, -depth / 2), m.rotateY(PI / 2), part(n, m, color, 0, 0, 0));
}
/** Ejder GT: alçak yarış arabası; ön taraf eksi z. */
function makeRacerBody(n, t, open) {
  let arch = (u) => Array.from({ length: 11 }, (f, p) => [u - 0.383 * Math.cos((p * PI) / 10), 0.346 + 0.38 * Math.sin((p * PI) / 10)]),
    tilt = (m, x) => ((m.rotation.x = x), m),
    white = 0xf4f2ea,
    black = 0x15161a,
    glass = new BufferGeometry(),
    v = [],
    q = [];
  extrudeSide(n, [[-2.04, 0.36], [-1.98, 0.24], ...arch(-1.24), ...arch(1.24), [1.99, 0.28], [2.04, 0.5], [2.0, 0.86], [1.3, 0.9], [0.4, 0.85], [-0.7, 0.85], [-1.3, 0.79], [-1.85, 0.62]], 1.62, t, 0.035);
  // alçak kabin: koyu camlar, boyalı tavan ve direkler
  for (let [y, w, a, b] of [[0.84, 0.73, -0.78, 1.42], [1.2, 0.53, -0.06, 0.62]]) v.push(-w, y, a, w, y, a, w, y, b, -w, y, b);
  for (let u = 0; u < 4; u++) {
    let f = (u + 1) % 4;
    q.push(u, u + 4, f, f, u + 4, f + 4);
  }
  (glass.setAttribute("position", new Float32BufferAttribute(v, 3)), glass.setIndex(q));
  glass = glass.toNonIndexed();
  glass.computeVertexNormals();
  if (open) {
    open.glass.push(glass);
    open.room.push(block(1.4, 0.02, 2.1, 0, 0.9, 0.3, 0x17181c), block(1.2, 0.08, 0.16, 0, 0.92, -0.52, 0x24262b));
    for (let u of [-0.27, 0.27]) open.room.push(block(0.38, 0.3, 0.08, u, 1.0, 0.42, 0x8c1d22));
    for (let [q, x, z] of open.people) open.folk.push(...seated({ ...q, size: 0.86 }).map((g) => g.translate(x, 0.44, z + 0.2)));
  } else part(n, glass, GLASS, 0, 0, 0);
  rbox(n, t, 0, 1.215, 0.28, 1.1, 0.06, 0.74);
  for (let u of [-1, 1]) {
    (rod(n, t, [u * 0.73, 0.85, -0.78], [u * 0.53, 1.21, -0.06], 0.032), rod(n, t, [u * 0.73, 0.86, 1.42], [u * 0.53, 1.21, 0.62], 0.05), rod(n, t, [u * 0.735, 0.85, 0.34], [u * 0.535, 1.21, 0.32], 0.03));
    // yan etek, hava girişi, kapı çizgileri, ayna
    (box(n, black, u * 0.86, 0.26, 0, 0.08, 0.07, 1.66), box(n, black, u * 0.846, 0.6, 0.72, 0.012, 0.2, 0.2), box(n, black, u * 0.846, 0.6, -0.62, 0.006, 0.42, 0.009), box(n, black, u * 0.846, 0.6, 0.55, 0.006, 0.42, 0.009));
    (rod(n, black, [u * 0.72, 0.88, -0.5], [u * 0.9, 0.95, -0.52], 0.018), rbox(n, t, u * 0.93, 0.97, -0.52, 0.17, 0.09, 0.11));
    // farlar, stoplar, çift egzoz
    (tilt(rbox(n, black, u * 0.6, 0.635, -1.86, 0.38, 0.05, 0.24), 0.3), tilt(rbox(n, 0xfbf6e2, u * 0.6, 0.65, -1.875, 0.32, 0.045, 0.17), 0.3));
    (box(n, black, u * 0.5, 0.7, 2.06, 0.6, 0.14, 0.03), box(n, 0xd01818, u * 0.5, 0.7, 2.078, 0.54, 0.07, 0.016));
    for (let k of [0.3, 0.44]) (rod(n, STEEL, [u * k, 0.33, 1.95], [u * k, 0.33, 2.13], 0.052), rod(n, black, [u * k, 0.33, 2.128], [u * k, 0.33, 2.134], 0.038));
    // arka kanat ayakları ve yan plakaları
    (box(n, black, u * 0.5, 1.02, 1.82, 0.03, 0.32, 0.14), box(n, t, u * 0.8, 1.2, 1.86, 0.025, 0.2, 0.4));
    // çift beyaz şerit: burun, kaput, tavan, kuyruk
    let x = u * 0.17;
    for (let [[az, ay], [bz, by]] of [[[-1.85, 0.62], [-1.3, 0.79]], [[-1.3, 0.79], [-0.8, 0.84]], [[1.46, 0.892], [2.0, 0.86]]])
      tilt(box(n, white, x, (ay + by) / 2 + 0.036, (az + bz) / 2, 0.19, 0.012, Math.hypot(bz - az, by - ay) + 0.03), -Math.atan2(by - ay, bz - az));
    box(n, white, x, 1.248, 0.28, 0.19, 0.01, 0.7);
    for (let g of [-1.24, 1.24])
      for (let k = 0; k < 10; k++) {
        let m = (d) => [u * 0.85, 0.346 + 0.372 * Math.sin(d), g - 0.375 * Math.cos(d)];
        rod(n, t, m((PI * k) / 10), m((PI * (k + 1)) / 10), 0.028);
      }
  }
  // ön ızgara, dudak, arka difüzör, kanat ve plakalar
  (box(n, black, 0, 0.4, -2.07, 1.15, 0.16, 0.03), box(n, black, 0, 0.21, -2.03, 1.72, 0.035, 0.26), box(n, black, 0, 0.34, 2.05, 1.4, 0.2, 0.05));
  tilt(rbox(n, black, 0, 1.22, 1.86, 1.6, 0.035, 0.34), 0.12);
  (box(n, 0xf6f4ea, 0, 0.4, -2.09, 0.42, 0.1, 0.012), box(n, 0xf6f4ea, 0, 0.53, 2.08, 0.46, 0.11, 0.012));
}
/** Yarış numarası: kapılarda */
function racerMarks(o) {
  for (let q of [-1, 1]) (decal(o, "07", "#15161a", 0.52, 0.34, q * 0.852, 0.62, -0.03, (q * PI) / 2, 0, "#f4f2ea"));
}
var GLASS = 3425873;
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
  quad([[0.8, 1.2, -2.262], [-0.8, 1.2, -2.262], [-0.74, 2.06, -1.735], [0.74, 2.06, -1.735]], GLASS);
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
/** Kendi çizdiğimiz amblem (suv.js) */
function badge(n, kind, w, h, x, y, z, ry, rx) {
  let key = "amblem " + kind;
  labelTex.has(key) || labelTex.set(key, canvasTex(128, 128, (c) => drawBadge(c, kind, 128)));
  let m = new Mesh(new PlaneGeometry(w, h), new MeshLambertMaterial({ map: labelTex.get(key), transparent: !0, depthWrite: !1, emissive: 0x333333 }));
  ((m.rotation.order = "YXZ"), m.rotation.set(rx, ry, 0), m.position.set(x, y, z), n.add(m));
}
var labelTex = new Map();
/** Araç üstündeki yazı */
function decal(n, text, color, w, h, x, y, z, ry, rx = 0, bg = "") {
  let key = text + color + bg;
  labelTex.has(key) ||
    labelTex.set(
      key,
      canvasTex(256, Math.round((256 * h) / w), (c) => {
        let H = c.canvas.height;
        (bg && ((c.fillStyle = bg), c.fillRect(0, 0, 256, H)),
          (c.fillStyle = color),
          (c.font = "900 " + Math.round(H * 0.82) + "px sans-serif"),
          (c.textAlign = "center"),
          (c.textBaseline = "middle"),
          c.fillText(text, 128, H * 0.55, 244));
      }),
    );
  let m = new Mesh(
    new PlaneGeometry(w, h),
    new MeshLambertMaterial({ map: labelTex.get(key), transparent: !0, depthWrite: !1, emissive: 0x222222 }),
  );
  ((m.rotation.order = "YXZ"), m.rotation.set(rx, ry, 0), m.position.set(x, y, z), n.add(m));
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
    for (let u of [-1, 1])
      for (let k = 0; k < 17; k++) box(o, k % 2 ? 0x15161a : 0xfdfdf5, u * 0.852, 0.71, -0.8 + k * 0.106, 0.008, 0.06, 0.106);
  } else {
    let blue = 0x16336f;
    (rbox(o, 0x14171d, 0, 1.44, 0.1, 1.06, 0.05, 0.26),
      rbox(o, 0x2356e8, -0.33, 1.51, 0.1, 0.42, 0.11, 0.22),
      rbox(o, 0xe02424, 0.33, 1.51, 0.1, 0.42, 0.11, 0.22),
      rbox(o, 0xd8dde4, 0, 1.51, 0.1, 0.2, 0.09, 0.2));
    for (let u of [-1, 1]) {
      (box(o, blue, u * 0.8515, 0.64, 0, 0.008, 0.3, 1.66), box(o, 0xd42a2a, u * 0.852, 0.82, 0, 0.008, 0.035, 1.66));
      rod(o, 0x20242c, [u * 0.6, 1.4, 1.0], [u * 0.6, 1.95, 1.25], 0.008);
    }
    box(o, blue, 0, 0.9, -1.55, 0.9, 0.012, 0.42);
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
  // Yeni motorlar: [ad yazısı, ön dingil, -, lastik kalınlığı, çatal rengi, jant rengi, döküm kol sayısı]
  BIKES = {
    3: ["SERÇE", 0.61, 0, 0.031, 0xb9bec5, 0xd3d6d9, 0],
    4: ["DAĞCI", 0.74, 0, 0.042, 0xd29a2c, 0x23252b, 0],
    5: ["ŞİMŞEK", 0.7, 0, 0.066, 0x2a2c33, 0x24262d, 10],
    6: ["KARTAL", 0.94, 0, 0.062, 0xd5dae0, 0xd5dae0, 14],
    7: ["RÜZGÂR", 0.69, 0, 0.056, 0xd8a531, 0xe8c04a, 6],
    9: ["YILDIRIM", 0.69, 0, 0.056, 0xd8a531, 0xf2f4f6, 5],
    10: ["KARAYEL", 0.7, 0, 0.056, 0x1a1c21, 0x202228, 5],
    11: ["KIZIL 07", 0.7, 0, 0.066, 0x2a2c33, 0x24262d, 10],
    13: ["AKREP", 0.7, 0, 0.056, 0xd8a531, 0xd8242a, 5],
    14: ["BORA RR", 0.7, 0, 0.056, 0xd8a531, 0x17181c, 7],
    15: ["FIRTINA", 0.71, 0, 0.06, 0x1a1c21, 0xc9a13a, 5],
  };
/** Yeni motorların gövdesi. Oturuş ve gidon yeri hepsinde aynıdır, sürücü duruşu bozulmaz. */
function makeBikeBody(o, t, e, kit, front, rear, u) {
  let dark = 0x1d1f26,
    black = 0x121318,
    pipe = kit ? 0x26262b : STEEL,
    tilt = (m, x, y = 0) => ((m.rotation.x = x), (m.rotation.y = y), m),
    engine = (w = 0.24, y = 0.43) => {
      (rbox(o, 0x8c9096, 0, y, 0, w, 0.2, 0.36),
        rbox(o, 0x6d7278, 0, y - 0.1, 0.05, w * 0.92, 0.14, 0.27),
        rod(o, STEEL, [-w / 2 - 0.03, y, 0.06], [w / 2 + 0.03, y, 0.06], 0.082),
        rod(o, GREY, [-w / 2 - 0.036, y, 0.06], [w / 2 + 0.036, y, 0.06], 0.04));
    },
    muffler = (a, b, r) => {
      rod(o, pipe, a, b, r);
      let d = a.map((v, k) => (b[k] - v) * 0.07);
      rod(o, kit ? 0xe1622d : GREY, b.map((v, k) => v - d[k]), b.map((v, k) => v + d[k] * 0.1), r * 1.05);
      rod(o, black, b, b.map((v, k) => v + d[k] * 0.16), r * 0.66);
    };
  for (let m of [-1, 1])
    (rod(o, DARK, [m * 0.095, 0.35, 0.02], [m * 0.239, 0.35, 0.02], 0.025),
      rod(o, DARK, [m * 0.099, 0.899, -0.445], [m * 0.1, 1.045, -0.395], 0.03),
      // sinyal kolları ve arka plaka askısı
      rod(o, dark, [m * 0.05, 0.92, -0.53], [m * 0.17, 0.889, -0.6], 0.012),
      rod(o, dark, [m * 0.05, 0.76, 0.8], [m * 0.17, 0.731, 0.87], 0.012),
      rod(o, dark, [m * 0.05, 0.78, 0.74], [m * 0.05, 0.56, 0.955], 0.013));
  rbox(o, 16051679, 0, 0.545, 0.968, 0.235, 0.145, 0.018);
  raceBody({ o, t, e, front, rear, dark, black, tilt, engine, muffler, part, rod, rbox, puff, decal, wheel: u });
}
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
  (K === SUV ? m.position.set(0.606, 0.236, 2.2) : m.position.set(isCar(K) ? 0.45 : K > 13 ? 0 : 0.18, isCar(K) ? 0.3 : K > 13 ? 0.93 : 0.42, isCar(K) ? 2.1 : 0.9), (m.visible = !1), to.add(m));
  return m;
}
/** Yeni motorun yan yazısı */
function bikeName(o, t) {
  let [x, y, z, hue] = { 3: [0.138, 0.63, 0.36, "#2a2a2a"], 4: [0.121, 0.705, 0.42, "#1b1b1b"], 5: [0.217, 0.845, -0.24, "#ffffff"], 6: [0.216, 0.85, -0.22, "#f0c659"], 7: [0.226, 0.555, -0.18, "#16181d"], 9: [0.226, 0.555, -0.18, "#1d4fc4"], 10: [0.224, 0.7, -0.36, "#e8ecf2"], 11: [0.217, 0.845, -0.24, "#ffffff"], 13: [0.2, 0.93, -0.14, "#ffffff"], 14: [0.19, 0.27, 0.02, "#16181d"], 15: [0.19, 0.27, 0.02, "#16181d"] }[t];
  for (let q of [-1, 1]) decal(o, BIKES[t][0], hue, 0.26, 0.075, q * x, y, z, (q * PI) / 2);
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
    kit = { o, part, rbox, rod, ball, box, block, seated, decal: badge },
    fixed = [], // dönmeyen kaliperler
    late = null,
    h = t === 0,
    look5 = c ? null : BIKES[t],
    [, , , thick = 0.043, forkHue = STEEL, rimHue = STEEL] = look5 || [],
    u = van ? 0.34 : suv ? TYRE : c ? 0.32 : WHEEL[t][1],
    f = van ? 1.575 : suv ? AXLE : c ? 1.24 : WHEEL[t][0],
    front = look5 ? look5[1] : f,
    rim = rimOf(mod) && new Color(rimOf(mod)).getHex();
  if (rim) rimHue = rim;
  if (pipeOf(mod)) i = !0;
  for (let x of [-1, 1])
    for (let m of van ? [-0.84, 0.84] : suv ? [-TRACK, TRACK] : c ? [-0.787, 0.787] : [0]) {
      let d = group(s, m, u, x < 0 ? -front : f);
      if (suv) {
        let k = group(s, m, u, x < 0 ? -front : f);
        (suvWheel(kit, d, Math.sign(m), rim), suvCaliper(kit, k, Math.sign(m), -x));
        for (let q of [d, k]) (bake(q), (q.children[0].material = suvMat));
        (a.push(d), fixed.push(k));
        continue;
      }
      if (
        (a.push(d),
        (part(
          d,
          new TorusGeometry(u - (c ? 0.094 : h ? 0.055 : thick), c ? 0.094 : h ? 0.055 : thick, 8, 28),
          DARK,
          0,
          0,
          0,
        ).rotation.y = PI / 2),
        (part(d, new TorusGeometry(u - (c ? 0.157 : h ? 0.117 : 0.048 + thick), 0.018, 8, 32), rimHue, 0, 0, 0).rotation.y =
          PI / 2),
        // Karayel'in arka lastiği geniştir: iki yanına da birer halka
        (hasRaceBody(t)) && x === 1 && [-0.034, 0.034].forEach((q) => (part(d, new TorusGeometry(u - 0.072, 0.066, 8, 28), DARK, q, 0, 0).rotation.y = PI / 2)),
        rod(d, GREY, [-0.075, 0, 0], [0.075, 0, 0], 0.077),
        c)
      ) {
        (rod(d, 3420986, [-0.047, 0, 0], [0.047, 0, 0], 0.209), rod(d, STEEL, [-0.09, 0, 0], [0.09, 0, 0], 0.078));
        for (let y of [-1, 1])
          part(d, new TorusGeometry(0.175, 0.013, 5, 18), STEEL, y * 0.067, 0, 0).rotation.y = PI / 2;
      }
      let cast = look5?.[6], // döküm jant: az ve kalın kol
        M = c ? 6 : h ? 10 : cast || 28;
      if (t === 4) for (let y = 0; y < 26; y++) {
        // arazi lastiğinin dişleri
        let q = (y * 2 * PI) / 26;
        box(d, DARK, y % 2 ? 0.026 : -0.026, u * Math.cos(q), u * Math.sin(q), 0.04, 0.03, 0.038).rotation.x = q;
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
          h || c ? 0.021 : hasRaceBody(t) ? 0.02 : cast ? 0.017 : 0.0038,
        );
      }
      if (!c && isClassic(t)) classicHub(d, t, x, kit);
      if ((x === 1 && !c && (t > 3 || t === 1) && addModel(d, "rear"), i && !c))
        for (let y of [-1, 1])
          part(d, new TorusGeometry(u - (h ? 0.062 : 0.071), 0.006, 5, 32), 16756277, y * 0.019, 0, 0).rotation.y =
            PI / 2;
      (bake(d), (d.children[0].material = paintMat));
    }
  let open = c && people ? { people, glass: [], room: [], folk: [] } : null;
  if (suv) late = suvBody(kit, e, open, neonOf(mod));
  else if (c) (t === 8 ? makeRacerBody(o, e, open) : van ? makeVanBody(o, e, open) : makeCarBody(o, e, open), typeof r === "string" && addLivery(o, r));
  else {
    for (let x of [-1, 1]) {
      let m = group(s, 0, u, x < 0 ? -front : f);
      l.push(m);
      for (let d of [-1, 1]) {
        let M = d * 0.091;
        if (x < 0) {
          let y = (front - 0.477) / (0.989 - u);
          (rod(o, forkHue, [M, u + 0.11, -front + 0.11 * y], [M, 0.989, -0.477], look5 ? 0.031 : 0.026),
            rod(m, GREY, [M, 0, 0], [M, 0.24, 0.24 * y], 0.037),
            rod(m, STEEL, [M, 0.214, 0.214 * y], [M, 0.23, 0.23 * y], 0.041));
        } else {
          rod(m, GREY, [M, 0, 0], [M, 0.412 - u, -f], 0.032);
          if (hasRaceBody(t) || MONO[t]) continue; // tek amortisörü gövdenin içinde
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
      (bake(m), (m.children[0].material = paintMat));
    }
    for (let x of [-1, 1]) {
      (ball(o, 12112602, x * 0.343, 1.297, -0.536, 0.071, 0.046, 0.012),
        rod(o, STEEL, [x * 0.213, 1.12, -0.54], [x * 0.36, 1.118, -0.59], 0.009),
        rod(o, STEEL, [0, 0.949, -0.48], [x * 0.31, 1.116, -0.522], 0.02),
        rod(o, DARK, [x * 0.21, 1.116, -0.522], [x * 0.38, 1.116, -0.522], 0.029),
        rod(o, GREY, [x * 0.228, 1.1, -0.522], [x * 0.343, 1.297, -0.558], 0.009),
        ball(o, DARK, x * 0.343, 1.297, -0.558, 0.081, 0.056, 0.029));
      for (let m of hasRaceBody(t) ? [] : [-0.6, 0.87]) ball(o, 15365144, x * 0.185, m < 0 ? 0.889 : 0.731, m, 0.044, 0.042, 0.048);
    }
    if (isClassic(t)) classicBody({ o, t, e, kit: i, front, rear: f, u, part, rod, rbox, box, ball, puff, tilt: (m, x, y = 0) => ((m.rotation.x = x), (m.rotation.y = y), m), decal, model: (q) => addModel(o, q) });
    else makeBikeBody(o, t, e, i, front, f, u);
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
  o.children[0].material = suv ? suvMat : paintMat;
  c || (o.userData.late ? o.userData.late() : bikeName(o, t));
  t === 8 && racerMarks(o);
  late?.();
  if (r === "taksi") for (let q of [0, PI]) decal(o, "TAKSİ", "#15161a", 0.46, 0.14, 0, 1.49, 0.1 + (q ? -0.103 : 0.103), q);
  if (r === "polis") {
    for (let q of [-1, 1]) decal(o, "POLİS", "#ffffff", 1.05, 0.26, q * 0.858, 0.64, 0.02, (q * PI) / 2);
    (decal(o, "POLİS", "#ffffff", 0.8, 0.24, 0, 0.912, -1.55, PI, -PI / 2), decal(o, "POLİS", "#16336f", 0.6, 0.15, 0, 0.83, 2.075, 0));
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
  (p.position.set(0, c ? 0.784 : 0.714, c ? 2.097 : 0.93), (p.visible = !1), s.add(p));
  if (c) {
    // araçta iki stop lambası
    ((p.geometry = mergeGeometries([-1, 1].map((q) => new BoxGeometry(van ? 0.14 : 0.3, van ? 0.3 : 0.1, 0.018).translate(q * (van ? 0.86 : 0.59), 0, 0)))),
      p.position.set(0, van ? 1.0 : 0.665, van ? 2.738 : 2.117));
  }
  if (suv) ((p.geometry = brakeShape()), p.position.set(0, 0, 0));
  let g = t === 1 || t === 4 || t === 5 || t === 7 || t > 9 ? makeChain(s) : null,
    lamps = headlamps(van ? "van" : suv ? "suv" : c ? "car" : h ? "scooter" : "moto");
  s.add(lamps);
  // Uzaktaki arabada dört teker tek, sade bir parçadır.
  let plain;
  s.userData.far = (on) => {
    if (!c || (plain?.visible ?? !1) === on) return;
    if (!plain) {
      let list = [];
      for (let d of a) {
        let q = group(s, d.position.x, d.position.y, d.position.z);
        if (suv) q.scale.x = 1.28;
        (rod(q, DARK, [-0.095, 0, 0], [0.095, 0, 0], u), rod(q, STEEL, [-0.101, 0, 0], [0.101, 0, 0], u * (suv ? 0.8 : 0.56)), rod(q, 0x34343a, [-0.106, 0, 0], [0.106, 0, 0], u * 0.2));
        list.push(q);
      }
      plain = group(s);
      for (let q of list) plain.attach(q);
      bake(plain);
      plain.children[0].material = paintMat;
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

export { paintMat, WHEEL, BIKES, glowTex, nitroFlame, SUV, folkMat, makeVehicle, planarMat, castPlanar, disposeTree, makeGarage };
