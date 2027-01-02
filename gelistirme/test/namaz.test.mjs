// Cami: giriş, namazın sırası, durdurana kadar sürmesi, selamla bitmesi, iki arkadaş, kayıt
import './build.mjs';
const R = await import('./rules.mjs?' + Date.now());
import { TIMES, endLength, packPrayer, prayerNow, readPrayer, timeAt, startPrayer } from '../src/prayer.js';
import { HALLS, hallBlocked } from '../src/halls.js';
const { act, step, newPlayer, validSave, roomAt, blocked, movePlayer, forget } = R;
let ok = 0, bad = 0;
const T = (n, c, x = '') => { c ? ok++ : bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + ' ' + x); };
const fresh = (style = 0) => { const n = newPlayer(); Object.assign(n, { x: -74.3, z: 81, a: -Math.PI / 2, ride: false, v: 0, style, life: 100 }); return n; };
const idle = [0, 0, 0, 0];
let clock = 5000;
const tick = (n, input = idle, peers = []) => step(n, input, peers, (clock += 1 / 60));
const go = (n, sec, peers = []) => { for (let k = 0; k < sec * 60; k++) tick(n, idle, peers); };
{
  const n = fresh();
  const m = act(n, 'enter');
  T('kapıdaki halkadan girilir', roomAt(n.x, n.z) === 100, m);
  T('girince kıbleye bakar', Math.abs(n.a + Math.PI / 2) < 0.01);
  const m2 = act(n, 'leave');
  T('çıkınca kapının önünde olur', Math.hypot(n.x + 74.3, n.z - 81) < 0.1 && roomAt(n.x, n.z) < 0, m2);
  n.x = -60; T('halkadan uzakta girilmez', /halka/i.test(act(n, 'enter')));
  T('camide değilken namaz başlamaz', !n.pr && /cami/i.test(act(n, 'namaz')) && !n.pr);
}
{
  // peşinde polis varken ve kavgadayken girilmez; elindeki silah kalkar
  const n = fresh(); n.law = { h: 1, eta: 10 };
  const m = act(n, 'enter'); T('peşinde polis varken girilmez', roomAt(n.x, n.z) < 0, m);
  const q = fresh(); q.arsenal = 1; q.gun = 0; go(q, 0.1); act(q, 'silah'); const had = q.knife || q.pistol;
  act(q, 'enter'); T('içeride elde silah kalmaz', had && roomAt(q.x, q.z) === 100 && !q.pistol && !q.knife);
  act(q, 'silah'); T('içeride silah çekilmez', !q.pistol && !q.knife);
  act(q, 'gard1'); act(q, 'vur1'); go(q, 0.5); T('içeride yumruk atılmaz', !q.f?.guard && !(q.f?.t > 0 && q.f?.hit), JSON.stringify(q.f || 0).slice(0, 60));
  T('içeride araç çağrılmaz', /sokağa/i.test(act(q, 'spawn1')) && !q.park);
}
{
  // içeride yürürken duvardan, sütundan, cemaatten geçilmez
  let out = 0, hit = 0;
  for (let k = 0; k < 64; k++) {
    const n = fresh(); act(n, 'enter');
    n.a = (k * Math.PI) / 32;
    for (let i = 0; i < 60 * 14; i++) { tick(n, [k % 3 ? 0 : 0.3, 1, 0, k % 2]); if (roomAt(n.x, n.z) !== 100) { out++; break; } if (hallBlocked(HALLS[0], n.x, n.z, 0.02)) hit++; }
  }
  T('duvarlardan dışarı çıkılmaz', out === 0, out + ' çıkış');
  T('sütunun, eşyanın, cemaatin içine girilmez', hit === 0, hit + ' an');
}
// her vaktin sırası
const EXPECT = { Sabah: [2, 2], Öğle: [4, 4, 2], İkindi: [4, 4], Akşam: [3, 2], Yatsı: [4, 4, 2, 3] };
for (const [k, [name, list]] of TIMES.entries()) {
  const seq = [];
  const minute = [300, 780, 1000, 1150, 1290][k];
  T(name + ': vakit doğru', timeAt(minute) === k);
  let was = '', end = 0;
  for (let t = 0; t < 900; t += 0.05) { const q = prayerNow({ s: 1, t, k, f: 0 }), key = q.at.name + '|' + q.at.r + '|' + q.at.text + '|' + q.at.to; if (key !== was) { was = key; seq.push([q.at.name, q.at.r, q.at.text, q.at.to]); } }
  // bölümlere ayır
  const parts = []; for (const s of seq) { if (s[2] === 'Niyet') parts.push([]); parts.at(-1).push(s); }
  const kac = parts.slice(0, list.length).map((p) => p.filter((s) => s[3] === 'ruku').length);
  T(name + ': rekât sayıları', JSON.stringify(kac) === JSON.stringify(EXPECT[name]), list.map((q) => q.join(' ')).join(', '));
  let good = true, why = '';
  for (const [i, p] of parts.slice(0, list.length + 2).entries()) {
    const n = i < list.length ? list[i][1] : 2, vitir = list[i]?.[0] === 'vitir';
    const want = ['dur', 'tekbir'];
    for (let r = 1; r <= n; r++) {
      want.push('kiyam'); if (vitir && r === 3) want.push('tekbir', 'kiyam');
      want.push('ruku', 'dur', 'diz', 'secde', 'otur', 'secde');
      if (r === n) want.push('otur', 'sag', 'sol'); else { if (r === 2) want.push('otur'); want.push('diz'); }
    }
    want.push('dua', 'diz');
    const got = p.map((s) => s[3]);
    // son bölüm yarım kalmış olabilir
    if (got.join() !== want.join() && !(i === parts.length - 1 && want.join().startsWith(got.join()))) { good = false; why = i + ': ' + got.join(' ') + ' / ' + want.join(' '); }
  }
  T(name + ': tekbir, kıyam, rükû, doğrulma, iki secde, oturuş, sağa ve sola selam sırayla', good, why.slice(0, 300));
}
{
  // durdurana kadar sürer; her andan selamla biter
  const n = fresh(); act(n, 'enter'); const m = act(n, 'namaz');
  T('namaz başlar', !!n.pr && n.pr.s === 0, m);
  go(n, 14);
  T('safta yerini alır', n.pr.s === 1 && Math.abs(n.a + Math.PI / 2) < 1e-6, [n.x.toFixed(2), n.z.toFixed(2), n.pr.t.toFixed(1)].join(' '));
  const spot = [n.x, n.z];
  go(n, 1500);
  T('25 dakika sonra hâlâ sürüyor', n.pr?.s === 1 && Math.hypot(n.x - spot[0], n.z - spot[1]) < 1e-6);
  let r = act(n, 'ride'); T('namazda araca binilmez, çıkılmaz', n.pr && !n.ride && /namaz/i.test(r) && /namaz/i.test(act(n, 'leave')) && roomAt(n.x, n.z) === 100, r);
  for (let i = 0; i < 120; i++) tick(n, [1, 1, 0, 1]);
  T('çubuk namazı bozmaz, yerinden oynatmaz', n.pr?.s === 1 && Math.hypot(n.x - spot[0], n.z - spot[1]) < 1e-6);
  const s = JSON.parse(JSON.stringify(n)); forget(s); T('kayıtta namaz kalmaz, kayıt geçerli', !s.pr && validSave(s));
}
{
  let fail = 0, worst = 0, sel = 0;
  for (let t = 0; t < 200; t += 1.37) {
    const n = fresh(); act(n, 'enter'); act(n, 'namaz'); go(n, 14); n.pr.t = t;
    const m = act(n, 'namaz'); let s = 0, saw = false;
    if (m !== 'Allah kabul etsin') fail++;
    while (n.pr && s < 60 * 12) { if (prayerNow(n.pr).text === 'Selam') saw = true; tick(n); s++; }
    worst = Math.max(worst, s / 60); if (n.pr) fail++; if (!saw) sel++;
    if (act(n, 'leave') !== 'Sokağa çıktın') fail++;
  }
  T('hangi hareketteyken bitirirsen bitir selam verip kalkıyor', fail === 0 && sel === 0, 'en uzun ' + worst.toFixed(1) + ' sn, selamsız ' + sel);
  const n = fresh(); act(n, 'enter'); act(n, 'namaz'); go(n, 1); act(n, 'namaz'); T('yerine yürürken vazgeçilir', !n.pr);
}
{
  // eksen: duruşların ağırlıkları her an 1 eder, atlama yok
  let e = 0, jump = 0; for (let k = 0; k < 5; k++) { let was = null; for (let t = 0; t < 700; t += 1 / 60) { const q = prayerNow({ s: 1, t, k, f: 0 }); const sum = q.mix.reduce((s, v) => s + v[1], 0); if (Math.abs(sum - 1) > 1e-6) e++; const m = new Map(); for (const [a, w] of q.mix) m.set(a, (m.get(a) || 0) + w); if (was) for (const a of new Set([...m.keys(), ...was.keys()])) if (Math.abs((m.get(a) || 0) - (was.get(a) || 0)) > 0.06) jump++; was = m; } }
  T('hareketler arasında sıçrama yok', e === 0 && jump === 0, e + ' ' + jump);
}
for (const [ad, st] of [['iki erkek', [14, 14]], ['iki kadın', [15, 15]], ['karışık', [14, 15]]]) {
  // aynı anda başlayan iki arkadaş: ikisi de ötekini görür
  const a = fresh(st[0]), b = fresh(st[1]); a.tag = 'aaaa'; b.tag = 'bbbb';
  act(a, 'enter'); act(b, 'enter', [a]);
  act(a, 'namaz', []); act(b, 'namaz', []);
  const clone = (n) => ({ ...n, pr: n.pr && { ...n.pr } });
  let near = 9;
  for (let k = 0; k < 60 * 25; k++) { const A = clone(a), B = clone(b); tick(a, idle, [B]); tick(b, idle, [A]); }
  near = Math.hypot(a.x - b.x, a.z - b.z);
  T(ad + ' yan yana kılar, üst üste binmez', a.pr?.s === 1 && b.pr?.s === 1 && near > 0.6, near.toFixed(2) + ' m');
  if (ad === 'karışık') T('kadın arka safta', b.x > a.x + 4, a.x.toFixed(1) + ' / ' + b.x.toFixed(1));
}
{
  // sonradan gelen, önce başlayana uyar; ilk başlayan kimseyi beklemez
  let worst = 0, late = 0, wait = 0;
  for (const gap of [3, 11, 19, 27, 50, 101, 118, 230]) {
    const a = fresh(14), b = fresh(14); a.tag = 'aaaa'; b.tag = 'bbbb'; act(a, 'enter'); act(a, 'namaz', []); go(a, gap);
    act(b, 'enter', [a]); act(b, 'namaz', [a]);
    const cl = (n) => ({ ...n, pr: n.pr && { ...n.pr } }); let s = 0, t0 = a.pr.t;
    for (; s < 60 * 70; s++) { const A = cl(a), B = cl(b); tick(a, idle, [B]); tick(b, idle, [A]); if (b.pr.s === 1 && Math.abs(a.pr.t - b.pr.t) < 0.1) break; }
    late = Math.max(late, s / 60); if (Math.abs(a.pr.t - t0 - (s + 1) / 60) > 0.1 && a.pr.t < t0) wait++;
    for (let k = 0; k < 60 * 30; k++) { const A = cl(a), B = cl(b); tick(a, idle, [B]); tick(b, idle, [A]); worst = Math.max(worst, Math.abs(a.pr.t - b.pr.t)); }
  }
  T('iki arkadaş birlikte eğilip birlikte kalkar', worst < 0.1 && late < 60 && !wait, 'fark ' + worst.toFixed(2) + ' sn, en geç ' + late.toFixed(0) + ' sn sonra uyar');
}
{
  const p = { s: 1, t: 123.4, k: 3, f: 0 };
  T('arkadaşa giden namaz geri okunuyor', JSON.stringify(readPrayer(JSON.parse(JSON.stringify(packPrayer(p))))) === JSON.stringify(p));
  T('bozuk veri namaz sayılmaz', [null, 5, 'x', [], [1, 2, 3], [9, 1, 1, 1], [1, 1, 9, 0], [1, -4, 1, 0], [1, 1.5, 1, 0], [1, NaN, 1, 1]].every((d) => readPrayer(d) === undefined));
}
{
  const n = fresh(); act(n, 'enter'); act(n, 'namaz'); go(n, 15);
  T('eve dön namazı bırakır', (act(n, 'home'), !n.pr));
}
console.log(ok + ' geçti, ' + bad + ' kaldı');
process.exit(bad ? 1 : 0);
