// Arkadaşlarla oynarken sokak durumunun kısa biçimi. Gelen her şey başka bir oyuncunun
// tarayıcısından gelir; bu yüzden okurken tür, sınır ve sayı denetlenir.
import { FAR_END } from "./map.js";
import { MOVES } from "./street.js";
import { LINE_COUNT } from "./talk.js";
import { marks } from "./tactics.js";

const KIND = ["w", "c", "-", "p"], // "-": eski sürümün zabıtası, artık yok
  STATE = ["calm", "fight", "flee", "shout", "watch", "back", "cop", "leave"],
  // Yenileri sona eklenir: eski sürümdeki arkadaş bilmediğini boş sayar.
  POSE = ["", "film", "cuff", "aim", "duck", "peek", "look", "point", "lean", "dash", "hail"],
  MARK = ["", "?", "!"],
  MOVE = ["", ...Object.keys(MOVES)];
const { max } = Math;
const r2 = (v) => Math.round(v * 100) / 100;

/** Duruş, baş üstü işareti ve fener tek sayıda gider: duruş + 32·işaret + 128·fener */
const bearing = (a) => max(0, POSE.indexOf(a.pose)) + 32 * max(0, MARK.indexOf(marks.get(a.k + a.i)?.m)) + (a.torch ? 128 : 0);

/** Yere savrulanın yönü, hızı, türü ve ölüp ölmediği */
const thrown = (o, dead) => [r2(o.fd), r2(o.fs), r2(o.fu), o.fk, dead ? 1 : 0];

/** Kendi durumumuzu gönderilecek nesneye ekler. */
export function packStreet(s, me) {
  const f = me.f,
    l = me.law;
  if (f && (f.calm < 600 || f.mt || f.g || f.down))
    s.f = [MOVE.indexOf(f.mv), f.mt, f.md, f.g ? 1 : 0, f.hit, f.hd, f.hs, f.down, f.dd, f.fall || 1, f.calm < 240 ? 1 : 0].map(Math.round);
  if (f?.down && f.fs) s.ff = thrown(f, me.dead);
  if (me.mob?.length) {
    const list = [...me.mob].sort((a, b) => !!a.dead - !!b.dead).slice(0, 14); // yer kalmazsa önce yatan ölüler eksilir
    s.mob = list.map((a) => [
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
    const fl = list.flatMap((a, i) => (a.down && a.fs ? [[i, ...thrown(a, a.dead)]] : []));
    if (fl.length) s.fl = fl;
  }
  if (me.hits) s.hits = me.hits.map((h) => [h.id, h.to, h.k ? KIND.indexOf(h.k) : -1, h.i, MOVE.indexOf(h.m), h.dmg, r2(h.dir), r2(h.s), r2(h.y)]);
  if (l?.cars.length || l?.res > 0)
    s.law = [l.res > 0 ? 1 : 0, l.cars.slice(0, 2).map((c) => [r2(c.x), r2(c.z), r2(c.a), r2(c.roll || 0), c.st === "go" ? 1 : 0, r2(c.turn || 0)])];
}

/** Başka oyuncudan gelen veriyi denetleyip o nesnesine yazar. */
export function readStreet(o, d) {
  const num = (v, m, k = 0) => (Number.isFinite(v) ? Math.max(-m, Math.min(m, v)) : k),
    int = (v, m) => (Number.isInteger(v) && v >= 0 && v <= m ? v : 0),
    sign = (v) => (v === -1 ? -1 : 1),
    fallOf = ([a, h, u, k, dead]) => ({ fd: num(a, 4), fs: num(h, 60), fu: num(u, 8), fk: int(k, 3), dead: dead === 1 });
  if (Array.isArray(d.f) && d.f.length === 11) {
    const f = d.f;
    o.f = { mv: MOVE[int(f[0], MOVE.length - 1)], mt: int(f[1], 60), md: Math.max(1, int(f[2], 60)), g: int(f[3], 1), hit: int(f[4], 60), hd: Math.max(1, int(f[5], 60)), hs: sign(f[6]), down: int(f[7], 600), dd: Math.max(1, int(f[8], 600)), fall: sign(f[9]), calm: f[10] === 1 ? 0 : 999 };
    if (!o.f.mv) o.f.mt = 0;
    if (Array.isArray(d.ff) && d.ff.length === 5) Object.assign(o.f, fallOf(d.ff));
  }
  o.mob = [];
  const seen = new Set(),
    falls = new Map((Array.isArray(d.fl) ? d.fl.slice(0, 14) : []).filter((q) => Array.isArray(q) && q.length === 6).map(([i, ...q]) => [i, fallOf(q)]));
  if (Array.isArray(d.mob))
    for (const [at, a] of d.mob.slice(0, 14).entries()) {
      if (!Array.isArray(a) || a.length !== 18) continue;
      const k = KIND[int(a[0], 3)],
        i = int(a[1], k === "w" ? 63 : k === "c" ? 34 : 1e6);
      if (k === "-" || seen.has(k + i)) continue;
      seen.add(k + i);
      const mv = MOVE[int(a[6], MOVE.length - 1)];
      o.mob.push({
        k,
        i,
        x: num(a[2], 220),
        z: num(a[3], FAR_END + 30),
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
        ...falls.get(at),
      });
    }
  o.law = { res: 0, cars: [] };
  if (Array.isArray(d.law) && Array.isArray(d.law[1])) {
    o.law.res = d.law[0] === 1 ? 1 : 0;
    for (const c of d.law[1].slice(0, 2))
      if (Array.isArray(c) && c.length === 6)
        o.law.cars.push({ x: num(c[0], 220), z: num(c[1], FAR_END + 30), a: num(c[2], 4), v: num(c[3], 40), st: c[4] === 1 ? "go" : "come", turn: num(c[5], 1) });
  }
  const k = d.atk;
  if (k && typeof k === "object" && typeof k.to === "string" && Number.isInteger(k.n) && MOVES[k.m]?.at && k.m !== "jop") o.atk = { to: k.to.slice(0, 80), n: k.n, m: k.m };
  // bizim yanımızdakilere ya da bize vuruşları
  o.hits = (Array.isArray(d.hits) ? d.hits.slice(-6) : [])
    .filter((h) => Array.isArray(h) && h.length === 9 && Number.isSafeInteger(h[0]) && h[0] > 0 && typeof h[1] === "string" && MOVE[int(h[4], MOVE.length - 1)])
    .map((h) => ({ id: h[0], to: h[1].slice(0, 80), k: h[2] < 0 ? "" : KIND[int(h[2], 3)], i: int(h[3], 1e6), m: MOVE[h[4]], dmg: Math.max(0, num(h[5], 200)), dir: num(h[6], 4), s: Math.max(0, num(h[7], 60)), y: num(h[8], 2, 1.3) }));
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
      if (o.down > 0) o.down = Math.max(o.dead ? Math.min(300, o.down) : 0.01, o.down - k);
    };
  if (p.f) down(p.f);
  for (const a of p.mob || []) (down(a), (a.t += k));
  if (p.wave > 0) p.wave = Math.max(0, p.wave - k);
  if (p.pr) p.pr.t += dt;
}
