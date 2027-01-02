// Minibüs: dolmuş ve ambulans. Gövdesi arabalarınki gibi kıvrımlı yüzeydir (shell.js); far, ızgara ve cam yüzeyden kesilir.
import { HUES, numberPlate, sheetRim, tyreOf } from "./cars.js";
import { Bag, NOSE, REAR, bead, bell, cap, columns, cut, frame, lay, rail, silhouette, soft, starter, sunk, surface, tinted } from "./shell.js";

const { min, abs, hypot, PI } = Math;

/** Dingilin yarısı, tekerin yarıçapı, tekerin yana uzaklığı */
export const AXLE = 1.575,
  TYRE = 0.34,
  TRACK = 0.835;
const WHEEL = { axle: AXLE, tyre: TYRE, arch: 0.4 },
  hub = (z, y) => min(hypot(z + AXLE, y - TYRE), hypot(z - AXLE, y - TYRE));

// Kesitler: yükseklik, burnun z'si, kuyruğun z'si, yarı en, köşelerin derinliği ve sertliği (ön, arka)
const van = surface(
  [
    [0.28, -2.46, 2.56, 0.85, 0.42, 0.18, 3.4, 4.6],
    [0.33, -2.55, 2.63, 0.89, 0.44, 0.2, 3.4, 4.6],
    [0.42, -2.6, 2.665, 0.918, 0.45, 0.2, 3.4, 4.6],
    [0.54, -2.62, 2.68, 0.931, 0.45, 0.2, 3.4, 4.6],
    [0.68, -2.626, 2.688, 0.938, 0.45, 0.2, 3.4, 4.6],
    [0.82, -2.616, 2.692, 0.943, 0.45, 0.2, 3.4, 4.6],
    [0.9, -2.592, 2.693, 0.945, 0.44, 0.2, 3.4, 4.6],
    [0.96, -2.548, 2.693, 0.945, 0.42, 0.2, 3.4, 4.6],
    [1.01, -2.482, 2.692, 0.944, 0.39, 0.2, 3.3, 4.6],
    [1.06, -2.4, 2.69, 0.943, 0.36, 0.2, 3.2, 4.6],
    [1.11, -2.315, 2.688, 0.941, 0.33, 0.2, 3.1, 4.6],
    [1.16, -2.235, 2.686, 0.939, 0.3, 0.2, 3, 4.6],
    [1.2, -2.172, 2.684, 0.937, 0.28, 0.2, 3, 4.6],
  ],
  [
    [1.192, -2.178, 2.684, 0.936, 0.28, 0.2, 3, 4.6],
    [1.3, -2.1, 2.678, 0.932, 0.27, 0.2, 3, 4.6],
    [1.45, -1.995, 2.668, 0.925, 0.26, 0.2, 3, 4.6],
    [1.6, -1.89, 2.656, 0.916, 0.26, 0.2, 3, 4.5],
    [1.75, -1.788, 2.642, 0.905, 0.26, 0.2, 3, 4.4],
    [1.88, -1.7, 2.626, 0.892, 0.27, 0.2, 3, 4.2],
    [1.98, -1.625, 2.61, 0.876, 0.29, 0.21, 2.9, 4],
    [2.06, -1.545, 2.585, 0.85, 0.32, 0.23, 2.8, 3.8],
    [2.12, -1.45, 2.545, 0.806, 0.36, 0.26, 2.7, 3.5],
    [2.165, -1.32, 2.47, 0.735, 0.38, 0.28, 2.6, 3.2],
    [2.195, -1.13, 2.34, 0.62, 0.36, 0.28, 2.5, 3],
    [2.21, -0.9, 2.15, 0.45, 0.3, 0.24, 2.4, 2.8],
    [2.216, -0.6, 1.9, 0.24, 0.18, 0.16, 2.3, 2.6],
    [2.218, -0.35, 1.7, 0.05, 0.04, 0.04, 2.2, 2.4],
  ],
  (low, u, v, p) => {
    if (!low) return;
    const [, y, z] = p;
    // çamurluk ağzında kabartı, yanlarda boydan boya iki kıvrım
    p[0] += soft(0.55, 0.9, u) * soft(2.45, 2.1, u) * (0.014 * soft(0.47, 0.425, hub(z, y)) + 0.008 * bell((y - 1.13) / 0.02) - 0.006 * bell((y - 0.9) / 0.03));
  },
  2,
);

