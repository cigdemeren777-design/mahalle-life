// Sürüş: 17 aracın hızlanması, freni, dönüşü, yatışı ve yanlaması. Yalnızca kurallar vardır; her adım 1/60 saniyedir.

const { abs, atan, atan2, cos, max, min, round, sign, sin, sqrt, tan } = Math;
const STEP = 1 / 60,
  G = 9.81,
  clamp = (v, a, b) => min(b, max(a, v)),
  /** a'dan b'ye yumuşak geçiş: 0…1 */
  ease = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

/**
 * Araçların huyu; sıra VEHICLES ile aynıdır.
 * car araba mı · wheelbase dingil arası (m) · steer direksiyonun en çok açısı · tight dar yerde en hızlı dönüş (rad/sn)
 * grip mahallede, hold yüksek hızda yan tutunma (m/sn²) · grab kalkışta lastiğin yere basabildiği güç (m/sn²)
 * agile yatıp kalkma çabukluğu
 * lean motorda en çok yatış (rad), arabada gövdenin esnemesi (rad/g) · wheelie ön kaldırma gücü (0 kaldıramaz)
 * coast gaz kesince motor freni (m/sn²) · swap vites süresi (sn) · back geri hız (m/sn) · slide el freninde yanlama açısı (rad)
 * rough yol dışında zorlanma (0 arazi motoru, 1 yarış lastiği) · ratios viteslerin son hızı · wave motorun sesi
 */
