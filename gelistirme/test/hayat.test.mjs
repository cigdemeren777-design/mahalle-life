// Mahalle hayatı: esnaf sohbeti ve veresiye, butik, ev ve garaj, tayfa bölgeleri, taksicilik, kayıt
import './build.mjs';
const R = await import('./rules.mjs?' + Date.now());
import * as E from '../src/esnaf.js';
import * as C from '../src/closet.js';
import * as H from '../src/home.js';
import * as B from '../src/turf.js';
import * as K from '../src/cab.js';
import { HALLS, FIRST_HALL, BUTIK, HOME, hallBlocked } from '../src/halls.js';
import { TALK, lineText, lineOf } from '../src/talk.js';
import { findRoute } from '../src/route.js';
import { unseen, world } from '../src/street.js';
const { act, step, newPlayer, validSave, rescue, roomAt, blocked, wanted, events, forget, setDark, setSky, CREWS, PLACES, KEEPERS, fits, squeezed, VEHICLES, PARKED, LAMPS, CARS } = R;
let ok = 0, bad = 0;
const T = (n, c, x = '') => { c ? ok++ : bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + ' ' + x); };
const ONLY = process.argv[2] || '';
const part = (name, fn) => (!ONLY || ONLY === name) && fn();
setDark(false); setSky(2);
let clock = 1440 * 7 + 700;
/** Basit sürücü trafiği görmez: o sınanırken sokaktaki arabalar çekilir. */
const noTraffic = (fn) => { const list = CARS.splice(0), w = world(), n = w.cars; w.cars = 0; try { fn(); } finally { CARS.push(...list); w.cars = n; } };
const idle = [0, 0, 0, 0], log = [];
const fresh = (o = {}) => { const n = newPlayer(); Object.assign(n, { ride: false, v: 0, style: 14, life: 100, cash: 2000, ...o }); events.length = 0; return n; };
let izle = null;
const tick = (n, input = idle, peers = []) => { step(n, input, peers, (clock += 1 / 60)); izle?.(n); for (const e of events.splice(0)) ['talk', 'bolge', 'taksi', 'borc', 'note', 'busted', 'fall', 'woke', 'free'].includes(e.k) && log.push(e); };
const wait = (n, sec, peers) => { for (let k = 0; k < sec * 60; k++) tick(n, idle, peers); };
const at = (n, x, z, a = 0) => Object.assign(n, { x, z, a, v: 0 });
const words = (o) => (o ? (o.line >= 0 ? '“' + lineText(o.line) + '” ' : '') + (o.note ? '(' + o.note + ') ' : '') + '[' + o.ask.join(' | ') + ']' : 'bitti');
/** Sohbette yazısı uyan cevabı seçer. */
const say = (talk, o, re) => { const i = o.ask.findIndex((q) => re.test(q)); if (i < 0) throw Error('cevap yok: ' + re + ' ' + words(o)); return talk.pick(i); };
const keeper = (n, k, day = () => 1) => E.keeperTalk(n, k, { day, buy: (t) => act(n, t), house: (n) => H.houseTalk(n, () => {}), done() {}, hello: () => lineOf('sohbet' + k, 0) });

