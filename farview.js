// Karşı yakanın görüntüsü: banka, balıkçı barınağı, çarşı meydanı, halı saha, villalar, gecekondu, sanayi,
// karşı kordon, orman yolu ve seyir tepesi. Duvarların, direklerin yeri far.js'ten gelir; burada yalnızca çizilir.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshPhongMaterial,
  Object3D,
  PlaneGeometry,
  RepeatWrapping,
  TorusGeometry,
} from "./three.module.min.js";
import { block, tint, tube } from "./city.js";
import { gent, lady, seated, standing, wrap } from "./folk.js";
import { cityLook, treeLook } from "./look.js";
import { BENCHES, FAR_SITES, FLAG, GATE, HOUSE, HUT, POOL, SCOPES, SHACKS, VILLAS, WORKS, dice, yardAt } from "./far.js";
import { BRIDGE, COUNTRY, HILLS, LOOKOUT, MIDSEA, QUAY, RIDGE, SEA_LEVEL, TRAIL, TRAIL_W, hazeBetween, hillAt } from "./map.js";

const { PI, abs, sin, cos, hypot, max, min, atan2 } = Math;
const TRIM = 0xf5efdf,
  IRON = 0x31353a,
  WOODY = 0x8d6740;

/** Yüzleri tek tek verilen katı cisim; köşeler dışarıdan bakınca saat yönünün tersine sıralanır. */
function faces(list, hex) {
  const pos = [];
  for (const f of list) for (let i = 2; i < f.length; i++) pos.push(...f[0], ...f[i - 1], ...f[i]);
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  return tint(g, hex);
}
/** Beşik çatı: w saçaktan saçağa, d mahya boyunca; turn ise mahya doğu-batı uzanır. */
export function gable(w, h, d, x, y, z, hex, turn) {
  const [a, b, c, e] = [-w / 2, w / 2, -d / 2, d / 2],
    g = faces([[[a, 0, e], [0, h, e], [0, h, c], [a, 0, c]], [[b, 0, c], [0, h, c], [0, h, e], [b, 0, e]], [[a, 0, e], [b, 0, e], [0, h, e]], [[b, 0, c], [a, 0, c], [0, h, c]], [[a, 0, c], [b, 0, c], [b, 0, e], [a, 0, e]]], hex);
  if (turn) g.rotateY(PI / 2);
  return g.translate(x, y, z);
}
/** Tek yana eğimli çatı ya da testere dişi: arkası (−z) yüksek. a: dönüş */
function wedge(w, h, d, x, y, z, hex, a = 0) {
  const [l, r, b, f] = [-w / 2, w / 2, -d / 2, d / 2];
  return faces([[[l, 0, f], [r, 0, f], [r, h, b], [l, h, b]], [[r, 0, b], [l, 0, b], [l, h, b], [r, h, b]], [[l, 0, b], [l, 0, f], [l, h, b]], [[r, 0, f], [r, 0, b], [r, h, b]]], hex).rotateY(a).translate(x, y, z);
}

