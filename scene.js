// Hikâyenin ekrandaki yüzü: konuşma sahnesi, seçenekler, eldeki eşya, bölüm yazısı, mesaj bildirimi ve kamera.
// Ne söyleneceği script.js'te, ne zaman söyleneceği story.js'tedir.
import { ACROSS, BEHIND, CAST, SCENES, CHAPTERS, MESSAGES, inScene, toWhom, voicesIn, wordOf } from "./script.js";
import { lineOf, lineText, lengthOf } from "./talk.js";

const make = (tag, cls, parent, text = "") => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  parent?.append(e);
  return e;
};

// Eldeki eşyaların çizimi
const ITEMS = {
  hortum: [
    "Fren hortumu",
    `<svg viewBox="0 0 260 150" role="img" aria-label="Kesik fren hortumu">
      <defs><linearGradient id="hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#59606a"/><stop offset=".45" stop-color="#23272d"/><stop offset="1" stop-color="#0c0e11"/></linearGradient>
      <linearGradient id="mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f5f7"/><stop offset=".5" stop-color="#9aa3ab"/><stop offset="1" stop-color="#535b63"/></linearGradient></defs>
      <path d="M34 98C60 40 104 34 128 70" fill="none" stroke="#0007" stroke-width="22" stroke-linecap="butt" transform="translate(3 6)"/>
      <path d="M34 98C60 40 104 34 128 70" fill="none" stroke="#1d2126" stroke-width="20"/><path d="M34 98C60 40 104 34 128 70" fill="none" stroke="#5a626c" stroke-width="5" transform="translate(-3 -4)"/>
      <path d="M150 88C170 128 206 122 226 66" fill="none" stroke="#0007" stroke-width="22" transform="translate(3 6)"/>
      <path d="M150 88C170 128 206 122 226 66" fill="none" stroke="#1d2126" stroke-width="20"/><path d="M150 88C170 128 206 122 226 66" fill="none" stroke="#5a626c" stroke-width="5" transform="translate(-4 -2)"/>
      <g transform="translate(126 68) rotate(58)"><ellipse rx="4" ry="10" fill="#3a4048"/><ellipse rx="2" ry="4.500" fill="#d8b04a"/></g>
      <g transform="translate(151 90) rotate(64)"><ellipse rx="4" ry="10" fill="#3a4048"/><ellipse rx="2" ry="4.500" fill="#d8b04a"/></g>
      <g transform="translate(33 101) rotate(-64)"><rect x="-20" y="-13" width="22" height="26" rx="3" fill="url(#mt)"/><rect x="-32" y="-8" width="13" height="16" rx="2" fill="#c9a24a"/></g>
      <g transform="translate(227 63) rotate(-70)"><rect x="-2" y="-13" width="22" height="26" rx="3" fill="url(#mt)"/><circle cx="30" r="13" fill="url(#mt)"/><circle cx="30" r="6" fill="#20252a"/></g>
      <path d="M122 60L158 100" stroke="#ff5a48" stroke-width="2.500" stroke-dasharray="6 5"/></svg>`,
  ],
  not: [
    "Paketin dibindeki not",
    `<svg viewBox="0 0 260 150" role="img" aria-label="Not: Kaza değildi">
      <g transform="rotate(-4 130 75)"><path d="M28 18L236 14L232 60L238 132L30 138L25 92Z" fill="#0006" transform="translate(4 6)"/><path d="M28 18L236 14L232 60L238 132L30 138L25 92Z" fill="#f1e8d2"/>
      <path d="M26 58H236M26 88H236M27 116H237" stroke="#9db4c4" stroke-width="1" opacity=".7"/><path d="M130 16L133 136" stroke="#d9cdb0" stroke-width="2"/><path d="M200 20C214 30 222 46 220 62" stroke="#c9a77a" stroke-width="7" fill="none" opacity=".35"/>
      <text x="130" y="88" text-anchor="middle" font-family="'Bradley Hand','Segoe Print','Comic Sans MS',cursive" font-weight="700" font-size="34" textLength="172" lengthAdjust="spacingAndGlyphs" fill="#8d1712" transform="rotate(-2 130 80)">Kaza değildi.</text></g></svg>`,
  ],
  defter: [
    "Bahis defteri, iki yıl önce",
    `<svg viewBox="0 0 260 190" role="img" aria-label="Bahis defteri: herkes Serkan kazanır demiş, yalnızca B. Serkan kaybeder diye yirmi bin lira yatırmış">
      <g transform="rotate(1.5 130 95)"><rect x="18" y="8" width="228" height="178" rx="5" fill="#0007" transform="translate(4 6)"/><rect x="16" y="6" width="228" height="178" rx="5" fill="#3a1d1a"/><rect x="24" y="11" width="214" height="168" rx="2" fill="#f0e6cc"/>
      <path d="M24 44H238M24 63H238M24 82H238M24 101H238M24 120H238M24 139H238M24 158H238" stroke="#9db4c4" opacity=".75"/><path d="M52 11V179M172 11V179" stroke="#d08a7c" opacity=".8"/>
      <g fill="#c9a77a" opacity=".32"><circle cx="205" cy="38" r="20"/><circle cx="205" cy="38" r="15" fill="#f0e6cc"/></g>
      <g font-family="'Bradley Hand','Segoe Print','Comic Sans MS',cursive" font-weight="700" font-size="14" fill="#25324a"><text x="58" y="33" font-size="13" fill="#1c2436">07 SERKAN · KAZANIR</text>
      <text x="60" y="59">Örs</text><text x="180" y="59">1.000</text><text x="60" y="78">Vites</text><text x="180" y="78">2.500</text><text x="60" y="97">Nuri</text><text x="180" y="97">500</text><text x="60" y="116">Kurye Murat</text><text x="180" y="116">50</text>
      <text x="58" y="135" font-size="13" fill="#1c2436">07 SERKAN · KAYBEDER</text><text x="60" y="155" font-size="17" fill="#9c1a14">B.</text><text x="176" y="155" font-size="17" fill="#9c1a14">20.000</text></g>
      <ellipse cx="136" cy="150" rx="100" ry="13" fill="none" stroke="#c2241c" stroke-width="2.6" transform="rotate(-2 136 150)"/></g></svg>`,
  ],
  fis: [
    "Kapının cebindeki fiş",
    `<svg viewBox="0 0 260 200" role="img" aria-label="Tabelacı fişi: Ada Motor için kapıya 07 yazısı, tarih ayın on üçü, müşteri B.">
      <g transform="rotate(-2 130 100)"><path d="M46 8H214V188L204 181L193 189L182 181L171 189L160 181L149 189L138 181L127 189L116 181L105 189L94 181L83 189L72 181L61 189L46 182Z" fill="#0007" transform="translate(4 6)"/><path d="M46 8H214V188L204 181L193 189L182 181L171 189L160 181L149 189L138 181L127 189L116 181L105 189L94 181L83 189L72 181L61 189L46 182Z" fill="#f6f1e2"/>
      <path d="M130 8V184" stroke="#ddd3ba" stroke-width="2"/><g font-family="'Courier New',monospace" font-weight="700" fill="#2a2d33"><text x="130" y="30" text-anchor="middle" font-size="15">EGE TABELA</text><text x="130" y="44" text-anchor="middle" font-size="9">oto yazı · plaka · tabela</text>
      <path d="M58 52H202M58 128H202" stroke="#2a2d33" stroke-dasharray="4 3"/><text x="58" y="72" font-size="12">Müşteri</text><text x="202" y="72" font-size="12" text-anchor="end">ADA MOTOR</text>
      <text x="58" y="92" font-size="12">Kapıya yazı</text><text x="202" y="95" font-size="19" text-anchor="end">07</text><text x="58" y="118" font-size="12">Tarih</text><text x="202" y="118" font-size="14" text-anchor="end" fill="#a81f17">13. gün</text></g>
      <ellipse cx="172" cy="113" rx="39" ry="12" fill="none" stroke="#c2241c" stroke-width="2.4" transform="rotate(-3 172 113)"/>
      <text x="60" y="152" font-family="'Courier New',monospace" font-weight="700" font-size="12" fill="#2a2d33">Teslim alan</text><text x="150" y="162" font-family="'Bradley Hand','Segoe Print','Comic Sans MS',cursive" font-weight="700" font-size="30" fill="#25408f" transform="rotate(-6 150 160)">B.</text></g></svg>`,
  ],
  anahtar: [
    "07’nin anahtarı",
    `<svg viewBox="0 0 260 150" role="img" aria-label="Üstünde 07 yazan araba anahtarı">
      <defs><linearGradient id="an" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f7f8"/><stop offset=".5" stop-color="#a7afb6"/><stop offset="1" stop-color="#616a72"/></linearGradient></defs>
      <g transform="rotate(-9 130 75)"><path d="M112 66H214L226 76L216 85H206L200 79L194 85H186L180 79L174 85H112Z" fill="#0007" transform="translate(3 6)"/><path d="M112 66H214L226 76L216 85H206L200 79L194 85H186L180 79L174 85H112Z" fill="url(#an)"/>
      <rect x="66" y="50" width="62" height="50" rx="13" fill="#0007" transform="translate(3 6)"/><rect x="66" y="50" width="62" height="50" rx="13" fill="#1b1e23"/><rect x="71" y="54" width="52" height="16" rx="7" fill="#3a4048"/><circle cx="97" cy="82" r="7" fill="#c8202a"/>
      <circle cx="60" cy="76" r="11" fill="none" stroke="#c9d0d6" stroke-width="4"/><path d="M52 84C38 96 34 100 36 108" fill="none" stroke="#c9d0d6" stroke-width="3"/>
      <g transform="translate(34 112) rotate(16)"><rect x="-27" y="-4" width="58" height="34" rx="6" fill="#0007" transform="translate(3 5)"/><rect x="-27" y="-4" width="58" height="34" rx="6" fill="#f4f2ea"/><rect x="-24" y="-1" width="52" height="28" rx="4" fill="none" stroke="#15161a" stroke-width="2"/><text x="2" y="22" text-anchor="middle" font-family="'Barlow Condensed',Barlow,sans-serif" font-weight="900" font-style="italic" font-size="27" fill="#15161a">07</text></g></g></svg>`,
  ],
  makas: [
    "Barış’ın makası",
    `<svg viewBox="0 0 260 150" role="img" aria-label="Kalın ağızlı kesme makası">
      <defs><linearGradient id="mk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f3"/><stop offset=".5" stop-color="#9aa3ab"/><stop offset="1" stop-color="#4d555c"/></linearGradient><linearGradient id="ms" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2483c"/><stop offset="1" stop-color="#8f1c15"/></linearGradient></defs>
      <g fill="#0007" transform="translate(4 7)"><path d="M150 66L214 38L226 46L176 80Z"/><path d="M150 84L214 112L226 104L176 70Z"/><path d="M150 82L30 42L24 58L142 94Z"/><path d="M150 68L30 108L24 92L142 56Z"/></g>
      <path d="M150 82L36 44Q24 42 24 54L30 62L142 96Z" fill="url(#ms)"/><path d="M150 68L36 106Q24 108 24 96L30 88L142 54Z" fill="url(#ms)"/><path d="M112 70L40 47M112 80L40 103" stroke="#ff9d8e" stroke-width="2" opacity=".6"/>
      <path d="M136 60L166 58L214 36Q228 34 226 48L186 74L164 90L138 92Z" fill="url(#mk)"/><path d="M136 90L166 92L214 114Q228 116 226 102L186 76L164 60L138 58Z" fill="url(#mk)"/>
      <path d="M186 74L226 47M186 76L226 103" stroke="#2a2f34" stroke-width="2.500"/><circle cx="156" cy="75" r="12" fill="#5b636b"/><circle cx="156" cy="75" r="6" fill="#d9dfe3"/><path d="M152 75H160" stroke="#3a4048" stroke-width="2.500"/></svg>`,
  ],
  kizil: [
    "Kızıl motorun anahtarı",
    `<svg viewBox="0 0 260 150" role="img" aria-label="Kızıl deri anahtarlıkta motor anahtarı, üstünde 07 yazıyor">
      <defs><linearGradient id="kz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f7f8"/><stop offset=".5" stop-color="#a7afb6"/><stop offset="1" stop-color="#616a72"/></linearGradient><linearGradient id="kd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8303a"/><stop offset="1" stop-color="#8e1219"/></linearGradient></defs>
      <g transform="rotate(-7 130 75)"><path d="M154 66H222L232 75L222 84H214L208 78L202 84H194L188 78L182 84H154Z" fill="#0007" transform="translate(3 6)"/><path d="M154 66H222L232 75L222 84H214L208 78L202 84H194L188 78L182 84H154Z" fill="url(#kz)"/>
      <circle cx="146" cy="75" r="20" fill="#0007" transform="translate(3 6)"/><circle cx="146" cy="75" r="20" fill="url(#kz)"/><circle cx="142" cy="75" r="7" fill="#1b2228"/><circle cx="124" cy="75" r="15" fill="none" stroke="#c9d0d6" stroke-width="4"/>
      <path d="M30 50H92Q108 50 112 66V84Q108 100 92 100H30Q20 100 20 90V60Q20 50 30 50Z" fill="#0007" transform="translate(3 6)"/><path d="M30 50H92Q108 50 112 66V84Q108 100 92 100H30Q20 100 20 90V60Q20 50 30 50Z" fill="url(#kd)"/><path d="M33 55H90Q103 55 107 68V82Q103 95 90 95H33Q25 95 25 88V62Q25 55 33 55Z" fill="none" stroke="#ffd9c9" stroke-width="1.600" stroke-dasharray="5 4" opacity=".8"/>
      <text x="62" y="88" text-anchor="middle" font-family="'Barlow Condensed',Barlow,sans-serif" font-weight="900" font-style="italic" font-size="36" fill="#fff4ea">07</text></g></svg>`,
  ],
  adim: [
    "Anahtarlığın arkası",
    `<svg viewBox="0 0 260 150" role="img" aria-label="Kızıl deri anahtarlığın arkasına adın kazınmış">
      <defs><linearGradient id="ka" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8303a"/><stop offset="1" stop-color="#8e1219"/></linearGradient></defs>
      <g transform="rotate(4 130 75)"><path d="M34 32H190Q222 32 228 62V88Q222 118 190 118H34Q18 118 18 102V48Q18 32 34 32Z" fill="#0007" transform="translate(4 7)"/><path d="M34 32H190Q222 32 228 62V88Q222 118 190 118H34Q18 118 18 102V48Q18 32 34 32Z" fill="url(#ka)"/><path d="M38 39H187Q214 39 220 64V86Q214 111 187 111H38Q25 111 25 100V50Q25 39 38 39Z" fill="none" stroke="#ffd9c9" stroke-width="2" stroke-dasharray="7 5" opacity=".8"/>
      <circle cx="207" cy="75" r="8" fill="#1b2228"/><circle cx="207" cy="75" r="8" fill="none" stroke="#c9a24a" stroke-width="3"/><circle cx="232" cy="75" r="19" fill="none" stroke="#c9d0d6" stroke-width="4"/>
      <text class="ad" x="112" y="87" text-anchor="middle" font-family="'Bradley Hand','Segoe Print','Comic Sans MS',cursive" font-weight="700" fill="#ffe9d6"></text></g></svg>`,
  ],
  yenihortum: [
    "Çelik örgülü fren hortumu",
    `<svg viewBox="0 0 260 150" role="img" aria-label="Yeni, çelik örgülü fren hortumu">
      <defs><linearGradient id="yh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f5f7"/><stop offset=".5" stop-color="#9aa3ab"/><stop offset="1" stop-color="#535b63"/></linearGradient></defs>
      <path d="M44 100C70 22 122 22 134 74S196 130 220 58" fill="none" stroke="#0007" stroke-width="20" transform="translate(3 7)"/><path d="M44 100C70 22 122 22 134 74S196 130 220 58" fill="none" stroke="#7d868e" stroke-width="18"/><path d="M44 100C70 22 122 22 134 74S196 130 220 58" fill="none" stroke="#dfe4e8" stroke-width="15" stroke-dasharray="3 3"/><path d="M44 100C70 22 122 22 134 74S196 130 220 58" fill="none" stroke="#5f686f" stroke-width="15" stroke-dasharray="1.500 7.500" opacity=".8"/>
      <g transform="translate(42 104) rotate(-72)"><rect x="-20" y="-13" width="24" height="26" rx="3" fill="url(#yh)"/><rect x="-33" y="-8" width="14" height="16" rx="2" fill="#d8b04a"/></g><g transform="translate(221 55) rotate(-72)"><rect x="-3" y="-13" width="24" height="26" rx="3" fill="url(#yh)"/><circle cx="32" r="13" fill="url(#yh)"/><circle cx="32" r="6" fill="#20252a"/></g></svg>`,
  ],
};

