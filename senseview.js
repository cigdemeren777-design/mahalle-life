// Görüş konileri (Ayarlar → "Görüş konileri"): kimin nereye baktığı, bakışının duvarda nerede kesildiği, seslerin nereye
// kadar gittiği, seni nerede sandıkları ve hangi sipere koştukları yerde çizilir. Yalnızca gösterir; kurallara karışmaz.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, MeshBasicMaterial, RingGeometry } from "./three.module.min.js";
import { dist, fieldOf, reach, sees, soundsAfter } from "./senses.js";
import { minds } from "./tactics.js";
import { beat, people, rangeNow } from "./street.js";
import { elevation } from "./map.js";

const { sin, cos, PI, min, max, hypot } = Math;
const RAYS = 30, // bir konide ışın sayısı
  HEADS = 12, // aynı anda en çok bu kadar kişinin konisi çizilir
  LIFT = 0.19; // kaldırımın üstünde kalsın
const CALM = [0.72, 0.88, 1], // seni bilmiyor
  WARY = [1, 0.86, 0.25], // bir şey sezdi
  SEEK = [1, 0.55, 0.12], // seni arıyor
  SEES = [1, 0.2, 0.16]; // seni görüyor

export function makeSenseView(scene) {
  const flat = (color, opacity = 1) => new MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: 2 });
  const index = [];
  for (let i = 0; i < RAYS; i++) {
    const a = 1 + i,
      b = 2 + RAYS + i;
    index.push(0, a, a + 1, a, b, b + 1, a, b + 1, a + 1);
  }
  const cones = Array.from({ length: HEADS }, () => {
    const g = new BufferGeometry(),
      n = 3 + 2 * RAYS;
    for (const [name, size] of [["position", 3], ["color", 4]]) g.setAttribute(name, new BufferAttribute(new Float32Array(n * size), size).setUsage(DynamicDrawUsage));
    g.setIndex(index);
    const mat = flat(0xffffff);
    mat.vertexColors = true;
    const m = new Mesh(g, mat);
    ((m.frustumCulled = false), (m.visible = false), (m.renderOrder = 2));
    scene.add(m);
    return { m, tint: [...CALM], far: 0 };
  });
  const ringOf = (inner, color, count) =>
    Array.from({ length: count }, () => {
      const m = new Mesh(new RingGeometry(inner, 1, 48).rotateX(-PI / 2), flat(color, 0));
      ((m.visible = false), (m.renderOrder = 3));
      scene.add(m);
      return { m, t: 1, r: 1 };
    });
  const waves = ringOf(0.965, 0xfff2b8, 12), // ses halkaları
    guesses = ringOf(0.72, 0xff8a2b, 4), // seni sandıkları yer
    shelters = ringOf(0.62, 0x5dff9a, 8); // siper
  let heard = 0,
    waveAt = 0,
    shown = false;

  function cone(c, p, mind, dt) {
    const { half, far: full } = fieldOf(p, rangeNow(mind)),
      far = (c.far = c.who === p.k + p.i ? c.far + (full - c.far) * (1 - Math.exp(-dt * 5)) : full), // koşunca uzar, yürüyünce kısalır
      dir = p.a + (p.look || 0),
      pos = c.m.geometry.attributes.position,
      col = c.m.geometry.attributes.color,
      on = (p.st === "fight" || p.st === "cop") && !p.idle,
      goal = !mind ? CALM : sees(mind, beat) ? SEES : on ? SEEK : mind.heed > 0.25 ? WARY : CALM,
      e = 1 - Math.exp(-dt * 9),
      strong = goal === CALM ? 0.2 : 0.34;
    c.who = p.k + p.i;
    for (let i = 0; i < 3; i++) c.tint[i] += (goal[i] - c.tint[i]) * e;
    const put = (n, x, z, a) => (pos.setXYZ(n, x, LIFT + elevation(x, z), z), col.setXYZW(n, ...c.tint, a));
    put(0, p.x, p.z, strong);
    for (let i = 0; i <= RAYS; i++) {
      const q = dir - half + (2 * half * i) / RAYS,
        r = reach(p.x, p.z, p.low ? 1 : 1.5, q, far),
        fade = (v) => strong * (1 - v / far) ** 1.4 + (r < far ? 0.03 : 0),
        s = sin(q),
        k = -cos(q);
      put(1 + i, p.x + s * r * 0.5, p.z + k * r * 0.5, fade(r * 0.5));
      put(2 + RAYS + i, p.x + s * r, p.z + k * r, fade(r));
    }
    pos.needsUpdate = col.needsUpdate = true;
    c.m.visible = true;
  }
  const place = (q, x, z, r, opacity) => {
    ((q.m.visible = true), q.m.position.set(x, LIFT + 0.02 + elevation(x, z), z), q.m.scale.setScalar(r));
    q.m.material.opacity = opacity;
  };

  return {
    /** @param on ayar açık mı, eye kameranın yeri */
    update(me, clock, dt, eye, on) {
      if (!on) {
        if (shown) for (const q of [...cones, ...waves, ...guesses, ...shelters]) ((q.m.visible = false), (q.t = 1));
        shown = false;
        heard = soundsAfter(0).at(-1)?.id ?? heard;
        return;
      }
      shown = true;
      const list = people(me, clock, 34)
          .filter((p) => !p.down && p.st !== "leave" && p.st !== "actor")
          .map((p) => [dist(p, me) - (p.idle ? 0 : 12), p])
          .sort((a, b) => a[0] - b[0]);
      cones.forEach((c, i) => {
        const p = list[i]?.[1];
        p ? cone(c, p, p.mind || minds.get(p.k + p.i), dt) : (c.m.visible = false);
      });
      // sesler: çıktığı yerden yayıldığı uzaklığa kadar büyüyen halka
      for (const s of soundsAfter(heard)) {
        heard = s.id;
        if (hypot(s.x - eye.x, s.z - eye.z) > 50) continue;
        const w = waves[(waveAt = (waveAt + 1) % waves.length)];
        Object.assign(w, { t: 0, r: s.r, x: s.x, z: s.z, o: s.mine ? 0.75 : 0.35 });
        w.m.material.color.set(s.mine ? 0xfff2b8 : 0xc9d6de);
      }
      for (const w of waves) {
        if (w.t >= 1) {
          w.m.visible = false;
          continue;
        }
        w.t += dt / (0.3 + w.r * 0.018);
        place(w, w.x, w.z, max(0.05, w.r * min(1, w.t) ** 0.6), w.o * max(0, 1 - w.t));
      }
      // seni nerede sanıyorlar? Birbirine yakın sanılar tek halka olur.
      const spots = [];
      for (const a of me.mob || [])
        if ((a.st === "fight" || a.st === "cop") && !a.down && a.mind && !sees(a.mind, beat) && beat - a.mind.at < 2400 && !spots.some((s) => dist(s, a.mind) < 1.6)) spots.push(a.mind);
      guesses.forEach((g, i) => (spots[i] ? place(g, spots[i].x, spots[i].z, 0.55 + 0.1 * sin(beat / 9), 0.9) : (g.m.visible = false)));
      const taken = (me.mob || []).filter((a) => a.cover && !a.down);
      shelters.forEach((g, i) => (taken[i] ? place(g, taken[i].cover.x, taken[i].cover.z, 0.34, 0.85) : (g.m.visible = false)));
    },
  };
}