/** Yere serilen desen. quads: [renk, x, z, x, z, x, z, x, z] */
function rug(quads, y) {
  const pos = [],
    col = [],
    c = new Color();
  for (const [hex, ...q] of quads) {
    // üstten bakınca saat yönünün tersine sıralanır
    const up = (q[3] - q[1]) * (q[4] - q[0]) - (q[2] - q[0]) * (q[5] - q[1]) > 0;
    c.set(hex);
    for (const k of up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) (pos.push(q[k * 2], y, q[k * 2 + 1]), col.push(c.r, c.g, c.b));
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(pos.length).map((_, i) => +(i % 3 === 1)), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  return g;
}
/** Halka dilimi: (x, z) çevresinde r0–r1 arası, a0'dan a1'e. */
const sector = (list, hex, x, z, r0, r1, a0, a1) => list.push([hex, x + r0 * cos(a0), z + r0 * sin(a0), x + r1 * cos(a0), z + r1 * sin(a0), x + r1 * cos(a1), z + r1 * sin(a1), x + r0 * cos(a1), z + r0 * sin(a1)]);

/** Köşeleri verilen kutu; y: altı, h: boyu */
export const slab = (p, u0, v0, u1, v1, y, h, hex) => p.push(block(u1 - u0, h, v1 - v0, (u0 + u1) / 2, y + h / 2, (v0 + v1) / 2, hex));
export const sitting = (q, o, x, y, z, a) => q.folk.push(...seated(o).map((g) => g.rotateY(-a).translate(x, y, z)));
export const upright = (q, o, x, z, a, y = 0.01) => q.folk.push(...standing({ ...o, turn: -a }).map((g) => g.translate(x, y, z)));

/** Karşı yakadaki yerleri sites.js'in düzenine ekler; hepsi yaklaşınca kurulur. Baştan derlensin diye özel malzemelerinden birer örnek verir. */
export function farSites({ site, sign, bench, bush, dome, cone, drum, ball, arch, flat, canvasTex, mergeGeometries, kit, G }) {
  /** Dikdörtgen bir yapının dört yanına pencere dizer. faces: hangi yanlar (k, d, g, b), n: her yanda kaç tane */
  const panes = (q, [u0, v0, u1, v1], y, w, h, n, seed, share = 0.45, sides = "kdgb") => {
    const cu = (u0 + u1) / 2,
      cv = (v0 + v1) / 2;
    for (const [side, len, a] of [["k", u1 - u0, PI], ["d", v1 - v0, PI / 2], ["g", u1 - u0, 0], ["b", v1 - v0, -PI / 2]]) {
      if (!sides.includes(side)) continue;
      const m = Math.max(1, Math.round((n * len) / 10));
      for (let i = 0; i < m; i++) {
        const t = ((i + 0.5) / m - 0.5) * (len - 0.8),
          [x, z] = side === "k" ? [cu + t, v0 - 0.03] : side === "g" ? [cu + t, v1 + 0.03] : side === "d" ? [u1 + 0.03, cv + t] : [u0 - 0.03, cv + t];
        flat(w, h, x, y, z, a, dice(seed, i, a * 9) < share ? q.warm : q.glass);
      }
    }
  };
  const spray = new MeshBasicMaterial({ color: 0xdff2fa, transparent: true, opacity: 0.62 }),
    dial = new MeshLambertMaterial({
      transparent: true,
      map: canvasTex(128, 128, (c) => {
        c.fillStyle = "#f7f1e0";
        c.beginPath();
        c.arc(64, 64, 62, 0, 7);
        c.fill();
        c.strokeStyle = "#2a2622";
        c.lineWidth = 5;
        c.stroke();
        for (let h = 0; h < 12; h++) (c.beginPath(), c.moveTo(64 + 46 * sin((h * PI) / 6), 64 - 46 * cos((h * PI) / 6)), c.lineTo(64 + 55 * sin((h * PI) / 6), 64 - 55 * cos((h * PI) / 6)), c.stroke());
        ((c.lineWidth = 7), c.beginPath(), c.moveTo(64 - 26, 64 - 15), c.lineTo(64, 64), c.lineTo(64 + 22, 64 - 38), c.stroke());
      }),
    });

  // ------------------------------------------------------------------ banka
  site("banka", 240, (p, q) => {
    const stone = 0xe6dcc6,
      dark = 0xb7ab92;
    slab(p, 7, 5, 30, 33, 0, 8.8, stone);
    slab(p, 6.85, 4.85, 30.15, 33.15, 0, 0.9, dark);
    slab(p, 6.9, 4.9, 30.1, 33.1, 4.6, 0.3, TRIM);
    slab(p, 6.5, 4.5, 30.5, 33.5, 8.8, 0.5, TRIM);
    slab(p, 7.2, 5.2, 29.8, 32.8, 9.3, 0.9, stone);
    slab(p, 7, 5, 30, 33, 10.2, 0.2, TRIM);
    // sütunlu giriş ve üçgen alınlık
    slab(p, 30, 6.8, 34.6, 31.2, 0, 0.02, 0xcfc6b2);
    for (const v of [8.4, 13.6, 24.4, 29.6]) p.push(tint(new CylinderGeometry(0.37, 0.45, 6.6, 14).translate(32.6, 3.6, v), TRIM), block(1.1, 0.3, 1.1, 32.6, 0.15, v, TRIM), block(1.05, 0.34, 1.05, 32.6, 7, v, TRIM));
    p.push(block(4.2, 1.15, 23.6, 32, 7.75, 19, stone), block(4.6, 0.24, 24.2, 32, 8.44, 19, TRIM), gable(24, 2.5, 4.3, 32, 8.56, 19, stone, true));
    for (const s of [-1, 1]) p.push(tint(new BoxGeometry(4.7, 0.22, 12.4).rotateX(s * 0.206).translate(32, 9.95, 19 + s * 6.05), TRIM));
    p.push(tint(new CylinderGeometry(0.78, 0.78, 0.1, 20).rotateZ(PI / 2).translate(34.18, 9.55, 19), 0xd8b24a), tint(new CylinderGeometry(0.62, 0.62, 0.12, 20).rotateZ(PI / 2).translate(34.2, 9.55, 19), 0x14503c));
    flat(3.4, 3.9, 30.05, 1.97, 19, PI / 2, q.warm);
    for (const v of [17.2, 19, 20.8]) p.push(block(0.1, 3.95, 0.12, 30.07, 1.98, v, 0x5a4326));
    p.push(block(0.24, 0.3, 4.2, 30.1, 4.1, 19, 0x5a4326));
    for (const v of [7, 11, 27, 31]) (arch(1.5, 2.3, 30.04, 2.3, v, PI / 2, q.glass), flat(1.4, 1.7, 30.04, 6.3, v, PI / 2, q.warm));
    for (let i = 0; i < 7; i++) (arch(1.5, 2.3, 6.96, 2.3, 7.6 + i * 3.8, -PI / 2, q.glass), flat(1.4, 1.7, 6.96, 6.3, 7.6 + i * 3.8, -PI / 2, i % 3 ? q.glass : q.warm));
    for (let i = 0; i < 6; i++) for (const [v, a] of [[4.96, PI], [33.04, 0]]) (arch(1.5, 2.3, 9.2 + i * 3.8, 2.3, v, a, i % 2 ? q.glass : q.warm), flat(1.4, 1.7, 9.2 + i * 3.8, 6.3, v, a, q.glass));
    sign(q.g, ["ZEYTİN BANK"], "#14503c", "#f4d58a", 12.4, 0.98, 34.13, 7.75, 19, PI / 2, { frame: "#f4d58a" });
    for (const [v, a] of [[4.86, PI], [33.14, 0]]) sign(q.g, ["ZEYTİN BANK"], "#14503c", "#f4d58a", 7.4, 0.9, 18.5, 9.76, v + (a ? 0.3 : -0.3), a, { frame: "#f4d58a" });
    // bankamatik
    p.push(block(0.24, 2.1, 1.1, 30.12, 1.05, 14.9, 0x14503c));
    flat(0.7, 0.5, 30.26, 1.45, 14.9, PI / 2, q.warm);
    // yol kenarındaki alçak çiçeklikler ve bayraklar
    for (const [a, b] of [[1, 12], [26, 37]]) {
      slab(p, 36.9, a, 37.2, b, 0, 0.6, TRIM);
      for (let v = a + 0.7; v < b; v += 1.15) p.push(ball(0.3, 37.05, 0.72, v, v % 2 > 1 ? 0x4f7f3f : 0x5f8f45, 0.9, 0.7, 1.4));
    }
    for (const v of [11, 27]) bush(p, 34.6, v, 0.48);
    for (const v of [5.6, 32.4]) {
      p.push(tube(0.05, 4.4, 29.4, 12.4, v, 0xd9dcdf, 8));
      const f = kit.flag();
      f.position.set(29.45, 13.9, v);
      f.scale.setScalar(1.1);
      q.g.add(f);
    }
    // kapıda güvenlik görevlisi
    upright(q, { style: "kep", capHue: 0x1d2b38, top: 0xdfe6ea, cut: "gomlek", bottom: 0x1d2b38, arms: "bel" }, 31.2, 16.4, PI / 2, 0.02);
    q.lamps.push([[[31.6, 6.4, 13.6, 1.3], [31.6, 6.4, 24.4, 1.3], [31.6, 6.4, 19, 1.3]], 0xffe2b0]);
  });

  // ------------------------------------------------------------------ balıkçı barınağı
  site("barinak", 230, (p, q) => {
    const wall = 0xf4f1e8,
      blue = 0x2b6f9e;
    slab(p, 5, 19, 33, 33, 0, 4.6, wall);
    slab(p, 4.9, 18.9, 33.1, 33.1, 0, 0.9, blue);
    p.push(gable(15.4, 2.7, 29.4, 19, 4.6, 26, 0xb9583a, true));
    for (const u of [8.2, 13, 25, 29.8]) (flat(3.7, 2.2, u, 2.1, 18.95, PI, q.warm), p.push(block(3.9, 0.1, 0.5, u, 0.98, 18.75, WOODY)));
    flat(2.6, 2.9, 19, 1.5, 18.95, PI, q.warm);
    for (let i = 0; i < 28; i++) p.push(tint(new BoxGeometry(1, 0.05, 1.9).rotateX(-0.32).translate(5.5 + i, 3.25, 18.1), i % 2 ? 0xf7f3e8 : blue));
    panes(q, [5, 19, 33, 33], 2.3, 1.3, 1.4, 3, 5, 0.3, "dgb");
    p.push(block(13.2, 1.7, 0.14, 19, 4.9, 18.6, blue));
    sign(q.g, ["BALIKÇI BARINAĞI", "Balık ekmek · Çay"], "#2b6f9e", "#ffffff", 12.8, 1.5, 19, 4.9, 18.52, PI, { frame: "#ffe27a" });
    // ızgara tezgâhı ve ustası
    p.push(block(1.8, 0.86, 0.8, 21.5, 0.43, 17.4, 0xb8bec4), block(1.9, 0.07, 0.9, 21.5, 0.9, 17.4, 0x3a3f45), block(1.5, 0.02, 0.5, 21.5, 0.945, 17.4, 0x1c1c1f));
    for (let i = 0; i < 5; i++) p.push(ball(0.13, 20.95 + i * 0.28, 0.98, 17.4, 0xc99a5a, 0.7, 0.35, 1.6));
    upright(q, { ...gent(2), top: 0xf2f2f2, bottom: 0x2b6f9e, arms: "one" }, 21.5, 18.2, 0);
    // iskeleye bakan alçak duvar
    for (const [a, b] of [[1.2, 14.5], [23.5, 36.8]]) (slab(p, a, 1.2, b, 1.5, 0, 0.8, 0xcfc4ab), slab(p, a - 0.06, 1.14, b + 0.06, 1.56, 0.8, 0.1, TRIM));
    // masalar, tabureler, şemsiyeler
    let k = 0;
    for (const u of [8, 14.4, 23.6, 30])
      for (const v of [6, 12]) {
        p.push(drum(0.52, 0.05, u, 0.75, v, 0xf4efe4, 14), tube(0.05, 0.74, u, 0.37, v, IRON, 6), drum(0.26, 0.03, u, 0.015, v, IRON, 10));
        for (let i = 0; i < 4; i++) {
          const a = i * (PI / 2) + (k % 2 ? 0.5 : 0.1),
            [x, z] = [u + 0.86 * sin(a), v - 0.86 * cos(a)];
          p.push(drum(0.17, 0.05, x, 0.45, z, WOODY, 10), tube(0.03, 0.44, x, 0.22, z, IRON, 5));
          if ((i + k) % 3 === 0 && k % 4 !== 3) sitting(q, (i + k) % 2 ? gent(i + k) : lady(i + k + 1), x, 0.47, z, a + PI);
        }
        if (k % 2 === 0) (p.push(tube(0.035, 2.5, u, 1.25, v, 0xf4efe4, 6)), p.push(cone(1.65, 0.6, u, 2.6, v, k % 4 ? 0xe9e2cf : blue, 8)));
        if (k % 3 === 0) p.push(block(0.24, 0.05, 0.13, u + 0.1, 0.8, v, 0xd9a35a), tube(0.035, 0.12, u - 0.2, 0.84, v + 0.12, 0xb5532a, 8));
        k++;
      }
    // kasalar ve ağlar
    for (let i = 0; i < 7; i++) p.push(block(0.62, 0.34, 0.46, 34.1 + (i % 2) * 0.5, 0.17 + 0.35 * Math.floor(i / 3), 21 + (i % 3) * 0.6, [0x2f7fb8, 0xd86a2c, 0xf0ece0][i % 3]));
    p.push(ball(0.8, 34.5, 0.25, 25, 0x2f8f7a, 1.1, 0.5, 1.4), ball(0.5, 34.2, 0.3, 27, 0xd89a2c, 1, 0.6, 1.2));
    // masaların üstünde ampul dizisi
    const bulbs = [];
    for (const v of [3, 9, 15]) {
      for (const u of [3.4, 34.6]) p.push(tube(0.05, 3.8, u, 1.9, v, 0x4a5a66, 6));
      for (let i = 0; i <= 16; i++) {
        const u = 3.4 + i * 1.95,
          y = 3.8 - 0.55 * (1 - ((i - 8) / 8) ** 2);
        p.push(ball(0.06, u, y - 0.08, v, 0xfff1cf));
        if (i < 16) {
          const y2 = 3.8 - 0.55 * (1 - ((i - 7) / 8) ** 2);
          p.push(tint(new BoxGeometry(1.96, 0.018, 0.018).rotateZ(atan2(y2 - y, 1.95)).translate(u + 0.975, (y + y2) / 2, v), 0x26292d));
        }
        if (i % 2 === 0) bulbs.push([u, y - 0.08, v, 0.6]);
      }
    }
    q.lamps.push([bulbs, 0xffd48a]);
  });

  // ------------------------------------------------------------------ çarşı meydanı
  site("carsi", 200, (p, q) => {
    // zemin: ortadaki havuzun çevresinde halka halka taşlar
    const stones = [[0xcdbfa4, 0.2, 0.2, 0.2, 37.8, 37.8, 37.8, 37.8, 0.2]],
      rings = [];
    for (let r = 18, k = 0; r > 3.5; r -= 1.5, k++) {
      const n = Math.round(r * 4);
      for (let i = 0; i < n; i++) sector(rings, (i + k * 5) % 7 ? [0xc9bda3, 0xd4c8ae, 0xbfb196][(i * 7 + k) % 3] : 0x9a5f44, 19, 19, r - 1.38, r, ((i + k / 2) / n) * PI * 2, ((i + k / 2 + 0.94) / n) * PI * 2);
    }
    p.push(rug(stones, 0.012), rug(rings, 0.024));
    for (const r of [18.4, 10.6, 4]) {
      const line = [];
      for (let i = 0; i < 48; i++) sector(line, 0x8f5a42, 19, 19, r - 0.09, r + 0.09, (i / 48) * PI * 2, ((i + 1) / 48) * PI * 2);
      p.push(rug(line, 0.036));
    }
    // havuz ve fıskiye
    p.push(drum(3.02, 0.5, 19, 0.25, 19, 0xd9d2c0, 30), tint(new TorusGeometry(2.92, 0.19, 6, 30).rotateX(PI / 2).translate(19, 0.62, 19), TRIM), drum(2.75, 0.02, 19, 0.52, 19, 0x4fa3b8, 30));
    p.push(drum(0.42, 1.4, 19, 0.9, 19, TRIM, 12, 0.3), drum(0.5, 0.2, 19, 1.68, 19, TRIM, 18, 1.15), drum(0.16, 0.5, 19, 2, 19, TRIM, 10), ball(0.16, 19, 2.3, 19, 0xd8b24a));
    const drops = 72,
      jet = new InstancedMesh(new BoxGeometry(0.05, 0.16, 0.05), spray, drops),
      o = new Object3D();
    jet.frustumCulled = false;
    q.g.add(jet);
    q.live = (t, lit, near) => {
      jet.visible = near;
      if (!near) return;
      for (let i = 0; i < drops; i++) {
        const u = (t * 0.9 + dice(i, 3)) % 1,
          a = i * 2.399,
          r = 0.15 + u * (1.25 + 0.7 * dice(i, 4));
        o.position.set(19 + r * sin(a), 2.35 + 3.1 * u - 4.7 * u * u, 19 + r * cos(a));
        o.scale.setScalar(o.position.y < 0.5 ? 0 : 1);
        o.updateMatrix();
        jet.setMatrixAt(i, o.matrix);
      }
      jet.instanceMatrix.needsUpdate = true;
    };
    // saat kulesi
    p.push(block(1.25, 0.5, 1.25, 8, 0.25, 9, 0xb7ab92), block(1.02, 5.6, 1.02, 8, 3.2, 9, 0xe6dcc6), block(1.3, 0.24, 1.3, 8, 6, 9, TRIM), block(1.16, 1.4, 1.16, 8, 6.8, 9, 0xe6dcc6), block(1.44, 0.2, 1.44, 8, 7.6, 9, TRIM));
    p.push(tint(new ConeGeometry(1, 1.5, 4).rotateY(PI / 4).translate(8, 8.45, 9), 0x5f8f86), tube(0.04, 0.9, 8, 9.5, 9, 0xd8b24a, 6), ball(0.12, 8, 9.3, 9, 0xd8b24a));
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2;
      const face = new Mesh(new PlaneGeometry(0.98, 0.98), dial);
      face.position.set(8 + 0.6 * sin(a), 6.8, 9 + 0.6 * cos(a));
      face.rotation.y = a;
      q.g.add(face);
    }
    for (const [v, a] of [[8.46, PI], [9.54, 0]]) arch(0.42, 1.1, 8, 1.2, v, a, q.glass);
    // simitçi
    p.push(block(1.2, 0.62, 0.72, 30.5, 0.72, 9.5, 0xc7352b), block(1.3, 0.05, 0.8, 30.5, 1.05, 9.5, 0xe9dcc0), block(1.3, 0.06, 0.82, 30.5, 1.72, 9.5, 0xc7352b));
    for (const u of [-0.6, 0.6]) for (const v of [-0.36, 0.36]) p.push(tube(0.02, 0.66, 30.5 + u, 1.38, 9.5 + v, 0xd8b24a, 5));
    for (const u of [-0.5, 0.5]) p.push(tint(new TorusGeometry(0.28, 0.035, 5, 16).translate(30.5 + u, 0.3, 9.92), IRON), tint(new TorusGeometry(0.28, 0.035, 5, 16).translate(30.5 + u, 0.3, 9.08), IRON));
    for (let i = 0; i < 14; i++) p.push(tint(new TorusGeometry(0.1, 0.034, 6, 12).rotateX(PI / 2).translate(30.05 + (i % 5) * 0.22, 1.12 + 0.07 * Math.floor(i / 5), 9.4 + (i % 2) * 0.16), 0xb9702c));
    p.push(cone(1.25, 0.5, 30.5, 2.55, 9.5, 0xf4efe4, 8), tube(0.03, 0.9, 30.5, 2.15, 9.5, 0xf4efe4, 6));
    sign(q.g, ["SİMİT"], "#c7352b", "#fff3d0", 1.1, 0.34, 30.5, 0.74, 9.88, 0);
    upright(q, { ...gent(4), top: 0xf2f2f2, bottom: 0x3a2f28, arms: "bel" }, 30.6, 8.7, PI - 0.6);
    // banklar, çiçeklikler, oturanlar
    for (const [u, v] of [[8, 26], [30, 26], [12, 30.6], [26, 30.6]]) bench(p, u, v, -atan2(19 - u, v - 19)); // havuza bakarlar
    sitting(q, lady(7), 8.1, 0.47, 25.9, 0.9);
    sitting(q, gent(4), 25.8, 0.47, 30.5, -0.4);
    for (const v of [3.1, 34.9]) {
      slab(p, 13.6, v - 0.7, 24.4, v + 0.7, 0, 0.55, 0xcfc4ab);
      slab(p, 13.5, v - 0.8, 24.5, v + 0.8, 0.5, 0.1, TRIM);
      for (let i = 0; i < 9; i++) p.push(ball(0.55, 14.3 + i * 1.17, 0.78, v, i % 2 ? 0x4f7f3f : 0x648f47, 1.1, 0.65, 0.9), ball(0.09, 14.1 + i * 1.17, 1.1, v + 0.25, [0xe05a6a, 0xf3d25a, 0xf4f0ea][i % 3]), ball(0.09, 14.6 + i * 1.17, 1.06, v - 0.3, [0xf3d25a, 0xf4f0ea, 0xe05a6a][i % 3]));
    }
    // güvercinler
    for (let i = 0; i < 9; i++) {
      const [x, z, a] = [13 + 9 * dice(i, 8), 24.4 + 5 * dice(i, 9), 6.28 * dice(i, 10)];
      p.push(ball(0.09, x, 0.13, z, 0x8d939c, 0.8, 0.8, 1.5), ball(0.045, x + 0.12 * sin(a), 0.22, z + 0.12 * cos(a), 0x5d6b78));
    }
    q.lamps.push([[[19, 1.2, 19, 2.6], [8, 6.8, 9.9, 0.9], [30.5, 1.5, 9.9, 0.8]], 0xffdca0]);
  });

  // ------------------------------------------------------------------ halı saha
  const net = canvasTex(64, 64, (c) => {
    c.strokeStyle = "rgba(210,220,214,.95)";
    c.lineWidth = 3;
    for (const [a, b, d, e] of [[0, 0, 64, 64], [64, 0, 0, 64]]) (c.beginPath(), c.moveTo(a, b), c.lineTo(d, e), c.stroke());
  });
  net.wrapS = net.wrapT = RepeatWrapping;
  const netting = new MeshLambertMaterial({ map: net, transparent: true, side: DoubleSide, alphaTest: 0.12 });
  const mesh = (w, h, x, y, z, a, tilt = 0) => {
    const g = new PlaneGeometry(w, h).rotateX(tilt).rotateY(a).translate(x, y, z),
      uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 3.4, uv.getY(i) * h * 3.4);
    return g;
  };
  site("saha", 170, (p, q) => {
    const turf = [],
      lines = [],
      mark = (u0, v0, u1, v1) => lines.push([0xf4f7f0, u0, v0, u0, v1, u1, v1, u1, v0]),
      curve = (u, v, r, a0, a1, n) => {
        for (let i = 0; i < n; i++) sector(lines, 0xf4f7f0, u, v, r - 0.05, r + 0.05, a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n);
      };
    for (let i = 0; i < 8; i++) turf.push([i % 2 ? 0x2f8a48 : 0x37994f, 3 + i * 4, 6, 3 + i * 4, 32, 7 + i * 4, 32, 7 + i * 4, 6]);
    for (const v of [6.75, 31.25]) mark(5, v - 0.05, 33, v + 0.05);
    for (const u of [5, 19, 33]) mark(u - 0.05, 6.75, u + 0.05, 31.25);
    (curve(19, 19, 3.1, 0, PI * 2, 32), curve(5, 19, 5.9, -PI / 2, PI / 2, 18), curve(33, 19, 5.9, PI / 2, (3 * PI) / 2, 18));
    p.push(rug(turf, 0.014), rug(lines, 0.028));
    const ads = [0xd3202a, 0xf4efe4, 0x1b5fa8, 0xf1b91e, 0x2f8a48];
    for (const v of [6.1, 31.9]) for (let i = 0; i < 8; i++) p.push(block(4, 0.5, 0.2, 5 + i * 4, 0.25, v, ads[(i + (v > 9 ? 2 : 0)) % 5]));
    for (const u of [3.1, 34.9]) for (const v of [11, 27]) p.push(block(0.2, 0.5, 10, u, 0.25, v, ads[(u + v) % 5 | 0]));
    // tel örgü
    const wires = [mesh(32, 3.6, 19, 2.3, 6.1, 0), mesh(32, 3.6, 19, 2.3, 31.9, 0)];
    for (const u of [3.1, 34.9]) {
      for (const v of [11, 27]) wires.push(mesh(10, 3.6, u, 2.3, v, PI / 2));
      p.push(block(0.08, 0.08, 6, u, 2.5, 19, 0x9aa5a0));
      wires.push(mesh(6, 1.55, u, 3.32, 19, PI / 2));
    }
    for (let i = 0; i <= 8; i++) for (const v of [6.1, 31.9]) p.push(tube(0.05, 4.1, 3.1 + i * 3.975, 2.05, v, 0x9aa5a0, 6));
    for (const u of [3.1, 34.9]) for (const v of [11, 16, 22, 27]) p.push(tube(0.05, 4.1, u, 2.05, v, 0x9aa5a0, 6));
    for (const v of [6.1, 31.9]) p.push(block(31.9, 0.06, 0.06, 19, 4.1, v, 0x9aa5a0));
    // kaleler
    for (const [u, s] of [[5, -1], [33, 1]]) {
      for (const v of [16.6, 21.4]) p.push(tube(0.07, 2.1, u, 1.05, v, 0xf4f4f0, 8));
      p.push(tint(new CylinderGeometry(0.07, 0.07, 4.94, 8).rotateX(PI / 2).translate(u, 2.1, 19), 0xf4f4f0));
      wires.push(mesh(4.8, 2.3, u + s * 0.55, 1.05, 19, PI / 2, s * 0.44));
    }
    const lace = new Mesh(mergeGeometries(wires.map((g) => g.toNonIndexed())), netting);
    q.g.add(lace);
    // ışık direkleri, tabela, kenarda bekleyenler
    const lights = [];
    for (const u of [2.2, 35.8])
      for (const v of [5.2, 32.8]) {
        const a = atan2(19 - u, 19 - v);
        p.push(tube(0.09, 7.6, u, 3.8, v, 0x8f979d, 8), tint(new BoxGeometry(1.7, 0.7, 0.16).rotateX(0.5).rotateY(a).translate(u, 7.6, v), 0x3a3f45));
        lights.push([u + 0.25 * sin(a), 7.5, v + 0.25 * cos(a), 3.2]);
        q.warm.push(new PlaneGeometry(1.5, 0.52).toNonIndexed().rotateX(0.5).rotateY(a).translate(u + 0.1 * sin(a), 7.56, v + 0.1 * cos(a)));
      }
    p.push(block(8.4, 1.3, 0.12, 19, 4.95, 6.1, 0x1d6b3c), tint(new CylinderGeometry(0.12, 0.12, 0.02, 12).translate(18, 0.02, 21), 0xf4f4f0), ball(0.12, 17.4, 0.13, 20.2, 0xf4f4f0));
    for (const [v, a] of [[6.02, PI], [6.18, 0]]) sign(q.g, ["TEPE HALI SAHA"], "#1d6b3c", "#ffffff", 8.2, 1.15, 19, 4.95, v, a, { frame: "#f4f7f0" });
    for (const [i, u] of [[1, 14], [5, 15.1]]) upright(q, { ...gent(i), wear: "sort", bottom: 0x1b5fa8, top: i > 2 ? 0xd3202a : 0xf1b91e, shoe: 0xf2f2f2 }, u, 33.4, i > 2 ? -1.2 : 1.4);
    q.lamps.push([lights, 0xf2f6ff]);
  });

  // ------------------------------------------------------------------ villalar
  const water = new MeshPhongMaterial({ color: 0x3fb0c8, shininess: 120, specular: 0x9fc4d0, emissive: 0x1f9fc0, emissiveIntensity: 0 });
  for (const first of VILLAS.filter((y) => !y.k)) {
    site("villa" + first.no, 190, (p, q) => {
      const pools = [],
        lamps = [],
        glow = [];
      for (const y of VILLAS.filter((v) => v.at === first.at)) {
        const at = (a, b) => yardAt(y, a, b),
          box = (p0, q0, p1, q1, h0, h, hex) => {
            const [a, b] = [at(p0, q0), at(p1, q1)];
            slab(p, min(a[0], b[0]), a[1], max(a[0], b[0]), b[1], h0, h, hex);
          },
          rect = (p0, q0, p1, q1) => {
            const [a, b] = [at(p0, q0), at(p1, q1)];
            return [min(a[0], b[0]), a[1], max(a[0], b[0]), b[1]];
          },
          front = y.s > 0 ? "d" : "b", // sokağa bakan yan
          back = y.s > 0 ? "b" : "d";
        // çim, araba yolu, teras, havuz
        box(0.5, 0.5, 37.5, 17.9, 0, 0.012, 0x6f9a4c);
        box(0.2, GATE.q0 + 0.2, 14.8, GATE.q1 - 0.2, 0.004, 0.012, 0xb9ae9a);
        box(2.5, 1.5, 12.3, 8.6, 0.004, 0.012, 0xded3bd);
        box(POOL.p0, POOL.q0, POOL.p1, POOL.q1, 0, 0.3, TRIM);
        const [u0, v0, u1, v1] = rect(POOL.p0 + 0.35, POOL.q0 + 0.35, POOL.p1 - 0.35, POOL.q1 - 0.35);
        pools.push(new PlaneGeometry(u1 - u0, v1 - v0).rotateX(-PI / 2).toNonIndexed().translate((u0 + u1) / 2, 0.305, (v0 + v1) / 2));
        for (const [a, b] of [[5, 4.6], [9.6, 4.6]]) glow.push([at(a, b)[0], 0.4, at(a, b)[1], 1.5]);
        for (const a of [5.4, 7.4]) {
          const [x, z] = at(a, 7.8);
          p.push(block(0.62, 0.07, 1.7, x, 0.32, z, 0xf7f3e8), tint(new BoxGeometry(0.62, 0.07, 0.6).rotateX(0.6).translate(x, 0.48, z + 1), 0xf7f3e8), block(0.5, 0.26, 0.06, x, 0.14, z - 0.6, WOODY), block(0.5, 0.26, 0.06, x, 0.14, z + 0.6, WOODY));
        }
        // bahçe duvarları, kapı ayakları
        const garden = [0xf1ece0, 0xe4d3b4, 0xc9c4ba][y.style];
        for (const [a, b, c, d, h] of [[0.2, 0.2, 0.5, GATE.q0, 1.25], [0.2, GATE.q1, 0.5, 18.2, 1.25], [37.5, 0.2, 37.8, 18.2, 1.9], [0.5, y.k ? 17.9 : 0.2, 37.5, y.k ? 18.2 : 0.5, 1.9]]) (box(a, b, c, d, 0, h, garden), box(a - 0.05, b - 0.05, c + 0.05, d + 0.05, h, 0.09, TRIM));
        for (let b = 1.1; b < GATE.q0 - 0.4; b += 1.05) p.push(ball(0.5, ...((u) => [u[0], 0.95, u[1]])(at(1, b)), b % 2 > 1 ? 0x47743a : 0x557f41, 0.75, 1, 1.1));
        for (const b of [GATE.q0, GATE.q1]) {
          const [x, z] = at(0.35, b);
          p.push(block(0.56, 1.7, 0.56, x, 0.85, z, garden), block(0.68, 0.1, 0.68, x, 1.75, z, TRIM), ball(0.17, x, 1.95, z, 0xfdf3d8));
          lamps.push([x, 1.95, z, 1.1]);
        }
        for (const b of [GATE.q0 + 0.3, GATE.q1 - 0.3]) for (let i = 0; i < 6; i++) p.push(tube(0.02, 1.35, ...((u) => [u[0], 0.72, u[1]])(at(0.75 + i * 0.3, b)), IRON, 5), ...(i ? [] : [block(1.7, 0.05, 0.05, at(1.5, b)[0], 1.36, at(1.5, b)[1], IRON), block(1.7, 0.05, 0.05, at(1.5, b)[0], 0.2, at(1.5, b)[1], IRON)]));
        // ev
        const { p0, q0, p1, q1 } = HOUSE,
          no = y.no * 7;
        if (y.style === 0) {
          // beyaz küpler, geniş cam
          box(p0, q0, p1, q1, 0, 3.3, 0xf4f2ec);
          box(p0 - 0.9, q0 - 0.1, p1 - 1.6, q1 - 3, 3.3, 3.1, 0xf4f2ec);
          box(p0 - 1.1, q0 - 0.3, p1 - 1.4, q1 - 2.8, 6.4, 0.22, 0x3a3f45);
          box(p0 - 0.2, q0 - 0.2, p1 + 0.2, q1 + 0.2, 3.3, 0.18, 0x3a3f45);
          box(p0 - 0.04, q0 + 6.4, p0 + 2.4, q0 + 8.2, 0, 3.3, 0x9a6b42);
          const [x, z] = at(p0 - 0.05, q0 + 3);
          flat(5.2, 2.6, x, 1.5, z, y.s > 0 ? PI / 2 : -PI / 2, q.warm);
          const [x2, z2] = at(p0 - 0.95, q0 + 4.4);
          flat(6.6, 2.2, x2, 4.9, z2, y.s > 0 ? PI / 2 : -PI / 2, q.warm);
          panes(q, rect(p0, q0, p1, q1), 1.7, 1.8, 1.5, 3, no, 0.5, "kg" + back);
          panes(q, rect(p0 - 0.9, q0 - 0.1, p1 - 1.6, q1 - 3), 4.9, 1.8, 1.4, 3, no + 1, 0.5, "kg" + back);
          // üst kat terasının cam korkuluğu
          const [a, b] = [at(p0 + 0.2, q1 - 1.5), at(p1 - 0.2, q1 - 0.1)];
          p.push(block(13.4, 0.06, 0.06, (a[0] + b[0]) / 2, 4.4, b[1], 0xb9c2c6));
          for (let i = 0; i < 6; i++) p.push(tube(0.025, 0.95, a[0] + ((b[0] - a[0]) * i) / 5, 3.95, b[1], 0xb9c2c6, 5));
        } else if (y.style === 1) {
          // kiremit çatılı, kemerli
          box(p0, q0, p1, q1, 0, 6.2, 0xf0dcbc);
          box(p0 - 0.08, q0 - 0.08, p1 + 0.08, q1 + 0.08, 0, 0.7, 0xc9a47a);
          box(p0 - 0.1, q0 - 0.1, p1 + 0.1, q1 + 0.1, 3.05, 0.2, TRIM);
          const [cx, cz] = at((p0 + p1) / 2, (q0 + q1) / 2);
          p.push(gable(13.6, 2.6, 15.4, cx, 6.2, cz, 0xb9583a, true), block(0.9, 1.6, 0.9, cx + 3, 8.4, cz + 2.4, 0xf0dcbc), block(1.1, 0.14, 1.1, cx + 3, 9.2, cz + 2.4, 0xb9583a));
          for (let i = 0; i < 3; i++) {
            const [x, z] = at(p0 - 0.05, q0 + 2.2 + i * 3.6);
            arch(2, 2, x, 1.2, z, y.s > 0 ? PI / 2 : -PI / 2, i === 1 ? q.warm : q.glass);
          }
          // balkon
          box(p0 - 1.5, q0 + 2.6, p0, q1 - 2.6, 3.1, 0.18, TRIM);
          const [bx] = at(p0 - 1.42, 0),
            [, z0] = at(0, q0 + 2.7),
            [, z1] = at(0, q1 - 2.7);
          p.push(block(0.1, 0.1, z1 - z0, bx, 4.2, (z0 + z1) / 2, TRIM));
          for (let z = z0; z <= z1; z += 0.42) p.push(tube(0.05, 0.92, bx, 3.72, z, TRIM, 6));
          panes(q, rect(p0, q0, p1, q1), 4.7, 1.2, 1.6, 4, no, 0.5);
          panes(q, rect(p0, q0, p1, q1), 1.7, 1.2, 1.5, 3, no + 2, 0.4, "kg" + back);
        } else {
          // taş alt kat, ahşap üst kat
          box(p0, q0, p1, q1, 0, 3.1, 0xb3a994);
          for (let i = 0; i < 40; i++) {
            const f = dice(no, i, 1) < 0.5,
              b = q0 + 0.5 + dice(no, i, 2) * 11.4,
              [x, z] = f ? at(p0 - 0.03, b) : at(p0 + 0.6 + dice(no, i, 3) * 12.8, y.k ? q1 + 0.03 : q0 - 0.03);
            p.push(block(f ? 0.08 : 0.7, 0.34, f ? 0.7 : 0.08, x, 0.3 + 0.42 * Math.floor(dice(no, i, 4) * 6), z, [0x9d937e, 0xc4b9a2, 0x8f8672][i % 3]));
          }
          box(p0 - 0.6, q0 - 0.3, p1 + 0.3, q1 + 0.3, 3.1, 3.1, 0x8a5c38);
          for (let i = 0; i < 6; i++) box(p0 - 0.64, q0 - 0.34, p1 + 0.34, q1 + 0.34, 3.4 + i * 0.5, 0.05, 0x6d4628);
          const [cx, cz] = at((p0 + p1) / 2 - 0.15, (q0 + q1) / 2);
          p.push(gable(14.6, 3, 16, cx, 6.2, cz, 0x4a4640, true));
          const [x, z] = at(p0 - 0.05, (q0 + q1) / 2);
          flat(2.2, 2.5, x, 1.35, z - 2.6, y.s > 0 ? PI / 2 : -PI / 2, q.warm);
          panes(q, rect(p0 - 0.6, q0 - 0.3, p1 + 0.3, q1 + 0.3), 4.8, 1.5, 1.4, 3, no, 0.55);
          panes(q, rect(p0, q0, p1, q1), 1.7, 1.1, 1.2, 2, no + 3, 0.4, "kg" + back);
        }
        // kapı
        const [dx, dz] = at(p0 - 0.06, q1 - 1.6);
        p.push(block(0.1, 2.3, 1.2, dx, 1.15, dz, [0x2a2d31, 0x6d3f24, 0x3a2a1e][y.style]), block(0.9, 0.1, 1.9, dx + (y.s > 0 ? 0.4 : -0.4), 2.5, dz, TRIM));
        lamps.push([at(p0 - 0.3, q1 - 0.5)[0], 2.2, dz, 1]);
        sign(q.g, ["No " + (y.no + 1)], "#23313a", "#ffffff", 0.52, 0.3, ...((u) => [u[0], 1.2, u[1]])(at(0.06, GATE.q0)), y.s > 0 ? PI / 2 : -PI / 2);
      }
      slab(p, 0.5, 18.4, 37.5, 19.6, 0, 1.9, 0xd9cfbd);
      slab(p, 0.45, 18.35, 37.55, 19.65, 1.9, 0.09, TRIM);
      const w = new Mesh(mergeGeometries(pools), water);
      q.g.add(w);
      q.live = (t, lit) => void (water.emissiveIntensity = lit * 0.85);
      q.lamps.push([lamps, 0xffd9a0], [glow, 0x3fc8e8]);
    });
  }

  // ------------------------------------------------------------------ gecekondu
  const HUES = [0xf0d9a8, 0x8fb8c9, 0xe8a48a, 0xa9c48f, 0xf3efe4, 0xd8b4c4],
    DOORS = [0x2f6b4f, 0x7a3b28, 0x2f5d8a, 0x8a6a2c];
  SHACKS.forEach(({ list }, n) =>
    site("tepe" + n, 170, (p, q) => {
      slab(p, 0.6, 0.6, 37.4, 37.4, 0, 0.012, 0xb29c7c);
      for (let i = 0; i < 26; i++) p.push(tint(new CylinderGeometry(0.5 + dice(n, i, 1), 0.5 + dice(n, i, 1), 0.006, 9).scale(1.4, 1, 1).translate(1.5 + 35 * dice(n, i, 2), 0.014, 1.5 + 35 * dice(n, i, 3)), [0x9a8a68, 0xc2ad8c, 0x8a9a5c][i % 3]));
      const lamps = [];
      list.forEach((h, i) => {
        const { u, v, w, d } = h,
          tall = h.floors * 2.7,
          hue = HUES[h.hue],
          box = [u - w / 2, v - d / 2, u + w / 2, v + d / 2],
          rnd = (k) => dice(n * 64 + i, k, 5);
        slab(p, ...box, 0, tall, hue);
        slab(p, box[0] - 0.04, box[1] - 0.04, box[2] + 0.04, box[3] + 0.04, 0, 0.5, 0x9a8f7e);
        // sıvası dökülmüş tuğla yamalar
        for (let k = 0; k < 3; k++) if (rnd(k + 20) < 0.5) p.push(block(0.9 + rnd(k), 0.6 + 0.5 * rnd(k + 3), 0.05, u + (w - 2) * (rnd(k + 6) - 0.5), 0.9 + rnd(k + 9) * (tall - 1.6), k % 2 ? box[1] - 0.01 : box[3] + 0.01, 0xb5653f));
        if (h.roof === 1) p.push(gable(d + 0.9, 1.5, w + 0.8, u, tall, v, 0xb5583c, true));
        else if (h.roof === 2) (p.push(wedge(w + 0.7, 0.8, d + 0.8, u, tall, v, 0x8d979c)), p.push(...[0, 1, 2].map((k) => ball(0.17, u - w / 3 + (k * w) / 3, tall + 0.5 + 0.1 * rnd(k), v + d * 0.1 * (k - 1), 0x6f6a60))));
        else {
          // düz dam: parapet, kolon filizleri, su deposu
          for (const [a, b, c, e] of [[box[0], box[1], box[2], box[1] + 0.16], [box[0], box[3] - 0.16, box[2], box[3]], [box[0], box[1], box[0] + 0.16, box[3]], [box[2] - 0.16, box[1], box[2], box[3]]]) slab(p, a, b, c, e, tall, 0.4, hue);
          for (const [a, b] of [[box[0] + 0.3, box[1] + 0.3], [box[2] - 0.3, box[3] - 0.3]]) for (let k = 0; k < 3; k++) p.push(tube(0.018, 1, a + 0.1 * k, tall + 0.6, b, 0x7a4a34, 4));
          p.push(drum(0.62, 1.1, u + w / 4, tall + 0.85, v - d / 5, rnd(1) < 0.5 ? 0x2f6fae : 0xe8e6de, 12), block(1.4, 0.3, 1.4, u + w / 4, tall + 0.15, v - d / 5, 0x7a7468));
        }
        // çanak anten, baca
        if (rnd(2) < 0.7) p.push(tint(new CylinderGeometry(0.42, 0.1, 0.16, 12).rotateX(1.1).rotateY(0.6).translate(u - w / 3, tall + 1.35, v + d / 4), 0xdfe3e6), tube(0.03, 1.3, u - w / 3, tall + 0.65, v + d / 4, 0x8f979d, 5));
        if (rnd(3) < 0.5) p.push(tube(0.09, 1.7, u + w / 3, tall + 0.8, v + d / 3, 0x6f6a60, 7));
        // kapı bir yanda, pencereler ötekilerde
        const [sx, sz, a] = [[0, -1, PI], [1, 0, PI / 2], [0, 1, 0], [-1, 0, -PI / 2]][h.door],
          off = 0.22 * (sx ? d : w);
        p.push(block(sx ? 0.1 : 0.95, 2, sz ? 0.1 : 0.95, u + sx * (w / 2 + 0.02) + (sz ? off : 0), 1.02, v + sz * (d / 2 + 0.02) + (sx ? off : 0), DOORS[(i + n) % 4]));
        p.push(tint(new BoxGeometry(1.6, 0.05, 0.9).rotateX(0.25).rotateY(a).translate(u + sx * (w / 2 + 0.4) + (sz ? off : 0), 2.35, v + sz * (d / 2 + 0.4) + (sx ? off : 0)), 0x8d979c));
        flat(1, 0.95, u + sx * (w / 2 + 0.03) - (sz ? off : 0), 1.55, v + sz * (d / 2 + 0.03) - (sx ? off : 0), a, rnd(4) < 0.6 ? q.warm : q.glass);
        for (let f = 0; f < h.floors; f++) panes(q, box, 1.55 + f * 2.7, 0.95, 0.95, f ? 4 : 2, n * 100 + i * 3 + f, 0.5, f ? "kdgb" : "kdgb".replace("kdgb"[h.door], ""));
        if (rnd(5) < 0.4) lamps.push([u + sx * (w / 2 + 0.3) + (sz ? off : 0), 2.2, v + sz * (d / 2 + 0.3) + (sx ? off : 0), 0.8]);
        // iki ev arasında çamaşır ipi
        const next = list.find((m) => m.slot === h.slot + 1 && m.slot % 4);
        if (next && rnd(7) < 0.55) {
          const [x0, x1] = [box[2], next.u - next.w / 2],
            y = 2.5,
            z = v + 0.3;
          p.push(block(x1 - x0, 0.015, 0.015, (x0 + x1) / 2, y, z, 0x2a2c30));
          for (let k = 0; k < 4; k++) p.push(block(0.42, 0.55 + 0.25 * rnd(k + 30), 0.02, x0 + ((k + 0.7) * (x1 - x0)) / 4.4, y - 0.34, z, [0xf4f2ec, 0xd8455f, 0x3f6fb8, 0xf2c230, 0x7e9fb0][(i + k) % 5]));
        }
      });
      // kapı önünde oturanlar ve soba odunu
      const seat = list[(n * 5 + 3) % list.length];
      p.push(block(0.5, 0.42, 0.5, seat.u + seat.w / 2 + 0.6, 0.21, seat.v - 1, WOODY));
      sitting(q, lady(7), seat.u + seat.w / 2 + 0.6, 0.45, seat.v - 1, PI / 2);
      for (let k = 0; k < 12; k++) p.push(tint(new CylinderGeometry(0.09, 0.09, 0.9, 6).rotateZ(PI / 2).translate(1.1, 0.1 + 0.17 * Math.floor(k / 4), 5 + (k % 4) * 0.2), k % 2 ? 0x7a5a38 : 0x8d6a44));
      q.lamps.push([lamps, 0xffcf8a]);
    }),
  );

  // ------------------------------------------------------------------ sanayi
  const TRADES = [["TORNA TESVİYE", "#8a2f22"], ["OTO ELEKTRİK", "#1d4f8c"], ["KAYNAK", "#3a3f45"], ["LASTİKÇİ", "#c78a1c"], ["EGZOZ", "#5a3a78"], ["KAPORTA BOYA", "#1f6b52"], ["MOTOR USTASI", "#7a3b1c"], ["CAMCI", "#2b6f9e"]],
    CRATE = [0xb5532a, 0x2f6fae, 0x3f8a5a, 0xc9a227];
  WORKS.forEach((job) =>
    site("sanayi" + job.no, 180, (p, q) => {
      slab(p, 0.6, 0.6, 37.4, 37.4, 0, 0.012, 0xa9a69c);
      for (let i = 0; i < 16; i++) p.push(tint(new CylinderGeometry(0.4 + 0.9 * dice(job.no, i, 1), 0.4 + 0.9 * dice(job.no, i, 1), 0.005, 10).translate(2 + 34 * dice(job.no, i, 2), 0.0145, 2 + 34 * dice(job.no, i, 3)), i % 3 ? 0x6f6c66 : 0x4a4844));
      const lamps = [];
      job.sheds.forEach(([u0, v0, u1, v1, h], k) => {
        const [cu, cv] = [(u0 + u1) / 2, (v0 + v1) / 2],
          hue = [0xd8d2c4, 0xc4ccd0, 0xd9c7a4, 0xb9c4b4][(job.no + k) % 4];
        slab(p, u0, v0, u1, v1, 0, h - 1.3, hue);
        slab(p, u0 - 0.05, v0 - 0.05, u1 + 0.05, v1 + 0.05, 0, 1, 0x8d8a82);
        if (job.kind) {
          // büyük depo
          p.push(gable(v1 - v0 + 0.8, 1.6, u1 - u0 + 0.8, cu, h - 1.3, cv, 0x7f8d99, true));
          for (let i = 0; i < 3; i++) {
            const u = u0 + 5.5 + i * 10.5;
            p.push(block(5.4, 4.3, 0.1, u, 2.15, v1 + 0.04, i === 1 ? 0x2a2d31 : 0x9aa5ac), block(5.8, 0.24, 0.3, u, 4.45, v1 + 0.08, 0x5c646a));
            if (i !== 1) for (let y = 0.4; y < 4.2; y += 0.42) p.push(block(5.4, 0.04, 0.05, u, y, v1 + 0.11, 0x7c878e));
            sign(q.g, ["DEPO " + (i + 1)], "#23313a", "#ffffff", 2.4, 0.7, u, 5.1, v1 + 0.06, 0);
            lamps.push([u, 4.8, v1 + 0.5, 1.4]);
          }
          panes(q, [u0, v0, u1, v1], 4.6, 1.8, 0.9, 2, job.no * 9, 0.3, "kdb");
        } else {
          // testere dişi çatı, içe bakan atölye kapıları
          for (let i = 0; i < 4; i++) {
            const d = (v1 - v0) / 4;
            p.push(wedge(u1 - u0 + 0.3, 1.5, d, cu, h - 1.3, v0 + d * (i + 0.5), 0x8b959c));
            flat(u1 - u0 - 1, 0.9, cu, h - 0.62, v0 + d * i - 0.02, PI, q.glass);
          }
          const side = k ? -1 : 1,
            x = k ? u0 - 0.05 : u1 + 0.05,
            a = (side * PI) / 2;
          for (let i = 0; i < 4; i++) {
            const v = v0 + 3.5 + i * 7,
              [name, tone] = TRADES[(job.no * 2 + k * 4 + i) % 8],
              open = dice(job.no, k, i) < 0.45;
            p.push(block(0.1, 3.4, 4.4, x, 1.7, v, open ? 0x23262a : [0x5d7a8c, 0x8c5d4a, 0x6b7f5c][i % 3]), block(0.3, 0.22, 4.8, x, 3.5, v, 0x5c646a));
            if (!open) for (let y = 0.35; y < 3.3; y += 0.36) p.push(block(0.05, 0.03, 4.4, x + side * 0.06, y, v, 0x3f4a50));
            else (flat(1.6, 1, x + side * 0.07, 2.4, v - 1.1, a, q.warm), p.push(block(0.12, 0.9, 2.6, x + side * 0.02, 0.45, v + 0.4, 0xb5532a)));
            sign(q.g, [name], tone, "#ffffff", 4.2, 0.72, x + side * 0.06, 4.15, v, a);
            if (i % 2) lamps.push([x + side * 0.5, 3.7, v, 1.2]);
          }
          panes(q, [u0, v0, u1, v1], 3, 1.6, 0.9, 2, job.no * 9 + k, 0.35, k ? "kdg" : "kgb");
        }
      });
      for (const [u0, v0, u1, v1, n, c] of job.boxes)
        for (let i = 0; i < n; i++) {
          const hex = CRATE[(c + i) % 4],
            deep = new Color(hex).multiplyScalar(0.72).getHex(),
            long = u1 - u0 > v1 - v0;
          slab(p, u0, v0, u1, v1, i * 2.6, 2.56, hex);
          for (let t = 0.3; t < (long ? u1 - u0 : v1 - v0); t += 0.6) long ? slab(p, u0 + t, v0 - 0.03, u0 + t + 0.22, v1 + 0.03, i * 2.6 + 0.15, 2.26, deep) : slab(p, u0 - 0.03, v0 + t, u1 + 0.03, v0 + t + 0.22, i * 2.6 + 0.15, 2.26, deep);
        }
      job.drums.forEach(([u, v], i) => p.push(drum(0.3, 0.88, u, 0.44, v, [0x2f6fae, 0xb5532a, 0x3a3f45][i], 14), tint(new TorusGeometry(0.3, 0.02, 5, 14).rotateX(PI / 2).translate(u, 0.58, v), 0x23262a)));
      // lastik yığını, palet
      for (let i = 0; i < 9; i++) p.push(tint(new TorusGeometry(0.27, 0.11, 6, 14).rotateX(PI / 2).translate((job.kind ? 32.4 : 17.2) + 0.62 * (i % 3 === 2 ? 1 : 0), 0.13 + 0.21 * (i % 3 === 2 ? Math.floor(i / 3) : i % 3 ? i / 3 + 0.8 : i / 3), job.kind ? 35.2 : 29.4), 0x232427));
      for (let i = 0; i < 4; i++) p.push(block(1.2, 0.1, 1, job.kind ? 35.6 : 36.6, 0.06 + i * 0.14, job.kind ? 19.6 : 33, i % 2 ? 0xa57f52 : 0x8d6740));
      upright(q, { ...gent(job.no + 2), top: 0x2f4f6f, bottom: 0x2f4f6f, arms: "bel" }, job.kind ? 12.2 : 19, job.kind ? 19.8 : 20 + job.no, job.kind ? 0.4 : 1.4);
      q.lamps.push([lamps, 0xffe0a8]);
    }),
  );

  // ------------------------------------------------------------------ seyir tepesi
  site(
    "tepebasi",
    260,
    (p, q) => {
      const L = (x, z) => [x - LOOKOUT.x, z - LOOKOUT.z];
      p.push(drum(LOOKOUT.r - 0.6, 0.012, 0, 0.012, 0, 0xc9b894, 32));
      // çay ocağı
      const [u0, v0] = L(HUT.x0, HUT.z0),
        [u1, v1] = L(HUT.x1, HUT.z1),
        cu = (u0 + u1) / 2;
      slab(p, u0, v0, u1, v1, 0, 2.7, 0x9a6b42);
      for (let i = 0; i < 9; i++) slab(p, u0 - 0.03, v0 - 0.03, u1 + 0.03, v1 + 0.03, 0.15 + i * 0.3, 0.03, 0x7a5230);
      p.push(gable(v1 - v0 + 1.4, 1.3, u1 - u0 + 1, cu, 2.7, (v0 + v1) / 2, 0x7a3b28, true));
      flat(3.4, 1.25, cu, 1.62, v0 - 0.05, PI, q.warm);
      p.push(block(3.8, 0.09, 0.6, cu, 0.98, v0 - 0.25, 0xc9a878));
      for (let i = 0; i < 9; i++) p.push(tint(new BoxGeometry(0.62, 0.04, 1.5).rotateX(-0.3).translate(u0 - 0.1 + i * 0.62, 2.45, v0 - 0.7), i % 2 ? 0xf7f3e8 : 0xc7352b));
      p.push(block(4.4, 0.72, 0.1, cu, 3.15, v0 - 0.62, 0x23313a));
      sign(q.g, ["SEYİR TEPESİ ÇAY BAHÇESİ"], "#23313a", "#ffe27a", 4.3, 0.62, cu, 3.15, v0 - 0.68, PI, { frame: "#ffe27a" });
      // semaver ve bardaklar
      p.push(drum(0.15, 0.4, cu - 1.2, 1.24, v0 - 0.25, 0xd8b24a, 12, 0.19), tube(0.05, 0.2, cu - 1.2, 1.52, v0 - 0.25, 0xd8b24a, 8));
      for (let i = 0; i < 4; i++) p.push(tube(0.035, 0.1, cu - 0.4 + i * 0.3, 1.08, v0 - 0.25, 0xa8401c, 8, 0.042));
      upright(q, { ...gent(4), top: 0xf2f2f2, bottom: 0x23262b, arms: "bel" }, cu + 0.6, v0 + 0.35, 0, 0.02);
      // korkuluk, banklar, dürbünler
      for (let x = -8; x <= 8; x += 2) p.push(tube(0.06, 1, x, 0.5, -9.93, WOODY, 6));
      for (const y of [0.55, 1]) p.push(block(16.2, 0.08, 0.08, 0, y, -9.93, WOODY));
      for (const [x, z] of BENCHES) bench(p, ...L(x, z), 0);
      sitting(q, gent(3), BENCHES[0][0] - LOOKOUT.x - 0.3, 0.47, -6.4, 0);
      sitting(q, lady(5), BENCHES[0][0] - LOOKOUT.x + 0.4, 0.47, -6.4, 0);
      for (const [x, z] of SCOPES) {
        const [u, v] = L(x, z);
        p.push(tube(0.06, 1.2, u, 0.6, v, 0x2f5d8a, 8), drum(0.2, 0.06, u, 0.03, v, 0x2f5d8a, 12), tint(new CylinderGeometry(0.1, 0.13, 0.6, 10).rotateX(PI / 2).translate(u, 1.32, v - 0.05), 0x2f5d8a), block(0.2, 0.2, 0.22, u, 1.3, v + 0.2, 0xd8b24a));
      }
      // bayrak
      const [fx, fz] = L(FLAG.x, FLAG.z);
      p.push(tube(0.1, 12, fx, 6, fz, 0xe4e7ea, 10, 0.06), ball(0.16, fx, 12.05, fz, 0xd8b24a), drum(0.5, 0.3, fx, 0.15, fz, 0xcfc4ab, 14));
      const f = kit.flag();
      f.scale.setScalar(2.6);
      f.position.set(fx + 0.08, 10.6, fz);
      q.g.add(f);
      // ampuller
      const bulbs = [];
      for (let i = 0; i <= 12; i++) {
        const x = -8 + i * 1.1,
          y = 3 - 0.5 * (1 - ((i - 6) / 6) ** 2);
        p.push(ball(0.05, x, y, -7.6, 0xfff1cf));
        bulbs.push([x, y, -7.6, 0.55]);
        if (i < 12) p.push(tint(new BoxGeometry(1.12, 0.015, 0.015).rotateZ(atan2(-0.5 * (1 - ((i - 5) / 6) ** 2) + 0.5 * (1 - ((i - 6) / 6) ** 2), 1.1)).translate(x + 0.55, (y + 3 - 0.5 * (1 - ((i - 5) / 6) ** 2)) / 2, -7.6), 0x26292d));
      }
      for (const x of [-8, 5.2]) p.push(tube(0.04, 3, x, 1.5, -7.6, WOODY, 6));
      q.live = (t) => void (f.rotation.y = -0.5 + 0.13 * sin(t * 1.7) + 0.05 * sin(t * 4.3));
      q.lamps.push([bulbs, 0xffd48a], [[[cu, 1.9, v0 - 0.5, 1.6]], 0xffd48a]);
    },
    [LOOKOUT.x, LOOKOUT.y, LOOKOUT.z],
  );
  const bit = new PlaneGeometry(0.1, 0.1);
  return [new Mesh(bit, dial), new Mesh(bit, netting), new Mesh(bit, water), new InstancedMesh(bit, spray, 1), kit.flag()];
}

