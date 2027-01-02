// Sokağın demirbaşları: lamba direkleri, trafik ışıkları, park etmiş arabalar, karakol önü, varil ateşi.
// Hepsi az çizim çağrısıyla kurulur; yerleri game.js'teki kurallardan gelir.
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
} from "./three.module.min.js";
import { HAZE, LED } from "./look.js";
import { BRIDGE, MIDSEA, elevation } from "./map.js";

const { PI, atan2, hypot, abs, max, min } = Math;
const unindexed = (g) => (g.index ? g.toNonIndexed() : g);
export const tint = (g, hex) => {
  g = unindexed(g);
  const c = new Color(hex),
    n = g.attributes.position.count,
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new BufferAttribute(a, 3));
  g.deleteAttribute("uv");
  return g;
};
export const tube = (r, h, x, y, z, hex, seg = 6, top = r) => tint(new CylinderGeometry(top, r, h, seg, 1, true).translate(x, y, z), hex);
export const block = (w, h, d, x, y, z, hex) => tint(new BoxGeometry(w, h, d).translate(x, y, z), hex);

/** Hep kameraya bakan ışık haleleri; tek çizim, pusla birlikte söner. list: [x, y, z, boy]. led: rengi köprününki gibi değişir */
export function glows(scene, list, hex, { led = false } = {}) {
  const g = new InstancedBufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const spot = new Float32Array(list.length * 4),
    color = new Float32Array(list.length * 3),
    c = new Color(hex);
  list.forEach((p, i) => (spot.set(p, i * 4), color.set([c.r, c.g, c.b], i * 3)));
  g.setAttribute("spot", new InstancedBufferAttribute(spot, 4));
  g.setAttribute("tint", new InstancedBufferAttribute(color, 3));
  g.instanceCount = list.length;
  const m = new Mesh(
    g,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { power: { value: 1 }, clock: { value: 0 } },
      vertexShader: `attribute vec4 spot;attribute vec3 tint;uniform float clock;varying vec2 q;varying vec3 c;varying float f;${HAZE}${led ? LED : ""}
        void main(){q=position.xy;c=${led ? "ledColor(spot.z,clock)" : "tint"};vec4 v=viewMatrix*vec4(spot.xyz,1.);float d=-v.z;
          float h=hazeTo(spot.xyz);f=exp(-h*h);v.xy+=position.xy*spot.w*(1.+min(d,150.)*.012);v.z+=.35;gl_Position=projectionMatrix*v;}`,
      fragmentShader: `uniform float power;varying vec2 q;varying vec3 c;varying float f;
        void main(){float r=length(q);if(r>1.)discard;
          float a=.75*exp(-r*r*26.)+.3*exp(-r*r*5.)*(1.-r);gl_FragColor=vec4(c*a*power*f,1.);}`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 7;
  scene.add(m);
  return m;
}

/** Varildeki ateş: kameraya dönen tek levha, alev gölgelendiricide yanar. */
function flame(scene, x, y, z) {
  const m = new Mesh(
    new PlaneGeometry(1, 1).translate(0, 0.5, 0),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
      uniforms: { uTime: { value: 0 }, at: { value: [x, y, z] } },
      vertexShader: `uniform vec3 at;varying vec2 q;
        void main(){q=vec2(position.x*2.,position.y);vec3 d=cameraPosition-at;vec2 r=normalize(vec2(d.z,-d.x));
          vec3 p=at+vec3(r.x*position.x*1.05,position.y*1.45,r.y*position.x*1.05);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform float uTime;varying vec2 q;
        float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
        float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
        void main(){
          float t=uTime*1.9,y=q.y;
          float k=.6*n(vec2(q.x*2.6,y*3.2-t*1.7))+.3*n(vec2(q.x*5.5+9.,y*6.5-t*3.1))+.14*n(vec2(q.x*12.,y*13.-t*5.));
          float sway=(n(vec2(t*.7,3.))-.5)*.7*y;
          float w=.78*pow(max(0.,1.-y),.55)*smoothstep(-.02,.13,y);
          float body=1.-smoothstep(w*.28,w,abs(q.x-sway)+(k-.52)*.62*(.35+y));
          float a=body*smoothstep(1.,.42,y+k*.32);
          vec3 c=mix(vec3(1.,.16,.02),vec3(1.,.56,.12),smoothstep(.12,.55,a));
          c=mix(c,vec3(1.,.93,.6),smoothstep(.62,1.,a)*(1.-y));
          float spark=step(.985,h(floor(vec2(q.x*26.,y*34.-t*7.))))*smoothstep(.95,.3,y)*step(abs(q.x),.45);
          gl_FragColor=vec4(c*a*1.25+vec3(1.,.55,.16)*spark*.8,1.);
        }`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 5;
  scene.add(m);
  return m;
}

const shapes = new Map();
/** Duran araç: bütün parçaları tek geometride birleşir. rough: uzaktan görünen sade hali */
export function flatVehicle(makeVehicle, mergeGeometries, t, color, rough = false) {
  const key = t + String(color) + rough;
  if (!shapes.has(key)) {
    const v = makeVehicle(new Object3D(), t, color, false, false),
      list = [];
    v.userData.far(true, rough);
    v.updateMatrixWorld(true);
    v.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || !m.material.isMeshPhongMaterial || m.material.transparent || !m.visible || !m.parent.visible) return;
      const g = unindexed(m.geometry.clone()).applyMatrix4(m.matrixWorld);
      for (const n of Object.keys(g.attributes)) if (!["position", "normal", "color"].includes(n)) g.deleteAttribute(n);
      list.push(g);
    });
    shapes.set(key, mergeGeometries(list));
  }
  return shapes.get(key);
}

