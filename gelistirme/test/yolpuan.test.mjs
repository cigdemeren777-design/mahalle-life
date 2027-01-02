import { newRun, stepRun, cleanRun } from "../src/makas.js";
let ok = 0, bad = 0;
const t = (n, c) => (c ? ok++ : (bad++, console.log("HATA", n)));
const go = (cars, { v = 40, lift = 0, sec = 3, a = 0, n = { ride: true, x: 0, z: 0, a, v, lift } } = {}) => {
  const s = newRun(), out = [];
  for (let i = 0; i < sec * 60; i++) {
    n.z -= Math.cos(n.a) * v / 60; n.x += Math.sin(n.a) * v / 60;
    stepRun(s, n, cars.filter((c) => Math.abs(c[2] - n.z) < 16 && Math.abs(c[1] - n.x) < 16), 0.36);
    out.push(...s.out.splice(0));
  }
  return { s, n, out };
};
const car = (id, x, z, a = 0) => [id, x, z, a, [0.86, 2.08]];
let r = go([car(1, 2.3, -60)]);
t("yakın geçiş", r.out.length === 1 && r.out[0].k === "yakin" && r.s.k === 2);
r = go([car(1, 1.7, -60)]); t("çılgın", r.out[0]?.k === "makas");
r = go([car(1, 1.9, -60), car(2, -1.9, -70)]); t("iki aracın arası", r.out.map((e) => e.k).join() === "makas,ara" && r.s.k === 3);
r = go([car(1, 4.2, -60)]); t("uzaktan geçiş sayılmaz", !r.out.length);
r = go([car(1, 2, -60)], { v: 9 , sec: 9}); t("yavaşken sayılmaz", !r.out.length && r.s.p === 0);
r = go([car(1, 60, 1.8, 1.5708)], { a: Math.PI / 2, n: { ride: true, x: 0, z: 0, a: Math.PI / 2, v: 40, lift: 0 } }); t("doğuya giderken", r.out.length === 1);
r = go([], { lift: 0.66, sec: 3 }); t("teker sürerken", r.s.now === 38 && Math.floor(r.s.lift) === 119 || r.s.lift > 118);
r.n.lift = 0; stepRun(r.s, r.n, [], 0.36); t("teker biter", r.s.out[0].k === "teker" && r.s.out[0].d === 38 && r.n.rek.m >= 118 && r.n.rek.d === 38);
const p = r.s.p; r.s.out.length = 0; r.n.v = 0; stepRun(r.s, r.n, [], 0.36);
t("çarpınca sıfır", r.s.p === 0 && r.s.k === 1 && r.s.out[0].crash && r.n.rek.p === Math.floor(p));
r = go([car(1, 2, -60)], { sec: 8 }); t("kombo söner", r.s.k === 1);
r = go([], { sec: 5 }); r.n.v = 0.4 * 6; for (let i = 0; i < 400; i++) stepRun(r.s, r.n, [], 0.36); t("durunca kapanır", r.s.p === 0 && r.s.out.some((e) => e.k === "bitti" && !e.crash));
const n = { rek: { p: -3, k: 99, m: 12, d: "x", q: 1 } }; cleanRun(n); t("kayıt temizliği", JSON.stringify(n.rek) === '{"k":10,"m":12}');
const o = {}; cleanRun(o); t("eski kayıt", !("rek" in o)); const b = { rek: 5 }; cleanRun(b); t("bozuk", !("rek" in b));
console.log(`yolpuan ${ok}/${ok + bad}`); process.exit(bad ? 1 : 0);