export const HANDLING = [
  { wheelbase: 1.2, steer: 0.52, grip: 15, hold: 8.5, grab: 9, tight: 2.6, agile: 0.5, lean: 0.64, wheelie: 0, coast: 0.8, swap: 0, back: 2.6, rough: 0.8, ratios: [], idle: 1700, red: 8200, wave: 0 }, // Ada 50
  { wheelbase: 1.36, steer: 0.5, grip: 17, hold: 9.6, grab: 9.5, tight: 2.65, agile: 0.46, lean: 0.77, wheelie: 1, coast: 1.05, swap: 0.19, back: 2.6, rough: 0.6, ratios: [9, 17, 25.5, 35.5, 46], idle: 1400, red: 9e3, wave: 1 }, // Yaman CG 125
  { car: true, wheelbase: 2.48, steer: 0.54, grip: 7.6, hold: 7.4, grab: 6.2, tight: 1.8, agile: 0.3, lean: 0.048, wheelie: 0, coast: 0.85, swap: 0.24, back: 7, slide: 0.5, rough: 0.7, ratios: [9, 15, 22, 28, 35], idle: 900, red: 6400, wave: 2 }, // Efe 1.6
  { wheelbase: 1.24, steer: 0.54, grip: 17.5, hold: 9, grab: 9.5, tight: 2.95, agile: 0.55, lean: 0.72, wheelie: 0, coast: 0.9, swap: 0.18, back: 2.6, rough: 0.6, ratios: [9, 15.5, 22, 30], idle: 1500, red: 8400, wave: 0 }, // Serçe 110
  { wheelbase: 1.4, steer: 0.54, grip: 16.5, hold: 10, grab: 10.5, tight: 2.8, agile: 0.52, lean: 0.8, wheelie: 1.2, coast: 1.5, swap: 0.15, back: 2.6, rough: 0.08, ratios: [9, 16, 24, 32, 40, 47.5], idle: 1700, red: 10500, wave: 3 }, // Dağcı 250
  { wheelbase: 1.4, steer: 0.48, grip: 18.5, hold: 11.6, grab: 11, tight: 2.65, agile: 0.46, lean: 0.84, wheelie: 1, coast: 1.25, swap: 0.14, back: 2.6, rough: 0.75, ratios: [12, 20, 28.5, 37, 45.5, 53.5], idle: 1300, red: 10500, wave: 4 }, // Şimşek 400
  { wheelbase: 1.62, steer: 0.46, grip: 13, hold: 8.2, grab: 10, tight: 2.15, agile: 0.26, lean: 0.62, wheelie: 0, coast: 1.6, swap: 0.2, back: 2.2, rough: 0.8, ratios: [13, 22.5, 32.5, 41.5, 50.5], idle: 800, red: 5600, wave: 5 }, // Kartal 700
  { wheelbase: 1.38, steer: 0.45, grip: 20.5, hold: 14, grab: 11.5, tight: 2.55, agile: 0.5, lean: 0.92, wheelie: 0.9, coast: 1.2, swap: 0.1, back: 2.4, rough: 1, ratios: [16.5, 25.5, 35, 44.5, 54.5, 64.5], idle: 1500, red: 13500, wave: 4 }, // Rüzgâr 600
  { car: true, wheelbase: 2.48, steer: 0.54, grip: 12.5, hold: 13.2, grab: 9.8, tight: 2, agile: 0.42, lean: 0.014, wheelie: 0, coast: 1.1, swap: 0.08, back: 8, slide: 0.66, rough: 1, ratios: [15, 25.5, 38.5, 52, 69], idle: 1100, red: 8800, wave: 2 }, // Ejder GT
  { wheelbase: 1.38, steer: 0.45, grip: 22, hold: 14.5, grab: 12, tight: 2.55, agile: 0.47, lean: 0.93, wheelie: 1.1, coast: 1.35, swap: 0.09, back: 2.4, rough: 1, ratios: [19, 29, 39, 48.5, 57.5, 67.5], idle: 1600, red: 14500, wave: 4 }, // Yıldırım 1000
  { wheelbase: 1.4, steer: 0.45, grip: 22.5, hold: 13.8, grab: 12.2, tight: 2.5, agile: 0.42, lean: 0.9, wheelie: 1.05, coast: 1.45, swap: 0.09, back: 2.4, rough: 1, ratios: [20, 30, 40.5, 50, 59.5, 69], idle: 1400, red: 13800, wave: 4 }, // Karayel 1100
  { wheelbase: 1.4, steer: 0.48, grip: 20, hold: 12.8, grab: 11.8, tight: 2.6, agile: 0.48, lean: 0.88, wheelie: 1.15, coast: 1.35, swap: 0.12, back: 2.5, rough: 0.9, ratios: [15, 23.5, 32, 40, 47.5, 55], idle: 1300, red: 11500, wave: 4 }, // Kızıl 07
  { car: true, wheelbase: 2.48, steer: 0.54, grip: 9, hold: 8.2, grab: 6.8, tight: 1.9, agile: 0.28, lean: 0.052, wheelie: 0, coast: 0.75, swap: 0.24, back: 7, slide: 0.5, rough: 0.7, ratios: [9, 15, 22, 28, 35], idle: 900, red: 6400, wave: 2 }, // Taksi
  { wheelbase: 1.4, steer: 0.47, grip: 23, hold: 13.4, grab: 12.2, tight: 2.6, agile: 0.5, lean: 0.87, wheelie: 1.3, coast: 1.85, swap: 0.08, back: 2.5, rough: 0.9, ratios: [18.5, 29, 40, 50, 59.5, 69], idle: 1500, red: 12500, wave: 4 }, // Akrep 900
  { wheelbase: 1.4, steer: 0.45, grip: 24.5, hold: 15.4, grab: 12.8, tight: 2.5, agile: 0.5, lean: 0.95, wheelie: 1.1, coast: 1.4, swap: 0.07, back: 2.4, rough: 1, ratios: [19.5, 30.5, 41, 51.5, 60.5, 70.5], idle: 1600, red: 14500, wave: 4 }, // Bora RR
  { wheelbase: 1.41, steer: 0.44, grip: 27, hold: 17.4, grab: 14, tight: 2.45, agile: 0.52, lean: 1, wheelie: 1.15, coast: 1.7, swap: 0.05, back: 2.4, rough: 1, ratios: [20, 32, 43.5, 53.5, 63, 72], idle: 1900, red: 17000, wave: 4 }, // Fırtına GP
  { car: true, wheelbase: 2.82, steer: 0.54, grip: 13, hold: 10.8, grab: 12.5, tight: 1.95, agile: 0.27, lean: 0.026, wheelie: 0, coast: 0.6, swap: 0.13, back: 8, slide: 0.55, rough: 0.3, ratios: [11, 18.5, 26.5, 35.5, 44.5, 54, 63, 72], idle: 800, red: 7300, wave: 2 }, // Zifir V6
];

