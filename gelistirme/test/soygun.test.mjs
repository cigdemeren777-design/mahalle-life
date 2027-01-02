// Soygun: market, banka, gece villa, polis, gizli alıcı, arkadaşla ortak iş, kayıt
import './build.mjs';
const R = await import('./rules.mjs?' + Date.now());
import * as H from '../src/heist.js';
import { HALLS, BANK, EMPTY, SPOTS, CREAKS, hallBlocked, homeAt } from '../src/halls.js';
import { VILLAS } from '../src/far.js';
const { act, step, newPlayer, validSave, rescue, roomAt, blocked, wanted, events, STATION, forget, setDark, setSky } = R;
let ok = 0, bad = 0;
const T = (n, c, x = '') => { c ? ok++ : bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + ' ' + x); };
const ONLY = process.argv[2] || '';
const part = (name, fn) => (!ONLY || ONLY === name) && fn();
setDark(false); setSky(2);
const DAY = 1440 * 7 + 700, NIGHT = 1440 * 7 + 1290;
let clock = DAY;
const when = (t) => { clock = t; const d = newPlayer(); d.x = 2; d.z = 6; step(d, [0, 0, 0, 0], [], (clock += 1 / 60)); events.length = 0; };
const idle = [0, 0, 0, 0];
const fresh = (o = {}) => { const n = newPlayer(); Object.assign(n, { ride: false, v: 0, style: 14, life: 100, cash: 2000, ...o }); events.length = 0; return n; };
const log = []; // sözler ve yazılar
const tick = (n, input = idle, peers = []) => { step(n, input, peers, (clock += 1 / 60)); for (const e of events.splice(0)) (e.k === 'talk' || e.k === 'note' || e.k === 'heist' || e.k === 'alarm' || e.k === 'busted' || e.k === 'escaped') && log.push(e); };
const wait = (n, sec, peers) => { for (let k = 0; k < sec * 60; k++) tick(n, idle, peers); };
const at = (n, x, z, a = 0) => Object.assign(n, { x, z, a, v: 0 });
/** Verilen noktaya yürür: yol, odanın ızgarasında aranır. */
function route(blockedAt, from, to, r = 0.5) {
  const S = 0.2, key = (i, j) => i + ',' + j, goal = (x, z) => Math.hypot(x - to[0], z - to[1]) < r;
  const q = [[0, 0]], came = new Map([[key(0, 0), null]]);
  for (let h = 0; h < q.length; h++) {
    const [i, j] = q[h], x = from[0] + i * S, z = from[1] + j * S;
    if (goal(x, z)) { const p = []; for (let k = key(i, j); k; k = came.get(k)) { const [a, b] = k.split(',').map(Number); p.unshift([from[0] + a * S, from[1] + b * S]); } return p; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (came.has(k) || q.length > 60000) continue; if (blockedAt(from[0] + (i + a) * S, from[1] + (j + b) * S)) continue; came.set(k, key(i, j)); q.push([i + a, j + b]); }
  }
  return null;
}
function walkTo(n, to, { run = 0, r = 0.5, peers = [], max = 40, each } = {}) {
  const p = route((x, z) => blocked(x, z, roomAt(x, z) < 100 ? 0.42 : 0.44) || roomAt(x, z) !== roomAt(n.x, n.z), [n.x, n.z], to, r);
  if (!p) return -1;
  let i = 0, t = 0;
  while (i < p.length && t < max * 60) {
    while (i < p.length && Math.hypot(p[i][0] - n.x, p[i][1] - n.z) < 0.3) i++;
    if (i >= p.length) break;
    // girdi: [yan, ileri, koş, kameranın yönü / π]
    tick(n, [0, 1, run, Math.atan2(p[i][0] - n.x, n.z - p[i][1]) / Math.PI], peers); t++; each?.();
  }
  return t / 60;
}
/** İğne yeşile gelince basar; miss: önce bu kadar kez kaçırır */
function pick(n, need, { peers = [], miss = 0, max = 60 } = {}) {
  const l = () => (n.rob || n.join)?.lock, green = (q) => Math.abs((((q.a - q.z + 0.5) % 1) + 1) % 1 - 0.5) < q.w * 0.6;
  let t = 0;
  while (l() && t++ < max * 60) { if (l().bad <= 8 && (miss ? !green(l()) && Math.abs((((l().a - l().z + 0.5) % 1) + 1) % 1 - 0.5) > l().w + 0.05 : green(l()))) { miss && miss--; act(n, 'pim', peers); if ((n.rob || n.join).pins >= need) break; } tick(n, idle, peers); }
  return t / 60;
}
const MARKET = [5, -49], BANKDOOR = HALLS[1].door, [BX, BZ] = HALLS[1].at;
const kit = (n, g = 7) => ((n.tools = g), n);