part('esnaf', () => {
  let n = fresh({ cash: 5 });
  at(n, 27, -27.9);
  let t = keeper(n, 1), o = t.open();
  T('sohbet açılır', o.line >= 0 && o.ask.length >= 3 && o.meter === 1, words(o));
  o = say(t, o, /Veresiye/); T('tanımadığına veresiye yok', /olmalı/.test(o.note), words(o));
  o = say(t, o, /Sohbet/); T('soru sorar', o.ask.length === 3, words(o));
  o = say(t, o, /Yiyorum/); T('iyi cevap dostluğu artırır', E.trust(n, 1) === 3, words(o));
  T('aynı gün ikinci soru yok', !o.ask.some((q) => /Sohbet/.test(q)) && o.ask.some((q) => /İşler/.test(q)));
  o = say(t, o, /İşler/); T('işler nasıl', o.line >= 0, words(o));
  o = say(t, o, /Veresiye/); T('defter açılır', E.bookLeft(n, 1) === 75, words(o));
  n.food = 40;
  T('parası yetmeyen deftere yazdırır', /15 ₺ deftere/.test(act(n, 'eat')) && n.cash === 0 && n.food === 100 && E.owed(n, 1) === 15);
  n.cash = 100; o = t.open(); T('borcu olanın düğmesi', o.ask.some((q) => /Borcumu öde · 15/.test(q)), words(o));
  o = say(t, o, /Borcumu/); T('borç biter, dostluk artar', !E.owed(n, 1) && n.cash === 85 && E.trust(n, 1) === 4, words(o));
  T('sohbetten çıkılır', say(t, o, /Görüşürüz/) === null);
  // ertesi gün öbür soru gelir
  t = keeper(n, 1, () => 2); o = say(t, t.open(), /Sohbet/); T('ertesi gün başka soru', o.ask.length === 2 && /taşırım/.test(o.ask[0]), words(o));
  o = say(t, o, /Acelem/); T('kötü cevap dostluğu azaltır', E.trust(n, 1) === 3, words(o));
  // indirim
  n.dost[1] = 6; n.cash = 100; n.food = 20; act(n, 'eat'); T('dosta yüzde on indirim', n.cash === 82);
  // gecikme
  n.cash = 0; n.food = 10; act(n, 'eat'); n.borc[1][1] = 3; at(n, 2, 6); log.length = 0; wait(n, 0.2);
  T('borç gecikince haber gelir', log.some((e) => e.k === 'borc' && e.who === 1) && E.trust(n, 1) === 5 && E.late(n, 1), log.map((e) => e.line && lineText(e.line)).join());
  T('borcu gecikene defter kapanır', E.bookLeft(n, 1) === 0);
  t = keeper(n, 1); o = t.open(); T('borcu yüzüne söylenir', lineText(o.line) === lineText(lineOf('sohbet1', 12)), words(o));
  // simit ve çay
  n = fresh({ cash: 50, food: 50, life: 60 }); at(n, -27, -81.9); t = keeper(n, 4); o = say(t, t.open(), /simit/); T('simit alınır', n.cash === 42 && n.food === 75, words(o));
  at(n, 81, 26.1); t = keeper(n, 5); o = say(t, t.open(), /çay/); T('çay içilir', n.cash === 37 && n.life === 70, words(o));
  T('sokakta çay satılmaz', (at(n, 2, 6), /gir/.test(act(n, 'cayIc'))));
  // Murat'ın avansı
  n = fresh({ cash: 0 }); at(n, 27, 26.1); t = keeper(n, 0); o = say(t, t.open(), /Avans/); T('avans için dostluk gerekir', n.cash === 0, words(o));
  n.dost = { 0: 3 }; o = say(t, t.open(), /Avans/); T('avans verir', n.cash === 150 && E.owed(n, 0) === 150, words(o));
  n.job = 4; at(n, -49, -57); const m = act(n, 'finish'); T('teslimatta avans kesilir', /avansa 40/.test(m) && n.cash === 150 + 120 - 40 && E.owed(n, 0) === 110 && E.trust(n, 4) === 2, m);
  // Barış ve Orhan
  n = fresh({ cash: 400, dost: { 3: 4 }, defter: 1 << 3 }); at(n, 27, -16.9); T('motor veresiye alınır', /500 ₺ deftere/.test(act(n, 'buy3')) && n.fleet[3] && E.owed(n, 3) === 500 && n.cash === 0);
  T('defter dolunca satmaz', act(n, 'buy1') === 'Bakiye yetersiz');
  n = fresh({ cash: 100, dost: { 8: 3 }, defter: 1 << 8 }); at(n, -27, -27.9); T('silah veresiye alınır', /50 ₺ deftere/.test(act(n, 'gun0')) && n.arsenal === 1, JSON.stringify(n.borc)); T('maske veresiye alınır', /deftere/.test(act(n, 'gear0')) && n.tools === 1, JSON.stringify(n.borc));
  // bütün cevapların ardından bir söz gelir
  let empty = 0, turns = 0;
  for (const k of Object.keys(E.FOLK).map(Number)) for (let d = 0; d < 4; d++) { const p = fresh(), q = keeper(p, k, () => d); p.soru = { [k]: [-1, d & 1] }; let a = say(q, q.open(), /Sohbet/); for (let j = 0; j < a.ask.length; j++) { p.soru = { [k]: [-1, d & 1] }; a = say(q, q.open(), /Sohbet/); const b = q.pick(j); turns++; if (!(b.line >= 0) || !(a.line >= 0)) empty++; } }
  T('her soru ve cevap seslidir', empty === 0 && turns > 60, turns + ' adım');
});

part('giyim', () => {
  const i = HALLS.findIndex((h) => h.id === 'butik'), n = fresh();
  at(n, ...HALLS[i].door); const m = act(n, 'enter');
  T('butiğe girilir', roomAt(n.x, n.z) === FIRST_HALL + i && !blocked(n.x, n.z, 0.42), m);
  T('eşya alınır ve takılır', /Siyah şapka alındı/.test(act(n, 'giy0')) && n.cash === 1960 && C.wornAt(n, 0) === 0);
  T('çıkarılır, yeniden takılır', /çıkarıldı/.test(act(n, 'giy0')) && C.wornAt(n, 0) < 0 && /takıldı/.test(act(n, 'giy0')) && n.cash === 1960);
  act(n, 'giy12'); act(n, 'giy16'); act(n, 'giy8'); T('dört yer birden dolar', n.wear.every(Boolean), JSON.stringify(n.wear));
  T('ağdan geçer', JSON.stringify(C.readWear(C.packWear(n.wear))) === JSON.stringify(n.wear)); T('bozuk sayı atılır', C.readWear(1 << 21) === undefined && C.readWear('x') === undefined);
  T('renk alınır', /Gri kumaş alındı/.test(act(n, 'giy19')) && C.owns(n, 19) && n.wear.every(Boolean)); T('butiğin sözü yalnız alışverişte', C.boughtWear('Siyah şapka alındı · 5 ₺ deftere yazıldı') && !C.boughtWear('Efe 1.6 alındı'));
  act(n, 'leave'); T('dışarıda yeni eşya satılmaz', /Butik/.test(act(n, 'giy1')) && !C.owns(n, 1)); T('dışarıda dolaptaki takılır', /çıkarıldı/.test(act(n, 'giy0')));
  const s = JSON.parse(JSON.stringify(n)); s.wear = [1, 99, -3, 'a']; rescue(s); T('bozuk kayıt onarılır', JSON.stringify(s.wear) === '[1,0,0,0]' && validSave(s), JSON.stringify(s.wear));
});

