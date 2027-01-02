// Sürüm numaraları: "… v0.47.0" yazısından okunur, karşılaştırılır.
export const versionIn = (text) => /(?:^|[^\w.])v(\d{1,3}(?:\.\d{1,4}){1,2})(?![\d.])/.exec(String(text))?.[1] || "";
/** a, b'den yeniyse 1, eskiyse -1, aynıysa 0 */
export function newer(a, b) {
  const p = a.split("."),
    q = b.split(".");
  for (let i = 0; i < 3; i++) {
    const d = (+p[i] || 0) - (+q[i] || 0);
    if (d) return Math.sign(d);
  }
  return 0;
}
