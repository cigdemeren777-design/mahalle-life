// Kıyafetlerin görüntüsü: şapka, gözlük, kolye, çanta; bir de Nermin Butik'in içi. Kuralları closet.js'te, ölçüleri halls.js'tedir.
import {
  BoxGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  Raycaster,
  RepeatWrapping,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "./three.module.min.js";
import { block, tint, tube } from "./city.js";
import { quads, veil } from "./mosque.js";
import { HEADS, ball, crop, disc, headKind, ring, shade, walls } from "./rooms.js";
import { BUTIK, HALLS, hallOf } from "./halls.js";
import { WEAR } from "./closet.js";

const { PI, sin, cos, min, max, abs, hypot, atan2, exp } = Math;
const FLOOR = 0.15;

// ------------------------------------------------------------------ baştakiler
/** Başın y yüksekliğindeki çevresi: [y, yarı en, yarı derinlik, z] */
const girth = (H, y, k = 1, more = 0) => {
  const c = min(1, max(0, (y - H.eye[1]) / (H.top - H.eye[1]))),
    s = max(0, 1 - c * c) ** 0.4;
  return [y, max(0.003, H.w * s * k + more), max(0.003, H.d * s * k + more), H.z];
};
/** Şapkanın altında saçın sığdığı kubbe */
const DOME = { sapka: 0.99, ters: 0.99, bere: 1, kasket: 0.8, bandana: 0.95, fotr: 0.99 };
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** Siperlik: başın önünden öne doğru uzanan kavis; turn: PI ise arkaya bakar */
function visor(H, y, hex, reach, turn = 0) {
  const [, w, d, z] = girth(H, y, 1.02),
    N = 9,
    at = (k, r, drop) => {
      const a = (k / N) * 2.1 - 1.05,
        out = reach * (1 - 0.42 * (a / 1.05) ** 2) * r,
        c = a + turn;
      return [(w + 0.004) * sin(c) + out * sin(a * 0.35 + turn), y + 0.006 - drop - r * (0.016 + 0.016 * (a / 1.05) ** 2), z - (d + 0.004) * cos(c) - out * cos(a * 0.35 + turn)];
    },
    list = [];
  for (let k = 0; k < N; k++) {
    list.push([at(k, 0, 0), at(k + 1, 0, 0), at(k + 1, 1, 0), at(k, 1, 0)]);
    list.push([at(k, 0, 0.009), at(k, 1, 0.009), at(k + 1, 1, 0.009), at(k + 1, 0, 0.009)]);
    list.push([at(k, 1, 0), at(k + 1, 1, 0), at(k + 1, 1, 0.009), at(k, 1, 0.009)]);
  }
  return quads(list, hex);
}
const HATS = {
  sapka(H, a, b, turn = 0) {
    const y0 = H.brim,
      front = turn ? 1 : -1,
      [, , d, z] = girth(H, y0 + 0.055, 1.03);
    return [
      veil([...steps(H.top + 0.012, y0, 8).map((y) => girth(H, y - 0.012 * ((y - y0) / (H.top - y0)), 1.05, 0.003))], a),
      veil([girth(H, y0 + 0.012, 1.05, 0.005), girth(H, y0 - 0.006, 1.05, 0.005)], a),
      visor(H, y0, turn ? a : b === 0xf2b632 ? a : b, 0.098, turn),
      ball(0.0085, 0, H.top + 0.008, z, b),
      // öndeki işleme; ters takılınca arkadaki ayar bandı alında kalır
      turn
        ? tint(new BoxGeometry(0.075, 0.018, 0.008).translate(0, y0 + 0.012, H.z - girth(H, y0, 1.05, 0.006)[2]), b)
        : tint(new SphereGeometry(1, 14, 8).scale(0.034, 0.026, 0.008).translate(0, y0 + 0.055, z + front * (d + 0.002)), b),
    ];
  },
  ters: (H, a, b) => HATS.sapka(H, a, b, PI),
  bere(H, a, b) {
    const y0 = H.brim - 0.018;
    return [
      veil(steps(H.top + 0.028, y0 + 0.03, 8).map((y) => girth(H, y - 0.026 * ((y - y0) / (H.top - y0)), 1.05, 0.004)), a),
      veil([girth(H, y0 + 0.048, 1.08, 0.004), girth(H, y0 + 0.042, 1.08, 0.012), girth(H, y0 + 0.006, 1.08, 0.013), girth(H, y0, 1.06, 0.004)], b),
      ...Array.from({ length: 14 }, (_, k) => {
        const c = (k / 14) * 2 * PI,
          [, w, d, z] = girth(H, y0 + 0.024, 1.08, 0.0135);
        return tint(new BoxGeometry(0.0045, 0.036, 0.004).rotateY(-c).translate(w * sin(c), y0 + 0.024, z - d * cos(c)), a);
      }),
    ];
  },
  kasket(H, a, b) {
    const y0 = H.brim,
      [, w, d, z] = girth(H, y0, 1.03),
      up = (H.top - y0) * 0.62;
    return [
      veil([[y0 + up, 0.004, 0.004, z + 0.012], [y0 + up - 0.004, w * 0.55, d * 0.6, z + 0.008], [y0 + up - 0.022, w * 0.98, d * 1, z], [y0 + up * 0.5, w * 1.19, d * 1.13, z - 0.012], [y0 + 0.022, w * 1.17, d * 1.12, z - 0.014], [y0 - 0.002, w * 1.03, d * 1.02, z]], a),
      visor(H, y0 + 0.004, b, 0.07),
      ball(0.01, 0, y0 + up + 0.002, z + 0.012, b),
      // kumaşın dikişleri
      ...[0, 1, 2, 3].map((k) => tint(new BoxGeometry(0.003, 0.003, d * 1.15).rotateX(k % 2 ? -0.24 : 0.24).rotateY((k * PI) / 4).translate(0, y0 + up - 0.012, z), b)),
    ];
  },
  bandana(H, a, b) {
    const y0 = H.brim,
      list = [veil(steps(H.top - 0.004, y0 - 0.004, 8).map((y) => girth(H, y, 1.02, 0.002)), a), veil([girth(H, y0 + 0.022, 1.03, 0.004), girth(H, y0 - 0.012, 1.03, 0.004)], a)];
    // beyaz benekler
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 13 - j * 2; k++) {
        const y = y0 + 0.004 + j * (H.top - y0) * 0.24,
          [, w, d, z] = girth(H, y, 1.03, j ? 0.0035 : 0.0055),
          c = ((k + 0.5 * (j % 2)) / (13 - j * 2)) * 2 * PI;
        list.push(tint(new SphereGeometry(0.0062, 6, 4).scale(1, 1, 0.4).rotateY(-c).translate(w * sin(c), y, z - d * cos(c)), b));
      }
    // düğüm ve iki ucu
    const back = H.z + girth(H, y0, 1.03, 0.004)[2];
    list.push(ball(0.021, 0, y0 + 0.004, back + 0.006, a, 1.2, 0.9, 0.8));
    for (const s of [-1, 1]) list.push(quads([[[s * 0.006, y0, back + 0.008], [s * 0.045, y0 - 0.012, back + 0.016], [s * 0.062, y0 - 0.108, back + 0.026], [s * 0.02, y0 - 0.098, back + 0.024]]], a));
    return list;
  },
  fotr(H, a, b) {
    const y0 = H.brim + 0.004,
      [, w, d, z] = girth(H, y0, 1.04, 0.002),
      up = H.top - y0 + 0.02;
    return [
      veil([[y0 + up - 0.034, 0.003, d * 0.62, z], [y0 + up - 0.004, w * 0.42, d * 0.74, z - 0.004], [y0 + up - 0.008, w * 0.7, d * 0.86, z - 0.002], [y0 + up - 0.045, w * 0.86, d * 0.93, z], [y0 + 0.03, w * 0.99, d, z], [y0, w, d, z]], a),
      veil([[y0 + 0.034, w * 0.995 + 0.003, d + 0.003, z], [y0 + 0.002, w + 0.004, d + 0.004, z]], b),
      veil([[y0, w, d, z], [y0 - 0.006, w + 0.026, d + 0.024, z], [y0 - 0.004, w + 0.052, d + 0.05, z], [y0 + 0.004, w + 0.066, d + 0.058, z], [y0, w + 0.066, d + 0.058, z], [y0 - 0.01, w + 0.05, d + 0.048, z], [y0 - 0.011, w, d, z]], a, 36),
    ];
  },
};
/** Gözlükler; z: gözün önündeki yüzey */
const SPECS = {
  frame(H, z, hex, rx, ry, r) {
    const [ex, ey] = H.gaze,
      list = [];
    for (const s of [-1, 1]) {
      list.push(tint(new TorusGeometry(1, r / rx, 6, 26).scale(rx, ry, rx * 0.9).rotateY(-s * 0.14).translate(s * ex, ey, z), hex));
      list.push(tint(new TubeGeometry(new CatmullRomCurve3([[s * (ex + rx * 0.94), ey + ry * 0.35, z + 0.006], [s * (H.w - 0.014), ey + ry * 0.45, z + 0.055], [s * (H.w - 0.01), ey + ry * 0.4, H.z + 0.006]].map((p) => new Vector3(...p))), 8, r * 1.1, 5), hex));
    }
    list.push(tint(new TubeGeometry(new CatmullRomCurve3([new Vector3(-(ex - rx * 0.92), ey + ry * 0.25, z), new Vector3(0, ey + ry * 0.42, z - 0.007), new Vector3(ex - rx * 0.92, ey + ry * 0.25, z)]), 6, r * 1.1, 5), hex));
    return list;
  },
  glass: (H, z, hex, rx, ry) => [-1, 1].map((s) => tint(new SphereGeometry(1, 16, 8).scale(rx, ry, 0.007).rotateY(-s * 0.14).translate(s * H.gaze[0], H.gaze[1], z), hex)),
  gozluk: (H, z, a, b) => [...SPECS.frame(H, z, a, 0.034, 0.025, 0.0038), ...SPECS.glass(H, z - 0.001, b, 0.033, 0.024)],
  damla(H, z, a, b) {
    const lens = (rx, ry, d, hex) =>
      [-1, 1].map((s) => {
        const g = new SphereGeometry(1, 18, 10),
          p = g.attributes.position;
        // damla: alta ve dışa doğru uzar
        for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) (p.setX(i, p.getX(i) * (1 + 0.16 * p.getY(i)) - s * 0.1 * p.getY(i)), p.setY(i, p.getY(i) * 1.32));
        g.computeVertexNormals();
        return tint(g.scale(rx, ry, d).rotateY(-s * 0.14).translate(s * H.gaze[0], H.gaze[1] + 0.003, z), hex);
      });
    return [...lens(0.0372, 0.0262, 0.0045, a), ...lens(0.0342, 0.0234, 0.0085, b), ...SPECS.frame(H, z, a, 0.034, 0.024, 0.0022).slice(1).filter((_, i) => i !== 1), tint(new BoxGeometry(H.gaze[0] * 1.3, 0.004, 0.004).translate(0, H.gaze[1] + 0.027, z - 0.004), a)];
  },
  numara: (H, z, a) => SPECS.frame(H, z, a, 0.034, 0.026, 0.0044),
};

