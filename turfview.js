// Sokaktaki işaretler: tayfa köşelerinin sprey boyalı halkası ve satılık evlerin önündeki tabela.
// Kuralları turf.js'te ve home.js'tedir.
import { BoxGeometry, BufferAttribute, Color, Group, Mesh, MeshLambertMaterial, PlaneGeometry } from "./three.module.min.js";
import { HALLS, homeAt, planOf } from "./halls.js";
import { HOMES, hasHome } from "./home.js";
import { SIDES, holder } from "./turf.js";

const { PI, sin, cos, hypot } = Math;
const SIZE = 7.4;

/** kit: { canvasTex, mergeGeometries, CREWS, high(x, z) } */
export function makeTurfView(scene, { canvasTex, mergeGeometries, CREWS, high }) {
  /** Sprey halkası: kenarı tozlu, üstünde tarafın adı */
  const paint = (side) =>
    canvasTex(512, 512, (c) => {
      const R = 212;
      c.translate(256, 256);
      c.strokeStyle = c.fillStyle = side.hue;
      c.lineCap = "round";
      for (const [w, a] of [[46, 0.13], [34, 0.22], [24, 0.5]]) {
        c.globalAlpha = a;
        c.lineWidth = w;
        (c.beginPath(), c.arc(0, 0, R, 0, 7), c.stroke());
      }
      // boyanın tutmadığı yerler ve çevreye sıçrayan noktalar
      c.globalCompositeOperation = "destination-out";
      for (let k = 0; k < 420; k++) {
        const a = k * 2.399,
          r = R + ((k * 37) % 41) - 20;
        c.globalAlpha = 0.25 + ((k * 13) % 7) / 12;
        (c.beginPath(), c.arc(r * sin(a), r * cos(a), 1 + ((k * 7) % 5) * 0.5, 0, 7), c.fill());
      }
      c.globalCompositeOperation = "source-over";
      for (let k = 0; k < 130; k++) {
        const a = k * 1.7,
          r = R + 18 + ((k * 29) % 24);
        c.globalAlpha = 0.35;
        (c.beginPath(), c.arc(r * sin(a), r * cos(a), 0.8 + ((k * 11) % 4) * 0.6, 0, 7), c.fill());
      }
      // halkanın içinde iki kez ad
      c.globalAlpha = 0.86;
      c.font = "italic 800 52px sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      const word = side.name.toLocaleUpperCase("tr");
      for (const half of [0, PI])
        [...word].forEach((q, i) => {
          c.save();
          c.rotate(half + (i - (word.length - 1) / 2) * 0.235);
          c.fillText(q, 0, -160);
          c.restore();
        });
    });
  const mats = [null, null],
    shape = new PlaneGeometry(SIZE, SIZE).rotateX(-PI / 2),
    g = new Group(),
    marks = CREWS.map((e, i) => {
      const m = new Mesh(shape);
      m.position.set(e.x, (e.alley == null ? 0.07 : 0.125) + 0.012, e.z);
      m.rotation.y = i * 0.9;
      m.visible = false;
      g.add(m);
      return m;
    });
  scene.add(g);

  // --- satılık tabelası: iki ayaklı pano, ev alınınca kalkar ---
  const y1 = planOf(HALLS[HOMES[1].hall]),
    PLACES = [[60.95, 23.4, -PI / 2], [...homeAt(y1, -1.1, 7.4), y1.s > 0 ? PI / 2 : -PI / 2]]; // x, z, okunduğu yön
  const boards = PLACES.map(() => null);
  function board(i) {
    const h = HOMES[i],
      face = canvasTex(256, 352, (c) => {
        c.fillStyle = "#f7f3e6";
        c.fillRect(0, 0, 256, 352);
        c.fillStyle = "#c4232b";
        c.fillRect(0, 0, 256, 104);
        c.textAlign = "center";
        const text = (s, y, size, hex) => ((c.fillStyle = hex), (c.font = "800 " + size + "px sans-serif"), c.fillText(s, 128, y, 236));
        text("SATILIK", 72, 56, "#ffffff");
        text(h.kind.toLocaleUpperCase("tr"), 166, 58, "#1d2a30");
        text(h.price.toLocaleString("tr") + " ₺", 232, 52, "#c4232b");
        text("Emlakçı Ali", 288, 30, "#1d2a30");
        text("Taş Ev, park yolu", 324, 25, "#4a5a62");
      }),
      part = (w, hh, d, x, y, z, lean) => new BoxGeometry(w, hh, d).rotateX(lean).translate(x, y, z).toNonIndexed(),
      wood = mergeGeometries([part(0.98, 1.34, 0.03, 0, 0.8, 0.02, -0.16), part(0.05, 1.5, 0.05, -0.47, 0.74, 0.03, -0.16), part(0.05, 1.5, 0.05, 0.47, 0.74, 0.03, -0.16), part(0.05, 1.46, 0.05, -0.42, 0.72, 0.3, 0.2), part(0.05, 1.46, 0.05, 0.42, 0.72, 0.3, 0.2)]),
      hue = new Color(0x5a3b22),
      n = wood.attributes.position.count;
    wood.setAttribute("color", new BufferAttribute(new Float32Array(n * 3).map((_, k) => [hue.r, hue.g, hue.b][k % 3]), 3));
    const o = new Group(),
      front = new Mesh(new PlaneGeometry(0.88, 1.22).rotateY(PI).rotateX(-0.16).translate(0, 0.8, 0), new MeshLambertMaterial({ map: face })),
      [x, z, a] = PLACES[i];
    o.add(new Mesh(wood, new MeshLambertMaterial({ vertexColors: true })), front);
    o.children[0].castShadow = true;
    o.position.set(x, high(x, z), z);
    o.rotation.y = -a;
    scene.add(o);
    return o;
  }

  /** n: oyuncu. Yeni kurulan parçayı verir. */
  return (n, indoor) => {
    let fresh = null;
    CREWS.forEach((e, i) => {
      const m = marks[i];
      m.visible = !indoor && hypot(n.x - e.x, n.z - e.z) < 62;
      if (!m.visible) return;
      const side = holder(n, i) - 1;
      if (!mats[side]) {
        mats[side] = new MeshLambertMaterial({ map: paint(SIDES[side + 1]), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
        fresh = g;
      }
      m.material = mats[side];
    });
    PLACES.forEach(([x, z], i) => {
      const on = !indoor && !hasHome(n, i) && hypot(n.x - x, n.z - z) < 70;
      if (on && !boards[i]) fresh = boards[i] = board(i);
      if (boards[i]) boards[i].visible = on;
    });
    return fresh;
  };
}
