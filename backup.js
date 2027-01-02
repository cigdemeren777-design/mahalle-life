// Kaydın yedeği: tek bir yazıya (koda) ya da dosyaya dönüşür, başka telefonda geri yüklenir.
// Kod: "ML1." + sıkıştırılmış kayıt; sıkıştırma yoksa "ML0." + düz kayıt. Hiçbir yere gönderilmez.
const LONGEST = 4e5, // kodun harf sınırı
  BIGGEST = 4e6; // açılmış kaydın bayt sınırı
const toText = (bytes) => {
    let s = "";
    for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },
  toBytes = (text) => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
/** Akışı sonuna kadar okur; sınırı aşarsa hata verir. */
async function drain(stream) {
  const parts = [],
    reader = stream.getReader();
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if ((size += value.length) > BIGGEST) throw (reader.cancel().catch(() => {}), new Error("büyük"));
    parts.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const p of parts) (all.set(p, at), (at += p.length));
  return all;
}
const through = (bytes, step) => drain(new Blob([bytes]).stream().pipeThrough(step));

export async function packBackup(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  return globalThis.CompressionStream ? "ML1." + toText(await through(bytes, new CompressionStream("gzip"))) : "ML0." + toText(bytes);
}
/** Yazının içindeki yedeği açar; yedek değilse ya da bozuksa null */
export async function openBackup(text) {
  try {
    const m = /ML([01])\.([\w-]+)/.exec(String(text).slice(0, LONGEST).replace(/\s+/g, ""));
    if (!m) return null;
    const raw = toBytes(m[2]),
      bytes = m[1] === "1" ? await through(raw, new DecompressionStream("gzip")) : raw,
      data = JSON.parse(new TextDecoder().decode(bytes));
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  }
}