export function makeCity(scene, kit) {
  const { LAMPS, SIGNALS, PARKED, CREWS, makeVehicle, mergeGeometries, glossMat, canvasTex, lightAt } = kit;
  const mat = new MeshLambertMaterial({ vertexColors: true });
  const o = new Object3D();
  const IRON = 0x31353a;

  // --- sokak lambaları: binaların önünde cepheye asılı, yalnız binasız yerlerde direkli ---
  const lampHead = (x) => block(0.74, 0.1, 0.28, x, 6.02, 0, 0x3a3f45);
  const pole = mergeGeometries([
    tube(0.12, 0.5, -1, 0.36, 0, IRON, 6, 0.1),
    tube(0.075, 5.7, -1, 3.2, 0, IRON, 6, 0.055),
    tint(new CylinderGeometry(0.035, 0.045, 1.05, 5, 1, true).rotateZ(PI / 2 + 0.1).translate(-0.5, 6.04, 0), IRON),
    lampHead(0),
  ]);
  const bracket = mergeGeometries([
    block(0.07, 0.62, 0.2, -2.46, 6.2, 0, IRON),
    block(2.2, 0.05, 0.05, -1.4, 6.06, 0, IRON),
    tint(new CylinderGeometry(0.018, 0.018, 1.62, 5).rotateZ(PI / 2 - 0.26).translate(-1.66, 6.27, 0), IRON),
    lampHead(0),
  ]);
  const headMat = new MeshBasicMaterial({ color: 0xffffff }),
    headShape = new BoxGeometry(0.6, 0.03, 0.22);
  const put = (mesh, i, [x, z, dx, dz], y) => {
    o.position.set(x, y + elevation(x, z), z);
    o.rotation.y = atan2(-dz, dx);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  };
  // iki yaka ve köprü ayrı ayrı çizilir: uzaktakinin yükü binmez
  const shoreOf = (z) => (z > 3e3 ? 3 : z > BRIDGE.z1 ? 2 : z > BRIDGE.z0 ? 1 : 0);
  const rows = [0, 1, 2, 3].map((side) => {
    const all = LAMPS.filter((l) => shoreOf(l[1]) === side),
      posts = all.filter((l) => !l[4]),
      hung = all.filter((l) => l[4]),
      meshes = [];
    const add = (shape, m, list, y) => {
      if (!list.length) return null;
      const q = new InstancedMesh(shape, m, list.length);
      list.forEach((l, i) => put(q, i, l, y));
      scene.add(q);
      meshes.push(q);
      return q;
    };
    const poles = add(pole, mat, posts, 0);
    if (poles) poles.castShadow = true;
    add(bracket, mat, hung, 0);
    add(headShape, headMat, all, 5.96);
    return { meshes, halo: glows(scene, all.map(([x, z]) => [x, 5.89 + elevation(x, z), z, 1.5]), 0xffc06a) };
  });

  // --- trafik ışıkları: kavşağın ortasında tele asılı, dört yana bakan kutu ---
  const BOX = 5.05; // kutunun ortası yerden bu kadar yüksekte
  const box4 = mergeGeometries([
    block(0.36, 1, 0.36, 0, BOX, 0, 0x16191b),
    block(0.05, 0.5, 0.05, 0, BOX + 0.72, 0, 0x24282c),
    ...[0, 1, 2, 3].flatMap((s) =>
      [0, 1, 2].map((k) => tint(new CylinderGeometry(0.135, 0.135, 0.14, 10, 1, true, PI * 0.5, PI).rotateX(PI / 2).translate(0, BOX + 0.3 - k * 0.3, 0.24).rotateY((s * PI) / 2), 0x16191b)),
    ),
  ]);
  const boxMat = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }),
    lensShape = new CircleGeometry(0.112, 16),
    lensMat = new MeshBasicMaterial({ color: 0xffffff }),
    ON = [new Color(0xff2a1f), new Color(0xffb21a), new Color(0x2cff72)],
    OFF = [new Color(0x3a0c0a), new Color(0x3a2a08), new Color(0x0a3018)];
  const crossings = [false, true].map((far) => {
    const list = SIGNALS.filter((s) => s[1] > MIDSEA === far),
      boxes = new InstancedMesh(box4, boxMat, list.length),
      lens = new InstancedMesh(lensShape, lensMat, list.length * 12),
      spots = [],
      wires = [];
    list.forEach(([x, z, corners], i) => {
      o.position.set(x, 0, z);
      o.rotation.y = 0;
      o.updateMatrix();
      boxes.setMatrixAt(i, o.matrix);
      for (let s = 0; s < 4; s++) {
        // 0 güneye, 1 doğuya, 2 kuzeye, 3 batıya bakan yüz
        const sx = Math.sin((s * PI) / 2),
          sz = Math.cos((s * PI) / 2);
        o.rotation.y = (s * PI) / 2;
        for (let k = 0; k < 3; k++) {
          o.position.set(x + sx * 0.19, BOX + 0.3 - k * 0.3, z + sz * 0.19);
          o.updateMatrix();
          lens.setMatrixAt((i * 4 + s) * 3 + k, o.matrix);
        }
        spots.push([x + sx * 0.22, BOX, z + sz * 0.22, 0.66]);
      }
      // teller köşedeki binalara çıkar
      for (const [cx, cz] of corners) {
        const u = cx - x,
          w = cz - z,
          l = Math.hypot(u, w),
          rise = 0.5;
        wires.push(tint(new BoxGeometry(0.022, 0.022, Math.hypot(l, rise)).rotateX(-atan2(rise, l)).rotateY(atan2(u, w)).translate(x + u / 2, BOX + 0.95 + rise / 2, z + w / 2), 0x2a2c30));
      }
    });
    const meshes = [boxes, lens];
    if (wires.length) meshes.push(new Mesh(mergeGeometries(wires), mat));
    scene.add(...meshes);
    return { count: list.length, meshes, lens, glow: glows(scene, spots, 0xffffff), phase: "" };
  });
  o.rotation.y = 0;
  function signals(clock, c) {
    const l = lightAt(clock),
      key = l.z + "" + l.x;
    if (key === c.phase) return;
    c.phase = key;
    const at = c.glow.geometry.attributes;
    for (let i = 0; i < c.count * 4; i++) {
      const lit = 2 - l[i % 2 ? "x" : "z"]; // 0 kırmızı, 1 sarı, 2 yeşil mercek
      for (let k = 0; k < 3; k++) c.lens.setColorAt(i * 3 + k, k === lit ? ON[k] : OFF[k]);
      at.spot.array[i * 4 + 1] = BOX + 0.3 - lit * 0.3;
      at.tint.array.set([ON[lit].r, ON[lit].g, ON[lit].b], i * 3);
    }
    c.lens.instanceColor.needsUpdate = true;
    at.spot.needsUpdate = at.tint.needsUpdate = true;
  }

  // --- park etmiş arabalar: renge göre tek geometri; karşı yakadakiler yaklaşınca kurulur ---
  const smudge = new MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: canvasTex(64, 64, (x) => {
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "#120d18c8");
      g.addColorStop(0.6, "#120d1888");
      g.addColorStop(1, "#120d1800");
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
    }),
  });
  const flat = (color, rough) => flatVehicle(makeVehicle, mergeGeometries, 2, color, rough);
  function leave(c) {
    const { x, z, a, color } = c;
    const g =
      color === "polis" || color === "taksi" ? makeVehicle(scene, 2, color === "taksi" ? "#f5b81c" : "#f6f5f1", false, color) : color === "ambulans" ? makeVehicle(scene, "van", "#f7f7f4", false, "ambulans") : new Mesh(flat(color, false), glossMat);
    g.position.set(x, elevation(x, z), z);
    g.rotation.y = -a;
    g.traverse((m) => (m.castShadow = m.isMesh && !m.material.transparent));
    const s = new Mesh(new PlaneGeometry(3, 5.3), smudge);
    s.rotation.x = -PI / 2;
    s.position.y = 0.036;
    g.add(s);
    scene.add(g);
    c.g = g;
  }
  const cars = PARKED.map(([x, z, a, color]) => ({ x, z, a, color, g: null }));
  for (const c of cars) if (c.z < MIDSEA) leave(c);

  // --- karakol önü: mavi lamba, bayrak direği, korkuluk ---
  const [px, pz] = [61.6, -27];
  const post = new Mesh(
    mergeGeometries([
      tube(0.05, 0.42, px - 0.2, 3.62, pz - 2.2, 0x2a2e33),
      tube(0.05, 0.42, px - 0.2, 3.62, pz + 2.2, 0x2a2e33),
      tube(0.045, 5.4, 60.9, 2.8, pz + 5.2, 0xd9dcdf),
      tint(new CylinderGeometry(0.08, 0.08, 0.05, 10).translate(60.9, 5.52, pz + 5.2), 0xd8b24a),
      ...[-1, 1].flatMap((k) => [
        tube(0.035, 0.95, 60.4, 0.6, pz + k * 1.5, 0x1b3c8c),
        tube(0.035, 0.95, 60.4, 0.6, pz + k * 3.6, 0x1b3c8c),
        block(0.05, 0.05, 2.1, 60.4, 1.05, pz + k * 2.55, 0xf0f2f5),
        block(0.05, 0.05, 2.1, 60.4, 0.72, pz + k * 2.55, 0x1b3c8c),
      ]),
    ]),
    mat,
  );
  const flagTex = canvasTex(192, 128, (x) => {
    x.fillStyle = "#d3202a";
    x.fillRect(0, 0, 192, 128);
    x.fillStyle = "#fff";
    x.beginPath();
    x.arc(72, 64, 32, 0, 7);
    x.fill();
    x.fillStyle = "#d3202a";
    x.beginPath();
    x.arc(80, 64, 25.6, 0, 7);
    x.fill();
    x.fillStyle = "#fff";
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 6.1 : 16,
        a = PI + (i * PI) / 5;
      x.lineTo(117 + r * Math.cos(a), 64 + r * Math.sin(a));
    }
    x.fill();
  });
  kit.flag = () => new Mesh(new PlaneGeometry(1.5, 1).translate(0.75, 0, 0), new MeshLambertMaterial({ map: flagTex, side: DoubleSide }));
  const flag = new Mesh(new PlaneGeometry(1.35, 0.9, 10, 1).translate(0.675, 0, 0), new MeshLambertMaterial({ map: flagTex, side: DoubleSide }));
  flag.position.set(60.92, 5.0, pz + 5.2);
  flag.rotation.y = 0.5;
  const blue = new Mesh(
    mergeGeometries([-2.2, 2.2].map((k) => new BoxGeometry(0.3, 0.26, 0.3).translate(px - 0.2, 3.95, pz + k))),
    new MeshBasicMaterial({ color: 0x4b86ff }),
  );
  // caddeden görünen çıkma tabela
  const board = new Mesh(
    new BoxGeometry(1.5, 0.5, 0.1),
    [0, 1, 2, 3].map(() => new MeshBasicMaterial({ color: 0x1b3c8c })).concat(
      [0, 1].map(() => new MeshBasicMaterial({ map: canvasTex(384, 128, (x) => {
        x.fillStyle = "#1b3c8c";
        x.fillRect(0, 0, 384, 128);
        x.strokeStyle = "#dfe8ff";
        x.lineWidth = 6;
        x.strokeRect(8, 8, 368, 112);
        x.fillStyle = "#fff";
        x.textAlign = "center";
        x.font = "bold 78px sans-serif";
        x.fillText("POLİS", 192, 92);
      }) })),
    ),
  );
  board.position.set(60.75, 3.72, pz + 6.1);
  // Zemin kat cephesi: taş kaplama, jaluzili camlar, camlı kapı, ilan panosu.
  const face = (lights) => (x) => {
    const box = (c, a, b, w, h) => ((x.fillStyle = c), x.fillRect(a, b, w, h));
    if (lights) box("#000", 0, 0, 1024, 304);
    else {
      box("#cfcabd", 0, 0, 1024, 304);
      for (let i = 0; i < 1024; i += 64) for (let j = 0; j < 5; j++) box(`rgba(90,80,60,${0.05 + 0.07 * ((i * 7 + j * 13) % 5) / 5})`, i + (j % 2) * 32, j * 61, 62, 59);
      box("#1b3c8c", 0, 0, 1024, 26);
      box("#5d6064", 0, 284, 1024, 20);
    }
    for (const a of [44, 230, 662, 848]) {
      if (lights) {
        box("#ffe9bd", a + 8, 62, 134, 158);
        for (let k = 62; k < 170; k += 9) box("#6b5a38", a + 8, k, 134, 4);
      } else {
        box("#2b3440", a, 54, 150, 176);
        const g = x.createLinearGradient(a, 54, a + 150, 230);
        g.addColorStop(0, "#7f95a8");
        g.addColorStop(0.5, "#33424f");
        g.addColorStop(1, "#5e7488");
        x.fillStyle = g;
        x.fillRect(a + 8, 62, 134, 158);
        for (let k = 62; k < 170; k += 9) (box("#d9d6cc", a + 8, k, 134, 5), box("#8f8c83", a + 8, k + 5, 134, 1));
        box("#2b3440", a + 72, 54, 6, 176);
        box("#8c8778", a - 6, 230, 162, 10);
      }
    }
    if (lights) return void (box("#fff0cc", 446, 74, 60, 196), box("#fff0cc", 518, 74, 60, 196), box("#dfe9ff", 446, 40, 132, 22));
    box("#1d2733", 430, 30, 164, 256);
    box("#1b3c8c", 438, 36, 148, 28);
    x.fillStyle = "#fff";
    x.textAlign = "center";
    x.font = "bold 22px sans-serif";
    x.fillText("POLİS", 512, 58);
    for (const a of [444, 516]) {
      const g = x.createLinearGradient(a, 70, a + 64, 280);
      g.addColorStop(0, "#9fb4c2");
      g.addColorStop(0.45, "#4c5f6d");
      g.addColorStop(1, "#7d93a3");
      x.fillStyle = g;
      x.fillRect(a, 72, 64, 206);
      box("#1b3c8c", a, 164, 64, 16);
      box("#d9dde2", a === 444 ? a + 52 : a + 6, 186, 6, 44);
    }
    box("#7a5a38", 392, 96, 30, 0);
    box("#4a3826", 606, 92, 44, 84);
    box("#e9e2cf", 610, 96, 36, 76);
    for (const [a, b, w, h, c] of [[613, 100, 14, 18, "#fff"], [629, 100, 14, 24, "#f3d27a"], [613, 122, 14, 22, "#cfe0f5"], [629, 128, 14, 18, "#fff"], [614, 148, 28, 18, "#f4b8a8"]]) box(c, a, b, w, h);
  };
  const front = new Mesh(
    new PlaneGeometry(12.36, 3.66),
    new MeshLambertMaterial({ map: canvasTex(1024, 304, face(false)), emissiveMap: canvasTex(1024, 304, face(true)), emissive: 0xffffff, emissiveIntensity: 0 }),
  );
  front.position.set(61.93, 1.85, pz);
  front.rotation.y = -PI / 2;
  // paspas ve iki basamak
  const steps = new Mesh(mergeGeometries([block(0.75, 0.1, 2.3, 61.62, 0.17, pz, 0x9a968c), block(0.5, 0.012, 1.5, 61.05, 0.13, pz, 0x23314f)]), mat);
  steps.receiveShadow = front.receiveShadow = true;
  scene.add(post, flag, blue, board, front, steps);
  const blueGlow = glows(scene, [[px - 0.3, 3.95, pz - 2.2, 1.3], [px - 0.3, 3.95, pz + 2.2, 1.3]], 0x3f78ff);

  // --- varil ateşleri ---
  const fireTex = canvasTex(64, 64, (x) => {
    const r = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "#ff9a3cff");
    r.addColorStop(0.35, "#ff7a2a66");
    r.addColorStop(1, "#ff6a1a00");
    x.fillStyle = r;
    x.fillRect(0, 0, 64, 64);
  });
  const fires = CREWS.map((c) => {
    const up = c.alley == null ? 0 : 0.055;
    const f = flame(scene, c.x, 0.92 + up, c.z);
    const g = glows(scene, [[c.x, 1.25 + up, c.z, 2.3]], 0xff7a26);
    const pool = new Mesh(new PlaneGeometry(9, 9), new MeshBasicMaterial({ map: fireTex, transparent: true, depthWrite: false, blending: AdditiveBlending }));
    pool.rotation.x = -PI / 2;
    pool.position.set(c.x, c.alley == null ? 0.1 : 0.145, c.z);
    scene.add(pool);
    return { f, g, pool, c };
  });

  let wasNight = -1;
  return (clock, x, z, night, rain, inside) => {
    const time = performance.now() / 1e3;
    const lit = max(0, min(1, (night - 0.6) / 0.3));
    if (abs(lit - wasNight) > 0.004) {
      wasNight = lit;
      for (const r of rows) r.halo.material.uniforms.power.value = lit * 1.05;
      headMat.color.setRGB(0.32 + 1.6 * lit, 0.33 + 1.15 * lit, 0.34 + 0.6 * lit);
      for (const c of crossings) c.glow.material.uniforms.power.value = 0.35 + 0.75 * lit;
      blueGlow.material.uniforms.power.value = 0.12 + 0.9 * lit;
      front.material.emissiveIntensity = 0.9 * lit;
    }
    rows.forEach((r, side) => {
      const gap = side === 0 ? z - BRIDGE.z0 : side === 3 ? 4040 - z : side === 2 ? max(BRIDGE.z1 - z, z - 1100) : max(BRIDGE.z0 - z, z - BRIDGE.z1), // o yakaya uzaklık
        on = !inside && gap < 240;
      for (const m of r.meshes) m.visible = on;
      r.halo.visible = !inside && lit > 0.01 && gap < 620;
    });
    crossings.forEach((c, far) => {
      const gap = far ? max(BRIDGE.z1 - z, z - 1100) : z - BRIDGE.z0,
        on = !inside && gap < 150;
      for (const m of c.meshes) m.visible = on;
      c.glow.visible = !inside && gap < 420;
      if (c.glow.visible) signals(clock, c);
    });
    let slot = !inside;
    for (const c of cars) {
      const d = hypot(c.x - x, c.z - z);
      if (!c.g) {
        if (!slot || d > 150) continue;
        leave(c);
        slot = false;
      }
      if (!(c.g.visible = !inside && d < 78)) continue;
      // uzaktaki sade çizilir
      const rough = d > (c.rough ? 24 : 27);
      if (c.rough !== rough) ((c.rough = rough), c.g.userData.far ? c.g.userData.far(rough) : (c.g.geometry = flat(c.color, rough)));
    }
    const near = !inside && hypot(px - x, pz - z) < 75;
    post.visible = flag.visible = blue.visible = blueGlow.visible = board.visible = front.visible = steps.visible = near;
    if (near) {
      const p = flag.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, 0.09 * p.getX(i) * Math.sin(time * 5 - p.getX(i) * 4.4));
      p.needsUpdate = true;
    }
    for (const { f, g, pool, c } of fires) {
      const on = !inside && hypot(c.x - x, c.z - z) < 60;
      f.visible = g.visible = pool.visible = on;
      if (!on) continue;
      const flick = 0.8 + 0.12 * Math.sin(time * 13 + c.x) + 0.1 * Math.sin(time * 23.7);
      f.material.uniforms.uTime.value = time % 600;
      g.material.uniforms.power.value = flick * (0.18 + 0.5 * night) * (1 - 0.4 * rain);
      pool.material.opacity = flick * (0.05 + 0.42 * night);
    }
  };
}
