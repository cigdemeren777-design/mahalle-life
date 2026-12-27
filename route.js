// Yol tarifi: iki yakanın sokakları, köprü ve orman yolu üzerinden en kısa yol; küçük haritadaki çizgi ve "110 m sonra sağa".
import { BRIDGE, CITY, COUNTRY, FAR_ROADS, NEW_ROADS, NEW_XS, REST, ROADS, TRAIL, wayX } from "./map.js";

const { abs, hypot, atan2, min, max, PI } = Math;
const TURN = 18, // her dönüş bu kadar metre uzunmuş gibi sayılır: eşit yollardan düz olanı seçilir
  OFF = 8; // çizgiden bu kadar uzaklaşınca yol yeniden aranır

/** Yol ağı. nodes: [x, z], links[k]: { to, path, len } — path uçlarla birlikte bütün noktalar */
const nodes = [],
  links = [],
  edges = [];
const at = (x, z) => {
  let k = nodes.findIndex((n) => n[0] === x && n[1] === z);
  if (k < 0) ((k = nodes.length), nodes.push([x, z]), links.push([]));
  return k;
};
const lengthOf = (path) => path.reduce((s, p, i) => (i ? s + hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), 0);
function join(path) {
  const [a, b] = [at(...path[0]), at(...path.at(-1))],
    len = lengthOf(path);
  links[a].push({ to: b, path, len });
  links[b].push({ to: a, path: [...path].reverse(), len });
  edges.push({ a, b, path, len });
}
for (const Z of [ROADS, FAR_ROADS]) {
  for (const x of ROADS) for (let i = 1; i < Z.length; i++) join([[x, Z[i - 1]], [x, Z[i]]]);
  for (const z of Z) for (let i = 1; i < ROADS.length; i++) join([[ROADS[i - 1], z], [ROADS[i], z]]);
}
join([[BRIDGE.x, ROADS.at(-1)], [BRIDGE.x, FAR_ROADS[0]]]);
{
  const s = FAR_ROADS.at(-1),
    // köy yolu orman yolunun bu noktasından ayrılır
    [fx, fz] = COUNTRY[0][0],
    fork = TRAIL.findIndex(([x, z]) => x === fx && z === fz),
    part = (a, b) => TRAIL.slice(a, b).filter(([, z], i) => z > s + 1 && i % 2 === 0).map(([x, z]) => [x, z]);
  join([[TRAIL[0][0], s], ...part(0, fork), [fx, fz]]);
  join([[fx, fz], ...part(fork + 2), [TRAIL.at(-1)[0], s]]);
  // otoban: pistten Yenişehir'in ilk kavşağına; dinlenme tesisine yolun ortasından sapılır
  const mid = (REST.z0 + REST.z1) / 2,
    stretch = (a, b) => Array.from({ length: Math.round((b - a) / 25) + 1 }, (_, i) => a + i * 25).filter((z) => z <= b).map((z) => [wayX(z), z]);
  join([COUNTRY.at(-1).at(-1).slice(0, 2), ...stretch(1400, mid)]);
  join([[wayX(mid), mid], ...stretch(mid + 25, CITY.z0 - 15), [0, NEW_ROADS[0]]]);
  join([[wayX(mid), mid], [-34, mid], [-24, mid - 12]]);
  for (const x of NEW_XS) for (let i = 1; i < NEW_ROADS.length; i++) join([[x, NEW_ROADS[i - 1]], [x, NEW_ROADS[i]]]);
  for (const z of NEW_ROADS) for (let i = 1; i < NEW_XS.length; i++) join([[NEW_XS[i - 1], z], [NEW_XS[i], z]]);
  for (const way of COUNTRY) join(way.filter((_, i) => i % 2 === 0 || i === way.length - 1).map(([x, z]) => [x, z]));
}

/** Bir adresin arabayla durulan yeri: adres yoldan uzaksa önündeki kaldırım kenarı, değilse kendisi. */
export function kerbOf(x, z) {
  const s = snap(x, z);
  return s.d > 7.5 ? { x: s.x + ((x - s.x) / s.d) * 4.6, z: s.z + ((z - s.z) / s.d) * 4.6 } : { x, z };
}

