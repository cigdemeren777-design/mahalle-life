// Özel yerlerin görüntüsü: hastane, cami, okul, lunapark, pazar, düğün salonu, benzinlik, iki park,
// taksi durağı ve sahil. Duvarların, direklerin yeri places.js'ten gelir; burada yalnızca çizilir.
import {
  BoxGeometry,
  BufferAttribute,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshPhongMaterial,
  Object3D,
  PlaneGeometry,
  RepeatWrapping,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "./three.module.min.js";
import { block, glows, tint, tube } from "./city.js";
import { gent, lady, seated, standing, wrap } from "./folk.js";
import { seaLook } from "./look.js";
import { FAR_SITES } from "./far.js";
import { countrySites } from "./countryview.js";
import { farShore, farSites, makeSkyline } from "./farview.js";
import { BRIDGE, EDGE, MIDSEA, QUAY, PAVED, SEA_LEVEL, SHORE, WATERLINE, groundAt, hazeBetween } from "./map.js";
import { BEACH, SITES, TAXI } from "./places.js";
import { BRANCHES, SHED } from "./tune.js";
import { newSites } from "./yeniview.js";

const { PI, sin, cos, hypot, max, min, abs } = Math;
const G = 0.122; // kaldırım yüksekliği
const STONE = 0xd9d2c0,
  LEAD = 0x7e8f97,
  IRON = 0x31353a,
  WOODY = 0x8d6740,
  GOLD = 0xd8b24a;

/** Dönme dolabın ölçüleri ve kabinlerin yeri; binen kişinin gözü de buradan hesaplanır. */
export const WHEEL = { x: -46 + 19, z: 116 + 7.2, y: 11.4, r: 9, cabins: 12, turn: 56 };
export function cabinAt(k, t) {
  const a = (k / WHEEL.cabins + t / WHEEL.turn) * PI * 2;
  return [WHEEL.x + WHEEL.r * sin(a), WHEEL.y - WHEEL.r * cos(a), WHEEL.z];
}

// --- okul bahçesindeki top: yalnızca bu ekranda yaşar ---
const YARD = { x0: -98.2, x1: -63.8, z0: -86.6, z1: -63.9, cx: -81, cz: -76.6, g0: -94.9, g1: -67.1, m0: -79.6, m1: -73.6 };
export const football = { x: YARD.cx, y: 0.12, z: YARD.cz, vx: 0, vy: 0, vz: 0, spin: 0, ax: 1, az: 0, wait: 0 };
/** Topu ilerletir. people: { x, z, a, v, r, kick }. Gol olunca "gol", çarpınca çarpma hızını döndürür. */
export function stepBall(dt, people) {
  const b = football,
    R = 0.12;
  if (b.wait > 0) {
    b.wait -= dt;
    if (b.wait <= 0) Object.assign(b, { x: YARD.cx, y: 0.6, z: YARD.cz, vx: 0, vy: 0, vz: 0 });
  }
  let thud = 0;
  for (const p of people) {
    const dx = b.x - p.x,
      dz = b.z - p.z,
      d = hypot(dx, dz) || 0.01,
      fx = sin(p.a),
      fz = -cos(p.a),
      ahead = (dx * fx + dz * fz) / d;
    const kick = p.kick && d < 1.35 && ahead > 0.25;
    if ((d < p.r + R && b.y < 1.1) || kick) {
      const s = kick ? 13.5 : max(1.6, p.v * 1.35),
        k = kick ? 0.8 : 0.45,
        nx = (dx / d) * (1 - k) + fx * k,
        nz = (dz / d) * (1 - k) + fz * k,
        l = hypot(nx, nz) || 1;
      if (b.vx * nx + b.vz * nz < s * l) ((b.vx = (nx / l) * s), (b.vz = (nz / l) * s), (b.vy = max(b.vy, kick ? 3.4 : p.v > 5 ? 1.2 : 0)), (thud = s));
      if (d < p.r + R) ((b.x = p.x + (dx / d) * (p.r + R)), (b.z = p.z + (dz / d) * (p.r + R)));
    }
  }
  const drag = Math.exp(-dt * (b.y > R + 0.02 ? 0.25 : 0.95));
  ((b.vx *= drag), (b.vz *= drag), (b.vy -= 9.8 * dt));
  ((b.x += b.vx * dt), (b.z += b.vz * dt), (b.y += b.vy * dt));
  if (b.y < R) ((b.y = R), (b.vy = b.vy < -1 ? -b.vy * 0.55 : 0));
  if (b.x < YARD.x0) ((b.x = YARD.x0), (b.vx *= -0.6));
  if (b.x > YARD.x1) ((b.x = YARD.x1), (b.vx *= -0.6));
  if (b.z < YARD.z0) ((b.z = YARD.z0), (b.vz *= -0.6));
  if (b.z > YARD.z1) ((b.z = YARD.z1), (b.vz *= -0.6));
  const v = hypot(b.vx, b.vz);
  if (v > 0.05) ((b.spin += (v * dt) / R), (b.ax = b.vz / v), (b.az = -b.vx / v));
  if (!b.wait && b.y < 2.25 && b.z > YARD.m0 && b.z < YARD.m1 && (b.x < YARD.g0 || b.x > YARD.g1) && (b.x > YARD.g0 - 1 || b.x < YARD.g1 + 1)) {
    ((b.wait = 1.8), (b.vx *= 0.15), (b.vz *= 0.15));
    return "gol";
  }
  return thud;
}

export function makeSites(scene, kit) {
  const { canvasTex, mergeGeometries } = kit;
  const mat = new MeshLambertMaterial({ vertexColors: true });
  const glass = new MeshPhongMaterial({ color: 0x3c5060, shininess: 90, specular: 0x8fa4b4 });
  const warm = new MeshLambertMaterial({ color: 0x4a5a66, emissive: 0xffc27a, emissiveIntensity: 0 });
  const bright = []; // geceleri parlayan tabelalar
  const all = [],
    axis = new Vector3();

  const dome = (r, x, y, z, hex, up = 1, seg = 28) => tint(new SphereGeometry(r, seg, 9, 0, PI * 2, 0, PI / 2).scale(1, up, 1).translate(x, y, z), hex);
  const cone = (r, h, x, y, z, hex, seg = 14) => tint(new ConeGeometry(r, h, seg, 1, true).translate(x, y, z), hex);
  const drum = (r, h, x, y, z, hex, seg = 24, top = r) => tint(new CylinderGeometry(top, r, h, seg).translate(x, y, z), hex);
  const ball = (r, x, y, z, hex, sx = 1, sy = 1, sz = 1) => tint(new IcosahedronGeometry(r, 1).scale(sx, sy, sz).translate(x, y, z), hex);
  /** Kemerli pencere ya da kapı yüzeyi; +z'ye bakar, a kadar döner. */
  const arch = (w, h, x, y, z, a, list) => {
    list.push(new PlaneGeometry(w, h).toNonIndexed().rotateY(a).translate(x, y, z));
    list.push(new CircleGeometry(w / 2, 10, 0, PI).toNonIndexed().rotateY(a).translate(x, y + h / 2, z));
  };
  const flat = (w, h, x, y, z, a, list) => list.push(new PlaneGeometry(w, h).toNonIndexed().rotateY(a).translate(x, y, z));

  /** Tabela: lines yazılar, ilk satır büyük. */
  function sign(g, lines, bg, fg, w, h, x, y, z, a, o = {}) {
    const W = min(1024, Math.round(w * 110)),
      H = Math.round((W * h) / w);
    const map = canvasTex(W, H, (c) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);
      if (o.frame) ((c.strokeStyle = o.frame), (c.lineWidth = H * 0.05), c.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H * 0.86));
      c.fillStyle = fg;
      c.textAlign = "center";
      c.textBaseline = "middle";
      const n = lines.length;
      lines.forEach((t, i) => {
        const s = n === 1 ? 0.6 : i ? 0.24 : 0.42;
        c.font = `${o.font || "900"} ${Math.round(H * s)}px ${o.face || "sans-serif"}`;
        c.fillText(t, W / 2 + (o.shift || 0) * H, H * (n === 1 ? 0.54 : i ? 0.52 + (i * 0.31) / (n - 1 || 1) : 0.34), W - H * 0.3 - (o.shift ? H : 0));
      });
      o.draw?.(c, W, H);
    });
    const m = new Mesh(new PlaneGeometry(w, h), new MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.06, transparent: !!o.clear, side: o.both ? DoubleSide : 0 }));
    m.position.set(x, y, z);
    m.rotation.y = a;
    g.add(m);
    bright.push(m.material);
    return m;
  }

  /** Bir yer: build(p, q) parçaları doldurur. Oyun çabuk açılsın diye yaklaşılınca kurulur. spot: adada değilse yeri [x, y, z] */
  function site(id, reach, build, spot) {
    const s = SITES.find((v) => v.id === id) || FAR_SITES.find((v) => v.id === id),
      [a, b] = s ? s.at : spot ? [spot[0], spot[2]] : id === "taksi" ? [TAXI.x, TAXI.z] : [0, 0],
      far = s ? 19 : 0;
    all.push({ x: a + far, z: b + far, reach, steps: raise(s, build, spot), id, hold: 0 });
  }
  /** Yeri adım adım kurar; hepsi bir kareye sığmaz. */
  function* raise(s, build, spot = [0, 0, 0]) {
    const [a, b] = s ? s.at : [spot[0], spot[2]],
      g = new Object3D(),
      p = [],
      q = { g, glass: [], warm: [], folk: [], live: null, lamps: [] };
    g.position.set(a, s ? G : spot[1], b);
    build(p, q, s);
    yield;
    const add = (list, m, shade) => {
      if (!list.length) return null;
      for (const v of list) for (const k of Object.keys(v.attributes)) if (!["position", "normal", "color"].includes(k) || (k === "color" && m !== mat)) v.deleteAttribute(k);
      const o = new Mesh(mergeGeometries(list), m);
      o.castShadow = shade;
      o.receiveShadow = shade;
      g.add(o);
      return o;
    };
    add(p, mat, true);
    yield;
    add(q.glass, glass, false);
    add(q.warm, warm, false);
    const folk = add(q.folk, mat, true);
    scene.add(g);
    const glow = q.lamps.map(([list, hex]) => glows(scene, list.map(([x, y, z, r]) => [x + a, y + g.position.y, z + b, r]), hex));
    return { g, folk, glow, live: q.live };
  }
  const bench = (p, x, z, a) => {
    const add = (g) => p.push(g.rotateY(a).translate(x, 0, z));
    for (let k = 0; k < 3; k++) add(block(1.5, 0.035, 0.11, 0, 0.44, -0.13 + k * 0.13, WOODY));
    for (let k = 0; k < 2; k++) add(block(1.5, 0.1, 0.035, 0, 0.62 + k * 0.15, 0.22, WOODY));
    for (const s of [-0.62, 0.62]) add(block(0.05, 0.76, 0.42, s, 0.36, 0.03, IRON));
  };
  const bush = (p, x, z, r, hue = 0x3f6b34) => {
    p.push(drum(r, 0.42, x, 0.21, z, STONE, 14), ball(r * 0.92, x, 0.62, z, hue, 1, 0.8, 1), ball(r * 0.5, x + r * 0.3, 0.9, z - r * 0.2, 0x567f3f));
    for (let k = 0; k < 5; k++) p.push(ball(0.05, x + r * 0.72 * sin(k * 1.3), 0.82 + 0.12 * sin(k * 2.1), z + r * 0.72 * cos(k * 1.3), k % 2 ? 0xe05a6a : 0xf3d25a));
  };

  // ------------------------------------------------------------------ hastane
  site("hastane", 210, (p, q) => {
    const wall = 0xeceae2,
      band = 0x2f8f9a;
    p.push(block(21, 14, 34, 25.5, 7, 19, wall), block(21.3, 0.5, 34.3, 25.5, 14.15, 19, band), block(9, 3, 12, 28, 15.7, 19, 0xdad8cf), block(9.3, 0.25, 12.3, 28, 17.3, 19, band));
    p.push(block(21.16, 0.7, 34.16, 25.5, 0.35, 19, 0x9aa0a0));
    for (let f = 1; f < 4; f++) p.push(block(21.14, 0.34, 34.14, 25.5, 0.9 + f * 3.4, 19, band));
    // giriş: saçak, direkler, camlı kapı
    p.push(block(6, 0.42, 9, 12.4, 4.1, 19, 0xf4f3ee), block(6.1, 0.12, 9.1, 12.4, 3.86, 19, band), block(0.3, 3.6, 6.6, 15.05, 1.9, 19, 0xc7ccce), block(5, 0.02, 7.6, 12.6, 0.01, 19, 0xb9bcb8));
    for (const v of [15.6, 22.4]) p.push(tube(0.14, 3.9, 10.6, 1.95, v, 0xb9c2c6, 10));
    flat(5.9, 3.1, 14.88, 1.65, 19, -PI / 2, q.warm);
    for (const v of [17.5, 19, 20.5]) p.push(block(0.06, 3.1, 0.08, 14.86, 1.65, v, 0x4b5a62));
    // pencereler
    let n = 0;
    const pane = (x, y, z, a) => (n++, flat(1.7, 1.75, x, y, z, a, (n * 7) % 5 < 2 ? q.warm : q.glass));
    for (let f = 0; f < 4; f++)
      for (let k = 0; k < 11; k++) {
        const v = 3.9 + k * 3.02,
          y = 2.3 + f * 3.4;
        if (f || abs(v - 19) > 4.2) if (f || v > 9.4 || v < 5) pane(14.98, y, v, -PI / 2);
        pane(36.02, y, v, PI / 2);
        if (k < 7) (pane(17 + k * 2.85, y, 1.98, PI), pane(17 + k * 2.85, y, 36.02, 0));
      }
    // acil girişi
    p.push(block(3.2, 0.3, 4.6, 13.5, 3.35, 7.2, 0xd3202a));
    flat(2.6, 2.6, 14.96, 1.4, 7.2, -PI / 2, q.warm);
    sign(q.g, ["ACİL"], "#d3202a", "#ffffff", 4.2, 1.05, 11.86, 3.62, 7.2, -PI / 2);
    sign(q.g, ["DEVLET HASTANESİ"], "#f4f3ee", "#c81e28", 12.6, 1.5, 9.34, 5.05, 19, -PI / 2, { frame: "#2f8f9a" });
    p.push(block(0.18, 1.6, 12.8, 9.5, 5.05, 19, 0xf4f3ee));
    // çatıda kırmızı H
    for (const [a, x] of [[-PI / 2, 23.4], [PI / 2, 32.6]])
      sign(q.g, ["H"], "#ffffff", "#d3202a", 3, 3, x, 16, 19, a, { frame: "#d3202a" });
    // yol kenarı tabelası
    for (const u of [1.2, 3.2]) p.push(tube(0.06, 2.6, u, 1.3, 6.4, 0x5c646a));
    sign(q.g, ["ACİL →", "Hastane girişi"], "#c81e28", "#ffffff", 2.4, 1.05, 2.2, 2.25, 6.36, PI);
    sign(q.g, ["← ACİL", "Hastane girişi"], "#c81e28", "#ffffff", 2.4, 1.05, 2.2, 2.25, 6.44, 0);
    for (const v of [29, 32, 35]) bush(p, 2.2, v, 0.45);
    for (let k = 0; k < 4; k++) p.push(block(5, 0.012, 0.1, 7.6, 0.012, 28.4 + k * 3.2, 0xf4f2ea));
    p.push(block(6.6, 0.01, 0.12, 8.2, 0.012, 4.6, 0xd3202a), block(6.6, 0.01, 0.12, 8.2, 0.012, 10, 0xd3202a));
    // kapının önünde bir hemşire ve bir hasta yakını
    q.folk.push(...standing({ ...lady(4), cut: "tisort", wear: "pantolon", top: 0x59b7a8, bottom: 0x59b7a8, shoe: 0xf2f2f2, turn: PI / 2 }).map((g) => g.translate(13.4, 0.02, 16.4)));
    q.folk.push(...standing({ ...gent(4), wear: "pantolon", turn: -PI / 2 + PI }).map((g) => g.translate(13.2, 0.02, 21.9)));
    q.lamps.push([[[14.5, 3.6, 17, 1], [14.5, 3.6, 21, 1], [12, 3, 7.2, 1.2]], 0xffd9a0]);
  });

  // ------------------------------------------------------------------ cami
  site("cami", 260, (p, q) => {
    const wall = 0xe2d9c5,
      trim = 0xc9bca0;
    // ana kubbe, dört yarım kubbe, köşe kuleleri
    p.push(block(20, 9, 20, 14, 4.5, 19, wall), block(20.5, 0.5, 20.5, 14, 9.1, 19, trim), block(20.3, 0.9, 20.3, 14, 0.45, 19, trim));
    p.push(block(13.4, 3, 13.4, 14, 10.7, 19, wall), block(13.8, 0.4, 13.8, 14, 12.3, 19, trim), drum(6.6, 2.4, 14, 13.4, 19, wall, 20), drum(6.85, 0.3, 14, 14.65, 19, trim, 20), dome(6.55, 14, 14.7, 19, LEAD, 0.93, 36));
    for (const [u, v] of [[14, 12], [14, 26], [7, 19], [21, 19]]) p.push(dome(4.7, u, 9.3, v, LEAD, 0.8, 24));
    for (const u of [5.6, 22.4]) for (const v of [10.6, 27.4]) p.push(drum(1.3, 2.2, u, 10.3, v, wall, 8), dome(1.4, u, 11.4, v, LEAD, 1.1, 12));
    const alem = (x, y, z, s = 1) => {
      p.push(tube(0.045 * s, 1.1 * s, x, y + 0.55 * s, z, GOLD), ball(0.17 * s, x, y + 0.25 * s, z, GOLD), ball(0.12 * s, x, y + 0.62 * s, z, GOLD));
      p.push(tint(new TorusGeometry(0.24 * s, 0.045 * s, 6, 16, PI * 1.55).rotateZ(PI * 0.725).rotateY(PI / 2).translate(x, y + 1.3 * s, z), GOLD));
    };
    alem(14, 20.7, 19, 1.5);
    // son cemaat yeri: sütunlar, kemerler, beş küçük kubbe
    p.push(block(3.9, 0.5, 18.6, 26, 5.05, 19, trim), block(4, 0.02, 19.4, 26, 0.01, 19, 0xbdb39b));
    for (const v of [10.4, 14.7, 23.3, 27.6]) p.push(tube(0.2, 4.1, 27.4, 2.1, v, 0xcfc6b2, 12), block(0.56, 0.3, 0.56, 27.4, 4.2, v, trim), block(0.6, 0.24, 0.6, 27.4, 0.14, v, trim));
    for (let k = 0; k < 5; k++) p.push(dome(1.7, 26, 5.3, 11.4 + k * 3.8, LEAD, 0.8, 18));
    for (const [v, w] of [[12.55, 3.7], [25.45, 3.7], [19, 8]]) p.push(tint(new TorusGeometry(w / 2 - 0.05, 0.24, 5, 18, PI).rotateY(PI / 2).scale(1, w > 5 ? 0.3 : 0.55, 1).translate(27.4, 3.9, v), trim));
    // taç kapı ve pencereler
    p.push(block(0.5, 6.4, 5, 24.1, 3.2, 19, 0xd2c6ac), block(0.6, 0.4, 5.4, 24.1, 6.5, 19, trim));
    arch(2.2, 2.7, 24.4, 1.45, 19, PI / 2, q.warm);
    for (const v of [11.5, 14.5, 23.5, 26.5]) arch(1.1, 1.8, 24.06, 2, v, PI / 2, q.warm);
    for (let k = 0; k < 6; k++)
      for (const [x, z, a] of [[6 + k * 3.2, 8.96, PI], [6 + k * 3.2, 29.04, 0], [3.96, 11 + k * 3.2, -PI / 2]])
        for (const y of [2.1, 6]) (arch(1.15, 1.9, x, y, z, a, k % 2 ? q.warm : q.glass), p.push(tint(new TorusGeometry(0.62, 0.07, 4, 12, PI).rotateY(a).translate(x, y + 0.95, z), trim)));
    for (let k = 0; k < 20; k++) {
      const a = (k + 0.5) * (PI / 10);
      arch(0.7, 1, 14 + 6.64 * sin(a), 13.2, 19 + 6.64 * cos(a), a, q.warm);
    }
    // minareler
    for (const v of [6.6, 31.4]) {
      const u = 25.6;
      p.push(block(2.1, 6, 2.1, u, 3, v, wall), block(2.3, 0.4, 2.3, u, 0.2, v, trim), drum(1.45, 1.6, u, 6.7, v, wall, 8, 0.92), drum(0.92, 13, u, 14, v, wall, 14, 0.86));
      p.push(drum(0.95, 0.9, u, 20.4, v, trim, 14, 1.62), tube(1.62, 0.95, u, 21.3, v, trim, 14), drum(0.7, 5.4, u, 23.4, v, wall, 14), drum(0.78, 0.35, u, 26.2, v, trim, 14), cone(0.86, 5.2, u, 28.9, v, LEAD, 14));
      alem(u, 31.3, v, 0.9);
    }
    // avlu duvarı, kapı ve şadırvan
    for (const [u0, v0, u1, v1] of [[2, 2, 36, 2.4], [2, 35.6, 36, 36], [2, 2, 2.4, 36], [35.6, 2, 36, 14.6], [35.6, 23.4, 36, 36]]) {
      const w = u1 - u0,
        d = v1 - v0;
      p.push(block(w, 1.5, d, (u0 + u1) / 2, 0.75, (v0 + v1) / 2, wall), block(w + 0.16, 0.14, d + 0.16, (u0 + u1) / 2, 1.56, (v0 + v1) / 2, trim));
    }
    for (const v of [14.8, 23.2]) p.push(block(0.8, 4.4, 0.8, 35.8, 2.2, v, wall), dome(0.55, 35.8, 4.4, v, LEAD, 1.1, 12));
    p.push(block(0.7, 0.9, 9.2, 35.8, 4.6, 19, wall), block(0.9, 0.16, 9.4, 35.8, 5.12, 19, trim));
    for (const [x, a] of [[36.17, PI / 2], [35.43, -PI / 2]]) sign(q.g, ["MERKEZ CAMİİ"], "#1f6b52", "#f6ecc8", 6.6, 0.74, x, 4.6, 19, a, { frame: "#d8b24a", face: "Georgia, serif" });
    p.push(drum(1.9, 0.14, 31, 0.07, 19, trim, 12), drum(1.15, 0.95, 31, 0.5, 19, 0xe9e3d3, 12), drum(1.25, 0.12, 31, 1.02, 19, trim, 12));
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4 + PI / 8;
      p.push(tube(0.07, 2.7, 31 + 1.75 * sin(a), 1.4, 19 + 1.75 * cos(a), 0xd8cfba, 8), tube(0.03, 0.16, 31 + 1.24 * sin(a), 0.72, 19 + 1.24 * cos(a), GOLD));
    }
    p.push(drum(2.15, 0.25, 31, 2.85, 19, trim, 16), dome(2.1, 31, 2.95, 19, LEAD, 0.62, 18));
    alem(31, 4.2, 19, 0.6);
    p.push(block(12, 0.012, 6.6, 30, 0.012, 19, 0xcabf9f));
    bench(p, 30.5, 33.9, PI);
    q.lamps.push([[6.6, 31.4].flatMap((v) => Array.from({ length: 8 }, (_, k) => [25.6 + 1.7 * sin((k * PI) / 4), 21.9, v + 1.7 * cos((k * PI) / 4), 0.55])).concat([[26, 4.4, 14.7, 1], [26, 4.4, 23.3, 1]]), 0xffc774]);
  });

  // ------------------------------------------------------------------ okul
  site("okul", 150, (p, q) => {
    p.push(block(32, 10.4, 10, 19, 5.2, 7.5, 0xe9c26b), block(32.4, 0.4, 10.4, 19, 10.5, 7.5, 0xb2452f), block(32.12, 0.9, 10.12, 19, 0.45, 7.5, 0x8f8a80), block(7, 11.6, 0.8, 19, 5.8, 12.5, 0xb2452f), block(7.6, 0.4, 1.2, 19, 11.7, 12.5, 0xf2ece0));
    for (let f = 0; f < 3; f++)
      for (let k = 0; k < 10; k++) {
        const u = 4.9 + k * 3.13,
          y = 2.2 + f * 3.2;
        if (abs(u - 19) > 3.4) (flat(2.1, 1.7, u, y, 12.53, 0, (k + f * 3) % 4 ? q.glass : q.warm), p.push(block(2.3, 0.12, 0.2, u, y - 0.95, 12.56, 0xf2ece0), block(0.07, 1.7, 0.06, u, y, 12.55, 0xf2ece0)));
        flat(2.1, 1.7, u, y, 2.47, PI, q.glass);
      }
    for (const s of [-1.9, 0, 1.9]) for (const y of [5.6, 8.4]) flat(1.3, 1.7, 19 + s, y, 12.94, 0, q.warm);
    p.push(block(5, 0.02, 1.8, 19, 0.01, 13.6, 0xb9b3a4), block(5.6, 0.25, 2, 19, 3.5, 13.4, 0xf2ece0));
    flat(3.4, 2.7, 19, 1.5, 12.95, 0, q.warm);
    sign(q.g, ["MEYDAN İLKOKULU"], "#f2ece0", "#9c2f22", 6.6, 0.95, 19, 4.3, 12.96, 0);
    // bayrak direği, saha
    p.push(tube(0.05, 7.4, 12, 3.7, 15.2, 0xd9dcdf, 8), ball(0.09, 12, 7.45, 15.2, GOLD));
    p.push(block(29.4, 0.012, 13.4, 19, 0.01, 23.4, 0x3f8a5a));
    const line = (w, d, u, v) => p.push(block(w, 0.012, d, u, 0.018, v, 0xf4f2ea));
    for (const v of [17.4, 29.4]) line(27.8, 0.1, 19, v);
    for (const u of [5.1, 19, 32.9]) line(0.1, 12, u, 23.4);
    p.push(tint(new TorusGeometry(2.1, 0.05, 3, 32).rotateX(PI / 2).scale(1, 0.1, 1).translate(19, 0.02, 23.4), 0xf4f2ea));
    for (const [u, s] of [[5.2, -1], [32.8, 1]]) {
      for (const v of [20.4, 26.4]) p.push(tube(0.055, 2.3, u, 1.15, v, 0xf7f7f2, 8));
      p.push(tint(new CylinderGeometry(0.055, 0.055, 6, 8).rotateX(PI / 2).translate(u, 2.3, 23.4), 0xf7f7f2));
      for (let k = 0; k < 9; k++) p.push(tube(0.012, 2.3, u + s * 0.9, 1.15, 20.4 + k * 0.75, 0xd8dcdc, 4));
      for (let k = 0; k < 4; k++) p.push(tint(new BoxGeometry(0.018, 0.018, 6).translate(u + s * 0.9, 0.2 + k * 0.68, 23.4), 0xd8dcdc));
      for (const v of [20.4, 26.4]) p.push(tint(new BoxGeometry(0.9, 0.03, 0.03).translate(u + s * 0.45, 2.3, v), 0xf7f7f2));
    }
    // bahçe duvarı ve kapı
    const wall = (u0, v0, u1, v1) => {
      const w = max(0.3, u1 - u0),
        d = max(0.3, v1 - v0);
      p.push(block(w, 0.7, d, (u0 + u1) / 2, 0.35, (v0 + v1) / 2, 0xd8cdb4));
      const n = Math.round(max(w, d) / 0.55);
      for (let k = 0; k <= n; k++) p.push(tube(0.02, 1, w > d ? u0 + (w * k) / n : (u0 + u1) / 2, 1.2, w > d ? (v0 + v1) / 2 : v0 + (d * k) / n, 0x2f5d8a, 4));
      p.push(block(w > d ? w : 0.05, 0.05, w > d ? 0.05 : d, (u0 + u1) / 2, 1.66, (v0 + v1) / 2, 0x2f5d8a));
    };
    wall(1.2, 1.2, 1.5, 36.8), wall(36.5, 1.2, 36.8, 36.8), wall(1.2, 36.5, 15.6, 36.8), wall(22.4, 36.5, 36.8, 36.8);
    for (const u of [15.6, 22.4]) p.push(block(0.56, 3.4, 0.56, u, 1.7, 36.6, 0xb2452f));
    p.push(block(7.4, 0.9, 0.3, 19, 3.7, 36.6, 0xf2ece0));
    for (const [z, a] of [[36.78, 0], [36.42, PI]]) sign(q.g, ["MEYDAN İLKOKULU"], "#f2ece0", "#9c2f22", 6.4, 0.72, 19, 3.7, z, a);
    bench(p, 30, 31.8, 0);
    bench(p, 8, 31.8, 0);
    q.flag = true;
    const cloth = kit.flag();
    cloth.position.set(12.05, 6.75, 15.2);
    q.g.add(cloth);
    const leather = new Mesh(new IcosahedronGeometry(0.12, 2), new MeshLambertMaterial({ map: canvasTex(128, 64, (c) => {
      c.fillStyle = "#f7f6f0";
      c.fillRect(0, 0, 128, 64);
      c.fillStyle = "#17181c";
      for (let i = 0; i < 9; i++) (c.beginPath(), c.arc(((i * 29) % 128) + 4, 10 + (i % 3) * 22, 7, 0, 7), c.fill());
    }) }));
    leather.castShadow = true;
    q.g.add(leather);
    q.live = (t, night, near) => {
      cloth.rotation.y = 0.5 + 0.12 * sin(t * 1.6);
      leather.position.set(football.x + 100, football.y, football.z + 100);
      leather.quaternion.setFromAxisAngle(axis.set(football.ax, 0, football.az), -football.spin);
    };
  });

  // ------------------------------------------------------------------ lunapark
  site("lunapark", 260, (p, q) => {
    const cx = WHEEL.x + 46,
      cz = WHEEL.z - 116,
      HUES = [0xe2473f, 0xf3b52c, 0x2f9fd0, 0x4fb56a, 0xb858a8, 0xf0742e];
    // dolabın ayakları
    p.push(block(4, 0.3, 4, cx, 0.15, cz, 0x5a6168));
    for (const s of [-1, 1])
      for (const e of [-1, 1]) {
        const l = hypot(3.6, WHEEL.y);
        p.push(tint(new CylinderGeometry(0.13, 0.2, l, 8).rotateZ(-e * Math.atan2(3.6, WHEEL.y) * -1).translate(cx + e * 1.8, WHEEL.y / 2, cz + s * 1.45), 0xf0efe8));
      }
    p.push(tint(new CylinderGeometry(0.34, 0.34, 3.4, 14).rotateX(PI / 2).translate(cx, WHEEL.y, cz), 0xd8b24a));
    const spin = new Object3D();
    spin.position.set(cx, WHEEL.y, cz);
    const w = [];
    for (const s of [-0.95, 0.95]) {
      w.push(tint(new TorusGeometry(WHEEL.r, 0.09, 6, 60).translate(0, 0, s), 0xe2473f), tint(new TorusGeometry(WHEEL.r * 0.66, 0.05, 5, 44).translate(0, 0, s), 0xf4f2ea));
      for (let k = 0; k < 12; k++) w.push(tint(new CylinderGeometry(0.045, 0.045, WHEEL.r, 5).translate(0, WHEEL.r / 2, 0).rotateZ((k * PI) / 6).translate(0, 0, s), k % 2 ? 0xf4f2ea : 0x2f9fd0));
    }
    for (let k = 0; k < 12; k++) w.push(tint(new CylinderGeometry(0.05, 0.05, 1.9, 5).rotateX(PI / 2).translate(WHEEL.r * sin((k * PI) / 6), -WHEEL.r * cos((k * PI) / 6), 0), 0xd8b24a));
    const rim = new Mesh(mergeGeometries(w), mat);
    rim.castShadow = true;
    spin.add(rim);
    q.g.add(spin);
    const cabin = mergeGeometries([
      tint(new CylinderGeometry(0.72, 0.6, 0.7, 10).translate(0, -1.55, 0), 0xffffff),
      tint(new ConeGeometry(0.86, 0.5, 10).translate(0, -0.12, 0), 0xffffff),
      ...[0, 1, 2, 3].map((k) => tube(0.03, 1.2, 0.6 * sin(k * 1.571 + 0.78), -0.75, 0.6 * cos(k * 1.571 + 0.78), 0x8a8f94, 5)),
      block(1, 0.08, 0.3, 0, -1.18, 0.38, 0x5c4630),
      block(1, 0.08, 0.3, 0, -1.18, -0.38, 0x5c4630),
    ]);
    const cabins = new InstancedMesh(cabin, mat, WHEEL.cabins);
    cabins.castShadow = true;
    cabins.frustumCulled = false;
    const tone = new Color();
    for (let k = 0; k < WHEEL.cabins; k++) cabins.setColorAt(k, tone.set(HUES[k % 6]));
    q.g.add(cabins);
    // atlıkarınca
    const ring = new Object3D(),
      r = [];
    ring.position.set(30.6, 0, 29.6);
    p.push(drum(3.5, 0.3, 30.6, 0.15, 29.6, 0xc9484f, 28));
    r.push(drum(3.3, 0.1, 0, 0.36, 0, 0xf3dfb0, 28), drum(0.6, 3.4, 0, 2, 0, 0xf4e9cf, 14), drum(0.7, 0.2, 0, 0.6, 0, GOLD, 14));
    for (let k = 0; k < 12; k++) r.push(tint(new ConeGeometry(3.5, 1.3, 2, 1, true, (k * PI) / 6, PI / 6).translate(0, 4.35, 0), k % 2 ? 0xf7f3e8 : 0xe2473f), tint(new CylinderGeometry(3.5, 3.5, 0.42, 2, 1, true, (k * PI) / 6, PI / 6).translate(0, 3.6, 0), k % 2 ? 0xe2473f : 0xf3b52c));
    r.push(ball(0.22, 0, 5.1, 0, GOLD));
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4,
        horse = [
          tint(new SphereGeometry(0.3, 10, 7).scale(0.72, 0.8, 1.5).translate(0, 0, 0), [0xf7f3ea, 0x8a5a36, 0x3a332f, 0xd9b98a][k % 4]),
          tint(new CylinderGeometry(0.1, 0.17, 0.55, 8).rotateX(-0.65).translate(0, 0.3, -0.42), [0xf7f3ea, 0x8a5a36, 0x3a332f, 0xd9b98a][k % 4]),
          tint(new SphereGeometry(0.13, 8, 6).scale(0.8, 0.85, 1.5).translate(0, 0.5, -0.66), [0xf7f3ea, 0x8a5a36, 0x3a332f, 0xd9b98a][k % 4]),
          block(0.42, 0.1, 0.42, 0, 0.25, 0.02, HUES[k % 6]),
          ...[[-0.12, -0.3], [0.12, -0.3], [-0.12, 0.3], [0.12, 0.3]].map(([x, z]) => tint(new CylinderGeometry(0.035, 0.05, 0.5, 5).rotateX(z > 0 ? 0.5 : -0.5).translate(x, -0.36, z * 1.25), 0xe9e0cf)),
          tube(0.03, 2.9, 0, 0.75, 0, GOLD, 6),
        ];
      for (const g of horse) r.push(g.rotateY(-a - PI / 2 + PI).translate(2.35 * sin(a), 1.35 + 0.18 * sin(k * 2.4), 2.35 * cos(a)));
    }
    const carousel = new Mesh(mergeGeometries(r), new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }));
    carousel.castShadow = true;
    ring.add(carousel);
    q.g.add(ring);
    // çarpışan arabalar: üstü kapalı, yanları açık pist
    p.push(block(11, 0.22, 9, 8.5, 0.11, 30.5, 0x4a4f57), block(11.6, 0.4, 9.6, 8.5, 4.2, 30.5, 0x2f5da8), block(11.7, 0.5, 9.7, 8.5, 3.86, 30.5, 0xf3b52c), block(11, 0.5, 0.2, 8.5, 0.45, 26.1, 0xe2473f), block(11, 0.5, 0.2, 8.5, 0.45, 34.9, 0xe2473f), block(0.2, 0.5, 9, 3.1, 0.45, 30.5, 0xe2473f), block(0.2, 0.5, 9, 13.9, 0.45, 30.5, 0xe2473f));
    for (const u of [3.3, 13.7]) for (const v of [26.3, 34.7]) p.push(tube(0.12, 3.8, u, 1.9, v, 0xf4f2ea, 8));
    [[5.4, 28.4, 0.7], [8.8, 30, 2.4], [11.6, 28.6, -0.5], [6.6, 32.6, 4], [11, 33, 1.6]].forEach(([u, v, a], k) => {
      const c = [tint(new SphereGeometry(0.75, 12, 6, 0, PI * 2, 0, PI / 2).scale(0.85, 0.62, 1.2).translate(0, 0.3, 0), HUES[k]), drum(0.8, 0.2, 0, 0.32, 0, 0x22252a, 14), block(0.7, 0.5, 0.12, 0, 0.8, 0.45, 0x2a2a2e), tube(0.02, 2.9, 0, 2.1, 0.62, 0x9aa0a5, 4)];
      for (const g of c) p.push(g.scale(1, 1, 1).rotateY(a).translate(u, 0.1, v));
      if (k % 2 === 0) for (const g of seated(k % 4 ? gent(k) : lady(k))) q.folk.push(g.scale(0.9, 0.9, 0.9).translate(0, 0.66, 0.12).rotateY(a).translate(u, 0.1, v));
    });
    sign(q.g, ["ÇARPIŞAN ARABALAR"], "#2f5da8", "#ffe27a", 9.4, 0.95, 8.5, 4.35, 25.64, PI, { frame: "#f3b52c" });
    // gişe ve pamuk şeker
    for (const [u, hue, text, hue2] of [[7, 0xe2473f, "GİŞE", "#e2473f"], [31, 0xe58ac0, "PAMUK ŞEKER", "#c2447a"]]) {
      p.push(drum(1.05, 1.1, u, 0.55, 8, 0xf7f3e8, 10), drum(1.12, 0.1, u, 1.12, 8, WOODY, 10));
      for (let k = 0; k < 5; k++) p.push(tube(0.05, 1.3, u + 0.95 * sin(k * 1.257), 1.8, 8 + 0.95 * cos(k * 1.257), 0xf7f3e8));
      for (let k = 0; k < 10; k++) p.push(tint(new ConeGeometry(1.5, 0.8, 2, 1, true, (k * PI) / 5, PI / 5).translate(u, 2.8, 8), k % 2 ? 0xf7f3e8 : hue));
      sign(q.g, [text], hue2, "#ffffff", 1.9, 0.42, u, 2.36, 9.32, 0, { both: 1 });
      q.folk.push(...standing({ ...(u < 9 ? gent(1) : lady(3)), turn: PI }).map((g) => g.translate(u, 0.1, 8)));
    }
    for (let k = 0; k < 6; k++) p.push(ball(0.19, 31 + 0.8 * sin(k), 1.42 + 0.1 * (k % 2), 8 + 0.8 * cos(k), k % 2 ? 0xf6b8d6 : 0xbfe3f4));
    // giriş takı
    for (const u of [14.8, 23.2]) p.push(tube(0.2, 5, u, 2.5, 0.6, 0xe2473f, 10), ball(0.32, u, 5.2, 0.6, GOLD));
    p.push(block(8.4, 1.3, 0.24, 19, 4.5, 0.6, 0x7a2f86));
    for (const [z, a] of [[0.46, PI], [0.74, 0]]) sign(q.g, ["LUNAPARK"], "#7a2f86", "#ffe27a", 8, 1.16, 19, 4.5, z, a, { frame: "#f3b52c" });
    // ışık direkleri ve ampul dizileri
    const masts = [[12.6, 14.6], [25.4, 14.6], [25.4, 21.4], [12.6, 21.4]],
      bulbs = [];
    for (const [u, v] of masts) (p.push(tube(0.08, 4.4, u, 2.2, v, 0xf4f2ea, 8), drum(0.5, 0.3, u, 0.15, v, STONE, 12)), bulbs.push([u, 4.5, v, 0.9]));
    masts.forEach(([u, v], i) => {
      const [a, b] = masts[(i + 1) % 4];
      for (let k = 0; k <= 9; k++) {
        const s = k / 9,
          y = 4.35 - 0.7 * sin(PI * s);
        p.push(ball(0.07, u + (a - u) * s, y, v + (b - v) * s, HUES[k % 6]));
        if (k) bulbs.push([u + (a - u) * s, y, v + (b - v) * s, 0.4]);
      }
    });
    for (let k = 0; k < 14; k++) bulbs.push([30.6 + 3.55 * sin(k * 0.449), 3.55, 29.6 + 3.55 * cos(k * 0.449), 0.42]);
    for (let k = 0; k < 9; k++) bulbs.push([15 + k, 5.25, 0.6, 0.45]);
    q.lamps.push([bulbs, 0xffcf7a]);
    bench(p, 16, 24.6, 0), bench(p, 22, 24.6, 0);
    const o = new Object3D();
    const rimGlow = glows(scene, Array.from({ length: 24 }, () => [0, 0, 0, 0]), 0xff9ad0);
    q.at = rimGlow;
    q.live = (t, night, near) => {
      spin.rotation.z = (t / WHEEL.turn) * PI * 2;
      for (let k = 0; k < WHEEL.cabins; k++) {
        const [x, y] = cabinAt(k, t);
        o.position.set(x + 46, y, cz);
        o.rotation.z = 0.05 * sin(t * 1.1 + k);
        o.updateMatrix();
        cabins.setMatrixAt(k, o.matrix);
      }
      cabins.instanceMatrix.needsUpdate = true;
      if (near) ring.rotation.y = -t * 0.55;
      rimGlow.visible = night > 0.02;
      if (rimGlow.visible) {
        const s = rimGlow.geometry.attributes.spot;
        for (let k = 0; k < 24; k++) {
          const a = (k / 24 + t / WHEEL.turn) * PI * 2;
          s.array.set([WHEEL.x + WHEEL.r * sin(a), G + WHEEL.y - WHEEL.r * cos(a), WHEEL.z - 1, 0.75], k * 4);
        }
        s.needsUpdate = true;
        rimGlow.material.uniforms.power.value = night * (0.7 + 0.3 * sin(t * 4));
      }
    };
  });

  // ------------------------------------------------------------------ pazar
  site("pazar", 130, (p, q) => {
    const cloth = [0xd8433a, 0x2f7fb8, 0x3f9a5a, 0xe9a62c],
      fruit = [0xd63a2c, 0xf08a24, 0xf2cf3a, 0x5fa33f, 0x7a2f6a, 0xb8d04a];
    let n = 0;
    for (const u of [6, 13, 25, 32])
      for (const v0 of [5, 21]) {
        n++;
        p.push(block(2.7, 0.12, 9.8, u, 0.82, v0 + 5, WOODY));
        for (const s of [-1, 1]) p.push(block(0.06, 0.75, 9.8, u + s * 1.36, 0.45, v0 + 5, [0x3d6b52, 0x8a4a34, 0x3a5a7c, 0x7c6a3a][n % 4]));
        for (const s of [-1.4, 1.4]) for (const v of [0.1, 5, 9.9]) p.push(tube(0.04, 2.7, u + s, 1.35, v0 + v, 0xb9bec2));
        for (let k = 0; k < 10; k++)
          for (const s of [-1, 1]) p.push(tint(new BoxGeometry(1.95, 0.04, 1).rotateZ(s * -0.24).translate(u + s * 0.92, 2.86, v0 + 0.5 + k), k % 2 ? 0xf6f2e6 : cloth[n % 4]));
        // kasalar dolusu sebze meyve
        for (let k = 0; k < 7; k++)
          for (const s of [-0.68, 0.68]) {
            const hue = fruit[(k + n + (s > 0 ? 3 : 0)) % 6],
              z = v0 + 0.95 + k * 1.33;
            p.push(block(1.1, 0.16, 1.05, u + s, 0.96, z, 0xb98a55));
            for (let j = 0; j < 7; j++) p.push(ball(hue === 0x5fa33f ? 0.19 : 0.14, u + s + 0.3 * sin(j * 2.4 + k), 1.08 + (j % 3) * 0.07, z + 0.3 * cos(j * 2.4 + n), hue, 1, 0.92, 1));
          }
        const who = n % 2 ? { ...gent(n), wear: "pantolon" } : { ...lady(n), wear: n % 4 ? "etek" : "sort", bottom: [0x2f5d8a, 0xd8c9a8][(n >> 1) % 2] };
        // satıcı tezgâhın ucunda durur
        q.folk.push(...standing({ ...who, turn: v0 < 12 ? PI : 0, arms: n % 3 ? "bel" : "one" }).map((g) => g.translate(u, 0, v0 < 12 ? 15.5 : 20.5)));
      }
    for (const u of [15.4, 22.6]) p.push(tube(0.12, 4.4, u, 2.2, 0.7, 0x7c5a34, 8));
    p.push(block(7.6, 1.1, 0.2, 19, 4.2, 0.7, 0x7c5a34));
    for (const [z, a] of [[0.58, PI], [0.82, 0]]) sign(q.g, ["PAZAR YERİ"], "#f3e6c4", "#9c4a16", 7.2, 0.94, 19, 4.2, z, a);
    // karpuz yığını
    for (let k = 0; k < 14; k++) p.push(ball(0.24, 19 + 0.42 * ((k % 5) - 2), 0.24 + (k > 9 ? 0.36 : 0), 34.6 + 0.42 * (Math.floor(k / 5) % 2), k % 2 ? 0x2f6b34 : 0x3f8040, 1.1, 1, 1));
    q.lamps.push([[6, 13, 25, 32].flatMap((u) => [8, 12, 24, 28].map((v) => [u, 2.5, v, 0.9])), 0xffd694]);
  });

  // ------------------------------------------------------------------ düğün salonu
  site("dugun", 150, (p, q) => {
    p.push(block(28, 6.4, 16, 19, 3.2, 28, 0xf0e4d8), block(28.6, 0.5, 16.6, 19, 6.6, 28, 0xc9a24e), block(28.2, 0.6, 16.2, 19, 0.3, 28, 0xb9a48c), block(12, 1.6, 0.6, 19, 7.4, 20.2, 0xf7efe6));
    for (const u of [13.6, 16.4, 21.6, 24.4]) p.push(tube(0.3, 5.6, u, 2.9, 19.75, 0xfaf5ee, 14), block(0.8, 0.24, 0.8, u, 0.2, 19.75, 0xd9c8ae), block(0.8, 0.24, 0.8, u, 5.7, 19.75, 0xd9c8ae));
    p.push(block(12.4, 0.5, 1.6, 19, 6, 19.7, 0xf7efe6));
    arch(3.6, 2.8, 19, 1.7, 19.97, PI, q.warm);
    for (const u of [7, 10.2, 27.8, 31]) arch(1.6, 2.4, u, 2.6, 19.97, PI, q.warm);
    for (const v of [23, 26.4, 29.8, 33.2]) (arch(1.6, 2.4, 4.97, 2.6, v, -PI / 2, q.warm), arch(1.6, 2.4, 33.03, 2.6, v, PI / 2, q.warm));
    sign(q.g, ["GÜLLÜ DÜĞÜN SALONU"], "#8c2448", "#ffe9c4", 11.4, 1.36, 19, 7.4, 19.86, PI, { frame: "#d8b24a", face: "Georgia, serif" });
    // bahçe: pist, çit, güllü kemer
    p.push(block(17, 0.014, 6.4, 19, 0.012, 15.4, 0xb98a62));
    for (let k = 0; k < 8; k++) p.push(block(0.05, 0.016, 6.4, 11.5 + k * 2.14, 0.014, 15.4, 0x8d6240));
    for (const [u0, v0, u1, v1] of [[1.2, 0.8, 14, 1.1], [24, 0.8, 36.8, 1.1], [1.2, 0.8, 1.5, 36.8], [36.5, 0.8, 36.8, 36.8]]) p.push(block(max(0.5, u1 - u0), 1.1, max(0.5, v1 - v0), (u0 + u1) / 2, 0.55, (v0 + v1) / 2, 0x3f6b34));
    for (const u of [14, 24]) (p.push(tube(0.14, 3.6, u, 1.8, 1, 0xfaf5ee, 10)), bush(p, u, 1, 0.35));
    for (let k = 0; k <= 26; k++) {
      const a = (k / 26) * PI,
        x = 19 - 5 * cos(a),
        y = 3.3 + 1.7 * sin(a);
      p.push(ball(0.24, x, y, 1, 0x4a7a3c), ball(0.13, x + 0.1 * sin(k * 3), y + 0.1 * cos(k * 5), 0.8, k % 2 ? 0xe8526a : 0xf7dfe4), ball(0.13, x - 0.1 * sin(k * 3), y, 1.2, k % 2 ? 0xf7dfe4 : 0xe8526a));
    }
    // masalar ve davetliler
    [[7, 7], [7, 14], [31, 7], [31, 14]].forEach(([u, v], n) => {
      p.push(drum(0.72, 0.74, u, 0.37, v, 0xfbf7f0, 18, 0.74), drum(0.76, 0.03, u, 0.76, v, 0xffffff, 18), tube(0.05, 0.24, u, 0.88, v, 0xd8b24a, 8), ball(0.13, u, 1.06, v, 0xe8526a));
      for (let k = 0; k < 4; k++) {
        const a = k * 1.571 + 0.4 + n,
          x = u + 1.02 * sin(a),
          z = v + 1.02 * cos(a);
        p.push(block(0.4, 0.06, 0.4, 0, 0.44, 0, 0xf4efe6).rotateY(a).translate(x, 0, z), block(0.4, 0.5, 0.05, 0, 0.72, 0.2, 0xf4efe6).rotateY(a).translate(x, 0, z), block(0.3, 0.44, 0.3, 0, 0.22, 0, 0xc9b48c).rotateY(a).translate(x, 0, z));
        if ((k + n) % 4) {
          const o = k % 2 ? { ...lady(k + n * 3), top: [0x7a1f3d, 0x0f6b5c, 0x24386e, 0xb8862c][(k + n) % 4], bottom: 0x33202c, style: ["topuz", "dalga", "uzun"][(k + n) % 3], shades: 0 } : { ...gent(k + n), cut: "gomlek", top: 0x23262f, shades: 0 };
          q.folk.push(...seated(o).map((g) => g.translate(0, 0.52, 0).rotateY(a).translate(x, 0, z)));
        }
      }
    });
    // halay: gelin ile damat ortada
    const GOWN = [0x7a1f3d, 0x0f6b5c, 0x24386e, 0xb8862c, 0x6a2f7a, 0xb23a4a],
      line = [];
    for (let k = 0; k < 9; k++) {
      const girl = k % 2 === 0,
        o = k === 4 ? { ...lady(1), hair: 0x3a2418, style: "topuz", shades: 0, wear: "gece", top: 0xfcfaf4, belt: 0xe9dcc0 } : k === 5 ? { ...gent(0), wear: "takim", top: 0x15171c, bottom: 0x15171c } : girl ? { ...lady(k + 2), style: ["dalga", "uzun", "topuz", "kuyruk"][(k >> 1) % 4], shades: 0, wear: "gece", top: GOWN[k % 6] } : { ...gent(k), cut: "gomlek", wear: k % 3 ? "takim" : "pantolon", top: k % 3 ? 0x2b3448 : 0xf4f1ea, bottom: 0x22262e, shades: 0 };
      const m = new Mesh(mergeGeometries(standing(o).map((g) => (g.deleteAttribute("uv"), g.index ? g.toNonIndexed() : g))), mat);
      m.castShadow = true;
      q.g.add(m);
      line.push(m);
    }
    q.live = (t, night, near) => {
      for (const m of line) m.visible = near;
      if (!near) return;
      // iki adım ileri, bir adım geri: hepsi aynı anda
      const beat = t * 1.75,
        sway = 0.32 * sin(beat * 0.5) + 0.14 * sin(beat);
      line.forEach((m, k) => {
        m.position.set(16.2 + k * 0.7 + sway, 0.012 + 0.055 * abs(sin(beat * PI * 0.5)), 17.7 + 0.12 * sin(beat));
        m.rotation.set(-0.05 * sin(beat), 0, 0.03 * sin(beat * 0.5 + k * 0.1));
      });
    };
    const bulbs = [];
    for (const [a, b] of [[[7, 7], [31, 7]], [[7, 14], [31, 14]]])
      for (let k = 0; k <= 16; k++) {
        const s = k / 16,
          y = 3.9 - 0.8 * sin(PI * ((s * 2) % 1));
        bulbs.push([a[0] + (b[0] - a[0]) * s, y, a[1], 0.5]);
        p.push(ball(0.05, a[0] + (b[0] - a[0]) * s, y, a[1], 0xffe6b0));
      }
    for (const v of [7, 14]) for (const u of [5.4, 19, 32.6]) p.push(tube(0.04, 4, u, 2, v, 0xfaf5ee));
    q.lamps.push([bulbs, 0xffd79a]);
  });

  // ------------------------------------------------------------------ benzinlik
  site("benzinlik", 150, (p, q) => {
    p.push(block(25, 0.014, 36, 13, 0.01, 19, 0x5b5d60));
    p.push(block(13, 0.8, 22, 14, 5.4, 19, 0xf4f3ee), block(13.2, 0.5, 22.2, 14, 5.4, 19, 0x1f6fb8), block(12.6, 0.06, 21.6, 14, 4.98, 19, 0xffffff));
    for (const u of [10, 18]) for (const v of [9.6, 28.4]) p.push(tube(0.17, 5, u, 2.5, v, 0xd9dcdf, 10));
    for (const v of [13, 25]) {
      p.push(block(1.7, 0.2, 4.2, 10, 0.1, v, 0xe9c23a));
      for (const s of [-0.85, 0.85]) {
        p.push(block(0.72, 1.7, 0.95, 10, 1.05, v + s, 0xf4f3ee), block(0.76, 0.42, 0.99, 10, 1.72, v + s, 0x1f6fb8), block(0.78, 0.3, 0.5, 10, 1.2, v + s, 0x1d2126));
        for (const e of [-1, 1]) p.push(tint(new TorusGeometry(0.26, 0.022, 5, 12, PI).rotateY(PI / 2).rotateX(PI).translate(10 + e * 0.4, 0.95, v + s), 0x16181b), block(0.07, 0.22, 0.09, 10 + e * 0.41, 1.0, v + s + 0.26, 0xd3202a));
      }
    }
    p.push(block(10, 4.2, 26, 31, 2.1, 19, 0xf0ede4), block(10.3, 0.7, 26.3, 31, 4.3, 19, 0x1f6fb8));
    flat(8, 2.6, 25.97, 1.6, 12, -PI / 2, q.warm);
    for (let k = 0; k < 5; k++) p.push(block(0.06, 2.6, 0.08, 25.95, 1.6, 8 + k * 2, 0xd9dcdf));
    p.push(block(0.1, 3.4, 5.4, 25.98, 1.7, 26, 0x2a2e33), block(0.16, 0.3, 5.8, 25.96, 3.5, 26, 0xe9c23a));
    for (let k = 0; k < 6; k++) p.push(block(0.12, 2.8, 0.5, 25.9, 1.7, 23.9 + k * 0.84, k % 2 ? 0x2f9fd0 : 0x1f6fb8));
    sign(q.g, ["MARKET"], "#1f6fb8", "#ffffff", 4.6, 0.62, 25.8, 4.3, 12, -PI / 2);
    sign(q.g, ["OTO YIKAMA"], "#1f6fb8", "#ffe27a", 6, 0.62, 25.8, 4.3, 26, -PI / 2);
    for (const [x, a] of [[7.36, -PI / 2], [20.64, PI / 2]]) sign(q.g, ["MAHALLE PETROL"], "#1f6fb8", "#ffffff", 13, 0.78, x, 5.42, 19, a);
    // fiyat direği
    p.push(block(0.4, 5.6, 1.9, 1.6, 2.8, 3, 0x1f6fb8));
    for (const [x, a] of [[1.38, -PI / 2], [1.82, PI / 2]])
      sign(q.g, ["PETROL"], "#ffffff", "#1f6fb8", 1.7, 3.4, x, 3.7, 3, a, { draw: (c, W, H) => {
        c.fillStyle = "#1f6fb8";
        c.fillRect(0, 0, W, H);
        ["MAHALLE", "PETROL", "Benzin 43,90", "Motorin 44,20", "LPG 23,10"].forEach((t, i) => ((c.fillStyle = i < 2 ? "#ffe27a" : "#ffffff"), (c.font = `bold ${i < 2 ? 34 : 24}px sans-serif`), c.fillText(t, W / 2, H * (0.12 + i * 0.18), W * 0.9)));
      } });
    q.folk.push(...standing({ style: "kep", capHue: 0x1f6fb8, top: 0x1f6fb8, bottom: 0x2a2e33, turn: PI / 2 }).map((g) => g.translate(10, 0.2, 13)));
    q.lamps.push([[[12, 4.9, 13, 1.7], [12, 4.9, 25, 1.7], [16.5, 4.9, 19, 1.7], [25.4, 3.2, 12, 1.4]], 0xe8f2ff]);
  });

  // ------------------------------------------------------------------ zeytinlik ve koru
  site("zeytinlik", 110, (p, q) => {
    p.push(block(37, 0.02, 37, 19, 0.012, 19, 0x86975c), drum(4.6, 0.03, 19, 0.014, 19, 0xcabf9f, 30), block(37.4, 0.03, 2, 19, 0.014, 19, 0xcabf9f), block(2, 0.03, 37.4, 19, 0.014, 19, 0xcabf9f));
    p.push(tint(new TorusGeometry(3.4, 0.24, 6, 36).rotateX(PI / 2).scale(1, 1.5, 1).translate(19, 0.22, 19), STONE), drum(3.3, 0.05, 19, 0.3, 19, 0x3f7f96, 32), drum(0.5, 1, 19, 0.5, 19, STONE, 12, 0.3), drum(1, 0.14, 19, 1.05, 19, STONE, 18, 1.1), drum(0.95, 0.03, 19, 1.13, 19, 0x6fa9bb, 18));
    bench(p, 12, 14.6, -1.1), bench(p, 26, 23.4, 2);
    for (let k = 0; k < 40; k++) p.push(ball(0.05 + (k % 3) * 0.02, 2 + ((k * 47) % 34), 0.07, 2 + ((k * 71) % 34), [0xf3d25a, 0xf7f3ea, 0xd8455f][k % 3]));
    const drops = Array.from({ length: 18 }, (_, k) => {
      const m = new Mesh(new SphereGeometry(0.045, 6, 4), new MeshBasicMaterial({ color: 0xdff3fb, transparent: true, opacity: 0.75 }));
      q.g.add(m);
      return m;
    });
    q.live = (t, night, near) =>
      drops.forEach((m, k) => {
        m.visible = near;
        const f = (t * 0.8 + k / 18) % 1,
          a = k * 2.4;
        m.position.set(19 + 1.9 * f * sin(a), 1.15 + 3.4 * f - 4.2 * f * f, 19 + 1.9 * f * cos(a));
      });
    sign(q.g, ["ZEYTİNLİK PARKI"], "#4f6b34", "#f6ecc8", 3.4, 0.6, 37.3, 1.5, 21.6, PI / 2, { both: 1 });
    for (const v of [20.1, 23.1]) p.push(tube(0.05, 1.8, 37.3, 0.9, v, WOODY));
  });
  site("koru", 110, (p, q) => {
    p.push(block(37, 0.02, 37, 19, 0.012, 19, 0x5f7a45), block(37.4, 0.03, 3, 19, 0.014, 19, 0xb59d74));
    for (const u of [10, 28]) p.push(block(1.7, 0.08, 0.8, u, 0.74, 19, WOODY), block(1.7, 0.06, 0.3, u, 0.44, 18.2, WOODY), block(1.7, 0.06, 0.3, u, 0.44, 19.8, WOODY), block(0.1, 0.74, 1.5, u - 0.6, 0.37, 19, 0x6d4e30), block(0.1, 0.74, 1.5, u + 0.6, 0.37, 19, 0x6d4e30));
    for (let k = 0; k < 44; k++) p.push(ball(0.1 + (k % 4) * 0.05, 1.5 + ((k * 43) % 35), 0.08, 1.5 + ((k * 67) % 35), [0x4d6b34, 0x6a8a48, 0x7c8a50][k % 3], 1.4, 0.8, 1.2));
    for (const [u, r] of [[0.9, -PI / 2]]) sign(q.g, ["KORU"], "#4f6b34", "#f6ecc8", 2, 0.6, u, 1.5, 22, r, { both: 1 });
    for (const v of [21.2, 22.8]) p.push(tube(0.05, 1.8, 0.9, 0.9, v, WOODY));
  });

  // ------------------------------------------------------------------ taksi durağı
  site("taksi", 120, (p, q) => {
    const { x, z } = TAXI,
      y = 0.066;
    p.push(block(3.2, 0.9, 2.6, x, y + 0.45, z, 0xf1b91e), block(3.3, 0.12, 2.7, x, y + 0.95, z, 0x1a1b1f), block(3.7, 0.2, 3.1, x, y + 2.75, z, 0x1a1b1f));
    for (const s of [-1.5, 1.5]) for (const e of [-1.2, 1.2]) p.push(block(0.12, 1.8, 0.12, x + s, y + 1.8, z + e, 0x1a1b1f));
    for (const [w, a, dx, dz] of [[3, 0, 0, 1.25], [3, PI, 0, -1.25], [2.4, PI / 2, 1.55, 0], [2.4, -PI / 2, -1.55, 0]]) flat(w, 1.7, x + dx, y + 1.85, z + dz, a, q.warm);
    for (let k = 0; k < 13; k++) p.push(block(0.05, 0.16, 0.2, x + 1.63, y + 0.7, z - 1.2 + k * 0.2, k % 2 ? 0x1a1b1f : 0xf6f4ea));
    for (const [dx, a] of [[1.88, PI / 2], [-1.88, -PI / 2]]) sign(q.g, ["TAKSİ DURAĞI"], "#f1b91e", "#1a1b1f", 3, 0.6, x + dx, y + 3.15, z, a, { frame: "#1a1b1f" });
    for (const [dz, a] of [[1.58, 0], [-1.58, PI]]) sign(q.g, ["TAKSİ DURAĞI"], "#f1b91e", "#1a1b1f", 3.6, 0.6, x, y + 3.15, z + dz, a, { frame: "#1a1b1f" });
    p.push(block(3.72, 0.62, 3.12, x, y + 3.15, z, 0xf1b91e));
    bench(p, x, 38, PI);
    // "T" işareti çatıda durur, yazının önüne geçmez
    p.push(tube(0.045, 0.5, x, y + 3.65, z, 0x5c646a, 8));
    for (const a of [0, PI / 2, PI, -PI / 2]) sign(q.g, ["T"], "#f1b91e", "#1a1b1f", 0.8, 0.8, x + 0.07 * sin(a), y + 4.2, z + 0.07 * cos(a), a, { frame: "#1a1b1f" });
    q.folk.push(...seated({ ...gent(4), drive: 0 }).map((g) => g.rotateY(PI).translate(x + 0.35, y + 0.5, 38)));
    q.lamps.push([[[x + 1.6, 2.7, z, 1.6]], 0xffe29a]);
  });

  // ------------------------------------------------------------------ modifiye çardakları ve motor galerisi
  BRANCHES.forEach((s, n) =>
    site("usta" + n, 130, (p, q) => {
      const { w, d, h } = SHED,
        hue = s.of === 3 ? 0x1f5f9a : 0xc4551a,
        add = (g) => p.push(g.rotateY(-s.a)),
        put = (u, v) => [u * cos(s.a) - v * sin(s.a), u * sin(s.a) + v * cos(s.a)],
        board = (text, y, v, a, width, tall) => sign(q.g, text, s.of === 3 ? "#1f5f9a" : "#1b1d22", s.of === 3 ? "#ffffff" : "#ffb020", width, tall, put(0, v)[0], y, put(0, v)[1], a - s.a);
      // zemin, arka duvar, direkler, çatı ve alınlık
      (add(block(2 * w, 0.05, 2 * d, 0, 0.03, 0, 0x6d7276)), add(block(2 * w, h, 0.24, 0, h / 2, d, 0xd8d3c6)), add(block(2 * w, 0.5, 0.26, 0, 0.25, d, hue)));
      for (const e of [-1, 1]) (add(tube(0.07, h, e * (w - 0.1), h / 2, 0.1 - d, IRON, 8)), add(block(0.08, 0.05, 2 * d - 0.6, e * (w - 0.5), 0.07, 0, 0xf1b91e)));
      (add(block(2 * w + 0.5, 0.16, 2 * d + 0.5, 0, h + 0.08, 0, 0x3a3f45)), add(block(2 * w + 0.5, 0.75, 0.12, 0, h + 0.3, -d - 0.2, hue)));
      board([s.of === 3 ? "MOTOR GALERİSİ" : "MODİFİYE"], h + 0.3, -d - 0.27, PI, 4.6, 0.62);
      board(s.of === 3 ? ["Yarış motorları", "240 · 245 · 250"] : ["Motor · Turbo · Nitro", "Jant · Neon · Egzoz"], 1.75, d - 0.13, PI, 3.4, 1.1);
      // lastik kulesi, takım dolabı, bidon
      if (s.of === 2) {
        for (let k = 0; k < 5; k++) add(tint(new TorusGeometry(0.27, 0.1, 6, 16).rotateX(PI / 2).translate(-w + 0.55, 0.12 + k * 0.19, d - 0.6), k % 2 ? 0x1b1c1f : 0x2a2b30));
        (add(block(0.8, 0.95, 0.45, w - 0.7, 0.5, d - 0.45, 0xb3242c)), add(block(0.84, 0.05, 0.5, w - 0.7, 1, d - 0.45, IRON)));
        for (let k = 0; k < 4; k++) add(block(0.7, 0.02, 0.02, w - 0.7, 0.25 + k * 0.2, d - 0.69, 0xe8e4da));
      } else for (const e of [-1, 1]) (add(block(1.1, 0.9, 0.5, e * 1.7, 0.46, d - 0.6, 0xf3efe4)), add(block(1.16, 0.05, 0.56, e * 1.7, 0.93, d - 0.6, IRON)));
      const [u, v] = put(0.9, d - 0.75);
      q.folk.push(...standing({ ...gent(2 + n), top: s.of === 3 ? 0xf2f2f2 : 0x2b4a7a, bottom: 0x23262b, arms: "bel", turn: -s.a }).map((g) => g.translate(u, 0.05, v)));
      q.lamps.push([[[...((l) => [l[0], h - 0.2, l[1]])(put(0, 0)), 2.2]], 0xffe29a]);
    }, [s.x, groundAt(s.x, s.z) + 0.01, s.z]),
  );

  // ------------------------------------------------------------------ sahil
  const swatch = new Object3D(); // yerin altında duran malzeme örnekleri
  swatch.position.y = -300;
  swatch.add(...farSites({ site, sign, bench, bush, dome, cone, drum, ball, arch, flat, canvasTex, mergeGeometries, kit, G }));
  swatch.add(...countrySites({ site, sign, dome, cone, drum, ball, arch, flat, kit }));
  newSites({ site, sign, bench, bush, dome, drum, ball, flat });
  scene.add(swatch);
  const W = 2 * EDGE + 70,
    grain = canvasTex(256, 256, (c) => {
      c.fillStyle = "#ffffff";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 5200; i++) {
        const v = 200 + ((i * 7919) % 55);
        c.fillStyle = `rgba(${v},${v - 12},${v - 34},.55)`;
        c.fillRect((i * 6151) % 256, (i * 3571) % 256, 1 + (i % 2), 1);
      }
      for (let i = 0; i < 26; i++) {
        c.fillStyle = "rgba(150,126,92,.10)";
        c.beginPath();
        c.ellipse((i * 97) % 256, (i * 61) % 256, 10 + (i % 5) * 4, 4, i, 0, 7);
        c.fill();
      }
    });
  grain.wrapS = grain.wrapT = RepeatWrapping;
  /** Kumsal: iki kıyıda da kordondan suyun altına iner. */
  const sandMat = new MeshLambertMaterial({ map: grain, vertexColors: true }),
    beach = (far) => {
      const sand = new PlaneGeometry(W, 34, 1, 34).rotateX(-PI / 2).translate(0, 0, far ? 2 * MIDSEA - QUAY - 17 : QUAY + 17),
        at = sand.attributes.position,
        hue = new Float32Array(at.count * 3),
        dry = new Color(0xe6cf9e),
        damp = new Color(0xa98c5e),
        tone = new Color();
      for (let i = 0; i < at.count; i++) {
        const z = at.getZ(i),
          out = far ? 2 * MIDSEA - z : z;
        at.setY(i, groundAt(0, z));
        tone.copy(dry).lerp(damp, max(0, min(1, (out - WATERLINE + 3.4) / 2.6)));
        hue.set([tone.r, tone.g, tone.b], i * 3);
        sand.attributes.uv.setXY(i, at.getX(i) / 5, z / 5);
      }
      sand.setAttribute("color", new BufferAttribute(hue, 3));
      sand.computeVertexNormals();
      const m = new Mesh(sand, sandMat);
      m.receiveShadow = true;
      return m;
    };
  // kordon taşları: dalgalı İzmir deseni
  const paving = canvasTex(256, 256, (c) => {
    c.fillStyle = "#d8cdb9";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#6f7f8c";
    for (let r = 0; r < 4; r++) {
      c.beginPath();
      for (let i = 0; i <= 256; i += 4) c.lineTo(i, r * 64 + 20 + 13 * sin((i / 256) * PI * 2));
      for (let i = 256; i >= 0; i -= 4) c.lineTo(i, r * 64 + 44 + 13 * sin((i / 256) * PI * 2));
      c.fill();
    }
    c.fillStyle = "rgba(60,50,40,.16)";
    for (let i = 0; i < 256; i += 16) (c.fillRect(i, 0, 1, 256), c.fillRect(0, i, 256, 1));
  });
  paving.wrapS = paving.wrapT = RepeatWrapping;
  // kordon, köprünün yolunun geçtiği yerde açıktır
  const GAP = [BRIDGE.x - 6.7, BRIDGE.x + 6.7],
    STRIPS = [[-EDGE - 2, GAP[0]], [GAP[1], EDGE + 2]],
    walkMat = new MeshLambertMaterial({ map: paving }),
    promenade = (far) => {
      const list = STRIPS.map(([a, b]) => {
        const g = new PlaneGeometry(b - a, QUAY - PAVED).rotateX(-PI / 2).translate((a + b) / 2, G, far ? 2 * MIDSEA - (QUAY + PAVED) / 2 : (QUAY + PAVED) / 2);
        for (let i = 0; i < 4; i++) g.attributes.uv.setXY(i, g.attributes.position.getX(i) / 4.4, -g.attributes.position.getZ(i) / 4.4);
        return g.toNonIndexed();
      });
      const m = new Mesh(mergeGeometries(list), walkMat);
      m.receiveShadow = true;
      return m;
    };
  const near = [beach(false), promenade(false)],
    over = [beach(true), promenade(true)],
    sea = new Mesh(new PlaneGeometry(1900, 2 * (MIDSEA - WATERLINE + 3), 1, 1).rotateX(-PI / 2).translate(0, SEA_LEVEL, MIDSEA), seaLook(new MeshLambertMaterial({ color: 0x2f7f98 })));
  scene.add(...near, ...over, sea);
  /** Kordonun iki kenar taşı, köprünün geçtiği yer hariç. */
  const curbs = (p, far) => {
    for (const [a, b] of STRIPS) for (const [h, d, y, v, hex] of [[0.26, 0.34, 0.05, QUAY - 0.1, 0xf1ece0], [0.2, 0.26, 0.06, PAVED - 0.05, 0xe9ddc6]]) p.push(block(b - a, h, d, (a + b) / 2, y, far ? 2 * MIDSEA - v : v, hex));
  };
  site("karsi", 1e4, (p, q) => {
    curbs(p, true);
    farShore(p, q, { drum, ball, sign });
  });
  site("sahil", 1e4, (p, q) => {
    curbs(p, false);
    // iki uçta kayalık mendirek
    for (const s of [-1, 1])
      for (let k = 0; k < 46; k++) p.push(ball(0.9 + ((k * 37) % 10) / 12, s * (EDGE + 1.6 + ((k * 53) % 24) / 10), -0.25 + ((k * 29) % 10) / 14, 176.4 + k * 1.15, [0x8d8a80, 0x77756d, 0xa09a8c][k % 3], 1.2, 0.8, 1));
    // iskele
    const { x, z0, z1, w } = BEACH.pier;
    for (let z = z0 + 1; z < z1; z += 0.42) p.push(block(w * 2, 0.07, 0.38, x, 0.385, z, [0x9a7448, 0x8d6740, 0xa57f52][Math.round(z * 2.4) % 3]));
    p.push(tint(new BoxGeometry(w * 2, 0.07, 1.1).rotateX(-0.28).translate(x, 0.24, z0 + 0.5), 0x8d6740));
    for (let z = z0 + 1.6; z <= z1; z += 4.2)
      for (const s of [-1, 1]) p.push(tube(0.13, 2.8, x + s * (w - 0.02), 0.2, z, 0x6d4e30, 8), block(0.05, 0.05, 4.2, x + s * (w - 0.02), 1.32, min(z + 2.1, z1 - 1.6), 0xc9b48c));
    // büfe
    p.push(block(6.4, 1.1, 3.2, 0, 0.67, 171.8, 0xf4efe4), block(6.6, 0.1, 3.4, 0, 1.24, 171.8, WOODY), block(6.4, 1.7, 0.16, 0, 2.05, 173.3, 0x2f9fb0), block(7.6, 0.16, 4.4, 0, 3, 171.6, 0xf4efe4));
    for (const u of [-3.1, 3.1]) for (const v of [170.4, 173.2]) p.push(tube(0.07, 1.8, u, 2.1, v, 0xf4efe4));
    for (let k = 0; k < 19; k++) p.push(block(0.4, 0.34, 0.05, -3.6 + k * 0.4, 2.8, 169.4, k % 2 ? 0xf4efe4 : 0x2f9fb0));
    sign(q.g, ["SAHİL BÜFESİ"], "#2f9fb0", "#ffffff", 5.4, 0.72, 0, 3.5, 169.5, PI, { frame: "#ffe27a" });
    sign(q.g, ["SAHİL BÜFESİ"], "#2f9fb0", "#ffffff", 5.4, 0.72, 0, 3.5, 173.86, 0, { frame: "#ffe27a" });
    p.push(block(5.6, 0.8, 0.12, 0, 3.5, 169.6, 0x2f9fb0), block(5.6, 0.8, 0.12, 0, 3.5, 173.76, 0x2f9fb0));
    for (let k = 0; k < 6; k++) p.push(cone(0.08, 0.26, -2 + k * 0.42, 1.43, 170.6, 0xd9a35a, 8), ball(0.1, -2 + k * 0.42, 1.6, 170.6, [0xf7e3c0, 0xe58ac0, 0x8a5a36][k % 3]));
    q.folk.push(...standing({ ...lady(3), wear: "sort", bottom: 0xf4f2ec, top: 0x2f9fb0, turn: 0 }).map((g) => g.translate(0.9, G, 171.6)));
    // palmiyeler, şemsiyeler, şezlonglar
    for (const [x, z] of BEACH.palms) {
      const h = 4.6 + ((x * x) % 7) * 0.18;
      for (let k = 0; k < 6; k++) p.push(tint(new CylinderGeometry(0.15 - k * 0.008, 0.19 - k * 0.008, h / 6 + 0.02, 8).translate(x + 0.02 * k * k, G + (h / 6) * (k + 0.5), z), k % 2 ? 0x8a6a48 : 0x7a5c3e));
      for (let k = 0; k < 11; k++) {
        const a = k * 0.571 + x;
        for (let j = 0; j < 4; j++) p.push(tint(new BoxGeometry(0.34 - j * 0.07, 0.03, 0.78).rotateX(0.25 - j * -0.34 - 0.5).translate(0, 0.28 + [0.02, 0.06, -0.12, -0.5][j], 0.4 + j * 0.62).rotateY(a).translate(x + 0.5, G + h, z), [0x3f7a3a, 0x4d8a44, 0x5b9a4c, 0x6da656][j]));
      }
    }
    BEACH.shades.forEach(([x, z], n) => {
      const y = groundAt(x, z);
      p.push(tube(0.035, 2.3, x, y + 1.15, z, 0xf4efe4));
      for (let k = 0; k < 8; k++) p.push(tint(new ConeGeometry(1.5, 0.55, 2, 1, true, (k * PI) / 4, PI / 4).translate(x, y + 2.25, z), k % 2 ? 0xf7f3e8 : [0xe2473f, 0x2f9fd0, 0xf3b52c, 0x3f9a5a][n % 4]));
      for (const s of [-0.95, 0.95]) {
        p.push(tint(new BoxGeometry(0.62, 0.07, 1.25).translate(x + s, y + 0.32, z + 0.25), 0xfbf7ee), tint(new BoxGeometry(0.62, 0.07, 0.72).rotateX(0.62).translate(x + s, y + 0.52, z - 0.62), 0xfbf7ee), tint(new BoxGeometry(0.56, 0.05, 1.1).translate(x + s, y + 0.38, z + 0.25), [0x7fc4d0, 0xf0b8a0, 0xf3e08a][(n + (s > 0)) % 3]));
        for (const e of [-0.2, 0.75]) p.push(block(0.5, 0.3, 0.05, x + s, y + 0.15, z + e, 0xd9d2c0));
      }
      // oturanlar denize bakar
      if (n % 2 === 0) q.folk.push(...seated({ ...(n % 4 ? gent(n) : lady(n)), bottom: n % 4 ? 0x2f5d8a : 0xd8c9a8 }).map((g) => g.rotateY(PI).translate(x + 0.95, y + 0.42, z + 0.05)));
    });
    // iskelenin ucunda balıkçılar
    BEACH.fishers.forEach(([x, z], k) => {
      const s = x > BEACH.pier.x ? -PI / 2 : PI / 2;
      q.folk.push(...standing({ ...gent(k + 2), arms: "one", wear: k ? "sort" : "pantolon", bottom: 0x4a5a48, turn: s }).map((g) => g.translate(x, 0.42, z)));
      const e = x > BEACH.pier.x ? 1 : -1;
      p.push(tint(new CylinderGeometry(0.008, 0.02, 3.2, 5).rotateZ(-e * 0.95).translate(x + e * 1.5, 2.3, z), 0x2a2a2e), drum(0.16, 0.3, x - e * 0.1, 0.57, z + 0.6, 0x2f5d8a, 10));
    });
    // bağlı kayıklar
    for (const [u, v, a, hue] of [[31.4, 194, 0.2, 0x2f5d8a], [22.4, 200, -0.3, 0xb8342c], [32, 206, 0.5, 0x3f9a5a]]) {
      const c = [wrap([[0.05, 0.4, 1.4], [0.3, 0.7, 1.9], [0.55, 0.82, 2.1]], hue, 16), wrap([[0.56, 0.85, 2.14], [0.62, 0.85, 2.14]], 0xf4efe4, 16), drum(0.7, 0.05, 0, 0.3, 0, 0x9a7448, 14), block(1.3, 0.05, 0.24, 0, 0.44, 0.3, 0x8d6740), block(1.2, 0.05, 0.24, 0, 0.44, -0.6, 0x8d6740)];
      for (const g of c) p.push(g.rotateY(a).translate(u, SEA_LEVEL - 0.12, v));
    }
    const lamps = [];
    for (let k = 0; k < 13; k++) {
      const x = -150 + k * 25;
      if (abs(x) > 5 && abs(x - BRIDGE.x) > 9) (p.push(tube(0.06, 3.6, x, 1.9, 175, 0x2f4a56, 8), ball(0.19, x, 3.8, 175, 0xfdf3d8)), lamps.push([x, 3.8, 175, 1.5]));
    }
    for (let k = 0; k < 4; k++) lamps.push([27 + (k % 2 ? 1.88 : -1.88), 1.7, 186 + k * 7.5, 0.8]);
    q.lamps.push([lamps, 0xffdf9e]);
    // yelkenliler ve vapur
    const hull = (l, w, h, hex) => wrap([[0, w * 0.6, l * 0.42], [h, w, l * 0.5]], hex, 18);
    const boat = (parts) => {
      const m = new Mesh(mergeGeometries(parts.map((g) => (g.deleteAttribute("uv"), g.index ? g.toNonIndexed() : g))), new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }));
      q.g.add(m);
      return m;
    };
    const sail = (hex) => {
      const s = new CircleGeometry(1, 3).toNonIndexed(),
        v = s.attributes.position;
      [[0, 1.1, 0.15], [0, 7.6, 0.05], [0, 1.1, 3.1]].forEach(([a, b, c], i) => v.setXYZ(i, a, b, c));
      for (let i = 3; i < v.count; i++) v.setXYZ(i, 0, 1.1, 0.15);
      s.computeVertexNormals();
      return tint(s, hex);
    };
    const yachts = [[-110, 238, 0xf7f3ea], [-10, 268, 0xf0b8a0], [38, 236, 0xf7f3ea], [-70, 505, 0xf7f3ea], [28, 482, 0xf0b8a0]].map(([x, z, hex], k) => ({ m: boat([hull(6, 1.1, 0.8, k === 1 ? 0x2f5d8a : 0xf4efe4), tube(0.06, 7.4, 0, 4.4, 0, 0xc9a878, 6), sail(hex)]), x, z, k }));
    const ferry = boat([hull(26, 3.6, 2.2, 0x1f3a5c), block(5.6, 2.2, 17, 0, 3.2, 0.6, 0xf7f3ea), block(5, 2, 12, 0, 5.2, 0.6, 0xf7f3ea), block(5.64, 0.7, 16, 0, 3.4, 0.6, 0x33475a), block(5.04, 0.7, 11, 0, 5.4, 0.6, 0x33475a), drum(0.9, 2.6, 0, 7.4, 2, 0xe2473f, 12), block(3, 1.2, 2.4, 0, 6.8, -3.6, 0xf7f3ea)]);
    // yük gemisi: boğazın ortasından ağır ağır geçer, köprünün altına sığar
    const cargo = boat([hull(62, 5.2, 3.6, 0x7a2f28), block(9.4, 0.5, 58, 0, 3.7, 0, 0x5a5f58), ...[-20, -10, 0, 10].flatMap((v, i) => [block(8.2, 2.4, 9, 0, 5.1, v, [0x2f6fae, 0xb5532a, 0x3f8a5a, 0xc9a227][i])]), block(8.6, 5.4, 6.5, 0, 6.6, 21.5, 0xf4efe4), block(8.7, 0.8, 5, 0, 8, 20.9, 0x33475a), drum(0.8, 1.7, 0, 9.9, 23, 0x23262b, 12), tube(0.08, 3, 0, 7, -25, 0xf4efe4, 6)]),
      sister = new Mesh(ferry.geometry, ferry.material);
    q.g.add(sister);
    q.live = (t) => {
      for (const { m, x, z, k } of yachts) {
        const a = t * 0.012 + k * 2;
        m.position.set(x + 34 * sin(a), SEA_LEVEL - 0.15 + 0.07 * sin(t * 0.9 + k), z + 6 * cos(a * 1.7));
        m.rotation.set(0.02 * sin(t * 0.8 + k), cos(a) > 0 ? -PI / 2 : PI / 2, 0.06 * sin(t * 0.6 + k));
      }
      // iki vapur karşılıklı işler, gemi uzaktan gelip geçer
      ferry.position.set(((t * 4.2) % 1300) - 650, SEA_LEVEL - 0.3 + 0.05 * sin(t * 0.7), 318);
      ferry.rotation.y = -PI / 2;
      sister.position.set(650 - ((t * 4.2 + 540) % 1300), SEA_LEVEL - 0.3 + 0.05 * sin(t * 0.7 + 2), 436);
      sister.rotation.y = PI / 2;
      cargo.position.set(((t * 3 + 500) % 1700) - 850, SEA_LEVEL - 0.6, 378);
      cargo.rotation.y = -PI / 2;
    };
  });

  const skyline = makeSkyline(scene),
    coastal = (s) => s.reach > 1e3,
    lightKeys = all.filter((s) => FAR_SITES.some((v) => v.id === s.id));
  let was = -1;
  /**
   * Her karede: görünürlük, gece ışıkları ve hareketli parçalar. Yeni kurulan yerin grubunu verir.
   * h: bakanın yüksekliği. Yüksekten ve denizin üstünden uzak yerler de görünür. idle: menüdeyken yakındakiler de kurulur.
   */
  return (t, x, z, h, night, inside, idle) => {
    const lit = max(0, min(1, (night - 0.5) / 0.35)),
      wide = 1 + 1.3 * min(1, max(0, (h - 5) / 8)),
      // o kıyının suyu ve kumu buradan seçiliyor mu?
      hereSeen = !inside && hazeBetween(x, z, h, x, min(max(z, PAVED), SHORE)) < 1.9,
      overSeen = !inside && hazeBetween(x, z, h, x, max(min(z, 2 * MIDSEA - PAVED), 2 * MIDSEA - SHORE)) < 1.9;
    let fresh = null,
      busy = false;
    for (const s of all) {
      const shore = coastal(s),
        d = shore ? 0 : hypot(x - s.x, z - s.z),
        reach = shore ? 1 : s.reach * wide,
        there = shore ? (s.id === "sahil" ? hereSeen || (!inside && z > 0) : overSeen) : d < reach;
      if (!s.g) {
        // karede bir adım: oyun sırasında yaklaşınca, menüdeyken (yalnız bu yaka) sırayla; dibindekiler hemen
        const want = shore ? there : d < min(reach, s.reach + 60) + 12,
          now = want && (shore ? (s.id === "sahil" ? z > 70 && z < 300 : z > 480) : d < 110);
        if (busy || inside || !(want || (idle && s.z < MIDSEA && s.id !== "karsi"))) continue;
        busy = true;
        let step;
        do step = s.steps.next();
        while (now && !step.done);
        if (!step.done) continue;
        Object.assign(s, step.value);
        s.hold = now ? 0 : 24; // görünmeden önce parçaları ekran kartına gitsin
        fresh = s.g;
        was = -1;
      }
      if (s.hold) s.hold--;
      s.g.visible = !inside && there && !s.hold;
      if (s.folk) s.folk.visible = s.id === "sahil" ? z > 118 && z < 250 : shore ? overSeen : d < 62;
      for (const g of s.glow) ((g.visible = lit > 0.01 && s.g.visible), (g.material.uniforms.power.value = lit));
      if (s.g.visible) s.live?.(t, lit, d < 70);
    }
    for (const m of near) m.visible = hereSeen;
    for (const m of over) m.visible = overSeen;
    sea.visible = !inside && hazeBetween(x, z, h, x, min(max(z, WATERLINE), 2 * MIDSEA - WATERLINE)) < 1.9;
    // uzaktaki karşı yaka: ayrıntılısı kurulup görünene kadar kabası durur
    const far = overSeen || (!inside && z > MIDSEA);
    skyline.see(far);
    if (far) for (const s of lightKeys) skyline.show(s.id, !(s.g && s.g.visible));
    if (abs(lit - was) > 0.004) {
      was = lit;
      warm.emissiveIntensity = lit * 0.95;
      for (const m of bright) m.emissiveIntensity = 0.06 + 0.72 * lit;
    }
    return fresh; // gölgeler yenilensin
  };
}
