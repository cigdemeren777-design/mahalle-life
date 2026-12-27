// Yarış: sokaklarda kapılardan geçerek süre tutma, madalya ve en iyi turun hayaleti.
// Kurallar üstte (testte grafiksiz çalışır), çizim makeRaceView'da.
import { SPRINT } from "./yeni.js";
import { ownable } from "./cast.js";
import { AdditiveBlending, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, CylinderGeometry } from "./three.module.min.js";

/** Köşe noktaları kavşaklardır; her iki kavşağın ortasında bir kapı durur. Süreler saniyenin yüzde biri: altın, gümüş, bronz. */
export const RACES = [
  {
    name: "Meydan Turu",
    laps: 2,
    nodes: [[0, 0], [0, -54], [-54, -54], [-54, 0], [-54, 54], [0, 54], [0, 0]],
    medals: [4200, 5300, 7500],
  },
  {
    name: "Zikzak",
    laps: 1,
    nodes: [[0, 0], [0, 54], [54, 54], [54, 0], [108, 0], [108, -54], [54, -54], [54, -108], [0, -108], [0, -54], [-54, -54], [-54, -108], [-108, -108], [-108, -54], [-108, 0], [-54, 0], [0, 0]],
    medals: [5600, 7000, 9500],
  },
  {
    name: "Dış Cadde",
    laps: 1,
    nodes: [[54, 108], [108, 108], [108, 54], [108, 0], [108, -54], [108, -108], [54, -108], [0, -108], [-54, -108], [-108, -108], [-108, -54], [-108, 0], [-108, 54], [-108, 108], [-54, 108], [0, 108], [54, 108]],
    medals: [4200, 4900, 6200],
  },
  {
    // Hikâyede Vites'le yarışılan parkur; onu geçince Telefon → Yarış'ta da açılır
    name: "Sanayi Turu",
    laps: 1,
    tale: true,
    nodes: [[54, 54], [108, 54], [108, 0], [108, -54], [54, -54], [54, -108], [0, -108], [0, -54], [0, 0], [0, 54], [0, 108], [54, 108], [54, 54]],
    medals: [4000, 5000, 7000],
  },
  {
    // 2,4 kilometre dümdüz gaz; altını yarış motoru ister
    name: "Otoban Sprinti",
    laps: 1,
    nodes: SPRINT,
    medals: [6000, 7800, 10500],
  },
];
export const PRIZES = [200, 100, 50];
export const MEDALS = ["", "Bronz", "Gümüş", "Altın"];
const COUNTDOWN = 210;

for (const r of RACES) {
  r.gates = [];
  for (let l = 0; l < r.laps; l++)
    for (let i = 1; i < r.nodes.length; i++) {
      const [ax, az] = r.nodes[i - 1],
        [bx, bz] = r.nodes[i],
        d = Math.hypot(bx - ax, bz - az),
        dx = (bx - ax) / d,
        dz = (bz - az) / d;
      r.gates.push({ x: (ax + bx) / 2, z: (az + bz) / 2, dx, dz });
    }
  const g = r.gates[0],
    [sx, sz] = r.nodes[0];
  // sağ şeritte, kavşağın hemen çıkışında
  r.start = { x: sx + g.dx * 12 - g.dz * 2, z: sz + g.dz * 12 + g.dx * 2, a: Math.atan2(g.dx, -g.dz) };
  r.metres = Math.round(r.gates.slice(1).reduce((m, q, i) => m + Math.abs(q.x - r.gates[i].x) + Math.abs(q.z - r.gates[i].z), 15) / 10) * 10;
}

export const newRace = (i) => ({ i, gate: 0, count: COUNTDOWN, t: 0, path: [], done: false });
export const gateOf = (r, k = 0) => RACES[r.i].gates[r.gate + k];
/** Geçen süre, saniyenin yüzde biri. */
export const raceTime = (r) => Math.round((r.t * 100) / 60);
export const clock = (cs) =>
  (cs >= 6000 ? Math.floor(cs / 6000) + ":" + String(Math.floor(cs / 100) % 60).padStart(2, "0") : Math.floor(cs / 100)) + "," + String(cs % 100).padStart(2, "0");
/** 3 altın, 2 gümüş, 1 bronz, 0 derece dışı */
export const medalFor = (i, cs) => 3 - RACES[i].medals.filter((m) => cs > m).length;

