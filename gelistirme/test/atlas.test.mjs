// Haritanın yazı yerleşimi, ölçü çevirimi ve parmak kuralları (oyun çalışmadan)
import { placeLabels, zm, unzm } from "../src/atlas.js";
import { MAP_END } from "../src/map.js";
let ok = 0, bad = 0;
const T = (a, c, x = "") => (c ? ok++ : (bad++, console.log("FAIL", a, x)));
const over = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
// 1) ölçü: kısaltma ve tersi
for (let z = -180; z <= MAP_END; z += 7) T("zm tersi " + z, Math.abs(unzm(zm(z)) - z) < 0.01, unzm(zm(z)));
for (let z = -180; z < MAP_END; z += 7) T("güney hep aşağıda " + z, zm(z + 7) > zm(z));
// 2) rastgele kalabalıkta hiçbir yazı başka yazının, simgenin, duvarın üstüne binmez
let s = 7;
const rnd = () => ((s = (s * 16807) % 2147483647), s / 2147483647);
let shown = 0, all = 0;
for (let t = 0; t < 400; t++) {
  const items = Array.from({ length: 30 }, () => ({ x: rnd() * 390, y: rnd() * 700, r: rnd() < 0.3 ? 3.5 : 13, w: rnd() < 0.2 ? 0 : 40 + rnd() * 110, h: 16 })).map((q) => ({ ...q, dot: q.r < 5 })),
    walls = [[330, 400, 390, 560], [0, 620, 390, 700]],
    page = [4, 4, 386, 696],
    out = placeLabels(items, walls, page),
    boxes = out.map((d, i) => d && [items[i].x + d[0] - items[i].w / 2, items[i].y + d[1] - items[i].h / 2, items[i].x + d[0] + items[i].w / 2, items[i].y + d[1] + items[i].h / 2]);
  boxes.forEach((b, i) => {
    if (items[i].w) (all++, b && shown++);
    if (!b) return;
    T("yazı yazıya binmez", !boxes.some((c, k) => c && k < i && over(b, c)));
    T("yazı simgeye binmez", !items.some((q, k) => k !== i && over(b, [q.x - q.r, q.y - q.r, q.x + q.r, q.y + q.r])));
    T("yazı düğmeye binmez", !walls.some((w) => over(b, w)));
    if (items[i].x > 4 && items[i].x < 386 && items[i].y > 4 && items[i].y < 696) T("yazı ekrandan taşmaz", b[0] >= 4 && b[2] <= 386 && b[1] >= 4 && b[3] <= 696);
  });
}
T("yazıların çoğuna yer bulunur", shown / all > 0.45, shown + "/" + all);
// 3) önem sırası: ilk gelen yerini alır
const one = placeLabels([{ x: 100, y: 100, r: 10, w: 60, h: 14 }, { x: 100, y: 130, r: 10, w: 60, h: 14 }]);
T("ikisi de yazılır", one[0] && one[1]);
console.log(ok + " geçti, " + bad + " kaldı", "yer bulan " + shown + "/" + all);
process.exit(bad ? 1 : 0);
