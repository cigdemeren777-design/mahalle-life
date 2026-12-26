// Haritanın ölçüleri: yollar, sınırlar, sahil, boğaz köprüsü, karşı yaka ve zeminin yüksekliği.
// Oyun kuralları, gölgelendiriciler, polis ve küçük harita aynı sayıları buradan okur.

const { abs, min, max, sin, exp, hypot, floor } = Math;

/** Mahallenin yol çizgileri; iki yönde de aynıdır ve 54 metrede bir gelir. */
export const ROADS = [-162, -108, -54, 0, 54, 108, 162];
/** Kuzey, doğu ve batıdaki duvar. Güneyde duvar yoktur, sahil vardır. */
export const EDGE = 174;
/** Son yolun dış kenarı: ötesinde kaldırım adası yoktur. */
export const PAVED = 167.08;
/** Sahil: kordonun sonu, suyun başladığı yer ve suda yürünebilen son çizgi. */
export const QUAY = 176,
  WATERLINE = 187,
  SHORE = 197;
export const SEA_LEVEL = -0.2;
const SLOPE = (SEA_LEVEL - 0.05) / (WATERLINE - QUAY);

// --- Karşı yaka: kıyısı ve yolları, boğazın ortasına göre bu yakanın aynasıdır ---
/** Boğazın ortası. */
export const MIDSEA = 378;
/** Karşı yakadaki bir noktanın bu yakadaki karşılığı; bu yakadakiler olduğu gibi kalır. */
export const mirror = (z) => (z > MIDSEA ? 2 * MIDSEA - z : z);
/** Karşı yakanın doğu-batı yolları; kuzey-güney yolları ROADS ile aynı hizadadır. */
export const FAR_ROADS = [594, 648, 702, 756, 810];
/** Son yolun dış kenarı: ötesi orman ve tepeler. */
export const WOODS = 815.08;
/** Ormanın güney sınırı. */
export const FAR_END = 930;
/** Bu enlemdeki doğu-batı yolları. */
export const crossRoads = (z) => (z > MIDSEA ? FAR_ROADS : ROADS);

/**
 * Köprü, x=108 caddesinin devamıdır. half: korkuluğun iç yüzü, wall: dış yüzü (yol ortasından), towers: ayakların yeri.
 * Yol iki uçta 16 metrede yumuşakça dikleşir, 70. metreden sonra ortaya doğru yatar.
 */
export const BRIDGE = { x: 108, z0: 170, z1: 586, half: 6.55, wall: 7.6, towers: [232, 524], rail: 1.05 };
const RISE = 0.11,
  R0 = 16,
  R1 = 70,
  R2 = MIDSEA - BRIDGE.z0;
/** Köprü yolunun yüksekliği; uçlarda 0, ortada 14,4 metre. */
export function deckAt(z) {
  const u = min(z - BRIDGE.z0, BRIDGE.z1 - z);
  if (u <= 0) return 0;
  if (u < R0) return (RISE * u * u) / (2 * R0);
  const v = max(0, u - R1);
  return RISE * (u - R0 / 2 - (v * v) / (2 * (R2 - R1)));
}
/** Köprünün üstü mü? Korkuluğun kendisi de köprüdendir. */
export const onBridge = (x, z) => z > BRIDGE.z0 && z < BRIDGE.z1 && abs(x - BRIDGE.x) < BRIDGE.wall;
/** Korkuluklar: duvar kutusu [x0, z0, x1, z1, boy]; boyu köprünün yolundan ölçülür. */
export const RAILS = [-1, 1].map((s) => {
  const [a, b] = [BRIDGE.x + s * BRIDGE.half, BRIDGE.x + s * BRIDGE.wall];
  return [min(a, b), BRIDGE.z0 + 2, max(a, b), BRIDGE.z1 - 2, BRIDGE.rail];
});