/** rough: uzaktan görünen sade hali, ince parçaları yoktur */
function build(rough) {
  const S = van,
    { front, rear, side, above } = S,
    job = starter(
      S,
      rough ? [[0, 2, 5, 8, 10, 12], [0, 0.3, 0.7], columns(-2.17, 2.47, [[-2.17, -1.1, 3], [-1.1, 1.1, 1], [1.1, 2.1, 3], [2.1, 2.47, 1]]), [0, 0.5, 0.95]] : [[0, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [0, 0.06, 0.14, 0.24, 0.36, 0.48, 0.6, 0.72, 0.82, 0.91, 0.97], columns(-2.17, 2.47, [[-2.17, -1.1, 9], [-1.1, 1.1, 4], [1.1, 2.1, 9], [2.1, 2.47, 1]]), [0, 0.15, 0.35, 0.6, 0.85, 0.97]],
      rough ? [[0, 6, 9, 11, 13], [0, 0.3, 0.7], 1, [0, 0.5, 0.95]] : [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], [0, 0.05, 0.25, 0.5, 0.72, 0.9], 3, [0, 0.15, 0.35, 0.6, 0.85, 0.97]],
      WHEEL,
    ),
    { bag, nose, tail, pit, gap } = job;
  // ---- camlar: yanda tek kuşak, araları siyah direk
  const BAND = [[-1.93, 1.265], [-1.545, 1.89], [-1.505, 1.92], [2.36, 1.92], [2.415, 1.87], [2.455, 1.31], [2.415, 1.265]],
    SCREEN = [[-0.79, 1.205], [0.79, 1.205], [0.83, 1.245], [0.785, 1.89], [0.74, 1.94], [-0.74, 1.94], [-0.785, 1.89], [-0.83, 1.245]],
    HATCH = frame(0.06, 1.27, 0.7, 1.89, 0.035),
    POSTS = [[-0.81, 0.05], [0.41, 0.045], [1.46, 0.04]];
  let panes = job.flank(BAND),
    posts;
  // direklerin ortasından ve aralarından bölünür: kesik düz çıksın
  for (const z of [-0.81, -0.2, 0.41, 0.935, 1.46]) panes = cut(panes, (p) => p[2] - z).flat();
  [posts, panes] = cut(panes, (p) => min(...POSTS.map(([z, w]) => abs(p[2] - z) - w)));
  const [cab, hold] = cut(panes, (p) => p[2] + 0.81);
  // boydan boya renkli kuşak ve altındaki ince çizgi
  for (const [y0, y1] of [[0.965, 1.075], [0.925, 0.945]]) bag.add("band", job.flank([[-2.3 + (y0 - 0.9) * 0.9, y0], [2.56, y0], [2.56, y1], [-2.3 + (y1 - 0.9) * 0.9, y1]]));
  bag.add("dark", posts);
  bag.add("glass", [...cab, ...nose(SCREEN)]);
  bag.add("pane", [...hold, ...tail(HATCH)]);
  // ---- far, sinyal, ızgara, stoplar
  const LAMP = [[0.46, 0.7], [0.79, 0.715], [0.805, 0.74], [0.795, 0.882], [0.775, 0.895], [0.49, 0.872], [0.46, 0.845]],
    WINK = [[0.818, 0.718], [0.9, 0.725], [0.905, 0.88], [0.808, 0.89]],
    GRILL = [[-0.02, 0.7], [0.42, 0.7], [0.44, 0.72], [0.44, 0.845], [0.42, 0.865], [-0.02, 0.865]],
    edge = (y) => S.round(2.2, y).p[0], // stopların köşeyi döndüğü yer
    strip = (y0, y1) => [[0.8, y0], [edge(y0), y0], [edge(y1), y1], [0.8, y1]],
    STOP = strip(0.82, 1.25),
    FRONT = [[0.15, -0.01], [0.145, 0.03], [0.1, 0.055], [-0.09, 0.06], [-0.14, 0.035], [-0.15, -0.01]],
    BACK = [[0.11, -0.01], [0.106, 0.05], [0.07, 0.068], [-0.07, 0.068], [-0.1, 0.04], [-0.11, -0.01]],
    ENDS = [[[...NOSE, 1.02, 1.04], 0.44, FRONT, -1.9], [REAR, 0.43, BACK, 2]];
  if (rough) {
    for (const [name, tris] of [["lamp", nose(LAMP)], ["amber", nose(WINK)], ["matte", nose(GRILL)], ["stop", tail(STOP)], ["paint", job.tris]]) bag.add(name, tris);
    job.wells(0.3, null, "", 8);
    for (const [us, y, list, z] of ENDS) bag.add("bumper", rail(S, [us[0], us[4], us[8], us.at(-1)], y, [list[0], list[2], list[3], list[5]], [0, y, z]));
    return bag.done();
  }
  // cam lastikleri
  const SEAL = bead(0.011, 0.007);
  bag.add("dark", lay([[0, 1.942], [0.74, 1.942], [0.787, 1.892], [0.832, 1.245], [0.79, 1.203], [0, 1.203]], front, SEAL, { step: 0.12 }));
  bag.add("dark", lay(HATCH, rear, SEAL, { closed: true, step: 0.14 }));
  bag.add("dark", lay(BAND, side, SEAL, { closed: true, step: 0.3 }));
  bag.add("dark", lay([[-1.53, 1.27], [-1.53, 1.9]], side, bead(0.011, 0.006), { step: 0.3 }));
  // ön cam altındaki siyah kapak
  bag.add("matte", nose([[-0.8, 1.155], [0.8, 1.155], [0.84, 1.2], [-0.84, 1.2]]));
  // ---- ön
  bag.add("lamp", sunk(nose(LAMP), 0.006));
  bag.add("amber", sunk(nose(WINK), 0.004));
  pit("dark", nose(GRILL), GRILL, front, 0.03);
  for (let i = 0; i < 4; i++) bag.add("silver", lay([[0, 0.727 + i * 0.037], [0.43, 0.727 + i * 0.037]], front, bead(0.006, 0.008), { step: 0.22, sink: 0.014 }));
  bag.add("chrome", lay(LAMP, front, bead(0.006, 0.009), { closed: true, step: 0.2 }));
  for (let i = 1; i < 7; i++) bag.add("rib", lay([[0.46 + i * 0.048, 0.716], [0.46 + i * 0.048, 0.876]], front, [[-0.002, 0], [0.002, 0]], { step: 0.2, sink: 0.003 }));
  gap([[0, 0.93], [0.5, 0.93], [0.78, 0.942], [0.84, 0.98], [0.85, 1.15]], front);
  // ---- arka: iki kanatlı kapı, dik stoplar
  bag.add("amber", sunk(tail(strip(1.13, 1.25)), 0.002));
  bag.add("white", sunk(tail(strip(0.82, 0.92)), 0.002));
  bag.add("stop", sunk(tail(STOP), 0.002));
  bag.add("gap", lay(STOP, rear, bead(0.006, 0.01), { closed: true, step: 0.2 }));
  for (const y of [0.92, 1.13]) bag.add("gap", lay([[0.8, y], [edge(y), y]], rear, bead(0.003, 0.004), { step: 0.2 }));
  bag.add("brake", lay([[0.862, 0.95], [0.862, 1.1]], rear, [[-0.05, 0.007], [0.05, 0.007]], { step: 0.1 }));
  gap([[0, 0.56], [0, 2.03]], rear, 1, 0.006);
  gap([[0, 2.03], [0.7, 2.03], [0.765, 1.97], [0.765, 0.56]], rear);
  // ---- alt: mat marşpiyel, gerisi boya
  bag.add("matte", job.cut((p) => p[1] - 0.36));
  job.inside(1.2, posts);
  bag.add("paint", job.tris);
  job.floor(0.28);
  job.wells(0.3, [[0.024, -0.004], [0.012, 0.012], [-0.022, 0.012], [-0.036, 0]], "matte");
  // ön kapılar; sağda sürgülü kapı ile rayı, solda sac ek yeri
  gap([[-1.935, 1.245], [-1.95, 0.9], [-1.945, 0.5]], side);
  gap([[-1.17, 0.41], [-0.85, 0.41], [-0.81, 0.45], [-0.81, 1.25]], side);
  gap([[-0.735, 1.25], [-0.735, 0.41], [0.37, 0.41], [0.41, 0.45], [0.41, 1.25]], side, 1);
  bag.add("gap", lay([[0.45, 1.19], [2.1, 1.19]], side, bead(0.011, 0.003), { step: 0.3 }), 1);
  gap([[0.41, 1.25], [0.41, 0.37]], side, -1);
  gap(frame(1.9, 0.98, 2.06, 1.11, 0.02), side, -1);
  // koruma çıtası, yağmur oluğu, tavan kaburgaları
  for (const [a, b] of [[-1.08, 1.08], [2.08, 2.42]]) bag.add("matte", lay([[a, 0.66], [b, 0.66]], side, [[-0.036, 0], [-0.028, 0.014], [0.028, 0.014], [0.036, 0]], { step: 0.5 }));
  bag.add("paint", lay([[-1.46, 1.965], [2.38, 1.965]], side, bead(0.008, 0.011), { step: 0.4 }));
  for (const x of [0.16, 0.38, 0.58]) bag.add("paint", lay([[x, -0.42], [x, 1.7]], above, bead(0.022, 0.012), { step: 0.45 }));
  // ---- tamponlar
  for (const [us, y, list, z] of ENDS) (bag.add("bumper", rail(S, us, y, list, [0, y, z])), bag.add("bumper", cap(S, us.at(-1), y, list, [0.6, y, z])));
  bag.add("lamp", lay([[0.56, 0.455], [0.7, 0.455]], front, [[-0.034, 0.062], [0, 0.068], [0.034, 0.062]], { step: 0.07 }));
  return bag.done();
}