part('ev', () => {
  let n = fresh({ cash: 1500 });
  const [f, v] = H.HOMES.map((h) => h.hall);
  at(n, ...HALLS[f].door); T('almadan girilmez', /satılık · 3000/.test(act(n, 'enter')) && roomAt(n.x, n.z) < 0, act(n, 'enter')); at(n, ...HALLS[v].door); T('boş villaya da girilmez', /satılık · 12000/.test(act(n, 'enter')));
  at(n, -27, 80.1); let t = keeper(n, 6), o = say(t, t.open(), /ev var/); T('Ali evleri sayar', o.ask.length === 3, words(o));
  o = say(t, o, /Daire/); const pick = o; o = say(t, o, /Peşin/); T('parası yetmeyen alamaz', !n.ev && /yetmiyor/.test(o.note), words(o));
  o = say(t, o, /taksit/); T('taksit için dostluk gerekir', !n.ev && /olmalı/.test(o.note), words(o));
  n.dost = { 6: 3 }; o = say(t, say(t, say(t, t.open(), /ev var/), /Daire/), /taksit/); T('taksitle ev alınır', H.hasHome(n, 0) && n.cash === 500 && E.owed(n, 6) === 2000, words(o));
  o = say(t, t.open(), /ev var/); T('alınan ev listeden çıkar', o.ask.length === 2, words(o));
  at(n, ...HALLS[f].door); T('kendi evine girer', /hoş geldin/.test(act(n, 'enter')) && roomAt(n.x, n.z) === FIRST_HALL + f && !blocked(n.x, n.z, 0.42)); T('kapının içi garaj', H.homeSpot(n, 0) === 'garaj');
  // bütün köşelere yürünür
  const where = {}; for (let p = 15; p < 29; p += 0.2) for (let q = 3; q < 15.4; q += 0.2) { const y = HALLS[f]; const g = { ...n }; const [x, z] = [p, q]; const w = spotWorld(0, p, q); if (roomAt(...w) !== FIRST_HALL + f || blocked(...w, 0.42)) continue; at(g, ...w); const s = H.homeSpot(g, 0); s && (where[s] = (where[s] || 0) + 1); }
  T('yatak, dolap ve buzdolabının yanı boş', where.yatak > 3 && where.dolap > 3 && where.buz > 3, JSON.stringify(where));
  n.food = 30; n.life = 40; T('uzaktan yenmez', /yaklaş/.test(act(n, 'evBuz')));
  for (const [s, a, ok2] of [['buz', 'evBuz', () => n.food === 100], ['yatak', 'evUyu', () => n.life === 100]]) { stand(n, 0, s); T(s + ' işe yarar', (act(n, a), ok2())); }
  // garaj
  n.fleet = Object.fromEntries([0, 1, 3, 4, 5, 7, 2, 8].map((b) => [b, { color: VEHICLES[b].color }])); n.b = 1; at(n, ...HALLS[f].in); const m = act(n, 'evAl2'); T('araç kapının önüne çıkar', n.b === 2 && n.park?.car && n.hp === 100, m);
  const list = H.garageOf(n, (b) => b === 2 || b === 8); T('ötekiler garajda durur', list.length >= 6 && !list.some((q) => q.b === 2), list.map((q) => q.b).join());
  const clash = list.concat([{ ...n.park, b: 2 }]).flatMap((q, i, all) => { const p = fresh(); const e = squeezed(q.x, q.z, q.a, q.b, null, []); return e > 0.02 ? [q.b + ' ' + e.toFixed(2)] : []; }); T('hiçbiri duvara ya da arabaya değmez', !clash.length, clash.join(' '));
  T('kapı halkası açık', (at(n, ...HALLS[f].door), act(n, 'enter'), act(n, 'leave'), wait(n, 0.2), Math.hypot(n.x - HALLS[f].door[0], n.z - HALLS[f].door[1]) < 1.7));
  at(n, 60.6, 26.4); T('araca binilir', /Efe/.test(act(n, 'ride')) && n.ride, n.x + ' ' + n.z); let k = 0; noTraffic(() => { while (k++ < 400 && n.x > 56.4) tick(n, [-0.5, 0.35, 0]); }); T('garajın önünden çıkılır', n.x < 56.5 && n.hp > 99, n.x.toFixed(1) + ' ' + n.z.toFixed(1) + ' hp ' + n.hp.toFixed(0) + ' ' + k + ' adım');
  // villa
  n = fresh({ cash: 13000, ev: 2, fleet: Object.fromEntries([0, 1, 3, 4, 5, 7, 2, 8].map((b) => [b, { color: VEHICLES[b].color }])) }); at(n, ...HALLS[v].door); T('villasına girer', /hoş geldin/.test(act(n, 'enter')) && !blocked(n.x, n.z, 0.42)); act(n, 'evAl8'); const l2 = H.garageOf(n, (b) => b === 2 || b === 8).concat([{ ...n.park, b: 8 }]); const c2 = l2.filter((q) => squeezed(q.x, q.z, q.a, q.b, null, []) > 0.02); T('villada araçlar bahçede durur', l2.length >= 7 && !c2.length && n.b === 8, c2.map((q) => [q.b, q.x, q.z, squeezed(q.x, q.z, q.a, q.b, null, []).toFixed(2)]).join(' | '));
  act(n, 'leave'); T('villanın kapısından bahçe kapısına yürünür', !!path(n, [n.x, n.z], [HALLS[v].door[0] - 15.5, HALLS[v].door[1] - 1]));
  // arkadaşın evi
  const g = fresh(); at(g, ...HALLS[v].door); T('ev sahibi arkadaşsa girilir', roomAt(...(act(g, 'enter', [{ ev: 2, x: 0, z: 0 }]), [g.x, g.z])) === FIRST_HALL + v); T('misafir garajı kullanamaz', /evinin/.test(act(g, 'evAl1', [{ ev: 2, x: 0, z: 0 }])));
  // geciken taksit
  n = fresh({ ev: 1, borc: { 6: [500, -4 * 86400] } }); at(n, ...HALLS[f].door); T('taksiti çok geciken giremez', /Kilit/.test(act(n, 'enter'))); act(n, 'x'); E.settle(n, 6); T('ödeyince açılır', /hoş geldin/.test(act(n, 'enter')));
});
function spotWorld(i, p, q) { const n = { x: 0, z: 0 }, [p0, q0] = H.inPlan(i, 0, 0), [p1] = H.inPlan(i, 1, 0); return p1 > p0 ? [p - p0, q - q0] : [p0 - p, q - q0]; }
function stand(n, i, s) { const room = FIRST_HALL + H.HOMES[i].hall; for (let p = 15; p < 29; p += 0.1) for (let q = 3; q < 15.4; q += 0.1) { const w = spotWorld(i, p, q); if (roomAt(...w) !== room || blocked(...w, 0.42)) continue; if (H.homeSpot({ x: w[0], z: w[1] }, i) === s) return at(n, ...w); } throw Error(s + ' bulunamadı'); }
function path(n, from, to, r = 0.6) { const S = 0.25, key = (i, j) => i + ',' + j, q = [[0, 0]], seen = new Set([key(0, 0)]); for (let h = 0; h < q.length && q.length < 60000; h++) { const [i, j] = q[h], x = from[0] + i * S, z = from[1] + j * S; if (Math.hypot(x - to[0], z - to[1]) < r) return q.length; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = key(i + a, j + b), X = x + a * S, Z = z + b * S; if (seen.has(c) || blocked(X, Z, 0.42) || H.garageOf(n, (b) => b === 2 || b === 8).some((g) => near(g, X, Z))) continue; seen.add(c); q.push([i + a, j + b]); } } return null; }
function near(g, x, z) { const u = (x - g.x) * Math.cos(g.a) + (z - g.z) * Math.sin(g.a), w = (x - g.x) * Math.sin(g.a) - (z - g.z) * Math.cos(g.a); return Math.abs(u) < (g.car ? 0.9 : 0.35) + 0.42 && Math.abs(w) < (g.car ? 2.05 : 1) + 0.42; }

