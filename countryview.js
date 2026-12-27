// Köy tarafının görüntüsü: vadi, göl, köy evleri, kamp, çiftlik ve eski havaalanı.
// Duvarların, direklerin yeri country.js'ten gelir; burada yalnızca çizilir.
import { BufferAttribute, Color, ConeGeometry, CylinderGeometry, BoxGeometry, Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshPhongMaterial, Object3D, PlaneGeometry, CircleGeometry, TorusGeometry } from "./three.module.min.js";
import { block, tint, tube } from "./city.js";
import { gent, lady, wrap } from "./folk.js";
import { COTTAGES, PLACES3, STRIP } from "./country.js";
import { gable, sitting, slab, upright } from "./farview.js";
import { COUNTRY, FAR_END, HILLS, LAKE, LAKE_Y, RIDGE, VALLEY, hazeBetween, hillAt, lakeDepth } from "./map.js";
import { dice } from "./far.js";

const { PI, abs, sin, cos, hypot, max, min } = Math;
const WOODY = 0x8d6740,
  STONE = 0xb9ad98,
  TILE = 0xb5583c;

/** Tarlalar: [x0, z0, x1, z1, iki rengi, sıraların yönü] */
const FIELDS = [
  [-66, 1194, -12, 1222, 0xd9b75a, 0xc79f3f, 0],
  [-60, 1228, -22, 1262, 0x8a6a45, 0x745636, 1],
  [-10, 1190, 26, 1236, 0x6fa045, 0x5b8a38, 1],
  [-160, 1272, -100, 1298, 0xd9b75a, 0xc79f3f, 0],
  [40, 1262, 92, 1298, 0x6fa045, 0x7fae4c, 0],
];
/** Yerin rengi: tarla sıraları, köy meydanının toprağı, göl kıyısının kumu, sararmış pist çimi */
function paint(tone, x, z) {
  for (const [a, b, c, d, one, two, turn] of FIELDS) if (x > a && x < c && z > b && z < d) return void tone.set(Math.round((turn ? x : z) / 3) % 2 ? one : two);
  const lake = lakeDepth(x, z);
  if (lake > -9) tone.lerp(SAND, min(1, (lake + 9) / 4));
  if (z > 1304 && z < 1396) tone.lerp(DRY, 0.55);
  if (hypot((x + 84) / 1.3, z - 1136) < 34) tone.lerp(DUST, 0.5);
}
const SAND = new Color(0xc9b58a),
  DRY = new Color(0xb3a764),
  DUST = new Color(0xb09a72);

/** Vadi: arazi şeritleri, yollar, göl, ağaçlar ve uzaktaki dağlar. Ormanı geçerken parça parça kurulur. */
export function makeCountry(scene, { land, road, tree, grove, offRoad }) {
  const root = new Object3D(),
    parts = [], // { m, z0, z1 }: pustan görünmeyen şerit çizilmez
    water = new MeshPhongMaterial({ color: 0x3f7f92, specular: 0x9fc4d4, shininess: 70, transparent: true, opacity: 0.86 });
  let steps = null;
  function* build() {
    scene.add(root);
    const add = (m, z0, z1) => (root.add(m), parts.push({ m, z0, z1 }), m),
      { z0, step, nz, wood } = HILLS,
      row = (j) => z0 + j * step;
    for (let j = wood; j < nz - 1; j += 33) {
      const k = min(nz - 1, j + 33);
      yield add(land(j, k, paint), row(j), row(k));
    }
    for (const way of COUNTRY) yield add(road(way), min(...way.map((p) => p[1])), max(...way.map((p) => p[1])));
    // göl
    const lake = new Object3D();
    LAKE.forEach(([x, z, r], i) => {
      const m = new Mesh(new CircleGeometry(r + 7, 40).rotateX(-PI / 2).translate(x, LAKE_Y + i * 0.004, z), water);
      lake.add(m);
    });
    yield add(lake, 1100, 1190);
    // pist: asfalt, çizgiler ve start ile finiş
    yield add(strip(), 1330, 1370);
    // ağaçlar: tepelerde sık, düzlükte tek tük; evlerin, tarlaların ve pistin üstünde yok
    const chunks = new Map(),
      clear = (x, z) =>
        offRoad(x, z) < 7 || lakeDepth(x, z) > -10 || (z > 1296 && z < 1398) || FIELDS.some(([a, b, c, d]) => x > a - 3 && x < c + 3 && z > b - 3 && z < d + 3) || PLACES3.some((s) => hypot(x - s.at[0], z - s.at[1]) < (s.id === "koy" ? 58 : 30));
    for (let i = 0; i < 760; i++) {
      const x = -188 + 376 * dice(i, 1, 78),
        z = 948 + 484 * dice(i, 2, 78),
        edge = abs(x) > 158 || z > 1398 || z < 1030;
      if ((z > 1380 && abs(x) < 30) || (!edge && dice(i, 5, 78) < 0.72) || clear(x, z)) continue;
      const key = Math.floor((z - 940) / 100) * 2 + (x > 0 ? 1 : 0);
      if (!chunks.has(key)) chunks.set(key, []);
      chunks.get(key).push(...tree(i, x, z, 4.6 + 3.8 * dice(i, 3, 78)));
    }
    for (const [key, list] of chunks) yield add(grove(list), 940 + (key >> 1) * 100, 1040 + (key >> 1) * 100);
    yield add(ranges(), RIDGE, FAR_END + 60);
  }
  return (x, z, h, inside) => {
    const near = !inside && hazeBetween(x, z, h, min(180, max(-180, x)), max(z, RIDGE + 15)) < 2;
    root.visible = near;
    if (!near) return null;
    for (const p of parts) p.m.visible = hazeBetween(x, z, h, x, min(p.z1, max(p.z0, z))) < 1.95;
    if (steps === 0) return null;
    steps ??= build();
    const made = steps.next().value;
    if (!made) return (steps = 0), null;
    // burada açılan oyunda hepsi birden
    if (z > RIDGE - 30) for (const _ of steps);
    return z > RIDGE - 30 ? root : made;
  };
}

