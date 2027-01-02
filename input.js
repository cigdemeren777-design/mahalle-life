// Oyuncunun bütün girdisi: dokunma, fare, klavye ve oyun kolu.
//
// Kurallar
//  1. Her parmak tek bir parçayı tutar. Yeni parmak, aynı parçadaki eskisini devralır.
//  2. Ekranda parmak kalmadıysa hiçbir şey basılı kalamaz (kaçan "parmak kalktı" olayına karşı).
//  3. Sol/sağ ve gaz/fren arasında parmak kaldırmadan geçilebilir.
//  4. Çubuk yerinde durur; ayardan "Oynak" seçilirse parmağın altına gelir ve kayan parmağı takip eder.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const byId = (id) => document.getElementById(id);

// Basılı tutulan parçalar. Bunların dışındaki düğmeler "dokun" düğmesidir.
const HOLD = "#pad,#left,#right,#gas,#brake,#run,#lift,#horn,#moves button,#smaller,#larger";
// parmak kalkmadan kayabilen düğmeler: gazdan el frenine ve geri, tek başparmakla
const SLIDE = { left: ["right"], right: ["left"], gas: ["brake", "lift"], brake: ["gas", "lift"], lift: ["gas", "brake"] };

/**
 * Tarayıcının kendi yakınlaştırmasını kapatır: çift dokunma, iki parmak, Ctrl + tekerlek.
 * iPhone "user-scalable=no" ayarını dinlemediği için dokunma olayları burada durdurulur;
 * düğmelere dokunmayı da biz iletiriz, böylece çubuk basılıyken ikinci parmak da düğme kullanabilir.
 */
export function guardZoom() {
  const cap = { passive: false, capture: true };
  const stop = (e) => {
    if (e.cancelable) e.preventDefault();
  };
  for (const n of ["gesturestart", "gesturechange", "gestureend", "dblclick", "contextmenu"])
    document.addEventListener(n, (e) => e.target.closest?.("input") || stop(e), cap);
  addEventListener("wheel", (e) => e.ctrlKey && stop(e), cap);

  const taps = new Map();
  // Harita penceresi kaymaz: parmak ne yaparsa haritanın içinde yapar (atlas.js).
  const scrolls = (t) => {
    const box = t.closest?.("#sheet,dialog");
    return box && !box.querySelector(".bigmap");
  };
  document.addEventListener(
    "touchstart",
    (e) => {
      if (e.target.closest?.("input")) return;
      for (const t of e.changedTouches) {
        const b = t.target.closest?.("button,#character,dialog");
        if (b && !b.matches(HOLD)) taps.set(t.identifier, { b, x: t.clientX, y: t.clientY });
      }
      // Kaydırılabilir pencereler dışında tarayıcı hiçbir hareketi başlatmasın.
      if (!scrolls(e.target) || e.touches.length > 1) stop(e);
    },
    cap,
  );
  document.addEventListener(
    "touchmove",
    (e) => {
      for (const t of e.changedTouches) {
        const p = taps.get(t.identifier);
        if (p && Math.hypot(t.clientX - p.x, t.clientY - p.y) > 14) taps.delete(t.identifier);
      }
      if (e.touches.length > 1 || !scrolls(e.target)) stop(e);
    },
    cap,
  );
  document.addEventListener(
    "touchend",
    (e) => {
      // Yazı alanı ve bağlantı (<a>) dokunuşu tarayıcınındır: durdurulursa bağlantı hiç açılmaz.
      if (e.target.closest?.("input,a")) return;
      stop(e); // çift dokunma yakınlaştırması burada biter
      for (const t of e.changedTouches) {
        const p = taps.get(t.identifier);
        taps.delete(t.identifier);
        if (!p || !p.b.isConnected || p.b.disabled) continue;
        if (document.body.classList.contains("arranging") && p.b.closest("#hud")) continue;
        document.activeElement?.tagName === "INPUT" && document.activeElement.blur();
        p.b.click();
      }
    },
    cap,
  );
  document.addEventListener("touchcancel", (e) => {
    for (const t of e.changedTouches) taps.delete(t.identifier);
  });
}