part('bolge', () => {
  const n = fresh();
  at(n, CREWS[0].x + 3, CREWS[0].z);
  let t = B.crewTalk(n, 0, () => {}), o = t.open();
  T('tanımayan önce selam ister', o.ask.length >= 2, words(o));
  o = say(t, o, /katılmak/); T('selamsız olmaz', !n.taraf, words(o)); o = say(t, o, /Selam/); o = say(t, o, /katılmak/); T('katılır', n.taraf === 1, words(o));
  T('kendi köşesinde durum sorulur', /Durum/.test(t.open().ask[0]), words(say(t, t.open(), /Durum/)));
  // karşı köşe
  at(n, CREWS[3].x + 3.4, CREWS[3].z + 0.5); t = B.crewTalk(n, 3, () => {}); o = t.open(); T('karşı köşe istemez', /geldim/.test(o.ask[0]), words(o));
  n.job = 4; o = t.pick(0); T('paketle kavga olmaz', !n.savas && /paketi/.test(o.note), words(o)); n.job = 0; t.open(); o = t.pick(0); T('kavga başlar', o === null && n.savas?.id === 3 && n.brawl);
  wait(n, 0.3); T('beşi de kalkar', n.mob.filter((a) => a.k === 'c' && a.st === 'fight').length === 5); T('silah çekilmez', /yumruk/.test(act(n, 'silah')));
  // döv
  const cash = n.cash; let s = 0; log.length = 0; while (n.savas && s++ < 60 * 200) { n.life = 100; if (n.f) n.f.hit = 0; s % 20 === 0 && act(n, s % 60 ? 'vur' : 'tekme'); tick(n); }
  T('dövünce köşe senin olur', B.holder(n, 3) === 1 && n.cash === cash + 150 && B.heldBy(n, 1) === 5 && !wanted(n), (s / 60).toFixed(0) + ' sn ' + JSON.stringify(log.filter((e) => e.k === 'bolge')));
  T('kimse ölmez', !n.mob.some((a) => a.dead) && !n.kills);
  // yenilgi
  const y = fresh({ taraf: 1 }); at(y, CREWS[5].x + 3, CREWS[5].z); t = B.crewTalk(y, 5, () => {}); t.open(); t.pick(0); s = 0; while (y.savas && s++ < 60 * 120) tick(y); T('dövülünce köşe alınmaz, can geri gelir', B.holder(y, 5) === 2 && !y.savas && !y.brawl && y.life >= 45 && !y.dead, (s / 60).toFixed(0) + ' sn can ' + y.life); s = 0; while (y.f?.down && s++ < 900) tick(y); T('ayağa kalkar', !y.f.down && !y.dead);
  // kaçarsan
  const c = fresh({ taraf: 1 }); at(c, CREWS[5].x + 3, CREWS[5].z); t = B.crewTalk(c, 5, () => {}); t.open(); t.pick(0); at(c, CREWS[5].x + 60, CREWS[5].z + 40); wait(c, 2); T('uzaklaşan kaybetmiş sayılır', !c.savas && B.holder(c, 5) === 2);
  // baskın
  const b = fresh({ taraf: 2, baskin: 5 }); at(b, 2, 6); log.length = 0; wait(b, 0.3); const w = log.find((e) => e.warn); T('karşı taraf saldırır, haber gelir', !!w && !!b.hedef, w?.name + ' · ' + B.status(b)); const id = b.hedef.id; at(b, CREWS[id].x + 3, CREWS[id].z + 0.4); wait(b, 0.2); T('köşeye varınca kavga başlar', b.savas?.id === id && b.savas.kind === 'koru'); s = 0; while (b.savas && s++ < 60 * 200) { b.life = 100; if (b.f) b.f.hit = 0; s % 20 === 0 && act(b, 'vur'); tick(b); } T('geri alınır', B.holder(b, id) === 2 && !b.hedef && b.baskin > 0);
  const g = fresh({ taraf: 2, hedef: { id: 3, t: 20 } }); at(g, 2, 6); wait(g, 0.6); T('yetişilmezse köşe gider', B.holder(g, 3) === 1 && !g.hedef && log.some((e) => e.late));
  // pay ve hepsi
  const p = fresh({ taraf: 1, pay25: 86398, cash: 0 }); at(p, 2, 6); wait(p, 0.1); T('günlük bölge payı', p.cash === 4 * B.DUES, p.cash);
  const a = fresh({ taraf: 1, bolge: [1, 1, 1, 1, 1, 1, 2] }); at(a, CREWS[6].x + 3, CREWS[6].z); t = B.crewTalk(a, 6, () => {}); t.open(); t.pick(0); s = 0; while (a.savas && s++ < 60 * 200) { a.life = 100; if (a.f) a.f.hit = 0; s % 20 === 0 && act(a, 'vur'); tick(a); } T('bütün mahalle senin olunca ödül', a.reis === 1 && a.cash === 2000 + 1150, a.cash);
  // ayrılma
  t = B.crewTalk(n, 0, () => {}); n.taraf = 1; o = say(t, t.open(), /Ayrıl/); o = say(t, o, /kesin/); T('ayrılır', !n.taraf, words(o));
});