// ------------------------------------------------------------------ boyundakiler ve sırttakiler: gövdenin yüzeyine oturtulur
const ray = new Raycaster();
/** Gövdenin (x, y) noktasındaki yüzeyi (gövde ölçüsünde z); way −1 göğüs, 1 sırt */
function skinOf(human) {
  const { chest } = human.userData.rig;
  human.updateMatrixWorld(true);
  const inv = new Matrix4().copy(chest.matrixWorld).invert(),
    from = new Vector3(),
    dir = new Vector3(),
    body = chest.children.filter((m) => m.isMesh && m.geometry.attributes.position.count > 300);
  return (x, y, way, fallback) => {
    from.set(x, y, way).applyMatrix4(chest.matrixWorld);
    dir.set(0, 0, -way).transformDirection(chest.matrixWorld);
    ray.set(from, dir);
    ray.far = 2;
    const hit = ray.intersectObjects(body, false)[0];
    return hit ? hit.point.applyMatrix4(inv).z : fallback;
  };
}
const rope = (pts, r, hex, n = 24, seg = 6) => tint(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), n, r, seg), hex);
/** Yüzeyin üstünden geçen kayış: iki ucu ve genişliği; her noktada gövdeye yapışır */
function strap(at, a, b, way, w, hex, gap = 0.008) {
  const list = [],
    n = 9,
    p = (k) => {
      const x = a[0] + ((b[0] - a[0]) * k) / n,
        y = a[1] + ((b[1] - a[1]) * k) / n;
      return [x, y, at(x, y, way, way * 0.12) + way * gap];
    },
    l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
    [nx, ny] = [((b[1] - a[1]) / l) * w, (-(b[0] - a[0]) / l) * w];
  for (let k = 0; k < n; k++) {
    const u = p(k),
      v = p(k + 1),
      q = [[u[0] - nx, u[1] - ny, u[2]], [u[0] + nx, u[1] + ny, u[2]], [v[0] + nx, v[1] + ny, v[2]], [v[0] - nx, v[1] - ny, v[2]]];
    list.push(way < 0 ? q : q.reverse());
  }
  return quads(list, hex);
}
const BODY = {
  zincir(at, a) {
    const list = [],
      n = 26;
    for (let k = 0; k <= n; k++) {
      const b = (k / n) * 2 - 1,
        x = 0.088 * sin((b * PI) / 2),
        y = 0.45 + 0.125 * b * b;
      list.push(tint(new TorusGeometry(0.0125, 0.0042, 5, 10).scale(1, 1.25, 1).rotateY(k % 2 ? 0.5 : -0.5).rotateZ(b * 1.2).translate(x, y, at(x, y, -1, -0.12) - 0.008), a));
    }
    const z = at(0, 0.43, -1, -0.12);
    list.push(tint(new CylinderGeometry(0.021, 0.021, 0.006, 16).rotateX(PI / 2).translate(0, 0.424, z - 0.009), a), tint(new CylinderGeometry(0.014, 0.014, 0.008, 16).rotateX(PI / 2).translate(0, 0.424, z - 0.01), 0xf4dc8a));
    return list;
  },
  kunye(at, a) {
    const list = [];
    for (const s of [-1, 1]) list.push(rope([0, 1, 2, 3, 4].map((k) => { const x = s * (0.086 - 0.019 * k), y = 0.575 - 0.045 * k; return [x, y, at(x, y, -1, -0.12) - 0.005]; }), 0.0034, a, 14, 5));
    const z = at(0, 0.36, -1, -0.12) - 0.006;
    for (const [x, y, r, k] of [[-0.006, 0.366, 0.1, 0], [0.008, 0.358, -0.14, 1]]) list.push(tint(new BoxGeometry(0.03, 0.052, 0.004).rotateZ(r).translate(x, y, z - 0.004 * k), k ? a : 0xa9b0b6));
    return list;
  },
  atki(at, a, b) {
    const list = [],
      n = 20,
      stripe = (k) => (k % 4 < 2 ? a : b);
    for (let k = 0; k < n; k++) list.push(tint(new TorusGeometry(0.088, 0.036, 8, 2, (2 * PI) / n + 0.03).rotateZ((k / n) * 2 * PI).rotateX(PI / 2 - 0.12).translate(0, 0.592, 0.004), stripe(k)));
    for (const [x, lean, len] of [[-0.034, 0.1, 9], [0.04, -0.06, 7]])
      for (let k = 0; k < len; k++) {
        const y = 0.545 - k * 0.036,
          q = x + lean * 0.1 * k;
        list.push(tint(new BoxGeometry(0.068, 0.037, 0.018).rotateZ(-lean * 0.4).translate(q, y, at(q, y, -1, -0.13) - (x > 0 ? 0.026 : 0.012)), stripe(k)));
        if (k === len - 1) for (let j = -2; j <= 2; j++) list.push(tint(new BoxGeometry(0.006, 0.03, 0.006).translate(q + j * 0.014, y - 0.032, at(q, y, -1, -0.13) - (x > 0 ? 0.026 : 0.012)), b));
      }
    return list;
  },
  canta(at, a, b) {
    const back = at(0, 0.36, 1, 0.12),
      pad = (w, h, d, x, y, z, hex) => [block(w - 0.05, h, d, x, y, z, hex), block(w, h - 0.05, d - 0.02, x, y, z, hex), tint(new CylinderGeometry(0.03, 0.03, w - 0.05, 10).rotateZ(PI / 2).translate(x, y + h / 2 - 0.022, z + d / 2 - 0.03), hex), tint(new CylinderGeometry(0.03, 0.03, w - 0.05, 10).rotateZ(PI / 2).translate(x, y - h / 2 + 0.022, z + d / 2 - 0.03), hex)],
      dark = 0x203329,
      list = [...pad(0.29, 0.38, 0.14, 0, 0.33, back + 0.075, a), ...pad(0.22, 0.17, 0.05, 0, 0.245, back + 0.16, dark), block(0.24, 0.013, 0.145, 0, 0.435, back + 0.078, b), block(0.16, 0.012, 0.052, 0, 0.315, back + 0.162, b), rope([[-0.04, 0.515, back + 0.04], [0, 0.56, back + 0.03], [0.04, 0.515, back + 0.04]], 0.008, b, 10, 5)];
    for (const s of [-1, 1]) list.push(strap(at, [s * 0.098, 0.545], [s * 0.128, 0.2], -1, 0.02, dark, 0.012), tint(new BoxGeometry(0.042, 0.02, 0.03).translate(s * 0.1, 0.565, -0.01), dark), block(0.035, 0.03, 0.012, s * 0.116, 0.33, at(s * 0.116, 0.33, -1, -0.12) - 0.016, b));
    return list;
  },
  capraz(at, a, b) {
    const x = max(0.19, 0.2),
      list = [strap(at, [-0.1, 0.55], [0.17, 0.12], -1, 0.017, b, 0.012), strap(at, [-0.1, 0.55], [0.17, 0.12], 1, 0.017, b, 0.012), tint(new BoxGeometry(0.036, 0.018, 0.13).translate(-0.1, 0.572, 0), b)];
    list.push(block(0.075, 0.2, 0.25, x + 0.05, 0.02, 0.03, a), block(0.082, 0.12, 0.256, x + 0.05, 0.064, 0.03, b), block(0.012, 0.03, 0.04, x + 0.094, 0.012, 0.03, 0xd8b24a));
    return list;
  },
  baglama(at, a, b) {
    const back = at(0, 0.36, 1, 0.12),
      list = [],
      place = (g) => g.rotateZ(-0.42).translate(-0.02, 0.32, back + 0.085);
    list.push(place(tint(new SphereGeometry(1, 18, 12).scale(0.125, 0.19, 0.075).translate(0, -0.16, 0), a)));
    list.push(place(tint(new CylinderGeometry(0.032, 0.075, 0.24, 12).scale(1, 1, 0.75).translate(0, 0.1, 0), a)), place(tint(new CylinderGeometry(0.028, 0.032, 0.42, 10).translate(0, 0.42, 0), a)), place(tint(new BoxGeometry(0.062, 0.13, 0.05).translate(0, 0.68, 0), a)));
    // fermuar ve cep
    list.push(place(tint(new TorusGeometry(1, 0.03, 5, 30).scale(0.122, 0.187, 0.2).translate(0, -0.16, 0.0), b)), place(tint(new BoxGeometry(0.09, 0.11, 0.02).translate(0, -0.2, 0.072), 0x191b20)), place(tint(new BoxGeometry(0.006, 0.62, 0.006).translate(0.03, 0.36, 0.02), b)));
    list.push(strap(at, [0.1, 0.55], [-0.15, 0.13], -1, 0.02, b, 0.012), tint(new BoxGeometry(0.04, 0.02, 0.14).translate(0.1, 0.572, 0), b));
    return list;
  },
};

