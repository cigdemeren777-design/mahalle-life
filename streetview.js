// Sokaktakilerin görüntüsü: yayalar, tayfalar, polis, araçlar, vuruş ve düşme efektleri,
// başların üstündeki sözler ve can çubukları. Kurallar street.js'tedir; burası yalnızca çizer.
import { makeTanker } from "./tanker.js";
import {
  AdditiveBlending,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Sprite,
  SpriteMaterial,
  Vector3,
} from "./three.module.min.js";
import { lineText, lineTone, ownVoice } from "./talk.js";
import { busy, crewBusy, chat, MOVES } from "./street.js";
import { marks, TORCH } from "./tactics.js";
import { reach } from "./senses.js";
import { BRIDGE, elevation, slopeAt } from "./map.js";
import { crewOf } from "./folk.js";
import { makeBlood } from "./blood.js";
import { falling } from "./ragdoll.js";
import { LADY_WALKERS, walkerStyle, walkerTop, crewStyle, voiceOf, heroVoice, groanOf } from "./cast.js";

const { sin, cos, abs, PI, hypot, min, max, atan2, exp, random } = Math;
const clamp = (v, a, b) => min(b, max(a, v));
const wrap = (a) => atan2(sin(a), cos(a));

/** Kalan tik sayısından hareketin 0–1 arası ilerlemesi; isabet anı animasyonla aynı kareye gelir. */
export function moveProgress(mv, left, total) {
  const m = MOVES[mv];
  if (!m || !left) return 0;
  const done = total - left;
  if (!m.at) return done / total;
  const f = m.at / m.d,
    at = m.at + total - m.d;
  return done < at ? (done / at) * f : f + ((done - at) / (m.d - m.at)) * (1 - f);
}

/** Siper ve arama duruşları (tactics.js'teki a.pose) */
const SNEAK = ["duck", "lean", "peek", "dash", "look", "point", "torch"];
/** Polis bunları yalnızca silahlı birine karşı yapar: tabancası elindedir. */
const DRAWN = ["aim", "duck", "lean", "peek", "dash"];
/** Yanında yüksek duvar var mı? 1 sağında, -1 solunda, 0 yok. Köşeden hangi yana uzanacağını bu belirler. */
function wallSide(p) {
  let x = 0,
    z = 0;
  for (let i = 0; i < 8; i++) {
    const q = (i * PI) / 4,
      k = 1 - reach(p.x, p.z, 1.5, q, 1);
    ((x += k * sin(q)), (z -= k * cos(q)));
  }
  return abs(x) + abs(z) < 0.05 ? 0 : sin(atan2(x, -z) - p.a) >= 0 ? 1 : -1;
}

const CREW_COLORS = [9903928, 2630702, 10442017, 6436422, 2115400];

