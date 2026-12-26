// Gerçek konuşma. Her sesin bütün sözleri voices/<ses>.mp3 içinde art arda durur;
// hangi sözün nerede olduğu voicelist.js'te yazar. Sesler yapay zekâ ile üretildi.
// Dosyalar ancak sesin sahibi yakındayken indirilir, sözler söyleneceği an çözülür.
import { CLIPS, RATE } from "./voicelist.js";
import { clipOf } from "./talk.js";

const TALKING = 3, // aynı anda duyulan söz
  BEHIND = 0.45, // öndeki konuşurken arkada kalanın sesi
  KEEP = 60, // çözülmüş hâlde bekletilen söz
  LATE = 0.9, // kayıt bundan geç inerse söz yalnızca yazıda kalır (saniye)
  PATIENT = 2, // karşındaki kişide biraz daha beklenir
  STORY = 6; // sahne sözü: ekrandaki yazı onu bekler
// Tonun taşıdığı uzaklık ve ses düzeyi
const REACH = { sakin: 6, alay: 7.5, kizgin: 9, korku: 9, polis: 10 },
  LOUD = { sakin: 1.2, alay: 1.3, kizgin: 1.4, korku: 1.25, polis: 1.45 };

const STEP = 40; // ağız çizelgesinde saniyedeki adım
/** Sesin gücünden ağzın ne kadar açılacağı: saniyede 40 değer, 0–1. */
function openness(b) {
  const d = b.getChannelData(0),
    n = Math.floor(b.sampleRate / STEP),
    out = new Float32Array(Math.ceil(d.length / n));
  let top = 0.02;
  for (let i = 0; i < out.length; i++) {
    let sum = 0;
    const end = Math.min(d.length, (i + 1) * n);
    for (let j = i * n; j < end; j += 4) sum += d[j] * d[j];
    out[i] = Math.sqrt((sum * 4) / n);
    top = Math.max(top, out[i]);
  }
  return out.map((v) => Math.min(1, Math.max(0, v / top - 0.1) * 1.35));
}

/**
 * @param ctx AudioContext
 * @param out oyunun ana ses çıkışı
 * @param ear dinleyici: { x, z, yaw, inside }
 */
