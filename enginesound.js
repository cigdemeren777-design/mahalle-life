// Motosiklet sesleri. Kayıt kullanılmaz: her motorun ateşleme sırası örnek örnek hesaplanır,
// sonra egzoz borusunun tınısından geçirilir. Devir arttıkça aynı ses hızlanır, gaz açılınca sertleşir.
const TURN = 720; // dört zamanlı motorda bir çevrim iki devirdir
/**
 * fire: bir çevrimde ateşleme açıları · rough: silindirler arası fark · sharp: patlamanın sertliği
 * pipe: egzozun tınısı [Hz, dB, darlık] · dark: gaz kesikken en yüksek frekans · open: tam gazda eklenen · loud: ses
 */
export const ENGINES = {
  // 50–125'lik tek silindirler
  scooter: { fire: [0], rough: 0.05, sharp: 0.5, pipe: [[190, 5, 1.2], [900, 4, 2], [2300, 3, 2]], dark: 900, open: 1700, loud: 0.8, air: 0.05 },
  single: { fire: [0], rough: 0.12, sharp: 0.8, pipe: [[130, 7, 1.3], [520, 5, 2], [1900, 4, 1.6]], dark: 800, open: 2600, loud: 1, air: 0.06 },
  // V iki silindir: aralıklı, pat pat
  vtwin: { fire: [0, 405], rough: 0.16, sharp: 0.55, pipe: [[78, 8, 1], [240, 5, 1.6], [1100, 3, 1.5]], dark: 520, open: 1500, loud: 1.15, air: 0.03 },
  // sokak dörtlüsü: düzgün, tiz
  four: { fire: [0, 180, 360, 540], rough: 0.1, sharp: 0.8, pipe: [[230, 5, 1.2], [950, 5, 1.8], [2900, 5, 1.6]], dark: 900, open: 4600, loud: 1, air: 0.08 },
  // çapraz krank: dörtlü ama homurtulu
  cross: { fire: [0, 270, 450, 540], rough: 0.14, sharp: 0.85, pipe: [[150, 7, 1.2], [620, 6, 1.7], [2300, 5, 1.6]], dark: 800, open: 4000, loud: 1.05, air: 0.08 },
  // 900 üç silindir: ıslıklı, boğuk hırıltı
  triple: { fire: [0, 240, 480], rough: 0.2, sharp: 0.95, pipe: [[170, 7, 1.2], [760, 6, 2], [2500, 6, 1.7]], dark: 850, open: 4300, loud: 1.1, air: 0.1 },
  // 1000 sıra dört, açık egzoz: çığlık
  litre: { fire: [0, 180, 360, 540], rough: 0.24, sharp: 1.15, pipe: [[210, 7, 1.1], [820, 6, 1.6], [2100, 6, 1.6], [4300, 5, 1.8]], dark: 1100, open: 7200, loud: 1.2, air: 0.13 },
  // 1000 V4 pist motoru: aralıklı ateşleme, sert ve gür
  vfour: { fire: [0, 90, 290, 380], rough: 0.2, sharp: 1.3, pipe: [[140, 8, 1.1], [560, 7, 1.6], [1700, 6, 1.6], [3800, 5, 1.8]], dark: 1100, open: 7600, loud: 1.25, air: 0.14 },
  // 2.9 çift turbo V6 (Zifir): alçak, tok hırıltı; gazda sertleşip bağırır
  v6: { fire: [0, 120, 240, 360, 480, 600], rough: 0.22, sharp: 1.0, pipe: [[95, 8, 1.1], [330, 7, 1.5], [1050, 5, 1.6], [2600, 4, 1.7]], dark: 700, open: 4200, loud: 1.2, air: 0.12 },
};
/** Araç numarası → motor. Burada olmayanlar (öteki arabalar) eski sesini korur. */
export const ENGINE_OF = { 0: "scooter", 1: "single", 3: "scooter", 4: "single", 5: "four", 6: "vtwin", 7: "four", 9: "four", 10: "cross", 11: "four", 13: "triple", 14: "litre", 15: "vfour", 16: "v6" };
const LOOPS = [2600, 5200, 10400], // her motorun üç devirde hesaplanmış döngüsü
  CYCLES = 16;

