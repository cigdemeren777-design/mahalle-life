// Boğaz köprüsü ve boğazın uzaktan görünen kıyıları. Yolun yüksekliği map.js'teki deckAt'ten gelir;
// burada yolun gövdesi, korkuluklar, iki ayak, ana halatlar, askılar, gece ışıkları ve arka tepeler çizilir.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshLambertMaterial,
  Object3D,
  PlaneGeometry,
} from "./three.module.min.js";
import { block, glows, tint, tube } from "./city.js";
import { cityLook, ledLook, markLook } from "./look.js";
import { BRIDGE, EDGE, MIDSEA, PAVED, WATERLINE, deckAt, hazeBetween } from "./map.js";
import { dice } from "./far.js";

const { PI, max, min, sin, cos } = Math;
const X = BRIDGE.x,
  STEEL = 0xc9ced2,
  STEEL_LOW = 0x9fa7ad,
  CONCRETE = 0xb9b3a6,
  STONE = 0xc7b795;
/** Halatın yoldan uzaklığı, ayağın tepesi ve ortada halatın yola en yakın yeri */
const CABLE = { x: 8.2, top: 45.4, low: deckAt(MIDSEA) + 2.5, end: 179 };

/** Ana halatın yüksekliği. */
export function cableAt(z) {
  const q = z > MIDSEA ? 2 * MIDSEA - z : z,
    [tower] = BRIDGE.towers;
  if (q >= tower) return CABLE.low + (CABLE.top - CABLE.low) * ((MIDSEA - q) / (MIDSEA - tower)) ** 2;
  const t = max(0, (q - CABLE.end) / (tower - CABLE.end)),
    foot = deckAt(CABLE.end) + 0.3;
  return foot + (CABLE.top - foot) * t - 6.4 * t * (1 - t);
}
/** Yüzleri düz boyalı üçgen yığını: dörtgen dörtgen doldurulur. */
function sheet() {
  const pos = [],
    col = [],
    c = new Color();
  return {
    /** a, b, c, d: saat yönünün tersine köşeler */
    quad(a, b, d, e, hex) {
      c.set(hex);
      pos.push(...a, ...b, ...d, ...a, ...d, ...e);
      for (let i = 0; i < 6; i++) col.push(c.r, c.g, c.b);
    },
    done() {
      const g = new BufferGeometry();
      g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
      g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
      g.computeVertexNormals();
      return g;
    },
  };
}

/** Köprünün yolu boyunca giden şerit: [x0, x1] arası, yoldan lift kadar yüksek; dokusu yakanın yoluyla aynı ölçektedir. */
export function deckStrip(x0, x1, lift, uvAt, z0 = BRIDGE.z0, z1 = BRIDGE.z1, step = 4) {
  const n = Math.ceil((z1 - z0) / step),
    g = new PlaneGeometry(1, 1, 1, n),
    p = g.attributes.position,
    uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const z = z0 + (Math.floor(i / 2) / n) * (z1 - z0),
      x = i % 2 ? x1 : x0;
    p.setXYZ(i, x, deckAt(z) + lift, z);
    uv.setXY(i, ...uvAt(x, z));
  }
  g.computeVertexNormals();
  return g;
}

