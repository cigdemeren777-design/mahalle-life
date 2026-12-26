// Oyunun claude.ai dışındaki kopyası için oda: telefonlar birbirine doğrudan bağlanır (WebRTC, PeerJS).
// Oyun claude.ai'deki odayla aynı yüzü görür: join(ad) → { peers, presence, onConnection, leave }.
//
// Odada biri evsahibidir; ötekiler ona bağlanır, herkesin durumunu o dağıtır. Evsahibi giderse kalanlar
// kendiliğinden yeniden buluşur. Evsahibinin adresi oda adı + sıra numarasıdır; aynı anda iki evsahibi
// çıkarsa küçük numaralı kalır, öteki yanındakilerle ona geçer.

const PREFIX = "mahalle-life-",
  SLOTS = [0, 1, 2],
  MAX = 8,
  BEAT = 1500, // ms, yaşıyorum iletisi
  LOST = 7000, // ms, bu kadar ses çıkmazsa gitmiş sayılır
  wait = (t) => new Promise((ok) => setTimeout(ok, t)),
  fail = (code) => Object.assign(new Error(code), { code });

let library;
function loadLibrary() {
  return (library ??= new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = new URL("peerjs.min.js", import.meta.url).href;
    s.onload = () => ok(globalThis.Peer);
    s.onerror = () => ((library = null), s.remove(), no(fail("upstream_error")));
    document.head.append(s);
  }));
}
const options = () => ({ debug: 0, ...globalThis.__peerOptions }); // denemede yerel sunucu verilir

/** Buluşma sunucusuna girer. Adres doluysa "taken". */
async function open(id) {
  const Peer = await loadLibrary(),
    p = id ? new Peer(id, options()) : new Peer(options());
  return new Promise((ok, no) => {
    const end = (e) => (clearTimeout(t), p.destroy(), no(e)),
      bad = (e) => end(fail(e.type === "unavailable-id" ? "taken" : "upstream_error")),
      t = setTimeout(() => end(fail("time")), 9000);
    p.once("open", () => {
      clearTimeout(t);
      p.off("error", bad); // açıldıktan sonraki küçük hatalar odayı kapatmasın
      p.on("error", () => {});
      ok(p);
    });
    p.on("error", bad);
  });
}