/** Noktanın yol ağındaki yeri: { e: kenar, i: parçanın başı, x, z, d: uzaklık, s: kenarın başından uzaklığı } */
function snap(x, z) {
  let best = null;
  for (const e of edges) {
    let run = 0;
    for (let i = 1; i < e.path.length; i++) {
      const [a, b] = [e.path[i - 1], e.path[i]],
        [dx, dz] = [b[0] - a[0], b[1] - a[1]],
        l = hypot(dx, dz) || 1,
        t = min(1, max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (l * l))),
        [px, pz] = [a[0] + dx * t, a[1] + dz * t],
        d = hypot(px - x, pz - z);
      if (!best || d < best.d) best = { e, i, x: px, z: pz, d, s: run + l * t };
      run += l;
    }
  }
  return best;
}
const wrap = (a) => a - 2 * PI * Math.round(a / (2 * PI));
/** Yönler kuzeyden saat yönünde ölçülür. */
const headingOf = (a, b) => atan2(b[0] - a[0], a[1] - b[1]);

/** Yolu bulur: başlangıçtan hedefe noktalar. a: bakılan yön; geriye dönmek gerekiyorsa biraz uzun sayılır. */
export function findRoute(x, z, tx, tz, a = null) {
  const from = snap(x, z),
    to = snap(tx, tz);
  if (hypot(tx - x, tz - z) < 30) return [[x, z], [tx, tz]];
  // aynı sokaktaysa düz gidilir
  if (from.e === to.e) {
    const p = from.e.path,
      mid = from.s <= to.s ? p.slice(from.i, to.i) : p.slice(to.i, from.i).reverse();
    return clean([[x, z], [from.x, from.z], ...mid, [to.x, to.z], [tx, tz]]);
  }
  // en kısa yol: durum = düğüm + son gidilen yön (dönüş sayılabilsin diye); tam kavşaktan başlarken yön yoktur
  const reverse = (dir) => (a !== null && abs(wrap(dir - a)) > 2 ? 34 : 0);
  const cost = new Map(),
    open = [],
    visit = (k, dir, c, back, path) => {
      const id = k + ":" + (dir === null ? "" : Math.round(dir * 4));
      if ((cost.get(id)?.c ?? 1e9) <= c) return;
      const s = { k, dir, c, back, path };
      (cost.set(id, s), open.push(s));
    };
  const ends = (q) => {
    const p = q.e.path;
    return [[q.e.a, [[q.x, q.z], ...p.slice(0, q.i).reverse()], q.s], [q.e.b, [[q.x, q.z], ...p.slice(q.i)], q.e.len - q.s]];
  };
  for (const [k, path, len] of ends(from)) {
    const first = path.find((p) => hypot(p[0] - path[0][0], p[1] - path[0][1]) > 0.5);
    if (first && len > 0.5) visit(k, headingOf(path.at(-2), path.at(-1)), len + (len > 3 ? reverse(headingOf(path[0], first)) : 0), null, path);
    else visit(k, null, len, null, path);
  }
  const goals = new Map(ends(to).map(([k, path, len]) => [k, [path, len]]));
  let best = null;
  for (; open.length; ) {
    let i = 0;
    for (let k = 1; k < open.length; k++) if (open[k].c < open[i].c) i = k;
    const s = open.splice(i, 1)[0];
    if (best && s.c >= best.c) break;
    if (s.done) continue;
    s.done = true;
    const end = goals.get(s.k);
    if (end) {
      const c = s.c + end[1] + (end[1] > 0.5 && s.dir !== null && abs(wrap(headingOf(end[0].at(-1), end[0].at(-2)) - s.dir)) > 0.6 ? TURN : 0);
      if (!best || c < best.c) best = { c, s, path: [...end[0]].reverse() };
    }
    for (const q of links[s.k]) {
      const out = headingOf(q.path[0], q.path[1]),
        bend = s.dir === null ? 0 : abs(wrap(out - s.dir));
      if (bend > 2.6) continue; // geldiği yoldan geri dönmez
      visit(q.to, headingOf(q.path.at(-2), q.path.at(-1)), s.c + q.len + (bend > 0.6 ? TURN : 0) + (s.dir === null ? reverse(out) : 0), s, q.path);
    }
  }
  if (!best) return [[x, z], [tx, tz]];
  const legs = [best.path];
  for (let s = best.s; s; s = s.back) legs.unshift(s.path);
  return clean([[x, z], ...legs.flat(), [tx, tz]]);
}
/** Üst üste gelen noktaları atar, düz giden parçaları birleştirir. */
function clean(list) {
  const out = [];
  for (const p of list) {
    if (out.length && hypot(p[0] - out.at(-1)[0], p[1] - out.at(-1)[1]) < 0.6) continue;
    if (out.length > 1 && abs(wrap(headingOf(out.at(-2), out.at(-1)) - headingOf(out.at(-1), p))) < 0.02) out.pop();
    out.push(p);
  }
  return out;
}