export function makeBridge(scene, kit) {
  const { mergeGeometries, canvasTex, roadMat, walkMat, roadUv, walkUv } = kit;
  const paint = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }),
    root = new Object3D();
  scene.add(root);
  const put = (g, m, shade = true) => {
    const o = new Mesh(g, m);
    o.receiveShadow = shade;
    root.add(o);
    return o;
  };

  // --- yol ve kaldırımlar ---
  const [zA, zB] = [BRIDGE.z0, BRIDGE.z1];
  put(deckStrip(X - 5.08, X + 5.08, 0, roadUv), roadMat);
  for (const s of [-1, 1]) put(deckStrip(min(X + s * 5.08, X + s * 6.7), max(X + s * 5.08, X + s * 6.7), 0.122, walkUv, PAVED, 2 * MIDSEA - PAVED), walkMat);
  // şerit çizgileri: ortada kesik, iki kenarda düz
  const lanes = [];
  for (let z = zA + 3; z < zB - 4; z += 6) lanes.push(deckStrip(X - 0.057, X + 0.057, 0.017, () => [0, 0], z, z + 2.5, 2.5));
  for (const s of [-4.72, 4.72]) lanes.push(deckStrip(X + s - 0.045, X + s + 0.045, 0.017, () => [0, 0], zA + 0.5, zB - 0.5));
  markLook(put(mergeGeometries(lanes), new MeshLambertMaterial({ color: 0xf7ead7 })));

  // --- gövde: kaldırım taşı, korkuluğun tabanı, çelik kutunun yanları ve altı ---
  const body = sheet(),
    STEP = 4;
  for (let z = zA; z < zB; z += STEP) {
    const w = min(z + STEP, zB),
      [h, k] = [deckAt(z), deckAt(w)];
    for (const s of [-1, 1]) {
      // kesit: [yoldan uzaklık, yoldan yükseklik, renk]
      const cut = [[5.08, 0], [5.08, 0.122, 0xe3d8c2], [6.62, 0.122, null], [6.62, 0.36, STEEL_LOW], [7.6, 0.36, STEEL], [7.6, -0.3, STEEL], [6.4, -1.3, STEEL_LOW], [0, -1.45, 0x7d858b]];
      for (let i = 1; i < cut.length; i++) {
        const [a, p] = cut[i - 1],
          [b, q, hex] = cut[i];
        if (hex === null) continue;
        body.quad([X + s * a, h + p, z], [X + s * b, h + q, z], [X + s * b, k + q, w], [X + s * a, k + p, w], hex);
      }
      // korkuluk: üstte kalın boru, altında iki ince
      for (const [y, r] of [[1.05, 0.045], [0.8, 0.02], [0.58, 0.02]])
        for (const [dx, dy, ex, ey] of [[-r, -r, -r, r], [-r, r, r, r], [r, r, r, -r]])
          body.quad([X + s * 6.72 + dx, h + y + dy, z], [X + s * 6.72 + ex, h + y + ey, z], [X + s * 6.72 + ex, k + y + ey, w], [X + s * 6.72 + dx, k + y + dy, w], y > 1 ? 0xe6e9eb : 0xb4bcc2);
    }
  }
  // --- iki başta taş dolgu: kumsaldan suya kadar ---
  const FILL = 36;
  for (const e of [-1, 1]) {
    const at = (u) => (e < 0 ? zA + u : zB - u);
    for (let u = 0; u < FILL; u += 3)
      for (const s of [-1, 1]) {
        const [z, w] = [at(u), at(u + 3)],
          low = -1.6;
        // taş sıraları: her sıra kendi tonunda
        const [h, k] = [deckAt(z) - 0.3, deckAt(w) - 0.3];
        for (let y = low, r = 0; y < max(h, k); y += 0.62, r++) {
          const t = y + 0.62,
            hue = new Color(STONE).multiplyScalar(0.86 + 0.2 * dice(u, r, e + s)).getHex();
          if (min(t, h) - y > 0.01 || min(t, k) - y > 0.01) body.quad([X + s * 7.62, min(y, h), z], [X + s * 7.62, min(t, h), z], [X + s * 7.62, min(t, k), w], [X + s * 7.62, min(y, k), w], hue);
        }
      }
    const z = at(FILL),
      h = deckAt(z) - 1.3;
    for (let y = -1.6, r = 0; y < h; y += 0.62, r++) body.quad([X - 7.62, y, z], [X + 7.62, y, z], [X + 7.62, min(h, y + 0.62), z], [X - 7.62, min(h, y + 0.62), z], new Color(STONE).multiplyScalar(0.84 + 0.2 * dice(r, e)).getHex());
  }
  put(body.done(), paint);

  // --- ayaklar, kirişler, ayakların suya oturduğu taban ---
  const parts = [],
    leg = (z, s) => {
      // aşağıda kalın, yukarıda ince; tepeye doğru içeri yatar
      const g = new BoxGeometry(1, 1, 1, 1, 6, 1),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const t = p.getY(i) + 0.5,
          y = -2 + (CABLE.top + 1.2 + 2) * t;
        p.setXYZ(i, X + s * (9.5 - 1.3 * t) + p.getX(i) * (2 - 0.55 * t), y, z + p.getZ(i) * (3.2 - 0.9 * t));
      }
      g.computeVertexNormals();
      return tint(g, STEEL);
    };
  for (const z of BRIDGE.towers) {
    const deck = deckAt(z);
    for (const s of [-1, 1]) {
      parts.push(leg(z, s));
      parts.push(block(2.1, 0.7, 3.1, X + s * CABLE.x, CABLE.top + 1.4, z, STEEL_LOW), tube(0.05, 2.2, X + s * CABLE.x, CABLE.top + 2.8, z, 0x8f979d, 6));
      parts.push(tint(new CylinderGeometry(3.1, 3.5, 3.4, 18).translate(X + s * 9.5, -0.1, z), CONCRETE), tint(new CylinderGeometry(3.6, 3.6, 0.35, 18).translate(X + s * 9.5, 1.7, z), 0xd8d2c4));
    }
    // yolun altındaki, ortadaki ve tepedeki kiriş
    for (const [y, h, d] of [[deck - 2.6, 1.7, 2.2], [deck + 13.5, 1.5, 1.7], [deck + 26.5, 1.4, 1.6], [CABLE.top - 0.6, 1.9, 1.9]]) {
      const t = (y + 2) / (CABLE.top + 3.2),
        half = 9.5 - 1.3 * t - (2 - 0.55 * t) / 2;
      parts.push(block(2 * half + 0.1, h, d, X, y, z, STEEL));
      if (y > deck) for (const s of [-1, 1]) parts.push(tint(new BoxGeometry(2.6, 0.6, d * 0.8).rotateZ(s * 0.78).translate(X + s * (half - 0.75), y - h / 2 - 0.7, z), STEEL));
    }
  }
  // kenar açıklığın kolonları ve halatların bağlandığı bloklar
  for (const e of [0, 1]) {
    const m = (z) => (e ? 2 * MIDSEA - z : z);
    for (const s of [-1, 1]) {
      const h = deckAt(m(219)) - 1.3;
      parts.push(tint(new CylinderGeometry(0.75, 0.85, h + 2, 12).translate(X + s * 4.6, h / 2 - 1, m(219)), CONCRETE));
      parts.push(block(1.5, 2.6, 7, X + s * 8.36, 0.75, m(CABLE.end + 0.8), CONCRETE), block(1.7, 0.2, 7.2, X + s * 8.36, 2.1, m(CABLE.end + 0.8), 0xd8d2c4));
    }
    parts.push(block(11, 0.9, 1.7, X, deckAt(m(219)) - 1.75, m(219), CONCRETE));
  }
  // korkuluk dikmeleri
  for (let z = zA + 2; z <= zB - 2; z += 2.6) for (const s of [-1, 1]) parts.push(tint(new BoxGeometry(0.05, 0.7, 0.05).translate(X + s * 6.72, deckAt(z) + 0.7, z), 0xb4bcc2));
  // iki baştaki tabela kemeri
  const gate = (z, a, lines) => {
    const y = deckAt(z);
    for (const s of [-1, 1]) parts.push(tube(0.15, 6.9, X + s * 7.1, y + 3.7, z, 0x6d757b, 8));
    parts.push(block(14.4, 0.2, 0.2, X, y + 7, z, 0x6d757b), block(14.4, 0.12, 0.12, X, y + 6.1, z, 0x6d757b));
    const [W, H] = [1024, 256],
      map = canvasTex(W, H, (c) => {
        c.fillStyle = "#0b5fa5";
        c.fillRect(0, 0, W, H);
        c.strokeStyle = "#fff";
        c.lineWidth = 8;
        c.strokeRect(12, 12, W - 24, H - 24);
        c.fillStyle = "#fff";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.font = "900 104px sans-serif";
        c.fillText(lines[0], W / 2, 94, W - 80);
        c.font = "700 64px sans-serif";
        c.fillText(lines[1], W / 2, 190, W - 80);
      }),
      m = new Mesh(new PlaneGeometry(8.8, 2.2), new MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.12 }));
    m.position.set(X, y + 6.7, z + 0.14 * (a ? -1 : 1));
    m.rotation.y = a;
    root.add(m);
    parts.push(block(8.9, 2.3, 0.1, X, y + 6.7, z, 0x6d757b));
  };
  gate(189, PI, ["BOĞAZ KÖPRÜSÜ", "Karşı yaka ↑"]);
  gate(2 * MIDSEA - 189, 0, ["BOĞAZ KÖPRÜSÜ", "Zeytinlik Mahallesi ↑"]);
  const frame = put(mergeGeometries(parts), paint);
  frame.castShadow = true;

  // --- ana halatlar ve askılar; gece renk değiştiren ışıklar bunların üstünde yürür ---
  const led = ledLook(new MeshLambertMaterial({ color: 0xd7dce0 })),
    ropes = sheet(),
    lines = [],
    SIDES = 6,
    ring = (z) => Array.from({ length: SIDES }, (_, i) => [0.27 * cos((i * PI * 2) / SIDES), 0.27 * sin((i * PI * 2) / SIDES)]),
    stops = [];
  for (let z = CABLE.end; z <= 2 * MIDSEA - CABLE.end + 0.01; z += (2 * MIDSEA - 2 * CABLE.end) / 132) stops.push(z);
  for (const s of [-1, 1]) {
    const cx = X + s * CABLE.x,
      r = ring();
    for (let i = 1; i < stops.length; i++) {
      const [z, w] = [stops[i - 1], stops[i]],
        [h, k] = [cableAt(z), cableAt(w)];
      for (let j = 0; j < SIDES; j++) {
        const [p, q] = [r[j], r[(j + 1) % SIDES]];
        ropes.quad([cx + p[0], h + p[1], z], [cx + q[0], h + q[1], z], [cx + q[0], k + q[1], w], [cx + p[0], k + p[1], w], 0xffffff);
      }
      lines.push(cx, h, z, cx, k, w);
    }
    for (let z = BRIDGE.towers[0] + 8; z < BRIDGE.towers[1] - 6; z += 6) {
      const [low, top] = [deckAt(z) + 0.1, cableAt(z)],
        r2 = 0.045;
      for (const [dx, dz, ex, ez] of [[-r2, -r2, r2, -r2], [r2, -r2, r2, r2], [r2, r2, -r2, r2], [-r2, r2, -r2, -r2]]) ropes.quad([cx + dx, low, z + dz], [cx + ex, low, z + ez], [cx + ex, top, z + ez], [cx + dx, top, z + dz], 0xffffff);
      lines.push(cx, low, z, cx, top, z);
      // askının yola bağlandığı kol
      ropes.quad([X + s * 7.55, low + 0.1, z - 0.2], [cx + s * 0.1, low + 0.1, z - 0.2], [cx + s * 0.1, low + 0.1, z + 0.2], [X + s * 7.55, low + 0.1, z + 0.2], 0xffffff);
    }
  }
  led.vertexColors = true;
  led.side = DoubleSide;
  put(ropes.done(), led, false);
  const wire = new BufferGeometry();
  wire.setAttribute("position", new BufferAttribute(new Float32Array(lines), 3));
  // uzaktan bir pikselden ince kalan askılar da çizgi olarak görünür
  root.add(new LineSegments(wire, ledLook(new LineBasicMaterial({ color: 0xc3cad0 }))));

  // --- gece ışıkları: halat boyunca ve ayakların tepesinde ---
  const beads = [];
  for (const s of [-1, 1]) for (let z = CABLE.end + 9; z < 2 * MIDSEA - CABLE.end - 8; z += 7.4) beads.push([X + s * CABLE.x, cableAt(z) + 0.35, z, 0.55]);
  const pearls = glows(scene, beads, 0xffffff, { led: true }),
    reds = glows(scene, BRIDGE.towers.flatMap((z) => [-1, 1].flatMap((s) => [[X + s * CABLE.x, CABLE.top + 4, z, 1.1], [X + s * 9.1, 22, z - 1.7, 0.7], [X + s * 9.1, 22, z + 1.7, 0.7]])), 0xff2a1c);

  /** Pusun içinden seçiliyorsa görünür. h: bakanın yüksekliği */
  return (t, x, z, h, night, inside) => {
    const on = !inside && hazeBetween(x, z, h, X, min(BRIDGE.z1, max(BRIDGE.z0, z))) < 1.9,
      lit = max(0, min(1, (night - 0.35) / 0.4));
    root.visible = on;
    for (const g of [pearls, reds]) g.visible = on && lit > 0.01;
    pearls.material.uniforms.power.value = lit * 0.8;
    pearls.material.uniforms.clock.value = t;
    reds.material.uniforms.power.value = lit * (0.35 + 0.65 * max(0, sin(t * 2.4)) ** 0.5);
    return on;
  };
}