/**
 * Direksiyonun parmağa uyması, her adımda: s şimdiki hâli, x istenen (−1…1).
 * Düğmeye basılı tuttukça artar, bırakınca kendini toplar. Hızlandıkça ağırlaşır: otobanda küçük bir dokunuş şerit içinde kalır.
 */
export function steerTo(n, s, x, sensitivity = 1) {
  const v = abs(n.v),
    slow = HANDLING[n.b].car ? 0 : max(0, 1 - v / 17.5),
    fast = ease(16, 62, v),
    k = x ? (0.115 + 0.105 * slow) * (1 - 0.5 * fast) : 0.24 + 0.07 * slow;
  return s + (x - s) * k * sensitivity;
}

/** Motorun devri, kırmızı çizgisi ve vitesi. top: modifiyenin son hız çarpanı */
export function engineAt(n, top) {
  const h = HANDLING[n.b],
    v = abs(n.v),
    i = min(h.ratios.length, n.gear || 1),
    r = i ? v / (h.ratios[i - 1] * top) : min(0.9, v / 27 + max(0, n.throttle || 0) * 0.42);
  // patinajda devir hızı beklemez
  return { rpm: round(h.idle + (h.red - h.idle) * min(1, max(r, n.spin || 0))), red: h.red, gear: n.v < -0.02 ? "R" : i || "D" };
}

/** Aracı durdurur: hız, yatış, yanlama, hepsi sıfırlanır. */
export function halt(n) {
  n.v = n.lift = n.lean = n.pitch = n.turn = n.shift = n.yaw = n.throttle = n.tip = n.bite = n.slip = n.spin = n.whirl = n.smoke = 0;
  n.braking = n.holdBrake = n.hand = false;
  n.gear = 1;
}

/** Burnu yol yönüne göre: -π…π */
const turnTo = (from, to) => atan2(sin(to - from), cos(to - from));
/** Dururken el frenini çekip yön veren kuvvetli araba bu kadar adım sonra (gazsız 1 sn) olduğu yerde spin atar. */
const WHIRL = 22;

/**
 * Bir adım sürer: hızı, yönü ve duruşu değiştirir; yeri değiştirmez. Araç n.a - n.slip yönüne gider.
 * x direksiyon −1…1, gas gaz (+) ya da fren (−), button motorda ön kaldırma, arabada el freni,
 * car aracın satırı (power, brake), top son hız, tune modifiye çarpanları, rough zeminin gevşekliği 0…1,
 * way yolun yönü (yoksa null): eller boştayken araç yola paralel kalır
 */