/** Bir tik: "go" başladı, "gate" kapıdan geçti, "done" bitti, sayı geri sayım, yoksa "". */
export function stepRace(r, n) {
  if (r.done) return "";
  if (r.count > 0) {
    r.count--;
    if (!r.count) return "go";
    return r.count % 60 === 0 && r.count <= 180 ? String(r.count / 60) : "";
  }
  r.t++;
  if (r.t % 6 === 0) r.path.push(Math.round(n.x * 100) / 100, Math.round(n.z * 100) / 100, Math.round(n.a * 100) / 100);
  const g = gateOf(r),
    x = n.x - g.x,
    z = n.z - g.z;
  if (Math.abs(x * g.dx + z * g.dz) > 2.2 || Math.abs(x * g.dz - z * g.dx) > 8.5) return "";
  if (++r.gate < RACES[r.i].gates.length) return "gate";
  r.done = true;
  return "done";
}

// --- Rakip: aynı kapılardan geçen, virajda yavaşlayan, trafiğin yanından dolanan bir sürücü ---
const tracks = [];
/** Parkurun yumuşatılmış çizgisi: her metrede [x, z, yön, en çok hız]. */
function trackOf(i) {
  if (tracks[i]) return tracks[i];
  const { nodes, gates } = RACES[i],
    CUT = 8, // köşe bu kadar metre önceden kesilir
    raw = [[nodes[0][0] + gates[0].dx * 12, nodes[0][1] + gates[0].dz * 12]];
  for (let k = 1; k < nodes.length; k++) {
    const g = gates[k - 1],
      h = gates[k],
      [x, z] = nodes[k];
    if (!h || (h.dx === g.dx && h.dz === g.dz)) {
      raw.push([x, z]);
      continue;
    }
    for (let t = 0; t <= 1.001; t += 0.125) {
      const u = 1 - t;
      raw.push([x - g.dx * CUT * u * u + h.dx * CUT * t * t, z - g.dz * CUT * u * u + h.dz * CUT * t * t]);
    }
  }
  const p = [];
  let [px, pz] = raw[0];
  for (let k = 1, left = 0; k < raw.length; k++) {
    const [x, z] = raw[k];
    let d = Math.hypot(x - px, z - pz);
    while (d > 1e-6) {
      const step = Math.min(d, 1 - left);
      px += ((x - px) / d) * step;
      pz += ((z - pz) / d) * step;
      d -= step;
      left += step;
      if (left > 1 - 1e-6) (p.push([px, pz, 0, 99]), (left = 0));
    }
  }
  const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  for (let k = 0; k < p.length; k++) {
    const a = p[Math.max(0, k - 1)],
      b = p[Math.min(p.length - 1, k + 1)];
    p[k][2] = Math.atan2(b[0] - a[0], a[1] - b[1]);
  }
  for (let k = 0; k < p.length; k++) {
    const bend = Math.abs(turn(p[Math.min(p.length - 1, k + 3)][2] - p[Math.max(0, k - 3)][2])) / 6;
    p[k][3] = Math.min(60, Math.sqrt(9.5 / Math.max(bend, 1e-4)));
  }
  for (let k = p.length - 2; k >= 0; k--) p[k][3] = Math.min(p[k][3], Math.sqrt(p[k + 1][3] ** 2 + 2 * 8)); // fren payı
  const last = gates.at(-1);
  tracks[i] = { p, end: p.findIndex((q, k) => k > p.length - 60 && Math.hypot(q[0] - last.x, q[1] - last.z) < 1) };
  return tracks[i];
}
/** (x,z) parkurun kaçıncı metresinde? from: son bilinen yer; geriye ve çok ileriye bakılmaz. */
export function metreOf(i, x, z, from = 0) {
  const { p } = trackOf(i);
  let best = from,
    d = 1e9;
  for (let k = Math.max(0, from - 12); k < Math.min(p.length, from + 45); k++) {
    const q = Math.hypot(p[k][0] - x, p[k][1] - z);
    if (q < d) ((d = q), (best = k));
  }
  return best;
}
/** look: ekranda nasıl göründüğü (araç, renk, ad). */
export function newRival(i, look) {
  const { p } = trackOf(i),
    [x, z, a] = p[0];
  return { ...look, i, m: 0, me: 0, v: 0, off: -1.9, x: x - 1.9 * Math.cos(a), z: z - 1.9 * Math.sin(a), a, lean: 0, turn: 0, ride: true, fleet: {}, foe: true };
}
/** Rakibi parkurun m. metresine koyar; off: yolun ortasından sağa kayma. */
export function putRival(f, m, off = f.off) {
  const [x, z, a] = trackOf(f.i).p[m];
  return Object.assign(f, { m, off, a, x: x + off * Math.cos(a), z: z + off * Math.sin(a) });
}
/** Bitiş çizgisi kaçıncı metrede? */
export const finishOf = (i) => trackOf(i).end;
/**
 * Rakibin bir adımı. Arayı açınca biraz gevşer, geride kalınca biraz asılır: yarış sonuna kadar çekişmeli geçer.
 * @param cars trafik: [x, z] listesi; pace 1 normal, düşükse kolay
 * @param goal verilirse gideceği hız (m/sn): hikâyede kaçan ve yanında süren bununla gider
 * @returns bitiş çizgisine vardıysa true
 */
