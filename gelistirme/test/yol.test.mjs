// Yol tarifi: yol sokaktan ayrılmaz, dönüş yönleri doğrudur, izleyen oyuncu hedefe varır
import { findRoute, makeGuide, nextTurn, roadLength } from "../src/route.js";
import { BRIDGE, FAR_ROADS, FAR_END, ROADS, TRAIL, WOODS, onBridge } from "../src/map.js";
let ok = 0, bad = 0;
const T = (n, c, x = "") => { c ? ok++ : bad++; console.log((c ? "PASS " : "FAIL ") + n + " " + x); };
const onRoad = (x, z) => {
  if (onBridge(x, z)) return true;
  if (z > WOODS) return TRAIL.some((p) => Math.hypot(p[0] - x, p[1] - z) < 3.6);
  const Z = z < 300 ? ROADS : FAR_ROADS;
  return ROADS.some((r) => Math.abs(r - x) < 1) || Z.some((r) => Math.abs(r - z) < 1);
};
let off = 0, long = 0, n = 0, worst = 0;
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const spot = () => { const far = rnd() < 0.5; return rnd() < 0.12 ? [...TRAIL[Math.floor(rnd() * TRAIL.length)].slice(0, 2)] : [rnd() * 320 - 160, far ? 590 + rnd() * 215 : rnd() * 320 - 160]; };
for (let k = 0; k < 400; k++) {
  const a = spot(), b = spot(), p = findRoute(...a, ...b);
  n++;
  // ilk ve son adım dışında hep yolda
  for (let i = 2; i < p.length - 1; i++) for (let t = 0; t <= 1; t += 0.1) { const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, z = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t; if (!onRoad(x, z)) off++; }
  const len = roadLength(...a, ...b), d = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (len < d - 0.5) long++;
  worst = Math.max(worst, len - (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])));
}
T("bulunan yollar sokaktan ayrılmıyor", off === 0, n + " yol, " + off + " sapma");
T("yol, kuş uçuşundan kısa çıkmıyor", long === 0);
// yön: kuzeye giderken doğu sağdadır
const yon = (p) => nextTurn(p)?.turn;
T("kuzeye giderken doğuya dönüş sağa", yon(findRoute(0, 150, 100, 0, 0)) === "sağ");
T("kuzeye giderken batıya dönüş sola", yon(findRoute(0, 150, -100, 0, 0)) === "sol");
T("güneye giderken doğuya dönüş sola", yon(findRoute(0, -150, 100, 0, Math.PI)) === "sol");
T("doğuya giderken güneye dönüş sağa", yon(findRoute(-150, 0, 0, 100, Math.PI / 2)) === "sağ");
{
  const p = findRoute(2, 6, 131, 611, 0);
  T("karşıya köprüden gidilir", p.some(([x, z]) => Math.abs(x - BRIDGE.x) < 0.1 && z > 580 && z < 600), JSON.stringify(p));
}
// izleme: her karede ilerleyen oyuncu
for (const [ad, a, b] of [["mahalle içi", [2, 6], [-131, 100]], ["karşı yaka", [2, 6], [131, 736]], ["seyir tepesi", [27, 646], [6, 896]], ["tepeden eve", [6, 896], [-60, 10]]]) {
  const g = makeGuide();
  let [x, z] = a, dir = 0, grow = 0, last = 1e9, s = 0, turns = 0, was = "";
  for (; s < 12000; s++) {
    const p = g.update(x, z, dir, ...b, s / 60), q = g.advice(dir);
    if (q.left > last + 1) grow++;
    last = q.left;
    const w = q.way + (q.d < 22 ? "!" : "");
    if (w !== was && /!/.test(w) && q.way !== "düz") turns++;
    was = w;
    if (Math.hypot(b[0] - x, b[1] - z) < 1) break;
    const t = p[1], d = Math.hypot(t[0] - x, t[1] - z), v = Math.min(0.5, d);
    dir = Math.atan2(t[0] - x, z - t[1]);
    (x += Math.sin(dir) * v), (z -= Math.cos(dir) * v);
  }
  T(ad + ": tarifi izleyen varıyor", s < 12000 && grow === 0, s + " adım, " + turns + " dönüş söylendi, uzama " + grow);
}
{
  const g = makeGuide();
  g.update(0, 0, 0, 0, 160, 0);
  T("ters giderken geri dön der", g.advice(0).way === "geri" && g.advice(Math.PI).way === "düz", JSON.stringify(g.advice(0)));
  // yoldan sapınca yeniden arar
  const once = g.path.length;
  g.update(54, -20, 0, 0, 160, 5);
  T("yoldan çıkınca yeni yol bulur", Math.hypot(g.path[0][0] - 54, g.path[0][1] + 20) < 0.1 && g.path.length >= once, JSON.stringify(g.path));
}
console.log(ok + " geçti, " + bad + " kaldı");
process.exit(bad ? 1 : 0);