export function driveStep(n, x, gas, button, { car, top, tune, rough = 0, way = null }) {
  const h = HANDLING[n.b],
    v = n.v,
    c = abs(v),
    hand = !!h.car && button > 0;
  if (h.wheelie && button > 0 && gas >= 0) gas = 1;
  // giderken basılan fren durdurur; geri gitmek için bırakıp yeniden basılır
  if (gas >= 0) n.holdBrake = false;
  else if (v > 0) n.holdBrake = true;
  n.braking = gas < 0 && n.holdBrake;
  n.hand = hand;
  n.throttle = gas > 0 ? gas : 0;

  // --- vites ---
  const list = h.ratios;
  let gear = min(list.length, n.gear || 1);
  n.shift = max(0, (n.shift || 0) - STEP);
  if (gear && !n.shift) {
    const was = gear;
    if (gear < list.length && v > list[gear - 1] * 0.94 * tune.top) gear++;
    else if (gear > 1 && v < list[gear - 2] * 0.72 * tune.top) gear--;
    if (gear !== was) n.shift = h.swap;
  }
  n.gear = gear;

  // --- tutunma: gevşek zemin ve fren azaltır, virajda harcanan gaza kalmaz ---
  const loose = rough * h.rough,
    city = h.car ? 0 : 1 - ease(8.33, 17.5, c), // mahallede motor daha çok kırar
    fast = ease(16.7, 42, c),
    brake = n.braking ? min(1, -gas) * min(1, c / 7) : 0,
    side = (h.grip * (1 + city * 0.44) * (1 - fast) + h.hold * fast) * tune.hold * (1 - 0.42 * loose) * sqrt(1 - ((h.car ? 0.4 : 0.72) * brake) ** 2),
    spent = min(0.95, abs((n.yaw || 0) * v) / side) ** 2,
    power = car.power * tune.pull * (gear ? 1.09 - 0.047 * (gear - 1) : 1),
    grab = (h.grab + 0.3 * c) * (1 - 0.45 * loose),
    pull = min(power * n.throttle * (n.shift ? 0.34 : 1), grab) * sqrt(1 - 0.7 * spent),
    slip = n.slip || 0;

  // --- hız ---
  n.bite = n.braking ? min(1, (n.bite || 0) + STEP * 6.5) : 0; // fren birden değil, çeyrek saniyeden kısa sürede dolar
  let a = hand ? -5.4 * sign(v) * min(1, c) : gas > 0 ? pull : 0;
  if (gas < 0) a += n.braking ? gas * car.brake * tune.stop * (0.45 + 0.55 * n.bite) * (1 - 0.38 * loose) : gas * (h.car ? 3.4 : 2.25);
  const drag = 0.42 + 0.0018 * v * v + (gas === 0 && !hand ? min(c, h.coast) : 0) + (1.3 * spent * min(1, c / 12) + 3.4 * abs(slip) * min(1, c / 6)) + loose * min(3, c * 0.16);
  let to = min(top, max(-h.back, v + STEP * a));
  to = sign(to) * max(0, abs(to) - drag * STEP);
  n.v = (n.braking || hand) && v >= 0 ? max(0, to) : to;
  // patinaj: motorun gücü lastiğin taşıdığından çok
  n.spin = !hand && power * n.throttle > grab * 1.02 && c < 9 && !n.shift ? min(1, (n.spin || 0) + 0.12) : max(0, (n.spin || 0) - 0.06);

  // --- ön kaldırma: düğmeyle dikilir; kuvvetli motor kalkışta kendiliğinden birkaç derece hafifler ---
  const lift = n.lift || 0;
  let up = 0;
  if (h.wheelie && v > 2) {
    if (button > 0 && gas > 0.45) up = min(0.66, (v - 2) * 0.15 * h.wheelie);
    else if (n.throttle > 0.9 && gear < 3) up = clamp((pull - 10.4) * 0.03, 0, 0.075);
  }
  n.lift = lift + (up - lift) * (gas < 0 ? 0.22 : up < 0.1 ? 0.11 : 0.073);

  // --- dönüş: araç direksiyona ağırlığı kadar geç uyar ---
  const angle = (h.steer + city * (n.b === 0 ? 0.15 : 0.204)) / (1 + c * 0.052),
    most = min(h.tight, side / max(c, 1)) * (slip ? 1 - 0.25 * min(1, abs(slip) * 2) : 1);
  n.tip = (n.tip || 0) + (x - (n.tip || 0)) * h.agile * (1 - 0.5 * fast);
  if (!x && abs(n.tip) < 0.004) n.tip = 0;
  let yaw = n.tip * (1 - n.lift) * clamp((v * tan(angle)) / h.wheelbase, -most, most);
  // eller boştayken yola paralel kalır: otobanın geniş kavisini de izler
  if (way !== null && !x && !hand && v > 9 && abs(n.tip) < 0.05) {
    const off = turnTo(n.a, way);
    if (abs(off) < 0.13) yaw += off * 1.5 * min(1, (v - 9) / 12);
  }
  if (h.car) yaw = slide(n, h, { x, gas, hand, c, side, yaw, strong: power > 5.5 });
  n.yaw = c < 0.04 && !n.whirl ? 0 : yaw;
  n.a += n.yaw * STEP;

  // --- duruş ---
  const wheel = c > 1.5 ? atan((h.wheelbase * n.yaw) / v) : n.tip * angle;
  n.turn = h.car ? clamp(wheel / h.steer - (n.slip || 0) * 1.6, -1.1, 1.1) : wheel / 0.62;
  // motor yavaşken az, hızlıyken kendi sınırına kadar yatar; arabanın gövdesi virajda dışarı doğru azıcık esner
  const cap = h.lean * (0.55 + 0.45 * ease(4, 14, c)),
    lat = (n.v * n.yaw) / G,
    tilt = h.car ? h.lean * clamp(lat, -1.4, 1.4) : clamp(-atan(lat), -cap, cap);
  n.lean = (n.lean || 0) + (tilt - (n.lean || 0)) * (h.car ? 0.1 : 0.15);
  n.pitch = (n.pitch || 0) + (((n.v - v) * 0.008) / STEP - (n.pitch || 0)) * 0.16;
  // lastik dumanı: yanlarken, el freni kilitleyince ve patinajda
  const drift = abs(n.slip || 0);
  n.smoke = max(drift > 0.12 && c > 2 ? min(1, drift * 1.9) : 0, n.spin > 0.35 ? n.spin * 0.75 : 0, hand && c > 5 ? 0.45 : 0);
}