export function stepRival(f, n, cars, pace = 1, goal) {
  const { p, end } = trackOf(f.i);
  f.me = metreOf(f.i, n.x, n.z, f.me);
  const k = Math.floor(f.m),
    [px, pz, a, cap] = p[Math.min(p.length - 1, k)],
    gap = f.m - f.me,
    mood = Math.max(0.42, Math.min(1.12, 1 - gap * 0.011)),
    rx = Math.cos(a),
    rz = Math.sin(a);
  // önündeki araçların ve oyuncunun yanından geçer
  let want = 1.2,
    room = 99;
  const clear = (o) => {
    let m = 99;
    for (const [x, z, r] of cars) {
      const dx = x - px,
        dz = z - pz,
        y = dx * Math.sin(a) - dz * Math.cos(a);
      if (y > -2 && y < 26 && Math.abs(dx * rx + dz * rz - o) < r) m = Math.min(m, y);
    }
    return m;
  };
  for (const o of [f.off, 1.2, -1.2, 0, 2.6, -2.6]) {
    const m = clear(o) - Math.abs(o - f.off) * 0.6 - Math.abs(o) * 0.3;
    if (o === f.off ? ((room = m), (want = o), false) : m > room + 3) ((room = m), (want = o));
  }
  f.off += Math.max(-0.05, Math.min(0.05, want - f.off)) * Math.min(1, f.v / 6);
  const ahead = clear(f.off),
    top = goal == null ? Math.min(cap, 19.5 * mood) * pace * (k > end ? 0.4 : 1) : Math.min(cap * 1.45, goal), // kovalamacada viraja daha sert girilir
    v = ahead < 9 ? Math.min(top, Math.max(1.5, (ahead - 3) * 2.2)) : top;
  f.v += Math.max(-10 / 60, Math.min((goal == null ? 6.2 : 8.6) / 60, v - f.v));
  f.m = Math.min(p.length - 2, f.m + f.v / 60);
  const j = Math.floor(f.m),
    t = f.m - j,
    [x0, z0] = p[j],
    [x1, z1] = p[j + 1],
    ox = f.x,
    oz = f.z;
  f.x = x0 + (x1 - x0) * t + rx * f.off;
  f.z = z0 + (z1 - z0) * t + rz * f.off;
  if (Math.hypot(f.x - ox, f.z - oz) > 0.02) {
    const d = Math.atan2(f.x - ox, oz - f.z) - f.a,
      q = Math.max(-0.07, Math.min(0.07, Math.atan2(Math.sin(d), Math.cos(d)) * 0.25));
    f.a += q;
    f.turn = Math.max(-1, Math.min(1, q * 14));
    f.lean += (Math.max(-0.55, Math.min(0.55, q * f.v * 1.1)) - f.lean) * 0.12;
  }
  return f.m >= end;
}

/** Cihazdaki hayalet kaydı bozuksa yok sayılır. */
export function cleanGhosts(o) {
  const out = {};
  for (let i = 0; i < RACES.length; i++) {
    const g = o?.[i];
    if (g && Number.isInteger(g.t) && g.t > 0 && Array.isArray(g.p) && g.p.length > 9 && g.p.length < 12000 && g.p.length % 3 === 0 && g.p.every(Number.isFinite))
      out[i] = { t: g.t, p: g.p, b: ownable(g.b) ? g.b : 1 };
  }
  return out;
}
export function ghostAt(g, t) {
  const k = t / 6 - 1,
    n = g.p.length / 3,
    i = Math.max(0, Math.min(n - 2, Math.floor(k))),
    f = Math.max(0, Math.min(1, k - i)),
    [x, z, a, x2, z2, a2] = g.p.slice(i * 3, i * 3 + 6);
  return { x: x + (x2 - x) * f, z: z + (z2 - z) * f, a: a + Math.atan2(Math.sin(a2 - a), Math.cos(a2 - a)) * f, v: Math.hypot(x2 - x, z2 - z) * 10, end: k > n };
}

