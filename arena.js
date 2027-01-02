// Kartal Silah'ın atış alanı: sahnesi, düğmeleri ve döngüsü.
import { BoxGeometry, Color, DirectionalLight, HemisphereLight, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, Vector3 } from "./three.module.min.js";
import { COATS } from "./closet.js";
import { newRange, reloadGun, stepRange } from "./guns.js";
import { shootGun, group, box, bake, gunSound } from "./kit.js";
import { disposeTree } from "./rides.js";
import { makeShooter } from "./people.js";

function startRange(n, t, e, i) {
  let r = new Scene(),
    s = new PerspectiveCamera(46, 1, 0.05, 45);
  ((r.background = new Color(2570826)), r.add(new HemisphereLight(16773850, 9017773, 2)));
  let o = new DirectionalLight(16767917, 2.6);
  (o.position.set(-4, 8, 4), r.add(o));
  let a = group(r);
  (box(a, 4740962, 0, -0.08, -4, 19, 0.15, 20),
    box(a, 1780024, 0, 3, -10, 18, 7, 0.25),
    box(a, 1319728, 0, 5.5, -4, 18, 0.2, 18));
  for (let T = -8; T <= 8; T++)
    (box(a, 3163219, T, 2.65, -9.8, 0.958, 5.55, 0.09), box(a, 2438725, T, 0.002, -4, 0.015, 0.005, 17));
  for (let T of [-1, 1]) {
    box(a, 2767170, T * 8, 2, -4, 0.2, 9, 18);
    for (let E = -9; E < 3; E += 2)
      (box(a, 15514182, T * 4, 0.009, E, 0.07, 0.01, 1), box(a, 9487823, T * 7.8, 2, E, 0.09, 4, 0.11));
  }
  for (let T = -1; T <= 1; T++) {
    let E = T * 2.85;
    box(a, 1385263, E, 1.7, -9.68, 2.54, 3.3, 0.16);
    for (let w of [0.2, 3.38]) box(a, 16756546, E, w, -9.55, 2.55, 0.07, 0.04);
    for (let w of [-1, 1]) box(a, 7573653, E + 1.26 * w, 1.79, -9.55, 0.059, 3.15, 0.05);
    (box(a, 16773308, E, 3.73, -9.55, 1.56, 0.11, 0.1),
      box(a, 3754070, E, 0.32, -5.53, 2.34, 0.64, 0.56),
      box(a, 15377464, E, 0.64, -5.53, 2.36, 0.035, 0.58));
    for (let w = -4; w < 5; w++) box(a, 1450284, E + w * 0.25, 0.27, -5.23, 0.1, 0.44, 0.022).rotation.z = -0.38;
  }
  (box(a, 2505800, 0, 0.49, -1.04, 6, 0.98, 0.3), box(a, 16035393, 0, 0.988, -1.04, 6, 0.024, 0.34), bake(a, !1));
  let l = makeShooter(r, COATS[t.coat] || 2324090, t.style || 0, t.gun),
    c = [0, 1, 2].map((T) => makeShooter(r, [12931127, 15052354, 10302761][T], T + 2, 0)),
    h = new Mesh(
      new BoxGeometry(0.017, 0.017, 1),
      new MeshBasicMaterial({ color: 16770979, transparent: !0, depthWrite: !1 }),
    );
  r.add(h);
  let u = new Vector3(),
    f = new Vector3(),
    p = 1,
    g = document.createElement("section");
  ((g.id = "range"),
    (g.innerHTML =
      '<header><b></b><button id="quitRange">Çık</button></header><output></output><div class="targets"></div><footer><button id="duck">Siper</button><button id="refill">Doldur</button><button class="primary" id="shoot">Ateş</button></footer>'),
    document.body.append(g));
  let x = (T) => g.querySelector(T),
    m = c.map((T, E) => {
      let w = document.createElement("button");
      return (
        (w.ariaLabel = "Rakip " + (E + 1)),
        x(".targets").append(w),
        (w.onclick = () => {
          d.bots[E].hp && (d.target = E);
        }),
        w
      );
    }),
    d = newRange(t.gun),
    M = 0,
    y = 0;
  ((x("#quitRange").onclick = () => {
    (g.remove(), disposeTree(r), i());
  }),
    (x("#duck").onclick = () => {
      d.cover = !d.cover;
    }),
    (x("#refill").onclick = () => reloadGun(d)),
    (x("#shoot").onclick = () => {
      if (d.over) {
        ((d = newRange(t.gun)), (M = 0), (y = 0));
        return;
      }
      let T = d.target;
      shootGun(d) && ((p = T), (y = 1), gunSound(e, !1));
    }));
  let _ = new Vector3();
  return (T) => {
    if (document.hidden) return;
    let E = d.time,
      w = d.attack;
    (stepRange(d, T),
      d.over === "Kazandın" &&
        !d.prize &&
        ((t.wins = (t.wins || 0) + 1),
        t.wonAt === t.xp
          ? (d.prize = "Kazandın · Yeni ödül için bir teslimat yap")
          : ((t.wonAt = t.xp), (t.cash += 50), (d.prize = "Kazandın · +50 ₺"))),
      w <= T && d.attack > w && !d.over && gunSound(e, !0),
      (y = Math.max(0, y - T * 3)),
      (M += ((d.cover ? 1 : 0) - M) * Math.min(1, T * 13)));
    let R = innerWidth / innerHeight;
    ((s.aspect = R),
      s.position.set(0.3, 1.84 + 0.06 * y, 2.5 + Math.max(0, 7 / R - 6)),
      s.lookAt(0, 1.31, -6),
      s.updateProjectionMatrix(),
      s.updateMatrixWorld());
    let v = (B) => (B - 1) * 2.85 + 0.49 * Math.sin(d.time * 1.64 + B),
      b = y > 0.3 ? p : d.target;
    ((h.visible = y > 0.38),
      h.visible &&
        (u.set(-0.43, 1.49, -0.75),
        f.set(v(p), 1.35, -6.8),
        h.position.lerpVectors(u, f, 0.5),
        h.lookAt(f),
        (h.scale.z = u.distanceTo(f)),
        (h.material.opacity = y * 0.83)),
      l(
        E,
        -0.62,
        0,
        Math.atan2(0.62 + v(b), 6.8),
        y,
        Math.sin((Math.PI * d.loading) / d.gun.load),
        M,
        d.hurt * 3,
        0,
        0,
      ),
      c.forEach((B, L) => {
        let D = d.bots[L],
          k = v(L);
        (B(E, k, -6.8, Math.PI - Math.atan2(k + 0.62, 6.8), D.flash * 5, 0, 0, D.hit * 4, D.fall, D.hp ? 1 : 0),
          _.set(k, 2.2, -6.8).project(s));
        let V = m[L];
        ((V.hidden = !D.hp),
          (V.style.left = 50 + _.x * 50 + "%"),
          (V.style.top = 50 - _.y * 50 + "%"),
          (V.className = (d.target === L ? "locked " : "") + (d.foe === L && d.attack < 0.92 ? "danger" : "")),
          (V.textContent = (D.hit ? "✦ " : d.target === L ? "◎ " : "") + D.hp + "/6"));
      }));
    let P = d.attack < 0.92;
    ((x("b").textContent = "Can " + d.hp + "  ·  " + d.gun.name + "  ·  " + d.ammo + "/" + d.gun.capacity),
      (x("output").textContent =
        d.prize ||
        d.over ||
        (d.loading
          ? "Dolduruluyor…"
          : d.cover
            ? "Siperdesin"
            : P
              ? "Siper al!"
              : d.ammo
                ? d.time < 4
                  ? "Hedefe dokun veya ateş et"
                  : "Rakip " + d.bots.filter((B) => B.hp).length + "/3"
                : "Şarjörü doldur")),
      (x("#shoot").textContent = d.over ? "Tekrar" : "Ateş"),
      (x("#shoot").disabled = !d.over && (d.cover || !!d.loading)),
      (x("#duck").textContent = d.cover ? "Doğrul" : "Siper"),
      (x("#duck").disabled = !!d.over),
      (x("#refill").disabled = !!d.over || !!d.loading || d.ammo === d.gun.capacity),
      g.classList.toggle("hit", d.hurt > 0),
      n.render(r, s));
  };
}

export { startRange };