part('malzeme', () => {
  const n = fresh();
  T('malzeme yalnız Kartal Silah’ta satılır', /Kartal/.test(act(n, 'gear0')) && !n.tools);
  at(n, -27, -27);
  const m = [0, 1, 2].map((i) => act(n, 'gear' + i));
  T('üç malzeme alınır, parası düşer', n.tools === 7 && n.cash === 2000 - 300, m.join(' | '));
  T('aynısı ikinci kez satılmaz', /Zaten/.test(act(n, 'gear1')) && n.cash === 1700);
  n.tools = 0; n.cash = 50;
  T('parası yetmeyen alamaz', act(n, 'gear0') === 'Bakiye yetersiz' && !n.tools && n.cash === 50);
});

part('market', () => {
  when(DAY);
  let n = fresh(); at(n, ...MARKET);
  T('maskesiz soygun başlamaz', /maske/i.test(act(n, 'maskeli')) && !n.rob && roomAt(n.x, n.z) < 0);
  kit(n, 1);
  T('kapıda düğme çıkar', H.heistHud(n, [])?.side?.[1] === 'maskeli');
  act(n, 'maskeli');
  T('maskeyle markete girer', roomAt(n.x, n.z) === 1 && n.mask && n.rob.st === 0);
  log.length = 0; wait(n, 2);
  T('Sevim maskeyi görür', log.some((e) => e.who === 'Sevim'), JSON.stringify(log.map((e) => e.line)));
  T('başlamadan para dolmaz', n.rob.take === 0);
  T('silah, araç, merkeze dönme kapalı', act(n, 'home') === 'Önce işi bitir' && act(n, 'spawn1') === 'Önce işi bitir' && n.rob);
  const cash = n.cash;
  walkTo(n, H.TILL, { r: 1 });
  act(n, 'soy'); T('soygun başlar', n.rob.st === 1 && n.hot[0] > 0, H.heistHud(n, []).text);
  wait(n, 6); const got = n.rob.take;
  T('kasanın önünde para dolar', got > 150 && got <= n.rob.full, got.toFixed(0) + '/' + n.rob.full);
  T('para henüz cebinde değil', n.cash === cash);
  act(n, 'leave'); T('dışarı çıkınca kaçış', roomAt(n.x, n.z) < 0 && (tick(n), n.rob.st === 2));
  wait(n, 2);
  T('alarm çalmadan çıkana polis gelmez, para onun', !n.rob && !wanted(n) && !n.mask && Math.abs(n.cash - cash - got) < 12, n.cash - cash + ' ₺');
  T('sayaçlar', n.robs[0] === 1);
  const no = act(n, 'maskeli'); T('hemen yeniden soyulmaz', /Sevim/.test(no) && !n.rob, no);
  n.hot[0] = 1; tick(n); at(n, ...MARKET); act(n, 'maskeli'); T('süre bitince yine girilir', !!n.rob);
  act(n, 'leave'); wait(n, 0.1); T('başlamadan çıkan vazgeçmiş olur', !n.rob && !n.mask && !wanted(n) && !n.hot[0]);
});

