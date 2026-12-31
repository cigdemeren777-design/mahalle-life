// Tuvale çizilen dokular. iPhone, bellek sıkışınca bekleyen tuvalleri boşaltır; ekran kartına sonradan giden doku
// simsiyah çıkardı. Bu yüzden çizilen doku hemen yollanır, görüntü yeniden kurulursa da baştan çizilir.
const drawn = new Map(); // doku → yeniden çizen işlev
let waiting = [];

/** Dokuyu kaydeder. redraw: dokunun tuvalini baştan çizer (ya da yenisini takar). */
export function keepDrawn(t, redraw) {
  drawn.set(t, redraw);
  waiting.push(t);
  t.addEventListener("dispose", () => drawn.delete(t));
  return t;
}
/** Kendi tuvaline draw(ctx) ile çizilen doku */
export function drawOn(t, draw) {
  const paint = () => {
    const c = t.image.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, t.image.width, t.image.height);
    c.save();
    draw(c);
    c.restore();
  };
  paint();
  return keepDrawn(t, paint);
}
/** Sırada bekleyen en çok n dokuyu ekran kartına yollar */
export function sendDrawn(renderer, n) {
  for (const t of waiting.splice(0, n)) if (drawn.has(t)) renderer.initTexture(t);
}
export function redrawAll() {
  for (const [t, redraw] of drawn) (redraw(), (t.needsUpdate = true));
}
