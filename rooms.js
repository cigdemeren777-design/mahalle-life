// Soygunun görüntüsü: Zeytin Bank'ın ve villaların içi, içerideki insanlar, kar maskesi, çanta ve gizli alıcı.
// Kuralları heist.js'te, ölçüleri halls.js'tedir. Bankada u doğuya, v güneye; villada p kapıdan içeri, q kapının soluna doğrudur.
import {
  AdditiveBlending,
  BoxGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  Path,
  PlaneGeometry,
  RepeatWrapping,
  RingGeometry,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
} from "./three.module.min.js";
import { block, glows, tint, tube } from "./city.js";
import { panel, quads, veil } from "./mosque.js";
import { BANK, BANK_FOLK, BANK_HALL, CREAKS, HALLS, HOME, SPOTS, homeAt } from "./halls.js";
import { VILLAS } from "./far.js";
import { BACK, BUYER, LOOKS, TILL, VAULT, buyerHere, spotAt } from "./heist.js";

const { PI, sin, cos, min, max, abs, hypot, floor, atan2, exp } = Math;
const FLOOR = 0.15;
const CREAM = 0xf3ecdc,
  GREEN = 0x14503c,
  GOLD = 0xd8b24a,
  WALNUT = 0x6b4a30,
  MARBLE = 0xe8e2d6,
  STEEL = 0x9aa3ab,
  DARK = 0x2b3036;
/** Başların ölçüsü, saç dahil. eye: [alt, üst] göz hizası; w, d eni ve derinliği, z ortası; brim: şapkanın oturduğu yükseklik, gaze: [iki gözün arası / 2, yükseklik] */
export const HEADS = {
  // mahalleli başları (oyuncunun kıyafet tipleri): saç da altında kalır
  halk: { top: 0.236, eye: [-0.02, 0.036], low: -0.2, w: 0.125, d: 0.152, z: 0.01, chin: [0.078, 0.1], brim: 0.07, gaze: [0.036, 0.008] },
  ben: { top: 0.474, eye: [0.186, 0.246], low: -0.02, w: 0.131, d: 0.168, z: -0.024, chin: [0.088, 0.124], brim: 0.302, gaze: [0.047, 0.234] },
  kubra: { top: 0.402, eye: [0.148, 0.2], low: -0.02, w: 0.134, d: 0.15, z: -0.016, chin: [0.08, 0.122], brim: 0.242, gaze: [0.049, 0.165] },
};
export const headKind = (style) => (style === 14 ? "ben" : style === 15 ? "kubra" : "halk");
/** İçerinin ışığı; makeStreetLights okur. lit: villada ışıklar yandı mı, red: alarmın kırmızısı */
export const mood = { lit: 0, red: 0, home: false };

export const ball = (r, x, y, z, hex, sx = 1, sy = 1, sz = 1, seg = 12) => tint(new SphereGeometry(r, seg, 8).scale(sx, sy, sz).translate(x, y, z), hex);
export const disc = (r, h, x, y, z, hex, seg = 16, top = r) => tint(new CylinderGeometry(top, r, h, seg).translate(x, y, z), hex);
export const ring = (r, t, x, y, z, hex, seg = 24) => tint(new TorusGeometry(r, t, 6, seg).translate(x, y, z), hex);

/** Dört duvarın yardımcıları: [t0, t1] duvar boyunca, side: n s w e */
export function walls([a0, b0, a1, b1]) {
  const at = { n: [0, b0, 1], s: [PI, b1, -1], w: [PI / 2, a0, 1], e: [-PI / 2, a1, -1] },
    flat = (side, t, y, w, h, d, uv) => {
      const [a, q, k] = at[side],
        long = side === "n" || side === "s";
      return panel(w, h, long ? t : q + k * d, y, long ? q + k * d : t, a, ...(uv || []));
    };
  return {
    /** Duvara yapışık düz parça; d duvardan uzaklığı */
    on: (side, t, y, w, h, hex, d = 0.01) => tint(flat(side, t, y, w, h, d), hex),
    /** Dokulu düz parça: rect dokudaki yeri [x0, y0, x1, y1] (512'lik) */
    pic: (side, t, y, w, h, rect, d = 0.03) => crop(flat(side, t, y, w, h, d), rect),
    /** Duvara dayalı kutu; dp derinliği */
    box: (side, t, y, w, h, dp, hex, d = 0) => {
      const [, q, k] = at[side],
        c = q + k * (d + dp / 2);
      return side === "n" || side === "s" ? block(w, h, dp, t, y, c, hex) : block(dp, h, w, c, y, t, hex);
    },
  };
}
/** Düz parçanın dokusunu 512'lik tuvaldeki dikdörtgene oturtur. */
export function crop(g, [x0, y0, x1, y1]) {
  const uv = g.attributes.uv;
  let [w, h] = [0, 0];
  for (let i = 0; i < uv.count; i++) ((w = max(w, uv.getX(i))), (h = max(h, uv.getY(i))));
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + (uv.getX(i) / w) * (x1 - x0)) / 512, 1 - (y1 - (uv.getY(i) / h) * (y1 - y0)) / 512);
  return g;
}
/** Zemine yakın ve köşede kalan yerler biraz koyulaşır. */
export function shade(g, [a0, b0, a1, b1], tall) {
  const { position: p, color: c } = g.attributes;
  for (let i = 0; i < p.count; i++) {
    const edge = min(p.getX(i) - a0, a1 - p.getX(i), p.getZ(i) - b0, b1 - p.getZ(i)),
      k = (0.84 + 0.16 * min(1, max(0, p.getY(i)) / 1.6)) * (0.9 + 0.1 * min(1, max(0, edge) / 1.2)) * (1 - 0.1 * max(0, p.getY(i) / tall - 0.7));
    c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k);
  }
  return g;
}

// ------------------------------------------------------------------ çalınan mallar (heist.js'teki GOODS sırasıyla), tabanı y = 0
const SILVER = 0xd5dade,
  BRONZE = 0xb98a3a;
const THINGS = [
  () => [disc(0.09, 0.05, 0, 0.025, 0, 0x4a1622), disc(0.05, 0.13, 0, 0.11, 0, 0x5c1c2b, 14, 0.036), tint(new TorusGeometry(0.052, 0.013, 8, 22).rotateX(PI / 2 - 0.2).translate(0, 0.1, 0), GOLD), tint(new TorusGeometry(0.047, 0.011, 8, 22).rotateX(PI / 2 + 0.15).translate(0, 0.14, 0), 0xf0cc62)],
  () => [disc(0.075, 0.04, 0, 0.02, 0, 0x22262c), tint(new TorusGeometry(0.046, 0.012, 6, 18).scale(1, 1, 1.8).translate(0, 0.085, 0), 0x6d4426), disc(0.034, 0.02, 0, 0.138, 0, GOLD), disc(0.027, 0.022, 0, 0.14, 0, 0xf6f4ea)],
  () => [block(0.36, 0.018, 0.25, 0, 0.009, 0, 0x9aa2aa), block(0.3, 0.004, 0.11, 0, 0.02, -0.03, 0x2a2d32), tint(new BoxGeometry(0.36, 0.24, 0.012).rotateX(-0.28).translate(0, 0.13, -0.155), 0x8b939b), tint(new BoxGeometry(0.33, 0.205, 0.006).rotateX(-0.28).translate(0, 0.131, -0.147), 0x2e6fb8)],
  () => {
    // Boğaz'da gün batımı: birkaç renkli şeritten küçük bir resim; duvara asılı, yüzü −p'ye bakar
    const q = [block(0.05, 0.72, 0.98, 0, 0, 0, GOLD), block(0.055, 0.62, 0.88, 0, 0, 0, 0x3a2a1c)],
      row = (y0, y1, hex, z0 = -0.41, z1 = 0.41) => q.push(quads([[[-0.03, y0, z0], [-0.03, y0, z1], [-0.03, y1, z1], [-0.03, y1, z0]]], hex));
    [0xf6a65a, 0xf38b55, 0xd86a5c, 0x9a5470, 0x5d4a78].forEach((hex, i) => row(-0.04 + i * 0.064, 0.024 + i * 0.064, hex));
    [0x3c4a78, 0x46598c, 0xc77f5e, 0x33436c].forEach((hex, i) => row(-0.28 + i * 0.06, -0.22 + i * 0.06, hex));
    q.push(tint(new CircleGeometry(0.07, 18).toNonIndexed().rotateY(-PI / 2).translate(-0.032, 0.03, 0.08), 0xffe7a0));
    for (const [z, h] of [[-0.2, 0.17], [0.24, 0.17]]) q.push(block(0.004, h, 0.018, -0.034, -0.04 + h / 2, z, 0x2b2333));
    q.push(block(0.004, 0.012, 0.82, -0.034, 0.02, 0, 0x2b2333));
    return q;
  },
  () => [[0.05, 0.07, 0, 0.02], [0.095, 0.05, 0.1, 0.1], [0.07, 0.095, 0.21, 0.12], [0.038, 0.07, 0.3, 0.06], [0.062, 0.038, 0.36, 0.06]].map(([top, r, y, h]) => tint(new CylinderGeometry(top, r, h, 18, 1).translate(0, y + h / 2, 0), SILVER)),
  () => [block(0.17, 0.1, 0.065, 0, 0.05, 0, 0x1d2024), block(0.06, 0.028, 0.05, 0, 0.112, 0, 0x2b2f35), tint(new CylinderGeometry(0.041, 0.044, 0.085, 16).rotateX(PI / 2).translate(0, 0.05, 0.072), 0x101215), tint(new CircleGeometry(0.03, 14).toNonIndexed().translate(0, 0.05, 0.117), 0x6fa6d8), block(0.02, 0.012, 0.02, -0.06, 0.106, 0, 0xc23a34)],
  () => [disc(0.09, 0.03, 0, 0.015, 0, BRONZE), tube(0.016, 0.3, 0, 0.17, 0, BRONZE, 8), ball(0.03, 0, 0.16, 0, 0xd8b04e), tint(new TorusGeometry(0.115, 0.012, 6, 18, PI).rotateZ(PI).translate(0, 0.31, 0), BRONZE), ...[-0.115, 0, 0.115].flatMap((x) => [disc(0.026, 0.02, x, 0.325, 0, 0xd8b04e, 10), tube(0.014, 0.11, x, 0.385, 0, 0xf4efe0, 8)])],
  () => [tint(new BoxGeometry(0.19, 0.012, 0.27).translate(0, 0.006, 0), 0x25282d), tint(new BoxGeometry(0.17, 0.003, 0.245).translate(0, 0.0135, 0), 0x4a86c8)],
];

/**
 * İçerideki yerler ve kişiler. kit: { canvasTex, mergeGeometries, makePerson, castPlanar, mouth() }
 */