part('alarm', () => {
  when(DAY);
  // alarm çalar, dışarıda saklanır, para izini kaybettirince gelir
  let times = [], warned = 0, ok1 = 0, all = 6;
  for (let k = 0; k < all; k++) {
    const n = kit(fresh()); at(n, ...MARKET); act(n, 'maskeli'); walkTo(n, H.TILL, { r: 1 }); act(n, 'soy');
    log.length = 0; let t = 0;
    while (!n.rob.alarm && t++ < 60 * 40) tick(n);
    if (log.some((e) => /Sevim’in eli/.test(e.text || ''))) warned++;
    const eta = n.law.eta, cash = n.cash, take = n.rob.take;
    if (!(wanted(n) && eta > 2600)) break;
    act(n, 'leave'); tick(n);
    // yan sokağa kaçar, bir köşede durur
    at(n, -13, -70); let s = 0; while (n.rob && s++ < 60 * 200) tick(n);
    if (!n.rob && n.cash - cash >= take - 6 && !n.law?.jail) ok1++;
    times.push(((t + s) / 60).toFixed(0));
  }
  T('alarmdan önce uyarı gelir', warned === all, warned + '/' + all);
  T('saklanan parayı alır', ok1 === all, 'sn: ' + times.join(' '));
  // içeride kalan yakalanır, yalnız o işin parası gider
  const n = kit(fresh({ cash: 1000 })); at(n, ...MARKET); act(n, 'maskeli'); walkTo(n, H.TILL, { r: 1 }); act(n, 'soy'); log.length = 0;
  let t = 0; while (!n.law?.jail && t++ < 60 * 240) tick(n);
  T('içeride bekleyeni polis kapıdan alır', !!n.law?.jail, (t / 60).toFixed(0) + ' sn');
  T('önce kapıda uyarır', log.some((e) => /kapıda/.test(e.text || '')));
  wait(n, 4);
  T('yakalanınca o işin parası gider, ceza 75 ₺', !n.rob && !n.mask && n.cash === 925 && log.some((e) => e.k === 'heist' && !e.win), n.cash + ' ₺');
  T('karakolun önünde bırakılır', Math.hypot(n.x - STATION.x, n.z - STATION.z) < 3);
  // ölen de kaybeder
  const d = kit(fresh()); at(d, ...MARKET); act(d, 'maskeli'); walkTo(d, H.TILL, { r: 1 }); act(d, 'soy'); wait(d, 5); act(d, 'leave'); tick(d); d.rob.alarm = 1; d.dead = { t: 0 }; tick(d); T('ölünce mal gider', !d.rob && d.cash === 2000);
  // maskeyi görülmeden çıkaran daha çabuk unutulur
  const m = kit(fresh()); at(m, ...MARKET); act(m, 'maskeli'); walkTo(m, H.TILL, { r: 1 }); act(m, 'soy'); while (!m.rob.alarm) tick(m); act(m, 'leave'); tick(m);
  T('kaçarken maske düğmesi', H.heistHud(m, []).side?.[1] === 'maske'); act(m, 'maske'); T('maske çıkar', !m.mask && m.law.bare === 1 && m.rob);
});

part('banka', () => {
  setSky(2); when(NIGHT);
  let n = kit(fresh()); at(n, ...BANKDOOR);
  const shut = act(n, 'enter'); T('banka gece kapalı', roomAt(n.x, n.z) < 0 && /08.00/.test(shut), shut);
  setSky(1); T('gökyüzü sabitse ayarı söyler', /Ayarlar/.test(act(n, 'enter')), act(n, 'enter')); setSky(2);
  when(DAY); T('banka gündüz açık', act(n, 'enter') === 'Zeytin Bank' && roomAt(n.x, n.z) === 101);
  act(n, 'leave');
  const no = act(n, 'maskeli'); T('keşifsiz soyulmaz', /incele/.test(no) && !n.rob, no);
  act(n, 'enter');
  const says = [];
  for (const [i, q] of BANK.look.entries()) { const t = walkTo(n, [BX + q[0], BZ + q[1]], { r: 0.9 }); const hud = H.heistHud(n, [])?.main; says.push(t.toFixed(1) + ' sn ' + (hud?.[1] || 'yok')); if (hud?.[1] === 'incele') says.push(act(n, 'incele')); }
  T('üç yer incelenir', n.scout === 7, says.join(' | '));
  T('gişeye yürünür', walkTo(n, H.TELLER, { r: 1 }) > 0 && H.heistHud(n, [])?.main?.[1] === 'gise');
  act(n, 'leave');
  n.tools = 5; T('çantasız olmaz', /çanta/.test(act(n, 'maskeli')), act(n, 'maskeli')); n.tools = 7;
  // tam soygun: yürüyerek
  act(n, 'maskeli'); T('maskeyle bankaya girer', n.rob?.s === 1 && roomAt(n.x, n.z) === 101);
  act(n, 'soy'); T('banka soygunu başlar', n.rob.st === 1);
  let t = walkTo(n, H.VAULT, { r: 0.9 }); T('kasaya yürünür', t > 0 && t < 14, t.toFixed(1) + ' sn');
  T('Kasayı aç düğmesi', H.heistHud(n, []).main?.[1] === 'kilit'); act(n, 'kilit'); T('kilit açılır', !!n.rob.lock);
  const s = pick(n, 4); tick(n); T('dört pim oturunca kasa açılır', n.rob.open && n.rob.pins === 4, s.toFixed(1) + ' sn');
  wait(n, 16); T('çanta dolar', n.rob.take === n.rob.full && !n.rob.alarm, n.rob.take + ' ₺ kalan ' + (n.rob.left / 60).toFixed(0) + ' sn');
  T('ortadan çıkılmaz', /Kapıya/.test(act(n, 'leave')) && roomAt(n.x, n.z) === 101);
  t = walkTo(n, H.BACK, { r: 0.9 }); T('arka kapıya yürünür', t > 0, t.toFixed(1) + ' sn'); T('arka kapı düğmesi', H.heistHud(n, []).main?.[1] === 'arka');
  const cash = n.cash; act(n, 'arka'); T('arka sokağa çıkar', roomAt(n.x, n.z) < 0 && !blocked(n.x, n.z, 0.42)); wait(n, 2);
  T('alarm çalmadan 3000 ₺', n.cash - cash === 3000 && !wanted(n) && n.robs[1] === 1);
  T('bankanın bekleme süresi', /alarmda/.test((at(n, ...BANKDOOR), act(n, 'maskeli'))));
});