const models = {},
  modelOf = (rough) => (models[rough ? 1 : 0] ||= build(rough)),
  // ambulansın arka camları buzlu, kuşağı kırmızıdır
  hue = (name, job) => ({ bumper: 0x2a2822, pane: job === "ambulans" ? 0xcfcfca : HUES.glass, band: job === "ambulans" ? 0xc81e28 : 0x244f8f })[name] ?? HUES[name];
/** Yere düşen gölgenin sade biçimi */
export const vanShade = () => (models.shade ||= silhouette(van));
/** Frene basınca yanan parçalar */
export const vanBrake = () => modelOf().brake.clone();

/** Tavandakiler: dolmuşun tabelası ya da ambulansın ikaz lambaları */
function crown({ o, rbox, box }, job) {
  rbox(o, job === "ambulans" ? 0xc81e28 : 0xf3f0e4, 0, 2.325, -1.04, 0.9, 0.19, 0.13);
  for (const q of [-1, 1]) box(o, HUES.matte, q * 0.3, 2.22, -1.04, 0.05, 0.06, 0.09);
  if (job === "ambulans") {
    box(o, HUES.matte, 0, 2.235, -0.55, 1.46, 0.05, 0.28);
    for (const q of [-1, 1]) rbox(o, 0x2356e8, q * 0.5, 2.31, -0.55, 0.44, 0.12, 0.22);
    rbox(o, 0xe8edf2, 0, 2.3, -0.55, 0.5, 0.09, 0.2);
  } else for (const z of [0.3, 1.35]) rbox(o, 0xe3e4df, 0, 2.235, z, 0.62, 0.05, 0.46);
}
/** Uzaktan görünen sade minibüs. shut: camı kapkara çizilir (içi görünmeyen araçta) */
export function vanFar(h, paint, shut, job) {
  const { o, part, box } = h;
  for (const [name, g] of Object.entries(modelOf(true))) if (shut || (name !== "glass" && name !== "pane")) part(o, g, name === "paint" ? paint : hue(name, job), 0, 0, 0);
  for (const q of [-1, 1]) box(o, HUES.matte, q * 1.1, 1.47, -1.95, 0.13, 0.29, 0.075);
  crown(h, job);
}