/** Bir devirde CYCLES çevrimlik kusursuz dönen ses */
function loop(ctx, e, rpm) {
  let rate = ctx.sampleRate,
    n = Math.round((CYCLES * 120 * rate) / rpm),
    buf = ctx.createBuffer(1, n, rate),
    d = buf.getChannelData(0),
    seed = 7,
    rnd = () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647 - 0.5),
    level = e.fire.map((_, i) => 1 + e.rough * [0.6, -1, 0.9, -0.5][i % 4]),
    rise = 0.00016 / e.sharp,
    fall = 0.0019 / (0.6 + 0.4 * e.sharp),
    back = 0.0031 + 0.0009 * e.fire.length * 0.25;
  for (let c = 0; c < CYCLES; c++)
    e.fire.forEach((deg, i) => {
      let at = ((c + deg / TURN) * 120 * rate) / rpm + rnd() * rate * 0.00012,
        a = level[i] * (1 + rnd() * 0.14),
        long = Math.min(n, Math.round(rate * 0.016));
      for (let k = 0; k < long; k++) {
        let t = (k - (at - Math.floor(at))) / rate;
        if (t < 0) continue;
        // basınç darbesi, borunun ucundan dönen ters dalga ve yanma hışırtısı
        let v = (1 - Math.exp(-t / rise)) * Math.exp(-t / fall),
          u = t - back;
        if (u > 0) v -= 0.55 * (1 - Math.exp(-u / (rise * 2.5))) * Math.exp(-u / (fall * 1.3));
        v += rnd() * 1.5 * e.sharp * Math.exp(-t / 0.0011) * (t < 0.006 ? 1 : 0);
        d[(Math.floor(at) + k) % n] += a * v;
      }
    });
  let mean = 0,
    sum = 0;
  for (let v of d) mean += v / n;
  for (let k = 0; k < n; k++) ((d[k] -= mean), (sum += d[k] ** 2));
  let g = 0.2 / Math.sqrt(sum / n);
  for (let k = 0; k < n; k++) d[k] *= g;
  return buf;
}
/** Dönen işlev: tick(tür, devir, kırmızı çizgi, gaz, vites değişiyor mu, egzoz takılı mı, açık mı) */
export function makeBikeSound(ctx, out) {
  let drive = ctx.createGain(),
    bend = ctx.createWaveShaper(),
    tone = ctx.createBiquadFilter(),
    rumble = ctx.createBiquadFilter(),
    main = ctx.createGain(),
    pops = ctx.createGain(),
    pipes = [0, 1, 2, 3].map(() => {
      let f = ctx.createBiquadFilter();
      f.type = "peaking";
      return f;
    }),
    curve = new Float32Array(1025);
  for (let i = 0; i <= 1024; i++) curve[i] = Math.tanh((i / 512 - 1) * 2.2) / Math.tanh(2.2);
  bend.curve = curve;
  main.gain.value = 0;
  tone.type = "lowpass";
  tone.Q.value = 0.6;
  rumble.type = "highpass";
  rumble.frequency.value = 45;
  drive.connect(bend);
  pipes.reduce((a, f) => (a.connect(f), f), bend).connect(rumble).connect(tone).connect(main).connect(out);
  pops.connect(pipes[0]);
  // hava girişinin hışırtısı
  let hissBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate),
    h = hissBuf.getChannelData(0);
  for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
  let hiss = ctx.createBufferSource(),
    band = ctx.createBiquadFilter(),
    breath = ctx.createGain();
  hiss.buffer = hissBuf;
  hiss.loop = true;
  band.type = "bandpass";
  band.Q.value = 0.7;
  breath.gain.value = 0;
  hiss.connect(band).connect(breath).connect(main);
  hiss.start();

  let made = {},
    live = null,
    now = null,
    was = 0,
    peak = 0,
    popAt = 0;
  const pick = (name) => {
    let e = ENGINES[name],
      bufs = (made[name] ??= LOOPS.map((r) => loop(ctx, e, r))),
      t = ctx.currentTime + 0.02;
    live?.forEach((q) => (q.g.gain.setTargetAtTime(0, ctx.currentTime, 0.02), q.s.stop(t + 0.15)));
    live = bufs.map((b) => {
      let s = ctx.createBufferSource(),
        g = ctx.createGain();
      ((s.buffer = b), (s.loop = true), (g.gain.value = 0), s.connect(g).connect(drive), s.start(t));
      return { s, g };
    });
    pipes.forEach((f, i) => {
      let [hz, db, q] = e.pipe[i] || [1000, 0, 1];
      ((f.frequency.value = hz), (f.gain.value = db), (f.Q.value = q));
    });
    now = name;
  };
  /** Gaz kesilince egzozda patlayan yanmamış benzin */
  const pop = (t, a) => {
    let s = ctx.createBufferSource(),
      g = ctx.createGain();
    s.buffer = hissBuf;
    g.gain.setValueAtTime(a, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.035 + Math.random() * 0.03);
    s.connect(g).connect(pops);
    s.start(t, Math.random() * 0.8, 0.09);
  };
  return (b, rpm, red, gas, shift, pipe, on) => {
    let name = ENGINE_OF[b],
      t = ctx.currentTime;
    if (!name || !on) {
      (main.gain.setTargetAtTime(0, t, 0.041), (was = 0), (peak = 0));
      return !!name;
    }
    name !== now && pick(name);
    let e = ENGINES[name],
      load = Math.max(0, Math.min(1, gas)),
      high = Math.min(1, rpm / red),
      idle = Math.max(0, 1 - high * 5),
      turn = rpm * (1 + (0.012 * Math.sin(t * 9) + 0.01 * Math.sin(t * 23)) * idle);
    // kırmızı çizgide devir kesici
    let cut = high > 0.985 && load > 0.5 && Math.sin(t * 95) > 0.25 ? 0.35 : 1;
    live.forEach((q, i) => {
      let x = Math.log2(turn / LOOPS[i]),
        k = i === 0 ? Math.min(1, Math.max(0, 1 - x)) : i === 2 ? Math.min(1, Math.max(0, 1 + x)) : Math.max(0, 1 - Math.abs(x));
      q.s.playbackRate.setTargetAtTime(turn / LOOPS[i], t, 0.02);
      q.g.gain.setTargetAtTime(Math.sin((k * Math.PI) / 2), t, 0.025);
    });
    drive.gain.setTargetAtTime(0.7 + 1.5 * load * e.sharp, t, 0.03);
    tone.frequency.setTargetAtTime(Math.min(17000, (e.dark + rpm * 0.14 + (0.25 + 0.75 * high) * e.open * load) * (1 + 0.35 * pipe)), t, 0.04);
    band.frequency.setTargetAtTime(700 + 2600 * high, t, 0.05);
    breath.gain.setTargetAtTime(e.air * load * (0.2 + high), t, 0.05);
    main.gain.setTargetAtTime((shift ? 0.3 : cut) * e.loud * (0.085 + 0.005 * high + 0.02 * load) * (1 + 0.12 * pipe), t, shift || cut < 1 ? 0.008 : 0.031);
    // vites atınca tek "pat", yüksek devirde gaz kesince çıtırtı
    let wild = e.sharp > 0.9 ? 1 : pipe ? 0.6 : 0;
    if (wild) {
      if (shift && !was) pop(t + 0.02, 0.9 * wild);
      peak = load > 0.6 && high > 0.5 ? t : peak;
      if (load < 0.1 && high > 0.35 && t - peak < 1.4 && t > popAt) {
        popAt = t + 0.05 + Math.random() * 0.16;
        pop(t + 0.01, (0.35 + Math.random() * 0.7) * wild);
      }
    }
    was = shift;
    return true;
  };
}