const WAIT = 5000; // ms: inmekte olan sesi en çok bu kadar bekler

/**
 * @param host { loud(), name(), tell(key, line, ticks, heard), loading(key), hush(key), event(e), place(who), marks(güven, izler), wall, car, sky(), open(kişi, x, z), done(id, güven, izler), stop(), arm(), tap() }
 */
export function makeStage(host) {
  const root = make("div", "", document.body);
  root.id = "stage";
  root.hidden = true;
  make("i", "bar top", root);
  make("i", "bar low", root);
  const item = make("figure", "item", root);
  item.hidden = true;
  const skip = make("button", "skip", root, "Geç ⏭");
  const box = make("section", "box", root);
  const name = make("b", "name", box);
  const text = make("p", "text", box);
  const hint = make("small", "hint", box); // sohbette: ne oldu, dostluk kaç
  const list = make("div", "asks", box);
  // bilek güreşi: çubuk ve büyük düğme
  const duel = make("section", "duel", root);
  duel.hidden = true;
  const rule = make("b", "", duel, "");
  const beam = make("div", "beam", duel);
  const mark = make("i", "", beam);
  const push = make("button", "push", duel, "BASTIR");
  const more = make("small", "more", box, "devam için dokun");
  const title = make("div", "", document.body);
  title.id = "chapter";
  title.hidden = true;
  const note = make("button", "", document.body);
  note.id = "ping";
  note.hidden = true;

  let on = null; // { id, todo, trust, picked, who, left, age, asking, duel, chat }
  /** Sahnede karşımızdaki kişi. */
  const across = () => ACROSS[on.id] || "k",
    crew = () => CAST[across()].key[0] === "c"; // karşımızdaki bir tayfa üyesi mi?

  /** Sözün ekranda kalacağı süre (ms): sesi ya da okunması, hangisi uzunsa */
  function lasts(voice, line) {
    const loud = host.loud();
    return Math.max((loud ? lengthOf(voice, line) * 16.7 : 0) + 380, 900 + lineText(line).length * (loud ? 34 : 58));
  }
  function write(line) {
    text.textContent = lineText(line);
    text.style.animation = "none";
    text.offsetWidth;
    text.style.animation = "";
  }
  function speak(who, i) {
    const c = CAST[who],
      { group, i: at, voice } = wordOf(who, i),
      line = lineOf(group, at);
    hush();
    on.to = toWhom(on.id, who, i, on.last);
    if (who !== "b") on.last = who;
    on.who = who;
    on.count++;
    on.line = line;
    on.left = lasts(voice, line);
    name.textContent = c.name;
    name.className = "name " + who;
    write(line);
    list.replaceChildren();
    more.hidden = false;
    box.hidden = false;
    // Ses doğrudan istenir: konuşan o an çizilmese de (kameranın arkasında, kavgadan yeni kalkmış) duyulur.
    host.event({ k: "say", key: c.key, voice, line, near: true, tale: true });
    on.wait = WAIT;
    if (c.key !== "s") host.tell(c.key, line, Math.ceil(((on.left + WAIT) / 1000) * 60), true);
  }
  /** Sözü bitmeden geçilirse sesi ve ağzı da durur. */
  function hush() {
    if (on?.chat) host.hush(on.chat.key);
    if (!on?.who || on.duel) return;
    host.hush(CAST[on.who].key);
  }
  /** Sohbetin bir adımı: söz yazılır ve söylenir, cevaplar hemen altına dizilir. */
  function turn(o) {
    const t = on?.chat;
    if (!t) return;
    if (!o) return leave();
    if (o.line >= 0) {
      host.hush(t.key);
      write(o.line);
      if (t.key === "s") host.event({ k: "say", key: "s", voice: t.voice, line: o.line, near: true });
      else host.tell(t.key, o.line, Math.ceil(lasts(t.voice, o.line) * 0.06));
    }
    hint.textContent = [o.note, o.meter >= 0 && "Dostluk " + o.meter + "/10", t.purse?.()].filter(Boolean).join(" · ");
    on.asking = o.ask;
    list.replaceChildren();
    o.ask.forEach((label, k) => {
      make("button", "", list, label.replace(" ₺", "\u00a0₺")).onclick = (e) => {
        e.stopPropagation();
        choose(k);
      };
    });
    box.classList.toggle("many", o.ask.length > 3);
  }
  function leave() {
    const t = on.chat;
    close();
    t.close?.();
  }
  function card(id) {
    item.hidden = !id;
    if (!id) return;
    const [label, art] = ITEMS[id];
    item.innerHTML = art + "<figcaption></figcaption>";
    item.lastElementChild.textContent = label;
    const own = item.querySelector(".ad"); // anahtarlıktaki ad: oyuncunun yazdığı
    if (own) {
      own.textContent = host.name();
      own.setAttribute("font-size", Math.min(46, 270 / Math.max(4, own.textContent.length)).toFixed(1));
    }
  }
  function ask(options) {
    on.asking = options;
    on.to = toWhom(on.id, "b", options[0][0], on.last); // cevap verirken yüzüne baktığın
    more.hidden = true;
    name.textContent = CAST.b.name;
    name.className = "name b";
    text.textContent = "";
    list.replaceChildren();
    options.forEach(([i], k) => {
      const w = wordOf("b", i),
        b = make("button", "", list, lineText(lineOf(w.group, w.i)));
      b.onclick = (e) => {
        e.stopPropagation();
        choose(k);
      };
    });
  }
  function choose(k) {
    const o = on?.asking?.[k];
    if (!o) return;
    if (on.chat) return turn(on.chat.pick(k));
    on.asking = null;
    on.trust += o[1];
    Object.assign(on.picked, o[3]);
    on.todo.unshift(["b", o[0]], ...o[2]);
    next();
  }
  function next() {
    if (!on) return;
    const s = on.todo.shift();
    if (!s) return finish();
    if (Array.isArray(s)) return speak(...s);
    if (s.ask) return (hush(), ask(s.ask.filter((o) => !o[4] || marks()[o[4]])));
    if (s.if) (on.todo.unshift(...((marks()[s.if] ? s.then : s.else) || [])), next());
    else (card(s.card), next());
  }
  const marks = () => host.marks(on.trust, on.picked);
  function finish() {
    const { id, trust, picked } = on;
    close();
    host.done(id, trust, picked);
  }
  function close() {
    hush();
    on = null;
    hint.textContent = "";
    box.classList.remove("many");
    root.hidden = duel.hidden = true;
    card("");
    document.body.classList.remove("staged");
    host.stop();
    if (held) setTimeout(again, 300);
  }
  /** Dokununca sıradaki söze geçer; seçenek varken geçmez. */
  function tap() {
    if (on?.duel) host.tap();
    else if (on && !on.asking && on.age > 250) next();
  }
  root.addEventListener("click", () => on?.duel || tap());
  // güreşte her parmak basışı sayılır; tıklama beklenmez
  root.addEventListener("pointerdown", (e) => {
    if (!on?.duel) return;
    e.preventDefault();
    push.classList.remove("hit");
    push.offsetWidth;
    push.classList.add("hit");
    tap();
  });
  // Seçeneğe ya da sona kadar atlar
  skip.onclick = (e) => {
    e.stopPropagation();
    if (!on || on.asking || on.chat) return;
    while (on && on.todo.length && !on.todo[0].ask) {
      const s = on.todo.shift();
      if (s.if) on.todo.unshift(...((marks()[s.if] ? s.then : s.else) || []));
      else if ("card" in s) card(s.card);
    }
    next();
  };

  let noteTimer, titleTimer, lastNote,
    held = 0; // sohbet başlayınca kaldırılan bölüm yazısı; bitince yeniden çıkar
  function showTitle(css, ms) {
    title.hidden = false;
    title.className = "";
    title.offsetWidth;
    title.className = css;
    clearTimeout(titleTimer);
    titleTimer = setTimeout(() => (title.hidden = true), ms);
  }
  /** Ertelenen bölüm yazısı, ortalık sakinleşince çıkar. */
  function again() {
    if (!held) return;
    if (on || host.tense()) return void setTimeout(again, 500);
    showTitle(held, 4600);
    held = 0;
  }
  return {
    get on() {
      return !!on;
    },
    get asking() {
      return !!on?.asking;
    },
    /** Karşımızdakinin kimliği; duvara bakarken henüz kimse yoktur. */
    partner: () => on?.chat ? on.chat.key : (on && !on.duel && !(["duvar", "kapi"].includes(on.id) && on.who === "b" && on.count < 3) ? CAST[across()].key : ""),
    /**
     * Bilek güreşi ya da halay ekranı; durum her karede host.arm()'dan okunur, bitince kendiliğinden kapanır.
     * table: { x, z } örsün yeri; halayda { x, z, halay: true }
     */
    duel(table) {
      on && close();
      on = { id: table.halay ? "halay" : "bilek", duel: table, todo: [], who: "", age: 0 };
      rule.textContent = table.halay ? "Davul vurunca bas!" : "Hızlı hızlı bas!";
      push.textContent = table.halay ? "ADIM" : "BASTIR";
      duel.className = table.halay ? "duel halay" : "duel";
      box.hidden = skip.hidden = true;
      root.hidden = duel.hidden = false;
      document.body.classList.add("staged");
    },
    /**
     * key kimliğindeki kişi kime bakar: konuşan muhatabına, dinleyenler konuşana. Sahnede yoksa boş.
     * Oyuncu için key "me"dir; dönen, script.js'teki kişi harfidir.
     */
    eyes(key) {
      if (!on?.who || on.duel || on.chat || on.id === "dolap") return "";
      const now = on.asking ? "b" : on.who;
      if (CAST[now].key === key) return on.to;
      return key === "me" || Object.keys(CAST).some((w) => CAST[w].key === key && inScene(on.id, w)) ? now : "";
    },
    /** Süren sahnenin sesleri: öteki indirmeler bunların arkasında bekler. */
    voices: () => (on && !on.duel && !on.chat ? voicesIn(on.id) : []),
    /** Serbest sohbet sürüyor mu? Karşımızdaki: { key, at } */
    get chatting() {
      return on?.chat || null;
    },
    /**
     * Esnafla ya da tayfayla serbest sohbet. t: { key, voice, name, cls, desk, at: { x, z, low }, open(), pick(k), close() }
     * open ve pick { line, note, meter, ask: [cevaplar] } verir; line −1 ise yeni söz yoktur. pick null verince sohbet biter.
     */
    chat(t) {
      on && close();
      if (!title.hidden) ((held = title.className), (title.hidden = true), clearTimeout(titleTimer));
      on = { id: "sohbet", chat: t, todo: [], trust: 0, picked: {}, who: "", left: 0, age: 0, count: 0, asking: null };
      if (!note.hidden) this.message(...lastNote);
      card("");
      name.textContent = t.name;
      name.className = "name " + (t.cls || "e");
      text.textContent = "";
      more.hidden = skip.hidden = true;
      root.hidden = box.hidden = duel.hidden = false;
      duel.hidden = true;
      document.body.classList.add("staged");
      turn(t.open());
    },
    get dancing() {
      return !!on?.duel?.halay;
    },
    /** Halay sürerken söylenen söz, çubuğun üstünde yazar. */
    hear(who, said) {
      if (!on?.duel) return;
      rule.textContent = CAST[who].name + ": " + said;
      on.heard = 2.2;
    },
    start(id) {
      on = { id, todo: structuredClone(SCENES[id]), trust: 0, picked: {}, who: "", left: 0, age: 0, count: 0, asking: null };
      root.hidden = false;
      document.body.classList.add("staged");
      card("");
      next();
    },
    /** Yarıda kesilir; hikâye ilerlemez, sahne yeniden başlatılabilir. */
    abort: () => on && close(),
    tick(dt) {
      if (!on) return;
      on.age += dt * 1000;
      if (on.duel) {
        const a = host.arm();
        if (!a) return close();
        if (on.heard > 0 && (on.heard -= dt) <= 0) rule.textContent = "Davul vurunca bas!";
        mark.style.left = (a.p * 100).toFixed(1) + "%";
        duel.classList.toggle("bad", a.halay ? a.last < 0 : a.p < 0.3);
        duel.classList.toggle("good", a.halay ? a.last > 0 : a.p > 0.7);
        return;
      }
      skip.hidden = !!on.asking || !!on.chat;
      if (on.chat || on.asking || !on.who) return;
      // kaydı daha inmediyse söz, sesi başlayana kadar ekranda bekler
      if (on.wait > 0 && host.loading(CAST[on.who].key)) return void (on.wait -= dt * 1000);
      if ((on.left -= dt * 1000) <= 0) next();
    },
    /** Klavye ve oyun kolu; işlediyse true döner. */
    key(code) {
      if (!on) return false;
      const n = /^(?:Digit|Numpad)([1-6])$/.exec(code);
      if (on.duel) tap();
      else if (n) choose(n[1] - 1);
      else if (on.chat && code === "Escape") leave();
      else if (["Space", "Enter", "KeyE", "ArrowRight"].includes(code)) (on.asking && code === "Enter" && list.contains(document.activeElement) ? document.activeElement.click() : tap());
      return true;
    },
    /** Kameranın bakacağı yer: konuşanın yüzü, karşısındakinin omzunun üstünden. */
    shot(wall, tall) {
      if (on?.duel) {
        const { x, z } = on.duel;
        // halayda baştan sıraya doğru: önde sen ile Kübra, arkanızda bütün sıra
        if (on.duel.halay) return tall ? { x: x + 2.3, y: 1.95, z: z - 3.3, tx: x - 0.42, ty: 0.7, tz: z - 0.3, fov: 56 } : { x: x + 1.7, y: 1.7, z: z - 3.9, tx: x - 1.5, ty: 0.9, tz: z - 0.3, fov: 44 };
        return { x: x - (tall ? 1.15 : 0.95), y: 1.86, z: z - (tall ? 2.25 : 1.75), tx: x + 0.04, ty: tall ? 1.0 : 1.14, tz: z, fov: tall ? 56 : 44 };
      }
      if (!on?.who && !on?.chat) return null;
      if (on.id === "dolap") return host.sky(tall); // dönme dolabın kabininde, tam karşında
      if (on.id === "kapi" && on.count === 1) {
        // yolun tarafından kapıdaki 07: arkada, kaldırımda ikiniz
        const c = host.car;
        return { x: c.x - (tall ? 4.1 : 3.1), y: 1.12, z: c.z + (tall ? 1.1 : 0.85), tx: c.x - 0.3, ty: tall ? 0.98 : 0.86, tz: c.z - (tall ? 0.15 : 0.3), fov: tall ? 56 : 42 };
      }
      if (on.id === "duvar" && on.who === "b") {
        const w = host.wall;
        // önce yazı, sonra yerdeki izler
        if (on.count > 2) return { x: w.x + 0.5, y: 1.75, z: w.face + (tall ? 3 : 2.7), tx: w.x - 0.2, ty: tall ? 0 : 0.2, tz: w.face + 0.75, fov: tall ? 52 : 44 };
        return { x: w.x + 0.25, y: 1.7, z: w.face + (tall ? 5.9 : 4.4), tx: w.x - 0.1, ty: tall ? 1.3 : 1.4, tz: w.face, fov: tall ? 64 : 44 };
      }
      const asking = !!on.asking,
        who = asking ? on.to : on.who,
        S = on.chat?.at || host.place(who),
        me = host.place("b"),
        N = on.chat || asking ? me : host.place(on.to), // kamera, söz kime söyleniyorsa onun omzundan bakar
        desk = on.chat ? !!on.chat.desk : across() in BEHIND, // tezgâhın arkasındaki
        d = Math.hypot(S.x - N.x, S.z - N.z) || 1,
        ux = (S.x - N.x) / d,
        uz = (S.z - N.z) / d,
        top = 1.46 - (S.low || 0) + (on.chat ? desk : who in BEHIND) * -0.05,
        clear = (x, z) => {
          for (let i = 0; i < 8; i++) if (wall(x + ((S.x - x) * i) / 8, z + ((S.z - z) * i) / 8)) return false;
          return !(on.chat || crew()) || host.open(S, x, z);
        },
        // [karşıdakinin arkasına mesafe, yana kayma]; uzaktaysa konuşana yaklaşılır
        back = d > 3.4 ? -(d - 2.5) : tall ? 0.95 : 0.9,
        side = S.low > 0.3 ? 0.78 : 0.5, // oturana omzun daha yanından bakılır
        tries = [];
      for (const s of [1, -1]) tries.push([N.x - ux * back - uz * side * s, N.z - uz * back + ux * side * s, s]);
      for (const r of [1.6, 1.35]) for (const s of [1, -1]) tries.push([S.x - ux * r - uz * 0.45 * s, S.z - uz * r + ux * 0.45 * s, s]);
      // önü kapalıysa çevresinden dolaşılır
      for (const o of [0.7, 1.2, 1.7])
        for (const s of [1, -1]) {
          const c = Math.cos(o),
            q = Math.sin(o) * s;
          tries.push([S.x - (ux * c + uz * q) * 1.9, S.z - (uz * c - ux * q) * 1.9, s]);
        }
      // dükkânda tezgâh alçaktır, kamera üstünden bakar: engel aranmaz
      const over = [S.x - ux * 1.75 - uz * 0.4, S.z - uz * 1.75 + ux * 0.4, 1],
        [x, z, s] = desk ? over : tries.find((q) => clear(q[0], q[1])) || tries.at(-1),
        // yakından çekince yüz, uzaktan çekince gövde de girer; başın tepesi hep kadrajda kalır
        fov = tall ? 50 : 38,
        half = Math.hypot(S.x - x, S.z - z) * Math.tan((fov * Math.PI) / 360);
      return { x, y: top + 0.2, z, tx: S.x + uz * 0.12 * s, ty: top + 0.44 - half * (tall ? 0.6 : 0.68), tz: S.z - ux * 0.12 * s, fov, near: who !== "b" && (d > 3.4 || Math.hypot(x - me.x, z - me.z) < 0.7) };
    },
    chapter(c, small, sub) {
      title.replaceChildren();
      make("small", "", title, small || c + 1 + ". BÖLÜM");
      make("strong", "", title, CHAPTERS[c].name);
      if (sub) make("span", "", title, sub);
      showTitle("on", 4600);
      if (!note.hidden) this.message(...lastNote);
    },
    /** Hikâyenin sonu: büyük başlık ve altında kısa bir söz. */
    ending(small, big, sub) {
      this.chapter(0, small, sub);
      title.querySelector("strong").textContent = big;
      showTitle("on end", 8600);
    },
    /** Bölüm yazısı ekrandayken gelen mesaj onun bitmesini bekler; ikisi üst üste binmez. */
    message(id, open) {
      clearTimeout(noteTimer);
      note.hidden = true;
      lastNote = [id, open];
      if (!title.hidden || held || on?.chat) return void (noteTimer = setTimeout(() => this.message(id, open), 300));
      const m = MESSAGES[id];
      note.replaceChildren();
      make("b", "", note, m.from);
      make("span", "", note, m.text.replace("{ad}", host.name()));
      note.hidden = false;
      note.onclick = () => ((note.hidden = true), open(m.from));
      noteTimer = setTimeout(() => (note.hidden = true), 6500);
    },
    quiet: () => (clearTimeout(noteTimer), (held = 0), (note.hidden = true), (title.hidden = true)),
  };
}
