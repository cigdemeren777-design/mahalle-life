// Mahallenin ölçüleri: yollar, sınırlar, sahil ve zeminin yüksekliği.
// Oyun kuralları, gölgelendiriciler, polis ve küçük harita aynı sayıları buradan okur.

/** Yol çizgileri; iki yönde de aynıdır ve 54 metrede bir gelir. */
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

/** Haritanın dışına taşma miktarı; içerideyse eksi. */
export const outside = (x, z) => Math.max(Math.abs(x) - EDGE, -EDGE - z, z - SHORE);

/** Yol, kaldırım, meydan, kordon ve kumsalın yüksekliği. */
export function groundAt(x, z) {
  if (z > PAVED) return z < QUAY ? 0.122 : 0.05 + (z - QUAY) * SLOPE;
  const q = (v) => Math.abs(((((v + 27) % 54) + 54) % 54) - 27);
  if (Math.min(q(x), q(z)) < 5.08 || Math.max(Math.abs(x), -z) > PAVED) return 0;
  return x > -49 && x < -5 && z > 5 && z < 49 ? 0.066 : 0.122;
}
/** Aynı yükseklik, gölgenin düştüğü zemin için gölgelendiricide (gölge zeminin 1,5 cm üstündedir). */
export const GROUND_GLSL = `
    float ground(vec2 p){
      if(p.y>${PAVED.toFixed(2)})return p.y<${QUAY.toFixed(1)}?.137:.07+(p.y-${QUAY.toFixed(1)})*${SLOPE.toFixed(5)};
      vec2 q=abs(mod(p+27.,54.)-27.);
      if(min(q.x,q.y)<5.08||max(abs(p.x),-p.y)>${PAVED.toFixed(2)})return .03;
      return p.x>-49.&&p.x<-5.&&p.y>5.&&p.y<49.?.082:.137;
    }`;