/** kit: { canvasTex, mergeGeometries, makePerson, castPlanar, mouth() } */
export function makeCloset(scene, { canvasTex, mergeGeometries, makePerson, castPlanar, mouth }) {
  const merge = (list) => {
    for (const v of list) for (const k of Object.keys(v.attributes)) ["position", "normal", "color", "uv"].includes(k) || v.deleteAttribute(k);
    return mergeGeometries(list.map((v) => (v.index ? v.toNonIndexed() : v)));
  };
  const matte = new MeshLambertMaterial({ vertexColors: true }),
    cloth = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }),
    lamp = new MeshBasicMaterial({ vertexColors: true });
  const put = (g, list, m) => {
    const o = new Mesh(merge(list), m);
    g.add(o);
    return o;
  };

  // ================================================================== üstündekiler
  const pressed = new WeakMap(), // saçın şapka altına sığmış hâli
    made = new WeakSet(),
    M4 = new Matrix4(),
    V = new Vector3();
  /** Kubbenin dışında kalan saç içeri itilir; şapkanın altındaki saç eskisi gibi görünür. */
  function press(mesh, head, H, k) {
    const src = mesh.geometry;
    if (made.has(src)) return;
    let g = pressed.get(src);
    if (!g || g.userData.k !== k) {
      mesh.updateWorldMatrix(true, false);
      const to = M4.copy(head.matrixWorld).invert().multiply(mesh.matrixWorld),
        back = new Matrix4().copy(to).invert(),
        at = src.attributes.position,
        list = [];
      for (let i = 0; i < at.count; i++) {
        V.fromBufferAttribute(at, i).applyMatrix4(to);
        const y = V.y;
        if (y < H.brim - 0.03) continue;
        const f = min(1, (y - H.brim + 0.03) / 0.03), // kenarda yumuşak geçiş
          top = H.brim + (H.top - H.brim) * k,
          c = min(1, max(0, (y - H.eye[1]) / (top - H.eye[1]))),
          s = max(0.02, 1 - c * c) ** 0.4,
          r = hypot(V.x / (H.w * s * 0.98), (V.z - H.z) / (H.d * s * 0.98));
        if (r <= 1 && y <= top) continue;
        const q = r > 1 ? 1 + (1 / r - 1) * f : 1;
        V.set(V.x * q, min(y, top - 0.004), H.z + (V.z - H.z) * q).applyMatrix4(back);
        list.push(i, V.x, V.y, V.z);
      }
      if (!list.length) g = src;
      else {
        g = src.clone();
        const p = g.attributes.position;
        for (let i = 0; i < list.length; i += 4) p.setXYZ(list[i], list[i + 1], list[i + 2], list[i + 3]);
        g.userData = { k };
      }
      pressed.set(src, g);
      made.add(g);
    }
    if (g === src) return;
    mesh.userData.loose = src;
    mesh.geometry = g;
  }
  const hats = new Map();
  /** list: [baş, göz, boyun, sırt] (closet.js); hide: gizlenecek yerlerin bitleri */
  function wear(human, list, style, hide = 0) {
    const d = human?.userData; // arabada oturanın ayrı bir modeli yoktur
    if (!d?.rig) return;
    const show = (list || []).map((v, i) => (v && !(hide & (1 << i)) ? v : 0)),
      key = list ? show.join() : "";
    if ((d.wearing || "") !== key) {
      for (const m of d.worn || []) m.removeFromParent();
      undo(d);
      d.worn = [];
      d.wearing = key;
      const { head, chest, fine } = d.rig,
        kind = headKind(style),
        H = HEADS[kind],
        on = (parent, i, make, m = cloth, share = "") => {
          const id = share && share + i;
          if (!id || !hats.has(id)) {
            const g = merge(make(WEAR[i]));
            if (id) hats.set(id, g);
            else d.own = g;
          }
          const o = new Mesh(id ? hats.get(id) : d.own, m);
          o.frustumCulled = false;
          o.castShadow = true;
          parent.add(o);
          d.worn.push(o);
          return o;
        };
      if (show[0] && head) {
        const w = WEAR[show[0] - 1];
        d.hat = { H, k: DOME[w[3]], head, chest };
        const o = on(head, show[0] - 1, ([, , , t, a, b]) => HATS[t](H, a, b), cloth, kind);
        if (kind === "halk" && (style % 6 === 2 || style === 8)) o.scale.set(1.06, 1, 1.06);
        if (fine) ((fine.userData.off = true), (d.bare = fine));
      }
      if (show[1] && head) on(head, show[1] - 1, ([, , , t, a, b]) => SPECS[t](H, H.z - H.d * 0.955, a, b), cloth, kind);
      if ((show[2] || show[3]) && chest) {
        const at = skinOf(human);
        for (const v of [show[2], show[3]])
          if (v) {
            const o = on(chest, v - 1, ([, , , t, a, b]) => BODY[t](at, a, b));
            o.userData.own = true;
          }
      }
    }
    // saçın yakın ve uzak hâli değiştikçe yeni biçim de bastırılır
    if (d.hat) {
      const { H, k, head, chest } = d.hat;
      for (const m of head.children) if (m.name === "sac") press(m, head, H, k);
      if (H === HEADS.halk) for (const root of [chest, head]) for (const m of root.children) if (m.isMesh && !d.worn.includes(m) && m !== d.hood && m.geometry.attributes.position.count > 200) press(m, head, H, k);
    }
  }
  /** Şapka çıkınca saç eski hâline döner. */
  function undo(d) {
    if (d.bare) ((d.bare.userData.off = false), (d.bare = null));
    if (!d.hat) return;
    for (const root of [d.hat.head, d.hat.chest]) for (const m of root.children) if (m.userData?.loose && made.has(m.geometry)) ((m.geometry = m.userData.loose), (m.userData.loose = null));
    d.hat = null;
  }

  // ================================================================== Nermin Butik
  const HALL = HALLS[hallOf("butik")],
    [SX, SZ] = HALL.at,
    shop = new Group();
  shop.position.set(SX, FLOOR, SZ);
  shop.visible = false;
  scene.add(shop);
  const S = { nermin: null, day: null, built: false, talk: false };
  const boards = () =>
    canvasTex(512, 512, (c) => {
      const text = (s, x, y, size, hex, w, font = "bold ") => ((c.fillStyle = hex), (c.font = font + size + "px sans-serif"), c.fillText(s, x, y, w)),
        fill = (hex, ...r) => ((c.fillStyle = hex), c.fillRect(...r));
      c.textAlign = "center";
      // duvardaki büyük yazı
      fill("#3a1c33", 0, 0, 512, 120);
      c.shadowColor = "#ff6fb0";
      c.shadowBlur = 22;
      text("Nermin", 200, 84, 84, "#ffd7ea", 330, "italic bold ");
      c.shadowBlur = 0;
      text("BUTİK", 430, 80, 38, "#f3c86a", 130);
      const poster = (x, a, b, one, two, three) => {
        fill(a, x, 130, 164, 200);
        fill(b, x + 8, 138, 148, 184);
        (text(one, x + 82, 186, 38, "#ffffff", 140), text(two, x + 82, 236, 46, "#ffe08a", 140), text(three, x + 82, 290, 19, "#ffffff", 140, ""));
      };
      poster(4, "#ffd1e4", "#c2497d", "YENİ", "SEZON", "Şapka, gözlük, çanta");
      poster(174, "#d8ecf2", "#2f7f92", "GÜNEŞ", "GÖZLÜĞÜ", "Deniz parlıyor!");
      poster(344, "#f4e3bd", "#a8742a", "DENEMEK", "BEDAVA", "Kabin solda");
      fill("#2b2126", 0, 340, 250, 56);
      text("DENEME KABİNİ", 125, 377, 28, "#ffd7ea", 232);
      fill("#c2497d", 260, 340, 250, 56);
      text("KASA", 385, 378, 34, "#ffffff", 200);
      // raftaki katlı kazaklar
      for (let k = 0; k < 8; k++) (fill(["#b3262c", "#e9e4d6", "#24365c", "#d8601f", "#6d428c", "#6b7046", "#7c838b", "#cf6f8f"][k], k * 64, 410, 60, 96), fill("rgba(0,0,0,.18)", k * 64, 434, 60, 3), fill("rgba(0,0,0,.18)", k * 64, 458, 60, 3), fill("rgba(0,0,0,.18)", k * 64, 482, 60, 3));
    });
  const planks = () =>
    canvasTex(256, 256, (c) => {
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 3; x++) {
          c.fillStyle = ["#d9b98f", "#d1af83", "#dfc199", "#cba87b"][(x * 5 + y * 3) % 4];
          c.fillRect(x * 128 - (y % 2) * 64, y * 32, 128, 32);
          c.strokeStyle = "rgba(96,66,36,.45)";
          c.strokeRect(x * 128 - (y % 2) * 64, y * 32, 128, 32);
          c.strokeStyle = "rgba(120,86,50,.2)";
          for (let k = 0; k < 3; k++) (c.beginPath(), c.moveTo(x * 128 - (y % 2) * 64 + 8, y * 32 + 8 + k * 8), c.lineTo(x * 128 - (y % 2) * 64 + 120, y * 32 + 6 + k * 9), c.stroke());
        }
    });
  /** Askıda duran üst: yakası, gövdesi ve iki kolu; yönü a */
  const hung = (x, y, z, a, hex, long = 0.62) => {
    const parts = [
      new BoxGeometry(0.38, long, 0.07).translate(0, -long / 2 - 0.05, 0),
      new BoxGeometry(0.11, long * 0.82, 0.08).rotateZ(0.16).translate(-0.235, -long * 0.46, 0),
      new BoxGeometry(0.11, long * 0.82, 0.08).rotateZ(-0.16).translate(0.235, -long * 0.46, 0),
    ].map((g) => tint(g, hex));
    parts.push(tint(new BoxGeometry(0.14, 0.05, 0.075).translate(0, -0.055, 0), 0x2b2126), tint(new TorusGeometry(0.03, 0.005, 5, 10, PI * 1.5).translate(0, 0.02, 0), 0xb9c1c8));
    return parts.map((g) => g.rotateY(a).translate(x, y, z));
  };
  const rail = (x0, z0, x1, z1, y, colors) => {
    const l = hypot(x1 - x0, z1 - z0),
      a = atan2(x1 - x0, z1 - z0),
      list = [tint(new CylinderGeometry(0.018, 0.018, l, 8).rotateX(PI / 2).rotateY(a).translate((x0 + x1) / 2, y, (z0 + z1) / 2), 0xb9c1c8)];
    const n = Math.floor(l / 0.17);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.7) / (n + 0.4);
      list.push(...hung(x0 + (x1 - x0) * t, y - 0.03, z0 + (z1 - z0) * t, a + 0.1 * sin(k * 2.3), colors[(k * 7) % colors.length], 0.56 + 0.12 * ((k * 5) % 3)));
    }
    return list;
  };
  /** Vitrin mankeni: başı düz, beyaz; üstünde ceket */
  const dummy = (x, z, a, coat, hat) => {
    const W = 0xf4efe6,
      list = [ball(0.105, 0, 1.6, 0, W, 0.86, 1.12, 0.95, 14), tint(new CylinderGeometry(0.045, 0.052, 0.14, 12).translate(0, 1.45, 0), W), tint(new CylinderGeometry(0.19, 0.15, 0.56, 16).scale(1, 1, 0.62).translate(0, 1.1, 0), coat), tint(new SphereGeometry(0.19, 16, 8).scale(1.05, 0.36, 0.64).translate(0, 1.37, 0), coat), tint(new CylinderGeometry(0.155, 0.17, 0.16, 16).scale(1, 1, 0.66).translate(0, 0.78, 0), 0x2a2f3a), disc(0.2, 0.025, 0, 0.012, 0, 0xb9c1c8)];
    for (const s of [-1, 1]) list.push(tint(new CylinderGeometry(0.056, 0.045, 0.6, 10).rotateZ(s * 0.12).translate(s * 0.235, 1.08, 0), coat), ball(0.045, s * 0.272, 0.75, 0, W, 0.8, 1.3, 0.8, 8), tint(new CylinderGeometry(0.075, 0.05, 0.7, 10).translate(s * 0.082, 0.37, 0), 0x2a2f3a));
    if (hat) list.push(tint(new SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI / 2).scale(0.108, 0.1, 0.118).translate(0, 1.64, 0.005), hat), tint(new CylinderGeometry(0.075, 0.075, 0.012, 14).scale(1, 1, 1).translate(0, 1.645, -0.105), hat));
    return list.map((g) => g.rotateY(-a).translate(x, 0.14, z));
  };
  function* raise() {
    const AREA = BUTIK.area,
      [U0, V0, U1, V1] = AREA,
      H = 3.1,
      [MU, MV] = [(U0 + U1) / 2, (V0 + V1) / 2],
      { on, pic, box } = walls(AREA),
      p = [],
      pics = [],
      shine = [],
      panes = [];
    const WALL = 0xf6ece6,
      ROSE = 0xd9a0b4,
      PLUM = 0x5a2a4c,
      WHITE = 0xfbf7f2,
      BRASS = 0xd8b24a,
      TONES = [0xb3262c, 0x24365c, 0xe9e4d6, 0xd8601f, 0x6d428c, 0x6b7046, 0x7c838b, 0xcf6f8f, 0x196260, 0x1a1b21];
    p.push(on("n", MU, H / 2, U1 - U0, H, WALL, 0), on("s", MU, H / 2, U1 - U0, H, ROSE, 0), on("e", MV, H / 2, V1 - V0, H, WALL, 0), on("w", MV, H / 2, V1 - V0, H, WALL, 0));
    p.push(tint(new PlaneGeometry(U1 - U0, V1 - V0).rotateX(PI / 2).translate(MU, H, MV), WHITE));
    for (const [side, m, w] of [["n", MU, U1 - U0], ["s", MU, U1 - U0], ["w", MV, V1 - V0], ["e", MV, V1 - V0]]) p.push(box(side, m, 0.08, w, 0.16, 0.03, WHITE), box(side, m, H - 0.07, w, 0.14, 0.09, WHITE), box(side, m, H - 0.18, w, 0.03, 0.11, BRASS));
    // kapı ve vitrin camı
    const D = 19;
    p.push(box("n", D, 1.16, 1.5, 2.32, 0.06, PLUM));
    panes.push(on("n", D, 1.22, 1.2, 2, 0xe8f4ff, 0.068));
    p.push(box("n", D, 1.16, 0.06, 2.1, 0.09, PLUM), box("n", D + 0.12, 1.1, 0.03, 0.5, 0.13, BRASS), block(1.7, 0.012, 1, D, 0.01, V0 + 0.62, 0x4a3440));
    const [w0, , w1, w3] = BUTIK.window;
    p.push(box("n", (w0 + w1) / 2, 1.6, w1 - w0, 2.4, 0.05, PLUM));
    panes.push(on("n", (w0 + w1) / 2, 1.6, w1 - w0 - 0.2, 2.2, 0xe8f4ff, 0.056));
    p.push(block(w1 - w0, 0.14, w3 - V0, (w0 + w1) / 2, 0.07, (V0 + w3) / 2, PLUM), block(w1 - w0 + 0.03, 0.02, 0.03, (w0 + w1) / 2, 0.14, w3, BRASS));
    p.push(...dummy(w0 + 0.75, V0 + 0.6, PI - 0.25, 0xc2497d, 0), ...dummy(w1 - 0.75, V0 + 0.62, PI + 0.3, 0x2f7f92, 0xb3262c));
    yield;
    // deneme kabini: kuzeybatı köşesi; perdesi yana toplanmış, arkası aynalı değil düz perde
    const [c0, , c1, c3] = BUTIK.cabin;
    p.push(block(0.06, 2.3, c3 - V0, c1, 1.15, (V0 + c3) / 2, PLUM), tint(new CylinderGeometry(0.02, 0.02, c1 - c0, 8).rotateZ(PI / 2).translate((c0 + c1) / 2, 2.32, c3), BRASS));
    for (let k = 0; k < 22; k++) p.push(tube(0.06, 2.22, c0 + 0.06 + (k * (c1 - c0 - 0.12)) / 21, 1.14, V0 + 0.09, k % 2 ? 0x8a4a72 : 0x9d5a84, 7));
    for (let k = 0; k < 5; k++) p.push(tube(0.055, 2.2, c0 + 0.07 + k * 0.045, 1.13, c3 - 0.02 + 0.05 * (k % 2), k % 2 ? 0xc2497d : 0xd05f90, 7));
    p.push(block(c1 - c0, 0.012, c3 - V0, (c0 + c1) / 2, 0.008, (V0 + c3) / 2, 0xcfa9bb));
    pics.push(tint2(crop(new PlaneGeometry(c1 - c0 - 0.1, 0.34).toNonIndexed().translate((c0 + c1) / 2, 2.52, c3 + 0.012), [0, 340, 250, 396])));
    // boy aynası kabinin yanında
    p.push(block(0.05, 1.96, 0.94, U0 + 0.05, 1.08, c3 + 0.95, BRASS));
    panes.push(tint(new PlaneGeometry(0.84, 1.84).rotateY(PI / 2).translate(U0 + 0.08, 1.08, c3 + 0.95), 0xb9cbd6));
    // askılar: batı ve güney duvarı
    const [a0, a1, a2, a3] = BUTIK.racks[0],
      [b0, b1, b2, b3] = BUTIK.racks[1];
    p.push(...rail(a0 + 0.42, a1 + 0.1, a0 + 0.42, a3 - 0.1, 1.72, TONES), ...rail(a0 + 0.42, a1 + 0.1, a0 + 0.42, a3 - 0.1, 0.92, [...TONES].reverse()));
    for (const z of [a1 + 0.06, a3 - 0.06]) p.push(tube(0.025, 1.9, a0 + 0.42, 0.95, z, 0xb9c1c8, 8), block(0.5, 0.04, 0.05, a0 + 0.42, 0.02, z, 0x59626b));
    p.push(...rail(b0 + 0.1, b3 - 0.42, b2 - 0.1, b3 - 0.42, 1.72, TONES.slice(3).concat(TONES.slice(0, 3))));
    for (const x of [b0 + 0.06, b2 - 0.06]) p.push(tube(0.025, 1.9, x, 0.95, b3 - 0.42, 0xb9c1c8, 8), block(0.05, 0.04, 0.5, x, 0.02, b3 - 0.42, 0x59626b));
    // alt raf: ayakkabılar
    p.push(block(b2 - b0 - 0.3, 0.04, 0.42, (b0 + b2) / 2, 0.3, b3 - 0.3, WHITE));
    for (let k = 0; k < 10; k++) for (const s of [-0.06, 0.06]) p.push(tint(new BoxGeometry(0.09, 0.08, 0.25).translate(b0 + 0.42 + k * 0.37 + s, 0.36, b3 - 0.3), TONES[(k * 3) % 10]), tint(new BoxGeometry(0.094, 0.025, 0.26).translate(b0 + 0.42 + k * 0.37 + s, 0.33, b3 - 0.3), WHITE));
    yield;
    // orta masa: katlı tişörtler, şapkalar, gözlükler
    const [t0, t1, t2, t3] = BUTIK.table;
    p.push(block(t2 - t0, 0.05, t3 - t1, (t0 + t2) / 2, 0.8, (t1 + t3) / 2, WHITE), block(t2 - t0 - 0.24, 0.74, t3 - t1 - 0.24, (t0 + t2) / 2, 0.4, (t1 + t3) / 2, ROSE), block(t2 - t0 + 0.02, 0.015, t3 - t1 + 0.02, (t0 + t2) / 2, 0.77, (t1 + t3) / 2, BRASS));
    for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) p.push(tint(new BoxGeometry(0.3, 0.035, 0.36).rotateY(0.05 * sin(i * 3 + k)).translate(t0 + 0.32 + i * 0.42, 0.845 + k * 0.037, t1 + 0.34), TONES[(i * 4 + k * 3) % 10]));
    for (let k = 0; k < 4; k++) {
      const x = t0 + 0.3 + k * 0.34,
        z = t3 - 0.24,
        hex = [0x1b1d22, 0xb3262c, 0xe9e4d6, 0x24365c][k];
      p.push(tint(new SphereGeometry(1, 14, 8, 0, PI * 2, 0, PI / 2).scale(0.1, 0.095, 0.115).translate(x, 0.83, z), hex), tint(new CylinderGeometry(0.08, 0.08, 0.012, 12, 1, false, -PI / 2, PI).rotateY(PI / 2 + PI).translate(x, 0.835, z + 0.09), hex));
    }
    for (let k = 0; k < 3; k++) for (const s of [-1, 1]) p.push(tint(new CylinderGeometry(0.03, 0.03, 0.006, 12).rotateX(0.5).translate(t2 - 0.2 + s * 0.036, 0.855, t1 + 0.26 + k * 0.27), [0x101216, 0xd8b24a, 0x2a78c8][k]));
    // tezgâh, yazar kasa, arkasında raf
    const [k0, k1, k2, k3] = BUTIK.counter,
      cv = (k1 + k3) / 2;
    p.push(block(k2 - k0, 1, k3 - k1, (k0 + k2) / 2, 0.5, cv, PLUM), block(k2 - k0 + 0.1, 0.05, k3 - k1 + 0.1, (k0 + k2) / 2, 1.02, cv, WHITE), block(0.02, 0.06, k3 - k1, k0 - 0.01, 0.2, cv, BRASS), block(0.02, 0.06, k3 - k1, k0 - 0.01, 0.82, cv, BRASS));
    for (let k = 0; k < 9; k++) p.push(block(0.03, 0.5, 0.2, k0 - 0.012, 0.51, k1 + 0.16 + (k * (k3 - k1 - 0.32)) / 8, 0x6e3a5e));
    p.push(block(0.3, 0.12, 0.36, k2 - 0.32, 1.1, k3 - 0.5, 0x2b2126), tint(new BoxGeometry(0.04, 0.24, 0.32).rotateZ(-0.24).translate(k2 - 0.4, 1.28, k3 - 0.5), 0x2b2126), block(0.2, 0.26, 0.09, k0 + 0.34, 1.17, k1 + 0.42, 0xc2497d), block(0.2, 0.22, 0.09, k0 + 0.36, 1.15, k1 + 0.56, 0xf4efe2), disc(0.08, 0.05, k0 + 0.3, 1.07, cv + 0.05, BRASS, 16));
    shine.push(tint(new PlaneGeometry(0.28, 0.19).rotateY(PI / 2).rotateZ(-0.24).translate(k2 - 0.375, 1.285, k3 - 0.5), 0x9fd0ff));
    for (const s of [-1, 1]) p.push(rope([[k0 + 0.27, 1.3, k1 + 0.49 + s * 0.07 - 0.07 * s], [k0 + 0.34, 1.37, k1 + 0.42 + (s > 0 ? 0.14 : 0)], [k0 + 0.41, 1.3, k1 + 0.49]], 0.005, 0x2b2126, 8, 4));
    for (let j = 0; j < 4; j++) {
      p.push(box("e", cv, 0.62 + j * 0.5, 2.7, 0.04, 0.34, WHITE));
      if (j < 3) pics.push(pic("e", cv, 0.84 + j * 0.5, 2.5, 0.36, [0, 410, 508, 506], 0.2));
    }
    // tavan ışıkları ve sarkıt lambalar
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) (p.push(disc(0.11, 0.03, U0 + 1.4 + i * 2.55, H - 0.015, V0 + 1.8 + j * 2.9, WHITE, 14)), shine.push(tint(new CircleGeometry(0.08, 14).toNonIndexed().rotateX(PI / 2).translate(U0 + 1.4 + i * 2.55, H - 0.032, V0 + 1.8 + j * 2.9), 0xfff1dc)));
    for (const x of [t0 + 0.45, t2 - 0.45]) (p.push(tube(0.008, 0.7, x, H - 0.35, (t1 + t3) / 2, 0x2b2126, 4), tint(new CylinderGeometry(0.05, 0.19, 0.16, 16, 1, true).translate(x, 2.34, (t1 + t3) / 2), BRASS)), shine.push(ball(0.055, x, 2.29, (t1 + t3) / 2, 0xffe6b8)));
    // saksı, puf
    p.push(disc(0.18, 0.34, U1 - 0.5, 0.17, BUTIK.window[3] + 0.55, 0xf4efe6, 14, 0.22));
    for (let k = 0; k < 9; k++) p.push(tint(new CylinderGeometry(0.004, 0.05, 0.9 + 0.12 * (k % 3), 4).scale(1, 1, 0.3).translate(0, 0.45, 0).rotateX(0.22 + 0.06 * (k % 4)).rotateY(k * 2.4).translate(U1 - 0.5, 0.32, BUTIK.window[3] + 0.55), k % 2 ? 0x3f7a45 : 0x568a4c));
    p.push(disc(0.3, 0.36, c1 + 0.75, 0.2, V0 + 0.6, 0xc2497d, 20), disc(0.305, 0.05, c1 + 0.75, 0.38, V0 + 0.6, 0xd05f90, 20));
    pics.push(pic("s", MU + 0.2, 2.42, 4.4, 1.03, [0, 0, 512, 120], 0.04), pic("w", 4.55, 2.42, 0.9, 1.1, [4, 130, 168, 330], 0.04), pic("w", 9.9, 1.75, 0.9, 1.1, [174, 130, 338, 330], 0.04), pic("n", c1 + 0.76, 1.65, 0.86, 1.05, [344, 130, 508, 330], 0.04));
    yield;
    shop.add(new Mesh(shade(merge(p), AREA, H), matte));
    yield;
    const f = new PlaneGeometry(U1 - U0, V1 - V0),
      uv = f.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (U1 - U0)) / 2.4, (uv.getY(i) * (V1 - V0)) / 2.4);
    const wood = planks();
    wood.wrapS = wood.wrapT = RepeatWrapping;
    shop.add(new Mesh(f.rotateX(-PI / 2).translate(MU, 0.003, MV), new MeshLambertMaterial({ map: wood })));
    S.day = new MeshBasicMaterial({ vertexColors: true });
    put(shop, panes, S.day);
    put(shop, shine, lamp);
    yield;
    const sheet = new Mesh(merge(pics.map((g) => (g.deleteAttribute("color"), g))), new MeshLambertMaterial({ map: boards(), side: DoubleSide }));
    shop.add(sheet);
    yield;
    const [nx, nz, na] = BUTIK.keeper,
      spot = new Group();
    spot.position.set(nx, 0.005, nz);
    spot.rotation.y = -na;
    shop.add(spot);
    const human = makePerson(spot, 0xffffff, false, 1, false, false, false, "w11");
    human.scale.setScalar(0.95);
    human.traverse((m) => (m.castShadow = false));
    castPlanar(human);
    S.nermin = { human, spot, a: na, x: nx, z: nz, turn: 0 };
  }
  const tint2 = (g) => g;
  let work = null;
  return {
    wear,
    /**
     * inside: butiğin içinde miyiz, near: kapısında mıyız, trying: deneme kabininde miyiz (o sırada Nermin'e bakılmaz).
     * Yeni kurulan parçaları dizi olarak verir.
     */
    update(dt, t, me, { inside, near, night, idle, trying }) {
      const fresh = [];
      if (!S.built && (inside || (near && idle))) {
        work ??= raise();
        do if (work.next().done) ((S.built = true), fresh.push(shop));
        while (inside && !S.built);
      }
      shop.visible = inside && S.built;
      if (!shop.visible) return fresh;
      S.day.color.setRGB(1.04 - 0.9 * night, 1.02 - 0.86 * night, 1 - 0.74 * night);
      const q = S.nermin,
        h = q.human.userData,
        look = atan2(me.x - SX - q.x, -(me.z - SZ - q.z));
      q.turn += ((trying ? 0 : max(-1.1, min(1.1, atan2(sin(look - q.a), cos(look - q.a))))) - q.turn) * (1 - exp(-dt * 4));
      q.spot.rotation.y = -(q.a + q.turn);
      h.walk(0, 0, 0, 1, t);
      h.act({ time: t });
      h.speak?.(max(0, mouth()));
      return fresh;
    },
  };
}