/** Sınırın dışındaki dağlar: kaba bir ağ, haritanın içinde yerin altında kalır. */
function ranges() {
  const g = new PlaneGeometry(1, 1, 30, 24),
    p = g.attributes.position,
    c = new Float32Array(p.count * 3),
    tone = new Color();
  for (let i = 0; i < p.count; i++) {
    const s = i % 31,
      r = Math.floor(i / 31),
      x = -540 + s * 36,
      z = 936 + r * 34,
      out = max(abs(x) - 184, abs(x) < 170 ? -1 : z - 1426);
    p.setXYZ(i, x, out < 0 ? -12 : 9 + 26 * min(1, out / 200) * (0.45 + 0.55 * dice(s, r, 91)), z);
    tone.set(dice(r, s, 92) > 0.5 ? 0x63804a : 0x75894f);
    c.set([tone.r, tone.g, tone.b], i * 3);
  }
  g.setAttribute("color", new BufferAttribute(c, 3));
  g.computeVertexNormals();
  return new Mesh(g, new MeshLambertMaterial({ vertexColors: true }));
}

/** Pistin asfaltı ve çizgileri; düz renkli tek parça. */
function strip() {
  const list = [],
    y = VALLEY,
    quad = (x0, z0, x1, z1, h, hex) => list.push([x0, z0, x1, z1, h, new Color(hex)]);
  quad(-158, STRIP.z - STRIP.half, 158, STRIP.z + STRIP.half, 0.05, 0x5b5f60);
  // yamalar ve lastik izleri
  for (let i = 0; i < 26; i++) {
    const x = -150 + 296 * dice(i, 1, 61),
      z = STRIP.z - 9 + 16 * dice(i, 2, 61);
    quad(x, z, x + 2 + 5 * dice(i, 3, 61), z + 1 + 1.6 * dice(i, 4, 61), 0.056, i % 2 ? 0x515556 : 0x656a6a);
  }
  for (const lane of STRIP.lanes) for (const s of [-0.72, 0.72]) quad(STRIP.x0 - 5, STRIP.z + lane + s - 0.13, STRIP.x0 + 34, STRIP.z + lane + s + 0.13, 0.062, 0x3c3f40);
  const white = 0xf0eee4;
  for (const z of [-10.5, 10.5]) quad(-156, STRIP.z + z - 0.15, 156, STRIP.z + z + 0.15, 0.066, white);
  for (const z of [-4, 0, 4]) for (let x = STRIP.x0; x < STRIP.x1; x += 9) quad(x, STRIP.z + z - 0.08, x + 4.5, STRIP.z + z + 0.08, 0.066, white);
  quad(STRIP.x0 + 1.4, STRIP.z - 10.4, STRIP.x0 + 1.9, STRIP.z + 10.4, 0.068, white);
  // finiş: dama
  for (let i = 0; i < 26; i++) for (let k = 0; k < 3; k++) quad(STRIP.x1 + k * 0.8, STRIP.z - 10.4 + i * 0.8, STRIP.x1 + k * 0.8 + 0.8, STRIP.z - 9.6 + i * 0.8, 0.068, (i + k) % 2 ? 0x1c1d20 : white);
  // pist başlarındaki piyano tuşları
  for (const x of [-154, 146]) for (let i = 0; i < 8; i++) quad(x, STRIP.z - 9.4 + i * 2.5, x + 8, STRIP.z - 8 + i * 2.5, 0.068, white);
  const pos = [],
    nor = [],
    col = [];
  for (const [a, b, c, d, h, t] of list)
    for (const [x, z] of [[a, b], [a, d], [c, b], [c, b], [a, d], [c, d]]) (pos.push(x, y + h, z), nor.push(0, 1, 0), col.push(t.r, t.g, t.b));
  const g = new PlaneGeometry(1, 1);
  for (const n of ["uv"]) g.deleteAttribute(n);
  g.setIndex(null);
  for (const [n, v] of [["position", pos], ["normal", nor], ["color", col]]) g.setAttribute(n, new BufferAttribute(new Float32Array(v), 3));
  const m = new Mesh(g, new MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
  m.receiveShadow = true;
  return m;
}

/** Dört ayaklı hayvan: gövde, baş, bacaklar. kind: 0 inek, 1 koyun; yüzü a yönüne bakar */
function beast(p, x, z, a, kind, seed) {
  const add = (g) => p.push(g.rotateY(-a).translate(x, 0, z)),
    orb = (w, h, d, u, v, y, hex) => wrap([[y - h, 0.01, 0.01, u], [y - h * 0.7, w * 0.75, d * 0.75, u], [y, w, d, u], [y + h * 0.7, w * 0.75, d * 0.75, u], [y + h, 0.01, 0.01, u]], hex, 10).translate(v, 0, 0);
  if (kind) {
    add(orb(0.34, 0.34, 0.56, 0, 0, 0.66, 0xeee9dc));
    add(orb(0.13, 0.16, 0.2, -0.62, 0, 0.82, 0x2c2724));
    for (const [u, v] of [[-0.17, -0.3], [0.17, -0.3], [-0.17, 0.3], [0.17, 0.3]]) add(block(0.08, 0.42, 0.08, u, 0.21, v, 0x2c2724));
    return;
  }
  const hide = [0xf1ece2, 0x7a4a2c, 0x2b2725][seed % 3];
  add(orb(0.42, 0.44, 0.92, 0, 0, 1.06, hide));
  if (hide === 0xf1ece2) for (const [u, v, y] of [[0.3, -0.3, 1.2], [-0.3, 0.25, 1.15]]) add(orb(0.18, 0.2, 0.3, v, u, y, 0x2b2725));
  add(orb(0.18, 0.2, 0.34, -1.12, 0, 1.34, hide));
  add(block(0.2, 0.16, 0.1, 0, 1.26, -1.46, 0xd9a79a));
  for (const s of [-1, 1]) add(tint(new ConeGeometry(0.04, 0.22, 6).rotateZ(-s * 0.7).translate(s * 0.17, 1.6, -1), 0xe6dcc4));
  for (const [u, v] of [[-0.24, -0.6], [0.24, -0.6], [-0.24, 0.6], [0.24, 0.6]]) add(block(0.13, 0.74, 0.13, u, 0.37, v, hide));
  add(tube(0.025, 0.7, 0, 0.9, 0.93, 0x2b2725, 5));
}

/** Köy, kamp, çiftlik ve havaalanını sites.js'in düzenine ekler. Baştan derlensin diye özel malzemelerinden birer örnek verir. */
export function countrySites({ site, sign, dome, cone, drum, ball, arch, flat, kit }) {
  const at = (id) => {
    const s = PLACES3.find((q) => q.id === id);
    return [s.at[0], VALLEY, s.at[1]];
  };
  const trees = (p, id) => {
    for (const [i, [u, v, h]] of PLACES3.find((q) => q.id === id).trees.entries()) {
      p.push(tube(0.2, h * 0.5, u, h * 0.25, v, 0x6d5138, 8, 0.13));
      for (let k = 0; k < 5; k++) p.push(ball(h * (0.2 + 0.05 * dice(i, k, 7)), u + h * 0.17 * sin(k * 1.9), h * (0.55 + 0.08 * k), v + h * 0.17 * cos(k * 1.9), [0x54773a, 0x618643, 0x4a6b33][(i + k) % 3], 1, 0.82, 1));
    }
  };
  /** Dört yana pencere; kapının olduğu yan (door) atlanır */
  const panes = (q, u, v, w, d, y, door, seed) => {
    for (const [dx, dz, a, len] of [[1, 0, PI / 2, d], [-1, 0, -PI / 2, d], [0, 1, 0, w], [0, -1, PI, w]]) {
      if (dx && dx === door) continue;
      for (const s of [-0.26, 0.26]) flat(0.95, 1.05, u + dx * (w / 2 + 0.03) + (dz ? s * len : 0), y, v + dz * (d / 2 + 0.03) + (dx ? s * len : 0), a, dice(seed, s * 100, a * 9) < 0.55 ? q.warm : q.glass);
    }
  };
  const table = (p, x, z, hex = 0xc9a878) => {
    p.push(drum(0.42, 0.05, x, 0.74, z, hex, 14), tube(0.045, 0.72, x, 0.36, z, 0x4b3a2a, 6));
    for (const s of [-1, 1]) p.push(block(0.36, 0.05, 0.36, x + s * 0.8, 0.44, z, WOODY), block(0.05, 0.9, 0.36, x + s * 0.99, 0.45, z, WOODY), block(0.05, 0.44, 0.3, x + s * 0.64, 0.22, z, WOODY));
    for (const s of [-0.16, 0.16]) p.push(tube(0.035, 0.09, x + s, 0.81, z + s, 0xa8401c, 8, 0.042));
  };

  // ------------------------------------------------------------------ köy
  site(
    "koy",
    220,
    (p, q) => {
      const WALLS = [0xf3ead8, 0xe9d6b8, 0xdfe6e4, 0xf0dcc0, 0xe6c9a4],
        lamps = [];
      COTTAGES.forEach(([u, v, w, d, n, door, hue, roof], i) => {
        const tall = n * 2.8,
          box = [u - w / 2, v - d / 2, u + w / 2, v + d / 2];
        slab(p, ...box, 0, tall, WALLS[hue]);
        // taş temel, ahşap hatıllar
        slab(p, box[0] - 0.05, box[1] - 0.05, box[2] + 0.05, box[3] + 0.05, 0, 0.8, STONE);
        for (let k = 1; k <= n; k++) slab(p, box[0] - 0.03, box[1] - 0.03, box[2] + 0.03, box[3] + 0.03, k * 2.8 - 0.16, 0.16, 0x7a5636);
        for (const a of [box[0], box[2]]) for (const b of [box[1], box[3]]) p.push(block(0.24, tall, 0.24, a, tall / 2, b, 0x7a5636));
        p.push(gable(roof ? d + 1.2 : w + 1.2, 1.9, roof ? w + 1 : d + 1, u, tall, v, TILE, !!roof));
        p.push(block(0.6, 1.8, 0.6, u + w * 0.22, tall + 1.3, v - d * 0.2, 0xa8604a), block(0.75, 0.12, 0.75, u + w * 0.22, tall + 2.2, v - d * 0.2, 0x8a4a38));
        const x = u + door * (w / 2 + 0.03);
        p.push(block(0.1, 2.1, 1.1, x, 1.05, v, [0x2f5d8a, 0x7a3b28, 0x2f6b4f][i % 3]), block(1.1, 0.16, 1.8, x + door * 0.55, 0.08, v, STONE));
        p.push(tint(new BoxGeometry(1.3, 0.07, 2).rotateZ(-door * 0.25).translate(x + door * 0.55, 2.5, v), TILE));
        for (let f = 0; f < n; f++) panes(q, u, v, w, d, 1.7 + f * 2.8, f ? 0 : door, i * 7 + f);
        // pencere önü sardunyaları
        if (i % 2) for (const s of [-1, 1]) p.push(block(0.24, 0.2, 1, x + door * 0.12, 0.98, v + s * d * 0.3, 0x9a5a3a), ball(0.2, x + door * 0.14, 1.18, v + s * d * 0.3, i % 4 === 1 ? 0xd8353f : 0xe88fb0, 1, 0.7, 2));
        lamps.push([x + door * 0.3, 2.3, v + 0.9, 0.9]);
      });
      // köy kahvesi: önü asmalı
      slab(p, -30.5, -1, -21.5, 11, 0, 3.4, 0xe8dcc2);
      p.push(gable(10.4, 1.7, 13, -26, 3.4, 5, TILE));
      flat(2, 2.2, -21.47, 1.2, 5, PI / 2, q.warm);
      for (const v of [1.4, 8.6]) flat(1.7, 1.4, -21.47, 1.7, v, PI / 2, q.warm);
      sign(q.g, ["KÖY KAHVESİ", "Pınarköy"], "#5a3a22", "#ffe9b8", 5, 0.9, -21.4, 3, 5, PI / 2, { frame: "#ffe9b8" });
      for (const v of [0, 5, 10]) p.push(tube(0.07, 2.7, -16.4, 1.35, v, WOODY, 7));
      for (let k = 0; k < 6; k++) p.push(block(5.4, 0.08, 0.08, -18.9, 2.74, k * 2, WOODY));
      for (let k = 0; k < 22; k++) p.push(ball(0.34 + 0.16 * dice(k, 1, 5), -21 + 4.6 * dice(k, 2, 5), 2.86, 10.4 * dice(k, 3, 5), k % 3 ? 0x5f8a3c : 0x76a04a, 1.3, 0.5, 1.3));
      table(p, -17.5, 0.6);
      table(p, -17.5, 10.8);
      table(p, -12, 11.4);
      sitting(q, gent(4), -18.3, 0.47, 10.8, PI / 2);
      sitting(q, gent(2), -16.7, 0.47, 10.8, -PI / 2);
      sitting(q, gent(3), -18.3, 0.47, 0.6, PI / 2);
      upright(q, { ...gent(0), arms: "bel" }, -20.9, 3, PI / 2);
      // meydandaki çınar
      p.push(tube(0.62, 4.4, -14, 2.2, 6, 0x7d6a50, 12, 0.42));
      for (let k = 0; k < 11; k++) p.push(ball(1.7 + 0.5 * dice(k, 1, 9), -14 + 2.7 * sin(k * 2.4) * (k ? 1 : 0), 5.4 + 0.22 * k, 6 + 2.7 * cos(k * 2.4) * (k ? 1 : 0), [0x5b8038, 0x6a9244, 0x4d7030][k % 3], 1, 0.75, 1));
      p.push(drum(1.3, 0.42, -14, 0.21, 6, STONE, 16));
      // çeşme
      p.push(block(0.5, 2.2, 3, -10.9, 1.1, 17, STONE), block(0.6, 0.3, 3.3, -10.9, 2.3, 17, 0xa3967f), block(0.7, 0.5, 2.4, -10.4, 0.25, 17, 0xa3967f), block(0.5, 0.02, 2.1, -10.4, 0.5, 17, 0x5fa3b4));
      for (const v of [16.4, 17.6]) p.push(tint(new CylinderGeometry(0.035, 0.035, 0.3, 6).rotateZ(PI / 2).translate(-10.5, 1.1, v), 0xb08a3a), tube(0.018, 0.6, -10.36, 0.8, v, 0xbfe4ee, 5));
      // bakkal
      slab(p, 13.5, -1.5, 22.5, 7.5, 0, 3.4, 0xe3ecdf);
      p.push(gable(10.2, 1.7, 10.2, 18, 3.4, 3, TILE));
      flat(3, 2, 13.47, 1.4, 1, -PI / 2, q.warm);
      p.push(block(0.1, 2.1, 1.1, 13.46, 1.05, 5, 0x2f6b4f));
      for (let k = 0; k < 8; k++) p.push(tint(new BoxGeometry(1.4, 0.05, 0.55).rotateZ(0.3).translate(12.8, 2.65, -0.7 + k * 0.55), k % 2 ? 0xf7f3e8 : 0x2f7a4a));
      sign(q.g, ["PINARKÖY BAKKALI"], "#2f7a4a", "#ffffff", 4.6, 0.7, 13.4, 3.1, 3, -PI / 2);
      for (const [v, hue] of [[0, 0xd8353f], [1, 0xf0a93a], [2, 0x6fa045]]) {
        p.push(block(0.7, 0.4, 0.8, 12.8, 0.5, v, WOODY));
        for (let k = 0; k < 6; k++) p.push(ball(0.11, 12.6 + 0.2 * (k % 3), 0.76, v - 0.2 + 0.4 * (k > 2), hue));
      }
      upright(q, { ...lady(7), wear: "pantolon" }, 12.2, 4.4, -PI / 2);
      // köy camii: tek kubbe, tek minare
      slab(p, -47.5, 7.5, -38.5, 16.5, 0, 5, 0xe6dcc8);
      slab(p, -47.7, 7.3, -38.3, 16.7, 5, 0.3, 0xc9bca0);
      p.push(drum(3.7, 0.9, -43, 5.7, 12, 0xe6dcc8, 20), dome(3.7, -43, 6.1, 12, 0x7d8a92, 0.85, 26), tube(0.05, 0.9, -43, 9.6, 12, 0xd8b24a), ball(0.14, -43, 9.5, 12, 0xd8b24a));
      p.push(drum(0.95, 2.2, -36.4, 1.1, 8, 0xd9ceb6, 12), tube(0.62, 12, -36.4, 8, 8, 0xe6dcc8, 14, 0.56), drum(1, 0.35, -36.4, 11.6, 8, 0xc9bca0, 14), cone(0.72, 2.8, -36.4, 15.4, 8, 0x7d8a92), ball(0.12, -36.4, 16.9, 8, 0xd8b24a));
      arch(1.4, 2, -38.46, 1.2, 12, PI / 2, q.warm);
      for (const v of [9, 15]) arch(0.8, 1.5, -38.46, 2.2, v, PI / 2, q.warm);
      for (const [u, v, a] of [[-45, 7.46, PI], [-41, 7.46, PI], [-45, 16.54, 0], [-41, 16.54, 0]]) arch(0.8, 1.5, u, 2.2, v, a, q.glass);
      // köy tabelası, sokak lambaları
      p.push(tube(0.06, 2.6, 9.6, 1.3, -1, 0x5c646a));
      sign(q.g, ["Pınarköy", "Rakım 3 · hoş geldiniz"], "#16498d", "#ffffff", 2.6, 1, 13.4, 1.7, -39.4, PI * 0.94);
      p.push(tube(0.05, 1.7, 12.4, 0.85, -39.4, 0x5c646a), tube(0.05, 1.7, 14.4, 0.85, -39.6, 0x5c646a));
      sign(q.g, ["T"], "#f1b91e", "#1a1b1f", 0.7, 0.7, 9.6, 2.6, -0.92, 0, { frame: "#1a1b1f", both: true });
      trees(p, "koy");
      q.lamps.push([[...lamps, [-19, 2.5, 2, 1.4], [-19, 2.5, 8, 1.4], [12.9, 2.7, 3, 1.4], [-38, 3.2, 12, 1.2]], 0xffd08a]);
    },
    at("koy"),
  );

  // ------------------------------------------------------------------ göl kampı
  site(
    "kamp",
    200,
    (p, q) => {
      // ateş
      for (let k = 0; k < 9; k++) p.push(ball(0.17, 0.62 * sin(k * 0.7), 0.1, 0.62 * cos(k * 0.7), k % 2 ? 0x8c867a : 0x746f66, 1, 0.8, 1));
      for (let k = 0; k < 4; k++) p.push(tint(new CylinderGeometry(0.07, 0.08, 0.9, 6).rotateX(1.15).rotateY(k * 1.57).translate(0, 0.24, 0), 0x4b3423));
      const flames = [0, 1, 2].map((k) => {
        const m = new Mesh(new ConeGeometry(0.26 - k * 0.06, 0.9 - k * 0.14, 7, 1, true).translate(0, 0.45, 0), new MeshBasicMaterial({ color: [0xff6a1a, 0xffa52a, 0xffe07a][k], transparent: true, opacity: 0.85 }));
        m.position.y = 0.12;
        q.g.add(m);
        return m;
      });
      q.live = (t) => flames.forEach((m, k) => (m.scale.set(1 + 0.12 * sin(t * 11 + k), 1 + 0.25 * sin(t * 9 + k * 2), 1 + 0.12 * cos(t * 10 + k)), (m.rotation.y = t * (1 + k))));
      // kütükler ve oturanlar
      for (const [u, v] of [[-3.2, 0], [0, -3.2], [0, 3.2]]) p.push(tint(new CylinderGeometry(0.24, 0.26, 2, 9).rotateX(u ? PI / 2 : 0).rotateZ(u ? 0 : PI / 2).translate(u, 0.24, v), 0x7a5a3a));
      sitting(q, gent(1), -3.2, 0.48, -0.45, PI / 2);
      sitting(q, { ...lady(3), wear: "pantolon" }, -3.2, 0.48, 0.45, PI / 2);
      sitting(q, gent(5), 0.4, 0.48, 3.2, 0);
      // çadırlar
      for (const [u, v, a, hue] of [[-9, -6, 0.9, 0xe07a2f], [-13, 2, 1.57, 0x2f7f9a], [-8, 9, 2.3, 0x6a9a3f]]) {
        const add = (g) => p.push(g.rotateY(-a).translate(u, 0, v));
        add(gable(2.6, 1.75, 3, 0, 0.02, 0, hue));
        add(gable(1.1, 1.2, 0.06, 0, 0.03, -1.52, 0x23262b));
      }
      // karavan
      p.push(block(2.3, 1.9, 5.4, 17, 1.4, -6, 0xf4f1e6), block(2.34, 0.4, 5.44, 17, 1.2, -6, 0x3f8f8a), block(2.1, 0.16, 5.1, 17, 2.42, -6, 0xe2ddcc), block(0.06, 1.6, 0.8, 15.84, 1.35, -7.2, 0xd9d3c2));
      for (const v of [-6, -4.4]) flat(0.9, 0.7, 15.83, 1.75, v, -PI / 2, q.warm);
      for (const s of [-1, 1]) p.push(tint(new CylinderGeometry(0.34, 0.34, 0.2, 14).rotateZ(PI / 2).translate(17 + s * 1.1, 0.34, -5.6), 0x1b1c1f));
      for (let k = 0; k < 7; k++) p.push(tint(new BoxGeometry(2, 0.04, 0.5).rotateZ(0.16).translate(14.9, 2.2, -7.6 + k * 0.5), k % 2 ? 0xf7f3e8 : 0x3f8f8a));
      // piknik masası, tabela
      p.push(block(0.9, 0.06, 2, 9, 0.76, 8, WOODY), block(0.3, 0.05, 2, 8.1, 0.45, 8, WOODY), block(0.3, 0.05, 2, 9.9, 0.45, 8, WOODY), block(1.7, 0.08, 0.1, 9, 0.42, 7.3, WOODY), block(1.7, 0.08, 0.1, 9, 0.42, 8.7, WOODY), block(0.1, 0.74, 0.1, 9, 0.37, 8, WOODY));
      p.push(tube(0.06, 2, 10, 1, 15, WOODY), tube(0.06, 2, 12.4, 1, 15, WOODY));
      sign(q.g, ["GÖL KAMPI", "Ateş başında yer var"], "#3d5a34", "#fff3cf", 3, 1, 11.2, 1.7, 15.07, 0, { frame: "#fff3cf" });
      p.push(block(3, 1, 0.05, 11.2, 1.7, 15, 0x3d5a34));
      // kıyıya çekilmiş kayıklar ve iskele
      for (const [u, v, a, hue] of [[16, -17, 0.4, 0xb8342c], [-14, -18.6, -0.3, 0x2f6fae]]) for (const g of [wrap([[0.02, 0.3, 1.1], [0.32, 0.62, 1.6], [0.62, 0.72, 1.8]], hue, 16), wrap([[0.62, 0.74, 1.84], [0.68, 0.74, 1.84]], 0xf4efe4, 16), block(1.1, 0.05, 0.3, 0, 0.5, 0.2, WOODY)]) p.push(g.rotateY(a).translate(u, hillAt(62 + u, 1196 + v) - VALLEY, v));
      for (let v = -19; v > -29; v -= 0.5) p.push(block(1.7, 0.07, 0.42, 5, -0.28, v, [0x9a7448, 0x8d6740, 0xa57f52][Math.round(-v * 2) % 3]));
      for (let v = -19.6; v > -29; v -= 3) for (const s of [-0.8, 0.8]) p.push(tube(0.09, 2, 5 + s, -0.9, v, 0x6d4e30, 7));
      trees(p, "kamp");
      const bulbs = [];
      for (let k = 0; k < 9; k++) bulbs.push([-9 + k * 2.2, 2.7 - 0.4 * (1 - ((k - 4) / 4) ** 2), 5.6, 0.5]);
      for (const [x, y, z] of bulbs) p.push(ball(0.05, x, y, z, 0xfff1cf));
      for (const x of [-9, 8.6]) p.push(tube(0.04, 2.8, x, 1.4, 5.6, WOODY, 6));
      q.lamps.push([bulbs, 0xffd48a], [[[0, 0.7, 0, 3.4]], 0xff8a3a]);
    },
    at("kamp"),
  );

  // ------------------------------------------------------------------ çiftlik
  site(
    "ciftlik",
    200,
    (p, q) => {
      // ahır
      slab(p, -17, -15, -3, -5, 0, 4.4, 0xa8382c);
      for (let k = 0; k < 13; k++) for (const v of [-15.02, -4.98]) p.push(block(0.06, 4.4, 0.05, -16.5 + k * 1.08, 2.2, v, 0x8d2c22));
      p.push(gable(11, 2.9, 14.8, -10, 4.4, -10, 0x6f5a4a, true));
      p.push(block(4, 3.4, 0.1, -10, 1.7, -4.94, 0xf1ead9), block(3.7, 3.1, 0.12, -10, 1.6, -4.92, 0x8d2c22));
      for (const s of [-1, 1]) p.push(tint(new BoxGeometry(0.16, 3.6, 0.06).rotateZ(s * 0.55).translate(-10 + s * 0.93, 1.6, -4.84), 0xf1ead9));
      // silo
      p.push(drum(1.6, 7.4, 1, 3.7, -10, 0xc9ced2, 20), dome(1.62, 1, 7.4, -10, 0x9fa7ad, 0.7, 20));
      for (let k = 1; k < 6; k++) p.push(drum(1.64, 0.08, 1, k * 1.25, -10, 0xa8b0b6, 20));
      // çiftlik evi
      slab(p, 8, 10, 16, 18, 0, 3.4, 0xf0e6d0);
      p.push(gable(9.4, 1.9, 9.2, 12, 3.4, 14, TILE), block(0.1, 2.1, 1.1, 7.96, 1.05, 14, 0x2f6b4f));
      panes(q, 12, 14, 8, 8, 1.7, -1, 77);
      // tezgâh: peynir ve ekmek
      p.push(block(1, 0.8, 1.6, 5.6, 0.4, 14, WOODY));
      for (let k = 0; k < 3; k++) p.push(drum(0.17, 0.14, 5.5, 0.88, 13.5 + k * 0.42, 0xf3e6b8, 12), ball(0.14, 5.85, 0.88, 13.4 + k * 0.42, 0xb9803f, 1, 0.7, 1.5));
      upright(q, { ...gent(2), wear: "pantolon", arms: "bel" }, 6.6, 12.6, -PI / 2);
      // çit ve hayvanlar
      for (const [u0, v0, u1, v1] of [[2, -20, 24, -20], [2, -4, 24, -4], [2, -20, 2, -4], [24, -20, 24, -4]]) {
        const long = max(u1 - u0, v1 - v0);
        for (const y of [0.5, 0.95]) p.push(block(u1 - u0 || 0.07, 0.1, v1 - v0 || 0.07, (u0 + u1) / 2, y, (v0 + v1) / 2, 0x9a7a52));
        for (let k = 0; k <= long; k += 2.2) p.push(block(0.12, 1.15, 0.12, u1 > u0 ? u0 + k : u0, 0.57, v1 > v0 ? v0 + k : v0, 0x86683f));
      }
      for (const [k, [u, v, a]] of [[6, -16, 0.4], [11, -9, 2.2], [17, -15, 4], [20, -7, 5.2]].entries()) beast(p, u, v, a, 0, k);
      for (const [u, v, a] of [[8, -7.4, 1.1], [14, -17.4, 3], [21, -12, 0.2], [9.6, -12.6, 5.5]]) beast(p, u, v, a, 1);
      // saman balyaları
      for (const [u, v] of [[-6, 6], [-4, 8], [-6.6, 8.6]]) p.push(tint(new CylinderGeometry(0.7, 0.7, 1.2, 16).rotateZ(PI / 2).rotateY(u).translate(u, 0.7, v), 0xd9b75a));
      // traktör
      const T = (g) => p.push(g.translate(-14, 0, 14));
      T(block(1, 0.8, 2.2, 0, 1.1, -0.8, 0xc7352b));
      T(block(1.3, 0.2, 1.5, 0, 1.1, 0.9, 0xc7352b));
      T(block(0.5, 0.5, 0.5, 0, 1.4, 1, 0x23262b));
      T(tube(0.05, 1, 0.3, 1.9, -1.2, 0x3a3d42));
      T(tint(new TorusGeometry(0.2, 0.03, 6, 14).rotateX(0.7).translate(0, 1.75, 0.35), 0x23262b));
      for (const s of [-1, 1]) {
        T(tint(new CylinderGeometry(0.78, 0.78, 0.4, 18).rotateZ(PI / 2).translate(s * 0.85, 0.78, 1), 0x1b1c1f));
        T(tint(new CylinderGeometry(0.36, 0.36, 0.44, 12).rotateZ(PI / 2).translate(s * 0.85, 0.78, 1), 0xe6b32a));
        T(tint(new CylinderGeometry(0.42, 0.42, 0.26, 14).rotateZ(PI / 2).translate(s * 0.72, 0.42, -1.5), 0x1b1c1f));
      }
      sign(q.g, ["KARATAŞ ÇİFTLİĞİ", "Süt · peynir · köy ekmeği"], "#7a3b28", "#fff3cf", 4, 1.1, 12, 2.75, 18.1, 0, { frame: "#fff3cf" });
      trees(p, "ciftlik");
      q.lamps.push([[[7.6, 2.4, 14, 1.2], [-10, 4, -4.4, 1.4]], 0xffd08a]);
    },
    at("ciftlik"),
  );

  // ------------------------------------------------------------------ eski havaalanı
  const bulbOff = 0x3a3428,
    [sx, sy, sz] = at("pist"),
    S = STRIP.x0 + 110; // pistin başı kendi yerinden ölçülür: finişten 220 metre uzakta, ayrı kurulur
  /** Pistin üstündeki kemer; iki yüzünde de yazar */
  const arcade = (p, q, x, lines, bg) => {
    for (const s of [-1, 1]) p.push(tube(0.16, 6, x, 3, s * 12.6, 0x33383d, 10));
    p.push(block(0.4, 1.3, 25.4, x, 6.2, 0, 0x33383d));
    for (const s of [-1, 1]) sign(q.g, lines, bg, "#ffffff", 7, 1.15, x + s * 0.22, 6.2, 0, (s * PI) / 2, { frame: "#ffffff" });
  };
  site(
    "start",
    230,
    (p, q) => {
      // tribün ve seyirciler
      for (let k = 0; k < 4; k++) slab(p, -1, 19 + k, 29, 20 + k, 0, 0.6 + k * 0.6, k % 2 ? 0xb9ad98 : 0xa99d88);
      [gent(1), lady(3), gent(4), gent(0), lady(6), gent(5), gent(2)].forEach((o, k) => sitting(q, { ...o, wear: "pantolon" }, 2 + k * 4, 0.62 + (k % 3) * 0.6, 19.5 + (k % 3), 0));
      sign(q.g, ["DRAG · 220 METRE", "Yan yana dört şerit"], "#1c1d22", "#ffce32", 9, 1.5, 14, 4.2, 23.2, PI, { frame: "#ffce32" });
      p.push(block(9.2, 1.7, 0.12, 14, 4.2, 23.3, 0x1c1d22), tube(0.09, 5, 10, 2.5, 23.4, 0x6d757b), tube(0.09, 5, 18, 2.5, 23.4, 0x6d757b));
      arcade(p, q, S, ["START"], "#1c1d22");
      // ışıklar finiş yönünden start çizgisine bakar: üç sarı, bir yeşil; çizginin iki yanında
      const lens = [];
      for (const s of [-1, 1]) {
        p.push(block(0.3, 4.5, 1.2, S + 22, 3, s * 12.4, 0x17181b), tube(0.1, 1, S + 22, 0.5, s * 12.4, 0x33383d));
        for (let k = 0; k < 4; k++) {
          const m = new Mesh(new CircleGeometry(0.42, 18).rotateY(-PI / 2), new MeshBasicMaterial({ color: bulbOff }));
          m.position.set(S + 21.8, 4.6 - k * 1.05, s * 12.4);
          q.g.add(m);
          lens.push([m, k]);
        }
      }
      let shown = -1;
      q.live = () => {
        const on = kit.stripLights();
        if (on === shown) return;
        shown = on;
        for (const [m, k] of lens) m.material.color.set(on === 4 ? (k === 3 ? 0x2cff72 : bulbOff) : k < on ? 0xffb21a : bulbOff);
      };
      // lastik duvarı
      for (let k = 0; k < 6; k++) for (let y = 0; y < 3; y++) p.push(tint(new TorusGeometry(0.36, 0.14, 6, 14).rotateX(PI / 2).translate(-12 + k * 1.3, 0.14 + y * 0.26, -13.4), k % 2 ? 0x1b1c1f : 0xe8e4da));
      q.lamps.push([[[S - 1.5, 6.9, -6, 2], [S - 1.5, 6.9, 6, 2], [14, 5.4, 21, 2]], 0xffe2b0]);
    },
    [sx - 110, sy, sz],
  );
  site(
    "pist",
    300,
    (p, q) => {
      // hangar: kemerli saç çatı
      slab(p, -46, -35, -22, -21, 0, 4.6, 0xaeb6b4);
      p.push(tint(new CylinderGeometry(7.1, 7.1, 24.4, 22, 1, false, 0, PI).rotateZ(PI / 2).scale(1, 0.5, 1).translate(-34, 4.6, -28), 0x8f999a));
      for (let k = 0; k < 9; k++) p.push(block(0.08, 4.6, 0.06, -45 + k * 2.75, 2.3, -20.97, 0x98a09e));
      p.push(block(14, 4, 0.1, -34, 2, -20.95, 0x5d6a6e), block(0.12, 4, 0.14, -34, 2, -20.93, 0x465055));
      sign(q.g, ["HANGAR 2"], "#5d6a6e", "#f4efe0", 4, 0.8, -34, 4.3, -20.86, 0);
      // kule
      p.push(block(3.4, 8, 3.4, 24, 4, -29, 0xdcd6c6), block(5.2, 0.3, 5.2, 24, 8.1, -29, 0x8f8a7c), block(5.3, 0.3, 5.3, 24, 10.9, -29, 0xb8342c), block(4.4, 0.7, 4.4, 24, 8.5, -29, 0xdcd6c6));
      for (const [dx, dz, a] of [[0, 2.24, 0], [0, -2.24, PI], [2.24, 0, PI / 2], [-2.24, 0, -PI / 2]]) flat(4.4, 1.9, 24 + dx, 9.8, -29 + dz, a, q.warm);
      p.push(tube(0.05, 2.6, 24, 12.2, -29, 0x6d757b), ball(0.12, 24, 13.5, -29, 0xff3a2c), block(0.1, 2.1, 1, 22.26, 1.05, -29, 0x4b5a62));
      arcade(p, q, STRIP.x1, ["FİNİŞ"], "#c7352b");
      const sock = new Mesh(new CylinderGeometry(0.16, 0.34, 2.2, 10, 1, true).rotateZ(PI / 2).translate(1.1, 0, 0), new MeshLambertMaterial({ color: 0xe8642a, side: 2 }));
      sock.position.set(44, 5, -20);
      q.g.add(sock);
      p.push(tube(0.06, 5.2, 44, 2.6, -20, 0xe4e7ea));
      q.live = (t) => {
        sock.rotation.set(0, 0.5 + 0.2 * sin(t * 0.7), -0.12 + 0.05 * sin(t * 3));
      };
      // eski pervaneli uçak: burnu güneye bakar
      const A = (g) => p.push(g.translate(66, 0, -24));
      A(wrap([[-3.4, 0.5, 0.5], [-2, 0.86, 0.86], [1.6, 0.8, 0.8], [6.2, 0.22, 0.26]], 0xe6e2d4, 16).rotateX(-PI / 2).translate(0, 1.5, 3));
      A(block(15, 0.16, 2.2, 0, 1.75, 0.8, 0xd8d3c2));
      A(block(5, 0.12, 1.1, 0, 1.7, -5.6 + 3, 0xd8d3c2));
      A(block(0.12, 1.7, 1.2, 0, 2.5, -2.7, 0xb8342c));
      A(block(1, 0.6, 1.6, 0, 2.4, 1.4, 0x33475a));
      A(block(0.16, 2.3, 0.08, 0, 1.5, 6.5, 0x3a2d22));
      A(ball(0.2, 0, 1.5, 6.5, 0xb8342c));
      for (const s of [-1, 1]) (A(tube(0.06, 1.1, s * 1.3, 0.8, 1.4, 0x6d757b)), A(tint(new CylinderGeometry(0.32, 0.32, 0.18, 12).rotateZ(PI / 2).translate(s * 1.3, 0.32, 1.4), 0x1b1c1f)));
      // konteynerler
      for (const [u, hue] of [[52, 0x2f6fae], [58.6, 0xb5532a]]) {
        p.push(block(6.1, 2.6, 2.5, u, 1.3, 20, hue));
        for (let k = 0; k < 11; k++) p.push(block(0.12, 2.4, 2.56, u - 2.7 + k * 0.54, 1.3, 20, new Color(hue).multiplyScalar(0.85).getHex()));
      }
      sign(q.g, ["ESKİ HAVAALANI", "Pist yarışa açık"], "#3a4350", "#ffffff", 4, 1.1, 9, 2, -31, PI, { frame: "#ffffff", both: true });
      for (const s of [-1.6, 1.6]) p.push(tube(0.05, 2, 9 + s, 1, -31, 0x5c646a));
      const edge = [];
      for (let x = -150; x <= 150; x += 25) for (const z of [-11.6, 11.6]) (p.push(tube(0.05, 0.35, x, 0.18, z, 0x5c646a, 6), ball(0.09, x, 0.4, z, 0xfff1cf)), edge.push([x, 0.45, z, 0.8]));
      q.lamps.push([edge, 0xfff0c0], [[[88.5, 6.9, 0, 2], [24, 9.8, -26, 1.6]], 0xffe2b0]);
    },
    at("pist"),
  );
  return [new Mesh(new PlaneGeometry(0.1, 0.1), new MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.9 }))];
}
