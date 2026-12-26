// Oyunun sesleri burada, çalışırken üretilir; yalnızca konuşmalar kayıttır (voices.js).
// Konumlu sesler dinleyiciye uzaklığa göre kısılır, sağa sola dağılır.
import { makeVoices } from "./voices.js";

const { sin, cos, PI, hypot, min, max, random, exp } = Math;
const clamp = (v, a, b) => min(b, max(a, v));
const VOWELS = [
  [820, 1250],
  [520, 1850],
  [330, 2250],
  [520, 900],
  [360, 820],
  [420, 1400],
  [340, 1700],
];

export function makeSound(ctx) {
  const master = ctx.createGain(),
    squash = ctx.createDynamicsCompressor();
  master.gain.value = 0.9;
  squash.threshold.value = -16;
  squash.ratio.value = 5;
  master.connect(squash).connect(ctx.destination);
  // Konuşma dışındaki her ses buradan geçer: biri konuşurken motor ve sokak biraz kısılır.
  const bed = ctx.createGain();
  bed.connect(master);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  {
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
  }
  const ear = { x: 0, z: 0, yaw: 0, inside: false },
    voices = makeVoices(ctx, master, ear);

  /** Sesin çıkacağı nokta. x verilmezse dinleyicinin kendisi. */
  function spot(x, z, size = 7) {
    const g = ctx.createGain();
    let pan = 0;
    if (x == null) g.gain.value = 1;
    else {
      const dx = x - ear.x,
        dz = z - ear.z,
        d = hypot(dx, dz);
      g.gain.value = 1 / (1 + (d / size) ** 2);
      pan = d < 0.6 ? 0 : clamp((dx * cos(ear.yaw) + dz * sin(ear.yaw)) / d, -1, 1) * min(0.8, d / 6);
    }
    if (ctx.createStereoPanner && pan) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      g.connect(p).connect(bed);
    } else g.connect(bed);
    return g;
  }
  /** Süzülmüş gürültü vuruşu */
  function hiss(to, { f = 1000, f2 = f, q = 0.7, type = "bandpass", a = 0.002, d = 0.1, v = 0.3, at = 0 }) {
    const t = ctx.currentTime + at,
      s = ctx.createBufferSource(),
      b = ctx.createBiquadFilter(),
      g = ctx.createGain();
    s.buffer = noise;
    b.type = type;
    b.Q.value = q;
    b.frequency.setValueAtTime(f, t);
    b.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0008, t + a + d);
    s.connect(b).connect(g).connect(to);
    s.start(t, random() * 1.5);
    s.stop(t + a + d + 0.03);
  }
  /** Tek ton */
  function tone(to, { f = 440, f2 = f, wave = "sine", a = 0.003, d = 0.12, v = 0.3, at = 0, hold = 0 }) {
    const t = ctx.currentTime + at,
      o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + a + hold + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.setValueAtTime(v, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0008, t + a + hold + d);
    o.connect(g).connect(to);
    o.start(t);
    o.stop(t + a + hold + d + 0.03);
  }
  /** İnsan sesi taklidi: hece hece, sözsüz. */
  function voice(to, { pitch = 120, n = 4, rate = 6.5, v = 0.3, rough = 0, fall = 0.86, shake = 0 }) {
    const t = ctx.currentTime + 0.01,
      o = ctx.createOscillator(),
      g = ctx.createGain(),
      sum = ctx.createGain();
    o.type = "sawtooth";
    const bands = [0, 1].map((k) => {
      const b = ctx.createBiquadFilter();
      b.type = "bandpass";
      b.Q.value = k ? 9 : 6;
      const w = ctx.createGain();
      w.gain.value = k ? 0.75 : 1;
      o.connect(b).connect(w).connect(sum);
      return b;
    });
    g.gain.setValueAtTime(0.0001, t);
    let u = t;
    for (let i = 0; i < n; i++) {
      const len = (1 / rate) * (0.75 + random() * 0.6) * (i === n - 1 ? 1.7 : 1),
        w = VOWELS[(random() * VOWELS.length) | 0],
        p = pitch * (1 + 0.16 * (random() - 0.4)) * (1 - (1 - fall) * (i / n));
      o.frequency.setTargetAtTime(p * (1 + shake * sin(i * 9)), u, 0.02);
      bands.forEach((b, k) => b.frequency.setTargetAtTime(w[k] * (1 + rough * 0.12), u, 0.018));
      g.gain.setTargetAtTime(v * (0.75 + random() * 0.4), u, 0.012);
      g.gain.setTargetAtTime(v * 0.07, u + len * 0.66, 0.02);
      if (random() < 0.6) hiss(to, { f: 2600 + random() * 2500, q: 1.2, d: 0.035, v: v * 0.16, at: u - ctx.currentTime });
      u += len;
    }
    g.gain.setTargetAtTime(0.0001, u, 0.03);
    if (rough) {
      const s = ctx.createWaveShaper(),
        c = new Float32Array(257);
      for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * (1 + rough * 5));
      s.curve = c;
      sum.connect(s).connect(g);
    } else sum.connect(g);
    g.connect(to);
    o.start(t);
    o.stop(u + 0.25);
  }

  const play = {
    shot(e) {
      // patlama, namlu gümlemesi ve sokakta yankısı
      const s = spot(e.me ? null : e.x, e.z, 26),
        k = e.gun ? 0.82 : 1;
      hiss(s, { type: "lowpass", f: 9000, f2: 700, q: 0.4, a: 0.001, d: 0.09, v: 1.25 * k });
      hiss(s, { f: 2400, f2: 420, q: 0.5, a: 0.001, d: 0.2, v: 0.7 * k });
      tone(s, { f: 190, f2: 42, d: 0.15, v: 0.95 * k });
      hiss(s, { type: "lowpass", f: 1500, f2: 180, q: 0.3, a: 0.02, d: 0.75, v: 0.26 * k, at: 0.06 });
      hiss(s, { type: "lowpass", f: 900, f2: 160, q: 0.3, a: 0.05, d: 0.9, v: 0.12 * k, at: 0.27 });
      if (e.on === "wall" || e.on === "ground" || e.on === "car") {
        const t = spot(e.tx, e.tz, 9);
        hiss(t, { f: 3000, f2: 900, q: 0.8, d: 0.05, v: 0.4, at: 0.03 });
        if (e.on === "car") for (const f of [860, 1730, 2590]) tone(t, { f, wave: "triangle", d: 0.16, v: 0.12, at: 0.03 });
        else if (random() < 0.35) tone(t, { f: 3400, f2: 1500, d: 0.26, v: 0.05, at: 0.05 }); // sekme
      }
    },
    load(e) {
      const s = spot();
      for (const [at, f, v] of [[0.12, 2600, 0.2], [0.16, 900, 0.14], [0.62, 1900, 0.24], [0.9, 3100, 0.26], [0.97, 1300, 0.2]]) (hiss(s, { f, q: 2.4, d: 0.035, v, at }), tone(s, { f: f * 0.42, wave: "triangle", d: 0.04, v: v * 0.35, at }));
    },
    hit(e) {
      if (e.shot) {
        const s = spot(e.x, e.z, 10);
        tone(s, { f: 150, f2: 55, d: 0.1, v: 0.3 });
        voice(s, { pitch: (e.hz || 128) * (1 + random() * 0.3), n: 1, rate: 5, v: 0.26, fall: 0.6 });
        return;
      }
      const p = clamp(e.p || 0.5, 0.2, 1.6),
        s = spot(e.x, e.z);
      tone(s, { f: 170 - 40 * p, f2: 48, d: 0.13 + 0.05 * p, v: 0.55 * p });
      hiss(s, { f: 1500, f2: 500, q: 0.6, d: 0.055, v: 0.5 * p });
      hiss(s, { f: 3200, q: 0.8, d: 0.02, v: 0.22 * p });
      if (random() < 0.7 && !e.car) voice(s, { pitch: (e.hz || 128) * (0.92 + random() * 0.4), n: 1, rate: 7, v: 0.2, fall: 0.7 });
      if (e.car) play.thud({ ...e, p: 1.5 });
    },
    hurt(e) {
      play.hit({ ...e, x: null, p: 0.8 });
      voice(spot(), { pitch: e.hz || 128, n: 1, rate: 5, v: 0.26, fall: 0.6 });
    },
    whoosh(e) {
      hiss(spot(e.x, e.z), { f: 420, f2: 1500, q: 1.1, a: 0.05, d: 0.11, v: 0.2 * (e.p || 1) });
    },
    block(e) {
      const s = spot(e.x, e.z);
      hiss(s, { f: 700, q: 1.2, d: 0.05, v: 0.42 });
      tone(s, { f: 210, f2: 120, d: 0.06, v: 0.2 });
    },
    dodge(e) {
      hiss(spot(e.x, e.z), { f: 900, f2: 2600, q: 1.3, a: 0.03, d: 0.12, v: 0.2 });
    },
    /** Gövdenin yere çarpması; araçtan düşenin iniltisi de buradan gelir. */
    thud(e) {
      const s = spot(e.me ? null : e.x, e.z),
        p = clamp(e.p, 0.2, 1.6);
      tone(s, { f: 105 - 20 * p, f2: 38, d: 0.1 + 0.07 * p, v: 0.5 * p });
      hiss(s, { f: 620, f2: 190, q: 0.5, d: 0.08 + 0.08 * p, v: 0.34 * p });
      if (p > 0.7) hiss(s, { f: 2300, f2: 1100, q: 0.7, d: 0.06, v: 0.09 * p, at: 0.02 }); // giysinin hışırtısı
    },
    fall(e) {
      if (e.me && e.hz) voice(spot(), { pitch: e.hz * 1.1, n: 2, rate: 5, v: 0.24, fall: 0.6 });
    },
    /** Yan yatmış motorun asfaltta sürtünmesi */
    scrape(e) {
      const s = spot(e.x, e.z, 11),
        v = 0.1 + 0.22 * e.p;
      hiss(s, { f: 2300 + random() * 900, q: 1.6, a: 0.01, d: 0.13, v });
      hiss(s, { type: "lowpass", f: 700, f2: 420, a: 0.01, d: 0.13, v: v * 0.8 });
      if (random() < 0.4) tone(s, { f: 1500 + random() * 1600, f2: 1100, wave: "triangle", d: 0.09, v: v * 0.16 });
    },
    bump(e) {
      const s = spot(e.x, e.z);
      tone(s, { f: 130, f2: 70, d: 0.07, v: 0.22 });
      hiss(s, { f: 900, q: 0.6, d: 0.06, v: 0.12 });
    },
    crash(e) {
      const s = spot(e.x, e.z, 12),
        p = clamp(e.p, 0.25, 1);
      tone(s, { f: 90, f2: 34, d: 0.3, v: 0.7 * p });
      hiss(s, { type: "lowpass", f: 3800, f2: 300, d: 0.4, v: 0.7 * p });
      for (const f of [317, 541, 933, 1487, 2210]) tone(s, { f: f * (0.95 + random() * 0.1), wave: "triangle", d: 0.18 + random() * 0.4, v: 0.1 * p });
      for (let i = 0; i < 9 * p; i++) tone(s, { f: 3200 + random() * 4200, d: 0.05, v: 0.045, at: 0.06 + random() * 0.45 });
    },
    meow(e) {
      // miyav: burundan başlar, açılır, sonunda düşer
      const s = spot(e.x, e.z, 11),
        p = e.p ? 1.25 : 1;
      for (const [f, v] of [[1, 0.16], [2, 0.09], [3, 0.05]]) (tone(s, { f: 520 * f * p, f2: 760 * f * p, wave: "triangle", d: 0.2, v }), tone(s, { f: 760 * f * p, f2: 430 * f * p, wave: "triangle", d: 0.34, v: v * 0.9, at: 0.17 }));
    },
    /** Davul: p 1 tokmak, daha azı ince çubuk. */
    davul(e) {
      const s = spot(e.x, e.z, 16);
      if (e.p > 0.8) {
        tone(s, { f: 96, f2: 46, d: 0.34, v: 0.62 });
        tone(s, { f: 190, f2: 88, wave: "triangle", d: 0.12, v: 0.2 });
        hiss(s, { type: "lowpass", f: 700, f2: 120, d: 0.09, v: 0.35 });
      } else hiss(s, { f: 2100, f2: 1500, q: 2.2, d: 0.05, v: 0.3 });
    },
    /** Zurna: iki kamışlı, genizden ve hafif titrek tek ses. */
    zurna(e) {
      const s = spot(e.x, e.z, 14),
        t = ctx.currentTime,
        o = ctx.createOscillator(),
        g = ctx.createGain(),
        wob = ctx.createOscillator(),
        deep = ctx.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(e.f * 0.965, t);
      o.frequency.exponentialRampToValueAtTime(e.f, t + 0.05);
      wob.frequency.value = 6.2;
      deep.gain.setValueAtTime(0, t);
      deep.gain.linearRampToValueAtTime(e.f * 0.011, t + min(0.3, e.d * 0.6));
      wob.connect(deep).connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.15, t + 0.025);
      g.gain.setValueAtTime(0.13, t + max(0.05, e.d - 0.07));
      g.gain.linearRampToValueAtTime(0.0001, t + e.d);
      for (const [f, q, v] of [[1150, 3.2, 1], [2700, 4, 0.55]]) {
        const b = ctx.createBiquadFilter(),
          k = ctx.createGain();
        b.type = "bandpass";
        b.frequency.value = f;
        b.Q.value = q;
        k.gain.value = v;
        o.connect(b).connect(k).connect(g);
      }
      g.connect(s);
      for (const q of [o, wob]) (q.start(t), q.stop(t + e.d + 0.03));
    },
    /** İki yıl duran motor: iki kez döner, üçüncüde ateş alır. */
    mars(e) {
      const s = spot(e.x, e.z, 14);
      for (const [at, n] of [[0, 5], [0.95, 6]])
        for (let i = 0; i < n; i++) (hiss(s, { type: "lowpass", f: 900, f2: 300, d: 0.08, v: 0.34, at: at + i * 0.115 }), tone(s, { f: 74, f2: 58, wave: "sawtooth", d: 0.08, v: 0.13, at: at + i * 0.115 }));
      tone(s, { f: 48, f2: 176, wave: "sawtooth", a: 0.05, hold: 0.25, d: 0.9, v: 0.24, at: 1.95 });
      hiss(s, { type: "lowpass", f: 420, f2: 1500, a: 0.05, d: 1.1, v: 0.4, at: 1.95 });
    },
    /** Uzaktan yaklaşan siren. */
    siren() {
      const s = spot();
      for (let i = 0; i < 4; i++) for (const [f, f2, at] of [[640, 980, 0], [980, 640, 0.42]]) tone(s, { f, f2, wave: "triangle", a: 0.04, hold: 0.3, d: 0.1, v: 0.035 + i * 0.022, at: i * 0.84 + at });
    },
    horn(e) {
      const s = spot(e.x, e.z, 13),
        base = [392, 415, 349, 440][(e.i || 0) % 4];
      for (const k of random() < 0.5 ? [0, 0.34] : [0]) for (const m of [1, 1.26]) tone(s, { f: base * m, wave: "sawtooth", a: 0.012, hold: k ? 0.5 : 0.22, d: 0.05, v: 0.12, at: k });
    },
    door(e) {
      const s = spot(e.x, e.z);
      for (const at of [0, 0.34]) (tone(s, { f: 120, f2: 60, d: 0.08, v: 0.4, at }), hiss(s, { f: 1300, d: 0.05, v: 0.2, at }));
    },
    coin() {
      const s = spot();
      tone(s, { f: 988, d: 0.09, v: 0.16 });
      tone(s, { f: 1319, d: 0.42, v: 0.16, at: 0.08 });
    },
    bad() {
      const s = spot();
      tone(s, { f: 233, f2: 196, wave: "triangle", d: 0.2, v: 0.2 });
      tone(s, { f: 175, f2: 147, wave: "triangle", d: 0.36, v: 0.2, at: 0.16 });
    },
    win() {
      const s = spot();
      [523, 659, 784, 1047].forEach((f, i) => tone(s, { f, wave: "triangle", d: 0.24, v: 0.17, at: i * 0.1 }));
    },
    beep(e) {
      tone(spot(), { f: e.f || 660, wave: "square", d: e.d || 0.1, v: 0.09 });
    },
    click() {
      hiss(spot(), { f: 2400, q: 1.5, d: 0.018, v: 0.11 });
    },
    /** Soygun alarmının zili: art arda iki tını; içerideyken yakından duyulur. */
    bell(e) {
      const s = e.in ? spot() : spot(e.x, e.z, 16),
        v = e.in ? 0.075 : 0.12;
      for (let i = 0; i < 4; i++) for (const [f, k] of [[1480, 1], [2210, 0.6], [3730, 0.3]]) tone(s, { f: f * (i % 2 ? 0.985 : 1), wave: "triangle", a: 0.002, d: 0.16, v: v * k, at: i * 0.07 });
    },
    /** Pim yerine oturur: küçük tık ve metal tını */
    pin(e) {
      const s = spot();
      hiss(s, { f: 3600, q: 2, d: 0.02, v: 0.34 });
      tone(s, { f: 1250 + 170 * (e.n || 1), wave: "triangle", d: 0.2, v: 0.17, at: 0.015 });
      tone(s, { f: 190, f2: 120, d: 0.06, v: 0.3 });
    },
    miss() {
      const s = spot();
      hiss(s, { f: 1500, f2: 700, q: 1.4, d: 0.09, v: 0.34 });
      tone(s, { f: 165, f2: 98, wave: "square", d: 0.14, v: 0.09 });
    },
    /** Kasa dairesinin kapısı: çark döner, sürgüler çekilir, ağır kapı açılır */
    vault(e) {
      const s = spot(e.x, e.z, 14);
      for (let i = 0; i < 6; i++) hiss(s, { f: 2100 - 120 * i, q: 3, d: 0.03, v: 0.3, at: i * 0.075 });
      tone(s, { f: 74, f2: 40, d: 0.5, v: 0.62, at: 0.5 });
      hiss(s, { type: "lowpass", f: 900, f2: 160, a: 0.05, d: 1.1, v: 0.3, at: 0.55 });
      tone(s, { f: 310, f2: 236, wave: "sawtooth", a: 0.2, d: 0.9, v: 0.03, at: 0.7 });
    },
    /** Banknot destesi çantaya girer */
    cash(e) {
      const s = spot(e.x, e.z);
      for (let i = 0; i < 3; i++) hiss(s, { f: 3400 + random() * 1800, q: 0.9, a: 0.008, d: 0.045, v: 0.2, at: i * 0.055 });
    },
    creak(e) {
      const s = spot(e.x, e.z);
      for (let i = 0; i < 7; i++) tone(s, { f: 330 + 60 * sin(i * 1.7) + random() * 40, f2: 270, wave: "sawtooth", a: 0.008, d: 0.05, v: 0.075, at: i * 0.045 });
      hiss(s, { f: 800, q: 4, a: 0.02, d: 0.3, v: 0.22 });
    },
    grab(e) {
      const s = spot(e.x, e.z);
      hiss(s, { f: 1500, f2: 3000, q: 0.8, a: 0.03, d: 0.1, v: 0.2 });
      tone(s, { f: 660, f2: 880, wave: "triangle", d: 0.12, v: 0.09, at: 0.06 });
    },
    unlock(e) {
      const s = spot();
      for (const at of [0, 0.09]) hiss(s, { f: 2700, q: 2, d: 0.025, v: 0.34, at });
      tone(s, { f: 140, f2: 82, d: 0.12, v: 0.4, at: 0.12 });
      for (let i = 0; i < 5; i++) tone(s, { f: 420 + 30 * i, f2: 380, wave: "sawtooth", a: 0.01, d: 0.06, v: 0.028, at: 0.3 + i * 0.06 });
    },
    thunder(e) {
      const s = spot();
      s.gain.value = e.p;
      hiss(s, { type: "lowpass", f: 900, f2: 60, a: 0.03, d: 2.8, v: 0.55 });
      hiss(s, { type: "lowpass", f: 240, f2: 40, a: 0.4, d: 3.6, v: 0.6, at: 0.3 });
    },
  };

  // --- sürekli sesler ---
  function loop(type, f, q = 0.7) {
    const s = ctx.createBufferSource(),
      b = ctx.createBiquadFilter(),
      g = ctx.createGain();
    s.buffer = noise;
    s.loop = true;
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    g.gain.value = 0;
    s.connect(b).connect(g).connect(bed);
    s.start(0, random());
    return { g: g.gain, f: b.frequency };
  }
  const to = (p, v, k = 0.08) => p.setTargetAtTime(v, ctx.currentTime, k);
  const wind = loop("lowpass", 420),
    city = loop("lowpass", 170),
    skid = loop("bandpass", 1050, 3.2),
    rain = loop("highpass", 1700, 0.3),
    drops = loop("bandpass", 620, 0.5),
    bugs = loop("bandpass", 5200, 9);
  // ağustosböceği: genliği hızlı titreyen ince gürültü
  const trill = ctx.createOscillator(),
    trillAmp = ctx.createGain();
  trill.frequency.value = 17;
  trillAmp.gain.value = 0;
  trill.connect(trillAmp).connect(bugs.g);
  trill.start();
  // siren
  const siren = (() => {
    const o = ctx.createOscillator(),
      o2 = ctx.createOscillator(),
      b = ctx.createBiquadFilter(),
      g = ctx.createGain(),
      p = ctx.createStereoPanner?.();
    o.type = "sawtooth";
    o2.type = "square";
    b.type = "lowpass";
    b.frequency.value = 2100;
    g.gain.value = 0;
    o.connect(b);
    o2.connect(b);
    p ? b.connect(g).connect(p).connect(bed) : b.connect(g).connect(bed);
    o.start();
    o2.start();
    return { o, o2, g: g.gain, p };
  })();
  // yanından geçen aracın motoru
  const pass = (() => {
    const o = ctx.createOscillator(),
      b = ctx.createBiquadFilter(),
      g = ctx.createGain(),
      p = ctx.createStereoPanner?.();
    o.type = "sawtooth";
    o.frequency.value = 62;
    b.type = "lowpass";
    b.frequency.value = 330;
    g.gain.value = 0;
    p ? o.connect(b).connect(g).connect(p).connect(bed) : o.connect(b).connect(g).connect(bed);
    o.start();
    return { o, g: g.gain, p };
  })();
  // oyuncunun kornası
  const horn = (() => {
    const g = ctx.createGain(),
      b = ctx.createBiquadFilter();
    g.gain.value = 0;
    b.type = "lowpass";
    b.frequency.value = 2600;
    b.connect(g).connect(bed);
    const o = [0, 1].map(() => {
      const q = ctx.createOscillator();
      q.type = "sawtooth";
      q.connect(b);
      q.start();
      return q;
    });
    return { g: g.gain, o };
  })();
  let bird = 2,
    walked = 0;
  const side = (x, z) => {
    const d = hypot(x - ear.x, z - ear.z) || 1;
    return clamp(((x - ear.x) * cos(ear.yaw) + (z - ear.z) * sin(ear.yaw)) / d, -0.85, 0.85);
  };

  return {
    out: bed,
    play: (e) => play[e.k]?.(e),
    voices,
    /** Her karede: dinleyici, hız, gece, yağmur, ekip arabaları ve en yakın araç. */
    update(dt, s) {
      ear.x = s.x;
      ear.z = s.z;
      ear.yaw = s.yaw;
      ear.inside = !!s.inside;
      voices.follow(s.people);
      to(bed.gain, 1 - 0.62 * min(1, voices.level()), 0.1);
      const v = Math.abs(s.v),
        on = s.quiet ? 0 : 1;
      to(wind.g, on * (s.ride ? min(0.3, (v / 30) ** 2 * 0.34) : 0.004) + on * s.rain * 0.02);
      to(wind.f, 300 + v * 36);
      to(city.g, on * (s.inside ? 0.05 : 0.13), 0.4);
      to(skid.g, on * (s.skid || 0) * 0.32, 0.03);
      to(rain.g, on * s.rain * (s.inside ? 0.012 : 0.07), 0.4);
      to(drops.g, on * s.rain * (s.inside ? 0.03 : 0.09), 0.4);
      const buzz = on * (s.inside ? 0 : 0.012) * max(0, 1 - s.rain * 2);
      to(bugs.g, buzz * 0.5, 0.5);
      to(trillAmp.gain, buzz * 0.5, 0.5);
      to(bugs.f, s.night > 0.5 ? 4300 : 5200, 0.6);
      to(trill.frequency, s.night > 0.5 ? 9 : 17, 0.6);
      // kuşlar
      if (on && !s.inside && s.night < 0.4 && s.rain < 0.2 && (bird -= dt) < 0) {
        bird = 1.4 + random() * 5;
        const a = random() * 6.3,
          p = spot(ear.x + 9 * sin(a), ear.z + 9 * cos(a), 9),
          f = 2600 + random() * 1700;
        for (let i = 0, n = 2 + random() * 4; i < n; i++) tone(p, { f: f * (1 + 0.2 * random()), f2: f * (0.8 + 0.5 * random()), d: 0.06, v: 0.045, at: i * (0.09 + random() * 0.05) });
      }
      // adım sesi: yere basış aralığı hıza bağlı
      if (!s.ride && v > 0.4 && on) {
        walked += v * dt;
        if (walked > 0.62 + v * 0.13) {
          walked = 0;
          const p = spot();
          hiss(p, { f: s.wet ? 1500 : 850, f2: 320, q: 0.6, d: 0.045 + v * 0.004, v: 0.055 + 0.018 * v });
          tone(p, { f: 105, f2: 60, d: 0.04, v: 0.05 + 0.012 * v });
        }
      } else walked = 0.5;
      // siren
      const c = s.siren;
      if (c && on) {
        const d = hypot(c.x - ear.x, c.z - ear.z),
          t = ctx.currentTime,
          f = d < 16 ? 850 + 330 * sin(t * 15) : 900 + 420 * sin(t * 1.7);
        siren.o.frequency.setTargetAtTime(f, t, 0.02);
        siren.o2.frequency.setTargetAtTime(f * 1.005, t, 0.02);
        to(siren.g, 0.085 / (1 + (d / 17) ** 2));
        siren.p && to(siren.p.pan, side(c.x, c.z));
      } else to(siren.g, 0);
      const q = s.car;
      if (q && on) {
        const d = hypot(q.x - ear.x, q.z - ear.z);
        to(pass.g, 0.16 / (1 + (d / 4.5) ** 2));
        to(pass.o.frequency, 44 + q.v * 5.5);
        pass.p && to(pass.p.pan, side(q.x, q.z));
      } else to(pass.g, 0);
      const h = s.horn,
        base = [520, 466, 392][s.b] || 440;
      horn.o.forEach((o, i) => (o.frequency.value = base * (i ? 1.26 : 1)));
      to(horn.g, h && on ? 0.12 : 0, 0.012);
    },
    /** soft: yalnız sokak susar, karşındaki kişi konuşmaya devam eder. */
    silence(soft = false) {
      for (const g of [wind.g, city.g, skid.g, rain.g, drops.g, bugs.g, trillAmp.gain, siren.g, pass.g, horn.g]) to(g, 0, 0.05);
      voices.silence(soft);
    },
  };
}
