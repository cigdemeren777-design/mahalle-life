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
/** Ormanın güney sırtı; ötesi köy, göl ve eski havaalanıdır. */
export const RIDGE = 930;
/** Köy tarafının güney sınırı; ortasından otoban çıkar. */
export const FAR_END = 1400;
/** Yenişehir: yolları mahalleninkiyle aynı 54 metrelik ızgaradadır. half: doğu ve batı sınırı */
export const NEW_XS = [-108, -54, 0, 54, 108],
  NEW_ROADS = [4050, 4104, 4158, 4212, 4266],
  CITY = { half: 118, paved: 113.08, z0: 4040, z1: 4276 };
/** Haritanın en güneyi. */
export const MAP_END = CITY.z1;
/** Bu enlemdeki doğu-batı yolları. */
export const crossRoads = (z) => (z > 3e3 ? NEW_ROADS : z > MIDSEA ? FAR_ROADS : ROADS);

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

// --- Otoban: havaalanından Yenişehir'e, her yönde üç şerit ---
const ease = (a, b, v) => {
  const t = min(1, max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** half: bariyerden bariyere yarı genişlik, median: ortadaki beton duvarın yarı eni, lanes: şerit ortaları, open: orta duvarın açık yerleri */
export const WAY = { z0: 1400, z1: 4046, half: 14.6, median: 0.34, lanes: [3.05, 6.75, 10.45], open: [[1400, 1500], [2676, 2724], [3966, 4046]] };
/** Otobanın ortası bu enlemde nerede? Geniş, yumuşak üç kıvrım; iki ucu dümdüz. */
export const wayX = (z) => (z <= 1500 || z >= 3930 ? 0 : 62 * sin(((z - 1500) / 1600) * 2 * Math.PI) * ease(1500, 2300, z) * (1 - ease(3150, 3930, z)));
/** Otobandaki ışıklı tünel */
export const TUNNEL = { z0: 1960, z1: 2360, half: 14.75, top: 6.2 };
/** Tünelin içindeyse 1; ağızlarında yumuşakça 0'a iner */
export const inTunnel = (x, z) => (z > TUNNEL.z0 && z < TUNNEL.z1 && abs(x - wayX(z)) < 15.2 ? ease(0, 26, min(z - TUNNEL.z0, TUNNEL.z1 - z)) : 0);
/** Otobanın kuzeyle yaptığı açının tanjantı */
export const wayBend = (z) => (wayX(z + 1) - wayX(z - 1)) / 2;
/** Otobanın yüksekliği: vadiden Yenişehir'in düzlüğüne iner. */
export const wayY = (z) => VALLEY * (1 - ease(1450, 1650, z));
/** Dinlenme tesisi, otobanın doğu yanında */
export const REST = { x0: -52, z0: 2652, x1: 14, z1: 2748 };
const medianAt = (z) => z > WAY.z0 && z < WAY.z1 && !WAY.open.some(([a, b]) => z >= a && z <= b);
/** Köyün güneyindeki parçalar: [sınırın dışına taşma, içeri doğru yön x, z] */
const PARTS = [
  (x, z) => (abs(x) - EDGE > z - FAR_END ? [abs(x) - EDGE, -Math.sign(x), 0] : [z - FAR_END, 0, -1]),
  (x, z) => {
    const d = x - wayX(z),
      out = abs(d) - WAY.half;
    return z < WAY.z0 - 20 ? [WAY.z0 - 20 - z, 0, 1] : z > WAY.z1 ? [z - WAY.z1, 0, -1] : [out, -Math.sign(d), 0];
  },
  (x, z) => boxPart(x, z, REST.x0, REST.z0, REST.x1, REST.z1),
  (x, z) => boxPart(x, z, -CITY.half, CITY.z0, CITY.half, CITY.z1),
];
function boxPart(x, z, x0, z0, x1, z1) {
  let b = [x0 - x, 1, 0];
  if (x - x1 > b[0]) b = [x - x1, -1, 0];
  if (z0 - z > b[0]) b = [z0 - z, 0, 1];
  if (z - z1 > b[0]) b = [z - z1, 0, -1];
  return b;
}
/** Güney sınırı: [dışına taşma (içerideyse eksi), içeri yön x, z]. Otobanın orta duvarı da sınırdandır. */
export function southEdge(x, z) {
  let best = null;
  for (const f of PARTS) {
    const q = f(x, z);
    if (!best || q[0] < best[0]) best = q;
  }
  if (medianAt(z)) {
    const d = x - wayX(z),
      deep = WAY.median - abs(d);
    if (deep > best[0]) return [deep, d < 0 ? -1 : 1, 0];
  }
  return best;
}

// --- Orman: üç metrede bir ölçülmüş tepeler ve aralarından geçen yol ---
const smooth = (a, b, v) => {
  const t = min(1, max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const bump = (x, z, r, s) => exp(-((x / r) ** 2) - (z / s) ** 2);
/** Köy, göl kampı, çiftlik ve havaalanı: düz yerler [x0, z0, x1, z1]. */
const PADS = [[-142, 1084, -18, 1180], [40, 1180, 86, 1214], [-164, 1208, -110, 1262], [-168, 1306, 168, 1394], [-20, 1390, 20, 1450]];
/** Vadinin ve göl kıyısının yüksekliği, gölün suyu */
export const VALLEY = 3,
  LAKE_Y = 2.35;
/** Göl: üst üste binen daireler [x, z, r]. Kıyıdan içeri ancak ayak bileğine kadar girilir. */
export const LAKE = [[42, 1150, 26], [72, 1140, 31], [102, 1150, 24]];
/** Gölün içine doğru uzaklık; dışarıda eksi. */
export const lakeDepth = (x, z) => LAKE.reduce((d, [a, b, r]) => max(d, r - hypot(x - a, z - b)), -1e9);
/** Vadinin yolsuz hâli: düzlükler, hafif dalgalı otlaklar, göl çukuru, iki tepe ve güneydeki sırt. */
function valley(x, z) {
  let flat = 0;
  for (const [a, b, c, d] of PADS) flat = max(flat, 1 - smooth(0, 16, hypot(max(a - x, 0, x - c), max(b - z, 0, z - d))));
  const lake = lakeDepth(x, z);
  flat = max(flat, smooth(-22, -9, lake));
  const wave = 0.9 * sin(x * 0.05 + 2) * sin(z * 0.041 + 1) + 9 * bump(x + 152, z - 1052, 30, 26) + 8 * bump(x - 128, z - 1262, 26, 20);
  return VALLEY + wave * (1 - flat) - 2.1 * smooth(-7, 5, lake) + 14 * smooth(1394, 1424, z) * smooth(20, 46, abs(x)) + 11 * smooth(166, 190, abs(x));
}
/** Yolsuz tepelerin yüksekliği. İki yanda sırt yükselir; güneydeki sırtı aşınca vadi başlar. */
function wild(x, z) {
  const v = smooth(962, 1058, z);
  return v === 1 ? valley(x, z) : v ? forest(x, z) * (1 - v) + valley(x, z) * v : forest(x, z);
}
function forest(x, z) {
  const m = smooth(815, 872, z);
  return (
    0.05 +
    m * (2.2 + 15 * bump(x + 4, z - 918, 72, 44) + 9 * bump(x + 138, z - 902, 42, 36) + 7 * bump(x - 136, z - 886, 40, 34) + 0.9 * sin(x * 0.071 + 1) * sin(z * 0.083)) +
    m * (12 * smooth(920, 946, z) * (1 - 0.6 * exp(-(((x - 80) / 30) ** 2))) + 11 * smooth(166, 190, abs(x)))
  );
}
/** Orman yolunun köşe noktaları: x=−108 caddesinden girer, seyir tepesinden geçip x=108 caddesine çıkar. */
const BENDS = [[-108, 806], [-108, 826], [-116, 846], [-137, 861], [-149, 880], [-139, 900], [-113, 905], [-90, 893], [-66, 880], [-41, 886], [-20, 902], [4, 909], [30, 903], [50, 886], [74, 874], [100, 878], [122, 892], [143, 888], [150, 868], [138, 850], [118, 842], [108, 826], [108, 806]];
/** Yolun yarı genişliği. */
export const TRAIL_W = 3.7;
/**
 * Köşelerden geçen yumuşak yol, iki metrede bir: [x, z, yükseklik]. Yükseklik tepelerin yumuşatılmışıdır, eğimi yüzde 11'i geçmez.
 * ends: iki ucun verilen yüksekliği (yoksa kendi hâline bırakılır)
 */
function wayOf(bends, height, ends = []) {
  const list = [],
    at = (i) => bends[min(bends.length - 1, max(0, i))];
  for (let i = 0; i < bends.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
      n = Math.round(hypot(c[0] - b[0], c[1] - b[1]) / 2);
    for (let k = 0; k < n; k++) {
      const t = k / n,
        f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      list.push([f(0), f(1), 0]);
    }
  }
  list.push([...bends.at(-1), 0]);
  const raw = list.map(([x, z]) => (z < 818 ? 0 : wild(x, z))),
    last = list.length - 1;
  list.forEach((p, i) => {
    let sum = 0,
      w = 0;
    for (let k = -16; k <= 16; k++) {
      const g = exp(-((k / 8) ** 2));
      ((sum += g * (raw[i + k] ?? 0)), (w += g));
    }
    p[2] = height(sum / w, p[1]);
  });
  const [from, to] = ends,
    [d0, d1] = [from == null ? 0 : from - list[0][2], to == null ? 0 : to - list[last][2]];
  if (ends.length) list.forEach((p, i) => (p[2] += d0 * (1 - smooth(0, 15, i)) + d1 * (1 - smooth(0, 15, last - i))));
  const pinned = (i) => (i === 0 && from != null) || (i === last && to != null);
  for (let r = 0; r < 60; r++)
    for (let i = 1; i < list.length; i++) {
      const [a, b] = [list[i - 1], list[i]],
        most = 0.11 * hypot(b[0] - a[0], b[1] - a[1]);
      if (b[2] - a[2] > most) pinned(i) ? (a[2] = b[2] - most) : (b[2] = a[2] + most);
      if (a[2] - b[2] > most) pinned(i - 1) ? (b[2] = a[2] - most) : (a[2] = b[2] + most);
    }
  return list;
}
/** Orman yolu; iki uçta caddeye sıfırlanır. */
export const TRAIL = wayOf(BENDS, (h, z) => (z < 814 ? 0 : h * smooth(814, 834, z)));
/** Köy yolları: orman yolundan ayrılıp sırtı aşar; vadide ikiye ayrılıp havaalanında birleşir. */
export const COUNTRY = (() => {
  const fork = [100, 878],
    top = TRAIL.find((p) => p[0] === fork[0] && p[1] === fork[1])[2],
    [gate, field] = [[-10, 1060], [0, 1300]],
    road = (bends, from, to) => wayOf(bends, (h) => h, [from, to]);
  return [
    road([fork, [101, 900], [91, 924], [74, 950], [62, 976], [42, 1002], [16, 1030], gate], top, VALLEY),
    road([gate, [-40, 1070], [-72, 1090], [-80, 1118], [-80, 1150], [-84, 1185], [-96, 1220], [-86, 1256], [-50, 1284], field], VALLEY, VALLEY),
    road([gate, [30, 1066], [80, 1078], [128, 1096], [148, 1130], [146, 1170], [122, 1206], [84, 1224], [50, 1242], [20, 1270], field], VALLEY, VALLEY),
    road([field, [0, 1320], [0, 1350]], VALLEY, VALLEY),
  ];
})();
/** Seyir tepesi: yolun en yüksek yerinin yanındaki düzlük. */
export const LOOKOUT = { x: 6, z: 896, r: 11 };
/** y: köşelerin yüksekliği, off: yola uzaklıkları (18 metreden uzaktaysa çok büyük); wood: bu sıraya kadarı orman */
export const HILLS = { x0: -192, z0: 815, step: 3, nx: 129, nz: 208, wood: 45, y: null, off: new Float32Array(129 * 208).fill(1e9) };
HILLS.y = (() => {
  const { x0, z0, step, nx, nz, off } = HILLS,
    y = new Float32Array(nx * nz),
    road = new Float32Array(nx * nz), // en yakın yol noktasının yüksekliği
    top = TRAIL.reduce((b, p) => (hypot(p[0] - LOOKOUT.x, p[1] - LOOKOUT.z) < hypot(b[0] - LOOKOUT.x, b[1] - LOOKOUT.z) ? p : b))[2];
  LOOKOUT.y = top;
  for (const way of [TRAIL, ...COUNTRY])
    for (const p of way) {
      const [u, v] = [(p[0] - x0) / step, (p[1] - z0) / step];
      for (let j = max(0, floor(v) - 6); j <= min(nz - 1, floor(v) + 7); j++)
        for (let i = max(0, floor(u) - 6); i <= min(nx - 1, floor(u) + 7); i++) {
          const q = hypot(x0 + i * step - p[0], z0 + j * step - p[1]),
            k = j * nx + i;
          if (q < off[k]) ((off[k] = q), (road[k] = p[2]));
        }
    }
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const x = x0 + i * step,
        z = z0 + j * step;
      let h = wild(x, z);
      const flat = 1 - smooth(LOOKOUT.r, LOOKOUT.r + 12, hypot(x - LOOKOUT.x, z - LOOKOUT.z));
      h += (top - h) * flat;
      // yolun altı ve kenarı yolla aynı yüksekliktedir, sonra tepeye karışır
      h += (road[j * nx + i] - h) * (1 - smooth(8, 18, off[j * nx + i]));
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
  return z > 1430 ? wayY(z) : z > WOODS ? hillAt(x, z) : 0;
}
/** Bu yönde (dx, dz birim) yerin eğimi: metre başına yükselme. */
export const slopeAt = (x, z, dx, dz, l = 0.9) => (z <= BRIDGE.z0 - 2 ? 0 : (elevation(x + dx * l, z + dz * l) - elevation(x - dx * l, z - dz * l)) / (2 * l));

/** Otobanda hava açıktır: uzağı görürsün. */
export const OPEN = [1440, 4300];
/**
 * İki nokta arasındaki pus: 0 açık, 2 ve üstü görünmez. Boğazın üstünde hava açıktır, yüksekten bakınca da pus azalır.
 * look.js'teki sis aynı hesabı yapar. h: bakanın yüksekliği
 */
export function hazeBetween(x, z, h, u, w) {
  const lo = min(z, w),
    hi = max(z, w),
    sea = min(1, max(0, (min(hi, BRIDGE.z1) - max(lo, BRIDGE.z0)) / max(hi - lo, 0.01)) + (0.9 * max(0, min(hi, OPEN[1]) - max(lo, OPEN[0]))) / max(hi - lo, 0.01)),
    high = min(1, max(0, (h - 5) / 8));
  return hypot(u - x, w - z) * 0.0075 * ((1 - 0.66 * high) * (1 - sea) + 0.25 * sea);
}

/** Yolun ortasından kaldırım taşına uzaklık (m); köprünün yolu biraz daha dardır. */
export const KERB = 6;
/** Haritanın dışına taşma miktarı; içerideyse eksi. */
export function outside(x, z) {
  const side = abs(x) - EDGE,
    land = z < MIDSEA ? max(side, -EDGE - z, z - SHORE) : z > 1300 ? southEdge(x, z)[0] : max(side, 2 * MIDSEA - SHORE - z, z > RIDGE ? lakeDepth(x, z) : -1e9);
  return z > BRIDGE.z0 && z < BRIDGE.z1 ? min(land, abs(x - BRIDGE.x) - BRIDGE.half) : land;
}

/** En yakın yol çizgisine uzaklık */
const grid = (v) => abs(((((v + 27) % 54) + 54) % 54) - 27);
/** Yol, kaldırım, meydan, kordon, kumsal, köprü ve orman: zeminin yüksekliği. */
export function groundAt(x, z) {
  if (z > BRIDGE.z0 - 2.92) {
    const off = abs(x - BRIDGE.x);
    if (off < BRIDGE.wall && z < BRIDGE.z1 + 2.92) return deckAt(z) + (off < 5.08 ? 0 : 0.122);
    if (z > 1430) return z > CITY.z0 + 4.92 && z < CITY.z1 - 4.92 && abs(x) < CITY.paved && min(grid(x), grid(z)) >= KERB ? 0.122 : wayY(z);
    if (z > WOODS) return hillAt(x, z);
    z = mirror(z);
  } else if (x > -48 && x < -6 && z > 6 && z < 48) return 0.066;
  if (z > PAVED) return z < QUAY ? 0.122 : 0.05 + (z - QUAY) * SLOPE;
  return min(grid(x), grid(z)) < KERB || max(abs(x), -z) > PAVED ? 0 : 0.122;
}
/** Yolun dışı ne kadar gevşek: 0 asfalt ve kaldırım, 1 kumsal, çayır ve orman toprağı */
export function roughAt(x, z) {
  if (z > WOODS) {
    if (z > 1300) return 0;
    const { x0, z0, step, nx, nz, off } = HILLS,
      i = min(nx - 1, max(0, Math.round((x - x0) / step))),
      j = min(nz - 1, max(0, Math.round((z - z0) / step)));
    return smooth(TRAIL_W + 0.6, TRAIL_W + 3, off[j * nx + i]);
  }
  return mirror(z) > QUAY + 1.5 && abs(x - BRIDGE.x) > BRIDGE.wall ? 1 : 0;
}
/** Yolun o noktadaki yönü, a'ya en yakın olanı; yolun üstünde değilse null. Köy yollarında verilmez. */
export function roadWay(x, z, a) {
  let ways;
  if (z > WAY.z0 && z < WAY.z1) ways = [-Math.atan(wayBend(z)), Math.PI - Math.atan(wayBend(z))];
  else if (z > WOODS && z < WAY.z0) return null;
  else {
    const near = (list, v) => list.some((c) => abs(c - v) < KERB);
    ways = [...(near(z > 3e3 ? NEW_XS : ROADS, x) ? [0, Math.PI] : []), ...(near(crossRoads(z), z) ? [Math.PI / 2, -Math.PI / 2] : [])];
  }
  let best = null,
    gap = 9;
  for (const w of ways) {
    const d = abs(Math.atan2(Math.sin(w - a), Math.cos(w - a)));
    if (d < gap) ((gap = d), (best = w));
  }
  return best;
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
        if(p.y>1430.){
          vec2 q=abs(mod(p+27.,54.)-27.);
          if(p.y>${f(CITY.z0 + 4.92)}&&p.y<${f(CITY.z1 - 4.92)}&&abs(p.x)<${f(CITY.paved)}&&min(q.x,q.y)>=${f(KERB)})return .137;
          return .06+${f(VALLEY)}*(1.-smoothstep(1450.,1650.,p.y));
        }
        if(p.y>${f(WOODS)}){
          vec2 g=clamp((p-vec2(${f(HILLS.x0)},${f(HILLS.z0)}))/${f(HILLS.step)},vec2(0.),vec2(${f(HILLS.nx - 1.001)},${f(HILLS.nz - 1.001)})),q=fract(g);
          ivec2 i=ivec2(g);
          float a=texelFetch(hills,i,0).r,b=texelFetch(hills,i+ivec2(1,0),0).r,c=texelFetch(hills,i+ivec2(0,1),0).r,d=texelFetch(hills,i+ivec2(1,1),0).r;
          return .06+(q.x+q.y<1.?a+(b-a)*q.x+(c-a)*q.y:d+(c-d)*(1.-q.x)+(b-d)*(1.-q.y));
        }
        if(p.y>${f(MIDSEA)})p.y=${f(2 * MIDSEA)}-p.y;
      }else if(p.x>-48.&&p.x<-6.&&p.y>6.&&p.y<48.)return .082;
      if(p.y>${f(PAVED)})return p.y<${f(QUAY)}?.137:.07+(p.y-${f(QUAY)})*${f(SLOPE)};
      vec2 q=abs(mod(p+27.,54.)-27.);
      return min(q.x,q.y)<${f(KERB)}||max(abs(p.x),-p.y)>${f(PAVED)}?.03:.137;
    }`;