/** Yolu izleyen basit sürücü: şeridin sağında gider, dönüşte yavaşlar, yayaya yol verir; sıkışınca geri çekilir, yine olmazsa şeridine konur. */
function drive(n, to, { max = 200, top = 15, near = 7, each } = {}) {
  let path = null, s = 0, back = 0, stuck = 0, tries = 0;
  const w = world(), folk = () => { const c = Math.cos(n.a), q = Math.sin(n.a), hit = (x, z) => { const f = (x - n.x) * q - (z - n.z) * c, l = Math.abs((x - n.x) * c + (z - n.z) * q); return f > 1 && f < 5 + n.v * 0.8 && l < 1.5; }; for (let i = 0; i < w.walkers; i++) if (hit(...w.walkerAt(i, clock))) return true; return n.mob.some((a) => !a.down && a.i !== n.taksi?.who && hit(a.x, a.z)); };
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  /** Yolda l metre ilerideki nokta, sağ şeritte */
  const ahead = (l) => { let k = 0; for (; k < path.length - 1; k++) { const [x0, z0] = path[k], [x1, z1] = path[k + 1], d = Math.hypot(x1 - x0, z1 - z0) || 1e-6; if (l <= d || k === path.length - 2) { const e = Math.min(1, l / d), side = path.length > 2 ? 2.1 : 0; return [x0 + (x1 - x0) * e - ((z1 - z0) / d) * side, z0 + (z1 - z0) * e + ((x1 - x0) / d) * side]; } l -= d; } return path.at(-1); };
  while (s++ < max * 60) {
    const far = Math.hypot(n.x - to.x, n.z - to.z);
    if (far < near) { if (Math.abs(n.v) < 0.5) return s / 60; tick(n, [0, n.v > 0 ? -1 : 0, 0], []); each?.(); continue; }
    if (s % 12 === 1) path = findRoute(n.x, n.z, to.x, to.z, n.a);
    const p = ahead(5.5 + Math.abs(n.v) * 0.45), d = wrap(Math.atan2(p[0] - n.x, n.z - p[1]) - n.a), q = ahead(16 + Math.abs(n.v)), turn = Math.abs(wrap(Math.atan2(q[0] - n.x, n.z - q[1]) - n.a)), want = Math.min(turn > 0.3 || Math.abs(d) > 0.35 ? 5 : top, 2.5 + far * 0.4);
    if (Math.abs(n.v) < 0.3) stuck++; else stuck = 0;
    if (stuck > 50 && !back) { back = 90; stuck = 0; if (++tries > 1) { tries = 0; const [x, z] = ahead(4), [u, v] = ahead(9); Object.assign(n, { x, z, a: Math.atan2(u - x, z - v), v: 0 }); back = 0; } }
    if (back) { back--; tick(n, [-Math.sign(d), -1, 0], []); }
    else tick(n, [Math.max(-1, Math.min(1, d * 2.2)), n.v > 1 && s % 3 === 0 && folk() ? -1 : n.v < want ? 0.8 : n.v > want + 1.5 ? -0.7 : 0, 0], []);
    each?.();
  }
  return -1;
}
/** Adresin önündeki yolun ortasına yakın nokta */
const lane = (q) => { const r = findRoute(q.x > 0 ? 0 : 54, q.z > 378 ? 700 : 100, q.x, q.z), s = [[q.x, q.z], [54 * Math.round(q.x / 54), q.z], [q.x, 54 * Math.round(q.z / 54)]].slice(1).sort((a, b) => Math.hypot(a[0] - q.x, a[1] - q.z) - Math.hypot(b[0] - q.x, b[1] - q.z))[0], d = Math.hypot(s[0] - q.x, s[1] - q.z) || 1; return { x: s[0] + ((q.x - s[0]) / d) * 2, z: s[1] + ((q.z - s[1]) / d) * 2 }; };
// Uzun deneme: node test/hayat.test.mjs taksicok <saniye>. Arka arkaya müşteri taşır, yarım kalan her yolculuğun sebebini yazar.
if (ONLY === 'taksicok') noTraffic(() => {
  const end = Date.now() + 1000 * (process.argv[3] || 60);
  let trips = 0, done = 0, why = {}, no = (k, x) => { (why[k] ??= []).push(x); };
  let n = null;
  // polisin aranmaya başladığı an: son olaylar ve çevredeki yerde yatanlar
  const son = []; let h = 0, polis = [];
  izle = (n) => { for (const e of events) (son.push(e.k + (e.dead ? ':ölü' : '') + (e.who ?? '') + (e.why || '')), son.length > 8 && son.shift()); const H = n.law?.h || 0; if (H && !h) polis.push('hız ' + (n.v * 3.6).toFixed(0) + ' olay ' + son.join('>') + ' yerde ' + (n.mob || []).filter((q) => q.down || q.dead).map((q) => q.k + q.i + (q.dead ? '†' : '') + ' ' + Math.hypot(q.x - n.x, q.z - n.z).toFixed(1)).join(',')); h = H; };
  const start = () => { n = fresh({ b: 1, xp: 3, hp: 80, park: { x: 2, z: 20, a: 0 } }); at(n, -6.9, 40.6); act(n, 'taksiBasla'); };
  start();
  while (Date.now() < end) {
    log.length = 0; let s = 0; while (n.taksi && n.taksi.st !== 1 && s++ < 60 * 40) tick(n);
    if (!n.taksi || n.taksi.st !== 1) { no('müşteri çıkmadı', [n.x, n.z].map(Math.round).join() + ' ' + JSON.stringify(log.filter((e) => e.k === 'taksi').at(-1) || '')); start(); continue; }
    const [cx, cz, ca] = n.taksi.at, t1 = drive(n, { x: cx + 3.6 * Math.sin(ca), z: cz - 3.6 * Math.cos(ca) }, { near: 3 });
    const last = () => JSON.stringify(log.filter((e) => e.k === 'taksi' || e.k === 'fall' || e.k === 'busted').at(-1) || '');
    if (t1 < 0) { no('müşteriye varılamadı', [n.x, n.z, cx, cz].map(Math.round).join() + ' ' + last()); start(); continue; }
    s = 0; while (n.taksi && n.taksi.st < 3 && s++ < 600) tick(n, idle, []);
    if (n.taksi?.st !== 3) { no('müşteri binmedi', [n.x, n.z, cx, cz].map(Math.round).join() + ' st ' + n.taksi?.st + ' v ' + n.v.toFixed(2) + ' t ' + n.taksi?.t + ' adam ' + JSON.stringify((({ x, z, st, down, pose }) => ({ x, z, st, down, pose }))(n.mob.find((q) => q.k === 'w' && q.i === n.taksi?.who) || {})) + ' ' + last()); start(); continue; }
    trips++; const q = PLACES[n.taksi.to], aim = K.cabAim(n), len = n.taksi.len, hp0 = n.hp, t2 = drive(n, lane(aim), { near: 3, max: 400 }); s = 0; while (n.taksi?.st === 3 && s++ < 60) tick(n, idle, []);
    if (log.some((e) => e.done)) { done++; continue; }
    no('yolculuk bitmedi', q[0] + ' yer ' + [n.x, n.z].map(Math.round) + ' hedef ' + [aim.x, aim.z].map(Math.round) + ' şerit ' + [lane(aim).x, lane(aim).z].map(Math.round) + ' yol ' + Math.round(len) + ' süre ' + Math.round(t2) + ' st ' + n.taksi?.st + ' ride ' + n.ride + ' hp ' + Math.round(n.hp) + ' law ' + JSON.stringify(n.law || '').slice(0, 90) + ' ' + last()); start();
  }
  console.log(trips + ' yolculuk, ' + done + ' tamam'); console.log('polis: ' + polis.length + '\n  ' + polis.slice(0, 14).join('\n  ')); for (const [k, v] of Object.entries(why)) console.log(k + ': ' + v.length + '\n  ' + v.slice(0, 12).join('\n  '));
  process.exit(0);
});
part('taksi', () => noTraffic(() => {
  const n = fresh({ b: 1, xp: 3, hp: 80, park: { x: 2, z: 20, a: 0 } }); at(n, -6.9, 40.6);
  const no = fresh({ job: 3 }); at(no, -6.9, 40.6); T('paketle vardiya başlamaz', /paketi/.test(act(no, 'taksiBasla')) && !no.taksi);
  const m = act(n, 'taksiBasla'); T('vardiya başlar', n.taksi && n.ride && n.b === K.CAB && n.hp === 100, m); T('araba boş yerde', squeezed(n.x, n.z, n.a, n.b, n, []) < 0.02, n.x + ' ' + n.z); T('vardiyada araç değişmez', /vardiyayı/.test(act(n, 'spawn1')) && /vardiyayı/.test(act(n, 'home')));
  const say2 = () => log.filter((e) => e.k === 'talk').map((e) => e.who + ': ' + lineText(e.line));
  let rides = 0, over = 0, sec = [], pays = [], hidden = 0, lines = new Set();
  for (let r = 0; r < 6; r++) {
    log.length = 0; let s = 0; while (n.taksi.st !== 1 && s++ < 60 * 40) tick(n); if (n.taksi.st !== 1) { T('müşteri çıkar ' + r, false, JSON.stringify(n.taksi)); break; }
    const [cx, cz] = n.taksi.at, a = n.mob.find((q) => q.k === 'w' && q.i === n.taksi.who); if (a.pose === 'hail') hidden++;
    const [, , ca] = n.taksi.at, t1 = drive(n, { x: cx + 3.6 * Math.sin(ca), z: cz - 3.6 * Math.cos(ca) }, { near: 3 }); if (t1 < 0) { T('müşteriye varılır ' + r, false, [n.x, n.z, cx, cz].map((v) => v.toFixed(0)).join()); break; }
    s = 0; while (n.taksi.st < 3 && s++ < 600) tick(n, idle, []); if (n.taksi.st !== 3) { T('müşteri biner ' + r, false, JSON.stringify([n.taksi.st, a.x, a.z, n.x, n.z])); break; }
    if (n.mob.some((q) => q.k === 'w' && q.i === n.taksi.who)) T('binince sokaktan çekilir', false); const q = PLACES[n.taksi.to], far = (q[2] > 378) !== (n.z > 378); if (far) over++;
    const cash = n.cash, len = n.taksi.len, aim = K.cabAim(n), t2 = drive(n, lane(aim), { near: 3, max: 400 }); s = 0; while (n.taksi.st === 3 && s++ < 60) tick(n, idle, []);
    if (!log.some((e) => e.done)) { T('adrese varılır ' + r, false, q[0] + ' ' + [n.x, n.z, aim.x, aim.z].map((v) => v.toFixed(0)) + ' ' + t2.toFixed(0) + ' ' + JSON.stringify(n.taksi).slice(0, 200)); break; }
    rides++; const e = log.find((e) => e.done); pays.push(e.fare + '+' + e.tip + (e.bonus ? '+' + e.bonus : '') + ' ' + e.stars + '★'); sec.push(Math.round(t2) + ' sn/' + Math.round(len) + ' m'); say2().forEach((q) => lines.add(q)); if (n.cash - cash !== e.fare + e.tip + e.bonus) T('para doğru', false); if (!n.mob.some((q) => q.k === 'w' && q.st === 'back')) T('inen yürür', false);
  }
  T('altı müşteri taşınır', rides === 6 && n.yolcu === 6, pays.join(' · ')); T('biri köprüden geçer', over >= 1, sec.join(' · ')); T('müşteri el kaldırır', hidden === rides); T('müşteriler konuşur', lines.size > 5, [...lines].join(' | ')); T('beşincide prim', pays[4]?.includes('+100'));
  // müşteri arabadayken inmek
  const g = fresh({ b: 2, fleet: { 2: { color: '#fff' } }, hp: 64, park: { x: 4.36, z: 80, a: 0, car: true } }); at(g, -6.9, 40.6); act(g, 'taksiBasla'); let s = 0; while (g.taksi.st !== 1 && s++ < 2400) tick(g); const [x, z, a] = g.taksi.at; at(g, x - 3.5 * Math.sin(a) * -1, z + 3.5 * Math.cos(a) * -1, a + Math.PI / 2); s = 0; while (g.taksi.st < 3 && s++ < 900) tick(g, idle, []); T('yanında duran müşteriyi alır', g.taksi.st === 3 && g.fare > 0);
  T('müşteri varken vardiya bitmez', /müşteriyi/.test(act(g, 'taksiBitir'))); g.hp = 60; tick(g, idle, []); const ease = g.taksi.ease; T('çarpınca keyfi kaçar', ease < 70, ease.toFixed(0) + ' ' + say2().at(-1)); act(g, 'ride'); T('inilir', !g.ride && g.park?.car); s = 0; while (g.taksi.st === 3 && s++ < 60 * 40) tick(g, idle, []); T('uzun bekleyen müşteri iner', g.taksi.st === 0 && !g.fare && !g.taksi.sum, (s / 60).toFixed(0) + ' sn');
  g.hp = 40; const cash = g.cash, e = act(g, 'taksiBitir'); T('vardiya biter, kendi aracı yerinde', !g.taksi && g.b === 2 && g.park?.z === 80 && g.hp === 64 && !g.ride && g.cash === cash - 30, e + ' ' + JSON.stringify(g.park) + ' hp ' + g.hp + ' ' + (cash - g.cash));
  // gözaltı
  const j = fresh(); at(j, -6.9, 40.6); act(j, 'taksiBasla'); tick(j); j.law ??= {}; j.law.jail = { t: 0, fine: 75 }; s = 0; while (j.taksi && s++ < 400) tick(j); T('gözaltında vardiya biter', !j.taksi && !j.ride && j.b === 1, (s / 60).toFixed(1) + ' sn');
  // yarım kalan kayıt
  const k = fresh({ b: 5, fleet: { 5: { color: '#fff' } }, park: { x: 2, z: 20, a: 0 } }); at(k, -6.9, 40.6); act(k, 'taksiBasla'); for (let i = 0; i < 30; i++) tick(k); const c = rescue(JSON.parse(JSON.stringify(k))); T('yarım kalan vardiya kayıtta geri alınır', validSave(c) && c.b === 5 && !c.taksi && !c.ride && c.park?.z === 20, JSON.stringify([c.b, c.park, c.ride])); forget(c);
  const l = rescue(JSON.parse(JSON.stringify({ ...k, taksi: undefined, b: 12 }))); T('taksi tek başına kayıtta kalmaz', l.b === 1 && !l.ride);
}));