/**
 * Yanlama: el freni arkayı salar, burun yoldan önce döner. Direksiyon kırıkken gaz verirsen sürer; düzeltince ya da gazı
 * kesince lastik tutar, araba burnunun gösterdiği yere gider. Yolun dönüş hızını alır, burnun dönüş hızını verir.
 */
function slide(n, h, { x, gas, hand, c, side, yaw, strong }) {
  const now = n.slip || 0;
  n.whirl = hand && strong && abs(x) > 0.3 && c < 4 ? (n.whirl || 0) + (gas > 0.3 ? 1 : 0.4) : 0;
  if (n.whirl > WHIRL) {
    // olduğu yerde spin: ön tekerler durur, arka savrulur
    n.v += (2.4 - n.v) * 0.05;
    n.slip = now + (1.1 * x - now) * 0.06;
    n.spin = 1;
    return 2.7 * x * min(1, (n.whirl - WHIRL) / 30);
  }
  if (c < 1.5) return (n.slip = abs(now) < 0.01 ? 0 : now * 0.85), yaw;
  const same = now * x > 0.02;
  if (hand && abs(x) > 0.12 && c > 3.5) {
    n.slip = now + (h.slide * x - now) * 0.075;
    return yaw + (n.slip - now) / STEP;
  }
  if (same && gas > 0.3 && strong && c > 5) {
    n.slip = now + (clamp(now, -h.slide * abs(x), h.slide * abs(x)) * 0.985 - now) * 0.06;
    return yaw;
  }
  // toparlama: gidiş yönü burna yaklaşır, lastiğin gücü yettiği kadar hızlı
  if (now) {
    const back = min(abs(now), max(0.004, min(abs(now) * 0.07, (side * 1.05 * STEP) / c)));
    n.slip = abs(now) < 0.006 ? 0 : now - sign(now) * back;
  }
  return yaw;
}
