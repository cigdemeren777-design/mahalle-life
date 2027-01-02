// Yol puanı: hız, yakın geçiş, makas, tek teker ve yanlama. Yalnızca kurallar; her adım 1/60 saniyedir. Para vermez.
// n.rek kaydedilir: p en yüksek puan, k en yüksek kombo, m en uzun tek teker (m), d en dik tek teker (derece), y en uzun yanlama (m).
const { abs, cos, sin, max, min, round, floor } = Math;
const FAST = 13, // bu hızın (m/sn) altında puan işlemez
  WAIT = 5 * 60, // kombonun ömrü
  NEAR = 1.45, // yakın geçişin yan aralığı (m)
  WILD = 0.7;
export const newRun = () => ({ p: 0, k: 1, kt: 0, slow: 0, x: null, z: 0, v: 0, lift: 0, slide: 0, at: new Map(), sides: [0, 0], t: 0, out: [] });
/**
 * cars: [ad, x, z, a, [yarı en, yarı boy]]; wide: aracın yarı eni.
 * Olan biteni s.out dizisine ekler: { k: "yakin" | "makas" | "ara" | "teker" | "yan" | "bitti", p, … }
 */
export function stepRun(s, n, cars, wide) {
  s.t++;
  const v = n.ride ? max(0, n.v) : 0,
    crash = s.v > 5 && v < 0.5;
  if (!n.ride || crash) {
    if (s.p > 0) s.out.push({ k: "bitti", p: floor(s.p), crash, best: keep(n, "p", floor(s.p)) });
    Object.assign(s, { p: 0, k: 1, kt: 0, slow: 0, lift: 0, slide: 0, skew: 0, v });
    s.at.clear();
    return;
  }
  s.v = v;
  const give = (p) => ((p = round(p * s.k)), (s.p += p), p),
    chain = () => ((s.kt = WAIT), (s.k = min(10, s.k + 1)), keep(n, "k", s.k));
  if (s.kt > 0 && --s.kt === 0) s.k = 1;
  // yavaşlayıp duran sürücünün turu kapanır
  s.slow = v < 6 ? s.slow + 1 : 0;
  if (s.slow > 300 && s.p > 0) {
    s.out.push({ k: "bitti", p: floor(s.p), best: keep(n, "p", floor(s.p)) });
    ((s.p = 0), (s.k = 1), (s.kt = 0));
  }
  if (v > FAST) s.p += (v / 60) * (v / 28) * (1 + 0.25 * (s.k - 1));
  // tek teker
  const deg = round(((n.lift || 0) * 180) / Math.PI);
  if (deg > 7 && v > 3) {
    s.lift += v / 60;
    s.deg = max(s.deg || 0, deg);
  } else if (s.lift) {
    const m = floor(s.lift);
    if (m >= 15) {
      const p = give((m * s.deg) / 14),
        best = keep(n, "m", m);
      (keep(n, "d", s.deg), s.out.push({ k: "teker", p, m, d: s.deg, best }), m > 60 && chain());
    }
    ((s.lift = 0), (s.deg = 0));
  }
  s.now = deg > 7 && v > 3 ? deg : 0;
  // yanlama
  const skew = v > 5 ? round((abs(n.slip || 0) * 180) / Math.PI) : 0;
  if (skew > 9) {
    s.slide += v / 60;
    s.wide = max(s.wide || 0, skew);
  } else if (s.slide) {
    const m = floor(s.slide);
    if (m >= 12) (s.out.push({ k: "yan", m, d: s.wide, p: give((m * s.wide) / 9), best: keep(n, "y", m) }), m > 35 && chain());
    ((s.slide = 0), (s.wide = 0));
  }
  s.skew = skew > 9 ? skew : 0;
  // yanından geçilen araçlar: önümdeyken arkama düştüğü an ölçülür
  const [fx, fz] = [sin(n.a), -cos(n.a)];
  for (const [id, x, z, a, size] of cars) {
    const dx = x - n.x,
      dz = z - n.z,
      ahead = dx * fx + dz * fz,
      side = dx * -fz + dz * fx,
      was = s.at.get(id);
    s.at.set(id, ahead);
    if (was === undefined || was <= 0 || ahead > 0 || was - ahead > 6 || v < FAST) continue;
    const turn = abs(sin(a - n.a)),
      gap = abs(side) - wide - (size[0] * abs(cos(a - n.a)) + size[1] * turn);
    if (gap < -0.2 || gap > NEAR || was - ahead < 0.05) continue;
    const i = side > 0 ? 1 : 0,
      both = s.t - s.sides[1 - i] < 75 && s.sides[1 - i] > 0,
      wild = gap < WILD;
    s.sides[i] = s.t;
    const p = give((both ? 150 : wild ? 90 : 45) + (NEAR - gap) * 40 + max(0, v - 20) * 2);
    s.out.push({ k: both ? "ara" : wild ? "makas" : "yakin", p, side: i ? 1 : -1 });
    chain();
  }
  if (s.at.size > 40) s.at.clear();
}
/** Rekor kırıldıysa saklar ve doğru döner */
function keep(n, k, v) {
  if (!(v > (n.rek?.[k] || 0))) return false;
  (n.rek ??= {})[k] = v;
  return true;
}
export function cleanRun(n) {
  if (n.rek === undefined) return;
  const o = {};
  if (n.rek && typeof n.rek === "object") for (const [k, m] of [["p", 1e8], ["k", 10], ["m", 1e5], ["d", 90], ["y", 1e5]]) if (Number.isInteger(n.rek[k]) && n.rek[k] > 0) o[k] = min(m, n.rek[k]);
  Object.keys(o).length ? (n.rek = o) : delete n.rek;
}
