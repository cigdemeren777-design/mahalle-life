// Hikâyenin sokağa ve odaya koyduğu kişiler ile arabalar: Kör Nuri, Serkan, Barış'ın sattığı yarış arabası,
// Murat'ın mavisi ve dönme dolabın kabininde oturan Kübra. Nerede duracaklarını story.js söyler; burası yalnızca çizer.
import { Mesh, MeshBasicMaterial, PlaneGeometry } from "./three.module.min.js";

const { sin, cos, abs, PI, hypot, min, max, atan2, exp } = Math;
const wrap = (a) => atan2(sin(a), cos(a));

export function makeTaleView(scene, kit) {
  const { makePerson, makeVehicle, castPlanar, groundY, canvasTex, tools } = kit;
  const { group, box, rbox, ball, rod, bake } = tools;
  const shade = new MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: canvasTex(64, 64, (x) => {
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "#120d18b8");
      g.addColorStop(0.5, "#120d1868");
      g.addColorStop(1, "#120d1800");
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
    }),
  });
  const contact = (g, w, l, y = 0.02) => {
    const m = new Mesh(new PlaneGeometry(w, l), shade);
    m.rotation.x = -PI / 2;
    m.position.y = y;
    m.userData.noShadow = true;
    g.add(m);
    return m;
  };
  /** Parçaları tek gövdede birleştirir; gölge düşürmez. */
  const solid = (g) => {
    bake(g, false);
    return g;
  };
  /** Başa takılanlar başla birlikte döner. Başın ortası gözlerin hizasıdır, yüz eksi z'ye bakar. */
  const onHead = (human, draw) => {
    const g = group(human.userData.rig.head);
    draw(g);
    solid(g);
    g.children[0].userData.noShadow = true;
    return g;
  };

  const makers = {
    nuri() {
      const human = makePerson(scene, 0x5d4a38, false, 4, false, false, false, "", 0xd9d5cc);
      human.scale.set(0.93, 0.94, 0.93);
      onHead(human, (g) => {
        // kara gözlük: yana doğru hafif dönen iki cam, köprü ve saplar
        for (const s of [-1, 1]) {
          const lens = rbox(g, 0x08090b, s * 0.034, 0.0035, -0.103, 0.053, 0.037, 0.012);
          lens.rotation.set(0.06, -s * 0.3, s * 0.05);
          rod(g, 0x15161a, [s * 0.058, 0.012, -0.097], [s * 0.099, 0.006, 0.002], 0.0042);
          // ağarmış kaş ve bıyık
          ball(g, 0xd9d5cc, s * 0.035, 0.031, -0.099, 0.023, 0.0052, 0.0075).rotation.z = -s * 0.16;
          ball(g, 0xc9c4ba, s * 0.0165, -0.0545, -0.1045, 0.0215, 0.0068, 0.0075).rotation.set(0, -s * 0.34, -s * 0.24);
        }
        rod(g, 0x15161a, [-0.012, 0.01, -0.111], [0.012, 0.01, -0.111], 0.0036);
      });
      // baston: otururken dizlerinin arasında, ayakta sağ elinin yanında
      const cane = group(human);
      rod(cane, 0xefece2, [0, 0.02, 0], [0, 0.8, 0], 0.0125);
      rod(cane, 0xc8322a, [0, 0.02, 0], [0, 0.2, 0], 0.0135);
      rod(cane, 0x3a2416, [0, 0.8, 0.03], [0, 0.81, -0.075], 0.017);
      solid(cane);
      // tabure
      const seat = group(scene);
      box(seat, 0x7a4f2c, 0, 0.42, 0, 0.4, 0.05, 0.38);
      for (const u of [-1, 1]) for (const v of [-1, 1]) rod(seat, 0x5d3a20, [u * 0.14, 0.4, v * 0.13], [u * 0.17, 0, v * 0.16], 0.018);
      box(seat, 0x5d3a20, 0, 0.2, 0.15, 0.32, 0.03, 0.02);
      solid(seat);
      contact(seat, 0.9, 0.9, 0.012);
      return {
        human,
        seat,
        name: "NURİ",
        pose(p, t, talk) {
          const { arms, elbows, head } = human.userData.rig;
          if (p.sit) {
            cane.position.set(0, 0, -0.52);
            cane.rotation.set(0.1, 0, 0);
            arms.forEach((q, k) => q.rotation.set(0.72, 0, k ? -0.26 : 0.26));
            elbows.forEach((q, k) => q.rotation.set(0.62, 0, k ? -0.3 : 0.3));
          } else {
            cane.position.set(0.27, 0, -0.27);
            cane.rotation.set(0.06, 0, 0);
            arms[1].rotation.set(0.42, 0, 0);
            elbows[1].rotation.set(0.5, 0, 0);
          }
          // gördüğünü belli etmemek için başı hafif yana ve yukarı dönük
          head.rotation.set((talk ? 0.05 * sin(t * 3.1) : 0) + 0.1, 0.16 * sin(t * 0.5), 0.06 * sin(t * 0.7));
        },
      };
    },
    baris() {
      // dükkândaki hâliyle aynı; elinde makas
      const human = makePerson(scene, "#27517b", false, 5, false, false, false, "", 0);
      const cut = group(human.userData.rig.elbows[1], 0.02, -0.31, -0.06);
      for (const u of [-1, 1]) {
        rod(cut, 0xb3261e, [u * 0.05, 0, 0.1], [u * -0.006, 0, -0.06], 0.012);
        rod(cut, 0xc9d0d6, [u * -0.006, 0, -0.06], [u * 0.022, 0, -0.17], 0.009);
      }
      solid(cut);
      let ph = 0;
      return {
        human,
        name: "BARIŞ",
        pose(p, t, talk, dt) {
          cut.visible = !!p.tool;
          if (p.v > 0.1) {
            ph += dt * 5.6;
            human.userData.walk(ph, p.v, 0, 1, t);
          } else human.userData.act({ pose: p.low ? "comel" : talk ? "rage" : "", time: t });
        },
      };
    },
    serkan() {
      const human = makePerson(scene, 0x565d57, false, 3, false, false, false, "", 0x66190f);
      human.scale.set(0.98, 0.97, 0.98);
      // sakat bacağındaki dizlik
      const brace = group(human.userData.rig.thighs[1]);
      ball(brace, 0xe9e6dd, 0, -0.405, -0.034, 0.1, 0.13, 0.102);
      box(brace, 0x2b3a5a, 0, -0.36, -0.035, 0.205, 0.028, 0.2);
      box(brace, 0x2b3a5a, 0, -0.45, -0.035, 0.195, 0.028, 0.19);
      solid(brace);
      // sandalye ve yanına dayalı koltuk değneği
      const seat = group(scene);
      box(seat, 0x8a5a33, 0, 0.43, 0.02, 0.46, 0.05, 0.46);
      for (const u of [-1, 1]) {
        rod(seat, 0x6d4526, [u * 0.19, 0.42, -0.17], [u * 0.2, 0, -0.19], 0.02);
        rod(seat, 0x6d4526, [u * 0.19, 0, 0.23], [u * 0.19, 1.0, 0.27], 0.02);
      }
      for (const y of [0.66, 0.8, 0.94]) box(seat, 0x8a5a33, 0, y, 0.265, 0.37, 0.055, 0.02);
      const c = group(seat, 0.42, 0, 0.16);
      c.rotation.set(0.1, 0, 0.09);
      for (const u of [-0.05, 0.05]) rod(c, 0xb9bfc6, [u, 0.42, 0], [u * 1.4, 1.26, 0], 0.011);
      rod(c, 0xb9bfc6, [0, 0.02, 0], [0, 0.46, 0], 0.012);
      box(c, 0x1c1e22, 0, 1.28, 0, 0.19, 0.05, 0.05);
      box(c, 0x1c1e22, 0, 0.86, 0, 0.13, 0.026, 0.03);
      ball(c, 0x1c1e22, 0, 0.02, 0, 0.022, 0.022, 0.022);
      // yanındaki sehpada çay ve ilaç poşeti
      const tea = group(seat, -0.52, 0, 0.05);
      box(tea, 0x8a5a33, 0, 0.5, 0, 0.34, 0.03, 0.34);
      for (const u of [-1, 1]) for (const v of [-1, 1]) rod(tea, 0x6d4526, [u * 0.13, 0.49, v * 0.13], [u * 0.13, 0, v * 0.13], 0.014);
      rod(tea, 0xf4f2ec, [-0.06, 0.515, 0.03], [-0.06, 0.523, 0.03], 0.055);
      rod(tea, 0xa53a1a, [-0.06, 0.523, 0.03], [-0.06, 0.6, 0.03], 0.026);
      solid(seat);
      contact(seat, 1.5, 1, 0.012);
      const bag = group(seat, -0.45, 0.515, -0.05);
      box(bag, 0xf7f8f6, 0, 0.075, 0, 0.14, 0.15, 0.08);
      box(bag, 0x1c9a55, 0, 0.08, -0.042, 0.05, 0.014, 0.004);
      box(bag, 0x1c9a55, 0, 0.08, -0.042, 0.014, 0.05, 0.004);
      solid(bag);
      return {
        human,
        seat,
        bag,
        name: "SERKAN",
        pose(p, t, talk) {
          const { arms, elbows, thighs, knees, head } = human.userData.rig;
          if (!p.sit) {
            // 12. bölümde ayakta: ağırlığı sağlam bacağında
            arms.forEach((q, k) => q.rotation.set(0.05 + (talk && k ? 0.3 + 0.12 * sin(t * 2.3) : 0), 0, k ? 0.1 : -0.1));
            elbows.forEach((q, k) => q.rotation.set(talk && k ? 0.8 + 0.1 * sin(t * 1.9) : 0.16, 0, 0));
            head.rotation.set(0.04 * sin(t * 0.8), 0.08 * sin(t * 0.33), 0);
            return;
          }
          thighs[1].rotation.x = 1.34; // uzatılmış bacak
          knees[1].rotation.x = -0.42;
          arms.forEach((q, k) => q.rotation.set(0.5 + (talk && k ? 0.12 * sin(t * 2.3) : 0), 0, k ? 0.06 : -0.06));
          elbows.forEach((q) => q.rotation.set(0.75, 0, 0));
          head.rotation.set(0.05 * sin(t * 0.8) - (talk ? 0 : 0.12), 0.1 * sin(t * 0.33), 0);
        },
      };
    },
  };

  const folk = new Map(),
    cars = new Map();
  let rider = null; // kabindeki Kübra
  /** Bir karede en çok bir yeni model kurulur; kurulduysa true döner. */
  function update({ me, people, parked, bag, sky, dt, eye, lens, chat, partner, gaze, talkers, shadows }) {
    const t = performance.now() / 1e3;
    let made = false;
    for (const f of folk.values()) f.on = false;
    for (const p of people) {
      const far = hypot(p.x - eye.x, p.z - eye.z);
      if (far > 46) continue;
      let f = folk.get(p.id);
      if (!f) {
        if (made) continue;
        made = true;
        f = makers[p.id]();
        f.human.traverse((m) => (m.castShadow = false));
        f.blob = contact(f.human, 1, 0.9);
        f.shadow = castPlanar(f.human);
        f.a = p.a;
        folk.set(p.id, f);
      }
      f.on = true;
      const h = f.human,
        c = chat.get(p.id),
        facing = partner === p.id;
      // otururken gövdesiyle en çok yarım döner
      let a = p.a;
      const look = gaze?.(p.id) || (facing || c ? me : null);
      if (look) a += max(p.sit ? -0.75 : -PI, min(p.sit ? 0.75 : PI, wrap(atan2(look.x - p.x, p.z - look.z) - p.a)));
      f.a += wrap(a - f.a) * (1 - exp(-dt * 6));
      const y = groundY(p.x, p.z);
      h.position.set(p.x, y, p.z);
      h.rotation.y = -f.a;
      h.userData.detail?.((lens ? hypot(p.x - lens.x, p.z - lens.z) : far) < 8);
      h.userData.walk(0, 0, 0, 1, t);
      if (p.sit) h.userData.sit();
      f.pose(p, t, !!c, dt);
      h.visible = !(lens && hypot(p.x - lens.x, p.z - lens.z) < 0.35);
      if (f.seat) {
        f.seat.visible = !!p.sit;
        f.seat.position.set(p.x, y, p.z);
        f.seat.rotation.y = -p.a;
      }
      if (f.bag) f.bag.visible = bag;
      f.blob.visible = !p.sit;
      for (const m of f.shadow) m.visible = shadows && far < 14;
      if (h.visible) talkers.push({ key: p.id, k: "t", i: 0, b: f, x: p.x, y: y - (p.sit ? 0.42 : 0.1), z: p.z, say: c ? c.say : -1, name: hypot(me.x - p.x, me.z - p.z) < 5 ? f.name : "" });
    }
    for (const f of folk.values())
      if (!f.on) {
        f.human.visible = false;
        if (f.seat) f.seat.visible = false;
      }

    for (const c of cars.values()) c.on = false;
    for (const p of parked) {
      const far = hypot(p.x - eye.x, p.z - eye.z);
      if (far > 90) continue;
      let c = cars.get(p.id);
      if (!c) {
        if (made) continue;
        made = true;
        const g = p.id === "araba" ? makeVehicle(scene, 8, kit.gift, true) : makeVehicle(scene, 2, kit.lent, false);
        contact(g, 3, 5.3, 0.036);
        g.traverse((m) => (m.castShadow = false));
        // camın içinde satılık yazısı
        if (p.id === "araba") {
          const sign = new Mesh(
            new PlaneGeometry(0.62, 0.2),
            new MeshBasicMaterial({
              map: canvasTex(256, 84, (x) => {
                x.fillStyle = "#ffd21f";
                x.fillRect(0, 0, 256, 84);
                x.fillStyle = "#17130a";
                x.font = "900 58px Barlow,sans-serif";
                x.textAlign = "center";
                x.fillText("SATILIK", 128, 62, 236);
              }),
            }),
          );
          g.userData.sign = sign;
          sign.position.set(...kit.signAt);
          sign.rotation.set(...kit.signTurn);
          g.add(sign);
        }
        c = { g, shadow: castPlanar(g) };
        cars.set(p.id, c);
      }
      c.on = c.g.visible = true;
      c.g.position.set(p.x, 0, p.z);
      c.g.rotation.y = -p.a;
      if (c.g.userData.sign) c.g.userData.sign.visible = !p.out;
      c.g.userData.far?.(far > 27);
      for (const m of c.shadow) m.visible = shadows && far < 26;
    }
    for (const c of cars.values()) if (!c.on) c.g.visible = false;

    // Dönme dolap: Kübra karşı sırada, tırabzana tutunur
    if (sky) {
      if (!rider && !made) {
        made = true;
        const human = kit.makeKubra(scene);
        human.traverse((m) => (m.castShadow = false));
        rider = { human };
      }
      if (rider) {
        const h = rider.human,
          { arms, elbows, head } = h.userData.rig,
          c = chat.get("k0");
        h.visible = true;
        h.userData.detail?.(true);
        h.position.set(sky.x, sky.y - 1.78, sky.z - 0.36);
        h.rotation.y = PI; // bize bakar
        h.userData.walk(0, 0, 0, 1, t);
        h.userData.sit();
        // iki yana sıkıca tutunur
        arms.forEach((q, k) => q.rotation.set(0.28, 0, k ? 0.62 : -0.62));
        elbows.forEach((q) => q.rotation.set(0.95, 0, 0));
        const peek = max(0, sin(t * 0.45)) ** 3; // arada aşağı bakar, hemen vazgeçer
        head.rotation.set(-0.26 * peek, 0.5 * peek, 0.02 * sin(t * 9) * (0.4 + peek));
        h.userData.sway?.();
        talkers.push({ key: "k0", k: "k", i: 0, b: rider, x: me.x, y: groundY(me.x, me.z), z: me.z, say: c ? c.say : -1, name: "" });
      }
    } else if (rider) rider.human.visible = false;
    return made;
  }
  return { update, folk, cars };
}