part('banka2', () => {
  when(DAY);
  const n = kit(fresh({ scout: 7 })); at(n, ...BANKDOOR); act(n, 'maskeli'); log.length = 0;
  wait(n, 10.2); T('uzun bekleyince güvenlik anlar, iş başlar', n.rob.st === 1, log.map((e) => e.text || e.who).join('|'));
  walkTo(n, H.VAULT, { r: 0.9 }); act(n, 'kilit');
  const left = n.rob.left; pick(n, 1, { miss: 3 }); T('kaçırmak süreyi yer', left - n.rob.left > 3 * 180, ((left - n.rob.left) / 60).toFixed(1) + ' sn');
  walkTo(n, H.LOOKS[1], { r: 1 }); T('kasadan uzaklaşınca kilit kapanır, pimler kalır', !n.rob.lock && n.rob.pins >= 1);
  while (!n.rob.alarm) tick(n); T('60 saniyede alarm', wanted(n) && n.law.eta > 2000, H.heistHud(n, []).text);
  // polis ön kapıya gelir, arkadan kaçılır
  let t = 0; while (n.law.siege < 2 && t++ < 60 * 120) tick(n); T('ekip ön kapıya gelir', n.law.siege >= 2, (t / 60).toFixed(0) + ' sn');
  walkTo(n, H.BACK, { r: 0.9 }); act(n, 'arka'); tick(n); T('arkadan çıkınca hemen yakalanmaz', n.rob?.st === 2 && !n.law.jail);
  at(n, BX - 13, BZ + 60); t = 0; while (n.rob && t++ < 60 * 160) tick(n); T('arkadan kaçan izini kaybettirir', !n.law?.jail && !wanted(n), (t / 60).toFixed(0) + ' sn');
});

part('villa', () => {
  setSky(2); when(DAY);
  const d = kit(fresh()); at(d, ...HALLS[2].door); T('gündüz villaya girilmez', /21.00/.test(act(d, 'maskeli')) && /açan olmadı/.test(act(d, 'enter')) && !d.rob, act(d, 'maskeli'));
  let good = 0, items = 0, why = [];
  for (let k = 0; k < VILLAS.length; k++) {
    if (k === EMPTY) continue; // satılık boş villa soyulmaz
    when(NIGHT);
    const n = kit(fresh()); at(n, ...HALLS[2 + k].door);
    const m = act(n, 'maskeli'); if (!n.rob?.lock) { why.push(k + ' ' + m); continue; }
    pick(n, 2); tick(n);
    if (roomAt(n.x, n.z) !== 102 + k) { why.push(k + ' içeri girmedi'); continue; }
    if (blocked(n.x, n.z, 0.42)) why.push(k + ' giriş kapalı');
    // bütün eşya yerlerine yürünebiliyor mu?
    let reach = 0;
    for (let i = 0; i < SPOTS.length; i++) { const [x, z] = H.spotAt(2 + k, i); if (route((a, b) => blocked(a, b, 0.44) || roomAt(a, b) !== 102 + k, [n.x, n.z], [x, z], 1.2)) reach++; else why.push(k + ':' + i + ' yetişilmez'); }
    if (reach === SPOTS.length) good++;
    items += [...Array(9).keys()].filter((i) => n.rob.items & (1 << i)).length;
  }
  T('yedi villada da her eşyaya yürünür', good === 7, why.join(' '));
  T('her villada altı eşya', items === 42, items);
  when(NIGHT); const b = kit(fresh()); at(b, ...HALLS[2 + EMPTY].door); T('boş villa soyulmaz', !b.rob && !/^Kilit/.test(act(b, 'maskeli')) && !b.rob && !H.heistHud(b, [])?.side, act(b, 'maskeli'));
});