export function makeRooms(scene, { canvasTex, mergeGeometries, makePerson, castPlanar, mouth }) {
  const merge = (list) => {
    for (const v of list) for (const k of Object.keys(v.attributes)) ["position", "normal", "color", "uv"].includes(k) || v.deleteAttribute(k);
    return mergeGeometries(list.map((v) => (v.index ? v.toNonIndexed() : v)));
  };
  const matte = new MeshLambertMaterial({ vertexColors: true }),
    cloth = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }),
    lamp = new MeshBasicMaterial({ vertexColors: true });
  const put = (g, list, m, order = 0) => {
    const o = new Mesh(merge(list), m);
    o.renderOrder = order;
    g.add(o);
    return o;
  };
  const tiled = (t) => ((t.wrapS = t.wrapT = RepeatWrapping), t);
  const floor2 = (g, [x0, z0, x1, z1], map, size, y = 0.004) => {
    const f = new PlaneGeometry(x1 - x0, z1 - z0),
      uv = f.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (x1 - x0)) / size, (uv.getY(i) * (z1 - z0)) / size);
    const m = new Mesh(f.rotateX(-PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), new MeshLambertMaterial({ map: tiled(map) }));
    g.add(m);
    return m;
  };
  /** İçerideki kişi: gölgesi yere düşer, kendi yerinde durur. */
  const stand = (g, x, z, a, make, size = 1) => {
    const spot = new Group();
    spot.position.set(x, 0.005, z);
    spot.rotation.order = "YXZ";
    spot.rotation.y = -a;
    g.add(spot);
    const human = make(spot);
    human.scale.setScalar(size);
    human.traverse((m) => (m.castShadow = false));
    castPlanar(human);
    return { human, spot, a, x, z, give: 0, cower: 0 };
  };

  // ================================================================== banka
  const bank = new Group(),
    [BX, BZ] = HALLS[BANK_HALL].at,
    B = { folk: [], door: null, wheel: null, cash: null, day: null, look: null, alarm: null };
  bank.position.set(BX, FLOOR, BZ);
  bank.visible = false;
  scene.add(bank);

  /** Bankanın bütün yazıları ve afişleri tek dokudadır. */
  const boards = () =>
    canvasTex(512, 512, (c) => {
      const text = (s, x, y, size, hex, w, bold = "bold ") => ((c.fillStyle = hex), (c.font = bold + size + "px sans-serif"), c.fillText(s, x, y, w)),
        fill = (hex, ...r) => ((c.fillStyle = hex), c.fillRect(...r));
      c.textAlign = "center";
      fill("#14503c", 0, 0, 512, 96);
      c.strokeStyle = "#e3bd57";
      c.lineWidth = 4;
      c.strokeRect(5, 5, 502, 86);
      text("ZEYTİN BANK", 282, 66, 52, "#f4d58a", 400);
      // zeytin dalı
      c.lineWidth = 3;
      (c.beginPath(), c.moveTo(38, 78), c.quadraticCurveTo(48, 40, 82, 20), c.stroke());
      for (const [x, y, a] of [[44, 58, -0.4], [60, 62, 0.6], [54, 40, -0.6], [74, 44, 0.5], [70, 24, -0.7]]) (c.beginPath(), (c.fillStyle = "#9cc27a"), c.ellipse(x, y, 12, 5, a, 0, 7), c.fill());
      for (const [x, y] of [[52, 66], [70, 54]]) (c.beginPath(), (c.fillStyle = "#e3bd57"), c.arc(x, y, 5, 0, 7), c.fill());
      fill("#0c0e10", 0, 96, 512, 40);
      [["1", "GİŞE"], ["2", "GİŞE"], ["3", "KREDİ"], ["4", "DÖVİZ"]].forEach(([n, s], i) => (text(n, 26 + i * 128, 126, 30, "#ff5a3c", 30), text(s, 78 + i * 128, 125, 25, "#ffd35c", 78)));
      const poster = (x, hue, hue2, a, b, d, draw) => {
        fill(hue, x, 144, 124, 178);
        fill(hue2, x, 272, 124, 50);
        draw(x);
        (text(a, x + 62, 170, 21, "#ffffff", 114), text(b, x + 62, 296, 22, "#ffffff", 114), text(d, x + 62, 314, 13, "#fff3d0", 114, ""));
      };
      poster(2, "#2f7fb8", "#1d4f77", "YAZLIK", "KREDİ", "Hayalin bir imza uzakta", (x) => {
        fill("#ffe08a", x + 20, 236, 84, 30);
        c.fillStyle = "#c0503a";
        (c.beginPath(), c.moveTo(x + 14, 238), c.lineTo(x + 62, 196), c.lineTo(x + 110, 238), c.fill());
        fill("#7a4a2c", x + 54, 246, 16, 20);
      });
      poster(130, "#b8862c", "#7a5212", "ALTIN", "HESABI", "Gram gram büyür", (x) => {
        for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2]]) (fill("#ffe08a", x + 18 + i * 31, 244 - j * 20, 28, 17), fill("#f7c948", x + 21 + i * 31, 247 - j * 20, 22, 11));
      });
      poster(258, "#1d6b50", "#0f3b2c", "HOŞ GELDİN", "%0 MASRAF", "Yeni müşteriye özel", (x) => {
        (c.beginPath(), (c.fillStyle = "#f4d58a"), c.arc(x + 62, 220, 34, 0, 7), c.fill());
        text("₺", x + 62, 236, 46, "#1d6b50", 60);
      });
      poster(386, "#8a2f3c", "#561a24", "SİGORTA", "GÜVENDE KAL", "Ev, iş yeri, motor", (x) => {
        c.fillStyle = "#ffffff";
        (c.beginPath(), c.moveTo(x + 62, 186), c.lineTo(x + 96, 198), c.quadraticCurveTo(x + 92, 244, x + 62, 262), c.quadraticCurveTo(x + 32, 244, x + 28, 198), c.fill());
        text("✓", x + 62, 238, 40, "#8a2f3c", 50);
      });
      (fill("#14503c", 0, 330, 252, 44), text("KASA DAİRESİ", 126, 361, 27, "#f4d58a", 236));
      (fill("#f3efe4", 260, 330, 252, 44), text("YALNIZ PERSONEL", 386, 360, 24, "#a02a2a", 236));
      (fill("#0f7a3c", 0, 382, 124, 48), text("ÇIKIŞ →", 62, 415, 26, "#ffffff", 116));
      (fill("#f3efe4", 132, 382, 252, 48), text("MÜŞTERİ HİZMETLERİ", 258, 413, 22, "#14503c", 240));
      // kiralık kasaların kapakları
      fill("#6f7880", 0, 440, 128, 72);
      for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) (fill("#99a2aa", 2 + x * 32, 442 + y * 24, 28, 20), fill("#c9b06a", 22 + x * 32, 450 + y * 24, 4, 4), fill("#7f8890", 6 + x * 32, 446 + y * 24, 10, 3));
      // duvar saati
      fill("#f3ecdc", 392, 382, 120, 120);
      (c.beginPath(), (c.fillStyle = "#1c1f22"), c.arc(452, 442, 58, 0, 7), c.fill(), c.beginPath(), (c.fillStyle = "#fbfaf4"), c.arc(452, 442, 50, 0, 7), c.fill());
      c.strokeStyle = "#1c1f22";
      c.lineWidth = 5;
      for (let k = 0; k < 12; k++) (c.beginPath(), c.moveTo(452 + 40 * sin((k * PI) / 6), 442 + 40 * cos((k * PI) / 6)), c.lineTo(452 + 46 * sin((k * PI) / 6), 442 + 46 * cos((k * PI) / 6)), c.stroke());
      (c.beginPath(), c.moveTo(434, 424), c.lineTo(452, 442), c.lineTo(478, 420), c.stroke());
    });
  const marbleTex = () =>
    canvasTex(256, 256, (c) => {
      for (const [x, y, hex] of [[0, 0, "#e9e2d2"], [128, 0, "#d8d0bd"], [0, 128, "#d8d0bd"], [128, 128, "#e9e2d2"]]) {
        c.fillStyle = hex;
        c.fillRect(x, y, 128, 128);
        c.strokeStyle = "rgba(120,110,90,.22)";
        c.lineWidth = 1.4;
        for (let k = 0; k < 4; k++) {
          c.beginPath();
          c.moveTo(x + ((k * 41 + y * 0.3) % 128), y);
          c.bezierCurveTo(x + ((k * 57 + 20) % 128), y + 40, x + ((k * 23 + 70) % 128), y + 84, x + ((k * 71 + 34) % 128), y + 128);
          c.stroke();
        }
        c.strokeStyle = "rgba(70,62,48,.5)";
        c.strokeRect(x + 0.7, y + 0.7, 126.6, 126.6);
      }
    });

  function* raiseBank() {
    const AREA = HALLS[BANK_HALL].area.map((v, i) => v - (i % 2 ? BZ : BX)),
      [U0, V0, U1, V1] = AREA,
      H = 4.7,
      [MU, MV] = [(U0 + U1) / 2, (V0 + V1) / 2],
      { on, pic, box } = walls(AREA),
      p = [],
      pics = [],
      shine = [],
      panes = [];
    // duvarlar; kasa dairesinin önü ve kapılar açık kalır
    p.push(on("n", MU, H / 2, U1 - U0, H, CREAM, 0), on("s", MU, H / 2, U1 - U0, H, CREAM, 0), on("e", MV, H / 2, V1 - V0, H, CREAM, 0));
    for (const [a, b] of [[V0, 17.3], [20.7, V1]]) p.push(on("w", (a + b) / 2, H / 2, b - a, H, CREAM, 0));
    p.push(on("w", 19, (H + 3.1) / 2, 3.4, H - 3.1, CREAM, 0));
    const skirt = { n: [[U0, 11.9], [13.3, U1]], s: [[U0, U1]], w: [[V0, 17.2], [20.8, V1]], e: [[V0, 16.6], [21.4, V1]] };
    for (const [side, list] of Object.entries(skirt))
      for (const [a, b] of list) {
        const m = (a + b) / 2,
          w = b - a;
        p.push(box(side, m, 0.5, w, 1, 0.04, WALNUT), box(side, m, 1.03, w, 0.07, 0.08, 0x8a6240), box(side, m, 0.09, w, 0.18, 0.06, 0x3d2a1b));
        for (let k = 0, n = Math.round(w / 1.1); k < n; k++) p.push(on(side, a + ((k + 0.5) * w) / n, 0.58, w / n - 0.26, 0.56, 0x7d5838, 0.046));
      }
    for (const [side, m, w] of [["n", MU, U1 - U0], ["s", MU, U1 - U0], ["w", MV, V1 - V0], ["e", MV, V1 - V0]]) {
      p.push(box(side, m, 3.98, w, 0.34, 0.05, GREEN), box(side, m, 3.79, w, 0.05, 0.07, GOLD), box(side, m, 4.17, w, 0.05, 0.07, GOLD), box(side, m, 4.56, w, 0.28, 0.2, 0xfbf7ec), box(side, m, 4.38, w, 0.1, 0.1, 0xe9dfc8));
      for (let k = 0; k <= 5; k++) {
        const t = m - w / 2 + 0.3 + (k * (w - 0.6)) / 5;
        if ((side === "w" && abs(t - 19) < 2.4) || (side === "e" && abs(t - 19) < 2.6) || (side === "n" && abs(t - 12.6) < 1)) continue;
        p.push(box(side, t, 2.42, 0.42, 2.7, 0.09, 0xe4d8bf), box(side, t, 3.7, 0.56, 0.14, 0.13, GOLD));
      }
    }
    // pencereler: yeşil perdeli
    const windowOn = (side, t) => {
      p.push(box(side, t, 2.45, 1.7, 2.3, 0.05, 0xfaf6ea), box(side, t, 2.45, 0.05, 2.04, 0.075, 0xfaf6ea), box(side, t, 2.9, 1.44, 0.05, 0.075, 0xfaf6ea), box(side, t, 1.28, 1.8, 0.07, 0.16, MARBLE));
      panes.push(on(side, t, 2.45, 1.44, 2.04, 0xdcefff, 0.056));
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) p.push(tube(0.075, 2.5, ...hang(side, t + s * (0.78 + k * 0.11), 2.45, 0.13), k % 2 ? 0x1d6b50 : 0x175a43, 7));
      p.push(box(side, t, 3.7, 2.5, 0.12, 0.2, GOLD));
    };
    const hang = (side, t, y, d) => (side === "n" ? [t, y, V0 + d] : side === "s" ? [t, y, V1 - d] : side === "w" ? [U0 + d, y, t] : [U1 - d, y, t]);
    for (const t of [20.6, 27.6]) (windowOn("n", t), windowOn("s", t - 0.6));
    for (const t of [12.4, 25.8]) windowOn("e", t);
    yield;
    // giriş: iki kanatlı cam kapı
    p.push(box("e", 19, 1.65, 4.5, 3.3, 0.06, 0xfaf6ea), box("e", 19, 3.1, 4.3, 0.2, 0.16, GOLD));
    panes.push(on("e", 19, 1.5, 4.1, 2.86, 0xe8f4ff, 0.066));
    for (const t of [16.9, 18.05, 19, 19.95, 21.1]) p.push(box("e", t, 1.5, t === 19 ? 0.14 : 0.08, 3, 0.1, 0x5a4326));
    for (const s of [-1, 1]) p.push(box("e", 19 + s * 0.16, 1.15, 0.04, 0.7, 0.16, GOLD));
    p.push(block(1.5, 0.012, 3.2, U1 - 0.85, 0.012, 19, 0x3a3f45));
    // tavan: kasetler ve ışık panelleri
    p.push(tint(new PlaneGeometry(U1 - U0, V1 - V0).rotateX(PI / 2).translate(MU, H, MV), 0xf8f4ea));
    for (let k = 1; k < 5; k++) p.push(block(0.24, 0.2, V1 - V0, U0 + k * 4.04, H - 0.1, MV, 0xefe7d6), block(U1 - U0, 0.2, 0.24, MU, H - 0.1, V0 + k * 3.92, 0xefe7d6));
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2 === 0) shine.push(tint(new PlaneGeometry(1.7, 0.7).rotateX(PI / 2).translate(U0 + 2.02 + i * 4.04, H - 0.02, V0 + 1.96 + j * 3.92), 0xfff6df));
    // personel tarafının halısı ve kapıdan gişeye uzanan yolluk
    p.push(block(16 - U0, 0.012, V1 - V0, (U0 + 16) / 2, 0.006, MV, 0x2f5d4b), block(9.6, 0.012, 2.3, 23.3, 0.008, 19, 0x175a43), block(9.6, 0.014, 0.08, 23.3, 0.009, 17.96, GOLD), block(9.6, 0.014, 0.08, 23.3, 0.009, 20.04, GOLD));

    // gişe: ceviz gövde, mermer üst, cam bölme
    const [c0, n0, c1, n1] = BANK.counter,
      cu = (c0 + c1) / 2,
      cv = (n0 + n1) / 2,
      cl = n1 - n0;
    p.push(block(c1 - c0, 1.02, cl, cu, 0.51, cv, WALNUT), block(c1 - c0 + 0.16, 0.06, cl + 0.08, cu + 0.02, 1.05, cv, MARBLE), block(0.05, 0.16, cl, c1 + 0.02, 0.08, cv, 0x3d2a1b));
    for (let k = 0; k < 8; k++) {
      const v = n0 + ((k + 0.5) * cl) / 8;
      p.push(block(0.03, 0.66, cl / 8 - 0.2, c1 + 0.01, 0.56, v, GREEN), block(0.035, 0.03, cl / 8 - 0.2, c1 + 0.012, 0.88, v, GOLD), block(0.035, 0.03, cl / 8 - 0.2, c1 + 0.012, 0.24, v, GOLD));
    }
    const glass = [];
    for (let k = 0; k <= 5; k++) p.push(block(0.07, 1.42, 0.07, cu + 0.2, 1.76, n0 + 0.04 + (k * (cl - 0.08)) / 5, GOLD));
    p.push(block(0.1, 0.07, cl, cu + 0.2, 1.44, cv, 0x8a6240), block(0.3, 0.44, cl, cu + 0.16, 2.66, cv, GREEN), block(0.33, 0.04, cl, cu + 0.16, 2.44, cv, GOLD), block(0.33, 0.04, cl, cu + 0.16, 2.89, cv, GOLD));
    glass.push(tint(new PlaneGeometry(cl, 0.94).rotateY(PI / 2).translate(cu + 0.2, 1.95, cv), 0xbfe0dc));
    for (const k of [0, 1]) pics.push(crop(panel(cl / 2 - 0.5, 0.32, cu + 0.325, 2.665, n0 + cl * (0.25 + 0.5 * k), PI / 2), [0, 96, 512, 136]));
    for (const [k, v] of [10.6, 12.6, 14.9, 17.4, 19.8].entries()) {
      // ekran, klavye, kalemlik, para sayma makinesi
      p.push(block(0.04, 0.32, 0.5, cu - 0.12, 1.32, v + 0.48, 0x1a1d21), block(0.16, 0.03, 0.2, cu - 0.16, 1.1, v + 0.48, 0x3a3f45), block(0.16, 0.025, 0.4, cu - 0.4, 1.095, v + 0.48, 0x2b3036), tube(0.04, 0.1, cu + 0.4, 1.13, v - 0.5, 0x3a3f45, 8));
      shine.push(tint(new PlaneGeometry(0.44, 0.26).rotateY(-PI / 2).translate(cu - 0.145, 1.33, v + 0.48), 0x9fd0ff));
      p.push(block(0.34, 0.2, 0.26, cu - 0.25, 1.18, v - 0.45, 0xc9ced2), block(0.2, 0.05, 0.18, cu - 0.3, 1.3, v - 0.45, 0x3a3f45), block(0.3, 0.03, 0.34, cu + 0.36, 1.095, v, k % 2 ? 0x8a6240 : 0xb9a57c));
    }
    // geçişteki alçak kapak açık durur
    p.push(block(1, 0.7, 0.05, 15.6, 0.65, 22.62, 0x8a6240), block(0.12, 1.1, 0.12, 16.5, 0.55, 22.46, WALNUT), block(0.12, 1.1, 0.12, 16.5, 0.55, 25.1, WALNUT));
    // alarm panosunun duvarı
    const [w0, x0, w1, x1] = BANK.wall;
    p.push(block(w1 - w0, H, x1 - x0, (w0 + w1) / 2, H / 2, (x0 + x1) / 2, 0xeadfc9), block(w1 - w0 + 0.08, 1, x1 - x0 + 0.04, (w0 + w1) / 2, 0.5, (x0 + x1) / 2, WALNUT), block(w1 - w0 + 0.12, 0.07, x1 - x0 + 0.06, (w0 + w1) / 2, 1.03, (x0 + x1) / 2, 0x8a6240), block(w1 - w0 + 0.1, 0.34, x1 - x0 + 0.05, (w0 + w1) / 2, 3.98, (x0 + x1) / 2, GREEN));
    p.push(block(0.12, 0.78, 0.6, w1 + 0.06, 1.62, 27, 0xc9ced2), block(0.02, 0.68, 0.5, w1 + 0.13, 1.62, 27, 0x8b949c), tint(new CylinderGeometry(0.018, 0.018, 1.6, 6).translate(w1 + 0.05, 2.8, 27.1), 0xb23a34), tint(new CylinderGeometry(0.018, 0.018, 1.6, 6).translate(w1 + 0.05, 2.8, 26.9), 0x3a3f45), block(0.03, 0.12, 0.2, w1 + 0.145, 1.84, 27, 0x14181c));
    pics.push(crop(panel(1.5, 0.3, w1 + 0.03, 2.4, 26.4, PI / 2), [260, 330, 512, 374]));
    yield;

    // kasa dairesi: çelik çerçeve, yuvarlak açıklık, arkasında kiralık kasalar
    const hole = new Shape([[-1.7, -1.45], [1.7, -1.45], [1.7, 1.65], [-1.7, 1.65]].map(([x, y]) => ({ x, y }))),
      cut = new Path();
    cut.absarc(0, 0, 1.2, 0, PI * 2, true);
    hole.holes.push(cut);
    p.push(tint(new ShapeGeometry(hole, 32).toNonIndexed().rotateY(PI / 2).translate(U0 + 0.03, 1.45, 19), 0x59626b), tint(new TorusGeometry(1.26, 0.09, 8, 40).rotateY(PI / 2).translate(U0 + 0.05, 1.45, 19), 0xb9c1c8), tint(new CylinderGeometry(1.2, 1.2, 0.5, 40, 1, true).scale(-1, 1, 1).rotateZ(PI / 2).translate(U0 - 0.22, 1.45, 19), 0x7f8890));
    for (let k = 0; k < 12; k++) p.push(ball(0.05, U0 + 0.07, 1.45 + 1.47 * sin((k * PI) / 6 + 0.26), 19 + 1.47 * cos((k * PI) / 6 + 0.26), STEEL, 0.6, 1, 1, 8));
    for (const [t, w] of [[17.2, 0.16], [20.8, 0.16]]) p.push(box("w", t, 1.6, w, 3.2, 0.1, GOLD));
    p.push(box("w", 19, 3.17, 3.5, 0.14, 0.1, GOLD));
    pics.push(pic("w", 19, 3.48, 2.4, 0.4, [0, 330, 252, 374], 0.04), pic("w", 13, 3.1, 3.6, 0.66, [0, 0, 512, 96], 0.04), pic("w", 25, 3.1, 3.6, 0.66, [0, 0, 512, 96], 0.04));
    const [r0, r1] = [5.9, U0 - 0.46]; // kasanın içi
    for (const [x, z, a, w] of [[r0, 19, PI / 2, 3.6], [(r0 + r1) / 2, 17.2, 0, r1 - r0], [(r0 + r1) / 2, 20.8, PI, r1 - r0]]) {
      const g = panel(w, 2.9, x, 1.45, z, a),
        uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.25, 1 - (511 - uv.getY(i) * 70) / 512);
      pics.push(g);
    }
    p.push(block(r1 - r0, 0.04, 3.6, (r0 + r1) / 2, 0.0, 19, 0x8b949c), block(r1 - r0, 0.04, 3.6, (r0 + r1) / 2, 2.9, 19, 0xc9d0d6), quads([[[r1, 0, 20.8], [r1, 0, 17.2], [r1, 0.25, 17.2], [r1, 0.25, 20.8]]], 0x6f7880));
    shine.push(tint(new PlaneGeometry(1.6, 0.5).rotateX(PI / 2).translate((r0 + r1) / 2, 2.87, 19), 0xf4fbff));
    // para rafları
    p.push(block(0.75, 0.06, 2.8, 6.6, 0.9, 19, STEEL), block(0.75, 0.06, 2.8, 6.6, 1.5, 19, STEEL), block(0.7, 0.9, 0.06, 6.6, 0.45, 17.65, STEEL), block(0.7, 0.9, 0.06, 6.6, 0.45, 20.35, STEEL), block(0.06, 1.5, 0.06, 6.3, 0.75, 17.65, STEEL), block(0.06, 1.5, 0.06, 6.3, 0.75, 20.35, STEEL));
    // açık kapının dibindeki para arabası
    p.push(block(0.62, 0.05, 1.2, 8.1, 0.56, 19, STEEL), ...[-0.5, 0.5].map((s) => tube(0.03, 0.55, 8.1, 0.28, 19 + s, 0x59626b, 6)));
    for (let k = 0; k < 9; k++) p.push(tint(new BoxGeometry(0.2, 0.07, 0.09).translate(6.5 + (k % 3) * 0.24, 1.57 + floor(k / 3) * 0.075, 19.9), 0xe9bd4a));
    yield;

    // bekleme koltukları, müşteri masası, saksılar, sıramatik, dolaplar
    const [s0, s1, s3] = [22.6, 26.4, 10];
    p.push(block(s1 - s0 - 0.2, 0.06, 0.1, (s0 + s1) / 2, 0.36, s3 - 0.42, DARK), block(0.08, 0.36, 0.5, s0 + 0.5, 0.18, s3 - 0.42, DARK), block(0.08, 0.36, 0.5, s1 - 0.5, 0.18, s3 - 0.42, DARK));
    for (let k = 0; k < 5; k++) {
      const u = s0 + 0.42 + k * 0.74;
      p.push(block(0.62, 0.09, 0.56, u, 0.45, s3 - 0.4, k % 2 ? 0x1d6b50 : GREEN), tint(new BoxGeometry(0.62, 0.5, 0.07).rotateX(0.16).translate(u, 0.76, s3 - 0.71), k % 2 ? 0x1d6b50 : GREEN));
    }
    p.push(block(2.8, 0.05, 1.2, 23.8, 0.76, 27.4, 0x8a6240), block(0.06, 0.74, 1.1, 22.5, 0.37, 27.4, WALNUT), block(0.06, 0.74, 1.1, 25.1, 0.37, 27.4, WALNUT), block(2.6, 0.5, 0.04, 23.8, 0.48, 27, WALNUT));
    p.push(block(0.5, 0.32, 0.04, 23.4, 1.06, 27.5, 0x1a1d21), block(0.16, 0.14, 0.05, 23.4, 0.86, 27.5, 0x3a3f45), block(0.4, 0.02, 0.16, 23.4, 0.8, 27.75, 0x2b3036), block(0.3, 0.03, 0.22, 24.4, 0.8, 27.3, 0xf4f1e8), disc(0.07, 0.12, 24.85, 0.85, 27.6, 0xb5532a), ball(0.14, 24.85, 1, 27.6, 0x4f8a3f));
    pics.push(crop(panel(1.9, 0.36, 23.8, 0.46, 26.97, PI), [132, 382, 384, 430]));
    for (const [u, v] of [[28.7, 14.4], [28.7, 25]]) {
      p.push(disc(0.2, 0.5, u, 0.25, v, 0xf4efe4, 14, 0.27), disc(0.24, 0.03, u, 0.49, v, 0x3a2a1c, 14));
      for (let k = 0; k < 11; k++) {
        const a = k * 2.4,
          r = 0.1 + 0.05 * (k % 3);
        p.push(tint(new ConeGeometry(0.075, 0.9 + 0.14 * (k % 4), 4).scale(1, 1, 0.35).translate(0, 0.45, 0).rotateX(0.32 + 0.06 * (k % 5)).rotateY(a).translate(u + r * sin(a), 0.5, v + r * cos(a)), k % 2 ? 0x3f7f3f : 0x56974a));
      }
    }
    p.push(box("e", 16, 0.62, 0.5, 1.24, 0.34, 0x14503c), box("e", 16, 1.28, 0.54, 0.1, 0.38, GOLD));
    for (const [a, n] of [[10, 5], [22, 6]])
      for (let k = 0; k < n; k++) {
        p.push(box("w", a + k * 1.05, 1, 1, 2, 0.3, 0xa9a08a));
        for (let j = 0; j < 4; j++) p.push(box("w", a + k * 1.05, 0.28 + j * 0.48, 0.92, 0.42, 0.012, 0xc4baa2, 0.3), box("w", a + k * 1.05, 0.38 + j * 0.48, 0.2, 0.03, 0.03, DARK, 0.312));
      }
    // arka kapı ve ÇIKIŞ levhası
    p.push(box("n", BANK.back[0], 1.13, 1.3, 2.26, 0.06, 0x3a3f45), box("n", BANK.back[0], 1.08, 1.08, 2.12, 0.08, 0x6f7a72), box("n", BANK.back[0], 1.05, 0.9, 0.09, 0.14, 0xc23a34));
    pics.push(pic("n", BANK.back[0], 2.5, 0.96, 0.36, [0, 382, 124, 430], 0.07), pic("n", 24.1, 2.35, 1.2, 1.72, [2, 144, 126, 322], 0.05), pic("s", 23.5, 2.35, 1.2, 1.72, [130, 144, 254, 322], 0.05), pic("s", 18.6, 2.35, 1.2, 1.72, [258, 144, 382, 322], 0.05), pic("n", 18, 2.35, 1.2, 1.72, [386, 144, 510, 322], 0.05), pic("s", 13, 2.7, 0.9, 0.9, [392, 382, 512, 502], 0.05));
    for (const [side, t] of [["n", 24.1], ["s", 23.5], ["s", 18.6], ["n", 18]]) p.push(box(side, t, 2.35, 1.3, 1.82, 0.04, DARK));
    // kameralar: kapıya bakanı köşededir
    for (const [u, v, a] of [[27.2, V0 + 0.3, 2.4], [17.6, 28.4, 0.5]]) p.push(tint(new CylinderGeometry(0.02, 0.02, 0.4, 6).translate(u, 3.5, v - (v > 20 ? -0.12 : 0.12)), DARK), tint(new BoxGeometry(0.13, 0.13, 0.36).rotateX(0.35).rotateY(-a + PI).translate(u, 3.3, v), 0xe9ecee), tint(new CylinderGeometry(0.045, 0.045, 0.06, 10).rotateX(PI / 2 + 0.35).rotateY(-a + PI).translate(u + 0.19 * sin(a), 3.23, v - 0.19 * cos(a)), 0x14181c));
    yield;

    bank.add(new Mesh(shade(merge(p), AREA, H), matte));
    yield;
    put(bank, pics, new MeshLambertMaterial({ map: boards() }));
    put(bank, shine, lamp);
    B.day = new MeshBasicMaterial({ vertexColors: true });
    put(bank, panes, B.day);
    put(bank, glass, new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false, side: DoubleSide }), 3);
    floor2(bank, AREA, marbleTex(), 1.8);
    yield;
    // kasanın kapağı: menteşesi kuzeydedir, açılınca odaya doğru döner
    B.door = new Group();
    B.door.position.set(U0 + 0.14, 1.45, 19 - 1.36);
    bank.add(B.door);
    const leaf = [tint(new CylinderGeometry(1.32, 1.32, 0.12, 40).rotateZ(PI / 2).translate(0.06, 0, 1.36), 0x8f99a2), tint(new CylinderGeometry(1.16, 1.16, 0.3, 40).rotateZ(PI / 2).translate(-0.1, 0, 1.36), 0x737d86), tint(new TorusGeometry(1.24, 0.05, 8, 40).rotateY(PI / 2).translate(0.13, 0, 1.36), 0xc6ced5), tint(new CylinderGeometry(0.62, 0.66, 0.06, 32).rotateZ(-PI / 2).translate(0.15, 0, 1.36), 0xaab3bb)];
    for (let k = 0; k < 10; k++) {
      const a = (k * PI) / 5;
      leaf.push(tint(new CylinderGeometry(0.055, 0.055, 0.34, 10).rotateZ(PI / 2).translate(-0.12, 1.06 * sin(a), 1.36 + 1.06 * cos(a)), 0xd8dee3), ball(0.05, 0.13, 0.95 * sin(a + 0.3), 1.36 + 0.95 * cos(a + 0.3), 0xd8dee3, 0.6, 1, 1, 8));
    }
    leaf.push(block(0.2, 0.5, 0.16, 0, 0.5, 0.02, 0x59626b), block(0.2, 0.5, 0.16, 0, -0.5, 0.02, 0x59626b));
    put(B.door, leaf, matte);
    B.wheel = new Group();
    B.wheel.position.set(0.24, 0, 1.36);
    B.door.add(B.wheel);
    const spokes = [tint(new TorusGeometry(0.4, 0.035, 8, 28).rotateY(PI / 2).translate(0.08, 0, 0), GOLD), tint(new CylinderGeometry(0.09, 0.09, 0.2, 14).rotateZ(PI / 2), 0x59626b)];
    for (let k = 0; k < 5; k++) spokes.push(tint(new CylinderGeometry(0.022, 0.022, 0.4, 8).translate(0, 0.2, 0).rotateX((k * 2 * PI) / 5).translate(0.06, 0, 0), GOLD), ball(0.045, 0.1, 0.46 * cos((k * 2 * PI) / 5), 0.46 * sin((k * 2 * PI) / 5), 0x8a6240, 1, 1, 1, 8));
    put(B.wheel, spokes, matte);
    // para desteleri: doldurdukça azalır
    B.cash = new InstancedMesh(new BoxGeometry(0.17, 0.05, 0.085), new MeshLambertMaterial(), 220);
    const o = new Object3D(),
      hue = [0x5f9c86, 0x7a6fb0, 0xc98a4a, 0x5a8fc0].map((h) => new Color(h));
    for (let i = 0; i < 220; i++) {
      const cart = i < 90,
        k = cart ? i : i - 90;
      if (cart) o.position.set(7.92 + (k % 3) * 0.19, 0.61 + 0.052 * floor(k / 18), 18.52 + (floor(k / 3) % 6) * 0.19);
      else o.position.set(6.42 + (k % 3) * 0.19, (k < 65 ? 0.96 : 1.56) + 0.052 * floor((k % 65) / 33), 17.9 + (floor(k / 3) % 11) * 0.2);
      o.rotation.y = PI / 2 + 0.12 * sin(i * 7);
      o.updateMatrix();
      (B.cash.setMatrixAt(219 - i, o.matrix), B.cash.setColorAt(219 - i, hue[floor(i / 18) % 4]));
    }
    B.cash.frustumCulled = false;
    bank.add(B.cash);
    // incelenecek üç yerin parıltısı, panonun ışığı ve alarm lambaları
    B.look = glows(bank, [[BX + 27.2, FLOOR + 3.25, BZ + V0 + 0.45, 0.5], [BX + U0 + 0.5, FLOOR + 1.45, BZ + 19, 0.8], [BX + w1 + 0.2, FLOOR + 1.84, BZ + 27, 0.5]], 0xffd76a);
    B.panel = glows(bank, [[BX + w1 + 0.18, FLOOR + 1.84, BZ + 27, 0.14]], 0x7dffa0);
    B.alarm = glows(bank, [[BX + U0 + 0.3, FLOOR + 3.9, BZ + 19, 1.4], [BX + U1 - 0.3, FLOOR + 3.7, BZ + 19, 1.4], [BX + w1 + 0.3, FLOOR + 3.5, BZ + 27, 1.1]], 0xff2a1a);
    yield;
    // güvenlik, iki gişe görevlisi, iki müşteri, müdür
    const CAST = [
      (s) => makePerson(s, 0x1f4a3c, false, 3, false, false, false, "guvenlik"),
      (s) => makePerson(s, 0xffffff, false, 1, false, false, false, "w4"),
      (s) => makePerson(s, 0xffffff, false, 1, false, false, false, "w5"),
      (s) => makePerson(s, 0xffffff, false, 1, false, false, false, "w9"),
      (s) => makePerson(s, 0x7a5a3a, false, 4, false, false, false, "", 0x2a1d14),
      (s) => makePerson(s, 0x23262e, false, 5, false, false, false, "", 0x8f8b84),
    ];
    for (const [i, [u, v, a]] of BANK_FOLK.entries()) {
      B.folk.push(stand(bank, u, v, a, CAST[i], [1.02, 0.92, 0.92, 0.93, 0.97, 0.96][i]));
      yield;
    }
  }

  // ================================================================== villa: sekizi aynı odaları kullanır, karşı sıradakiler aynalıdır
  const home = new Group(),
    outer = new Group(), // aynalanmayanlar: ev sahibi, ışık haleleri
    M = { slot: -1, items: [], glint: null, night: null, owners: [], z: null, hump: null, woke: 0, lamps: null, beam: null };
  home.visible = outer.visible = false;
  scene.add(home, outer);

  const parquet = () =>
    canvasTex(256, 256, (c) => {
      c.fillStyle = "#7c5232";
      c.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 8; y++)
        for (let x = -1; x < 2; x++) {
          const at = x * 128 + ((y * 53) % 128),
            k = (y * 5 + x * 3 + 9) % 6;
          c.fillStyle = ["#8a5d39", "#7d5231", "#946641", "#83583a", "#8f6240", "#784d2e"][k];
          c.fillRect(at + 1, y * 32 + 1, 126, 30);
          c.strokeStyle = "rgba(40,22,10,.25)";
          c.lineWidth = 1;
          for (let j = 0; j < 3; j++) (c.beginPath(), c.moveTo(at + 2, y * 32 + 7 + j * 8), c.bezierCurveTo(at + 40, y * 32 + 3 + j * 9, at + 80, y * 32 + 12 + j * 7, at + 126, y * 32 + 7 + j * 8), c.stroke());
        }
    });
  /** Gece görünen pencere: ay, birkaç yıldız, bahçenin karaltısı */
  const nightTex = () =>
    canvasTex(128, 128, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 128);
      (g.addColorStop(0, "#16264f"), g.addColorStop(0.7, "#3a5590"), g.addColorStop(1, "#25406a"));
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = "#fdf6dc";
      (c.beginPath(), c.arc(88, 34, 12, 0, 7), c.fill());
      for (let k = 0; k < 14; k++) c.fillRect((k * 47) % 126, (k * 29) % 74, 1.6, 1.6);
      c.fillStyle = "#101d2c";
      for (let k = 0; k < 6; k++) (c.beginPath(), c.arc(k * 26, 128, 16 + ((k * 7) % 5) * 3, 0, 7), c.fill());
    });

  /** Kendi evinin penceresi gündüz: gökyüzü, birkaç bulut, karşıdaki ağaçlar */
  const dayTex = () =>
    canvasTex(128, 128, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 128);
      (g.addColorStop(0, "#5aa3de"), g.addColorStop(0.72, "#cbe6f4"), g.addColorStop(1, "#eef3e6"));
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = "#ffffffd8";
      for (const [x, y, r] of [[30, 30, 9], [41, 27, 11], [53, 31, 8], [92, 48, 7], [101, 46, 9]]) (c.beginPath(), c.ellipse(x, y, r * 1.5, r * 0.7, 0, 0, 7), c.fill());
      for (const [hex, h, r] of [["#7fae7c", 112, 20], ["#4f8451", 126, 17]]) {
        c.fillStyle = hex;
        for (let k = 0; k < 6; k++) (c.beginPath(), c.arc(k * 26 - 4, h + ((k * 7) % 5) * 2, r + ((k * 3) % 4) * 2, 0, 7), c.fill());
      }
    });
  function* raiseHome() {
    const AREA = HOME.area,
      [P0, Q0, P1, Q1] = AREA,
      H = 2.72,
      { on, pic, box } = walls(AREA),
      p = [],
      sky = [],
      shine = [],
      moon = [],
      [MP, MQ] = [(P0 + P1) / 2, (Q0 + Q1) / 2],
      WALL = 0xe6dcc8,
      WHITE = 0xf2eee4,
      TEALISH = 0x3a5f66,
      box3 = (r, h, y, hex) => block(r[2] - r[0], h, r[3] - r[1], (r[0] + r[2]) / 2, y, (r[1] + r[3]) / 2, hex);
    p.push(on("n", MP, H / 2, P1 - P0, H, WALL, 0), on("s", MP, H / 2, P1 - P0, H, WALL, 0), on("w", MQ, H / 2, Q1 - Q0, H, WALL, 0), on("e", MQ, H / 2, Q1 - Q0, H, WALL, 0));
    p.push(on("n", 19.2, H / 2, 8, H, TEALISH, 0.004), on("e", 6.35, H / 2, 6.3, H, 0x8d7f9a, 0.004), tint(new PlaneGeometry(P1 - P0, Q1 - Q0).rotateX(PI / 2).translate(MP, H, MQ), WHITE));
    for (const [side, m, w] of [["n", MP, P1 - P0], ["s", MP, P1 - P0], ["w", MQ, Q1 - Q0], ["e", MQ, Q1 - Q0]]) p.push(box(side, m, 0.07, w, 0.14, 0.03, WHITE), box(side, m, H - 0.06, w, 0.12, 0.08, WHITE));
    // iç duvarlar, yatak odasının kapısı
    for (const r of HOME.walls) p.push(box3(r, H, H / 2, WALL), box3([r[0] - 0.02, r[1], r[2] + 0.02, r[3]], 0.14, 0.07, WHITE));
    p.push(block(0.2, H - 2.12, 1.6, 23.3, (H + 2.12) / 2, 7.5, WALL), block(0.26, 0.08, 1.7, 23.3, 2.1, 7.5, WHITE), block(0.26, 2.1, 0.07, 23.3, 1.05, 6.72, WHITE), block(0.26, 2.1, 0.07, 23.3, 1.05, 8.28, WHITE), block(1.45, 2.04, 0.045, 24.18, 1.02, 8.42, 0xd9cdb6), ball(0.035, 24.75, 1, 8.37, GOLD));
    const seen = (side, t, y, w, h) => {
      p.push(box(side, t, y, w + 0.2, h + 0.2, 0.04, WHITE), box(side, t, y - h / 2 - 0.12, w + 0.34, 0.05, 0.14, WHITE));
      sky.push(pic(side, t, y, w, h, [0, 0, 512, 512], 0.046));
      p.push(box(side, t, y, 0.045, h, 0.06, WHITE), box(side, t, y, w, 0.045, 0.06, WHITE));
    };
    const drape = (side, t, w, hex) => {
      for (const s of [-1, 1])
        for (let k = 0; k < 4; k++) {
          const e = t + s * (w / 2 + 0.05 + k * 0.1),
            at = side === "n" ? [e, 1.28, Q0 + 0.11] : side === "s" ? [e, 1.28, Q1 - 0.11] : side === "w" ? [P0 + 0.11, 1.28, e] : [P1 - 0.11, 1.28, e];
          p.push(tube(0.065, 2.3, ...at, new Color(hex).multiplyScalar(k % 2 ? 1 : 0.86), 7));
        }
      p.push(box(side, t, 2.45, w + 1, 0.07, 0.16, WALNUT));
    };
    (seen("n", 16.2, 1.5, 0.95, 1.5), seen("n", 22.1, 1.5, 0.95, 1.5), seen("w", 8.5, 1.5, 1.3, 1.5), drape("w", 8.5, 1.3, 0xb8583f));
    (seen("n", 27, 1.5, 1.5, 1.5), drape("n", 27, 1.5, 0x6d6a96), seen("e", 11.6, 1.6, 1.6, 1.2), seen("s", 24.2, 1.68, 1.5, 0.85));
    // ay ışığının yere düşen parçaları
    for (const [q0, q1, a, b] of [["n", 16.2, 0.45, 1.9], ["n", 22.1, 0.45, 1.9], ["n", 27, 0.7, 2.1], ["w", 8.5, 0.6, 1.9], ["e", 11.6, 0.75, 2.2]]) {
      const c = q1,
        d = b;
      if (q0 === "n") moon.push([[c - a + 0.5, 0.02, Q0 + 0.5], [c - a + 1.3, 0.02, Q0 + d + 0.5], [c + a + 1.3, 0.02, Q0 + d + 0.5], [c + a + 0.5, 0.02, Q0 + 0.5]]);
      else {
        const [x0, s] = q0 === "w" ? [P0, 1] : [P1, -1],
          list = [[x0 + s * 0.5, 0.02, c - a + 0.3], [x0 + s * (d + 0.5), 0.02, c - a + 0.9], [x0 + s * (d + 0.5), 0.02, c + a + 0.9], [x0 + s * 0.5, 0.02, c + a + 0.3]];
        moon.push(s > 0 ? list.reverse() : list);
      }
    }
    yield;
    // ön kapı, portmanto, paspas
    p.push(box("w", 13.8, 1.08, 1.24, 2.16, 0.05, WHITE), box("w", 13.8, 1.03, 1.04, 2.06, 0.08, 0x5a3a24), box("w", 13.8, 1.45, 0.76, 0.8, 0.1, 0x6e4a30), box("w", 13.8, 0.5, 0.76, 0.7, 0.1, 0x6e4a30), ball(0.04, P0 + 0.14, 1.02, 13.42, GOLD), block(0.7, 0.012, 1.1, P0 + 0.75, 0.008, 13.8, 0x5b4a3a));
    p.push(block(0.05, 0.12, 1.4, 20.17, 1.72, 13.9, WALNUT));
    for (const [k, hex] of [0x7a2f33, 0x2f4a6b, 0x6b6a48].entries()) p.push(ball(0.19, 20.02, 1.32, 13.45 + k * 0.45, hex, 0.55, 1.9, 0.85), ball(0.03, 20.1, 1.7, 13.45 + k * 0.45, GOLD));
    p.push(box("s", 18, 0.24, 1.5, 0.48, 0.26, WALNUT));
    for (let k = 0; k < 4; k++) for (const e of [-0.055, 0.055]) p.push(tint(new BoxGeometry(0.09, 0.08, 0.24).translate(17.46 + k * 0.36 + e, 0.53, Q1 - 0.14), [0x2a2320, 0xf0ede4, 0x7a2f33, 0x2f4a6b][k]));
    // salon: halı, televizyon, koltuk, sehpa, kitaplık, konsol, lambader
    p.push(block(4.6, 0.014, 3.3, 19.3, 0.008, 5.9, 0x7a2f33), block(4.3, 0.016, 3, 19.3, 0.009, 5.9, 0x93424a), block(3.6, 0.018, 2.3, 19.3, 0.01, 5.9, 0xc9a86a), block(3.4, 0.02, 2.1, 19.3, 0.011, 5.9, 0x7a2f33));
    p.push(box3(HOME.tv, 0.5, 0.31, 0xefe9dc), box3([HOME.tv[0] - 0.03, HOME.tv[1], HOME.tv[2] + 0.03, HOME.tv[3] + 0.02], 0.04, 0.58, WALNUT));
    for (let k = 0; k < 4; k++) p.push(block(0.72, 0.38, 0.02, HOME.tv[0] + 0.4 + k * 0.8, 0.31, HOME.tv[3] + 0.005, 0xdcd3c1), block(0.16, 0.02, 0.03, HOME.tv[0] + 0.4 + k * 0.8, 0.44, HOME.tv[3] + 0.02, GOLD));
    p.push(box("n", 19.7, 1.42, 1.9, 1.06, 0.06, 0x14161a), on("n", 19.7, 1.42, 1.8, 0.97, 0x1f262e, 0.066), block(0.8, 0.09, 0.1, 19.9, 0.65, 3.42, 0x1a1d21));
    const [f0, f1, f2, f3] = HOME.sofa;
    p.push(block(f2 - f0, 0.3, f3 - f1, (f0 + f2) / 2, 0.28, (f1 + f3) / 2, 0x4d6470), block(f2 - f0, 0.52, 0.24, (f0 + f2) / 2, 0.64, f3 - 0.12, 0x56707c));
    for (const x of [f0 + 0.12, f2 - 0.12]) p.push(block(0.24, 0.42, f3 - f1, x, 0.46, (f1 + f3) / 2, 0x56707c));
    for (let k = 0; k < 3; k++) p.push(ball(0.5, f0 + 0.8 + k * 1.1, 0.46, f1 + 0.38, 0x5f7a87, 1.04, 0.24, 0.72, 14), ball(0.46, f0 + 0.8 + k * 1.1, 0.74, f3 - 0.3, 0x5f7a87, 1.06, 0.55, 0.3, 14));
    for (const [x, hex] of [[f0 + 0.45, GOLD], [f2 - 0.5, 0xb8583f]]) p.push(tint(new SphereGeometry(0.22, 12, 8).scale(1, 1, 0.4).rotateX(-0.35).translate(x, 0.72, f3 - 0.46), hex));
    const [t0, t1, t2, t3] = HOME.table;
    p.push(block(t2 - t0, 0.05, t3 - t1, (t0 + t2) / 2, 0.395, (t1 + t3) / 2, 0x8a6240), block(t2 - t0 - 0.2, 0.03, t3 - t1 - 0.2, (t0 + t2) / 2, 0.16, (t1 + t3) / 2, 0x7d5838));
    for (const x of [t0 + 0.08, t2 - 0.08]) for (const z of [t1 + 0.08, t3 - 0.08]) p.push(tube(0.03, 0.38, x, 0.19, z, WALNUT, 6));
    p.push(disc(0.05, 0.09, 19.75, 0.465, 6.2, 0xd9d2c0, 12), block(0.26, 0.03, 0.2, 18.8, 0.435, 6.25, 0x2f4a6b), block(0.22, 0.03, 0.17, 18.82, 0.465, 6.24, 0xc9a86a));
    const [b0, b1, b2, b3] = HOME.shelf;
    p.push(block(b2 - b0, 0.05, b3 - b1, (b0 + b2) / 2, 1.035, (b1 + b3) / 2, WALNUT), block(0.03, 1.02, b3 - b1, b0 + 0.02, 0.51, (b1 + b3) / 2, 0x4d2f1b));
    for (const y of [0.05, 0.52]) p.push(block(b2 - b0, 0.05, b3 - b1, (b0 + b2) / 2, y, (b1 + b3) / 2, WALNUT));
    for (let k = 0; k <= 3; k++) p.push(block(b2 - b0, 1, 0.04, (b0 + b2) / 2, 0.52, b1 + 0.02 + (k * (b3 - b1 - 0.04)) / 3, WALNUT));
    for (let j = 0; j < 2; j++) for (let k = 0; k < 33; k++) if ((k * 7 + j * 5) % 11 > 1) p.push(block(0.24, 0.26 + ((k * 7) % 5) * 0.025, 0.066, b0 + 0.2, 0.22 + j * 0.47, b1 + 0.14 + k * 0.083, [0x7a2f33, 0x2f4a6b, 0xc9a86a, 0x3f5f4a, 0xd9d2c0, 0x5a4a6b][(k * 3 + j) % 6]));
    const [n0, n1, n2, n3] = HOME.console;
    p.push(block(n2 - n0, 0.16, n3 - n1, (n0 + n2) / 2, 0.76, (n1 + n3) / 2, 0xefe9dc), block(n2 - n0 + 0.04, 0.035, n3 - n1 + 0.06, (n0 + n2) / 2, 0.845, (n1 + n3) / 2, WALNUT));
    for (const z of [n1 + 0.06, n3 - 0.06]) for (const x of [n0 + 0.05, n2 - 0.05]) p.push(tube(0.022, 0.7, x, 0.35, z, WALNUT, 6));
    p.push(tint(new TorusGeometry(0.42, 0.035, 8, 30).rotateY(PI / 2).translate(P0 + 0.04, 1.62, 10.6), GOLD), tint(new CircleGeometry(0.4, 28).toNonIndexed().rotateY(PI / 2).translate(P0 + 0.03, 1.62, 10.6), 0x8fa6bd), disc(0.09, 0.2, 15.42, 0.96, 11.25, 0x8a3b2a, 12, 0.05));
    for (let k = 0; k < 5; k++) p.push(ball(0.05, 15.42 + 0.07 * sin(k * 1.3), 1.16 + 0.05 * (k % 3), 11.25 + 0.07 * cos(k * 1.3), [0xe35d6a, 0xf2c230][k % 2], 1, 1, 1, 8));
    p.push(tube(0.02, 1.5, 15.75, 0.78, 8.05, DARK, 8), disc(0.16, 0.03, 15.75, 0.02, 8.05, DARK), tint(new CylinderGeometry(0.13, 0.22, 0.26, 16, 1, true).translate(15.75, 1.6, 8.05), 0xf0dfb8));
    // köşedeki saksı
    p.push(disc(0.19, 0.36, 22.75, 0.18, 3.7, 0xb5532a, 14, 0.24));
    for (let k = 0; k < 8; k++) p.push(tint(new ConeGeometry(0.09, 1 + 0.1 * (k % 3), 4).scale(1, 1, 0.3).translate(0, 0.5, 0).rotateX(0.2 + 0.05 * (k % 4)).rotateY(k * 2.4).translate(22.75, 0.34, 3.7), k % 2 ? 0x3f7a45 : 0x568a4c));
    // tablonun arkasında kalan açık renkli yer
    p.push(quads([[[23.19, 1.3, 4.5], [23.19, 1.3, 5.3], [23.19, 1.9, 5.3], [23.19, 1.9, 4.5]]], 0xf6efdf));
    yield;
    // mutfak: karo zemin, tezgâh, dolaplar, buzdolabı, ada
    const tiles = [];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) tiles.push(block(0.6, 0.006, 0.6, 23.72 + i * 0.6, 0.007, 10.02 + j * 0.6, 0xb9b2a4));
    p.push(block(5.4, 0.008, 5.5, 26.1, 0.004, 12.45, 0xd8d2c4), ...tiles.filter((g) => ((g.computeBoundingBox(), g.boundingBox.max.x < P1 + 0.02 && g.boundingBox.max.z < Q1 + 0.02))));
    const [k0, k1, k2, k3] = HOME.kitchen;
    p.push(block(6.2, 0.88, k3 - k1, (k0 + 27.4) / 2, 0.44, (k1 + k3) / 2, 0xefe9dc), block(6.26, 0.05, k3 - k1 + 0.05, (k0 + 27.4) / 2, 0.905, (k1 + k3) / 2 - 0.02, 0x4a4f55), block(0.8, 1.86, k3 - k1 + 0.02, 27.8, 0.93, (k1 + k3) / 2, 0xc4cad0), block(0.03, 0.6, 0.04, 27.5, 1.3, k1 - 0.03, DARK), block(0.78, 0.012, 0.02, 27.8, 0.9, k1 - 0.012, 0x7f8890));
    for (let k = 0; k < 7; k++) p.push(block(0.8, 0.72, 0.02, k0 + 0.45 + k * 0.885, 0.48, k1 - 0.005, k === 3 ? 0x1f2226 : 0xe0d8c8), block(0.24, 0.02, 0.03, k0 + 0.45 + k * 0.885, 0.78, k1 - 0.02, k === 3 ? STEEL : GOLD));
    for (const [a, b] of [[21.2, 23.2], [25.2, 27.3]]) p.push(block(b - a, 0.68, 0.34, (a + b) / 2, 1.9, k3 - 0.17, 0xefe9dc), ...[0.25, 0.75].map((s) => block((b - a) / 2 - 0.06, 0.6, 0.02, a + (b - a) * s, 1.9, k3 - 0.345, 0xe0d8c8)));
    p.push(block(0.6, 0.015, 0.42, 24.3, 0.935, 14.86, STEEL), tube(0.015, 0.26, 24.3, 1.06, 15.08, STEEL, 6), ...[-0.13, 0.13].flatMap((x) => [disc(0.09, 0.012, 26.05 + x, 0.937, 14.76, 0x14161a), disc(0.08, 0.012, 26.05 + x, 0.937, 14.98, 0x14161a)]), disc(0.1, 0.15, 26.18, 1.01, 14.98, 0xb8583f, 14), ball(0.03, 26.18, 1.1, 14.98, DARK));
    const [i0, i1, i2, i3] = HOME.island;
    p.push(block(i2 - i0 - 0.1, 0.88, i3 - i1 - 0.1, (i0 + i2) / 2, 0.44, (i1 + i3) / 2, 0x3f5f66), block(i2 - i0 + 0.06, 0.05, i3 - i1 + 0.06, (i0 + i2) / 2, 0.905, (i1 + i3) / 2, MARBLE), disc(0.17, 0.07, 25.6, 0.965, 12.15, 0x8a6240, 18, 0.2));
    for (const [x, z, hex] of [[25.54, 12.1, 0xd8452f], [25.68, 12.12, 0xe8a92c], [25.6, 12.24, 0x8fb03c]]) p.push(ball(0.06, x, 1.02, z, hex, 1, 1, 1, 8));
    for (const x of [24.2, 25.4]) p.push(disc(0.17, 0.05, x, 0.62, 11.58, WALNUT, 14), tube(0.025, 0.6, x, 0.3, 11.58, DARK, 6), disc(0.15, 0.02, x, 0.01, 11.58, DARK, 14), tube(0.008, 0.62, x, 2.4, 12.15, DARK, 4), tint(new CylinderGeometry(0.05, 0.16, 0.18, 16, 1, true).translate(x, 2.02, 12.15), 0xd8a24a));
    yield;
    // yatak odası
    p.push(block(3.4, 0.016, 2.9, 26.4, 0.009, 7.1, 0x8f8a9e), block(3.1, 0.018, 2.6, 26.4, 0.01, 7.1, 0xb4aec0));
    const BQ = (HOME.bed[1] + HOME.bed[3]) / 2;
    p.push(block(2.5, 0.28, 2, 27.2, 0.22, BQ, WALNUT), block(2.36, 0.24, 1.9, 27.22, 0.48, BQ, 0xf4f0e6), block(0.16, 1.1, 2.1, 28.52, 0.65, BQ, 0x6d6a96), block(0.62, 0.4, 1.7, 25.82, 0.2, BQ, 0x6d6a96), ball(0.3, 25.82, 0.42, BQ, 0x7f7ba8, 1, 0.22, 2.7, 14));
    for (let k = 0; k < 4; k++) p.push(block(0.02, 1, 0.02, 28.43, 0.68, HOME.bed[1] + 0.25 + k * 0.53, 0x565379));
    for (const z of [BQ - 0.48, BQ + 0.48]) p.push(ball(0.34, 28.08, 0.66, z, 0xffffff, 0.62, 0.3, 1.1, 14));
    const [d0, d1, d2, d3] = HOME.dresser;
    p.push(block(d2 - d0, 0.82, d3 - d1, (d0 + d2) / 2, 0.42, (d1 + d3) / 2, 0xefe9dc), block(d2 - d0 + 0.04, 0.035, d3 - d1 + 0.03, (d0 + d2) / 2, 0.85, (d1 + d3) / 2, WALNUT), tint(new TorusGeometry(0.4, 0.03, 8, 30).translate(24.85, 1.5, Q0 + 0.05), GOLD), tint(new CircleGeometry(0.385, 28).toNonIndexed().translate(24.85, 1.5, Q0 + 0.04), 0x8fa6bd));
    for (let j = 0; j < 3; j++) p.push(block(d2 - d0 - 0.08, 0.23, 0.02, (d0 + d2) / 2, 0.17 + j * 0.26, d3 + 0.005, 0xdcd3c1), ball(0.022, (d0 + d2) / 2, 0.17 + j * 0.26, d3 + 0.03, GOLD));
    const [m0, m1, m2, m3] = HOME.night;
    p.push(block(m2 - m0, 0.5, m3 - m1, (m0 + m2) / 2, 0.27, (m1 + m3) / 2, WALNUT), block(m2 - m0 + 0.03, 0.03, m3 - m1 + 0.03, (m0 + m2) / 2, 0.535, (m1 + m3) / 2, 0x8a6240), disc(0.05, 0.03, 28.58, 0.565, 7.25, GOLD), tube(0.014, 0.22, 28.58, 0.68, 7.25, GOLD, 6), tint(new CylinderGeometry(0.07, 0.13, 0.17, 14, 1, true).translate(28.58, 0.86, 7.25), 0xf0dfb8));
    for (let k = 0; k < 4; k++) p.push(block(0.84, 2.3, 0.24, 25 + k * 0.86, 1.15, 9.37, 0xe6dfd0), block(0.02, 0.4, 0.03, 25.36 + k * 0.86 - (k % 2) * 0.72, 1.1, 9.235, GOLD));
    // gıcırdayan tahtalar: rengi soluk, kenarı kalkık
    for (const [x, z, r] of CREAKS)
      for (let k = -1; k <= 1; k++) p.push(tint(new BoxGeometry(r * 1.7, 0.02, 0.2).rotateZ(0.012 * k).rotateY(0.03 * k).translate(x + 0.06 * k, 0.012, z + k * 0.235), [0xb98a5c, 0xc79868, 0xae7f52][k + 1]), block(r * 1.75, 0.006, 0.03, x + 0.06 * k, 0.006, z + k * 0.235 + 0.117, 0x24140a));
    // tavan lambaları
    p.push(tint(new TorusGeometry(0.42, 0.05, 8, 28).rotateX(PI / 2).translate(19.3, H - 0.2, 6.2), 0xf4ead0), disc(0.24, 0.07, 26, H - 0.05, 6, 0xf4ead0), disc(0.2, 0.07, 17.6, H - 0.05, 13.4, 0xf4ead0));
    yield;
    home.add(new Mesh(shade(merge(p), AREA, H), matte));
    yield;
    floor2(home, AREA, parquet(), 1.5, 0.001);
    M.night = new MeshBasicMaterial({ map: (M.byNight = nightTex()) });
    put(home, sky, M.night);
    M.beam = new MeshBasicMaterial({ color: 0x7f9ce0, transparent: true, opacity: 0.2, blending: AdditiveBlending, depthWrite: false });
    home.add(Object.assign(new Mesh(quads(moon, 0xffffff), M.beam), { renderOrder: 4 }));
    // televizyonun, fırının ve modemin küçük ışıkları
    shine.push(block(0.02, 0.02, 0.01, 20.55, 0.93, Q0 + 0.075, 0xff3b28), block(0.16, 0.05, 0.01, k0 + 0.45 + 3 * 0.885, 0.82, k1 - 0.02, 0x48e0a0), block(0.012, 0.012, 0.012, 20.7, 0.62, 3.6, 0x49ff7a), block(0.012, 0.012, 0.012, 20.75, 0.62, 3.6, 0x4aa0ff));
    put(home, shine, lamp);
    // eşyalar: alınınca kaybolur
    SPOTS.forEach(([a, b, y, kind], i) => {
      const o = put(home, THINGS[kind](), matte);
      o.position.set(a, y, b);
      if (kind !== 3) o.rotation.y = [0, PI / 2, PI / 2, 0.3, PI, 0.4, 0, -PI / 2, 0][i];
      M.items.push(o);
    });
    yield;
    // yorgan ve altındaki kabarıklık
    put(home, [block(1.66, 0.1, 2.04, 26.95, 0.63, BQ, 0x5a5f92), block(0.3, 0.115, 2.05, 27.74, 0.635, BQ, 0xe9e6f2)], matte);
    M.hump = put(home, [tint(new SphereGeometry(1, 20, 10).scale(0.92, 0.2, 0.33), 0x5a5f92), tint(new SphereGeometry(1, 14, 8).scale(0.24, 0.16, 0.3).translate(-0.72, 0, 0), 0x5a5f92)], matte);
    M.hump.position.set(26.95, 0.64, BQ + 0.42);
    M.glint = glows(outer, SPOTS.map(() => [0, 0, 0, 0]), 0xffe7a6);
    M.lamps = glows(outer, Array.from({ length: 6 }, () => [0, 0, 0, 0]), 0xffc88a);
    M.z = new Sprite(
      new SpriteMaterial({
        transparent: true,
        depthWrite: false,
        map: canvasTex(64, 64, (c) => {
          c.font = "bold 52px sans-serif";
          c.textAlign = "center";
          c.lineWidth = 7;
          c.strokeStyle = "#16203c";
          c.strokeText("z", 32, 46);
          c.fillStyle = "#e9efff";
          c.fillText("z", 32, 46);
        }),
      }),
    );
    M.zs = [M.z, M.z.clone(), M.z.clone()];
    for (const s of M.zs) ((s.material = s.material.clone()), outer.add(s));
  }
  /** Ev sahibi üç kişiden biridir, sesi de onundur (heist.js, OWNERS). */
  const OWNER = [
    (s) => makePerson(s, 0x6f8fb0, false, 5, false, false, false, "", 0x9a948b),
    (s) => makePerson(s, 0xffffff, false, 1, false, false, false, "w0"),
    (s) => makePerson(s, 0x9a6a5a, false, 4, false, false, false, "", 0x1d1614),
  ];
  function moveIn(y, own) {
    const s = y.s;
    M.plan = y;
    M.woke = 0;
    M.at = null;
    home.position.set(y.at[0] + (s > 0 ? 38 : 0), FLOOR, y.at[1] + y.v0);
    home.scale.x = -s;
    home.updateMatrixWorld(true);
    // kalan eşyanın ve lambaların yerleri
    const set = (m, i, p, q, h, r) => m.geometry.attributes.spot.setXYZW(i, homeAt(y, p, q)[0], FLOOR + h, homeAt(y, p, q)[1], r);
    [[15.75, 8.05, 1.5, 1.1], [28.58, 7.25, 0.86, 0.5], [19.3, 6.2, 2.45, 1.8], [26, 6, 2.6, 1.3], [24.8, 12.15, 2, 1.3], [17.6, 13.4, 2.6, 1.3]].forEach(([p, q, h, r], i) => set(M.lamps, i, p, q, h, r));
    M.lamps.geometry.attributes.spot.needsUpdate = true;
    M.dir = -s; // p yönü dünyada doğu mu (1), batı mı (-1)
    if (own) return;
    const k = y.no % 3;
    if (!M.owners[k]) {
      M.owners[k] = stand(outer, 0, 0, 0, OWNER[k], k === 1 ? 0.92 : 0.98);
      M.owners[k].fresh = true;
    }
    M.owners.forEach((q, i) => (q.spot.visible = i === k));
    M.owner = M.owners[k];
  }
  const LAMP = [1.1, 0.5, 1.8, 1.3, 1.3, 1.3];
  /** Kendi evin: kimse uyumuyor, eşyaların yerinde; gündüz pencereden gün ışığı girer, gece lambalar yanar. */
  function lived(night) {
    const day = night < 0.5,
      s = M.glint.geometry.attributes.spot,
      L = M.lamps.geometry.attributes.spot;
    mood.lit = 1;
    M.night.map = day ? (M.byDay ??= dayTex()) : M.byNight;
    M.night.color.setScalar(day ? 1.05 - 1.1 * night : 0.3 + 0.7 * night);
    M.beam.color.set(0xffdca0);
    M.beam.opacity = max(0, 0.15 * (1 - 2 * night));
    M.items.forEach((o, i) => ((o.visible = true), s.setW(i, 0)));
    LAMP.forEach((q, i) => L.setW(i, q * night));
    s.needsUpdate = L.needsUpdate = true;
    for (const o of [M.hump, ...M.zs, ...M.owners.filter(Boolean).map((q) => q.spot)]) o.visible = false;
  }

  // ================================================================== gizli alıcı
  let buyer = null;
  function makeBuyer() {
    const g = new Group();
    g.position.set(BUYER.x, 0, BUYER.z);
    scene.add(g);
    buyer = { g, ...stand(g, 0, 0, BUYER.a, (s) => makePerson(s, 0x3d4a35, false, 4, false, false, false, "", 0x1c1714), 1) };
    const head = buyer.human.userData.rig.head;
    // bere ve boyunluk
    put(head, [tint(new SphereGeometry(1, 18, 8, 0, PI * 2, 0, PI * 0.5).scale(0.122, 0.17, 0.148).translate(0, 0.045, 0.012), 0x23262b), tint(new TorusGeometry(0.119, 0.02, 7, 24).scale(1, 1.22, 1.3).rotateX(PI / 2).translate(0, 0.05, 0.012), 0x2e3238)], cloth);
    const [f, r] = [[sin(BUYER.a), -cos(BUYER.a)], [cos(BUYER.a), sin(BUYER.a)]],
      at = (a, b) => [r[0] * a + f[0] * b, r[1] * a + f[1] * b],
      p = [];
    // yanında kasalar, üstünde fener ve bir çanta
    for (const [a, b, y, w, h, hex] of [[1.15, 0.1, 0, 0.9, 0.7, 0x8a6a42], [1.25, 0.15, 0.7, 0.62, 0.45, 0x9a784c], [-1.2, -0.35, 0, 0.8, 0.6, 0x7a5c38]]) {
      const [x, z] = at(a, b);
      p.push(tint(new BoxGeometry(w, h, w * 0.8).rotateY(-BUYER.a + 0.2 * a).translate(x, y + h / 2, z), hex), tint(new BoxGeometry(w + 0.03, 0.05, w * 0.8 + 0.03).rotateY(-BUYER.a + 0.2 * a).translate(x, y + h - 0.05, z), 0x5a4326));
    }
    const [lx, lz] = at(1.22, 0.2);
    p.push(tube(0.07, 0.17, lx, 1.27, lz, 0xffe2a0, 10), disc(0.09, 0.03, lx, 1.165, lz, DARK, 12), disc(0.08, 0.04, lx, 1.37, lz, DARK, 12), tint(new TorusGeometry(0.07, 0.008, 5, 16, PI).translate(lx, 1.39, lz), DARK));
    const [cx, cz] = at(-1.2, -0.3);
    p.push(tint(new CylinderGeometry(0.15, 0.15, 0.52, 14).rotateZ(PI / 2).rotateY(-BUYER.a).translate(cx, 0.75, cz), 0x1c1f24));
    put(g, p, matte);
    buyer.lamp = glows(g, [[BUYER.x + lx, 1.3, BUYER.z + lz, 1.5], [BUYER.x + lx, 1.3, BUYER.z + lz, 0.5]], 0xffb866);
    return g;
  }

  // ================================================================== maske ve çanta
  const KNIT = 0x202329;
  const hoods = new Map();
  /** Kar maskesi: üstü, göz açıklığı ve altı ayrı halkalardan. */
  function hood(kind) {
    if (hoods.has(kind)) return hoods.get(kind);
    const { top, eye, low, w, d, z, chin } = HEADS[kind],
      tall = top - eye[1],
      crown = [];
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * (PI / 2);
      crown.push([eye[1] + tall * cos(a), max(0.004, w * sin(a) ** 0.8), max(0.004, d * sin(a) ** 0.8), z]);
    }
    const drop = eye[0] - low,
      jaw = [0, 0.2, 0.42, 0.62, 0.8, 1].map((k) => [eye[0] - drop * k, w + (chin[0] - w) * k ** 1.5, d + (chin[1] - d) * k ** 1.7, z + 0.012 * k]),
      band = [[eye[1], w, d, z, 0.72], [(eye[0] + eye[1]) / 2, w, d, z, 0.78], [eye[0], w, d, z, 0.72]],
      list = [veil(crown, KNIT), veil(band, KNIT), veil(jaw, KNIT)];
    // göz açıklığının kalın kenarı
    for (const y of eye) list.push(tint(new TorusGeometry(1, 0.05, 5, 24, 1.56).rotateZ(PI / 2 - 0.78).rotateX(-PI / 2).scale(w, 0.13, d).translate(0, y, z), 0x2d3138));
    hoods.set(kind, merge(list));
    return hoods.get(kind);
  }
  function makeBag() {
    // sırtta spor çantası, göğüste askısı
    const list = [tint(new CylinderGeometry(0.135, 0.135, 0.44, 16).rotateZ(PI / 2).scale(1, 1.12, 0.86).translate(0, 0.27, 0.235), 0x23272e), block(0.46, 0.03, 0.02, 0, 0.42, 0.24, 0xc9a43a)];
    for (const s of [-1, 1]) list.push(tint(new CylinderGeometry(0.137, 0.137, 0.025, 16).rotateZ(PI / 2).scale(1, 1.12, 0.86).translate(s * 0.14, 0.27, 0.235), 0xb23a34));
    list.push(tint(new TorusGeometry(1, 0.032, 5, 30).scale(0.2, 0.27, 1).rotateZ(-0.55).scale(1, 1, 0.5).translate(0, 0.36, 0), 0xb23a34));
    return merge(list);
  }
  let bagShape = null;
  /** Oyuncunun ve arkadaşların maskesi ile çantası. mask: takılı mı, bag: çantası var mı */
  function dress(human, mask, bag, style) {
    const d = human?.userData, // arabada oturanın ayrı bir modeli yoktur
      { head, chest, fine } = d?.rig || {};
    if (!d?.rig || (!mask && !d.masked)) return;
    const hero = headKind(style);
    if (mask && !d.hood && head) {
      d.hood = new Mesh(hood(hero), cloth);
      const big = hero === "halk" && (style % 6 === 2 || style === 8);
      if (big) d.hood.scale.set(1.09, 1.08, 1.1);
      d.hood.frustumCulled = false;
      head.add(d.hood);
      if (hero === "kubra") {
        // kızıl at kuyruğu maskenin arkasından çıkar
        const tail = [];
        for (let k = 0; k < 7; k++) tail.push(ball(0.05 - 0.004 * k, 0.012 * sin(k), 0.07 - 0.052 * k, 0.118 + 0.05 * sin(k * 0.45), k % 2 ? 0x8f2a18 : 0xa93a20, 1, 1.1, 0.9, 10));
        d.tail = put(head, tail, cloth);
      }
    }
    if (mask && bag && !d.bag && chest) {
      d.bag = new Mesh((bagShape ??= makeBag()), matte);
      d.bag.scale.x = 1 / (chest.scale.x || 1);
      chest.add(d.bag);
    }
    for (const m of [d.hood, d.tail]) if (m) m.visible = !!mask;
    if (d.bag) d.bag.visible = !!mask && !!bag;
    const hair = head?.getObjectByName("sac");
    if (hair && !d.robe) head.traverse((m) => m.name === "sac" && (m.visible = !mask));
    if (fine) fine.userData.off = !!mask;
    d.masked = !!mask;
  }

  // ================================================================== işaretler ve uçan paralar
  const mark = new Mesh(new RingGeometry(0.5, 0.63, 40).rotateX(-PI / 2), new MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.9, depthWrite: false }));
  mark.visible = false;
  mark.renderOrder = 5;
  scene.add(mark);
  const notes = new InstancedMesh(new PlaneGeometry(0.16, 0.075), new MeshBasicMaterial({ color: 0x8fd0a8, side: DoubleSide }), 7),
    seat = new Object3D();
  notes.frustumCulled = false;
  notes.visible = false;
  scene.add(notes);

  let work = null,
    built = 0, // 1 banka, 2 villa
    queue = [];
  const makers = { 1: raiseBank, 2: raiseHome },
    groups = { 1: [bank], 2: [home, outer] };
  /** Bir parça daha kurar; bitince yeni kurulanı verir. */
  function build(kind) {
    if (built & kind) return null;
    if (!queue.includes(kind)) queue.push(kind);
    work ??= [queue[0], makers[queue[0]]()];
    if (!work[1].next().done) return null;
    const k = work[0];
    built |= k;
    queue = queue.filter((q) => q !== k);
    work = null;
    return groups[k];
  }
  const soft = (v, to, dt, rate) => v + (to - v) * (1 - exp(-dt * rate));
  let talker = -1;

  return {
    dress,
    /** Bankada konuşan kişinin ağzı oynasın diye: BANK_FOLK sırası */
    talk: (i) => (talker = i),
    /**
     * slot: içinde bulunulan yer (heist.js), değilse -1. near: kapısına yaklaşılan yer. rob: buradaki işin hali; mine: işin içinde miyiz
     * scout: bankada incelenen yerler. own: içindeysek kendi evimizin planı (home.js). Yeni kurulan parçaları dizi olarak verir.
     */
    update(dt, t, me, { slot, near, rob, mine, scout, night, idle, own }) {
      const fresh = [],
        plan = own || VILLAS[slot - 2],
        now = !!own || slot > 0;
      const want = plan || (slot < 1 && near > 1) ? 2 : slot === 1 || near === 1 ? 1 : 0;
      if (want && !(built & want) && (now || idle)) {
        do fresh.push(...(build(want) || []));
        while (now && !(built & want));
      }
      // --- banka
      bank.visible = slot === 1 && !!(built & 1);
      const pulse = 0.5 + 0.5 * sin(t * 7);
      mood.red = soft(mood.red, slot >= 0 && rob?.alarm && slot < 2 ? pulse : 0, dt, 14);
      if (bank.visible) {
        const hot = rob && rob.st > 0,
          open = !!rob?.open;
        B.day.color.setRGB(1.04 - 0.93 * night, 1.02 - 0.88 * night, 1 - 0.76 * night);
        B.swing = soft(B.swing || 0, open ? 1.95 : 0, dt, 1.7);
        B.door.rotation.y = B.swing;
        B.wheel.rotation.x = soft(B.wheel.rotation.x, (rob ? (rob.sum ?? rob.pins ?? 0) : 0) * 1.9 + (open ? 6 : 0), dt, 5);
        B.cash.count = rob?.open && rob.full ? Math.round(220 * (1 - rob.take / rob.full)) : 220;
        B.look.visible = !rob && scout !== 7;
        if (B.look.visible) {
          const s = B.look.geometry.attributes.spot;
          for (let i = 0; i < 3; i++) s.setW(i, scout & (1 << i) ? 0 : (i === 1 ? 0.8 : 0.5) * (0.75 + 0.25 * sin(t * 3 + i)));
          s.needsUpdate = true;
        }
        B.panel.material.uniforms.power.value = rob?.alarm ? 0 : 0.8 + 0.2 * sin(t * 2);
        B.alarm.visible = !!rob?.alarm;
        B.alarm.material.uniforms.power.value = 0.35 + 1.1 * pulse;
        B.folk.forEach((q, i) => {
          const h = q.human.userData,
            look = hot || rob || i === 0 ? atan2(me.x - BX - q.x, -(me.z - BZ - q.z)) : q.a,
            near2 = hypot(me.x - BX - q.x, me.z - BZ - q.z) < 9;
          // müşteriler yere çömelir, ötekiler ellerini kaldırır; müdür de çömelir
          const cower = hot && (i > 2) ? 1 : 0;
          q.give = soft(q.give, hot && !cower ? 1 : 0, dt, 5 - i * 0.4);
          q.cower = soft(q.cower, cower, dt, 4);
          q.turn = soft(q.turn || 0, near2 ? max(-1.1, min(1.1, atan2(sin(look - q.a), cos(look - q.a)))) : 0, dt, 4);
          q.spot.rotation.y = -(q.a + q.turn);
          h.walk(0, 0, 0, 1, t + i * 3);
          h.act({ time: t + i, give: q.give, sneak: q.cower > 0.01 ? { duck: q.cower, cower: 1 } : undefined });
          h.speak?.(talker === i ? mouth() : 0);
        });
      }
      // --- villa
      home.visible = outer.visible = !!plan && !!(built & 2);
      mood.home = home.visible && !!own;
      if (home.visible && M.plan !== plan) moveIn(plan, own);
      if (mood.home) lived(night);
      else if (home.visible) {
        const y = plan,
          items = rob ? rob.items : 0,
          up = !!rob?.awake;
        M.woke = up ? M.woke + dt : 0;
        mood.lit = soft(mood.lit, up ? 1 : 0, dt, 9);
        M.night.map = M.byNight;
        M.night.color.setScalar(0.35 + 0.65 * night + 0.6 * (1 - night));
        M.beam.color.set(0x7f9ce0);
        M.beam.opacity = 0.24 * (1 - mood.lit) * night;
        const s = M.glint.geometry.attributes.spot;
        SPOTS.forEach((q, i) => {
          const on = !!(items & (1 << i));
          M.items[i].visible = on;
          const [x, z, h] = spotAt(slot, i);
          s.setXYZW(i, x, FLOOR + h + (q[3] === 3 ? 0 : 0.12), z, on ? 0.34 + 0.1 * sin(t * 3.2 + i) : 0);
        });
        s.needsUpdate = true;
        M.glint.material.uniforms.power.value = 0.8;
        const L = M.lamps.geometry.attributes.spot;
        for (let i = 0; i < 6; i++) L.setW(i, LAMP[i] * (i === 1 ? 0.8 + 0.2 * mood.lit : mood.lit));
        L.needsUpdate = true;
        // ev sahibi: uyurken yorganın altında; uyanınca yatağın yanında doğrulur, sonra kapıya gelir
        const q = M.owner,
          h = q.human.userData,
          k = min(1, M.woke / 1.1),
          ease = k * k * (3 - 2 * k),
          BQ = (HOME.bed[1] + HOME.bed[3]) / 2 + 0.42,
          pq = [(me.x - home.position.x) * M.dir, me.z - home.position.z],
          inBedroom = pq[0] > 23.3 && pq[1] < 9.6;
        const goal = inBedroom || M.woke < 2.4 ? [27.1, 7.75] : [24.1, 7.5];
        M.at ??= [27.1, 7.75];
        const gap = [goal[0] - M.at[0], goal[1] - M.at[1]],
          far = hypot(...gap),
          step = min(far, dt * 1.7);
        if (k === 1 && far > 0.02) ((M.at[0] += (gap[0] / far) * step), (M.at[1] += (gap[1] / far) * step));
        const spot = [26.32 + (M.at[0] - 26.32) * ease, BQ + (M.at[1] - BQ) * ease],
          [x, z] = homeAt(y, ...spot),
          bed = M.dir * (PI / 2);
        q.spot.position.set(x, FLOOR + 0.67 * (1 - ease) + 0.005 + 0.25 * sin(PI * ease), z);
        const face = -atan2(me.x - x, -(me.z - z));
        q.spot.rotation.y = bed + atan2(sin(face - bed), cos(face - bed)) * ease;
        q.spot.rotation.x = (PI / 2) * (1 - ease);
        const moving = k === 1 && far > 0.05;
        q.ph = (q.ph || 0) + (moving ? dt * 7 : 0);
        h.walk(q.ph, moving ? 1.6 : 0, 0, 1, t);
        h.act({ time: t, still: moving ? 0 : 1, pose: k < 1 ? undefined : M.woke < 4.6 ? "call" : "rage" });
        h.speak?.(up ? mouth() : 0);
        if (h.near !== undefined) h.detail?.(true);
        M.hump.visible = ease < 0.4;
        M.hump.scale.set(1, 1 + 0.09 * sin(t * 1.7), 1);
        M.zs.forEach((v, i) => {
          const c = (t * 0.32 + i / 3) % 1,
            [zx, zz] = homeAt(y, 28.05 - 0.2 * c, BQ + 0.1 * sin(c * 9));
          v.visible = !up && !!rob;
          v.position.set(zx, FLOOR + 0.95 + c * 0.75, zz);
          v.scale.setScalar(0.12 + 0.16 * c);
          v.material.opacity = Math.sin(PI * c);
        });
        if (q.fresh) ((q.fresh = false), fresh.push(q.spot));
      } else mood.lit = 0;
      // --- yerdeki işaret: yazar kasa, kasa dairesi, sonra çıkış
      let goal = null;
      if (mine && rob && rob.st === 1 && (slot === 0 || slot === 1)) {
        const full = rob.full && rob.take >= rob.full;
        goal = !full ? (slot ? VAULT : TILL) : slot ? (rob.alarm ? BACK : [HALLS[BANK_HALL].in[0], HALLS[BANK_HALL].in[1]]) : null;
      } else if (mine && rob && rob.st === 0 && slot === 0) goal = TILL;
      else if (slot === 1 && !rob && scout !== 7) goal = LOOKS.find((p, i) => !(scout & (1 << i)));
      mark.visible = !!goal;
      if (goal) {
        mark.position.set(goal[0], slot === 0 ? 0.135 : FLOOR + 0.03, goal[1] + (slot === 0 ? 0.8 : 0)); // yazar kasanın önü tezgâhın bu yanıdır
        mark.scale.setScalar(0.92 + 0.1 * sin(t * 4.5));
      }
      // --- çantaya uçan paralar
      const from = slot === 0 ? [28.2, 1.35, -29.36] : [BX + 8.2, FLOOR + 1, BZ + 19];
      notes.visible = !!(rob && slot >= 0 && slot < 2 && rob.hands && rob.take < rob.full);
      if (notes.visible) {
        for (let i = 0; i < 7; i++) {
          const c = (t * 1.5 + i / 7) % 1,
            e = c * c * (3 - 2 * c);
          seat.position.set(from[0] + (me.x - from[0]) * e + 0.12 * sin(i * 5 + t * 3), from[1] + (1.02 + FLOOR - from[1]) * e + 0.42 * sin(PI * c), from[2] + (me.z - from[2]) * e + 0.12 * cos(i * 3 + t * 4));
          seat.rotation.set(t * 5 + i, i * 2, t * 3 + i);
          seat.scale.setScalar(sin(PI * min(1, c * 1.15)) + 0.05);
          seat.updateMatrix();
          notes.setMatrixAt(i, seat.matrix);
        }
        notes.instanceMatrix.needsUpdate = true;
      }
      // --- gizli alıcı
      const d = hypot(me.x - BUYER.x, me.z - BUYER.z),
        here = d < 70 && slot < 0 && buyerHere();
      if (here && !buyer && idle) fresh.push(makeBuyer());
      if (buyer) {
        buyer.g.visible = here;
        if (here) {
          const look = d < 7 ? atan2(me.x - BUYER.x, -(me.z - BUYER.z)) - BUYER.a : 0;
          buyer.turn = soft(buyer.turn || 0, max(-1.2, min(1.2, atan2(sin(look), cos(look)))), dt, 4);
          buyer.spot.rotation.y = -(BUYER.a + buyer.turn);
          const h = buyer.human.userData;
          h.walk(0, 0, 0, 1, t);
          h.act({ time: t, sneak: d > 7 ? { look: max(0, sin(t * 0.7)) ** 6 } : undefined });
          h.speak?.(d < 6 ? mouth() : 0);
          buyer.lamp.material.uniforms.power.value = 0.85 + 0.08 * sin(t * 11) + 0.06 * sin(t * 17);
        }
      }
      return fresh;
    },
  };
}