/** Yerler kurulmadan önce uzaktan görünen kaba hâlleri: tek çizimde bütün karşı yaka. */
export function makeSkyline(scene) {
  const HUE = { banka: 0xe6dcc6, barinak: 0xf4f1e8, villa: 0xf0e6d4, sanayi: 0xc4c8c4, tepe: 0xe0c49c },
    list = [];
  FAR_SITES.forEach(({ id, at, solids }) => {
    const hue = HUE[id.replace(/\d/, "")];
    if (hue)
      for (const [u0, v0, u1, v1, h = id === "banka" ? 9.4 : id[0] === "b" ? 5.6 : 6.4] of solids)
        if (h > 2.2) list.push({ id, x: at[0] + (u0 + u1) / 2, z: at[1] + (v0 + v1) / 2, w: u1 - u0, d: v1 - v0, h: h - 0.2, hue: new Color(hue).offsetHSL(0, 0, 0.12 * (dice(u0 * 9, v0 * 9) - 0.5)) });
  });
  const m = new InstancedMesh(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), cityLook(new MeshLambertMaterial({ color: 0xffffff })), list.length),
    o = new Object3D(),
    hidden = {};
  const set = (q, i, on) => {
    o.position.set(q.x, 0.05, q.z);
    o.scale.set(on ? q.w : 0, on ? q.h : 0, on ? q.d : 0);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  };
  list.forEach((q, i) => (set(q, i, true), m.setColorAt(i, q.hue)));
  m.frustumCulled = false;
  scene.add(m);
  return {
    /** O yerin ayrıntılısı görünürken kabası saklanır. */
    show(id, on) {
      if (!!hidden[id] === !on) return;
      hidden[id] = !on;
      list.forEach((q, i) => q.id === id && set(q, i, on));
      m.instanceMatrix.needsUpdate = true;
    },
    see: (on) => void (m.visible = on),
  };
}