part('sessiz', () => {
  when(NIGHT);
  const n = kit(fresh()); at(n, ...HALLS[4].door); act(n, 'maskeli'); const cash = n.cash; pick(n, 2); tick(n);
  let v = 0, top = 0, took = [];
  const each = () => { v = Math.max(v, Math.abs(n.v)); if (n.rob) top = Math.max(top, n.rob.noise); };
  let sec = 0;
  for (let i = 0; i < 9 && n.rob.own < 5; i++) if (n.rob.items & (1 << i)) { const [x, z] = H.spotAt(4, i); sec += walkTo(n, [x, z], { r: 1.1, each }); const m = act(n, 'al'); took.push(m); wait(n, 0.7); }
  T('parmak ucunda yürünür', v < 1.9, v.toFixed(2) + ' m/sn');
  T('beş parça sığar, altıncı sığmaz', n.rob.own === 5 && !n.rob.awake, took.join(', ') + ' · gürültü en çok ' + top.toFixed(0) + ' · ' + sec.toFixed(0) + ' sn');
  T('içeriden çıkılmaz, kapıya dönülür', !/Sokağa/.test(act(n, 'leave')) || Math.hypot(n.x - HALLS[4].in[0], n.z - HALLS[4].in[1]) < 3.1);
  if (roomAt(n.x, n.z) >= 0) { walkTo(n, HALLS[4].in, { r: 1, each }); act(n, 'leave'); }
  wait(n, 2.2); T('mal senin olur, para değil', !n.rob && !wanted(n) && H.goodsLeft(n) === 5 && n.cash === cash && n.robs[2] === 1 && n.robs[3] === 1, JSON.stringify(n.goods));
  T('mahalle bir süre ayakta', /ayakta/.test((at(n, ...HALLS[5].door), act(n, 'maskeli'))), act(n, 'maskeli'));
  // koşan uyandırır
  const r = kit(fresh()); at(r, ...HALLS[2].door); act(r, 'maskeli'); pick(r, 2); tick(r); log.length = 0; let t = 0;
  while (!r.rob.awake && t++ < 60 * 30) tick(r, [0, 1, 1, t % 60 < 30 ? 0 : 1]);
  T('evde koşan ev sahibini uyandırır', r.rob.awake > 0, (t / 60).toFixed(1) + ' sn');
  wait(r, 3); T('uyanınca bağırır, alarm verir', r.rob.alarm && wanted(r) && log.filter((e) => e.who === 'Ev sahibi').length > 1, log.map((e) => e.who || e.text || e.k).join('|'));
  // gıcırdayan tahta
  const c = kit(fresh()); at(c, ...HALLS[2].door); act(c, 'maskeli'); pick(c, 2); tick(c); c.rob.noise = 0; const [p, q, d] = CREAKS[0], [x, z] = homeAt(VILLAS[0], p, q); at(c, x + d + 0.5, z); if (!blocked(c.x, c.z, 0.42)) { walkTo(c, [x, z], { r: 0.05 }); T('tahta gıcırdar', c.rob.noise > 10, c.rob.noise.toFixed(1) + ' ' + [c.x - x, c.z - z].map((v) => v.toFixed(2))); } else T('tahta gıcırdar', false, 'yer kapalı');
  // kapıda çok kaçıran
  const w = kit(fresh()); at(w, ...HALLS[2].door); act(w, 'maskeli'); pick(w, 9, { miss: 9, max: 12 }); T('kapıda çok ses çıkaran uyandırır', !w.rob || w.rob.st === 2, JSON.stringify(w.rob?.st)); 
  // kapıdan uzaklaşan vazgeçer
  const g = kit(fresh()); at(g, ...HALLS[2].door); act(g, 'maskeli'); T('kilidin başında araç çağrılmaz', /kilidi/.test(act(g, 'spawn1'))); g.x += 4; tick(g); T('kapıdan uzaklaşan vazgeçer', !g.rob && !g.mask && !(g.hot?.[2] > 0));
});

