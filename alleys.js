// Ara sokakların görüntüsü: zemin, duvar yazıları, eşyalar, park etmiş motorlar, ampuller, çamaşırlar.
// Yerler ve çarpışma kuralları game.js'teki ALLEYS ve ALLEY_PROPS listelerinden gelir.
import { AdditiveBlending, CircleGeometry, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry } from "./three.module.min.js";
import { block, flatVehicle, glows, tint, tube } from "./city.js";

const { PI, hypot, sin, cos } = Math;
const WOOD = 0x8d6740,
  DARK = 0x23262b;
const TAGS = [
  ["KÖR NURİ", "35", "BURASI BİZİM"],
  ["DEMİRCİLER", "ÖRS", "GECE KUŞLARI"],
  ["KEDİLİ", "MİYAV", "TAYFA 07"],
  ["TEKELCİLER", "HIRT", "SON DURAK"],
  ["SANAYİ", "1.VİTES", "GAZ KESMEZ"],
];
const INK = ["#e23b2e", "#28a3d8", "#f0b429", "#46b26b", "#d85ab0", "#f2efe6"];

export function makeAlleys(scene, kit) {
  const { ALLEYS, ALLEY_PROPS, CREWS, LAMPS, makeVehicle, paintMat, mergeGeometries, canvasTex } = kit;
  const mat = new MeshLambertMaterial({ vertexColors: true });
  // Zemin lekeleri: yağ, su izi, ızgara
  const dirt = new MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: canvasTex(1024, 340, (x) => {
      x.fillStyle = "#14110e70";
      x.fillRect(0, 0, 1024, 340);
      for (let i = 0; i < 46; i++) {
        const u = (i * 379) % 1024,
          v = (i * 157) % 340,
          r = 18 + ((i * 53) % 62),
          g = x.createRadialGradient(u, v, 0, u, v, r);
        g.addColorStop(0, i % 4 ? "#0a080a66" : "#00000090");
        g.addColorStop(1, "#0a080a00");
        x.fillStyle = g;
        x.fillRect(u - r, v - r, 2 * r, 2 * r);
      }
      x.strokeStyle = "#0000005c";
      x.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        x.beginPath();
        x.moveTo(i * 160, 0);
        x.lineTo(i * 160 + 14 * sin(i * 3), 340);
        x.stroke();
      }
      for (const u of [240, 700]) {
        x.fillStyle = "#050506c0";
        x.fillRect(u, 160, 24, 20);
        x.fillStyle = "#6f7175";
        for (let k = 0; k < 5; k++) x.fillRect(u + 2 + k * 4.4, 162, 1.6, 16);
      }
    }),
  });
  const glow = canvasTex(64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#ffc070d0");
    g.addColorStop(0.5, "#ff9a4040");
    g.addColorStop(1, "#ff8a3000");
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
  });
  /** Bir ara sokağın üç duvar yazısı tek dokuda. */
  const paint = (list, n) =>
    canvasTex(1024, 256, (x) => {
      list.forEach((word, k) => {
        x.save();
        x.translate(170 + k * 341, 132);
        x.rotate((k - 1) * 0.05 - 0.03);
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.lineJoin = "round";
        let size = 128;
        do x.font = "italic 900 " + (size -= 6) + "px Impact, 'Arial Black', sans-serif";
        while (x.measureText(word).width > 292 && size > 30);
        const a = INK[(n * 2 + k) % 6],
          b = INK[(n * 2 + k + 3) % 6];
        for (let i = 0; i < 5; i++) {
          const g = x.createRadialGradient(i * 60 - 120, 10 * sin(i * 2), 2, i * 60 - 120, 10 * sin(i * 2), 62);
          g.addColorStop(0, b + "80");
          g.addColorStop(1, b + "00");
          x.fillStyle = g;
          x.fillRect(-168, -110, 336, 220);
        }
        x.strokeStyle = "#15131a";
        x.lineWidth = size * 0.2;
        x.strokeText(word, 0, 0);
        x.strokeStyle = "#fffaf0";
        x.lineWidth = size * 0.09;
        x.strokeText(word, 0, 0);
        x.fillStyle = a;
        x.fillText(word, 0, 0);
        // akan boya
        x.fillStyle = a + "c0";
        for (let i = 0; i < 6; i++) x.fillRect(-120 + i * 47, size * 0.3, 4, 14 + ((i * 29) % 40));
        x.restore();
      });
    });

  const list = ALLEYS.map(([F, O], n) => {
    const g = new Object3D(),
      z0 = O + 12.7,
      z1 = O + 25.3,
      crew = CREWS.find((c) => c.alley === n),
      cx = crew.x,
      cz = crew.z,
      parts = [],
      bikes = [],
      add = (q, x = 0, y = 0, z = 0, a = 0) => parts.push(q.rotateY(a).translate(x, y, z));
    // --- eşyalar ---
    for (const [kind, x, z, a = 0, t, color] of ALLEY_PROPS[n]) {
      if (kind === "bike") {
        const q = flatVehicle(makeVehicle, paintMat, mergeGeometries, t, color).clone();
        bikes.push(q.rotateZ(0.13).rotateY(-a).translate(x, 0.13, z));
      } else if (kind === "crates")
        for (const [u, v, w, r] of [[0, 0, 0, 0], [0.05, 0.42, 0.02, 0.3], [-0.62, 0, 0.1, 0.2]])
          for (let k = 0; k < 3; k++) {
            const c = [0xc4542c, 0x2c6ea8, 0xd5a12c][(n + (v ? 1 : 0) + (u < -0.3 ? 2 : 0)) % 3];
            add(block(0.56, 0.1, 0.4, 0, 0.07 + k * 0.13, 0, c), x + u, 0.12 + v, z + w, r);
            if (!k) for (const s of [-1, 1]) add(block(0.04, 0.38, 0.4, s * 0.26, 0.2, 0, c), x + u, 0.12 + v, z + w, r);
          }
      else if (kind === "bin") {
        const c = n % 2 ? 0x2f6b46 : 0x34506b;
        add(block(1.7, 0.92, 0.86, 0, 0.62, 0, c), x, 0.12, z);
        add(block(1.78, 0.07, 0.94, 0, 1.12, 0.02, 0x1d2226), x, 0.12, z);
        for (const s of [-0.7, -0.25, 0.25, 0.7]) add(block(0.07, 0.86, 0.9, s, 0.62, 0, 0x22303a), x, 0.12, z);
        for (const s of [-0.7, 0.7]) add(tube(0.09, 0.14, s, 0.1, 0.3, DARK, 7), x, 0.12, z);
        // yanında çöp torbaları
        for (const [u, w, r] of [[1.25, 0.05, 0.27], [1.55, 0.25, 0.21]]) add(tint(kit.blob().scale(r, r * 0.95, r), 0x18191d), x + u, 0.12 + r * 0.85, z + w);
      } else if (kind === "tyres") for (let k = 0; k < 4; k++) add(tint(kit.ring(0.27, 0.095).rotateX(PI / 2), 0x1b1c1f), x + 0.03 * sin(k * 3), 0.22 + k * 0.18, z);
      else if (kind === "pallet") {
        for (let k = 0; k < 6; k++) (add(block(0.13, 1.1, 0.03, -0.45 + k * 0.18, 0.56, 0, WOOD).rotateX(-0.17), x, 0.12, z), k % 3 || add(block(1.05, 0.12, 0.05, 0, 0.12 + k * 0.28, 0.05, 0x6d4e30).rotateX(-0.17), x, 0.12, z));
      } else if (kind === "ors") {
        // kütüğün üstünde demirci örsü; dirsekler iki yanına konur
        add(tube(0.29, 0.66, 0, 0.33, 0, 0x5a4028, 12), x, 0.12, z);
        for (const y of [0.1, 0.55]) add(tube(0.302, 0.045, 0, y, 0, 0x2b2d30, 12), x, 0.12, z);
        add(block(0.3, 0.08, 0.36, 0, 0.7, 0, 0x33363b), x, 0.12, z);
        add(block(0.17, 0.14, 0.2, 0, 0.8, 0, 0x3b3f45), x, 0.12, z);
        add(block(0.42, 0.13, 0.5, 0, 0.93, 0, 0x4a4f56), x, 0.12, z);
        add(block(0.42, 0.012, 0.5, 0, 1.0, 0, 0x8b9299), x, 0.12, z);
        add(tint(new CircleGeometry(0.075, 4), 0x4a4f56).rotateX(-PI / 2).translate(0, 0.995, -0.3), x, 0.12, z);
      } else if (kind === "seat") {
        // tayfanın oturduğu ters kasalar
        const c = kind === "seat" && a > 0 ? 0x2d6da3 : 0xb8482a;
        add(block(0.46, 0.44, 0.4, 0, 0.22, 0, c), x, 0.12, z);
        add(block(0.48, 0.035, 0.42, 0, 0.44, 0, 0xd9cfba), x, 0.12, z);
      }
    }
    // --- duvarlar: yağmur borusu, klima, kablo, ip ve çamaşır ---
    for (const [z, s] of [[z0 + 0.06, 1], [z1 - 0.06, -1]]) {
      for (const x of [F + 7.6, F + 19.2, F + 30.6]) add(tube(0.06, 6.6, x, 3.35, z + s * 0.08, 0x6b6357, 6));
      for (const [x, y] of [[F + 12.5, 3.3], [F + 24.4, 6.2], [F + 28.2, 3.4]]) {
        add(block(0.86, 0.6, 0.36, x + s, y, z + s * 0.24, 0xd9d7cf));
        add(tint(kit.ring(0.2, 0.025), 0x55585c).translate(x + s - 0.12, y, z + s * 0.43));
      }
      for (const x of [F + 10.5, F + 22]) (add(block(1.1, 2.2, 0.06, x, 1.22, z + s * 0.02, 0x4f5a4a)), add(block(1.3, 0.08, 0.5, x, 2.5, z + s * 0.2, 0x7d3b2b)), add(tube(0.03, 0.12, x + 0.38, 1.2, z + s * 0.08, 0xd8b24a)));
    }
    const line = (x, y, c, sag = 0.35) => {
      for (let k = 0; k < 8; k++) {
        const p = (q) => [z0 + ((z1 - z0) * q) / 8, y - sag * sin((PI * q) / 8)],
          [a, b] = p(k),
          [d, e] = p(k + 1);
        add(block(0.02, 0.02, hypot(d - a, e - b) + 0.01, 0, 0, 0, c).rotateX(-Math.atan2(e - b, d - a)), x, (b + e) / 2, (a + d) / 2);
      }
    };
    for (const [x, y] of [[F + 11, 5.6], [F + 29, 5.1]]) {
      line(x, y, 0xd8d2c4);
      for (let k = 0; k < 6; k++) {
        const z = z0 + 1.6 + k * 1.75,
          h = 0.55 + ((k * 7 + n) % 4) * 0.16,
          drop = 0.35 * sin((PI * (z - z0)) / (z1 - z0));
        add(block(0.02, h, 0.5 + ((k * 3) % 3) * 0.16, x, y - drop - h / 2, z, [0xf3efe6, 0xc2452f, 0x3f79ab, 0xe5b94a, 0x5c8f62, 0xdcdfe4][(k + n) % 6]));
      }
    }
    // "TAYFA 07" yazısının önü: damlayan taze boya ve baston ucunun bıraktığı yuvarlak izler
    if (n === 2) {
      const w = cx + 8.4;
      // yazının altında sıvalı duvar
      const disc = (r, x, z, hex) => tint(new CircleGeometry(r, 12).rotateX(-PI / 2).translate(x, 0, z), hex);
      (add(block(5.2, 2.9, 0.03, w, 1.45, z0 + 0.012, 0xcdbf9f)), add(block(5.2, 0.34, 0.05, w, 0.17, z0 + 0.014, 0x8d8069)));
      for (let k = 0; k < 7; k++) add(disc(0.045 + (k % 3) * 0.028, w - 1.1 + k * 0.37, z0 + 0.22 + (k % 2) * 0.16, 0xe03426), 0, 0.128, 0);
      for (let k = 0; k < 9; k++) add(disc(0.055, w + 1.3 - k * 0.42, z0 + 0.72 + (k % 2) * 0.3 + k * 0.05, 0xd43325), 0, 0.128, 0);
    }
    // --- tayfanın üstünde ampul dizisi ---
    const bulbs = [];
    line(cx - 2.6, 3.9, 0x1c1c1e, 0.7);
    line(cx + 2.8, 3.9, 0x1c1c1e, 0.7);
    for (const x of [cx - 2.6, cx + 2.8])
      for (let k = 0; k < 7; k++) {
        const z = z0 + 0.9 + k * 1.8,
          y = 3.84 - 0.7 * sin((PI * (z - z0)) / (z1 - z0));
        bulbs.push([x, y - 0.1, z, 0.42]);
        add(tint(kit.blob().scale(0.055, 0.075, 0.055), 0xffe0a0), x, y - 0.1, z);
      }
    // geçidin ağzında asılı sokak lambaları (direk geçidi kapatmasın diye tele asılı)
    for (const [x, z, dx, , hung] of LAMPS)
      if (hung && Math.abs(z - O - 19) < 1 && x > F - 4 && x < F + 42) {
        const wall = x < F + 19 ? F : F + 38;
        for (const e of [z0 - 0.4, z1 + 0.4]) {
          const u = x + dx - wall,
            w = z - e,
            l = hypot(u, w);
          add(block(0.025, 0.025, l, 0, 0, 0, 0x2a2c30).rotateY(Math.atan2(u, w)), wall + u / 2, 6.18, e + w / 2);
        }
        add(block(0.74, 0.14, 0.3, x + dx, 6.1, z, 0x3a3f45));
      }
    const props = new Mesh(mergeGeometries(parts), mat),
      parked = new Mesh(mergeGeometries(bikes), paintMat);
    props.castShadow = parked.castShadow = true;
    props.receiveShadow = true;
    // --- yazılar: geçidin iki başındaki sağır duvarlarda, biri de tayfanın arkasında ---
    const spots = [[0, F + 3.5, z0 + 0.02, 0], [1, F + 34.5, z1 - 0.02, PI], [1, F + 3.7, z1 - 0.02, PI], [0, F + 34.3, z0 + 0.02, 0], [2, cx + (cx > F + 19 ? -8.4 : 8.4), z0 + 0.03, 0]];
    const tags = spots.map(([k, x, z, r]) => {
      const q = new PlaneGeometry(k === 2 ? 3.4 : 5.4, k === 2 ? 1.5 : 2.4),
        uv = q.attributes.uv;
      for (let i = 0; i < 4; i++) uv.setX(i, (k + uv.getX(i)) / 3);
      return q.rotateY(r).translate(x, k === 2 ? 1.75 : 1.65, k === 2 && n === 2 ? z + 0.02 : z);
    });
    const art = new Mesh(mergeGeometries(tags), new MeshLambertMaterial({ map: paint(TAGS[n], n), transparent: true, depthWrite: false, emissive: 0x111111, polygonOffset: true, polygonOffsetFactor: -2 }));
    const floor = new Mesh(new PlaneGeometry(38, 12.6), dirt);
    floor.rotation.x = -PI / 2;
    floor.position.set(F + 19, 0.13, O + 19);
    floor.renderOrder = 1;
    const light = glows(scene, bulbs, 0xffb765),
      pool = new Mesh(new PlaneGeometry(15, 12), new MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, blending: AdditiveBlending }));
    pool.rotation.x = -PI / 2;
    pool.position.set(cx, 0.14, cz + 1.5);
    g.add(props, parked, art, floor, pool);
    scene.add(g);
    return { g, light, pool, x: F + 19, z: O + 19 };
  });
  return (x, z, night, inside) => {
    for (const c of list) {
      // yalnızca geçidin hizasına yaklaşınca çizilir
      const dx = Math.abs(c.x - x),
        on = !inside && hypot(dx, c.z - z) < 58 && Math.abs(c.z - z) < 10 + Math.max(0, dx - 14) * 0.8;
      c.g.visible = on;
      c.light.visible = on && night > 0.05;
      c.light.material.uniforms.power.value = night;
      c.pool.visible = on && night > 0.05;
      c.pool.material.opacity = 0.3 * night;
    }
  };
}