/**
 * Boğazın iki yanında uzayıp giden semtler: haritanın dışında kalan tepeler ve üstlerindeki evler.
 * Yalnızca görüntüdür; oralara gidilmez.
 */
export function makeCoast(scene, kit) {
  const { mergeGeometries } = kit;
  const o = new Object3D(),
    ground = new MeshLambertMaterial({ vertexColors: true }),
    walls = cityLook(new MeshLambertMaterial({ vertexColors: true })),
    list = [],
    smooth = (a, b, v) => {
      const t = min(1, max(0, (v - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
  /** Tepenin yüksekliği: u haritanın kenarından dışarı, v kıyıdan içeri */
  const rise = (u, v, k) => {
    const wave = 0.5 + 0.28 * sin(u * 0.011 + k * 2.1) + 0.22 * sin(u * 0.023 + v * 0.017 + k),
      shore = smooth(-6, 26, v);
    return shore * (1.2 + smooth(0, 120, u) * (5 + 38 * wave * smooth(8, 190, v)) + 9 * smooth(230, 420, v));
  };
  const house = mergeGeometries([
    tint(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), 0xffffff),
    tint(new ConeGeometry(0.78, 0.3, 4, 1).rotateY(PI / 4).translate(0, 1.15, 0), 0xd06a45),
  ]);
  const hues = [0xf3ead6, 0xe9d3b4, 0xf0c9a4, 0xe4e6e2, 0xd9c3a0, 0xf2dcc0, 0xcfd8dc];
  for (const [side, k] of [[-1, 0], [1, 1]])
    for (const far of [0, 1]) {
      const NU = 26,
        NV = 14,
        U = 760,
        V = far ? 390 : 378,
        g = new PlaneGeometry(1, 1, NU, NV),
        p = g.attributes.position,
        c = new Float32Array(p.count * 3),
        tone = new Color(),
        seed = k * 2 + far,
        at = (u, v) => [side * (EDGE + 5 + u), far ? 2 * MIDSEA - WATERLINE + v : WATERLINE - v];
      for (let i = 0; i < p.count; i++) {
        const s = i % (NU + 1),
          r = Math.floor(i / (NU + 1)),
          u = U * (s / NU) ** 1.5,
          v = -8 + (V + 8) * (r / NV) ** 1.35,
          [x, z] = at(u, v),
          y = -1.4 + 1.4 * smooth(-8, 0, v) + rise(u, v, seed);
        p.setXYZ(i, x, y - (u < 1 ? 0.6 : 0), z);
        // kıyıda taş, yukarıda ağaçlık
        tone.set(0xb8aa88).lerp(new Color(dice(s, r, seed) > 0.45 ? 0x5f7d45 : 0x7d8a52), smooth(2, 22, v));
        c.set([tone.r, tone.g, tone.b], i * 3);
      }
      // aynalanan parçalarda üçgenler ters döner
      if ((side < 0) === !!far) {
        const q = g.index.array;
        for (let i = 0; i < q.length; i += 3) [q[i], q[i + 1]] = [q[i + 1], q[i]];
      }
      g.setAttribute("color", new BufferAttribute(c, 3));
      g.computeVertexNormals();
      const land = new Mesh(g, ground),
        N = 230,
        town = new InstancedMesh(house, walls, N),
        hue = new Color();
      for (let i = 0; i < N; i++) {
        const u = 12 + 640 * dice(i, seed, 1) ** 1.5,
          v = 12 + 230 * dice(i, seed, 2) ** 1.4,
          [x, z] = at(u, v),
          w = 7 + 6 * dice(i, seed, 3),
          h = 5.5 + 9 * dice(i, seed, 4) ** 1.6;
        o.position.set(x, rise(u, v, seed) - 1.5, z);
        o.rotation.set(0, (dice(i, seed, 5) - 0.5) * 0.7, 0);
        o.scale.set(w, h, 7 + 5 * dice(i, seed, 6));
        o.updateMatrix();
        town.setMatrixAt(i, o.matrix);
        town.setColorAt(i, hue.set(hues[Math.floor(dice(i, seed, 7) * hues.length)]));
      }
      town.computeBoundingSphere();
      scene.add(land, town);
      list.push({ land, town, side, far });
    }
  return (x, z, h, inside) => {
    for (const { land, town, side, far } of list)
      land.visible = town.visible = !inside && hazeBetween(x, z, h, side * max(EDGE + 5, side * x), far ? max(2 * MIDSEA - WATERLINE, z) : min(WATERLINE, z)) < 1.9;
  };
}