/** Yolun başından s metre ilerisindeki nokta. */
function along(path, s) {
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]],
      l = hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= l) return [a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l];
    s -= l;
  }
  return path.at(-1);
}
/** İlk gerçek dönüş: { d: uzaklık, turn: "sol" | "sağ" } ya da null. Orman yolunun kıvrımları dönüş sayılmaz. */
export function nextTurn(path) {
  let run = 0;
  const total = lengthOf(path);
  for (let i = 1; i < path.length - 1; i++) {
    run += hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    // yola çıkarken atılan ilk adım ve kapının önündeki son adım söylenmez
    if ((i === 1 && run < 13) || total - run < 13) continue;
    if (path[i][1] > FAR_ROADS.at(-1) + 6 && path[i][1] < CITY.z0) continue;
    const bend = wrap(headingOf(path[i], along(path, min(total, run + 9))) - headingOf(along(path, max(0, run - 9)), path[i]));
    if (abs(bend) > 0.7) return { d: run, turn: bend > 0 ? "sağ" : "sol" };
  }
  return null;
}

/** Oyuncunun izlediği yol. Yoldan sapınca hemen yeni yol aranır; geride kalan parça silinir. */
export function makeGuide() {
  let path = null, // çizilen yol: oyuncudan başlar
    line = null, // aynı yolun sokak üstündeki kalan kısmı; oyuncuyu ona bağlayan parça burada yoktur
    goal = [1e9, 1e9],
    least = 0, // çizgiye en çok bu kadar yaklaşıldı
    wait = 0;
  return {
    get path() {
      return path;
    },
    clear: () => void (path = line = null),
    /** Yolu günceller. now: saniye */
    update(x, z, a, tx, tz, now) {
      const moved = hypot(tx - goal[0], tz - goal[1]);
      if (path && (moved < 2.5 || (now < wait && moved < 40))) {
        // çizginin oyuncuya en yakın yeri; geçilen kısım düşer
        let best = null,
          run = 0;
        for (let i = 1; i < line.length && run < 90; i++) {
          const [p, q] = [line[i - 1], line[i]],
            l = hypot(q[0] - p[0], q[1] - p[1]) || 1,
            t = min(1, max(0, ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / (l * l))),
            c = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t],
            d = hypot(c[0] - x, c[1] - z);
          // köşede iki parça da yakındır: ilerideki, belirgin biçimde yakınsa seçilir
          if (!best || d < best.d - 0.4) best = { d, i, c };
          run += l;
        }
        if (best) {
          least = min(least, best.d);
          if (best.d < max(OFF, least + 4) || now < wait) {
            line = [best.c, ...line.slice(best.i)];
            path = [[x, z], ...line];
            while (path.length > 2 && hypot(path[1][0] - x, path[1][1] - z) < 0.6) path.splice(1, 1);
            return path;
          }
        } else if (now < wait) return path;
      }
      ((goal = [tx, tz]), (wait = now + 0.5));
      path = findRoute(x, z, tx, tz, a);
      line = path.length > 2 ? path.slice(1) : path;
      least = hypot(line[0][0] - x, line[0][1] - z);
      return path;
    },
    /** Yol tarifi: { d, way: "sol" | "sağ" | "geri" | "düz", left: kalan yol } */
    advice(a) {
      if (!path || path.length < 2) return null;
      const left = lengthOf(path),
        ahead = along(path, min(left, 12)),
        turn = nextTurn(path);
      if (left > 40 && abs(wrap(headingOf(path[0], ahead) - a)) > 2.3) return { way: "geri", d: 0, left };
      return turn ? { way: turn.turn, d: turn.d, left } : { way: "düz", d: left, left };
    },
  };
}
/** Hedefe yoldan kaç metre var? */
export const roadLength = (x, z, tx, tz) => lengthOf(findRoute(x, z, tx, tz));