export function makeStreetView(scene, kit) {
  const { makePerson, makeVehicle, canvasTex, castPlanar, strideRate, groundY, blocked } = kit;
  const { makeKubra, KUBRA } = kit;
  let kubra = null;
  const { WALKERS, walkerAt, CARS, trafficAt, delays, CREWS, crewPeople } = kit;
  const layer = document.getElementById("bubbles");
  const blob = new MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: canvasTex(64, 64, (x) => {
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "#120d18b8");
      g.addColorStop(0.45, "#120d1870");
      g.addColorStop(1, "#120d1800");
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
    }),
  });
  const contact = (g, w, l) => {
    const m = new Mesh(new PlaneGeometry(w, l), blob);
    m.rotation.x = -PI / 2;
    m.position.y = 0.02;
    g.add(m);
    return m;
  };

  // --- insanlar ---
  const bodies = new Map(); // "w3", "c7" sabit; memurlar havuzdan
  const pool = [];
  let stocked = false,
    bornAt = -999,
    born = false; // her karede en çok bir yeni model kurulur, takılma olmaz

  function build(kind, i) {
    born = true;
    const lady = kind === "w" ? LADY_WALKERS[i] : undefined;
    const human =
      lady !== undefined
        ? makePerson(scene, 0xffffff, false, 1, false, false, false, "w" + lady)
        : kind === "w"
        ? makePerson(scene, walkerTop(i), false, walkerStyle(i), false, true)
        : kind === "c"
          ? i === 21
            ? makePerson(scene, 0xe6e0d2, false, 5, false, false, false, "", 0xf2ede2) // Kedili Sokak'ın Pamuk'u: saçı da montu da pamuk gibi
            : makePerson(scene, CREW_COLORS[((i % 5) + Math.floor(i / 5) * 2) % 5], false, crewStyle(i))
          : makePerson(scene, 0x16203c, false, [3, 6, 9, 0, 7, 2][i % 6], false, false, false, "polis");
    if (lady !== undefined) {
      const h = 0.905 + (i % 5) * 0.012;
      human.scale.set(h, h, h);
    } else if (kind === "w") {
      const h = 0.921 + (i % 4) * 0.038;
      human.scale.set(h * (1 + (i % 3) * 0.07), h, h);
    } else if (kind === "p") human.scale.setScalar(1.035);
    human.traverse((m) => (m.castShadow = false));
    const b = { human, kind, i, ph: random() * 6, v: 0, stance: 0, guard: 0, new: true, seen: 0 };
    b.blob = contact(human, 1.05, 0.9);
    b.shadow = castPlanar(human);
    if (kind === "p") human.userData.gun?.(-1, true); // tabancası baştan kılıfında
    return b;
  }
  const fixed = (key, kind, i) => {
    let b = bodies.get(key);
    // hareket ederken art arda kurulmaz: her kurulum arasında birkaç rahat kare kalır
    if (!b && !born && performance.now() - bornAt > 90) (bodies.set(key, (b = build(kind, i))), (bornAt = performance.now()));
    return b;
  };
  function officer(key, kind, frameNo) {
    let b = pool.find((q) => q.key === key) || pool.find((q) => q.kind === kind && q.seen < frameNo - 1);
    if (!b && !born && pool.length < 9) pool.push((b = build(kind, pool.length)));
    if (b && b.key !== key) ((b.key = key), (b.new = true));
    return b;
  }

  const solid = (x, z) => blocked(x, z, 0.05);
  /** Yokuşta: araç yolun eğimine oturur, yatan insan eğime uzanır. w: ne kadar */
  function slope(g, w = 1, car = true) {
    const { x, z } = g.position,
      s = sin(-g.rotation.y),
      c = cos(g.rotation.y);
    if (z < BRIDGE.z0 - 2 && !g.rotation.x && !g.rotation.z) return;
    g.rotation.order = "YXZ";
    g.rotation.x = Math.atan(slopeAt(x, z, s, -c, car ? 1.3 : 0.5)) * w;
    g.rotation.z = Math.atan(slopeAt(x, z, c, s, 0.8)) * w;
  }
  let talkAt = null; // hikâye sahnesindeysek yerimiz: dibimizden geçen yaya kadraja girmesin
  /** Bir kişiyi çizer. p: konum, hareket ve durum; mine: kendi hesabımız (yumuşatma gerekmez). */
  function draw(b, p, dt, time, eye, mine) {
    const h = b.human,
      far = hypot(p.x - eye.x, p.z - eye.z);
    b.seen = frameNo;
    // Kameranın önüne geçen kişi kaybolmaz: kamera onun üstünden bakar (game.js, camLift).
    b.low = !!p.down;
    // Yalnız kamera bir an başının içinde kalırsa o kare çizilmez.
    const inside = lens && hypot(h.position.x - lens.x, h.position.z - lens.z) < 0.4 && lens.y - groundY(p.x, p.z) < 2.05;
    h.visible = far < (p.st ? 60 : 31) && !inside && !(talkAt && b.kind === "w" && hypot(p.x - talkAt.x, p.z - talkAt.z) < 4.2);
    if (!h.visible) return void (inside || (b.new = true));
    h.userData.detail?.(lens ? hypot(p.x - lens.x, p.z - lens.z) < (h.userData.near ? 7 : 6) : far < 8);
    const k = b.new ? 1 : mine ? 1 - exp(-dt * 22) : 1 - exp(-dt * 9),
      px = h.position.x,
      pz = h.position.z,
      y = groundY(p.x, p.z);
    h.position.x += (p.x - px) * k;
    h.position.z += (p.z - pz) * k;
    h.position.y += (y - h.position.y) * (b.new ? 1 : 1 - exp(-dt * 12));
    if (b.new || !p.down) h.rotation.y = b.new ? -p.a : h.rotation.y + wrap(-p.a - h.rotation.y) * (1 - exp(-dt * 11));
    const fell = falling(b, h, h, p, dt, solid, (q) => kit.event({ k: "thud", x: h.position.x, z: h.position.z, p: q })),
      { lie } = fell;
    slope(h, lie, false);
    const moved = b.new ? 0 : min(6, hypot(h.position.x - px, h.position.z - pz) / max(dt, 0.008));
    b.new = false;
    const sliding = p.down || p.hit || p.mt;
    b.v += ((sliding ? 0 : moved) - b.v) * (1 - exp(-dt * 9));
    b.ph += dt * strideRate(b.v);
    const t = time + b.i * 1.7;
    // geri adım atarken bacaklar ters çalışır
    const back = b.v > 0.3 && cos(atan2(h.position.x - px, pz - h.position.z) - p.a) < -0.3 ? -1 : 1;
    h.userData.walk(b.ph, b.v < 0.06 ? 0 : b.v, 0, back, t);
    const fight = p.st === "fight" || (p.st === "cop" && (p.mt || p.res));
    const e = 1 - exp(-dt * 9);
    b.stance += ((fight && !p.down ? 1 : 0) - b.stance) * e;
    let pose = p.pose || "";
    if (p.st === "shout") pose = p.t > 190 ? "call" : "rage";
    else if (p.st === "flee" && b.v < 1 && !SNEAK.includes(pose)) pose = "fear";
    if (p.mt || p.down || p.hit) pose = "";
    const sneak = stalk(b, p, pose, dt, t);
    h.userData.act({
      stance: b.stance,
      still: 1 - min(1, b.v / 1.5),
      mv: p.mt ? p.mv : "",
      k: p.mt ? moveProgress(p.mv, p.mt, p.md) : 0,
      hit: p.hit ? p.hit / max(1, p.hd) : 0,
      hs: p.hs || 1,
      ...fell,
      pose: SNEAK.includes(pose) ? "" : pose,
      sneak,
      tilt: p.tilt == null ? 0.5 : 1 - p.tilt,
      time: t,
    });
    if (p.k === "p") {
      // w: tabanca elinde, up: doğrultmuş; siperde ve koşarken göğsünde tutar
      const s = 1 - exp(-dt * 10);
      b.aim = (b.aim || 0) + ((DRAWN.includes(pose) ? 1 : 0) - (b.aim || 0)) * s;
      b.up = (b.up || 0) + ((pose === "aim" ? 1 : 0) - (b.up || 0)) * s;
      b.kick = (b.kick || 0) * exp(-dt * 17);
      h.userData.gun?.(b.aim > 0.15 ? 0 : -1);
      h.userData.hold?.(b.aim, b.up, 0, b.kick, 0, sneak ? min(1, sneak.duck + sneak.dash + sneak.lean + (sneak.side ? sneak.peek : 0)) : 0);
    }
    torch(b, p, pose, t);
    if (p.wave > 0 && !p.st) h.userData.greet(((170 - min(170, p.wave)) / 60) % 2.3);
    else if (pose === "hail") h.userData.greet((t * 0.9) % 2.3); // taksi çeviren müşteri
    h.userData.sway?.();
    b.blob.visible = lie < 0.5;
    const s = kit.level() !== 0 && far < 13;
    for (const m of b.shadow) m.visible = s;
    // Arkadaşın kavgasında vuruş anını burada anlarız.
    if (p.hit > (b.lastHit || 0) + 3) {
      const cut = mine ? p.cut : b.armed; // bıçak ya da mermi yarası
      if (cut) b.wound = 14;
      if (!mine) kit.event({ k: "hit", x: p.x, z: p.z, y: 1.45, p: 0.6, dir: p.a + PI, remote: true, wound: cut ? "bıçak" : "", hz: p.k && groanOf(voiceOf(p.k, p.i)[0]) });
    }
    b.lastHit = p.hit || 0;
    bleed(b, h.position, h, p, fell, dt);
  }

  /** Mermiyle, bıçakla düşenin ve ölenin altında kan birikir; yaralı yürürken damlatır. (Kübra’da kan yoktur.) */
  function bleed(b, at, human, p, fell, dt) {
    if (fell.fresh && (p.dead || p.fk === 1)) ((b.wound = 14), (b.pool = false));
    if (b.wound > 0) blood.wounded(b, at.x, at.z, p.down ? (fell.rest ? 2 : 1) : 0, () => human.userData.rig.head.getWorldPosition(v3), dt);
  }

  /** Siper ve arama duruşlarının ağırlıkları; hiçbiri yoksa null döner, gövde boşuna hesaplanmaz. */
  function stalk(b, p, pose, dt, t) {
    const s = (b.sneak ??= { duck: 0, lean: 0, peek: 0, dash: 0, look: 0, point: 0, torch: 0, side: 0, cower: 0, turn: 0 }),
      e = 1 - exp(-dt * 10);
    if (pose === "lean" || pose === "aim" || pose === "peek") {
      // köşede yaslanırken duvarın hangi yanda olduğuna bakar; uzanınca da aynı yana göre yatar
      if (b.posed !== pose || frameNo % 20 === b.i % 20) {
        const q = wallSide(p);
        if (pose === "lean" || !s.side || !q) s.side = q;
      }
    } else if (!pose) s.side = 0;
    b.posed = pose;
    if (p.torch && pose !== "aim" && pose !== "cuff" && !p.mt && !p.down && !p.hit) pose = "torch";
    if (pose === "aim" && s.side) pose = "peek";
    const turn = p.look ?? (p.pose === "look" ? 0.8 * sin(t * 1.7) : 0);
    if (!s.any && !turn && !SNEAK.includes(pose)) return null; // dik duran, yürüyen: hesaplanacak bir şey yok
    let any = 0;
    for (const q of SNEAK) any += s[q] += ((pose === q ? 1 : 0) - s[q]) * e;
    s.any = any > 0.0005 || abs(s.turn) > 0.0005;
    s.turn += (clamp(turn, -1.2, 1.2) - s.turn) * e;
    s.cower = p.k === "w" ? 1 : 0;
    return any > 0.02 || abs(s.turn) > 0.02 ? s : null;
  }
  /** Gece arayan memurun feneri: ışığın havadaki izi ve yerdeki aydınlığı, duvarda kesilir. */
  function torch(b, p, pose, t) {
    const on = !!p.torch && !p.down && kit.night() > 0.4;
    if (!on) return void (b.lamp && (b.lamp.g.visible = false));
    if (!b.lamp) {
      const g = new Group(),
        cone = new CylinderGeometry(0.03, TORCH.far * 0.26, TORCH.far, 18, 1, true);
      cone.translate(0, -TORCH.far / 2, 0).rotateX(PI / 2);
      const mat = () => new MeshBasicMaterial({ color: 0xfff0c8, transparent: true, blending: AdditiveBlending, depthWrite: false, side: 2, fog: false }),
        beam = new Mesh(cone, mat()),
        pool = new Mesh(new PlaneGeometry(1, 1), mat()),
        eye = new Sprite(new SpriteMaterial({ map: flare, color: 0xfff3d2, transparent: true, blending: AdditiveBlending, depthWrite: false }));
      beam.material.map = beamTex;
      pool.material.map = flare;
      pool.rotation.x = -PI / 2;
      eye.scale.setScalar(0.5);
      g.position.set(0.17, 1.2, -0.5);
      g.add(beam, pool, eye);
      b.human.add(g);
      b.lamp = { g, beam, pool, eye };
    }
    const { g, beam, pool, eye } = b.lamp,
      turn = b.sneak?.turn || 0,
      far = reach(p.x, p.z, 1.15, p.a + 0.85 * turn, TORCH.far),
      f = 0.94 + 0.06 * sin(t * 23) * sin(t * 7.1);
    g.visible = true;
    g.position.y = pose === "aim" ? 1.42 : 1.2;
    g.rotation.y = -0.85 * turn;
    beam.scale.setScalar(max(0.05, (far - 0.5) / TORCH.far));
    beam.rotation.x = -0.075;
    beam.material.opacity = 0.2 * f;
    // yerdeki aydınlık: önünden başlar, duvara kadar uzanır
    const near = min(1.6, far * 0.4),
      len = max(0.6, far - near);
    pool.position.set(0, 0.17 - g.position.y, -near - len / 2);
    pool.scale.set(0.9 + len * 0.42, len * 1.15, 1);
    pool.material.opacity = 0.42 * f;
    eye.material.opacity = 0.8;
  }

  // --- baş üstü işaretleri: "?" bir şey sezdi, "!" seni fark etti ---
  const signs = Array.from({ length: 10 }, () => {
    const s = new Sprite(new SpriteMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    s.visible = false;
    s.renderOrder = 5;
    scene.add(s);
    return { s, key: "", m: "", t0: 0 };
  });
  const glyph = {};
  const signTex = (m) =>
    (glyph[m] ??= canvasTex(96, 128, (x) => {
      x.font = "900 112px system-ui, sans-serif";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.lineJoin = "round";
      ((x.lineWidth = 17), (x.strokeStyle = "#17120fe8"), x.strokeText(m, 48, 68));
      ((x.fillStyle = m === "!" ? "#ff5236" : "#ffd84a"), x.fillText(m, 48, 68));
    }));
  for (const q of signs) q.s.material.map = signTex("?");
  function sign(key, b, m, left, time, aside) {
    let q = signs.find((s) => s.key === key) || signs.find((s) => !s.key);
    if (!q) return;
    if (q.key !== key || q.m !== m) (Object.assign(q, { key, m, t0: time }), (q.s.material.map = signTex(m)), (q.s.material.needsUpdate = true));
    q.seen = frameNo;
    const age = time - q.t0,
      pop = 1 + 0.75 * exp(-age * 9) * cos(age * 17),
      low = 0.62 * (b.sneak?.duck || 0),
      { x, y, z } = b.human.position;
    // başının üstünde sözü ya da "POLİS" yazısı varsa işaret yanına kayar
    const side = aside && lens ? 0.44 : 0,
      dx = side ? lens.z - z : 0,
      dz = side ? x - lens.x : 0,
      L = hypot(dx, dz) || 1;
    q.s.visible = b.human.visible;
    q.s.position.set(x + (side * dx) / L, y + (side ? 1.72 : 2.2) - low, z + (side * dz) / L);
    q.s.scale.set(0.33 * pop, 0.44 * pop, 1);
    q.s.material.opacity = min(1, left / 14);
  }

  // --- araçlar ---
  // Araba, görüş alanına yaklaşınca kurulur.
  const traffic = CARS.map(() => null);
  const makeCar = ([, , , type], i) => {
    const color = { taksi: "#f5b81c", dolmus: "#eef0ea" }[type] || ["#b8342c", "#2f5d8a", "#d8d4c8", "#5a6b4d", "#7d2f3b"][i % 5];
    const g = type === "tanker" ? makeTanker(scene, kit.mergeGeometries) : makeVehicle(scene, type === "dolmus" ? "van" : 2, color, false, type === "taksi" ? "taksi" : false, crewOf(i, type));
    const w = type === "dolmus" ? 3.4 : 3;
    contact(g, w, type === "tanker" ? 11.4 : type === "dolmus" ? 6.4 : 5.3).position.y = 0.036;
    g.traverse((m) => (m.castShadow = false));
    return { g, shadow: castPlanar(g), last: null, v: 0 };
  };
  const patrol = [];
  function police(n) {
    if (!patrol[n]) {
      if (born || n > 3) return null;
      born = true;
      const g = makeVehicle(scene, 2, "#f1f3f6", false, "polis", crewOf(0, "polis"));
      contact(g, 3, 5.3).position.y = 0.036;
      g.traverse((m) => (m.castShadow = false));
      const glow = [0x2f66ff, 0xff2a2a].map((color, k) => {
        const s = new Sprite(new SpriteMaterial({ map: flare, color, transparent: true, blending: AdditiveBlending, depthWrite: false }));
        s.position.set(k ? 0.42 : -0.42, 1.58, 0.1);
        g.add(s);
        const m = new Mesh(new PlaneGeometry(9, 9), new MeshBasicMaterial({ map: flare, color, transparent: true, blending: AdditiveBlending, depthWrite: false }));
        m.rotation.x = -PI / 2;
        m.position.set(k ? 1.9 : -1.9, 0.14, 0);
        g.add(m);
        return [s, m];
      });
      patrol[n] = { g, glow, shadow: castPlanar(g), new: true };
    }
    return patrol[n];
  }

  // --- efektler ---
  const flare = canvasTex(64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.25, "#ffffff90");
    g.addColorStop(1, "#ffffff00");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
  });
  const beamTex = canvasTex(4, 128, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 128);
    for (const [k, a] of [[0, 1], [0.12, 0.62], [0.45, 0.24], [1, 0]]) g.addColorStop(k, `rgba(255,255,255,${a})`);
    x.fillStyle = g;
    x.fillRect(0, 0, 4, 128);
  });
  const burst = canvasTex(128, 128, (x) => {
    x.translate(64, 64);
    const g = x.createRadialGradient(0, 0, 4, 0, 0, 60);
    g.addColorStop(0, "#fffdf2");
    g.addColorStop(0.4, "#ffe9a8");
    g.addColorStop(1, "#ffb84a00");
    x.fillStyle = g;
    x.beginPath();
    for (let i = 0; i < 22; i++) {
      const r = i % 2 ? 11 : 38 + ((i * 37) % 23),
        a = (i * PI) / 11;
      x.lineTo(r * cos(a), r * sin(a));
    }
    x.fill();
  });
  const dust = canvasTex(64, 64, (x) => {
    for (let i = 0; i < 9; i++) {
      const u = 32 + 13 * cos(i * 2.4),
        v = 32 + 11 * sin(i * 3.1),
        g = x.createRadialGradient(u, v, 0, u, v, 16);
      g.addColorStop(0, "#d9cdb84a");
      g.addColorStop(1, "#d9cdb800");
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
    }
  });
  const drop = canvasTex(32, 32, (x) => {
    const g = x.createRadialGradient(16, 16, 0, 16, 16, 13);
    g.addColorStop(0, "#f4fbff");
    g.addColorStop(1, "#d8ecff00");
    x.fillStyle = g;
    x.fillRect(0, 0, 32, 32);
  });
  const fx = Array.from({ length: 60 }, () => {
    const s = new Sprite(new SpriteMaterial({ map: dust, transparent: true, depthWrite: false })); // resmi baştan verilir: gölgelendirici sonra değişmez
    s.visible = false;
    scene.add(s);
    return { s, t: 1, life: 1 };
  });
  let fxAt = 0;
  function spawn(map, x, y, z, o) {
    const f = fx[(fxAt = (fxAt + 1) % fx.length)];
    Object.assign(f, { t: 0, life: 0.3, vx: 0, vy: 0, vz: 0, g: 0, s0: 0.3, s1: 0.8, o0: 1, spin: 0 }, o);
    f.s.material.map = map;
    f.s.material.blending = o.add ? AdditiveBlending : 1;
    f.s.material.rotation = o.rot ?? random() * 6;
    f.s.material.color.set(o.color ?? 0xffffff);
    f.s.material.needsUpdate = true;
    f.s.position.set(x, y, z);
    f.low = elevation(x, z) + 0.05; // yerin altına düşmez
    f.s.visible = true;
  }
  const blood = makeBlood(scene, { canvasTex, groundY, night: kit.night, spawn });
  // mermi izi: namludan hedefe giden ince ışık
  const trails = Array.from({ length: 5 }, () => {
    const m = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ color: 0xffe2a0, transparent: true, blending: AdditiveBlending, depthWrite: false, side: 2 }));
    m.visible = false;
    m.frustumCulled = false;
    scene.add(m);
    return { m, t: 1 };
  });
  let trailAt = 0;
  const tv = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  function trail(a, b, eye) {
    const f = trails[(trailAt = (trailAt + 1) % trails.length)],
      [dir, side, up, mid] = tv;
    dir.subVectors(b, a);
    const L = dir.length();
    if (L < 1.2) return;
    dir.divideScalar(L);
    mid.addVectors(a, b).multiplyScalar(0.5);
    up.subVectors(eye, mid);
    side.crossVectors(dir, up).normalize();
    up.crossVectors(dir, side);
    f.m.matrixAutoUpdate = false;
    f.m.matrix.makeBasis(tv[0].multiplyScalar(L), side.multiplyScalar(0.022), up.normalize()).setPosition(mid);
    f.m.visible = true;
    f.t = 0;
  }
  function shotView(e, eye) {
    const y0 = groundY(e.x, e.z),
      a = new Vector3(e.x, y0 + e.y, e.z),
      b = new Vector3(e.tx, y0 + e.ty + elevation(e.tx, e.tz) - elevation(e.x, e.z), e.tz);
    if (e.who) for (const q of pool) if (q.key === e.who) q.kick = 1;
    trail(a, b, eye);
    if (hypot(e.x - eye.x, e.z - eye.z) < 60) {
      spawn(burst, a.x, a.y, a.z, { life: 0.06, s0: 0.3, s1: 0.5, add: true });
      spawn(flare, a.x, a.y, a.z, { life: 0.09, s0: 0.9, s1: 1.3, add: true, o0: 0.55 });
      spawn(dust, a.x, a.y, a.z, { life: 0.5, vy: 0.5, s0: 0.12, s1: 0.5, o0: 0.5 });
    }
    if (hypot(b.x - eye.x, b.z - eye.z) > 60 || !["wall", "ground", "car", "far"].includes(e.on)) return;
    const back = tv[3].subVectors(a, b).normalize();
    for (let i = 0; i < (e.on === "car" ? 7 : 4); i++)
      spawn(flare, b.x + back.x * 0.06, b.y, b.z + back.z * 0.06, { life: 0.22, vx: back.x * 2 + (random() - 0.5) * 3, vy: 0.6 + random() * 2, vz: back.z * 2 + (random() - 0.5) * 3, g: 8, s0: 0.07, s1: 0.02, add: true });
    if (e.on !== "car") for (let i = 0; i < 2; i++) spawn(dust, b.x + back.x * 0.12, b.y, b.z + back.z * 0.12, { life: 0.6, vx: back.x * 0.6, vy: 0.3, vz: back.z * 0.6, s0: 0.12, s1: 0.55, o0: 0.9 });
  }
  /** Olayın görüntüsü. */
  function effect(e, eye) {
    if (e.x == null) return;
    if (e.k === "shot") return shotView(e, eye);
    if (hypot(e.x - eye.x, e.z - eye.z) > 40) return;
    const y0 = groundY(e.x, e.z);
    if (e.k === "hit" || e.k === "hurt") {
      const p = min(1.4, e.p || 0.5),
        dx = sin(e.dir || 0),
        dz = -cos(e.dir || 0),
        x = e.x - dx * 0.2,
        z = e.z - dz * 0.2,
        y = y0 + (e.y || 1.4),
        red = blood.on && !e.clean;
      if (red) blood.splash(e, y0, e.shot ? "mermi" : e.blade ? "bıçak" : e.car ? "araba" : e.wound || "");
      if (e.shot) {
        spawn(burst, x, y, z, { life: 0.09, s0: 0.12, s1: 0.32, add: true, o0: 0.8 });
        for (let i = 0; i < 3; i++) spawn(dust, x, y, z, { life: 0.4, vx: dx * 0.7, vy: 0.3, vz: dz * 0.7, s0: 0.1, s1: 0.42, o0: 0.8 });
        return;
      }
      const cut = red && (e.blade || e.wound) ? 0.55 : 1; // bıçakta yıldız küçülür, kan öne çıkar
      spawn(burst, x, y, z, { life: 0.15, s0: cut * (0.22 + 0.2 * p), s1: cut * (0.6 + 0.6 * p), add: true });
      for (let i = 0; i < (red ? 2 : 4 + 3 * p); i++)
        spawn(drop, x, y, z, {
          life: 0.42,
          vx: dx * 1.6 + (random() - 0.5) * 2.4,
          vy: 1 + random() * 1.7,
          vz: dz * 1.6 + (random() - 0.5) * 2.4,
          g: 7,
          s0: 0.055,
          s1: 0.02,
          o0: 0.9,
        });
      if (e.car) for (let i = 0; i < 4; i++) puff(e.x, y0, e.z, 1.2);
    } else if (e.k === "thud") for (let i = 0; i < 2 + 3 * e.p; i++) puff(e.x, y0, e.z, 0.45 + 0.5 * e.p);
    else if (e.k === "scrape") {
      // yan yatıp kayan motorun kıvılcımı
      for (let i = 0; i < 3 + 4 * e.p; i++)
        spawn(flare, e.x + (random() - 0.5) * 0.7, y0 + 0.07, e.z + (random() - 0.5) * 0.7, { life: 0.3, vx: (random() - 0.5) * 4, vy: 0.5 + random() * 2, vz: (random() - 0.5) * 4, g: 8, s0: 0.07, s1: 0.02, add: true });
      puff(e.x, y0, e.z, 0.6 + 0.5 * e.p);
    } else if (e.k === "crash") {
      for (let i = 0; i < 9; i++)
        spawn(flare, e.x, y0 + 0.6, e.z, { life: 0.4, vx: (random() - 0.5) * 7, vy: random() * 4, vz: (random() - 0.5) * 7, g: 9, s0: 0.09, s1: 0.03, add: true });
      for (let i = 0; i < 4; i++) puff(e.x, y0, e.z, 1.4);
    } else if (e.k === "block") spawn(burst, e.x, y0 + 1.35, e.z, { life: 0.12, s0: 0.12, s1: 0.4, add: true, o0: 0.6 });
    else if (e.k === "dust") puff(e.x, y0, e.z, e.p || 1);
  }
  const puff = (x, y, z, p) =>
    spawn(dust, x + (random() - 0.5) * 0.9, y + 0.14, z + (random() - 0.5) * 0.9, {
      life: 0.75,
      vx: (random() - 0.5) * 1.3,
      vy: 0.35 + random() * 0.4,
      vz: (random() - 0.5) * 1.3,
      s0: 0.3 * p,
      s1: 1.15 * p,
      o0: 0.8,
      rot: random() * 6,
    });
  function stepFx(dt) {
    blood.on = !kit.clean?.();
    blood.step(dt);
    for (const f of trails)
      if (f.m.visible) {
        f.t += dt / 0.075;
        f.m.visible = f.t < 1;
        f.m.material.opacity = 0.85 * (1 - f.t);
      }
    for (const f of fx) {
      if (!f.s.visible) continue;
      f.t += dt;
      const q = f.t / f.life;
      if (q >= 1) {
        f.s.visible = false;
        continue;
      }
      f.vy -= f.g * dt;
      f.s.position.x += f.vx * dt;
      f.s.position.y = max(f.low, f.s.position.y + f.vy * dt);
      f.s.position.z += f.vz * dt;
      f.s.scale.setScalar(f.s0 + (f.s1 - f.s0) * (1 - (1 - q) ** 2));
      f.s.material.opacity = f.o0 * (1 - q * q);
    }
  }

  // --- başların üstü: söz, ad ve can ---
  const tags = Array.from({ length: 8 }, () => {
    const el = document.createElement("div");
    el.className = "tag";
    el.innerHTML = '<div class="say"><span></span></div><div class="bar"><small></small><i><b></b></i></div>';
    el.hidden = true;
    layer.append(el);
    return { el, say: el.firstChild, text: el.querySelector("span"), bar: el.children[1], name: el.querySelector("small"), hp: el.querySelector("b"), key: "", line: -2 };
  });
  const talkers = [];
  const said = new Map(); // konuşan -> söylediği söz
  const moving = new Set(); // ağzı oynayanlar
  const v3 = new Vector3();
  const FULL = { w: 52, c: 58, p: 130 };
  const NAME = { p: "POLİS", c: "TAYFA" };
  const sight = new Map();
  function sees(eye, p) {
    const n = Math.ceil(hypot(p.x - eye.x, p.z - eye.z) / 0.7);
    for (let i = 1; i < n; i++) if (blocked(eye.x + ((p.x - eye.x) * i) / n, eye.z + ((p.z - eye.z) * i) / n, 0.05)) return false;
    return true;
  }
  let sightAt = 0,
    pill = { right: 0, bottom: 0 }; // sol üstteki görev yazısı: söz onun altında kalmasın
  const navBox = document.getElementById("nav");
  function labels(camera, w, h, inside, top) {
    const eye = camera.position;
    if (++sightAt % 7 === 0) sight.clear();
    if (sightAt % 6 === 1) pill = navBox?.getBoundingClientRect() || pill;
    const show = [];
    for (const p of inside ? [] : talkers) {
      const d = hypot(p.x - eye.x, p.z - eye.z);
      if (d > (p.say >= 0 ? 26 : 13)) continue;
      v3.set(p.x, p.y + (p.low ? 0.75 : 1.98 - (p.dip || 0)), p.z).project(camera);
      if (v3.z > 1 || abs(v3.x) > 1.25 || v3.y < -1 || v3.y > 1.5) continue;
      if (!sight.has(p.key)) sight.set(p.key, sees(eye, p));
      if (!sight.get(p.key)) continue;
      show.push({ ...p, d, sx: ((v3.x + 1) / 2) * w, sy: ((1 - v3.y) / 2) * h });
    }
    // Önce konuşanlar, sonra yakınlar; aynı anda en çok üç söz okunur.
    show.sort((a, b) => (b.say >= 0) - (a.say >= 0) || a.d - b.d);
    let words = 0;
    const list = show.filter((p) => p.say < 0 || ++words < 4).slice(0, tags.length);
    const placed = [];
    const used = new Set();
    for (const p of list) {
      const talk = p.say >= 0,
        s = clamp(8 / p.d, 0.66, 1.08),
        text = talk ? lineText(p.say) : "",
        wide = talk ? min(190, 30 + text.length * 7.6) : 66,
        half = (wide / 2) * s,
        tall = (talk ? (text.length * 7.6 > 158 ? 62 : 45) : 24) * s,
        x = clamp(p.sx, half + 6, w - half - 6);
      const lid = max(top, x - half < pill.right + 4 && p.sy - tall < pill.bottom + 8 ? pill.bottom + 8 : 0);
      let y = clamp(p.sy, tall + 6 + lid, h * 0.8),
        ok = true;
      // Üst üste binen söz yukarı kayar; yer kalmadıysa bu karede gösterilmez.
      for (const q of placed)
        if (abs(q.x - x) < q.half + half + 4 && y > q.y - q.tall - 4 && y - tall < q.y + 4) y = q.y - q.tall - 6;
      if (y - tall < lid) ok = false;
      for (const q of placed) if (abs(q.x - x) < q.half + half && y > q.y - q.tall && y - tall < q.y) ok = false;
      if (!ok) continue;
      const t = tags.find((q) => q.key === p.key) || tags.find((q) => !q.key);
      if (!t) break;
      used.add(t);
      placed.push({ x, y, half, tall });
      if (t.key !== p.key) {
        t.key = p.key;
        t.line = -2;
        t.el.hidden = false;
      }
      if (t.line !== p.say) {
        t.line = p.say;
        t.say.hidden = !talk;
        if (talk) {
          t.text.textContent = text;
          t.say.className = "say " + lineTone(p.say);
          t.say.style.animation = "none";
          t.say.offsetWidth;
          t.say.style.animation = "";
        }
      }
      const bar = p.hp != null || !!p.name;
      if (t.bar.hidden === bar) t.bar.hidden = !bar;
      if (bar) {
        const r = p.hp == null ? -1 : clamp(p.hp / FULL[p.k], 0, 1);
        if (t.ratio !== r) {
          t.ratio = r;
          t.hp.style.transform = "scaleX(" + max(0, r).toFixed(3) + ")";
          t.hp.parentNode.hidden = r < 0;
        }
        const n = p.name || "";
        if (t.label !== n) ((t.label = n), (t.name.textContent = n), (t.bar.className = "bar " + p.k));
      }
      t.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
    }
    for (const t of tags) if (!used.has(t) && t.key) ((t.key = ""), (t.el.hidden = true));
  }

  let frameNo = 0,
    lens = null;
  const upright = []; // standing() her karede aynı listeyi doldurur
  const WALKER_KEY = Array.from({ length: WALKERS }, (_, i) => "w" + i),
    CREW_KEY = Array.from({ length: CREWS.length * 5 }, (_, i) => "c" + i),
    CAR_KEY = CARS.map((_, i) => "car" + i);
  const tuck = (b) => b && ((b.human.visible = false), (b.new = true));
  return {
    effect,
    labels,
    talkers,
    /** Ekrandaki ayakta duran kişilerin yerleri: kamera bunların arkasında kalmaz. */
    standing(friends = []) {
      upright.length = 0;
      for (const b of bodies.values()) if (b.human.visible && !b.low) upright.push(b.human.position);
      for (const b of pool) if (b.human.visible && !b.low) upright.push(b.human.position);
      if (kubra?.human.visible) upright.push(kubra.human.position);
      for (const q of friends) if (!q.ride && !q.seat) upright.push(q);
      return upright;
    },
    /** Yakındakilerin sesleri, en yakından uzağa: kayıtları önceden insin diye. */
    voicesNear(me, clock) {
      const list = [],
        far = me.ride || me.seat ? 55 : 34; // yayayken uzaktakinin sesi boşuna inmesin
      const add = (kind, i, x, z, type) => {
        const d = hypot(x - me.x, z - me.z);
        if (d < far) list.push([d, voiceOf(kind, i, type)[0]]);
      };
      for (let i = 0; i < WALKERS; i++) {
        const [x, z] = walkerAt(i, clock);
        add("w", i, x, z);
      }
      CREWS.forEach((c, id) => {
        for (let j = 0; j < 5; j++) add("c", id * 5 + j, c.x, c.z);
      });
      const her = me.kp?.on ? me : me.kp || KUBRA;
      add("k", 0, her.x, her.z);
      CARS.forEach((c, i) => {
        const [x, z] = trafficAt(i, clock);
        add("car", i, x, z, c[3]);
      });
      return list.sort((a, b) => a[0] - b[0]).map((q) => q[1]);
    },
    /** Bir karelik güncelleme. */
    update(me, peers, clock, dt, eye, menu, cam) {
      frameNo++;
      lens = cam;
      born = false;
      talkers.length = 0;
      const time = performance.now() / 1e3;
      const speak = (p, key, k, b) => {
        if (p.dead && said.delete(key)) kit.event({ k: "hush", key }); // ölenin sözü yarıda kesilir
        // hikâyede söyleyeceği söz varsa o önce gelir: kavgadan sonra konuşan Örs gibi
        const told = chat.get(key),
          c = told?.tale && !p.dead ? told.say : p.sayT > 0 ? p.say : -1,
          y = b.human.position.y;
        const hurt = (p.st === "fight" || p.st === "cop") && !p.down;
        if (c >= 0 || hurt || (k === "p" && !p.dead))
          talkers.push({ key, k, i: p.i, b, x: p.x, y, z: p.z, say: c, hp: hurt && p.hp < FULL[k] ? p.hp : undefined, name: NAME[k] && hurt ? NAME[k] : "", low: p.down > 50, dip: 0.6 * (b.sneak?.duck || 0) });
      };
      // 0. Kübra: hikâyenin kişisi, ilk o hazır olur
      const all = [me, ...peers],
        away = all.find((o) => o.kp),
        // spot: ayakta durduğu yer; birinin aracındaysa ya da biri Kübra olarak oynuyorsa yok
        gone = kit.left?.(), // hikâyede bize küsüp gitti
        spot = gone || all.some((o) => o.style === 15) || away?.kp.on ? null : away ? away.kp : KUBRA,
        seen = (q) => hypot(q.x - eye.x, q.z - eye.z) < 46,
        red = kit.red?.(), // hikâyede motor başka yerde olabilir ya da artık bizimdir
        stand = red?.x != null ? red : { x: KUBRA.bike[0], z: KUBRA.bike[1], a: KUBRA.bike[2] },
        parked = seen(stand) && !red?.hide && (red?.x != null || !gone) && !all.some((o) => o.style === 15);
      if (parked || (spot && seen(spot))) {
        if (!kubra && !born) {
          born = true;
          const human = makeKubra(scene);
          human.traverse((m) => (m.castShadow = false));
          kubra = { human, kind: "k", i: 3, ph: 0, v: 0, stance: 0, new: true, seen: 0 };
          kubra.blob = contact(human, 1, 0.86);
          kubra.shadow = castPlanar(human);
          kubra.bikes = {};
        }
        // kızıl motoru; onu sana verdiyse yerinde siyahı durur
        const paint = red?.black ? "#1b1c21" : "#c21f2b";
        if (kubra && parked && !kubra.bikes[paint] && !born) {
          born = true;
          const bike = makeVehicle(scene, red?.black ? 5 : 11, paint, true, false);
          bike.traverse((m) => (m.castShadow = false));
          bike.rotation.order = "YXZ";
          contact(bike, 1.2, 2.4);
          castPlanar(bike);
          kubra.bikes[paint] = bike;
        }
        for (const k in kubra?.bikes || {}) {
          const bike = kubra.bikes[k];
          if (!(bike.visible = parked && k === paint)) continue;
          bike.position.set(stand.x, groundY(stand.x, stand.z), stand.z);
          bike.rotation.set(0, -stand.a, 0.12);
          bike.userData.far?.(hypot(stand.x - eye.x, stand.z - eye.z) > 9);
        }
        if (kubra) {
          const c = chat.get("k0"),
            at = spot || KUBRA,
            me2 = hypot(me.x - at.x, me.z - at.z) < 5;
          // yakındaysan sana döner, değilse sokağı izler
          const busy = at.walk || at.to || at.dance || at.shy, // hikâyede yürüyor, dövüşüyor, halayda
            p = busy ? { ...at, a: at.a, st: at.st || "actor" } : { x: at.x, z: at.z, a: me2 ? atan2(me.x - at.x, at.z - me.z) : at.a + 0.5 * sin(time * 0.23) };
          const look = kit.gaze?.("k0"); // konuşurken karşısındakine, dinlerken konuşana bakar
          if (look) p.a = atan2(look.x - p.x, p.z - look.z);
          if (spot) draw(kubra, p, dt, time, eye, true);
          else ((kubra.human.visible = false), (kubra.new = true));
          if (at.dance) kubra.human.userData.act({ pose: "halay", time, tilt: kit.beat?.() });
          else if (c?.wave) kubra.human.userData.greet((c.t / 60) % 2.3);
          else if (kubra.human.visible && !c && !busy && !kit.partner?.()) kubra.human.userData.act({ pose: sin(time * 0.31) > 0.2 ? "film" : "", time });
          if (kubra.human.visible) talkers.push({ key: "k0", k: "k", i: 0, b: kubra, x: p.x, y: kubra.human.position.y - 0.06, z: p.z, say: c ? c.say : -1, name: me2 ? "KÜBRA" : "" });
        }
      } else if (kubra) for (const b of [kubra.human, ...Object.values(kubra.bikes)]) b.visible = false;
      // Yanımda giden Kübra'nın sözü aracımın üstünde yazar
      const aboard = me.kp?.on && me.ride && chat.get("k0");
      if (aboard) talkers.push({ key: "k0", k: "k", i: 0, x: me.x - 0.4 * sin(me.a), y: groundY(me.x, me.z) + 0.4, z: me.z + 0.4 * cos(me.a), say: aboard.say, name: "KÜBRA" });
      // Motorda ya da arabada giden hikâye kişileri: sözü aracının üstünde
      for (const o of peers) {
        const key = o.tag === "kizil" ? "k0" : o.tag === "yedi" ? "baris" : "",
          c = key && chat.get(key);
        if (key) talkers.push({ key, k: key === "k0" ? "k" : "t", i: 0, x: o.x, y: groundY(o.x, o.z) + (key === "k0" ? 0.1 : -0.1), z: o.z, say: c ? c.say : -1, name: "" });
      }
      // Hikâyenin öbür kişileri ve arabaları; arabamızdaki Nuri'nin sözü de aracın üstünde yazar
      const old = kit.guest?.() && me.ride && chat.get("nuri");
      if (old) talkers.push({ key: "nuri", k: "t", i: 0, x: me.x + 0.4 * cos(me.a), y: groundY(me.x, me.z) + 0.1, z: me.z + 0.4 * sin(me.a), say: old.say, name: "NURİ" });
      if (kit.tale) born = kit.tale.update({ ...kit.props(), me, sky: kit.sky(), dt, eye, lens, chat, partner: kit.partner?.(), gaze: kit.gaze, talkers, shadows: kit.level() !== 0 }) || born;
      talkAt = kit.partner?.() ? me : null;
      // 1. Olaya karışanlar: benimkiler ve arkadaşlarımınkiler
      const drawn = new Set();
      for (const o of [me, ...peers])
        for (const p of o.mob || []) {
          const own = o === me,
            key = p.k === "w" || p.k === "c" ? p.k + p.i : (o.tag || "") + p.k + p.i;
          if (drawn.has(key)) continue;
          drawn.add(key);
          const b = p.k === "w" || p.k === "c" ? fixed(key, p.k, p.i) : officer(key, p.k, frameNo);
          if (!b) continue;
          p.res = p.st === "cop" && o.law?.res > 0;
          b.armed = !!(o.knife || o.pistol);
          const look = own && p.st === "actor" && !p.pose && kit.gaze?.(key);
          draw(b, look ? { ...p, a: atan2(look.x - p.x, p.z - look.z) } : p, dt, time, eye, own);
          b.human.visible && speak(p, key, p.k, b);
          const m = own ? marks.get(key) : p.mark && { m: p.mark, t: 60 };
          if (m && !p.down) sign(key, b, m.m, m.t, time, !!NAME[p.k] && p.k !== "c" || (p.sayT > 0 && p.say >= 0));
        }
      for (const q of signs) if (q.key && q.seen !== frameNo) ((q.key = ""), (q.s.visible = false));
      for (const b of pool) if (b.seen !== frameNo) b.human.visible = false;
      // 2. Tarifesinde yürüyenler
      for (let i = 0; i < WALKERS; i++) {
        const key = WALKER_KEY[i];
        if (drawn.has(key)) continue;
        const w = walkerAt(i, clock),
          x = w[0],
          z = w[1],
          a = w[4];
        if (hypot(x - eye.x, z - eye.z) >= 34) {
          tuck(bodies.get(key));
          continue;
        }
        const b = fixed(key, "w", i);
        if (!b) continue;
        const c = chat.get(key);
        // laf atan yaya dönüp bakar
        const p = { x, z, a: c && !c.wave ? a + 0.7 * sin(min(1, c.t / 40) * PI * 0.5) : a, wave: c?.wave ? c.t : 0 };
        draw(b, p, dt, time, eye, true);
        if (c && b.human.visible) talkers.push({ key, k: "w", i, b, x, y: b.human.position.y, z, say: c.say });
      }
      // 3. Tayfalar kendi köşesinde
      CREWS.forEach((crew, id) => {
        if (me.calm?.[id] > 0 || hypot(crew.x - eye.x, crew.z - eye.z) >= 34) {
          for (let i = id * 5; i < id * 5 + 5; i++) drawn.has(CREW_KEY[i]) || tuck(bodies.get(CREW_KEY[i]));
          return;
        }
        crewPeople(crew).forEach((p, j) => {
          const i = id * 5 + j,
            key = CREW_KEY[i];
          if (drawn.has(key)) return;
          const b = fixed(key, "c", i);
          if (!b) return;
          if (crewBusy.has(i)) return void tuck(b);
          const c = chat.get(key),
            t = time + j;
          const facing = kit.partner?.() === key, // hikâye sahnesinde karşımızdaki
            role = kit.cast?.(i); // hikâyede başka işi var
          if (role?.hide) return void ((b.human.visible = false), (b.new = true));
          if (role && !facing) Object.assign(p, role);
          else if (j === 3 && !facing) ((p.x += 0.56 * sin(time * 1.3)), (p.a = cos(time * 1.3) > 0 ? PI / 2 : -PI / 2));
          const look = kit.gaze?.(key) || ((c && !c.wave) || facing ? me : null);
          if (look) p.a = atan2(look.x - p.x, p.z - look.z);
          draw(b, p, dt, time, eye, true);
          if (crew.alley != null && j < 2) b.human.userData.sit(); // ters kasada oturur
          if (j === 4) (b.human.userData.sit(), (b.human.rotation.y = PI), (b.human.position.z = p.z - 0.12));
          else if (!facing && !role && !c?.tale && (c || sin(time * 0.7 + j) > 0.86)) b.human.userData.greet((c ? c.t / 60 : t) % 2.3);
          if (c && b.human.visible) talkers.push({ key, k: "c", i, b, x: p.x, y: b.human.position.y, z: p.z, say: c.say, low: false });
        });
      });
      // 4. Trafik
      let slot = true;
      for (let i = 0; i < traffic.length; i++) {
        const q = trafficAt(i, clock),
          x = q[0],
          z = q[1],
          a = q[3],
          d = hypot(x - eye.x, z - eye.z);
        let c = traffic[i];
        // köprü dümdüz ve havası açıktır: oradaki arabalar uzaktan da görünür
        const range = abs(x - BRIDGE.x) < 9 && z > BRIDGE.z0 - 20 && z < BRIDGE.z1 + 20 && eye.z > 120 && eye.z < 640 ? 330 : CARS[i][6] ? 420 : 88;
        if (!c) {
          if (!slot || d > range + 8) continue;
          c = traffic[i] = makeCar(CARS[i], i);
          slot = false;
        }
        if (!(c.g.visible = d < range)) continue;
        c.g.position.set(x, elevation(x, z), z);
        c.g.rotation.y = -a;
        slope(c.g);
        c.g.userData.far(d > (c.g.userData.isFar ? 24 : 27) && (c.g.userData.isFar = true) || (c.g.userData.isFar = false));
        c.g.userData.inside.visible = d < 46;
        const v = 7 * delays.cf[i] * (CARS[i][6] || 1),
          dtc = c.last == null ? 0 : clamp(clock - c.last, 0, 0.3);
        c.g.userData.roll(v * dtc, 0, v < c.v - 0.02 || v < 0.3);
        c.v = v;
        c.last = clock;
        const s = kit.level() !== 0 && d < 26;
        for (const m of c.shadow) m.visible = s;
        const t = chat.get(CAR_KEY[i]);
        if (t) talkers.push({ key: CAR_KEY[i], k: "car", i, x: x - sin(a) * 0.2, y: elevation(x, z) - 0.25, z, say: t.say });
      }
      // 5. Ekip arabaları
      let n = 0;
      for (const o of [me, ...peers])
        for (const c of o.law?.cars || []) {
          const g = police(n);
          if (!g) break;
          n++;
          const own = o === me,
            k = g.new ? 1 : own ? 1 - exp(-dt * 24) : 1 - exp(-dt * 9);
          g.new = false;
          g.g.visible = true;
          g.g.position.x += (c.x - g.g.position.x) * k;
          g.g.position.z += (c.z - g.g.position.z) * k;
          g.g.position.y = elevation(g.g.position.x, g.g.position.z);
          g.g.rotation.y += wrap(-c.a - g.g.rotation.y) * k;
          slope(g.g);
          const slow = (c.v || 0) < (g.v ?? 0) - 0.02;
          g.v = c.v || 0;
          g.g.userData.roll((c.v || 0) * dt, clamp((c.turn || 0) * 0.8, -1, 1), slow || !c.v);
          const beat = time * 7.5,
            on = c.st !== "go";
          g.glow.forEach(([s, m], j) => {
            const f = on ? max(0, sin(beat + j * PI)) ** 0.6 * (sin(beat * 6) > -0.4 ? 1 : 0.35) : 0;
            s.scale.setScalar(0.35 + 1.5 * f);
            s.material.opacity = f;
            m.material.opacity = f * (0.16 + 0.5 * kit.night());
          });
          const near = kit.level() !== 0 && hypot(c.x - eye.x, c.z - eye.z) < 30;
          for (const m of g.shadow) m.visible = near;
        }
      for (; n < patrol.length; n++) if (patrol[n]) ((patrol[n].g.visible = false), (patrol[n].new = true));
      // 6. Oyuncuların hızlı mesajı da başlarının üstünde yazar
      for (const o of all) {
        const key = o === me ? "me" : "o" + o.tag,
          c = chat.get(key);
        // yolcunun sözü bindiği aracın üstünde, sürücünün biraz gerisinde yazar
        const on = o.seat && all.find((q) => q.tag === o.seat && q.ride),
          at = on ? { x: on.x - 0.4 * sin(on.a), z: on.z + 0.4 * cos(on.a) } : o;
        if (c) talkers.push({ key, k: "o", i: o.style, x: at.x, y: groundY(at.x, at.z) + (on ? 0.4 : o.ride ? 0.34 : 0), z: at.z, say: c.say });
      }
      // Yeni başlayan söz: balonda yazan, konuşanın kendi sesiyle duyulur
      for (const p of talkers)
        if (p.say >= 0 && said.get(p.key) !== p.say) {
          said.set(p.key, p.say);
          if (hypot(p.x - eye.x, p.z - eye.z) < 28 && !chat.get(p.key)?.heard) {
            const own = ownVoice(p.say), // hikâye sözü: kendi kaydı, her zaman net duyulur
              [voice, rate] = own ? [own, 1] : p.k === "o" ? [heroVoice(p.i), 1] : voiceOf(p.k, p.i, p.k === "car" ? CARS[p.i][3] : "");
            kit.event({ k: "say", key: p.key, voice, rate, line: p.say, tone: lineTone(p.say), x: p.x, z: p.z, near: p.key === "me" || !!own });
          }
        }
      for (const k of said.keys()) if (!talkers.some((p) => p.key === k && p.say >= 0)) said.delete(k);
      // Konuşanın ağzı sesine göre açılır; ses kapalıysa da sözü bitene kadar oynar.
      for (const h of moving) if (!talkers.some((p) => p.b?.human === h && p.say >= 0)) (h.userData.speak?.(0), moving.delete(h));
      for (const p of talkers)
        if (p.b && p.say >= 0) {
          p.b.human.userData.speak?.(kit.mouth(p.key));
          moving.add(p.b.human);
        }
      stepFx(dt);
    },
    /** Açılışta iki polis ve ekip arabası hazır edilir: olay çıkınca oyun takılmasın. */
    prepare() {
      while (pool.length < 2) {
        const b = build("p", pool.length);
        b.human.visible = false;
        b.seen = -9;
        pool.push(b);
      }
      born = false;
      police(0).g.visible = false;
      born = false;
    },
    /** Boş anda bir kişi kurar: önce yakındakiler. Herkes hazırsa boş döner. */
    stock(me) {
      if (stocked) return null;
      let best = null;
      const look = (key, kind, i, x, z) => {
        const d = hypot(x - me.x, z - me.z);
        if (!bodies.has(key) && (!best || d < best.d)) best = { key, kind, i, d };
      };
      WALKER_KEY.forEach((key, i) => look(key, "w", i, me.x + 4 * i, me.z)); // baştakiler eski mahallede yürür
      CREWS.forEach((c, id) => [0, 1, 2, 3, 4].forEach((j) => look(CREW_KEY[id * 5 + j], "c", id * 5 + j, c.x, c.z)));
      if (!best) return void (stocked = true);
      const b = build(best.kind, best.i);
      b.human.visible = false;
      bodies.set(best.key, b);
      return b.human;
    },
    blood,
    bleed,
    bodies,
    pool,
    traffic,
    patrol,
  };
}
