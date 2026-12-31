// Otobanın, dinlenme tesisinin ve Yenişehir'in görüntüsü. Duvarların ve direklerin yeri yeni.js'ten gelir.
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshPhongMaterial, Object3D, PlaneGeometry, RepeatWrapping, SRGBColorSpace, TorusGeometry } from "./three.module.min.js";
import { block, tint, tube } from "./city.js";
import { gent, lady } from "./folk.js";
import { sitting as sitDown, upright as stand } from "./farview.js";
import { dice } from "./far.js";
import { CITY, REST, TUNNEL, WAY, hazeBetween, hillAt, wayX, wayY } from "./map.js";
import { LOTS, REST_AT, SIGNS, massOf } from "./yeni.js";

const { PI, abs, max, min, sin, cos, hypot, floor } = Math;
const smooth = (a, b, v) => {
  const t = min(1, max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const HUES = [0x8fb4c8, 0x7fa3a0, 0x9aa7c4, 0xc4b08a],
  WALLS = [0xe9dfcd, 0xd9c4ac, 0xcfd6d8, 0xe2cdbb];
/** Yol kenarındaki tepeler: yola yakın düz, uzakta yükselir. Tesisin ve şehrin çevresi düzdür. */
const covered = (z) => z >= TUNNEL.z0 && z < TUNNEL.z1;
function slopeOf(x, z, cover = covered(z)) {
  const h = bareSlope(x, z);
  return cover ? max(h, wayY(z) + 7.6 * (1 - smooth(34, 95, abs(x - wayX(z))))) : h;
}
function bareSlope(x, z) {
  const d = abs(x - wayX(z)),
    rest = x > wayX(z) && z > REST.z0 - 60 && z < REST.z1 + 60 ? smooth(70, 160, d) : 1,
    far = smooth(24, 150, d) * rest * (1 - 0.94 * smooth(3700, 3960, z));
  return wayY(z) + far * (15 + 11 * sin(z * 0.011 + (x > 0 ? 2 : 0)) + 7 * sin(z * 0.031 + x * 0.02)) + smooth(120, 330, d) * (1 - 0.8 * smooth(3700, 3960, z)) * (16 + 12 * sin(z * 0.006 + (x > 0 ? 1 : 3)));
}

/** Köşeleri verilen dörtgenlerden tek renkli köşeli bir ağ */
function mesher() {
  const pos = [],
    col = [],
    uv = [],
    c = new Color();
  return {
    pos,
    /** q: b ve e köşelerinin parlaklığı (yoksa hepsi aynıdır) */
    quad(a, b, d, e, hex, k = 1, q = k) {
      c.set(hex);
      for (const p of [a, b, d, d, b, e]) (pos.push(...p), ((v) => col.push(c.r * v, c.g * v, c.b * v))(p === b || p === e ? q : k), uv.push(p[0] / 5, p[2] / 5));
    },
    done(mat) {
      const g = new BufferGeometry();
      for (const [n, v, s] of [["position", pos, 3], ["color", col, 3], ["uv", uv, 2]]) g.setAttribute(n, new BufferAttribute(new Float32Array(v), s));
      g.computeVertexNormals();
      const m = new Mesh(g, mat);
      m.receiveShadow = true;
      return m;
    },
  };
}

export function makeHighway(scene, { tree, grove }, { asphalt, canvasTex, mergeGeometries }) {
  const root = new Object3D(),
    parts = []; // { m, z0, z1 }
  let steps = null,
    towers = null;
  // Çimenin kumu doğrudan sayılardan kurulur: tuval kullanılmaz
  const N = 128,
    dust = new Uint8Array(N * N * 4).fill(255);
  for (let i = 0; i < N * N; i++) dust.fill(214 + 41 * dice(i, 1, 41), i * 4, i * 4 + 3);
  const grit = new DataTexture(dust, N, N);
  Object.assign(grit, { wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, colorSpace: SRGBColorSpace, anisotropy: 4, needsUpdate: true });
  // şehrin yollarındaki asfaltın aynısı
  const tar = asphalt.clone();
  tar.wrapS = tar.wrapT = RepeatWrapping;
  tar.repeat.set(0.5, 1);
  tar.needsUpdate = true;
  const tarmac = new MeshLambertMaterial({ map: tar, vertexColors: true });
  const ground = new MeshLambertMaterial({ map: grit, vertexColors: true }),
    paint = new MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }),
    solid = new MeshLambertMaterial({ vertexColors: true });
  /** Yolun ortasından u kadar yandaki, h yüksekliğindeki nokta */
  const at = (u, z, h = 0) => [wayX(z) + u, wayY(z) + h, z];
  const STEP = 10;
  /** z0–z1 arasında, yan yana iki çizginin arası: [u, h] → [w, g] */
  const strip = (m, z0, z1, [u, h], [w, g], hex, k) => {
    for (let z = z0; z < z1 - 0.01; z += STEP) {
      const e = min(z1, z + STEP);
      m.quad(at(u, z, h), at(u, e, h), at(w, z, g), at(w, e, g), hex, typeof k === "function" ? k(z) : k);
    }
  };
  function* build() {
    scene.add(root);
    const add = (m, z0, z1) => (root.add(m), parts.push({ m, z0, z1 }), m),
      open = (z) => WAY.open.some(([a, b]) => z + STEP > a && z < b),
      atRest = (z) => z + STEP > REST.z0 && z < REST.z1;
    for (let z0 = 1361; z0 < WAY.z1; ) {
      const z1 = min(WAY.z1, floor(z0 / 200) * 200 + 200),
        H = WAY.half,
        road = mesher(),
        lines = mesher(),
        iron = mesher(),
        land = mesher();
      // asfalt, banket ve çizgiler
      const wear = (z) => 1.5 + 0.1 * dice(floor(z / 10), 3, 5);
      for (const s of [-1, 1]) {
        const [a, b] = s > 0 ? [0, 12.4] : [-12.4, 0];
        (strip(road, z0, z1, [a, 0.035], [b, 0.035], 0xc6c6c8, (z) => wear(z) * (covered(z) ? 0.72 : 1)), strip(road, z0, z1, s > 0 ? [12.4, 0.035] : [-H - 0.4, 0.035], s > 0 ? [H + 0.4, 0.035] : [-12.4, 0.035], 0xb4afa6, 1));
        const line = (u, w, from = z0, to = z1, hex = 0xdcd9ce) => strip(lines, from, to, [u - w / 2, 0.055], [u + w / 2, 0.055], hex, 1);
        (line(s * 12.35, 0.24), line(s * 1.15, 0.2, z0, z1, 0xf0c64a));
        for (let z = Math.ceil(z0 / 12) * 12; z < z1 - 5; z += 12) for (const u of [4.9, 8.6]) line(s * u, 0.19, z, z + 5);
        // korkuluk: iki yatay kuşak ve direkleri; tesisin önünde açık
        for (let z = z0; z < z1 - 0.01; z += STEP) {
          if (z < 1400 || covered(z) || (s > 0 && atRest(z))) continue;
          const e = min(z1, z + STEP),
            u = s * H;
          for (const [h, t] of [[0.42, 0.62], [0.66, 0.86]]) (iron.quad(at(u, z, t), at(u, e, t), at(u, z, h), at(u, e, h), 0xaab2b6, 0.95), iron.quad(at(u, e, t), at(u, z, t), at(u, e, h), at(u, z, h), 0xaab2b6, 0.95));
          for (const [d, w] of [[0.07, 0], [0, 0.07]]) (iron.quad(at(u - d, z - w, 0.84), at(u + d, z + w, 0.84), at(u - d, z - w, -0.1), at(u + d, z + w, -0.1), 0x7f878b), iron.quad(at(u + d, z + w, 0.84), at(u - d, z - w, 0.84), at(u + d, z + w, -0.1), at(u - d, z - w, -0.1), 0x7f878b));
          if (floor(z / STEP) % 3 === 0) iron.quad(at(u - s * 0.02, z, 0.8), at(u - s * 0.02, z + 0.12, 0.8), at(u - s * 0.02, z, 0.66), at(u - s * 0.02, z + 0.12, 0.66), 0xff5a2a, 1.4);
        }
        // yamaçlar
        const cols = [H + 0.4, 21, 32, 50, 80, 125, 190, 280, 400];
        for (let z = max(z0, 1424); z < z1 - 0.01; z += 20) {
          const e = min(z1, z + 20);
          for (let i = 1; i < cols.length; i++) {
            const p = (q, v) => {
                const x = wayX(v) + s * q;
                return [x, i === 1 && q === cols[0] && !covered(z) ? wayY(v) - 0.02 : slopeOf(x, v, covered(z)) - 0.04, v];
              },
              [a, b, c, d] = [p(cols[i - 1], z), p(cols[i - 1], e), p(cols[i], z), p(cols[i], e)],
              hex = [0x6f8f48, 0x8a9a55, 0x57783a, 0x98a25c][floor(4 * dice(i, floor(z / 20), s + 3))];
            s > 0 ? land.quad(a, b, c, d, hex) : land.quad(c, d, a, b, hex);
          }
        }
      }
      // tünelin üstü: aynı çim tepeye bağlanır
      for (let z = max(z0, TUNNEL.z0); z < min(z1, TUNNEL.z1) - 0.01; z += 20) {
        const e = z + 20;
        for (let i = 0; i < 4; i++) {
          const [u, w] = [-15 + i * 7.5, -7.5 + i * 7.5],
            y = (q) => 7.56 + 0.7 * cos((q / 15) * PI * 0.5);
          land.quad(at(u, z, y(u)), at(u, e, y(u)), at(w, z, y(w)), at(w, e, y(w)), [0x6f8f48, 0x8a9a55, 0x57783a][floor(3 * dice(i, z, 9))]);
        }
      }
      // orta duvar
      for (let z = z0; z < z1 - 0.01; z += STEP) {
        if (z < WAY.z0 || open(z) || covered(z)) continue;
        const e = min(z1, z + STEP);
        for (const s of [-1, 1]) {
          const [p, q] = s > 0 ? [e, z] : [z, e];
          (iron.quad(at(s * 0.14, p, 0.86), at(s * 0.14, q, 0.86), at(s * 0.18, p, 0.34), at(s * 0.18, q, 0.34), 0xc9c6bc, floor(z / 10) % 2 ? 1 : 0.95), iron.quad(at(s * 0.18, p, 0.34), at(s * 0.18, q, 0.34), at(s * 0.34, p, 0), at(s * 0.34, q, 0), 0xb4b1a7));
        }
        iron.quad(at(-0.14, z, 0.86), at(-0.14, e, 0.86), at(0.14, z, 0.86), at(0.14, e, 0.86), 0xd9d6cc);
      }
      // orta refüjde çift kollu lambalar
      for (let z = Math.ceil(z0 / 100) * 100 + 50; z < z1; z += 100) {
        if (z < WAY.z0 || open(z) || open(z + STEP) || covered(z)) continue;
        const post = (p, q, w, hex) => {
          for (const [a, b] of [[w, 0], [0, w]]) for (const k of [1, -1]) iron.quad([p[0] - a * k, p[1], p[2] - b * k], [q[0] - a * k, q[1], q[2] - b * k], [p[0] + a * k, p[1], p[2] + b * k], [q[0] + a * k, q[1], q[2] + b * k], hex);
        };
        post(at(0, z, 0.8), at(0, z, 11), 0.09, 0x8b9196);
        for (const s of [-1, 1]) for (const [y, hex, w] of [[11, 0x8b9196, 0.07], [10.86, 0xfff3d0, 0.12]]) for (const k of [1, -1]) iron.quad(at(y < 11 ? s * 2.4 : 0, z - w * k, y), at(s * 3.5, z - w * k, y + 0.06), at(y < 11 ? s * 2.4 : 0, z + w * k, y), at(s * 3.5, z + w * k, y + 0.06), hex);
      }
      yield add(road.done(tarmac), z0, z1);
      yield add(lines.done(paint), z0, z1);
      yield add(iron.done(solid), z0, z1);
      if (land.pos.length) yield add(land.done(ground), z0, z1);
      // ağaçlar
      const wood = [];
      for (let i = 0; i < 46; i++) {
        const k = i + floor(z0),
          z = z0 + (z1 - z0) * dice(k, 1, 88),
          s = i % 2 ? 1 : -1,
          x = wayX(z) + s * (24 + 130 * dice(k, 2, 88) ** 1.5);
        if (z < 1440 || z > 3980 || (s > 0 && z > REST.z0 - 24 && z < REST.z1 + 24)) continue;
        const up = slopeOf(x, z) - hillAt(x, z);
        wood.push(...tree(k, x, z, 4.8 + 4 * dice(k, 3, 88)).map((g) => g.translate(0, up - 0.1, 0)));
      }
      if (wood.length) yield add(grove(wood), z0, z1);
      z0 = z1;
    }
    yield* tunnel(add);
    yield overpass(add);
    // Yenişehir: ada ada kuleler, çevre çimi ve arkadaki uzak kuleler
    towers = yield* skyline();
    for (const m of towers.list) yield add(m, CITY.z0 - 40, CITY.z1);
    yield add(around(), CITY.z0 - 60, CITY.z1 + 400);
  }
  /** Işıklı tünel: kum rengi duvarlar, koyu tavan, sıra sıra lamba. Işığı köşelere işlenmiştir. */
  function* tunnel(add) {
    const { z0, z1, half: H, top: T } = TUNNEL,
      inner = new MeshBasicMaterial({ vertexColors: true, side: 2 }),
      face = new MeshLambertMaterial({ vertexColors: true, side: 2 }),
      glow = (z) => 0.56 + 0.44 * (0.5 + 0.5 * cos((z / 20) * 2 * PI)) ** 1.5;
    for (let a = z0; a < z1; a += 200) {
      const m = mesher(),
        b = min(z1, a + 200);
      for (let z = a; z < b; z += 5) {
        const e = z + 5,
          band = (u, h, w, g, hex, p = 1, q = p) => {
            // yukarısı lambaya yakındır: iki kenar ayrı parlar
            const n = 2;
            for (let i = 0; i < n; i++) {
              const [s, t] = [i / n, (i + 1) / n],
                v = p + (q - p) * (s + 0.5 / n);
              m.quad(at(u + (w - u) * s, z, h + (g - h) * s), at(u + (w - u) * s, e, h + (g - h) * s), at(u + (w - u) * t, z, h + (g - h) * t), at(u + (w - u) * t, e, h + (g - h) * t), hex, v * glow(z), v * glow(e));
            }
          };
        for (const s of [-1, 1]) {
          for (const [u, k] of [[H, -1], [0.36, 1]]) {
            (band(s * u, 0, s * u, 1.05, 0x4a4038, 0.55, 0.75), band(s * u, 1.05, s * u, 1.17, 0xf0dcae, 0.85), band(s * u, 1.17, s * u, T - 1, 0xd8b483, 0.62, 1.02), band(s * u, T - 1, s * (u + k * 0.95), T, 0xb8935f, 1, 0.55));
          }
          band(s * 1.31, T, s * (H - 0.95), T, 0x2c2723, 0.7);
          // yaya kenarı
          (band(s * H, 0.22, s * (H - 0.75), 0.22, 0x8d8273, 0.8), band(s * (H - 0.75), 0.22, s * (H - 0.75), 0.03, 0xd9c79b, 0.7));
          if ((z / 5) % 2 === 0) for (const u of [4.6, 10.6]) (m.quad(at(s * u - 0.17, z + 0.6, T - 0.1), at(s * u - 0.17, z + 4.2, T - 0.1), at(s * u + 0.17, z + 0.6, T - 0.1), at(s * u + 0.17, z + 4.2, T - 0.1), 0xfffbe6, 3.4), m.quad(at(s * u - 0.5, z + 0.3, T - 0.02), at(s * u - 0.5, z + 4.5, T - 0.02), at(s * u + 0.5, z + 0.3, T - 0.02), at(s * u + 0.5, z + 4.5, T - 0.02), 0xd9ab66, 0.95));
          // kaçış kapıları ve yeşil ışığı
          if (z % 100 === 60) (m.quad(at(s * (H - 0.03), z + 1, 0.22), at(s * (H - 0.03), z + 2.3, 0.22), at(s * (H - 0.03), z + 1, 2.5), at(s * (H - 0.03), z + 2.3, 2.5), 0x2f7a4a, 0.8), m.quad(at(s * (H - 0.04), z + 1, 2.7), at(s * (H - 0.04), z + 2.3, 2.7), at(s * (H - 0.04), z + 1, 3.2), at(s * (H - 0.04), z + 2.3, 3.2), 0x4dff9a, 1.2));
        }
      }
      const o = m.done(inner);
      o.receiveShadow = false;
      yield add(o, a, b);
    }
    // ağızlar: beton alın duvarı, kanatları ve sarı siyah kenar
    const m = mesher();
    for (const [z, s] of [[z0, -1], [z1, 1]]) {
      const y = z + s * 0.25,
        wall = (u, h, w, g, hex, o = 0) => m.quad(at(u, z, h).with(2, y + s * o), at(w, z, h).with(2, y + s * o), at(u, z, g).with(2, y + s * o), at(w, z, g).with(2, y + s * o), hex);
      (wall(-46, T, 46, 9.4, 0xc9c1b1), wall(-46, -1, -H, T, 0xc9c1b1), wall(H, -1, 46, T, 0xc9c1b1), wall(-0.45, 0, 0.45, T, 0xc9c1b1), wall(-46, 9.4, 46, 9.9, 0xe4ddce, 0.12), wall(-H, T, H, T + 0.35, 0x3a3733, 0.05));
      m.quad(at(-46, z, 9.9).with(2, y + s * 0.12), at(46, z, 9.9).with(2, y + s * 0.12), at(-46, z, 9.9).with(2, y - s * 0.7), at(46, z, 9.9).with(2, y - s * 0.7), 0xe4ddce);
      for (const u of [-H, H]) for (let i = 0; i < 10; i++) wall(u + Math.sign(u) * 0.02, 0.2 + i * 0.4, u + Math.sign(u) * 0.42, 0.6 + i * 0.4, i % 2 ? 0x1b1b1b : 0xf0c02a, 0.06);
      for (let i = 0; i < 12; i++) wall(-42 + i * 7.4, 7.1, -42 + i * 7.4 + 0.12, 9.2, 0xb2aa99, 0.03);
    }
    yield add(m.done(face), z0 - 1, z1 + 1);
  }
  /** Otobanın üstünden geçen köprü */
  function overpass(add) {
    const m = mesher(),
      z = 3120,
      box = (u, w, h, g, d, hex, dz = 0) => {
        const c = (p, y, q) => at(p, z, y).with(2, z + dz + q);
        (m.quad(c(u, g, d), c(w, g, d), c(u, h, d), c(w, h, d), hex, 1), m.quad(c(w, g, -d), c(u, g, -d), c(w, h, -d), c(u, h, -d), hex, 0.9), m.quad(c(u, g, -d), c(w, g, -d), c(u, g, d), c(w, g, d), hex, 1.05), m.quad(c(u, h, d), c(w, h, d), c(u, h, -d), c(w, h, -d), hex, 0.6), m.quad(c(u, g, -d), c(u, g, d), c(u, h, -d), c(u, h, d), hex, 0.85), m.quad(c(w, g, d), c(w, g, -d), c(w, h, d), c(w, h, -d), hex, 0.85));
      };
    (box(-60, 60, 6.6, 7.6, 4.2, 0xc4beb0), box(-60, 60, 7.6, 8.5, 0.12, 0xdad4c6, 4.1), box(-60, 60, 7.6, 8.5, 0.12, 0xdad4c6, -4.1));
    for (const u of [-17.5, 17.5, -38, 38]) for (const d of [-2.4, 2.4]) box(u - 0.45, u + 0.45, -2, 6.6, 0.45, 0xb0aa9c, d);
    const o = m.done(new MeshLambertMaterial({ vertexColors: true, side: 2 }));
    return add(o, z - 6, z + 6);
  }
  /** Şehrin dışı: çim, alçak sınır duvarı ve ufuktaki sırtlar */
  function around() {
    const m = mesher(),
      [w, z0, z1] = [CITY.half + 1, CITY.z0, CITY.z1],
      flat = (a, b, c, d) => m.quad([a, -0.03, b], [a, -0.03, d], [c, -0.03, b], [c, -0.03, d], 0x7d9450);
    (flat(-430, z0 - 0.5, -w, z1 + 0.5), flat(w, z0 - 0.5, 430, z1 + 0.5), flat(-430, z1 + 0.5, 430, 4640), flat(-430, z0 - 60, -14.8, z0 - 0.5), flat(14.8, z0 - 60, 430, z0 - 0.5));
    for (let i = 0; i < 26; i++) {
      const p = (k) => {
          const a = -0.35 + (k / 26) * (PI + 0.7);
          return [430 * cos(a), 4130 + 480 * sin(a)];
        },
        [a, b] = [p(i), p(i + 1)],
        [h, g] = [i, i + 1].map((k) => 22 + 26 * dice(k, 7, 7));
      m.quad([a[0], h, a[1]], [a[0], -1, a[1]], [b[0], g, b[1]], [b[0], -1, b[1]], i % 2 ? 0x63804a : 0x75894f);
    }
    const wall = (x0, z0, x1, z1) => {
      const b = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
      b.forEach((p, i) => {
        const q = b[(i + 1) % 4];
        m.quad([q[0], 1, q[1]], [q[0], -0.1, q[1]], [p[0], 1, p[1]], [p[0], -0.1, p[1]], 0xd6cfc0);
      });
      m.quad([x0, 1, z0], [x0, 1, z1], [x1, 1, z0], [x1, 1, z1], 0xe6e0d2);
    };
    (wall(-w - 0.4, z0, -w, z1), wall(w, z0, w + 0.4, z1), wall(-w, z1, w, z1 + 0.4), wall(-w, z0 - 0.4, -14.6, z0), wall(14.6, z0 - 0.4, w, z0));
    const o = m.done(ground);
    o.material.side = 2;
    return o;
  }
  /** Gökdelenler: camlı ve balkonlu iki ayrı dokudan */
  function* skyline() {
    const windows = (lit, home) => (c) => {
      const S = 512,
        n = 8,
        k = S / n;
      ((c.fillStyle = lit ? "#000" : home ? "#f4f0e8" : "#c9d6dd"), c.fillRect(0, 0, S, S));
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const r = dice(i, j, home ? 31 : 32),
            [x, y] = [i * k, j * k];
          if (lit) {
            if (r > 0.42) continue;
            c.fillStyle = r < 0.12 ? "#cfe2ff" : r < 0.3 ? "#ffd48a" : "#b98a48";
            home ? c.fillRect(x + 14, y + 16, k - 28, k - 34) : c.fillRect(x + 4, y + 12, k - 8, k - 18);
          } else if (home) {
            ((c.fillStyle = "#4d5a66"), c.fillRect(x + 12, y + 14, k - 24, k - 30), (c.fillStyle = "#8ea0ad"), c.fillRect(x + 15, y + 17, (k - 32) / 2, k - 36));
            if (i % 2) ((c.fillStyle = "#b8b0a2"), c.fillRect(x + 3, y + k - 20, k - 6, 5), (c.fillStyle = "rgba(60,66,72,.6)"), c.fillRect(x + 3, y + k - 34, k - 6, 14));
          } else {
            const g = c.createLinearGradient(x, y, x + k, y + k);
            (g.addColorStop(0, r < 0.5 ? "#8fb0c4" : "#a5c2d2"), g.addColorStop(1, "#4f6f86"));
            ((c.fillStyle = g), c.fillRect(x + 3, y + 10, k - 6, k - 14), (c.fillStyle = "#dfe7ea"), c.fillRect(x, y, k, 5));
          }
        }
    };
    // her doku ayrı karede çizilir
    const drawn = [];
    for (const [lit, home] of [[false, false], [true, false], [false, true], [true, true]]) (drawn.push(canvasTex(512, 512, windows(lit, home))), yield new Object3D());
    const skins = [false, true].map((home) => {
      const [map, emissiveMap] = drawn.splice(0, 2);
      for (const t of [map, emissiveMap]) t.wrapS = t.wrapT = RepeatWrapping;
      return home ? new MeshLambertMaterial({ map, emissiveMap, emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true }) : new MeshPhongMaterial({ map, emissiveMap, emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true, shininess: 60, specular: 0x5a6a76 });
    });
    yield new Object3D();
    const lists = [[], [], []];
    /** Bir kule; döşemesi kat yüksekliğine göre tekrarlanır */
    const mass = (kind, x0, z0, x1, z1, y0, y1, hex) => {
      const [w, d, h] = [x1 - x0, z1 - z0, y1 - y0],
        g = new BoxGeometry(w, h, d).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2),
        uv = g.attributes.uv,
        c = new Color(hex),
        a = new Float32Array(uv.count * 3);
      for (let i = 0; i < uv.count; i++) {
        const side = floor(i / 4),
          len = side < 2 ? d : w;
        side === 2 || side === 3 ? uv.setXY(i, 0.01, 0.99) : uv.setXY(i, (uv.getX(i) * Math.round(len / 2.6)) / 8, (uv.getY(i) * Math.round(h / 3.1)) / 8);
        a.set(side === 2 ? [c.r * 0.6, c.g * 0.6, c.b * 0.6] : [c.r, c.g, c.b], i * 3);
      }
      g.setAttribute("color", new BufferAttribute(a, 3));
      lists[kind].push(g.toNonIndexed());
    };
    const plain = (...q) => {
      const g = block(...q);
      lists[2].push(g);
    };
    LOTS.forEach((l, n) => {
      const [a, b, kind, , hue] = l;
      massOf(l).forEach(([u0, v0, u1, v1, h], i) => {
        const [x, z, w, d] = [a + (u0 + u1) / 2, b + (v0 + v1) / 2, u1 - u0, v1 - v0];
        if (kind === "kule") {
          mass(0, a + u0, b + v0, a + u1, b + v1, i ? 6 : 0.12, h, HUES[hue]);
          if (i) {
            (plain(w + 0.5, 0.8, d + 0.5, x, h + 0.3, z, 0xe8ecee), plain(w * 0.5, 4, d * 0.5, x, h + 2.4, z, 0x8a949b));
            lists[2].push(tube(0.16, 12, x, h + 10, z, 0xd0d5d8, 6, 0.05));
            for (const s of [-1, 1]) plain(0.5, h - 6, 0.5, x + (s * w) / 2, h / 2 + 3, z - (s * d) / 2, 0xe8ecee);
          } else plain(w + 0.9, 0.5, d + 0.9, x, 6.1, z, 0xe8ecee);
        } else if (kind === "konut") {
          mass(1, a + u0, b + v0, a + u1, b + v1, 0.12, h, WALLS[hue]);
          (plain(w + 0.6, 0.6, d + 0.6, x, h + 0.2, z, 0xb5583c), plain(3, 2.6, 4, x, h + 1.6, z, 0xd8d3c6));
          for (let f = 3.2; f < h - 1; f += 6.2) for (const s of [-1, 1]) plain(1.1, 0.9, d * 0.42, x + s * (w / 2 + 0.5), f + 0.6, z, 0xf6f2ea);
        }
      });
    });
    // ufuktaki kuleler: sınırın dışında, içine girilmez
    for (let i = 0; i < 26; i++) {
      const s = i % 3,
        r = (k) => dice(i, k, 63),
        x = s === 0 ? -150 - 150 * r(1) : s === 1 ? 150 + 150 * r(1) : -230 + 460 * r(1),
        z = s === 2 ? 4310 + 150 * r(2) : 4050 + 300 * r(2),
        w = 16 + 12 * r(3),
        h = 24 + 70 * r(4) ** 1.4;
      mass(i % 2, x - w / 2, z - w / 2, x + w / 2, z + w / 2, 0, h, (i % 2 ? WALLS : HUES)[i % 4]);
      plain(w + 0.6, 0.7, w + 0.6, x, h + 0.3, z, 0xcfd3d4);
    }
    const list = [new Mesh(mergeGeometries(lists[0]), skins[0]), new Mesh(mergeGeometries(lists[1]), skins[1]), new Mesh(mergeGeometries(lists[2]), solid)];
    for (const m of list) m.castShadow = m.receiveShadow = true;
    return { list, skins };
  }
  let lit = -1;
  return (x, z, h, inside, night) => {
    const near = !inside && z > 1150;
    root.visible = near;
    if (!near) return null;
    for (const p of parts) p.m.visible = hazeBetween(x, z, h, x, min(p.z1, max(p.z0, z))) < 2.1;
    if (towers && abs(night - lit) > 0.004) {
      lit = night;
      for (const m of towers.skins) m.emissiveIntensity = 0.95 * smooth(0.5, 0.95, night);
    }
    if (steps === 0) return null;
    steps ??= build();
    const made = steps.next().value;
    if (!made) return (steps = 0), null;
    if (z > 1440) for (const _ of steps);
    return z > 1440 ? root : made;
  };
}