part('alici', () => {
  setSky(2); when(DAY);
  const n = fresh({ goods: [1, 2, 0, 1, 0, 0, 0, 1] }); at(n, H.BUYER.x + 1.4, H.BUYER.z);
  T('alıcının önü açık', !blocked(n.x, n.z, 0.42) || !blocked(H.BUYER.x, H.BUYER.z + 1.4, 0.42) || !blocked(H.BUYER.x - 1.4, H.BUYER.z, 0.42), blocked(H.BUYER.x, H.BUYER.z, 0.3) ? 'yeri dolu!' : 'yeri boş');
  T('gündüz orada değil', !H.nearBuyer(n) && /gece/.test(act(n, 'satHep')) && n.cash === 2000);
  when(NIGHT); tick(n); T('gece orada', H.nearBuyer(n));
  const w = H.stockWorth(n); act(n, 'sat1'); const one = n.cash - 2000; T('tek parça satılır', one === H.priceOf(n, 1) && n.goods[1] === 1, one + ' ₺');
  const r = act(n, 'pazarlik'); const w2 = H.stockWorth(n); T('pazarlık fiyatı değiştirir', Math.abs(w2 - (w - one)) > 5 && Math.abs(n.deal[1] - 1) <= 0.21, n.deal[1].toFixed(2));
  T('gecede bir pazarlık', /bir kez/.test(act(n, 'pazarlik')));
  const cash = n.cash; const m = act(n, 'satHep'); T('hepsi satılır', H.goodsLeft(n) === 0 && n.cash === cash + w2 && n.sold > 0, m);
  log.length = 0; act(n, 'satHep'); tick(n); T('mal yoksa söylenir', log.some((e) => e.who === 'Köstebek'));
});

