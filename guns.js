// Silahlar ve atış alanının kuralları: şarjör, seri atış, hedefler. Görüntüsü arena.js'tedir.


var GUNS = [
  { name: "Efe 6", price: 150, capacity: 6, delay: 0.39, damage: 2, load: 1.35 },
  { name: "Poyraz 12", price: 450, capacity: 12, delay: 0.17, damage: 1, load: 1.05 },
];
function newRange(n) {
  let t = GUNS[n];
  return {
    id: n,
    gun: t,
    hp: 100,
    ammo: t.capacity,
    target: 1,
    wait: 0,
    loading: 0,
    cover: !1,
    time: 0,
    hurt: 0,
    shots: 0,
    attack: 3.5,
    foe: 0,
    over: "",
    bots: [0, 1, 2].map(() => ({ hp: 6, hit: 0, fall: 0, flash: 0 })),
  };
}
function reloadGun(n) {
  !n.over && !n.loading && n.ammo < n.gun.capacity && (n.loading = n.gun.load);
}
function stepRange(n, t) {
  ((n.time += t), (n.wait = Math.max(0, n.wait - t)), (n.hurt = Math.max(0, n.hurt - t)));
  for (let e of n.bots)
    ((e.flash = Math.max(0, e.flash - t)),
      (e.hit = Math.max(0, e.hit - t)),
      e.hp || (e.fall = Math.min(1, e.fall + t * 2.5)));
  if (
    !n.over &&
    (n.loading && ((n.loading = Math.max(0, n.loading - t)), n.loading || (n.ammo = n.gun.capacity)),
    (n.attack -= t),
    !n.bots[n.foe].hp || n.attack <= 0)
  ) {
    n.bots[n.foe].hp &&
      ((n.bots[n.foe].flash = 0.2), n.cover || ((n.hp -= 25), (n.hurt = 0.28), n.hp || (n.over = "Tur bitti")));
    do n.foe = (n.foe + 1) % 3;
    while (!n.bots[n.foe].hp);
    n.attack = 1.85;
  }
}

export { GUNS, newRange, reloadGun, stepRange };