export async function join(name) {
  const self = Math.random().toString(36).slice(2, 12),
    others = new Map(), // kimlik → { presence, seen }
    links = new Map(); // evsahibiysek: bağlantı → kimlik
  let mine = {},
    list = Object.freeze([]),
    dirty = true,
    peer = null,
    slot = -1, // evsahibiysek sıra numaramız
    host = null, // değilsek evsahibine bağlantı
    heard = 0,
    closed = false,
    seeking = false,
    online = false,
    probe = 0,
    onChange = null,
    onEnd = null;

  const address = (k) => PREFIX + name + "-" + k,
    state = (v) => v !== online && ((online = v), onChange?.(v)),
    send = (c, m) => {
      // yavaş hatta eski durumlar birikmesin
      if (c.open && !((c.dataChannel?.bufferedAmount || 0) > 65536 && m.t === "p")) c.send(m);
    },
    all = (m, except) => {
      for (const c of links.keys()) c !== except && links.get(c) && send(c, m);
    },
    put = (id, presence) => {
      if (id === self || (!others.has(id) && others.size >= MAX - 1)) return;
      others.set(id, { presence: presence && typeof presence === "object" ? presence : {}, seen: Date.now() });
      dirty = true;
    },
    drop = (id) => others.delete(id) && (dirty = true);

  /** Evsahibinin karşıladığı bağlantı */
  function welcome(c) {
    links.set(c, "");
    c.on("data", (m) => {
      if (!m || typeof m !== "object") return;
      const id = links.get(c);
      if (m.t === "hi" && typeof m.id === "string" && !id) {
        if (others.size >= MAX - 1 && !others.has(m.id)) return (send(c, { t: "full" }), void setTimeout(() => c.close(), 500));
        // aynı kişi yeniden bağlandıysa eskisi kapanır
        for (const [old, who] of links) who === m.id && (links.set(old, ""), old.close());
        links.set(c, m.id.slice(0, 20));
        send(c, { t: "hi", list: [[self, mine], ...[...others].map(([k, v]) => [k, v.presence])] });
        put(links.get(c), m.p);
        all({ t: "p", id: links.get(c), p: m.p }, c);
      } else if (m.t === "p" && id) (put(id, m.p), all({ t: "p", id, p: m.p }, c));
      else if (m.t === "beat" && others.has(id)) others.get(id).seen = Date.now();
      else if (m.t === "bye" && id) c.close();
    });
    const gone = () => {
      const id = links.get(c);
      links.delete(c);
      if (id) (drop(id), all({ t: "bye", id }));
    };
    c.on("close", gone);
    c.on("error", gone);
  }
  /** Konuktayken evsahibinden gelenler */
  function attach(c) {
    host = c;
    heard = Date.now();
    const lost = () => c === host && ((host = null), seek());
    c.on("close", lost);
    c.on("error", lost);
  }
  function fromHost(c, m) {
    if (c !== host || !m) return;
    heard = Date.now();
    if (m.t === "p" && typeof m.id === "string") put(m.id, m.p);
    else if (m.t === "bye") drop(m.id);
    else if (m.t === "move") c.close();
  }

  /** Bir adresteki evsahibine bağlanmayı dener: { c, list }, "full" ya da "deaf" (yanıt yok). */
  function knock(p, k, patience) {
    return new Promise((ok) => {
      const c = p.connect(address(k), { serialization: "json", reliable: true }),
        done = (v) => (clearTimeout(t), typeof v === "string" && c?.close(), ok(v)),
        t = setTimeout(() => done("deaf"), patience);
      if (!c) return done("deaf");
      c.on("open", () => c.send({ t: "hi", id: self, p: mine }));
      c.on("data", (m) => {
        if (m?.t === "full") done("full");
        else if (m?.t === "hi" && c !== host) done({ c, list: m.list });
        else fromHost(c, m);
      });
      c.on("error", () => done("deaf"));
    });
  }
  /** Bütün adreslere birden bakar; ilk yanıt veren evsahibine girilir. */
  function search(p, patience) {
    return new Promise((ok) => {
      let left = SLOTS.length,
        full = false,
        won = false;
      for (const k of SLOTS)
        knock(p, k, patience).then((v) => {
          if (v.c) won ? v.c.close() : ((won = true), ok(v));
          else (v === "full" && (full = true), --left || won || ok(full ? "full" : "deaf"));
          if (v === "full" && k === 0 && !won) ((won = true), ok("full"));
        });
    });
  }
  /** Boş adresi alıp evsahibi olur; adres doluysa false. */
  async function settle(k) {
    let h;
    try {
      h = await open(address(k));
    } catch (e) {
      if (e.code === "taken") return false;
      throw e;
    }
    if (closed) return (h.destroy(), true);
    peer = h;
    slot = k;
    links.clear();
    others.clear();
    dirty = true;
    probe = Date.now();
    h.on("connection", welcome);
    // buluşma sunucusuyla hat koparsa yeni gelenler bulabilsin diye geri bağlanılır
    h.on("disconnected", () => setTimeout(() => !h.destroyed && h === peer && !closed && h.reconnect(), 1000));
    return true;
  }
  /**
   * Odayı bulur ya da kurar. İlk adres boşsa evsahibi oluruz, doluysa oradakine bağlanırız.
   * first: ilk giriş; oradakine ulaşılamıyorsa söylenir, sessizce ayrı oda kurulmaz. Oyun sürerken ise sıradaki adrese geçilir.
   */
  async function find(first) {
    for (let turn = 0; !closed; turn++) {
      if (await settle(0)) return;
      const p = await open();
      p.on("error", () => {});
      const got = await search(p, first ? 8000 : 3500);
      if (closed) return void p.destroy();
      if (got.c) {
        peer = p;
        slot = -1;
        others.clear();
        for (const [id, s] of got.list || []) put(id, s);
        return attach(got.c);
      }
      p.destroy();
      if (got === "full") throw fail("full");
      if (first && turn) throw fail("unreachable");
      if (!first) for (const k of SLOTS.slice(1)) if (await settle(k)) return;
    }
  }

  /** Hat koptuysa odayı yeniden bulur; bir dakika bulamazsa oyuna biter der. */
  async function seek() {
    if (seeking || closed) return;
    seeking = true;
    state(false);
    peer?.destroy();
    peer = host = null;
    slot = -1;
    const until = Date.now() + 60e3;
    await wait(Math.random() * 600);
    while (!closed)
      try {
        await find(false);
        break;
      } catch {
        if (Date.now() > until) return ((closed = true), onEnd?.());
        await wait(1500);
      }
    seeking = false;
    if (!closed) state(true);
  }

  const timer = setInterval(async () => {
    if (seeking || closed) return;
    const now = Date.now();
    if (host) {
      send(host, { t: "beat" });
      if (now - heard > LOST) host.close(), host && ((host = null), seek());
      return;
    }
    if (slot < 0 || peer.destroyed) return void seek();
    all({ t: "beat" });
    for (const [c, id] of links) if (id && now - (others.get(id)?.seen ?? 0) > LOST) c.close();
    // Küçük numarada başka evsahibi varsa ona geçilir.
    if (slot > 0 && now - probe > 4000 && !peer.disconnected) {
      probe = now;
      for (let k = 0; k < slot; k++) {
        const v = await knock(peer, k, 5000);
        if (seeking || closed) return void v.c?.close();
        if (v.c) {
          v.c.close();
          all({ t: "move" });
          await wait(300);
          return void seek();
        }
      }
    }
  }, BEAT);
  // Telefon uykudan dönünce hemen bakılır.
  const awake = () => {
    if (document.hidden || closed || seeking) return;
    if (host && Date.now() - heard > LOST) seek();
    else if (slot >= 0 && (peer?.destroyed || (!links.size && peer?.disconnected))) seek();
  };
  const bye = () => {
    host ? send(host, { t: "bye" }) : all({ t: "bye", id: self });
    peer?.destroy();
  };
  document.addEventListener("visibilitychange", awake);
  addEventListener("pagehide", bye);
  const stop = () => {
    closed = true;
    clearInterval(timer);
    document.removeEventListener("visibilitychange", awake);
    removeEventListener("pagehide", bye);
  };

  try {
    await find(true);
    online = true;
  } catch (e) {
    stop();
    peer?.destroy();
    throw e;
  }
  return {
    name,
    peers() {
      if (dirty) {
        dirty = false;
        list = Object.freeze([
          { peer: self, kind: "viewer", sameTab: true, presence: mine },
          ...[...others].map(([id, v]) => ({ peer: id, kind: "viewer", sameTab: false, presence: v.presence })),
        ]);
      }
      return list;
    },
    async presence(p) {
      mine = p;
      dirty = true;
      host ? send(host, { t: "p", p }) : all({ t: "p", id: self, p });
    },
    onConnection(change, end) {
      onChange = change;
      onEnd = end;
      return () => (onChange = onEnd = null);
    },
    async leave() {
      stop();
      bye();
    },
  };
}