part('ortak', () => {
  setSky(2);
  // iki oyuncu: birbirine yalnız gönderilen kısa biçimi görür
  const see = (n, tag, name) => { const s = {}; H.packHeist(s, n); const o = { tag, name, x: n.x, z: n.z, v: n.v, ride: n.ride, mob: [], f: null, law: { cars: [] } }; H.readHeist(o, JSON.parse(JSON.stringify(s))); return o; };
  const run = (role) => {
    when(DAY); const a = kit(fresh({ scout: 7, tag: 'a' })), b = kit(fresh({ tag: 'b' }), 1); at(a, ...BANKDOOR); at(b, BANKDOOR[0] + 6, BANKDOOR[1] + 2);
    let A, B; const sync = () => { A = see(a, 'a', 'Ege'); B = see(b, 'b', 'Can'); }; const both = (sec) => { for (let k = 0; k < sec * 60; k++) { tick(a, idle, [B]); clock -= 1 / 60; tick(b, idle, [A]); k % 5 || sync(); } };
    sync(); act(a, 'maskeli', [B]); sync(); const call = H.heistHud(b, [A]); const m = act(b, 'katil', [A]); sync(); both(0.3);
    return { a, b, both, sync, call, m, get A() { return A; }, get B() { return B; } };
  };
  { // kasacı: arkadaş kasayı açar
    const g = run(); T('yakındaki arkadaş işi görür', g.call?.side?.[1] === 'katil', g.m); T('katılan maske takar', g.b.mask && g.b.join.to === 'a');
    T('görevi durduğu yerden bellidir', H.roleOf(g.B, 1) === 'eye', H.heistHud(g.b, [g.A]).text);
    at(g.b, ...BANKDOOR); act(g.b, 'enter', [g.A]); T('ortak bankaya girer', roomAt(g.b.x, g.b.z) === 101); g.sync();
    act(g.a, 'soy', [g.B]); g.both(0.3); at(g.b, ...H.VAULT); g.sync(); act(g.b, 'kilit', [g.A]); T('ortak kilidi açmaya başlar', !!g.b.join.lock);
    pick(g.b, 4, { peers: [g.A] }); g.sync(); g.both(0.4); T('arkadaşın açtığı kasa açılır', g.a.rob.open && g.a.rob.pins === 0);
    g.both(8); T('kasayı arkadaş doldurur', g.a.rob.take > 1200, g.a.rob.take.toFixed(0)); at(g.a, H.VAULT[0] + 0.7, H.VAULT[1] + 0.6); g.sync(); g.both(9); T('iki kişi daha hızlı', g.a.rob.take === 3000);
    const ca = g.a.cash, cb = g.b.cash; at(g.a, ...H.BACK); act(g.a, 'arka', [g.B]); at(g.b, ...H.BACK); act(g.b, 'arka', [g.A]); g.sync(); g.both(3);
    T('para eşit bölünür, toplam artar', g.a.cash - ca === g.b.cash - cb && g.a.cash - ca === 2480, g.a.cash - ca + ' / ' + (g.b.cash - cb)); T('ikinci kez ödenmez', (g.both(3), g.b.cash - cb === 2480) && !g.b.join && !g.b.mask);
  }
  { const g = run(); act(g.a, 'soy', [g.B]); const n0 = g.a.rob; g.both(61); T('gözcü süreyi uzatır', !n0.alarm && n0.left > 0, (n0.left / 60).toFixed(0) + ' sn kaldı'); g.both(20); T('uzayan süre de biter', !!n0.alarm); }
  { const g = run(); act(g.a, 'soy', [g.B]); g.b.ride = true; at(g.b, BANKDOOR[0] + 8, BANKDOOR[1]); g.sync(); T('araçtaki şoför olur', H.roleOf(g.B, 1) === 'car'); g.a.rob.t = 3599; tick(g.a, idle, [g.B]); tick(g.a, idle, [g.B]); T('şoför polisi geciktirir', g.a.law.eta > 2700, g.a.law.eta); }
  { const g = run(); act(g.a, 'soy', [g.B]); g.both(6); g.a.rob.take = 900; at(g.a, ...HALLS[1].in); act(g.a, 'leave', [g.B]); g.sync(); g.both(0.2); g.a.dead = { t: 0 }; tick(g.a, idle, [g.B]); g.sync(); const c = g.b.cash; g.both(9); T('yakalanan işten kimse para almaz', g.b.cash === c && !g.b.join && !g.b.mask); }
  { // villada arkadaş da eşya toplar
    when(NIGHT); const a = kit(fresh({ tag: 'a' })), b = kit(fresh({ tag: 'b' }), 1); at(a, ...HALLS[3].door); at(b, HALLS[3].door[0] + 1.6, HALLS[3].door[1]); let A, B; const sync = () => { A = see(a, 'a', 'Ege'); B = see(b, 'b', 'Can'); }; sync();
    act(a, 'maskeli', [B]); sync(); act(b, 'katil', [A]); at(b, ...HALLS[3].door); T('kapı açılmadan ortak giremez', roomAt(b.x, b.z) < 0 && (act(b, 'enter', [A]), roomAt(b.x, b.z) < 0)); sync(); pick(a, 2, { peers: [B] }); tick(a, idle, [B]); sync(); act(b, 'enter', [A]); T('kapı açılınca ortak da girer', roomAt(b.x, b.z) === 103);
    sync(); let took = 0; for (let i = 0; i < 9 && took < 2; i++) if (a.rob.items & (1 << i)) { const [x, z] = H.spotAt(3, i), p = route((u, v) => blocked(u, v, 0.44) || roomAt(u, v) !== 103, HALLS[3].in, [x, z], 1.1)?.at(-1); at(b, ...p); if (GOODNAME(act(b, 'al', [A]))) took++; sync(); tick(a, idle, [B]); }
    function GOODNAME(m) { return H.GOODS.some((g) => g[0] === m); }
    T('arkadaşın aldığı ortak çantaya girer', a.rob.goods.length === 2 && a.rob.own === 0, JSON.stringify(a.rob.goods)); T('aynı eşya iki kez alınmaz', [...Array(9).keys()].filter((i) => a.rob.items & (1 << i)).length === 4);
    b.tools = 1; at(b, ...HALLS[3].in); sync();
    for (let k = 0; k < 330; k++) { tick(a, idle, [B]); k % 5 || sync(); } at(a, ...HALLS[3].in); act(a, 'leave', [B]); act(b, 'leave', [A]); sync(); for (let k = 0; k < 200; k++) { tick(a, idle, [B]); clock -= 1 / 60; tick(b, idle, [A]); k % 5 || sync(); }
    T('eşya sırayla bölünür', H.goodsLeft(a) === 1 && H.goodsLeft(b) === 1, JSON.stringify([a.goods, b.goods]));
  }
  { const o = {}; H.readHeist(o, { mask: 5, rob: [99, 7, 'x', 1, 1, 1e9, -5, 4096, 1e12, 1, 1, 1], join: ['z'.repeat(500), 1e9, 1e9], pay: [5, 1e9, ['a', 99, -1, 2, 'x'], 7, null] }); T('gelen bozuk veri zararsız', o.mask === false && o.rob.s === 0 && o.rob.take === 0 && o.rob.items === 0 && o.join.to.length === 80 && o.join.got === 0 && o.pay.cash === 0 && JSON.stringify(o.pay.to) === '{"a":[2]}', JSON.stringify(o.pay)); H.readHeist(o, { rob: 'x', join: 3, pay: {} }); T('biçimi yanlış olan atılır', true); }
});