// --- Orman: üç metrede bir ölçülmüş tepeler ve aralarından geçen yol ---
const smooth = (a, b, v) => {
  const t = min(1, max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const bump = (x, z, r, s) => exp(-((x / r) ** 2) - (z / s) ** 2);
/** Yolsuz tepelerin yüksekliği. İki yanda ve güneyde sırt yükselir, haritanın sonu oradadır. */
function wild(x, z) {
  const m = smooth(815, 872, z);
  return (
    0.05 +
    m * (2.2 + 15 * bump(x + 4, z - 918, 72, 44) + 9 * bump(x + 138, z - 902, 42, 36) + 7 * bump(x - 136, z - 886, 40, 34) + 0.9 * sin(x * 0.071 + 1) * sin(z * 0.083)) +
    m * (12 * smooth(920, 946, z) + 11 * smooth(166, 190, abs(x)))
  );
}
/** Orman yolunun köşe noktaları: x=−108 caddesinden girer, seyir tepesinden geçip x=108 caddesine çıkar. */
const BENDS = [[-108, 806], [-108, 826], [-116, 846], [-137, 861], [-149, 880], [-139, 900], [-113, 905], [-90, 893], [-66, 880], [-41, 886], [-20, 902], [4, 909], [30, 903], [50, 886], [74, 874], [100, 878], [122, 892], [143, 888], [150, 868], [138, 850], [118, 842], [108, 826], [108, 806]];
/** Yolun yarı genişliği. */
export const TRAIL_W = 3.7;
/** Orman yolu, iki metrede bir: [x, z, yükseklik] */
export const TRAIL = (() => {
  const list = [],
    at = (i) => BENDS[min(BENDS.length - 1, max(0, i))];
  for (let i = 0; i < BENDS.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
      n = Math.round(hypot(c[0] - b[0], c[1] - b[1]) / 2);
    for (let k = 0; k < n; k++) {
      const t = k / n,
        f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      list.push([f(0), f(1), 0]);
    }
  }
  list.push([...BENDS.at(-1), 0]);
  // yükseklik: tepelerin yumuşatılmışı; iki uçta caddeye sıfırlanır, eğimi yüzde 11'i geçmez
  const raw = list.map(([x, z]) => (z < 818 ? 0 : wild(x, z)));
  list.forEach((p, i) => {
    let sum = 0,
      w = 0;
    for (let k = -16; k <= 16; k++) {
      const g = exp(-((k / 8) ** 2));
      ((sum += g * (raw[i + k] ?? 0)), (w += g));
    }
    p[2] = p[1] < 814 ? 0 : (sum / w) * smooth(814, 834, p[1]);
  });
  for (let r = 0; r < 60; r++)
    for (let i = 1; i < list.length; i++) {
      const [a, b] = [list[i - 1], list[i]],
        most = 0.11 * hypot(b[0] - a[0], b[1] - a[1]);
      if (b[2] - a[2] > most) b[2] = a[2] + most;
      if (a[2] - b[2] > most) a[2] = b[2] + most;
    }
  return list;
})();
/** Seyir tepesi: yolun en yüksek yerinin yanındaki düzlük. */
export const LOOKOUT = { x: 6, z: 896, r: 11 };
/** y: köşelerin yüksekliği, off: orman yoluna uzaklıkları */
export const HILLS = { x0: -192, z0: 815, step: 3, nx: 129, nz: 46, y: null, off: new Float32Array(129 * 46) };
HILLS.y = (() => {
  const { x0, z0, step, nx, nz } = HILLS,
    y = new Float32Array(nx * nz),
    top = TRAIL.reduce((b, p) => (hypot(p[0] - LOOKOUT.x, p[1] - LOOKOUT.z) < hypot(b[0] - LOOKOUT.x, b[1] - LOOKOUT.z) ? p : b))[2];
  LOOKOUT.y = top;
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const x = x0 + i * step,
        z = z0 + j * step;
      let h = wild(x, z);
      const flat = 1 - smooth(LOOKOUT.r, LOOKOUT.r + 12, hypot(x - LOOKOUT.x, z - LOOKOUT.z));
      h += (top - h) * flat;
      let d = 1e9,
        r = 0;
      for (const p of TRAIL) {
        const q = hypot(x - p[0], z - p[1]);
        if (q < d) ((d = q), (r = p[2]));
      }
      HILLS.off[j * nx + i] = d;
      // yolun altı ve kenarı yolla aynı yüksekliktedir, sonra tepeye karışır
      h += (r - h) * (1 - smooth(8, 18, d));
      // çay bahçesinin altı dümdüzdür
      y[j * nx + i] = h + (top - h) * (1 - smooth(LOOKOUT.r + 3.6, LOOKOUT.r + 11, hypot(x - LOOKOUT.x, z - LOOKOUT.z)));
    }
  return y;
})();
/** Ormanda zeminin yüksekliği: karelerin köşeleri arasında, çizilen üçgenlerle aynı. */
export function hillAt(x, z) {
  const { x0, z0, step, nx, nz, y } = HILLS,
    u = min(nx - 1.001, max(0, (x - x0) / step)),
    v = min(nz - 1.001, max(0, (z - z0) / step)),
    i = floor(u),
    j = floor(v),
    s = u - i,
    t = v - j,
    k = j * nx + i,
    a = y[k],
    b = y[k + 1],
    c = y[k + nx],
    d = y[k + nx + 1];
  return s + t < 1 ? a + (b - a) * s + (c - a) * t : d + (c - d) * (1 - s) + (b - d) * (1 - t);
}

/** Köprünün ve tepelerin yüksekliği; iki yakanın düz sokaklarında 0. */
export function elevation(x, z) {
  if (z <= BRIDGE.z0) return 0;
  if (z < BRIDGE.z1) return abs(x - BRIDGE.x) < BRIDGE.wall ? deckAt(z) : 0;
  return z > WOODS ? hillAt(x, z) : 0;
}
/** Bu yönde (dx, dz birim) yerin eğimi: metre başına yükselme. */
export const slopeAt = (x, z, dx, dz, l = 0.9) => (z <= BRIDGE.z0 - 2 ? 0 : (elevation(x + dx * l, z + dz * l) - elevation(x - dx * l, z - dz * l)) / (2 * l));

/**
 * İki nokta arasındaki pus: 0 açık, 2 ve üstü görünmez. Boğazın üstünde hava açıktır, yüksekten bakınca da pus azalır.
 * look.js'teki sis aynı hesabı yapar. h: bakanın yüksekliği
 */
export function hazeBetween(x, z, h, u, w) {
  const lo = min(z, w),
    hi = max(z, w),
    sea = min(1, max(0, (min(hi, BRIDGE.z1) - max(lo, BRIDGE.z0)) / max(hi - lo, 0.01))),
    high = min(1, max(0, (h - 5) / 8));
  return hypot(u - x, w - z) * 0.0075 * ((1 - 0.66 * high) * (1 - sea) + 0.25 * sea);
}

/** Haritanın dışına taşma miktarı; içerideyse eksi. */
export function outside(x, z) {
  const side = abs(x) - EDGE,
    land = z < MIDSEA ? max(side, -EDGE - z, z - SHORE) : max(side, 2 * MIDSEA - SHORE - z, z - FAR_END);
  return z > BRIDGE.z0 && z < BRIDGE.z1 ? min(land, abs(x - BRIDGE.x) - BRIDGE.half) : land;
}

/** Yol, kaldırım, meydan, kordon, kumsal, köprü ve orman: zeminin yüksekliği. */
export function groundAt(x, z) {
  if (z > BRIDGE.z0 - 2.92) {
    const off = abs(x - BRIDGE.x);
    if (off < BRIDGE.wall && z < BRIDGE.z1 + 2.92) return deckAt(z) + (off < 5.08 ? 0 : 0.122);
    if (z > WOODS) return hillAt(x, z);
    z = mirror(z);
  } else if (x > -49 && x < -5 && z > 5 && z < 49) return 0.066;
  if (z > PAVED) return z < QUAY ? 0.122 : 0.05 + (z - QUAY) * SLOPE;
  const q = (v) => abs(((((v + 27) % 54) + 54) % 54) - 27);
  return min(q(x), q(z)) < 5.08 || max(abs(x), -z) > PAVED ? 0 : 0.122;
}
const f = (v) => v.toFixed(5);
/** Köprü yolunun yüksekliği, gölgelendiricide. */
export const DECK_GLSL = `
    float deck(float z){
      float u=min(z-${f(BRIDGE.z0)},${f(BRIDGE.z1)}-z);
      if(u<=0.)return 0.;
      if(u<${f(R0)})return u*u*${f(RISE / (2 * R0))};
      float v=max(0.,u-${f(R1)});
      return ${f(RISE)}*(u-${f(R0 / 2)}-v*v/${f(2 * (R2 - R1))});
    }`;
/** Aynı yükseklik, gölgenin düştüğü zemin için gölgelendiricide (gölge zeminin 1,5 cm üstündedir). hills: HILLS.y'nin dokusu. */
export const GROUND_GLSL = `${DECK_GLSL}
    uniform sampler2D hills;
    float ground(vec2 p){
      if(p.y>${f(BRIDGE.z0 - 2.92)}){
        float off=abs(p.x-${f(BRIDGE.x)});
        if(off<${f(BRIDGE.wall)}&&p.y<${f(BRIDGE.z1 + 2.92)})return deck(p.y)+(off<5.08?.03:.137);
        if(p.y>${f(WOODS)}){
          vec2 g=clamp((p-vec2(${f(HILLS.x0)},${f(HILLS.z0)}))/${f(HILLS.step)},vec2(0.),vec2(${f(HILLS.nx - 1.001)},${f(HILLS.nz - 1.001)})),q=fract(g);
          ivec2 i=ivec2(g);
          float a=texelFetch(hills,i,0).r,b=texelFetch(hills,i+ivec2(1,0),0).r,c=texelFetch(hills,i+ivec2(0,1),0).r,d=texelFetch(hills,i+ivec2(1,1),0).r;
          return .06+(q.x+q.y<1.?a+(b-a)*q.x+(c-a)*q.y:d+(c-d)*(1.-q.x)+(b-d)*(1.-q.y));
        }
        if(p.y>${f(MIDSEA)})p.y=${f(2 * MIDSEA)}-p.y;
      }else if(p.x>-49.&&p.x<-5.&&p.y>5.&&p.y<49.)return .082;
      if(p.y>${f(PAVED)})return p.y<${f(QUAY)}?.137:.07+(p.y-${f(QUAY)})*${f(SLOPE)};
      vec2 q=abs(mod(p+27.,54.)-27.);
      return min(q.x,q.y)<5.08||max(abs(p.x),-p.y)>${f(PAVED)}?.03:.137;
    }`;
