// Kaydın yedeği: paketle, aç, bozuk ve kötü niyetli yazılar
import { openBackup, packBackup } from '../src/backup.js';
let bad = 0;
const T = (n, c, x = '') => { c || bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + ' ' + x); };
const d = { v: 1, save: { cash: 5, tale: { c: 3, ad: 'Kıvırcık ₺ “ğüşıöç” 😀' } }, uzun: Array.from({ length: 4000 }, (_, i) => i * 7919 % 1013) };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const code = await packBackup(d);
T('kod tek kelime', /^ML1\.[\w-]+$/.test(code), code.length + ' harf');
T('aynısı geri gelir', same(await openBackup(code), d));
T('boşluk ve satır araları önemsiz', same(await openBackup('  ' + code.replace(/(.{60})/g, '$1\n') + ' \n'), d));
T('mesajın içinden bulur', same(await openBackup('Yedeğim:\n' + code), d));
const C = globalThis.CompressionStream; delete globalThis.CompressionStream;
const plain = await packBackup(d); globalThis.CompressionStream = C;
T('sıkıştırma olmayan telefonda da olur', /^ML0\./.test(plain) && same(await openBackup(plain), d));
T('eksik kod yedek sayılmaz', (await openBackup(code.slice(0, -40))) === null);
for (const s of ['', 'merhaba', 'ML1.', 'ML1.@@@', 'ML1.abcd', 'ML0.' + btoa('5'), 'ML0.' + btoa('null'), null, undefined, 42]) if ((await openBackup(s)) !== null) T('bozuk yazı: ' + s, false);
const huge = await packBackup({ a: 'x'.repeat(6e6) });
T('açılınca çok büyüyen yedek reddedilir', huge.length < 4e5 && (await openBackup(huge)) === null, huge.length + ' harf');
process.exit(bad ? 1 : 0);