/**
 * Gövdeyi kurar. h: { o, part, rbox, rod, box, block, seated, ring }
 * open: içi görünen araçta { people, glass, room, folk }
 */
export function vanBody(h, paint, open, job) {
  const { o, part, rbox, rod, box, block, seated } = h,
    model = modelOf(),
    spot = (q, z, y, out = 0) => {
      const { p, n } = van.side(z, y);
      return [q * (p[0] + n[0] * out), p[1] + n[1] * out, p[2]];
    },
    face = (x, y, out) => {
      const { p, n } = van.front(x, y);
      return [Math.sign(x) * p[0] + n[0] * out * Math.sign(x), p[1] + n[1] * out, p[2] + n[2] * out];
    };
  for (const [name, g] of Object.entries(model)) {
    if (open && (name === "glass" || name === "pane")) open.glass.push(g.clone());
    else if (name === "paint") part(o, g, paint, 0, 0, 0);
    else if (hue(name) !== undefined) part(o, g, hue(name, job), 0, 0, 0);
  }
  for (const q of [-1, 1]) {
    // ayna, kapı kolları, arka kapının menteşeleri
    for (const y of [1.38, 1.56]) rod(o, HUES.matte, spot(q, -1.8, y), [q * 1.07, y, -1.94], 0.012);
    (rbox(o, HUES.matte, q * 1.1, 1.47, -1.95, 0.13, 0.29, 0.075), box(o, 0xc6ced4, q * 1.1, 1.47, -1.9105, 0.105, 0.25, 0.004));
    const d = spot(q, -0.95, 1.13, 0.006);
    (box(o, HUES.dark, ...d, 0.014, 0.05, 0.19), rbox(o, HUES.matte, d[0] + q * 0.014, d[1], d[2], 0.018, 0.022, 0.16));
    for (const y of [0.72, 1.16, 1.84]) rbox(o, HUES.matte, q * 0.775, y, van.rear(0.775, y).p[2] + 0.008, 0.06, 0.05, 0.025);
    // silecekler
    const a = q > 0 ? 0.42 : -0.16;
    rod(o, HUES.dark, face(a, 1.215, 0.014), face(a - 0.5, 1.262, 0.014), 0.007);
  }
  const s = spot(1, -0.62, 1.13, 0.014);
  rbox(o, HUES.matte, ...s, 0.02, 0.05, 0.17);
  rbox(o, HUES.matte, 0.1, 0.98, van.rear(0.1, 0.98).p[2] + 0.014, 0.13, 0.05, 0.026);
  (numberPlate(h, 0.49, van.front(0, 0.49).p[2] - 0.066, -1), numberPlate(h, 0.74, van.rear(0.36, 0.74).p[2] + 0.004, 1, 1, -0.37));
  crown(h, job);
  if (open) {
    // içi: iç kaplama, göğüs, direksiyon, koltuk sıraları ve yolcular
    open.room.push((model.room ||= tinted(model.lining, 0xa9a69d)).clone(), (model.deck ||= tinted(model.sole, 0x17181c)).clone());
    open.room.push(block(1.56, 0.1, 0.3, 0, 1.25, -1.86, 0x24262b), h.ring([-0.5, 1.36, -1.6]));
    for (const z of [-0.92, 0.2, 1.12, 2.06]) for (const u of [-0.5, 0.5]) open.room.push(block(0.62, 0.34, 0.1, u, 1.42, z, 0x4a5a78));
    for (const [q, x, z] of open.people) open.folk.push(...seated(q).map((g) => g.translate(x, 1.08, z)));
  }
}

let wheel = null;
/** d: tekerin takımı, s: dış yanı (±1) */
export function vanWheel({ part }, d, s) {
  if (!wheel) {
    const bag = new Bag(),
      add = (kind, tris) => bag.add(kind, tris, 1);
    (tyreOf(add, TYRE, 0.216, 24), sheetRim(add, 0.216, 8, 0.021));
    wheel = bag.done();
  }
  const hues = { tyre: 0x14120e, dark: 0x0b0905, lip: 0xe3e6ea, rim: 0xb2b2b2, hub: 0x2a2822 };
  for (const [name, g] of Object.entries(wheel)) part(d, g, hues[name], 0, 0, 0).rotation.y = s > 0 ? 0 : PI;
}
