// Takside müşteri: otobandaki dinlenme tesisinde de çıkar, ulaşılabilir ve binip yola çıkar; bütün adreslerin çevresinde müşteri bulunur
import './build.mjs';
const R = await import('./rules.mjs?' + Date.now());
import * as K from '../src/cab.js';
import { world } from '../src/street.js';
const { newPlayer, step, events, forget, fits, setDark, setSky, CARS, PLACES, blocked } = R;
let bad = 0;
const T = (n, c, x = '') => { c || bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + ' ' + x); };
setDark(false); setSky(2);
CARS.splice(0); world().cars = 0;
let clock = 1440 * 7 + 700, far = 0, near = 1e9, max = 0, rides = 0, kacis = 0, sure = 0;
const over = [0, 0];
for (const [name, x0, z0] of PLACES.filter((p) => /^Otoban/.test(p[0]))) for (let r = 0; r < 12; r++) {
  const n = Object.assign(newPlayer(), { b: K.CAB, ride: true, x: x0, z: z0, a: 0, xp: 3, life: 100, hp: 100, cash: 0, style: 14 });
  forget(n); events.length = 0;
  // arabanın sığdığı en yakın yer
  bul: for (let d = 0; d < 30; d++) for (let a = 0; a < 6.3; a += 0.4) { const x = x0 + d * Math.sin(a), z = z0 - d * Math.cos(a); if (fits(x, z, 0, K.CAB, n, [], clock)) { n.x = x; n.z = z; break bul; } }
  n.taksi = { st: 0, t: 0, who: -1, n: r % 4, stars: 0, sum: 0, last: PLACES.findIndex((p) => p[0] === name), back: { b: 1 } };
  let s = 0; while (n.taksi?.st === 0 && s++ < 60 * 60) step(n, [0, 0, 0, 0], [], (clock += 1 / 60));
  if (n.taksi?.st !== 1) { far++; continue; }
  sure = Math.max(sure, s / 60);
  const [x, z, a] = n.taksi.at, d = Math.hypot(x - n.x, z - n.z); near = Math.min(near, d); max = Math.max(max, d);
  if (blocked(x, z, 0.3)) bad++;
  Object.assign(n, { x: x + 3.5 * Math.sin(a), z: z - 3.5 * Math.cos(a), a: a + Math.PI / 2, v: 0 });
  s = 0; while (n.taksi && n.taksi.st < 3 && s++ < 900) step(n, [0, 0, 0, 0], [], (clock += 1 / 60));
  if (n.taksi?.st === 3) { rides++; over[PLACES[n.taksi.to][2] < 3e3 ? 0 : 1]++; } else kacis++;
}
T('dinlenme tesisinde müşteri çıkar', far === 0, 'çıkmayan ' + far + ', en geç ' + sure.toFixed(1) + ' sn');
T('müşteri yakında ama dibinde değil', near >= 15 && max < 130, near.toFixed(0) + '–' + max.toFixed(0) + ' m');
T('müşteri biner', rides === 36 && !kacis, rides + '/36');
T('adresler otobanın ucundan', over[1] > 0 || over[0] > 0, 'kuzey ' + over[0] + ' · Yenişehir ' + over[1]);
process.exit(bad ? 1 : 0);