export function makeVoices(ctx, out, ear) {
  const packs = new Map(), // ses -> dosyanın baytları (Promise)
    ready = new Map(), // "ses:söz" -> AudioBuffer; en son kullanılan sonda
    live = new Map(), // konuşan -> çalan söz
    line = []; // indirilecek sesler, öncelik sırasıyla
  let loading = 0,
    broken = 0;
  // Dükkândayken sokağın sesi duvarın arkasından gelir.
  const wall = ctx.createBiquadFilter();
  wall.type = "lowpass";
  wall.frequency.value = 18000;
  wall.connect(out);

  const fetchPack = (voice) => {
    if (!CLIPS[voice]) return Promise.resolve(null);
    if (!packs.has(voice))
      packs.set(
        voice,
        fetch(new URL("voices/" + voice + ".mp3", import.meta.url))
          .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
          .catch(() => {
            // bağlantı kesildiyse birazdan yeniden denenir
            broken++;
            setTimeout(() => packs.delete(voice), 8000);
            return null;
          }),
      );
    return packs.get(voice);
  };
  function pump() {
    while (loading < 2 && line.length) {
      const v = line.shift();
      if (packs.has(v)) continue;
      loading++;
      fetchPack(v).finally(() => (loading--, pump()));
    }
  }
  // Eski Safari sözünü geri çağırmayla, yenisi Promise ile verir.
  const decode = (bytes) =>
    new Promise((ok, no) => {
      const p = ctx.decodeAudioData(bytes, ok, no);
      p?.then?.(ok, no);
    });
  // Parçayı tek başına çözemeyen tarayıcı için: dosyanın tamamı bir kez çözülür, söz onun içinden alınır.
  const whole = new Map();
  async function cutOut(voice, pack, at) {
    if (!whole.has(voice)) {
      if (whole.size > 3) whole.delete(whole.keys().next().value);
      whole.set(
        voice,
        decode(pack.slice(0)).catch(() => null),
      );
    }
    const all = await whole.get(voice);
    if (!all) return null;
    const from = Math.floor((at[0] / RATE) * all.sampleRate),
      n = Math.ceil((at[1] / RATE) * all.sampleRate),
      b = ctx.createBuffer(1, n, all.sampleRate);
    b.getChannelData(0).set(all.getChannelData(0).subarray(from, from + n));
    return b;
  }
  async function buffer(voice, i) {
    const id = voice + ":" + i,
      had = ready.get(id);
    if (had) return (ready.delete(id), ready.set(id, had), had);
    const at = clipOf(voice, i),
      pack = at && (await fetchPack(voice));
    if (!pack) return null;
    const b = await decode(pack.slice(at[0], at[0] + at[1])).catch(() => cutOut(voice, pack, at));
    if (b) {
      b.mouth = openness(b);
      ready.set(id, b);
      if (ready.size > KEEP) ready.delete(ready.keys().next().value);
    }
    return b;
  }

  const place = (s) => {
    const dx = s.x - ear.x,
      dz = s.z - ear.z,
      d = Math.hypot(dx, dz);
    s.level = s.near ? s.loud : s.loud / (1 + (d / s.reach) ** 2);
    s.side = s.near || d < 0.6 ? 0 : Math.max(-1, Math.min(1, (dx * Math.cos(ear.yaw) + dz * Math.sin(ear.yaw)) / d)) * Math.min(0.75, d / 6);
  };
  const spoke = new Set(); // son sözünü sesli söyleyip bitirenler
  const turns = new Map(); // konuşan -> en son istek; geç gelen eski söz yenisini ezmesin
  function hush(key, fade = 0.05) {
    turns.delete(key);
    const s = live.get(key);
    if (!s) return;
    live.delete(key);
    const t = ctx.currentTime;
    s.gain.gain.cancelScheduledValues(t);
    s.gain.gain.setTargetAtTime(0, t, fade / 3);
    try {
      s.src.stop(t + fade * 2);
    } catch {}
  }

  return {
    /** Sesin kaydı var mı? */
    has: (voice, i) => !!clipOf(voice, i),
    /** Yakındakilerin sesleri: listenin başındaki önce indirilir. */
    want(list) {
      line.length = 0;
      for (const v of new Set(list)) CLIPS[v] && !packs.has(v) && line.push(v);
      pump();
    },
    /** Bir söz başlat. near: dükkân sahibi ya da oyuncunun kendisi, uzaklığa bakılmaz. */
    async say({ key, voice, line: i, rate = 1, tone = "sakin", x = 0, z = 0, near = false, tale = false }) {
      hush(key);
      spoke.delete(key);
      const turn = {},
        asked = ctx.currentTime;
      turns.set(key, turn);
      const b = await buffer(voice, i);
      if (turns.get(key) !== turn) return false;
      turns.delete(key);
      if (!b || ctx.currentTime - asked > (tale ? STORY : near ? PATIENT : LATE) || ctx.state !== "running") return false;
      const s = { x, z, near, loud: LOUD[tone] || 1, reach: REACH[tone] || 7 };
      place(s);
      // Kalabalıkta en uzaktaki susar.
      if (live.size >= TALKING) {
        const [far, q] = [...live].reduce((a, c) => (c[1].level < a[1].level ? c : a));
        if (q.level >= s.level && !tale) return false;
        hush(far);
      }
      s.src = ctx.createBufferSource();
      s.src.buffer = b;
      s.src.playbackRate.value = rate;
      s.gain = ctx.createGain();
      s.gain.gain.value = s.level;
      s.pan = ctx.createStereoPanner?.();
      s.src.connect(s.gain);
      const to = near ? out : wall;
      if (s.pan) ((s.pan.pan.value = s.side), s.gain.connect(s.pan).connect(to));
      else s.gain.connect(to);
      ((s.mouth = b.mouth), (s.rate = rate), (s.from = ctx.currentTime));
      live.set(key, s);
      spoke.add(key);
      s.src.onended = () => live.get(key) === s && live.delete(key);
      s.src.start();
      return true;
    },
    /** Bu kişinin sözü istendi ama kaydı daha inmedi mi? */
    loading: (key) => turns.has(key),
    /** Her karede: konuşanlar yürüdükçe, dinleyici döndükçe ses de yer değiştirir. */
    follow(people) {
      const t = ctx.currentTime;
      wall.frequency.setTargetAtTime(ear.inside ? 750 : 18000, t, 0.12);
      let front = null;
      for (const [key, s] of live) {
        const p = people?.find((q) => q.key === key);
        if (p) ((s.x = p.x), (s.z = p.z));
        place(s);
        if (!front || s.level > front.level) front = s;
      }
      // Üst üste konuşurlarsa en yakındaki öne çıkar, ötekiler arkada kalır; ikisi de anlaşılır.
      for (const s of live.values()) {
        s.gain.gain.setTargetAtTime(s.level * (s === front ? 1 : BEHIND) * (ear.inside && !s.near ? 0.5 : 1), t, 0.05);
        s.pan?.pan.setTargetAtTime(s.side, t, 0.05);
      }
    },
    /** Konuşanın ağzı şu an ne kadar açık: 0–1; sesi duyulmuyorsa -1. */
    mouth(key) {
      const s = live.get(key);
      return s ? s.mouth[Math.floor((ctx.currentTime - s.from) * s.rate * STEP)] || 0 : spoke.has(key) ? 0 : -1;
    },
    /** Şu an duyulan en yüksek söz: 0 sessiz, 1 yanı başında. */
    level: () => [...live.values()].reduce((a, s) => Math.max(a, s.level), 0),
    hush,
    silence(soft = false) {
      for (const [k, s] of [...live]) if (!(soft && s.near)) hush(k);
      if (!soft) turns.clear();
    },
    /** Sınama için: indirilen ses, çalan söz ve hata sayısı. */
    stats: () => ({ packs: packs.size, live: [...live.keys()], ready: ready.size, broken }),
  };
}