/**
 * Oyun kontrolleri.
 * @param o.playing  dünyada mı (menü/pencere kapalı mı)
 * @param o.driving  araç kullanıyor mu
 * @param o.floating çubuk parmağın altına gelsin mi (yoksa yerinde durur)
 * @param o.look     (dx, dy) kamera sürükleme
 * @param o.aiming  silah elde mi; o.tap: fareyle kısa tık
 * @param o.move     (ad, basıldı) kavga düğmeleri
 */
export function makeControls(o) {
  const pad = byId("pad"),
    knob = pad.firstElementChild,
    scene = byId("scene");
  const held = new Map(); // pointerId -> { part, type, x, y, x0, y0, n, t, ... }
  let order = 0,
    lock = false, // koş düğmesine kısa dokunma: koşu açık kalır
    idle = 0,
    lookAt = -1e9;
  const key = { x: 0, y: 0, run: 0, gas: 0, brake: 0, lift: 0 };
  const stick = { x: 0, y: 0, run: 0, gas: 0, brake: 0, lookX: 0, lookY: 0 };
  const c = { x: 0, y: 0, run: 0, gas: 0, brake: 0, lift: 0 };

  const newest = (...parts) => {
    let best = null;
    for (const h of held.values()) if (parts.includes(h.part) && (!best || h.n > best.n)) best = h;
    return best;
  };

  function refresh() {
    const p = newest("pad"),
      s = newest("left", "right"),
      f = newest("gas", "brake"),
      l = newest("lift");
    const tx = p ? p.vx : s ? (s.part === "left" ? -1 : 1) : 0;
    c.x = clamp(tx + key.x + stick.x, -1, 1);
    c.y = clamp((p ? p.vy : 0) + key.y + stick.y, -1, 1);
    c.lift = l || key.lift ? 1 : 0;
    c.run = newest("run") || lock || key.run || stick.run ? 1 : 0;
    // fren her zaman önceliklidir
    const brake = newest("brake");
    c.brake = Math.max(brake ? brake.press : 0, key.brake, stick.brake);
    c.gas = c.brake ? 0 : Math.max(f && f.part === "gas" ? f.press : 0, key.gas, stick.gas);
    for (const id of ["left", "right", "gas", "brake", "run", "lift"]) {
      const on = id === "run" ? !!c.run : [...held.values()].some((h) => h.part === id);
      byId(id).classList.toggle("active", on);
    }
    if (!p) {
      knob.style.transform = "";
      pad.style.translate = "";
    }
    pad.classList.toggle("on", !!p);
  }

  function drop(id) {
    const h = held.get(id);
    if (!h) return;
    held.delete(id);
    if (h.part === "run") lock = !h.wasLocked && performance.now() - h.t < 230;
    if (h.part === "look") {
      lookAt = performance.now();
      if (h.type === "mouse" && lookAt - h.t < 260 && Math.hypot(h.x - h.x0, h.y - h.y0) < 6 && o.aiming?.()) o.tap();
    }
    if (h.el) {
      h.el.classList.remove("down");
      o.move(h.move, false);
    }
    refresh();
  }

  function take(part, e, extra = {}) {
    for (const [id, h] of [...held])
      if (h.part === part || (e.pointerType === "touch" && e.isPrimary && h.type === "touch")) drop(id);
    const h = {
      part,
      type: e.pointerType,
      x: e.clientX,
      y: e.clientY,
      x0: e.clientX,
      y0: e.clientY,
      n: ++order,
      t: performance.now(),
      ...extra,
    };
    held.set(e.pointerId, h);
    try {
      e.target.setPointerCapture(e.pointerId);
    } catch {}
    return h;
  }

  // --- çubuk ---
  function padDown(e) {
    pad.style.translate = "";
    const r = pad.getBoundingClientRect(),
      R = r.width * 0.36,
      cx = r.left + r.width / 2,
      cy = r.top + r.height / 2;
    // Çubuğun üstüne basıldıysa merkez yerinde kalır; boş yere basıldıysa çubuk parmağın altına gelir.
    const on = !o.floating() || Math.hypot(e.clientX - cx, e.clientY - cy) < r.width * 0.56;
    const h = take("pad", e, {
      R,
      k: r.width / pad.offsetWidth,
      hx: cx,
      hy: cy,
      bx: on ? cx : clamp(e.clientX, r.width / 2, innerWidth - r.width / 2),
      by: on ? cy : clamp(e.clientY, r.height / 2, innerHeight - r.height / 2),
      vx: 0,
      vy: 0,
    });
    padMove(h);
  }
  function padMove(h) {
    let dx = h.x - h.bx,
      dy = h.y - h.by,
      d = Math.hypot(dx, dy);
    const far = h.R * 1.1;
    if (d > far && o.floating()) {
      h.bx += dx * (1 - far / d);
      h.by += dy * (1 - far / d);
      dx = h.x - h.bx;
      dy = h.y - h.by;
      d = far;
    }
    const dead = Math.max(5, h.R * 0.15),
      m = d <= dead ? 0 : Math.min(1, (d - dead) / (h.R * 0.92 - dead));
    if (Math.abs(dx) < Math.abs(dy) * 0.08) dx = 0;
    if (Math.abs(dy) < Math.abs(dx) * 0.08) dy = 0;
    const l = Math.hypot(dx, dy) || 1;
    h.vx = (dx / l) * m;
    h.vy = (-dy / l) * m;
    const s = Math.min(1, (38 * h.k) / (d || 1)) / h.k;
    knob.style.transform = `translate(${dx * s}px,${dy * s}px)`;
    pad.style.translate = o.floating() ? `${h.bx - h.hx}px ${h.by - h.hy}px` : "";
    refresh();
  }

  // --- pedallar ---
  function press(h) {
    h.press = clamp(1 - (h.y - h.y0) / 62, 0.12, 1);
    byId(h.part).style.setProperty("--press", Math.round(h.press * 100) + "%");
  }
  const over = (id, h, m) => {
    const el = byId(id);
    if (el.hidden) return false;
    const r = el.getBoundingClientRect();
    return h.x > r.left - m && h.x < r.right + m && h.y > r.top - m && h.y < r.bottom + m;
  };

  pad.addEventListener("pointerdown", (e) => o.playing() && padDown(e));
  for (const id of ["left", "right", "gas", "brake", "run", "lift"])
    byId(id).addEventListener("pointerdown", (e) => {
      if (!o.playing()) return;
      const h = take(id, e, { press: 1, wasLocked: lock });
      if (id === "gas" || id === "brake") press(h);
      if (id === "run") lock = false;
      refresh();
    });
  for (const el of document.querySelectorAll("#moves button,#horn"))
    el.addEventListener("pointerdown", (e) => {
      if (!o.playing()) return;
      e.stopPropagation();
      const move = el.dataset.m || el.id;
      take("m:" + move, e, { el, move });
      el.classList.add("down");
      o.move(move, true);
    });
  scene.addEventListener("pointerdown", (e) => {
    if (!o.playing() || (e.pointerType === "mouse" && e.button)) return;
    const tall = innerHeight > innerWidth,
      zone =
        e.pointerType !== "mouse" &&
        !pad.hidden &&
        e.clientX < innerWidth * (tall ? 0.5 : 0.4) &&
        e.clientY > innerHeight * (tall ? 0.55 : 0.32),
      p = newest("pad"),
      r = pad.getBoundingClientRect(),
      close = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) < r.width * 0.85;
    if (zone && (o.floating() || close) && (!p || (e.isPrimary && p.type === "touch"))) padDown(e);
    else take("look", e);
  });

  addEventListener("pointermove", (e) => {
    const h = held.get(e.pointerId);
    if (!h) return;
    if (h.type === "mouse" && !e.buttons) return drop(e.pointerId);
    const dx = e.clientX - h.x,
      dy = e.clientY - h.y;
    h.x = e.clientX;
    h.y = e.clientY;
    if (h.part === "pad") padMove(h);
    else if (h.part === "look") {
      lookAt = performance.now();
      o.look(dx, dy);
    } else if (h.move === "vur" && o.aiming?.()) {
      if (Math.hypot(h.x - h.x0, h.y - h.y0) > 7) ((lookAt = performance.now()), o.look(dx, dy));
    } else if (SLIDE[h.part]) {
      const other = !over(h.part, h, 0) && SLIDE[h.part].find((q) => over(q, h, q === "lift" ? 0 : 10));
      if (other) {
        // el freninden gaza inen parmak tam gaz verir
        h.y0 = h.part === "lift" ? Math.max(h.y, byId(other).getBoundingClientRect().bottom - 8) : h.y;
        h.part = other;
        h.n = ++order;
      }
      if (h.part === "gas" || h.part === "brake") press(h);
      refresh();
    }
  });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, (e) => drop(e.pointerId));

  // Kaçan olaylara karşı: tarayıcının parmak listesiyle karşılaştır.
  const reconcile = (e) => {
    const touch = [...held].filter(([, h]) => h.type === "touch");
    if (touch.length <= e.touches.length) return;
    const left = [...e.touches];
    for (const [id, h] of touch) {
      let k = -1,
        best = e.touches.length ? 90 : -1;
      left.forEach((t, i) => {
        const d = Math.hypot(t.clientX - h.x, t.clientY - h.y);
        if (d < best) ((best = d), (k = i));
      });
      if (k < 0) drop(id);
      else left.splice(k, 1);
    }
  };
  for (const n of ["touchstart", "touchend", "touchcancel"])
    addEventListener(n, reconcile, { passive: true, capture: true });

  function reset() {
    for (const id of [...held.keys()]) drop(id);
    lock = false;
    for (const k in key) key[k] = 0;
    for (const k in stick) stick[k] = 0;
    refresh();
  }

  /** Oyun kolu (varsa). Tuş olaylarını o.pad(ad) ile bildirir. */
  let was = [];
  function gamepad(dt) {
    let g = null;
    try {
      g = [...(navigator.getGamepads?.() || [])].find((v) => v && v.connected && v.mapping === "standard");
    } catch {
      return;
    }
    if (!g) {
      if (was.length) ((was = []), Object.keys(stick).forEach((k) => (stick[k] = 0)), refresh());
      return;
    }
    const ax = (i) => (Math.abs(g.axes[i] || 0) < 0.16 ? 0 : g.axes[i]),
      b = (i) => g.buttons[i]?.value || 0;
    stick.x = ax(0);
    stick.y = -ax(1);
    stick.gas = b(7);
    stick.brake = b(6);
    stick.run = b(10) || b(5) ? 1 : 0;
    if (ax(2) || ax(3)) {
      lookAt = performance.now();
      o.look(-ax(2) * dt * 620, -ax(3) * dt * 330);
    }
    g.buttons.forEach((v, i) => {
      if (v.pressed !== !!was[i]) o.pad(i, v.pressed);
      was[i] = v.pressed;
    });
    refresh();
  }

  return {
    c,
    key,
    refresh,
    reset,
    gamepad,
    looking: () => !!newest("look"),
    sinceLook: () => (newest("look") ? 0 : performance.now() - lookAt),
    /** Koşu kilidi: oyuncu bir süre durunca kapanır. */
    tick(dt) {
      idle = c.x || c.y ? 0 : idle + dt;
      if (lock && idle > 0.6) ((lock = false), refresh());
    },
    held,
  };
}
