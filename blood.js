// Kan: vuruşta sıçrayan damlalar, yere düşünce kalan lekeler, yaralının ardında bıraktığı damla izi ve yattığı yerdeki birikinti.
// Yalnızca görüntüdür, kuralları değiştirmez; Ayarlar → Kan ile kapanır. Kübra'da ve hiçbir hikâye sahnesinde kan olmaz.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Mesh, MeshStandardMaterial } from "./three.module.min.js";

const { sin, cos, min, max, PI, hypot, random } = Math;
const COUNT = 72, // aynı anda yerde kalan leke
  STAY = 42, // saniye
  FADE = 7;

/** @param kit { canvasTex, groundY, night(), spawn(map, x, y, z, o) } */
export function makeBlood(scene, { canvasTex, groundY, night, spawn }) {
  // dört ayrı leke biçimi tek resimde: iri sıçrama, uzun sıçrama, damlalar, birikinti
  const rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const atlas = canvasTex(256, 256, (c) => {
    const drop = (x, y, r, sx = 1, turn = 0) => {
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      c.scale(sx, 1);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.78, "#fffffff0");
      g.addColorStop(1, "#fff0");
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, r, 0, 7);
      c.fill();
      c.restore();
    };
    c.clearRect(0, 0, 256, 256);
    // iri sıçrama
    for (let i = 0; i < 7; i++) drop(64 + 13 * cos(i * 0.9), 64 + 13 * sin(i * 0.9), 13 + 9 * rnd());
    for (let i = 0; i < 17; i++) {
      const a = rnd() * 6.283,
        r = 30 + 25 * rnd();
      drop(64 + r * cos(a), 64 + r * sin(a), 2 + 4.5 * rnd() * (1 - (r - 30) / 34), 1.7, a);
    }
    // uzun sıçrama: yukarı doğru incelen damlalar
    for (let i = 0; i < 22; i++) {
      const t = i / 21;
      drop(192 + (rnd() - 0.5) * (13 + 40 * t), 112 - 96 * t, (10 - 7.5 * t) * (0.55 + 0.6 * rnd()), 1.8, PI / 2);
    }
    // damlalar
    for (const [x, y, r] of [[64, 194, 19], [94, 176, 7], [40, 222, 9], [84, 220, 5], [36, 176, 5], [104, 206, 4]]) drop(x, y, r);
    // birikinti
    for (let i = 0; i < 11; i++) drop(192 + 21 * cos(i * 0.571), 192 + 19 * sin(i * 0.571), 21 + 8 * rnd());
    drop(192, 192, 34);
  });
  const mist = canvasTex(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 31);
    g.addColorStop(0, "#ffffffb0");
    g.addColorStop(0.5, "#ffffff48");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
  const bead = canvasTex(32, 32, (c) => {
    const g = c.createRadialGradient(13, 12, 0, 16, 16, 14);
    g.addColorStop(0, "#ffd9d0");
    g.addColorStop(0.28, "#fff");
    g.addColorStop(0.85, "#ffffffea");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
  });

  // yerdeki lekelerin hepsi tek ağdır: bir çizim
  const geo = new BufferGeometry(),
    attr = (n, size, usage) => {
      const a = new BufferAttribute(new Float32Array(COUNT * 4 * size), size);
      usage && a.setUsage(usage);
      geo.setAttribute(n, a);
      return a;
    },
    pos = attr("position", 3, DynamicDrawUsage),
    col = attr("color", 4, DynamicDrawUsage),
    uv = attr("uv", 2),
    nor = attr("normal", 3),
    idx = [];
  for (let i = 0; i < COUNT; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
  for (let i = 0; i < COUNT * 4; i++) nor.setXYZ(i, 0, 1, 0);
  geo.setIndex(idx);
  const ground = new Mesh(geo, new MeshStandardMaterial({ map: atlas, vertexColors: true, transparent: true, depthWrite: false, roughness: 0.34, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  ground.frustumCulled = false;
  ground.renderOrder = 1;
  ground.visible = false;
  scene.add(ground);
  const marks = Array.from({ length: COUNT }, () => ({ t: 1e9, life: 0 }));
  let at = 0,
    on = true;

  /** Yere leke bırakır. o: { r yarıçap, kind biçim, turn yön, wait düşene kadar, grow yayılma süresi } */
  function stain(x, z, o) {
    const i = (at = (at + 1) % COUNT),
      kind = o.kind ?? (random() < 0.5 ? 0 : 2),
      m = Object.assign(marks[i], { x, z, r: 0.2, turn: random() * 6.283, grow: 0.09, dark: 0.85 + random() * 0.3, still: false }, o);
    m.t = -(o.wait || 0);
    m.life = STAY + random() * 8;
    const u = kind % 2 ? 0.5 : 0,
      v = kind < 2 ? 0.5 : 0;
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b], k) => uv.setXY(i * 4 + k, u + a * 0.5, v + b * 0.5));
    uv.needsUpdate = true;
    return m;
  }
  function step(dt) {
    let live = false,
      moved = false;
    marks.forEach((m, i) => {
      if (m.t >= m.life) {
        if (!m.gone) {
          m.gone = moved = true;
          for (let k = 0; k < 4; k++) pos.setXYZ(i * 4 + k, 0, -9, 0);
        }
        return;
      }
      live = true;
      m.gone = false;
      m.t += dt;
      const g = min(1, max(0, m.t / m.grow)),
        a = m.t < 0 ? 0 : min(1, (m.life - m.t) / FADE) * 0.94;
      // yayılması bitmiş, solmaya başlamamış leke her karede yeniden yazılmaz
      if (m.still && a > 0.93) return;
      m.still = g >= 1;
      moved = true;
      const r = m.r * (0.25 + 0.75 * (1 - (1 - g) ** 2)),
        c = cos(m.turn) * r,
        s = sin(m.turn) * r,
        dry = m.dark * (1 - 0.38 * min(1, m.t / 30));
      [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([p, q], k) => {
        const x = m.x + p * c - q * s,
          z = m.z + p * s + q * c;
        pos.setXYZ(i * 4 + k, x, a > 0 ? groundY(x, z) + 0.026 : -9, z);
        col.setXYZW(i * 4 + k, 0.36 * dry, 0.012 * dry, 0.012 * dry, a);
      });
    });
    ground.visible = on && live;
    if (moved) pos.needsUpdate = col.needsUpdate = true;
  }

  const shade = () => 1 - 0.55 * night();
  const red = (k) => {
    const v = Math.round(255 * min(1, k * shade()));
    return (Math.round(v * 0.62) << 16) | (Math.round(v * 0.045) << 8) | Math.round(v * 0.045);
  };
  /**
   * Bir vuruşun kanı. e: { x, y (yerden), z, dir, p }, y0: yerin yüksekliği
   * kind: "mermi", "bıçak", "araba"; yumrukta boş
   */
  function splash(e, y0, kind) {
    if (!on) return;
    const p = min(1.4, e.p || 0.5),
      hard = kind === "mermi" || kind === "bıçak";
    if (!kind && p < 0.42) return;
    const dx = sin(e.dir || 0),
      dz = -cos(e.dir || 0),
      // mermide kan arkadan çıkar, bıçakta ve yumrukta öne sıçrar
      way = kind === "mermi" || kind === "araba" ? 1 : -0.35,
      x = e.x + dx * 0.12 * way,
      y = y0 + (e.y || 1.4),
      z = e.z + dz * 0.12 * way,
      n = kind === "mermi" ? 11 : hard ? 10 : kind ? 8 : 2 + Math.round(3 * p);
    for (let i = 0; i < n; i++) {
      const f = 0.5 + random() * (hard ? 1.7 : 1.1);
      spawn(bead, x, y - random() * 0.08, z, {
        life: 0.5 + random() * 0.16,
        vx: dx * f * way * 1.3 + (random() - 0.5) * (hard ? 1.9 : 1.5),
        vy: 0.5 + random() * (hard ? 1.9 : 1.5),
        vz: dz * f * way * 1.3 + (random() - 0.5) * (hard ? 1.9 : 1.5),
        g: 9.4,
        s0: (hard ? 0.05 : 0.036) + random() * 0.03,
        s1: 0.022,
        o0: 1,
        color: red(0.85 + random() * 0.3),
      });
    }
    if (hard) for (let i = 0; i < 2; i++) spawn(mist, x, y, z, { life: 0.3, vx: dx * way * (0.8 + i), vy: 0.15, vz: dz * way * (0.8 + i), s0: 0.1, s1: 0.4 + 0.12 * i, o0: 0.75, color: red(0.8) });
    // damlalar yere değince lekeleri kalır
    const drops = kind === "mermi" ? 4 : hard ? 3 : kind ? 3 : random() < 0.5 ? 1 : 0;
    for (let i = 0; i < drops; i++) {
      const d = kind ? 0.3 + i * 0.36 + random() * 0.25 : 0.2 + random() * 0.4,
        off = (random() - 0.5) * 0.7,
        long = i > 0 && kind && random() < 0.6;
      stain(e.x + dx * d * way + dz * off, e.z + dz * d * way - dx * off, {
        r: kind ? 0.12 + random() * 0.15 + (i ? 0 : 0.06) : 0.055 + random() * 0.05,
        kind: kind ? (long ? 1 : i % 2 ? 2 : 0) : 2,
        turn: long ? (e.dir || 0) + (way < 0 ? PI : 0) + (random() - 0.5) * 0.5 : random() * 6.283,
        wait: 0.36 + 0.08 * i,
      });
    }
  }
  /** Yaralı biri: yürürken damlatır, yere serilince altında birikir. b: gövdenin defteri, down: 0 ayakta, 1 savruluyor, 2 yatıyor, head: başının dünyadaki yeri */
  function wounded(b, x, z, down, head, dt) {
    if (!(b.wound > 0)) return;
    b.wound -= dt;
    if (!on) return;
    if (down > 1) {
      if (!b.pool) {
        b.pool = true;
        const h = head();
        stain(x + (h.x - x) * 0.4, z + (h.z - z) * 0.4, { kind: 3, r: 0.4 + random() * 0.16, grow: 5.5 });
      }
      return;
    }
    if (!down) b.pool = false;
    const d = b.drip ? hypot(x - b.drip[0], z - b.drip[1]) : 9;
    if (d < (b.step || 0.9)) return;
    b.drip = [x, z];
    b.step = 0.7 + random() * 0.9;
    stain(x + (random() - 0.5) * 0.24, z + (random() - 0.5) * 0.24, { kind: 2, r: 0.045 + random() * 0.055 });
  }
  return {
    splash,
    wounded,
    stain: (x, z, o) => on && stain(x, z, o),
    step,
    mesh: ground,
    marks,
    /** Açar ya da kapatır; kapanınca yerdekiler de silinir. */
    set on(v) {
      if (v === on) return;
      on = v;
      if (!on) for (const m of marks) m.t = 1e9;
    },
    get on() {
      return on;
    },
  };
}