/** Oturan ve ayakta duran insanlar; a: baktıkları yön, kuzeyden saat yönünde */
const folkOf = (fn) => {
  const t = { folk: [] };
  fn(t);
  return t.folk;
};
const sitting = (o, x, z, a) => folkOf((t) => sitDown(t, o, x, 0.01, z, a)),
  upright = (o, x, z, a) => folkOf((t) => stand(t, o, x, z, a));

/** Tesisin ve şehrin yakından görünen parçaları, sites.js'in düzeninde */
export function newSites({ site, sign, bench, bush, dome, drum, ball, flat }) {
  const IRON = 0x31353a,
    PALE = 0xf1ede3;
  // yeşil yol tabelaları: yolun üstünde, direkleri korkuluğun dışında
  SIGNS.forEach(([z, way, text], n) =>
    site("yontabela" + n, 420, (p, q) => {
      const s = -way; // güneye gidenin yolu batı yanıdır
      for (const u of [s * (WAY.half + 0.9), s * 0.0]) p.push(tube(0.16, 7.4, u, 3.7, 0, 0x8f979b, 8));
      p.push(block(WAY.half + 1.4, 0.18, 0.18, s * (WAY.half / 2 + 0.4), 7.2, 0, 0x8f979b), block(WAY.half + 1.4, 0.18, 0.18, s * (WAY.half / 2 + 0.4), 5.6, 0, 0x8f979b));
      p.push(block(9.6, 2.5, 0.08, s * 6.8, 6.5, 0, 0x0f5132));
      const draw = (c, W, H) => text.forEach((t, i) => ((c.font = `900 ${Math.round(H * (i ? 0.24 : 0.36))}px sans-serif`), c.fillText(t, W / 2, H * (i ? 0.72 : 0.35), W * 0.92)));
      sign(q.g, [], "#0f6b3f", "#ffffff", 9.4, 2.3, s * 6.8, 6.5, -way * 0.12, way > 0 ? PI : 0, { frame: "#ffffff", draw });
    }, [wayX(z), wayY(z), z]),
  );

  // ------------------------------------------------------------------ dinlenme tesisi
  site("tesis", 260, (p, q) => {
    const O = [REST_AT.pumps[0], REST_AT.pumps[1]],
      rel = ([x0, z0, x1, z1, h]) => [(x0 + x1) / 2 - O[0], (z0 + z1) / 2 - O[1], x1 - x0, z1 - z0, h];
    // beton zemin
    const [rx, rz, rw, rd] = rel([REST.x0, REST.z0, REST.x1, REST.z1]);
    p.push(block(rw, 0.1, rd, rx, 0, rz, 0x767977));
    for (const [a, b, c, d] of [[rx, rz - rd / 2, rw, 0.3], [rx, rz + rd / 2, rw, 0.3], [rx + rw / 2, rz, 0.3, rd]]) p.push(block(c, 0.9, d, a, 0.45, b, 0xd6cfc0));
    // pompalar ve saçak
    p.push(block(11, 0.7, 22, 0, 5.4, 0, 0xc4551a), block(11.1, 0.2, 22.1, 0, 5.05, 0, PALE));
    for (const d of [-8, 8]) p.push(tube(0.2, 5, 0, 2.5, d, PALE, 10));
    for (const d of [-6, 6]) (p.push(block(1.2, 0.16, 4.2, 0, 0.12, d, 0xb9b5aa)), [-1, 1].forEach((s) => p.push(block(0.9, 1.7, 0.7, 0, 1, d + s, PALE), block(0.94, 0.5, 0.74, 0, 1.45, d + s, 0x2b3036), block(0.94, 0.2, 0.74, 0, 1.95, d + s, 0xc4551a))));
    for (const a of [-PI / 2, PI / 2]) sign(q.g, ["OTOBAN PETROL"], "#c4551a", "#ffffff", 8, 0.66, 5.56 * sin(a), 5.4, 0, a);
    // market ve lokanta
    const [sx, sz, sw, sd, sh] = rel(REST_AT.shop);
    p.push(block(sw, sh, sd, sx, sh / 2, sz, 0xeae3d4), block(sw + 0.6, 0.5, sd + 0.6, sx, sh + 0.2, sz, 0xc4551a));
    for (let k = 0; k < 6; k++) flat(3.6, 2.8, sx - sw / 2 - 0.04, 1.7, sz - sd / 2 + 2.4 + k * 4.2, -PI / 2, k % 5 ? q.warm : q.glass);
    sign(q.g, ["DİNLENME TESİSİ", "Market · Lokanta · Mescit · WC"], "#1b1d22", "#ffb020", 16, 1.5, sx - sw / 2 - 0.08, 4.2, sz, -PI / 2);
    // köfteci arabası, masaları
    const [fx, fz] = [REST_AT.food[0] - O[0], REST_AT.food[1] - O[1]];
    p.push(block(4, 2, 2.4, fx, 1.5, fz, 0xb3242c), block(4.2, 0.12, 3.6, fx, 2.66, fz + 0.5, PALE), block(3.2, 0.08, 0.5, fx, 1.35, fz + 1.4, 0xd8d3c6));
    flat(3, 0.9, fx, 1.95, fz + 1.22, 0, q.warm);
    sign(q.g, ["KÖFTECİ YAŞAR"], "#b3242c", "#ffffff", 4, 0.6, fx, 3.05, fz + 1.3, 0);
    p.push(block(4, 0.7, 0.06, fx, 3.05, fz + 1.24, 0xb3242c));
    for (const d of [-3.4, 0, 3.4]) {
      p.push(drum(0.5, 0.05, fx + d, 0.74, fz + 5, PALE, 14), tube(0.05, 0.72, fx + d, 0.36, fz + 5, IRON, 6), tube(0.03, 2.4, fx + d, 1.2, fz + 5, IRON, 6), drum(1.4, 0.5, fx + d, 2.5, fz + 5, d ? 0xc4551a : PALE, 8, 0.05));
      for (const s of [-1, 1]) p.push(drum(0.2, 0.45, fx + d + s * 0.85, 0.23, fz + 5, 0x3a6ea5, 10));
    }
    q.folk.push(...sitting(gent(5), fx - 3.4 - 0.85, fz + 5, PI / 2), ...sitting(lady(3), fx + 0.85, fz + 5, -PI / 2), ...upright(gent(8), fx + 0.4, fz + 0.4 - 1.6, PI));
    // kamyonlar
    REST_AT.trucks.forEach(([x, z], i) => {
      const [u, v] = [x - O[0], z - O[1]],
        hue = [0x2f5d8a, 0xb3242c][i];
      p.push(block(2.5, 2.7, 6.8, u, 2.1, v + 1.5, 0xe6e2d6), block(2.4, 2.3, 2, u, 1.6, v - 3.2, hue), block(2.4, 0.4, 9.6, u, 0.65, v, IRON));
      flat(2.1, 0.9, u, 2.15, v - 4.22, PI, q.glass);
      for (const s of [-1, 1]) for (const k of [-3.2, 1.6, 3.4]) p.push(tint(new CylinderGeometry(0.48, 0.48, 0.34, 14).rotateZ(PI / 2).translate(u + s * 1.05, 0.48, v + k), 0x1b1c1f));
    });
    for (let k = 0; k < 7; k++) p.push(block(0.12, 0.02, 5, -11.6 + 3.2 * k + 0, 0.06, 57 - 0, PALE));
    q.lamps.push([[[-4, 4.8, -5, 2.6], [4, 4.8, 5, 2.6], [sx - sw / 2 - 1, 3.6, sz - 6, 2.2], [sx - sw / 2 - 1, 3.6, sz + 6, 2.2], [fx, 2.4, fz + 1.8, 2]], 0xffe2b0]);
  }, [REST_AT.pumps[0], 0, REST_AT.pumps[1]]);

  // ------------------------------------------------------------------ şehrin meydanı, parkı, sahası, AVM'si
  const lot = (kind) => LOTS.find((l) => l[2] === kind);
  const spot = (kind) => [lot(kind)[0], 0.13, lot(kind)[1]];
  site("yenimeydan", 170, (p, q) => {
    p.push(drum(5.2, 0.55, 19, 0.27, 19, 0xd8d2c4, 32), drum(4.7, 0.06, 19, 0.56, 19, 0x4f9ab0, 32), drum(1.5, 1.2, 19, 0.9, 19, 0xe6e0d2, 20), tube(0.3, 3, 19, 2.4, 19, 0xe6e0d2, 12, 0.18), dome(0.9, 19, 3.9, 19, 0xd8b24a, 1));
    for (let k = 0; k < 8; k++) p.push(tint(new TorusGeometry(1.5, 0.045, 5, 10, PI).rotateY((k * PI) / 4).translate(19 + 1.5 * cos((k * PI) / 4), 0.6, 19 - 1.5 * sin((k * PI) / 4)), 0xcfe8f2));
    for (const [u, v, a] of [[19, 10.4, PI], [19, 27.6, 0], [10.4, 19, -PI / 2], [27.6, 19, PI / 2]]) bench(p, u, v, a);
    for (const [u, v] of [[8, 8], [30, 8], [8, 30], [30, 30]]) bush(p, u, v, 1);
    sign(q.g, ["YENİŞEHİR MEYDANI"], "#1b1d22", "#ffffff", 5, 0.7, 19, 1.4, 2.2, PI);
    p.push(block(5.2, 0.9, 0.1, 19, 1.4, 2.27, IRON), tube(0.06, 1.1, 17, 0.5, 2.3, IRON), tube(0.06, 1.1, 21, 0.5, 2.3, IRON));
    // taksi durağı, yolun kenarında
    p.push(block(3.4, 0.1, 1.4, 35, 2.5, -1.4 + 1.8, 0xd9a400), tube(0.05, 2.4, 33.5, 1.2, 0.3, IRON), tube(0.05, 2.4, 36.5, 1.2, 0.3, IRON));
    sign(q.g, ["TAKSİ"], "#f1b91e", "#1a1b1f", 2.2, 0.5, 35, 2.85, -0.32, PI, { both: true });
    q.folk.push(...sitting(lady(5), 18.6, 10.35, PI), ...sitting(gent(7), 27.65, 19.4, -PI / 2), ...upright(gent(3), 34.2, 1.3, 0));
    q.lamps.push([[[19, 2.6, 19, 2.6], [35, 2.3, 0, 1.4]], 0xdfeaff]);
  }, spot("meydan"));
  site("yenipark", 160, (p, q) => {
    p.push(block(37, 0.05, 37, 19, 0.02, 19, 0x6f9a4c), drum(6.6, 0.12, 19, 0.06, 19, 0xcfc6b2, 30), drum(6.1, 0.05, 19, 0.13, 19, 0x4f9ab0, 30), block(2.4, 0.03, 12, 19, 0.06, 6, 0xcdb98f));
    for (const [u, v, a] of [[16.6, 9.6, PI], [21.4, 9.6, PI], [10.6, 19, -PI / 2], [27.4, 19, PI / 2]]) bench(p, u, v, a);
    for (const [u, v] of [[14, 13], [25, 12.6], [12.6, 25], [26, 25.6]]) p.push(ball(0.5, u, 0.4, v, 0x4a6b33, 1.3, 0.8, 1.1), ball(0.12, u + 0.4, 0.75, v, 0xe05a6a));
    // ördekler
    for (const [u, v, a] of [[17, 18, 0.4], [18.4, 21, 2], [21.6, 17.4, 4]]) p.push(ball(0.22, u, 0.27, v, 0xf6f2ea, 1.5, 0.8, 0.9), ball(0.1, u + 0.32 * cos(a), 0.48, v + 0.1 * sin(a), 0x2f6b46), block(0.1, 0.03, 0.06, u + 0.44 * cos(a), 0.46, v + 0.12 * sin(a), 0xe8a02c));
    q.folk.push(...sitting(gent(9), 16.3, 9.55, PI), ...sitting(lady(8), 27.45, 18.7, -PI / 2));
  }, spot("park"));
  site("yenisaha", 150, (p, q) => {
    p.push(block(34, 0.05, 24, 19, 0.02, 19, 0xb5583c), block(30, 0.02, 18, 19, 0.055, 19, 0x2f6f8a));
    for (const [w, d, u, v] of [[30, 0.12, 19, 10], [30, 0.12, 19, 28], [0.12, 18, 4, 19], [0.12, 18, 34, 19], [0.12, 18, 19, 19]]) p.push(block(w, 0.02, d, u, 0.07, v, PALE));
    p.push(tint(new TorusGeometry(1.8, 0.06, 4, 28).rotateX(PI / 2).translate(19, 0.07, 19), PALE));
    for (const s of [-1, 1]) (p.push(tube(0.1, 3.6, 19 + s * 15, 1.8, 19, IRON, 8), block(0.08, 1.05, 1.8, 19 + s * 14.6, 3.4, 19, PALE), block(0.09, 0.45, 0.6, 19 + s * 14.56, 3.25, 19, 0xc4551a), tint(new TorusGeometry(0.24, 0.02, 5, 16).rotateX(PI / 2).translate(19 + s * 14.24, 3.05, 19), 0xe0641e)));
    sign(q.g, ["YENİŞEHİR SPOR"], "#1b3c8c", "#ffffff", 5, 0.8, 19, 1.3, 36.4, 0);
    p.push(block(5.2, 1, 0.1, 19, 1.3, 36.33, 0x1b3c8c));
  }, spot("saha"));
  site("yeniavm", 230, (p, q) => {
    const h = massOf(lot("avm"))[0][4];
    p.push(block(34, h, 32, 19, h / 2, 19, 0xe9eaec), block(34.6, 0.8, 32.6, 19, h + 0.2, 19, 0x2f5d8a), block(34.3, 1, 32.3, 19, 0.5, 19, 0x6d747a), block(0.5, 0.3, 12, 0.9, 5.2, 19, 0x2f5d8a));
    for (let f = 0; f < 3; f++) for (let k = 0; k < 7; k++) (flat(3.6, 2.6, 1.96, 2.4 + f * 3.8, 5.6 + k * 4.45, -PI / 2, (k + f) % 3 ? q.warm : q.glass), flat(3.8, 2.6, 5 + k * 4.7, 2.4 + f * 3.8, 2.96, PI, (k + 2 * f) % 4 ? q.glass : q.warm));
    sign(q.g, ["YENİŞEHİR AVM", "Sinema · Yemek · Moda"], "#1f3f66", "#ffffff", 16, 2.4, 1.9, h - 0.6, 19, -PI / 2);
    sign(q.g, ["YENİŞEHİR AVM"], "#1f3f66", "#ffffff", 16, 1.9, 19, h - 0.6, 2.9, PI);
    q.folk.push(...upright(lady(2), 0.7, 13.4, -PI / 2), ...upright(gent(6), 0.5, 26, -PI / 2));
    q.lamps.push([[[0.6, 4.6, 16, 2], [0.6, 4.6, 22, 2]], 0xffe2b0]);
  }, spot("avm"));
  site("yenioto", 170, (p, q) => {
    p.push(block(12, 4.4, 16, 30, 2.2, 12, 0xd8d3c6), block(12.4, 0.5, 16.4, 30, 4.5, 12, 0x2f6f8a));
    for (const v of [7.6, 12, 16.4]) p.push(block(0.1, 3.2, 3.4, 23.95, 1.6, v, 0x4b5a62));
    sign(q.g, ["OTOPARK · OTO SERVİS"], "#2f6f8a", "#ffffff", 9, 0.8, 23.9, 3.85, 12, -PI / 2);
    p.push(block(20, 0.03, 34, 12.5, 0.02, 19, 0x6a6d6f));
    for (let k = 0; k < 6; k++) for (const v of [6, 32]) p.push(block(0.12, 0.02, 5, 4 + k * 4, 0.045, v, PALE));
  }, spot("oto"));
  site("yenigaleri", 190, (p, q) => {
    p.push(block(32, 9, 23, 19, 4.5, 23.5, 0x23272e), block(32.4, 0.6, 23.4, 19, 9.1, 23.5, 0xc4551a));
    for (let k = 0; k < 7; k++) k === 3 || flat(4, 4.6, 5.2 + k * 4.6, 2.7, 11.96, PI, q.warm);
    sign(q.g, ["SÜPER MOTOR"], "#23272e", "#ff7a2a", 15, 1.9, 19, 7, 11.9, PI);
    q.lamps.push([[[8, 5.4, 11, 2], [30, 5.4, 11, 2]], 0xffe2b0]);
  }, spot("galeri"));
  // kulelerin zemin katındaki dükkânlar
  const NAMES = [["ZİRVE PLAZA", "KAHVE DURAĞI"], ["YENİ BANK", "SİMİT & ÇAY"], ["MAVİ PLAZA", "ECZANE"], ["ÇINAR KULE", "KİTABEVİ"], ["GÖKSU KULE", "TELEFONCU"], ["DORUK PLAZA", "LOKANTA"]];
  LOTS.filter((l) => l[2] === "kule").forEach(([a, b, , , hue], n) =>
    site("kule" + n, 170, (p, q) => {
      const s = a < 0 ? 1 : -1, // yazısı şehrin ortasına bakar
        u = 19 + s * 17.1;
      sign(q.g, [NAMES[n % 6][0]], "#1b1d22", "#ffffff", 9, 1.1, u, 5, 19, (s * PI) / 2);
      sign(q.g, [NAMES[n % 6][1]], ["#8a2f2a", "#1f5f9a", "#2f7a4a", "#6b4a8a"][hue], "#ffffff", 7, 0.9, 12, 4, 1.92, PI);
      p.push(block(0.8, 0.16, 7, u + s * 0.4, 3.9, 19, 0xe8ecee));
      flat(5, 3, u + s * 0.02, 1.7, 19, (s * PI) / 2, q.warm);
      for (const v of [7, 31]) bush(p, 19 + s * 18.3, v, 0.6);
    }, [a, 0.13, b]),
  );
}