part('kayit', () => {
  const n = fresh({ dost: { 1: 4, 7: 9 }, borc: { 1: [50, 1000], 2: [5, 5] }, soru: { 1: [3, 1] }, defter: 2, dolap: 5, wear: [1, 0, 0, 0], ev: 7, taraf: 2, bolge: [1, 1, 9, 2, 2, 2, 2], baskin: 500, savas: { id: 3 }, brawl: true, fare: 4, yolcu: 3, bes: -1 });
  const c = rescue(JSON.parse(JSON.stringify(n))); forget(c);
  T('kayıt onarılır', validSave(c) && !c.savas && !c.brawl && !c.fare && c.ev === 3 && !c.dost[7] && c.dost[1] === 4 && !c.borc[2] && c.bolge[2] === 1 && c.yolcu === 3 && !('bes' in c), JSON.stringify(c).slice(0, 400));
  const o = rescue({ version: 1, x: 2, z: 6, a: 0, v: 0, ride: false, b: 1, cash: 300, xp: 5, fleet: {}, job: 0, hp: 100, food: 100, od: 0, bank: 0 }); T('eski kayıt açılır', validSave(o)); tick(o);
  for (const v of [null, 5, 'x', [], {}]) { const q = rescue({ ...newPlayer(), dost: v, borc: v, soru: v, defter: v, dolap: v, wear: v, ev: v, taraf: v, bolge: v, hedef: v, baskin: v, taksi: v }); tick(q); if (!validSave(q)) T('bozuk alan', false, JSON.stringify(v)); }
  T('bozuk alanlar oyunu durdurmaz', true);
});
console.log(ok + ' geçti, ' + bad + ' kaldı');