/** Ormanın ve köy tarafının ortak parçaları: arazi şeridi, yol ve ağaç kümeleri. */
export function makeGrounds({ canvasTex, mergeGeometries, treeMap }) {
  let turf = null,
    tar = null,
    leaf = null;
  const grass = [new Color(0x6f8f48), new Color(0x8a9a55), new Color(0x57783a)],
    earth = new Color(0xa58c64);
  /** HILLS'in j0–j1 sıraları arasındaki zemin. paint(ton, x, z): o yerin rengini değiştirir */
  function land(j0, j1, paint) {
    const { x0, z0, step, nx, y, off } = HILLS,
      rows = j1 - j0 + 1,
      g = new PlaneGeometry(1, 1, nx - 1, rows - 1),
      pos = g.attributes.position,
      uv = g.attributes.uv,
      c = new Float32Array(pos.count * 3),
      tone = new Color();
    for (let i = 0; i < pos.count; i++) {
      const k = i + j0 * nx,
        x = x0 + (k % nx) * step,
        z = z0 + Math.floor(k / nx) * step;
      pos.setXYZ(i, x, y[k], z);
      uv.setXY(i, x / 6, z / 6);
      tone.copy(grass[Math.floor(3 * dice(k % nx, (k / nx) | 0))]);
      paint?.(tone, x, z);
      tone.lerp(earth, 0.75 * max(0, 1 - abs(off[k] - 3.4) / 3.2));
      if (z < 819) tone.lerp(earth, 0.5);
      c.set([tone.r, tone.g, tone.b], i * 3);
    }
    // PlaneGeometry'nin köşegeni hillAt'inkiyle aynı değildir; üçgenler ona uydurulur
    const at = (i, j) => j * nx + i,
      tri = [];
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < nx - 1; i++) tri.push(at(i, j), at(i, j + 1), at(i + 1, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1));
    g.setIndex(tri);
    g.setAttribute("color", new BufferAttribute(c, 3));
    g.computeVertexNormals();
    if (!turf) {
      turf = canvasTex(256, 256, (k) => {
        k.fillStyle = "#f2f2ee";
        k.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 4200; i++) {
          const v = 170 + ((i * 7919) % 85);
          k.fillStyle = `rgba(${v - 20},${v},${v - 45},.5)`;
          k.fillRect(256 * dice(i, 1, 41), 256 * dice(i, 2, 41), 1 + (i % 2), 2 + (i % 4));
        }
      });
      turf.wrapS = turf.wrapT = RepeatWrapping;
      turf = new MeshLambertMaterial({ map: turf, vertexColors: true });
    }
    const m = new Mesh(g, turf);
    m.receiveShadow = true;
    return m;
  }
  /** Yol: enine beş nokta, hepsi araziden alınır */
  function road(way) {
    const across = [-TRAIL_W, -TRAIL_W / 2, 0, TRAIL_W / 2, TRAIL_W],
      p = [],
      t = [],
      idx = [];
    let run = 0;
    way.forEach(([x, z], i) => {
      const a = way[max(0, i - 1)],
        b = way[min(way.length - 1, i + 1)],
        l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
        [sx, sz] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      if (i) run += hypot(x - way[i - 1][0], z - way[i - 1][1]);
      across.forEach((w, k) => {
        const [u, v] = [x + sx * w, z + sz * w];
        p.push(u, (v > HILLS.z0 ? hillAt(u, v) : 0) + 0.035, v);
        t.push(k / 4, run / 9);
        if (i && k) {
          const q = i * 5 + k;
          idx.push(q - 6, q - 1, q - 5, q - 5, q - 1, q);
        }
      });
    });
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3));
    g.setAttribute("uv", new BufferAttribute(new Float32Array(t), 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    if (g.attributes.normal.getY(p.length / 6 | 0) < 0) {
      for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
      g.setIndex(idx);
      g.computeVertexNormals();
    }
    if (!tar) {
      const map = canvasTex(256, 512, (k) => {
        const edge = k.createLinearGradient(0, 0, 256, 0);
        for (const [s, a] of [[0, 0], [0.045, 0.85], [0.1, 1], [0.9, 1], [0.955, 0.85], [1, 0]]) edge.addColorStop(s, `rgba(118,113,106,${a})`);
        k.fillStyle = edge;
        k.fillRect(0, 0, 256, 512);
        for (let i = 0; i < 5200; i++) {
          const v = 84 + ((i * 7919) % 66);
          k.fillStyle = `rgba(${v},${v - 3},${v - 8},.32)`;
          k.fillRect(14 + 228 * dice(i, 1, 43), 512 * dice(i, 2, 43), 2, 2);
        }
        for (const x of [72, 184]) ((k.fillStyle = "rgba(60,58,56,.12)"), k.fillRect(x - 14, 0, 28, 512));
        k.fillStyle = "rgba(240,232,205,.85)";
        k.fillRect(125, 40, 6, 170);
        k.fillRect(125, 296, 6, 170);
      });
      map.wrapT = RepeatWrapping;
      tar = new MeshLambertMaterial({ map, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    }
    const m = new Mesh(g, tar);
    m.receiveShadow = true;
    return m;
  }
  /** Çapraz iki yüzden bir ağaç */
  const tree = (i, x, z, h) => {
    const w = h * (0.75 + 0.19 * dice(i, 4, 77));
    return [0, 1].map((k) => new PlaneGeometry(w, h).translate(0.027 * w, h / 2 - 0.12, 0).rotateY(dice(i, 6, 77) * 1.5 + (k * PI) / 2).translate(x, hillAt(x, z), z));
  };
  function grove(list) {
    if (!leaf) ((leaf = treeLook(new MeshLambertMaterial({ map: treeMap, side: DoubleSide, alphaTest: 0.53, color: 0xb4c49a }))), (leaf.shadowSide = DoubleSide));
    const m = new Mesh(mergeGeometries(list), leaf);
    m.castShadow = true;
    return m;
  }
  /** Noktanın en yakın yola uzaklığı */
  const offRoad = (x, z) => {
    let d = 1e9;
    for (const way of [TRAIL, ...COUNTRY]) for (const [a, b] of way) d = min(d, hypot(a - x, b - z));
    return d;
  };
  return { land, road, tree, grove, offRoad };
}

/** Orman: tepeler, aralarından geçen yol ve ağaçlar. Yaklaşınca kurulur. */
export function makeWoods(scene, { land, road, tree, grove, offRoad }) {
  const root = new Object3D();
  let steps = null;
  function* build() {
    const add = (m) => (root.add(m), m);
    add(land(0, HILLS.wood));
    scene.add(root);
    yield root;
    yield add(road(TRAIL));
    // ağaçlar: içlerinden geçilir, yolun ve seyir tepesinin önünü kapatmazlar
    const chunks = new Map();
    for (let i = 0; i < 620; i++) {
      const x = -188 + 376 * dice(i, 1, 77),
        z = 821 + 124 * dice(i, 2, 77);
      if (offRoad(x, z) < 6.8 || hypot(x - LOOKOUT.x, z - LOOKOUT.z) < LOOKOUT.r + 3) continue;
      // tepeden mahalleye bakan yön açık kalsın
      if (abs(x - LOOKOUT.x) < 40 && z < LOOKOUT.z) if (dice(i, 5, 77) < 0.75) continue;
      const key = Math.floor((x + 200) / 80);
      if (!chunks.has(key)) chunks.set(key, []);
      chunks.get(key).push(...tree(i, x, z, 4.6 + 3.6 * dice(i, 3, 77)));
    }
    for (const list of chunks.values()) yield add(grove(list));
  }
  return (x, z, h, inside) => {
    const near = !inside && hazeBetween(x, z, h, min(180, max(-180, x)), min(RIDGE + 20, max(z, 820))) < 2;
    root.visible = near;
    // karşı yakada açılan oyunda hepsi birden, yoldayken karede bir parça
    if (!near || steps === 0) return null;
    steps ??= build();
    const made = steps.next().value;
    if (!made) steps = 0;
    else if (z > 560) for (const _ of steps);
    return z > 560 ? root : made;
  };
}

/** Karşı kordon: kumsal ve gezinti yolu bu yakanınkinin aynası; ışıklar, bağlı kayıklar. sites.js'in parçalarını kullanır. */
export function farShore(p, q, { drum, ball, sign }) {
  const z = (v) => 2 * MIDSEA - v,
    lamps = [];
  for (let k = 0; k < 13; k++) {
    const x = -150 + k * 25;
    if (abs(x - BRIDGE.x) < 9) continue;
    p.push(tube(0.06, 3.6, x, 1.9, z(175), 0x2f4a56, 8), ball(0.19, x, 3.8, z(175), 0xfdf3d8));
    lamps.push([x, 3.8, z(175), 1.5]);
  }
  // banklar boğaza bakar; kıyıda kayalar
  for (const x of [-137, -87, -37, 13, 63, 88]) for (const s of [0, 1, 2]) p.push(block(1.6, 0.05, 0.13, x, 0.58, z(173.6) + s * 0.15, WOODY), ...(s ? [] : [block(0.07, 0.46, 0.4, x - 0.65, 0.35, z(173.45), IRON), block(0.07, 0.46, 0.4, x + 0.65, 0.35, z(173.45), IRON)]));
  for (const s of [-1, 1]) for (let k = 0; k < 40; k++) p.push(ball(0.9 + ((k * 37) % 10) / 12, s * (175.6 + ((k * 53) % 24) / 10), -0.25 + ((k * 29) % 10) / 14, z(176.4 + k * 1.15), [0x8d8a80, 0x77756d, 0xa09a8c][k % 3], 1.2, 0.8, 1));
  // barınağın önünde iskele ve balıkçı tekneleri
  for (let v = 177; v < 204; v += 0.5) p.push(block(2.6, 0.08, 0.44, 135, 0.36, z(v), [0x9a7448, 0x8d6740, 0xa57f52][Math.round(v * 2) % 3]));
  for (let v = 178; v <= 204; v += 4.3) for (const s of [-1.25, 1.25]) p.push(tube(0.13, 2.6, 135 + s, 0.1, z(v), 0x6d4e30, 8));
  for (const [x, v, a, hue] of [[131, 192, 0.1, 0x2f6fae], [139.4, 196, -0.15, 0xb8342c], [130.6, 202, 0.2, 0x3f8a5a], [140, 205, 3.3, 0xf4efe4]]) {
    const parts = [wrap([[0.02, 0.6, 2.4], [0.5, 1.05, 3.1], [1, 1.2, 3.4]], hue, 18), wrap([[1, 1.24, 3.44], [1.1, 1.24, 3.44]], 0xf4efe4, 18), drum(1.05, 0.05, 0, 0.72, 0, 0x9a7448, 14), block(1.2, 1.2, 1.4, 0, 1.4, 0.9, 0xf4efe4), block(1.3, 0.1, 1.6, 0, 2.05, 0.9, hue), block(1.22, 0.4, 1.1, 0, 1.6, 0.9, 0x33475a), tube(0.04, 2.2, 0, 2.6, -0.4, 0x6d4e30, 6)];
    for (const g of parts) p.push(g.rotateY(a).translate(x, SEA_LEVEL - 0.35, z(v)));
  }
  q.lamps.push([lamps, 0xffdf9e]);
  // iki kıyıda da köprü ayağının altındaki tabela
  sign(q.g, ["BOĞAZ KÖPRÜSÜ", "Yayalar kenardan yürüsün"], "#0b5fa5", "#ffffff", 3, 0.8, BRIDGE.x + 9.6, 1.7, z(QUAY - 8.2), PI);
  p.push(tube(0.05, 1.8, BRIDGE.x + 9.6, 0.9, z(QUAY - 8.3), 0x6d757b, 6));
}
