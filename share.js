// Arkadaşlarla oynarken sokak durumunun kısa biçimi. Gelen her şey başka bir oyuncunun
// tarayıcısından gelir; bu yüzden okurken tür, sınır ve sayı denetlenir.
import { MOVES } from "./street.js";
import { LINE_COUNT } from "./talk.js";
import { marks } from "./tactics.js";

const KIND = ["w", "c", "z", "p"],
  STATE = ["calm", "fight", "flee", "shout", "watch", "back", "cop", "leave"],
  // Yenileri sona eklenir: eski sürümdeki arkadaş bilmediğini boş sayar.
  POSE = ["", "film", "cuff", "aim", "duck", "peek", "look", "point", "lean", "dash"],
  MARK = ["", "?", "!"],
  MOVE = ["", ...Object.keys(MOVES)];
const { max } = Math;
const r2 = (v) => Math.round(v * 100) / 100;

/** Duruş, baş üstü işareti ve fener tek sayıda gider: duruş + 32·işaret + 128·fener */
const bearing = (a) => max(0, POSE.indexOf(a.pose)) + 32 * max(0, MARK.indexOf(marks.get(a.k + a.i)?.m)) + (a.torch ? 128 : 0);

/** Kendi durumumuzu gönderilecek nesneye ekler. */
export function packStreet(s, me) {
  const f = me.f,
    l = me.law;
  if (f && (f.calm < 600 || f.mt || f.g || f.down))
    s.f = [MOVE.indexOf(f.mv), f.mt, f.md, f.g ? 1 : 0, f.hit, f.hd, f.hs, f.down, f.dd, f.fall || 1, f.calm < 240 ? 1 : 0].map(Math.round);
  if (me.mob?.length)
    s.mob = me.mob
      .slice(0, 14)
      .map((a) => [
        KIND.indexOf(a.k),
        a.i,
        r2(a.x),
        r2(a.z),
        r2(Math.atan2(Math.sin(a.a), Math.cos(a.a))),
        STATE.indexOf(a.st),
        a.mt ? MOVE.indexOf(a.mv) : 0,
        Math.round(a.mt),
        a.md,
        Math.round(a.hit),
        a.hd,
        a.hs,
        a.down,
        a.dd,
        Math.round(a.hp),
        a.sayT > 0 ? a.say : -1,
        bearing(a),
        Math.min(9999, a.t),
      ]);
  if (l?.cars.length || l?.res > 0)
    s.law = [l.res > 0 ? 1 : 0, l.cars.slice(0, 2).map((c) => [r2(c.x), r2(c.z), r2(c.a), r2(c.roll || 0), c.st === "go" ? 1 : 0, r2(c.turn || 0)])];
}

/** Başka oyuncudan gelen veriyi denetleyip o nesnesine yazar. */
export function readStreet(o, d) {
  const num = (v, m, k = 0) => (Number.isFinite(v) ? Math.max(-m, Math.min(m, v)) : k),
    int = (v, m) => (Number.isInteger(v) && v >= 0 && v <= m ? v : 0),
    sign = (v) => (v === -1 ? -1 : 1);
  if (Array.isArray(d.f) && d.f.length === 11) {
    const f = d.f;
    o.f = { mv: MOVE[int(f[0], MOVE.length - 1)], mt: int(f[1], 60), md: Math.max(1, int(f[2], 60)), g: int(f[3], 1), hit: int(f[4], 60), hd: Math.max(1, int(f[5], 60)), hs: sign(f[6]), down: int(f[7], 600), dd: Math.max(1, int(f[8], 600)), fall: sign(f[9]), calm: f[10] === 1 ? 0 : 999 };
    if (!o.f.mv) o.f.mt = 0;
  }
  o.mob = [];
  const seen = new Set();
  if (Array.isArray(d.mob))
    for (const a of d.mob.slice(0, 14)) {
      if (!Array.isArray(a) || a.length !== 18) continue;
      const k = KIND[int(a[0], 3)],
        i = int(a[1], k === "w" ? 63 : k === "c" ? 34 : 1e6);
      if (seen.has(k + i)) continue;
      seen.add(k + i);
      const mv = MOVE[int(a[6], MOVE.length - 1)];
      o.mob.push({
        k,
        i,
        x: num(a[2], 220),
        z: num(a[3], 220),
        a: num(a[4], 4),
        st: STATE[int(a[5], STATE.length - 1)],
        mv,
        mt: mv ? int(a[7], 60) : 0,
        md: Math.max(1, int(a[8], 60)),
        hit: int(a[9], 60),
        hd: Math.max(1, int(a[10], 60)),
        hs: sign(a[11]),
        down: int(a[12], 600),
        dd: Math.max(1, int(a[13], 600)),
        hp: num(a[14], 130),
        say: Number.isInteger(a[15]) && a[15] >= 0 && a[15] < LINE_COUNT ? a[15] : -1,
        sayT: a[15] >= 0 ? 60 : 0,
        pose: POSE[int(a[16], 255) % 32] || "",
        mark: MARK[(int(a[16], 255) >> 5) & 3] || "",
        torch: int(a[16], 255) > 127,
        t: int(a[17], 9999),
      });
    }
  o.law = { res: 0, cars: [] };
  if (Array.isArray(d.law) && Array.isArray(d.law[1])) {
    o.law.res = d.law[0] === 1 ? 1 : 0;
    for (const c of d.law[1].slice(0, 2))
      if (Array.isArray(c) && c.length === 6)
        o.law.cars.push({ x: num(c[0], 220), z: num(c[1], 220), a: num(c[2], 4), v: num(c[3], 40), st: c[4] === 1 ? "go" : "come", turn: num(c[5], 1) });
  }
  const k = d.atk;
  if (k && typeof k === "object" && typeof k.to === "string" && Number.isInteger(k.n) && MOVES[k.m]?.at && k.m !== "jop") o.atk = { to: k.to.slice(0, 80), n: k.n, m: k.m };
  o.wave = int(d.wave, 90);
  o.knife = d.knife === true;
  o.pistol = d.pistol === true;
  o.gun = d.gun === 1 ? 1 : 0;
  // son atışı: [sıra, merminin değdiği yer]
  if (Array.isArray(d.sh) && d.sh.length === 4 && Number.isInteger(d.sh[0])) o.sh = [int(d.sh[0], 1e6 + 1), num(d.sh[1], 280), num(d.sh[2], 30), num(d.sh[3], 280)];
}

/** Güncellemeler saniyede yaklaşık 11 kez gelir; aradaki kareleri sayaçları ilerleterek doldurur. */
export function agePeer(p, dt) {
  const k = dt * 60,
    down = (o) => {
      for (const q of ["mt", "hit"]) if (o[q] > 0) o[q] = Math.max(0, o[q] - k);
      if (o.down > 0) o.down = Math.max(0.01, o.down - k);
    };
  if (p.f) down(p.f);
  for (const a of p.mob || []) (down(a), (a.t += k));
  if (p.wave > 0) p.wave = Math.max(0, p.wave - k);
}