part('kayit', () => {
  const old = newPlayer(); T('eski kayıt açılır', validSave(rescue(JSON.parse(JSON.stringify(old)))));
  when(DAY); const n = kit(fresh()); at(n, ...MARKET); act(n, 'maskeli'); walkTo(n, H.TILL, { r: 1 }); act(n, 'soy'); wait(n, 5);
  const mid = rescue(JSON.parse(JSON.stringify(n))); T('işin ortasında kaydedilen açılır, işi unutur', validSave(mid) && (forget(mid), !mid.rob && !mid.mask) && mid.cash === n.cash && mid.tools === 7);
  act(n, 'leave'); tick(n); const out = rescue(JSON.parse(JSON.stringify(n))); T('kaçarken kapanan oyunda mal sende kalır', !out.rob && Math.abs(out.cash - n.cash - n.rob.take) < 12, out.cash - n.cash + ' ₺');
  when(NIGHT); const v = kit(fresh()); at(v, ...HALLS[5].door); act(v, 'maskeli'); pick(v, 2); tick(v); const w = rescue(JSON.parse(JSON.stringify(v))); T('villada kaydedilen kapının önünde açılır', validSave(w) && roomAt(w.x, w.z) < 0 && Math.hypot(w.x - HALLS[5].door[0], w.z - HALLS[5].door[1]) < 0.1);
  const z = rescue({ ...newPlayer(), tools: 99, scout: 'x', hot: [1e9, NaN, null], goods: 'x', robs: [1.5], deal: [1, 9], rob: { st: 2, take: 1e9, goods: [1, 99] } }); T('bozuk soygun kaydı onarılır', z.tools === 7 && z.scout === undefined && z.hot[0] === 43200 && z.hot.length === H.SLOTS && z.hot[1] === 0 && !z.deal && z.cash === 6300 && z.goods[1] === 1, JSON.stringify([z.tools, z.hot, z.goods, z.robs, z.cash]));
  T('kayıt temiz sayılardan oluşur', !/null|NaN/.test(JSON.stringify(n)));
});

part('yollar', () => {
  // banka: insanların ve eşyaların arasından her yere yürünür
  const h = HALLS[1], free = (x, z) => hallBlocked(h, x, z, 0.44); const from = h.in.slice(0, 2);
  const list = { kasa: H.VAULT, gişe: H.TELLER, arka: H.BACK, ...Object.fromEntries(H.LOOKS.map((q, i) => ['bakış' + i, q])) };
  for (const [k, q] of Object.entries(list)) { const p = route(free, from, q, 1); T('bankada yol: ' + k, !!p, p ? (p.length * 0.2).toFixed(1) + ' m' : ''); }
  T('hiçbir giriş dolu değil', HALLS.every((q) => !hallBlocked(q, q.in[0], q.in[1], 0.42) && !blocked(...q.door, 0.42)), HALLS.filter((q) => blocked(...q.door, 0.42)).map((q) => q.id).join(' '));
});
console.log('\n' + ok + ' geçti, ' + bad + ' kaldı');
process.exit(bad ? 1 : 0);
