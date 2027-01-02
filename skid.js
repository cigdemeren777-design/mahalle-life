// Lastik izi, lastik dumanı ve yol dışında kalkan toz. Yalnızca çizer: izler tek parça, duman tek parçadır.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, MeshBasicMaterial, Points, ShaderMaterial } from "./three.module.min.js";

const { abs, cos, hypot, max, min, random, sin } = Math;
const PIECES = 460, // yerde aynı anda duran iz parçası; dolunca en eskisinin yerine yazılır
  PUFFS = 60,
  STEP = 0.34; // bir iz parçasının boyu (m)

/** groundY(x,z) zemin yüksekliği · roughAt(x,z) gevşek zemin 0…1 · view çizilen tuval */
export function makeSkids(scene, { groundY, roughAt, view }) {
  const at = new Float32Array(PIECES * 12),
    tone = new Float32Array(PIECES * 16),
    faces = new Uint16Array(PIECES * 6);
  for (let i = 0; i < PIECES; i++) faces.set([0, 1, 2, 2, 1, 3].map((q) => q + i * 4), i * 6);
  const marks = new BufferGeometry(),
    where = new BufferAttribute(at, 3).setUsage(DynamicDrawUsage),
    shade = new BufferAttribute(tone, 4).setUsage(DynamicDrawUsage);
  marks.setAttribute("position", where);
  marks.setAttribute("color", shade);
  marks.setIndex(new BufferAttribute(faces, 1));
  const road = new Mesh(marks, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  road.frustumCulled = road.visible = false;
  scene.add(road);

  const spot = new Float32Array(PUFFS * 3),
    look = new Float32Array(PUFFS * 4),
    cloud = new BufferGeometry(),
    spots = new BufferAttribute(spot, 3).setUsage(DynamicDrawUsage),
    looks = new BufferAttribute(look, 4).setUsage(DynamicDrawUsage),
    high = { value: 400 },
    light = { value: 1 };
  cloud.setAttribute("position", spots);
  cloud.setAttribute("look", looks); // boy (m), saydamlık, toz rengi 0…1, biçim
  const smoke = new Points(
    cloud,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { high, light },
      vertexShader: `attribute vec4 look;uniform float high;varying vec3 v;
        void main(){v=look.yzw;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(480.,look.x*high*projectionMatrix[1][1]/max(.3,-p.z));gl_Position=projectionMatrix*p;}`,
      fragmentShader: `uniform float light;varying vec3 v;
        void main(){vec2 p=gl_PointCoord-.5;float t=atan(p.y,p.x)+v.z;float d=length(p)*2.*(1.+.1*sin(t*3.)+.06*sin(t*7.+v.z));
          float a=v.x*smoothstep(1.,.1,d);if(a<.008)discard;gl_FragColor=vec4(mix(vec3(.84,.84,.87),vec3(.72,.6,.43),v.y)*light,a);}`,
    }),
  );
  smoke.frustumCulled = smoke.visible = false;
  smoke.renderOrder = 4;
  scene.add(smoke);
  const puffs = Array.from({ length: PUFFS }, () => ({ t: 1 }));
  let next = 0,
    piece = 0;

  function puff(x, z, D, power, dusty) {
    const q = puffs[(next = (next + 1) % PUFFS)],
      way = D.a - (D.slip || 0),
      v = (D.v || 0) * 0.16;
    Object.assign(q, { t: 0, life: 0.55 + 0.5 * random() * power, x, y: groundY(x, z) + 0.12, z, vx: sin(way) * v + (random() - 0.5) * 1.1, vz: -cos(way) * v + (random() - 0.5) * 1.1, vy: 0.35 + 0.5 * random(), from: 0.35, to: 1.1 + 1.5 * power, o: (dusty ? 0.34 : 0.5) * (0.4 + 0.6 * power), dusty, turn: random() * 6.3 });
  }
  function lay(a, b, wide, from, to) {
    const i = piece;
    piece = (piece + 1) % PIECES;
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = hypot(dx, dz) || 1,
      nx = ((-dz / l) * wide) / 2,
      nz = ((dx / l) * wide) / 2;
    [a, a, b, b].forEach(([x, z], k) => {
      const s = k % 2 ? 1 : -1;
      at.set([x + s * nx, groundY(x + s * nx, z + s * nz) + 0.016, z + s * nz], (i * 4 + k) * 3);
      tone.set([0.035, 0.032, 0.04, k < 2 ? from : to], (i * 4 + k) * 4);
    });
    where.addUpdateRange(i * 12, 12);
    shade.addUpdateRange(i * 16, 16);
    where.needsUpdate = shade.needsUpdate = road.visible = true;
  }
  return {
    /** Bir aracın lastikleri. F.skid araca aittir; g aracın durduğu yer; wheels iz bırakan tekerler [[x, z]…], wide izin eni (m) */
    track(F, D, g, wheels, wide, dt) {
      const s = (F.skid ||= { at: [], o: 0, wait: 0 }),
        { x: X, z: Z } = g.position,
        c = cos(g.rotation.y),
        n = -sin(g.rotation.y),
        v = abs(D.v || 0),
        burn = D.smoke || 0,
        loose = v > 4 || burn > 0.2 ? roughAt(X, Z) : 0,
        o = loose > 0.4 ? 0 : max(burn > 0.15 ? 0.3 + 0.4 * burn : 0, D.braking && v > 9 ? min(0.42, (v - 9) * 0.03) : 0);
      wheels.forEach(([x, z], i) => {
        const p = [X + x * c - z * n, Z + x * n + z * c],
          old = s.at[i];
        if (!o || !old) return void (s.at[i] = o ? p : null);
        const far = hypot(p[0] - old[0], p[1] - old[1]);
        if (far < STEP) return;
        if (far < 4) lay(old, p, wide, s.o, o);
        s.at[i] = p;
        if (i === wheels.length - 1) s.o = o;
      });
      if (!o) s.o = 0;
      // duman ve toz: saniyede en çok 24 tane
      const dust = loose > 0.4 && v > 5 ? min(1, v / 22) * loose : 0,
        power = max(dust, burn);
      if (power < 0.16 || (s.wait -= dt) > 0) return;
      s.wait = 0.042 + 0.07 * (1 - power);
      const [x, z] = wheels[(s.turn = ((s.turn || 0) + 1) % wheels.length)];
      puff(X + x * c - z * n, Z + x * n + z * c, D, power, dust > burn * loose ? 1 : 0);
    },
    /** Her karede bir kez; day 0 gece … 1 gündüz */
    step(dt, day) {
      let any = false;
      puffs.forEach((q, i) => {
        if (q.t >= 1) return void (look[i * 4 + 1] = 0);
        any = true;
        q.t += dt / q.life;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.z += q.vz * dt;
        spot.set([q.x, q.y + q.to * 0.16 * q.t, q.z], i * 3);
        look.set([q.from + (q.to - q.from) * min(1, q.t) ** 0.6, q.o * min(1, q.t * 9) * max(0, 1 - q.t), q.dusty, q.turn], i * 4);
      });
      if (any || smoke.visible) spots.needsUpdate = looks.needsUpdate = true;
      smoke.visible = any;
      high.value = view.height / 2;
      light.value = 0.28 + 0.72 * day;
    },
  };
}
