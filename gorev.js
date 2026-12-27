// Görev defteri: başı ve sonu belli görevler. Bitince biter; isteyen yeniden yapar, süresini geçmeye çalışır.
// Burada yalnızca kurallar vardır, her adım 1/60 saniyedir. Kayıtta n.gv sürmekte olan görev, n.gb biten görevlerdir.
import { emit, wanted } from "./street.js";
import { kerbOf } from "./route.js";
import { wayX } from "./map.js";

const { abs, hypot, min, max, floor, round } = Math;
/**
 * steps: to: gidilecek yer (stop: orada durulur), stat + add: sayılan iş (at: nerede yapılır), kmh + hold: o hızda kaç saniye
 * limit: saniye; calm: bu hızı geçince görev yanar. Sıra kayıtta tutulur: yenileri sona eklenir.
 */
export const MISSIONS = [
  { name: "Mahalleyi tanı", note: "Beş yeri dolaş, esnafın yerini öğren", pay: 60, steps: [{ to: "Çınar Market" }, { to: "Lale Çay Ocağı" }, { to: "Merkez Camii" }, { to: "Pazar Yeri" }, { to: "Sahil" }] },
  { name: "Sıcak simit", note: "Pazardan al, soğumadan üç yere dağıt · 3:30", pay: 80, limit: 210, steps: [{ to: "Pazar Yeri", stop: 1 }, { to: "Okul Bahçesi", stop: 1 }, { to: "Devlet Hastanesi", stop: 1 }, { to: "Polis Merkezi", stop: 1 }] },
  { name: "Karşıya geç", note: "Köprüyü geç, karşı yakanın üç köşesini gör", pay: 80, steps: [{ to: "Boğaz Köprüsü" }, { to: "Balıkçı Barınağı" }, { to: "Villalar" }, { to: "Tepe Mahallesi" }] },
  { name: "Usta kuryenin günü", note: "Arka arkaya üç paket teslim et", pay: 120, steps: [{ stat: "xp", add: 3, text: "paket", at: "Ege Kurye" }] },
  { name: "Gelin arabası", note: "Düğün salonundan Karşı Çarşı’ya, 60 km/sa’yi hiç geçmeden", pay: 100, calm: 60, steps: [{ to: "Düğün Salonu", stop: 1 }, { to: "Karşı Çarşı", stop: 1 }] },
  { name: "Mahalle maçı", note: "Okul bahçesinde üç gol at", pay: 60, steps: [{ stat: "golls", add: 3, text: "gol", at: "Okul Bahçesi" }] },
  { name: "Köye ilaç", note: "Hastaneden ilacı al, Pınarköy’e yetiştir · 4:00", pay: 140, limit: 240, steps: [{ to: "Devlet Hastanesi", stop: 1, free: 1 }, { to: "Pınarköy", stop: 1 }] },
  { name: "Direksiyon sınavı", note: "Takside üç müşteriyi yerine götür", pay: 140, steps: [{ stat: "yolcu", add: 3, text: "müşteri", at: "Meydan Taksi" }] },
  { name: "Şehirler arası kargo", note: "Ege Kurye’den Yenişehir AVM’ye · 5:00", pay: 200, limit: 300, steps: [{ to: "Ege Kurye", stop: 1, free: 1 }, { to: "Yenişehir AVM", stop: 1 }] },
  { name: "Gaz sonuna kadar", note: "Otobanda 200 km/sa’yi üç saniye tut; yarış motoru ister", pay: 160, steps: [{ kmh: 200, hold: 3, text: "200 km/sa", spot: [wayX(1600) - 5, 1600] }] },
  { name: "Yol lokantası turu", note: "Seyir Tepesi, köy ve otoban tesisinde mola ver", pay: 140, steps: [{ to: "Seyir Tepesi", stop: 1 }, { to: "Pınarköy", stop: 1 }, { to: "Otoban Dinlenme", stop: 1 }] },
  { name: "Büyük tur", note: "Sahilden Yenişehir Parkı’na bütün haritayı baştan sona geç", pay: 300, steps: [{ to: "Sahil" }, { to: "Boğaz Köprüsü" }, { to: "Karşı Çarşı" }, { to: "Seyir Tepesi" }, { to: "Pınarköy" }, { to: "Otoban Dinlenme" }, { to: "Yenişehir Parkı" }] },
];
let W = { places: [], hold: () => "" };
/** places: PLACES, hold(n): o an başlamaya engel, yoksa boş yazı */
export const setMissions = (w) => void (W = w);
const at = (name) => {
  const q = W.places.find((p) => p[0] === name);
  return { name, ...kerbOf(q[1], q[2]), px: q[1], pz: q[2] };
};
const stepOf = (n) => (n?.gv ? MISSIONS[n.gv.i].steps[n.gv.s] : null);
export const doneCount = (n) => MISSIONS.filter((_, i) => n.gb?.[i]).length;
/** Tekrar yapılınca verilen para üçte birdir */
export const payOf = (n, i) => (n.gb?.[i] ? round(MISSIONS[i].pay / 15) * 5 : MISSIONS[i].pay);
export function startMission(n, i) {
  if (!MISSIONS[i]) return "";
  const no = W.hold(n);
  if (no) return no;
  n.gv = { i, s: 0, t: 0, k: 0, h: 0 };
  enter(n);
  return "Görev · " + MISSIONS[i].name;
}
function enter(n) {
  const q = stepOf(n);
  n.gv.k = q.stat ? n[q.stat] || 0 : 0;
  n.gv.h = 0;
}
export function quitMission(n) {
  delete n.gv;
  return "Görevi bıraktın, istediğin zaman yeniden başlarsın";
}
const fail = (n, why) => (emit("gorev", { fail: true, i: n.gv.i, why }), void delete n.gv);
export function stepMission(n) {
  const g = n.gv;
  if (!g) return;
  const m = MISSIONS[g.i],
    q = m.steps[g.s];
  // süre, varsa ilk durağa varınca başlar
  if (g.s || !(m.limit && q.to)) g.t++;
  if (m.limit && g.t > m.limit * 60) return fail(n, "Süre doldu");
  if (n.dead || n.law?.jail) return fail(n, "Görev yarıda kaldı");
  if (m.calm && g.s && n.ride && abs(n.v) * 3.6 > m.calm + 1.5) return fail(n, m.calm + " km/sa’yi geçtin");
  let done = false;
  if (q.to) {
    const p = at(q.to);
    done = min(hypot(n.x - p.x, n.z - p.z), hypot(n.x - p.px, n.z - p.pz)) < 10 && (!q.stop || abs(n.v) < 1);
  } else if (q.stat) done = (n[q.stat] || 0) - g.k >= q.add;
  else {
    g.h = n.ride && abs(n.v) * 3.6 >= q.kmh ? g.h + 1 : max(0, g.h - 2);
    done = g.h >= q.hold * 60;
  }
  if (!done) return;
  g.s++;
  if (g.s < m.steps.length) return enter(n), emit("gorev", { step: true, i: g.i, name: missionAim(n)?.name });
  const pay = payOf(n, g.i),
    old = n.gb?.[g.i];
  (n.gb ??= {})[g.i] = old ? min(old, g.t) : max(1, g.t);
  n.cash += pay;
  emit("gorev", { done: true, i: g.i, pay, t: g.t, best: !!old && g.t < old, first: !old, all: !old && doneCount(n) === MISSIONS.length });
  delete n.gv;
}
/** Görevin gösterdiği yer */
export function missionAim(n) {
  const q = stepOf(n);
  if (!q) return null;
  if (q.to) return at(q.to);
  if (q.spot) return { name: q.text, x: q.spot[0], z: q.spot[1] };
  if (q.stat === "xp" && n.job) return at(W.places[n.job][0]);
  return at(q.at);
}
const clock = (t) => floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
export const timeOf = (t) => clock(floor(t / 60));
/** Hedef kutusunun sonuna: kalan süre ya da sayı */
export function missionLine(n) {
  const g = n.gv,
    q = stepOf(n);
  if (!g) return "";
  const m = MISSIONS[g.i],
    left = m.limit && (g.s || !q.to) ? " · " + clock(floor(max(0, m.limit * 60 - g.t) / 60)) : "";
  if (q.stat) return " · " + max(0, (n[q.stat] || 0) - g.k) + "/" + q.add + " " + q.text + left;
  return (m.steps.length > 1 ? " · " + (g.s + 1) + "/" + m.steps.length : "") + left;
}
/** Kaydı onarır */
export function cleanMissions(n) {
  const g = n.gv,
    whole = (v, m) => Number.isInteger(v) && v >= 0 && v < m;
  if (g && !(whole(g.i, MISSIONS.length) && whole(g.s, MISSIONS[g.i].steps.length) && whole(g.t, 1e9) && Number.isFinite(g.k) && Number.isFinite(g.h))) delete n.gv;
  if (n.gb) {
    const ok = {};
    for (const [k, v] of Object.entries(Object(n.gb))) if (whole(+k, MISSIONS.length) && Number.isInteger(v) && v > 0) ok[k] = v;
    n.gb = ok;
  }
}
export const barred = (n) => (n.rob || n.join || n.savas ? "Önce elindeki işi bitir" : wanted(n) ? "Önce polisi atlat" : n.racing ? "Önce yarışı bitir" : "");