export function makeRaceView(scene, { canvasTex, makeVehicle }) {
  const banner = (text, bg, fg) =>
    canvasTex(1024, 96, (x) => {
      x.fillStyle = bg;
      x.fillRect(0, 0, 1024, 96);
      for (let i = 0; i < 64; i++)
        for (const y of [0, 80]) {
          x.fillStyle = (i + y / 80) % 2 ? "#111" : "#fff";
          x.fillRect(i * 16, y, 16, 16);
        }
      x.fillStyle = fg;
      x.font = "italic 900 58px sans-serif";
      x.textAlign = "center";
      for (const u of text.length > 7 ? [512] : [200, 512, 824]) x.fillText(text, u, 69);
    });
  const arrows = canvasTex(64, 256, (x) => {
    x.strokeStyle = "#fff";
    x.lineWidth = 11;
    x.lineJoin = "round";
    for (let i = 0; i < 4; i++) {
      x.globalAlpha = 0.35 + i * 0.2;
      x.beginPath();
      x.moveTo(8, 254 - i * 64);
      x.lineTo(32, 226 - i * 64);
      x.lineTo(56, 254 - i * 64);
      x.stroke();
    }
  });
  const tex = { gate: banner("▲ ▲ ▲", "#d99a12", "#1b1408"), end: banner("BİTİŞ", "#c22a26", "#fff") };
  function arch(faint) {
    const g = new Group(),
      post = new MeshBasicMaterial({ color: faint ? 0x4b8fae : 0xffc02e, transparent: faint, opacity: faint ? 0.4 : 1 }),
      sign = new MeshBasicMaterial({ map: tex.gate, side: DoubleSide, transparent: faint, opacity: faint ? 0.45 : 1 });
    for (const k of [-1, 1]) g.add(new Mesh(new CylinderGeometry(0.13, 0.16, 5.3, 10).translate(k * 5.5, 2.65, 0), post));
    g.add(new Mesh(new PlaneGeometry(11, 1.03).translate(0, 4.75, 0), sign));
    const way = new Mesh(
      new PlaneGeometry(3.2, 11).rotateX(-Math.PI / 2).translate(0, 0.06, 7),
      new MeshBasicMaterial({ map: arrows, color: 0xffc02e, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: faint ? 0 : 0.8 }),
    );
    way.visible = !faint;
    g.add(way);
    g.visible = false;
    scene.add(g);
    return { g, sign, way };
  }
  const now = arch(false),
    next = arch(true);
  const place = (o, q, last) => {
    o.g.visible = !!q;
    if (!q) return;
    o.g.position.set(q.x, 0, q.z);
    o.g.rotation.y = Math.atan2(-q.dx, -q.dz);
    o.sign.map = last ? tex.end : tex.gate;
  };
  let spook = null,
    kind = -1;
  const veil = new MeshBasicMaterial({ color: 0x8fdcff, transparent: true, opacity: 0.26, depthWrite: false });
  return (race, ghost, time, dt) => {
    if (!race) {
      now.g.visible = next.g.visible = false;
      if (spook) spook.visible = false;
      return;
    }
    const all = RACES[race.i].gates;
    place(now, all[race.gate], race.gate === all.length - 1);
    place(next, all[race.gate + 1], race.gate + 1 === all.length - 1);
    now.way.material.opacity = 0.5 + 0.3 * Math.sin(time * 7);
    if (!ghost || race.count > 0) return void (spook && (spook.visible = false));
    if (kind !== ghost.b) {
      if (spook) scene.remove(spook);
      spook = makeVehicle(scene, (kind = ghost.b), "#ffffff");
      spook.traverse((m) => m.isMesh && ((m.material = veil), (m.castShadow = false), (m.renderOrder = 4)));
    }
    const p = ghostAt(ghost, race.t);
    spook.visible = !p.end;
    spook.position.set(p.x, 0.02, p.z);
    spook.rotation.y = -p.a;
    spook.userData.roll?.(p.v * dt, 0);
  };
}
