// Hata kaydı: oyunda bir şey bozulursa telefonda saklanır; oyuncu Ayarlar → Sorun bildir'den kopyalayıp gönderir.
// Hiçbir yere kendiliğinden gönderilmez. Ad, oda kodu ve kayıt bu yazıya girmez.
const KEY = "hatalar",
  MOST = 12;
let list = read(),
  place = () => "açılış",
  told = null;
function read() {
  try {
    const q = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(q) ? q.filter((e) => e && typeof e.msg === "string").slice(-MOST) : [];
  } catch {
    return [];
  }
}
function keep() {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {} // yer yoksa yalnızca bu açılışta durur
}
/** Adreslerden yalnızca dosya adı ve satırı kalır. */
const short = (s) => String(s || "").replace(/https?:\/\/[^\s)]*\/([\w.-]+)(?:\?[^\s:)]*)?(?:#[^\s:)]*)?/g, "$1");
export function note(error, kind = "") {
  const msg = (kind + short(error?.message || error || "bilinmeyen hata")).slice(0, 300);
  if (/ResizeObserver loop|^Script error\.?$/.test(msg)) return; // oyunla ilgisi olmayan tarayıcı uyarıları
  let was = "";
  try {
    was = String(place()).slice(0, 120);
  } catch {}
  const old = list.find((e) => e.msg === msg);
  if (old) {
    old.n = (old.n || 1) + 1;
    old.t = Date.now();
    // her karede yinelenen hata telefonu yormasın: 2, 4, 8, 16… kez olunca yazılır
    if (!(old.n & (old.n - 1))) keep();
  } else {
    list.push({ t: Date.now(), msg, n: 1, was, at: short(error?.stack).split("\n").filter((l) => !l.includes(msg)).slice(0, 5).join(" < ").slice(0, 500) });
    list = list.slice(-MOST);
    keep();
  }
  told?.();
}
/** where: o an nerede, ne yapıyor (yazı); tell: hata olunca çağrılır */
export const watchErrors = (where, tell) => ((place = where), (told = tell));
export const errorCount = () => list.length;
export const clearErrors = () => ((list = []), keep());
export const errorText = () =>
  list
    .map((e) => new Date(e.t).toLocaleString("tr", { dateStyle: "short", timeStyle: "medium" }) + " · " + (e.n || 1) + " kez · " + e.was + "\n" + e.msg + (e.at ? "\n" + e.at : ""))
    .join("\n\n");

addEventListener(
  "error",
  (e) => {
    const src = e.target?.src || e.target?.href;
    if (!src || e.target === window) return note(e.error || e.message);
    note("dosya açılamadı: " + src);
    // oyunun kendisi gelmediyse "yükleniyor" yazısı sonsuza dek kalmasın
    if (/\/game\.js/.test(src)) document.getElementById("toast").textContent = "Oyun açılamadı. İnternetini kontrol edip sayfayı yenile.";
  },
  true,
);
addEventListener("unhandledrejection", (e) => note(e.reason, "söz: "));
