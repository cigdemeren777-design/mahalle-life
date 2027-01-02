import { AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, ConeGeometry, CustomToneMapping, CylinderGeometry, DirectionalLight, DoubleSide, EqualStencilFunc, ExtrudeGeometry, Float32BufferAttribute, FogExp2, Group, HemisphereLight, IcosahedronGeometry, IncrementStencilOp, InstancedMesh, MathUtils, Matrix3, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, MeshPhongMaterial, MeshStandardMaterial, MirroredRepeatWrapping, Object3D, OctahedronGeometry, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, RepeatWrapping, RingGeometry, SRGBColorSpace, Quaternion, Scene, ShaderMaterial, Shape, SphereGeometry, SpotLight, Sprite, SpriteMaterial, Texture, TextureLoader, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer, DataTexture, RedFormat, FloatType } from "./three.module.min.js";
import { MODEL_DATA, picture } from "./assets.js";
import { guardZoom, makeControls } from "./input.js";
import { openBackup, packBackup } from "./backup.js";
import { newer, versionIn } from "./version.js";
import {
  kubraFor,
  setWorld,
  stepStreet,
  playerMove,
  walkScale,
  forget,
  busy,
  crewBusy,
  chat,
  events,
  people,
  wanted,
  world,
  ram,
  inFight,
  rival,
  chatter,
  tumble,
  kubraSays,
  tell,
  putAway,
  aimAt,
  LOSE, 
} from "./street.js";
import { TALK, pickLine, freshLine, lineOf, linesOf, lineText, holdFor, ownVoice } from "./talk.js";
import { isCar, voiceOf, heroVoice } from "./cast.js";
import { CAST, CHAPTERS, MESSAGES, voicesIn, wordOf } from "./script.js";
import { setTale, faceSpeaker, tellable, taleOf, taleAim, taleAct, taleDo, taleEvents, stepTale, sceneDone, standFor, replay, resetTale, catOf, placeOf, openTo, marksOf, taleVoices, trustName, unread, SPOT } from "./story.js";
import { LAST, TALE_RACE, armOf, armTap, bookThere, canReplay, castAt, chapterDone, chapterNo, guardLooks, raceGap, raceOff, raceOver, raceReady, rivalOf, stepRace07, taleNight, watchOf } from "./story.js";
import { gunHold, guestIn, kubraLeft, lentColor, offWheel, onWheel, redBike, returnCar, shopKeeper, taleCars, taleFolk, taleHit, taleHold, taleRiders } from "./story.js";
import { makeStage } from "./scene.js";
import { makeStreetView, moveProgress } from "./streetview.js";
import { falling } from "./ragdoll.js";
import { makeSenseView } from "./senseview.js";
import { makeTaleView } from "./taleview.js";
import { makeSound } from "./sound.js";
import { packStreet, readStreet, agePeer } from "./share.js";
import { look, groundLook, facadeLook, treeLook, markLook, makeRain, weatherAt, overcast } from "./look.js";
import { makeAlleys } from "./alleys.js";
import { ROADS, FAR_ROADS, EDGE, PAVED, QUAY, WATERLINE, SHORE, MIDSEA, WOODS, RIDGE, FAR_END, MAP_END, CITY, NEW_ROADS, NEW_XS, REST, WAY, TUNNEL, inTunnel, southEdge, wayBend, wayX, BRIDGE, RAILS, TRAIL, COUNTRY, LAKE, HILLS, LOOKOUT, elevation, slopeAt, outside, groundAt, hazeBetween, GROUND_GLSL } from "./map.js";
import { BRANCHES, COSTS, NEONS, NEON_NAMES, PAINTS, PAINT_NAMES, PARTS, RIMS, RIM_NAMES, SHED_POSTS, SHED_SOLIDS, branchNear, isTune, lookOf, neonOf, nitroGo, partOf, pipeOf, readLook, rimOf, stepNitro, tuneAct, tuneOf } from "./tune.js";
import { CAFE, SEATS, seatAt, standUp, stepSeat } from "./seats.js";
import { SITES, SITE_SOLIDS, SITE_POSTS, SITE_CARS, STOPS, BEACH, onPier, siteAt } from "./places.js";
import { FAR_SITES, FAR_BLOCKS, FAR_SOLIDS, FAR_POSTS, FAR_CARS, FAR_STOPS } from "./far.js";
import { COUNTRY_CARS, COUNTRY_POSTS, COUNTRY_SOLIDS, COUNTRY_STOPS, STRIP, cleanDrag, dragHud, dragMove, dragSays, held, lightsOf, packDrag, readDrag, stepDrag } from "./country.js";
import { LOTS, NEW_CARS, NEW_FLOORS, NEW_POSTS, NEW_SOLIDS, NEW_STOPS } from "./yeni.js";
import { BUTIK, FIRST_HALL, HALLS, hallAt, hallBlocked, hallDoor, hallOf, planOf } from "./halls.js";
import { FOLK, NERMIN, afterDelivery, cleanEsnaf, debts, fair, keeperTalk, owed, payAt, settle, tickDebts, trust } from "./esnaf.js";
import { NEW_COATS, SLOT_NAMES, WEAR, boughtWear, cleanCloset, closetMove, owns, packWear, priceOfWear, readWear, wornAt } from "./closet.js";
import { HOMES, cleanHome, garageOf, hasHome, homeMove, homeOf, homeShut, homeSpot, hostHere, houseTalk, setHome } from "./home.js";
import { CORNERS, SIDES, cleanTurf, fistsOnly, heldBy, holder, nextCorner, setTurf, spokesman, stepTurf, crewTalk as turfTalk, status as turfNews } from "./turf.js";
import { CAB, cabAim, cabLine, cabShut, cleanCab, endCab, setCab, startCab, stepCab } from "./cab.js";
import { TIMES, endPrayer, packPrayer, prayerNow, readPrayer, startPrayer, stepPrayer } from "./prayer.js";
import { makeMosque, posePrayer } from "./mosque.js";
import { makeRooms, mood } from "./rooms.js";
import { makeCloset } from "./closetview.js";
import { makeTurfView } from "./turfview.js";
import { BUYER, GEAR, GOODS, SLOTS, cleanHeist, goodsLeft, greetBuyer, handsOf, heistHud, heistMove, heistPace, hostOf, nearBuyer, packHeist, priceOf, readHeist, refusal, setHeist, slotOf, stepHeist, stockWorth, trapped, turnedAway } from "./heist.js";
import { block, makeCity, tint } from "./city.js";
import { makeBridge, makeCoast } from "./bridge.js";
import { makeGrounds, makeWoods } from "./farview.js";
import { makeCountry } from "./countryview.js";
import { MISSIONS, barred, cleanMissions, doneCount, missionAim, missionLine, payOf, quitMission, setMissions, startMission, stepMission, timeOf } from "./gorev.js";
import { DUELS, SPRINT, answerCab, answerRival, askRival, cabRequest, callAim, callCab, cleanRival, dropCab, packRival, priceTo, quitRival, readRival, rivalAim, rivalCall, rivalHolds, rivalLine, setRival, stepCalls, stepRival } from "./rakip.js";
import { makeHighway } from "./yeniview.js";
import { hasRaceBody, raceBody } from "./racebike.js";
import { MONO, classicBody, classicHub, isClassic } from "./klasik.js";
import { AXLE, NEON_RED, TRACK, TYRE, brakeShape, drawBadge, polish, suvBody, suvCaliper, suvWheel, tintMat } from "./suv.js";
import { makeBikeSound } from "./enginesound.js";
import { findRoute, kerbOf, makeGuide, roadLength } from "./route.js";
import { fareLook, seated } from "./folk.js";
import { makeCockpit, skinOf } from "./cockpit.js";
import { drawOn, redrawAll, sendDrawn } from "./drawn.js";
import { cleanRun, newRun, stepRun } from "./makas.js";
import { WHEEL as WHEEL_AT, cabinAt, makeSites, stepBall } from "./sites.js";
import { headlamps, personLook } from "./look.js";
import { buildHero } from "./hero.js";
import { RACES, PRIZES, MEDALS, newRace, stepRace, gateOf, raceTime, clock, medalFor, cleanGhosts, makeRaceView } from "./race.js";
var GUNS = [
  { name: "Efe 6", price: 150, capacity: 6, delay: 0.39, damage: 2, load: 1.35 },
  { name: "Poyraz 12", price: 450, capacity: 12, delay: 0.17, damage: 1, load: 1.05 },
];
function newRange(n) {
  let t = GUNS[n];
  return {
    id: n,
    gun: t,
    hp: 100,
    ammo: t.capacity,
    target: 1,
    wait: 0,
    loading: 0,
    cover: !1,
    time: 0,
    hurt: 0,
    shots: 0,
    attack: 3.5,
    foe: 0,
    over: "",
    bots: [0, 1, 2].map(() => ({ hp: 6, hit: 0, fall: 0, flash: 0 })),
  };
}
function nextTarget(n) {
  for (let t = 1; t <= 3; t++) {
    let e = (n.target + t) % 3;
    if (n.bots[e].hp) {
      n.target = e;
      break;
    }
  }
}
function reloadGun(n) {
  !n.over && !n.loading && n.ammo < n.gun.capacity && (n.loading = n.gun.load);
}
function shootGun(n) {
  if (n.over || n.cover || n.wait > 0 || n.loading) return !1;
  if (!n.ammo) return (reloadGun(n), !1);
  (n.ammo--, n.shots++, (n.wait = n.gun.delay));
  let t = n.bots[n.target];
  return (
    (t.hit = 0.24),
    (t.hp = Math.max(0, t.hp - n.gun.damage)),
    t.hp || (n.bots.some((e) => e.hp) ? nextTarget(n) : (n.over = "Kazandın")),
    !0
  );
}
function stepRange(n, t) {
  ((n.time += t), (n.wait = Math.max(0, n.wait - t)), (n.hurt = Math.max(0, n.hurt - t)));
  for (let e of n.bots)
    ((e.flash = Math.max(0, e.flash - t)),
      (e.hit = Math.max(0, e.hit - t)),
      e.hp || (e.fall = Math.min(1, e.fall + t * 2.5)));
  if (
    !n.over &&
    (n.loading && ((n.loading = Math.max(0, n.loading - t)), n.loading || (n.ammo = n.gun.capacity)),
    (n.attack -= t),
    !n.bots[n.foe].hp || n.attack <= 0)
  ) {
    n.bots[n.foe].hp &&
      ((n.bots[n.foe].flash = 0.2), n.cover || ((n.hp -= 25), (n.hurt = 0.28), n.hp || (n.over = "Tur bitti")));
    do n.foe = (n.foe + 1) % 3;
    while (!n.bots[n.foe].hp);
    n.attack = 1.85;
  }
}
var MODELS = MODEL_DATA.map(([n, t, e, i]) => {
  let r = new BufferGeometry();
  return (
    r.setAttribute(
      "position",
      new Float32BufferAttribute(
        e.map((s) => s * 0.001),
        3,
      ),
    ),
    r.setIndex(i),
    r.computeVertexNormals(),
    { name: n, color: t, geo: r }
  );
});
function addModel(n, t) {
  for (let { name: e, color: i, geo: r } of MODELS)
    if (e === t) {
      let s = new Mesh(r);
      ((s.userData.c = i), n.add(s));
    }
}
function makeChain(n) {
  let i = Math.PI * 0.105,
    r = 2 * (0.6 + i),
    s = 66,
    o = new InstancedMesh(
      new BoxGeometry(0.018, 0.013, (r / s) * 0.91),
      new MeshStandardMaterial({ metalness: 0.4, roughness: 0.55 }),
      s,
    ),
    a = new Object3D();
  for (let h = 0; h < s; h++) o.setColorAt(h, new Color(h % 2 ? 15974503 : 5524035));
  ((o.frustumCulled = !1), n.add(o));
  let l = 0;
  function c(h, u) {
    l = (l + (h * 0.105) / 0.325) % r;
    for (let f = 0; f < s; f++) {
      let p = (r + (f * r) / s + l) % r,
        g = 0,
        x = 0,
        m = 0.105;
      (p < 0.6
        ? (x = 0.6 - p)
        : p < 0.6 + i
          ? ((g = (p - 0.6) / 0.105), (m = 0.105 * Math.cos(g)), (x = -0.105 * Math.sin(g)))
          : p < 2 * 0.6 + i
            ? ((g = Math.PI), (m = -0.105), (x = p - 0.6 - i))
            : ((g = Math.PI + (p - 2 * 0.6 - i) / 0.105), (m = 0.105 * Math.cos(g)), (x = 0.6 - 0.105 * Math.sin(g))),
        a.position.set(-0.11, 0.325 + m + u * Math.min(1, Math.max(0, x / 0.6)), 0.083 + x),
        (a.rotation.x = -g),
        a.updateMatrix(),
        o.setMatrixAt(f, a.matrix));
    }
    o.instanceMatrix.needsUpdate = !0;
  }
  return (c(0, 0), c);
}
function suspension(n, t, e, i) {
  let r = i ? 15 : 19,
    s = Math.max(1, Math.ceil(e * 120)),
    o = Math.min(e, 0.15) / s,
    a = Math.min(0.043, Math.max(-0.062, t * (i ? 1.12 : 0.86)));
  for (let l = 0; l < s; l++) ((n.rate += o * ((a - n.dive) * r ** 2 - 1.42 * r * n.rate)), (n.dive += n.rate * o));
  return n.dive;
}
function pitchHeight(n, t, e) {
  return (n + t * Math.sin(e)) / Math.cos(e);
}
/** 0 koşu, 1 tam depar */
function sprintOf(v) {
  return Math.min(1, Math.max(0, (Math.abs(v) - 6) / 3));
}
function strideRate(n) {
  return (2 * Math.PI * n) / (1.28 + Math.min(6, Math.abs(n)) * 0.245 + Math.max(0, Math.min(10, Math.abs(n)) - 6) * 0.35);
}
function gait(n, t, e = 0, i = 1) {
  let r = Math.abs(t),
    s = Math.min(1, r / 1.1),
    o = Math.min(1, Math.max(0, (r - 1.7) / 4.3)),
    // depar: yalnızca bizim hızımızda; adım açılır, diz ve dirsek yükselir
    d = sprintOf(r),
    a = Math.sin(n) * s,
    l = a * (0.44 + 0.28 * o + 0.17 * d),
    c = Math.max(0, Math.cos(n)) ** 1.6 * s * (0.62 + 0.88 * o + 0.3 * d);
  return {
    thigh: l * i + c * 0.51,
    knee: -c,
    sideways: l * 0.72 * e,
    shoulder: -l * (0.83 + 0.3 * d) * i - o * 0.36,
    elbow: 0.11 + s * (0.18 + o * 0.79 + d * 0.42) - l * 0.16 * i,
    lift: o,
    amp: s,
    swing: a,
  };
}
function mergeGeometries(n, t = !1) {
  let e = n[0].index !== null,
    i = new Set(Object.keys(n[0].attributes)),
    r = new Set(Object.keys(n[0].morphAttributes)),
    s = {},
    o = {},
    a = n[0].morphTargetsRelative,
    l = new BufferGeometry(),
    c = 0;
  for (let h = 0; h < n.length; ++h) {
    let u = n[h],
      f = 0;
    if (e !== (u.index !== null))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            h +
            ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.",
        ),
        null
      );
    for (let p in u.attributes) {
      if (!i.has(p))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              h +
              '. All geometries must have compatible attributes; make sure "' +
              p +
              '" attribute exists among all geometries, or in none of them.',
          ),
          null
        );
      (s[p] === void 0 && (s[p] = []), s[p].push(u.attributes[p]), f++);
    }
    if (f !== i.size)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            h +
            ". Make sure all geometries have the same number of attributes.",
        ),
        null
      );
    if (a !== u.morphTargetsRelative)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            h +
            ". .morphTargetsRelative must be consistent throughout all geometries.",
        ),
        null
      );
    for (let p in u.morphAttributes) {
      if (!r.has(p))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              h +
              ".  .morphAttributes must be consistent throughout all geometries.",
          ),
          null
        );
      (o[p] === void 0 && (o[p] = []), o[p].push(u.morphAttributes[p]));
    }
    if (t) {
      let p;
      if (e) p = u.index.count;
      else if (u.attributes.position !== void 0) p = u.attributes.position.count;
      else
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              h +
              ". The geometry must have either an index or a position attribute",
          ),
          null
        );
      (l.addGroup(c, p, h), (c += p));
    }
  }
  if (e) {
    let h = 0,
      u = [];
    for (let f = 0; f < n.length; ++f) {
      let p = n[f].index;
      for (let g = 0; g < p.count; ++g) u.push(p.getX(g) + h);
      h += n[f].attributes.position.count;
    }
    l.setIndex(u);
  }
  for (let h in s) {
    let u = mergeAttributes(s[h]);
    if (!u)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + h + " attribute.",
        ),
        null
      );
    l.setAttribute(h, u);
  }
  for (let h in o) {
    let u = o[h][0].length;
    if (u === 0) break;
    ((l.morphAttributes = l.morphAttributes || {}), (l.morphAttributes[h] = []));
    for (let f = 0; f < u; ++f) {
      let p = [];
      for (let x = 0; x < o[h].length; ++x) p.push(o[h][x][f]);
      let g = mergeAttributes(p);
      if (!g)
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + h + " morphAttribute.",
          ),
          null
        );
      l.morphAttributes[h].push(g);
    }
  }
  return l;
}
function mergeAttributes(n) {
  let t,
    e,
    i,
    r = -1,
    s = 0;
  for (let c = 0; c < n.length; ++c) {
    let h = n[c];
    if ((t === void 0 && (t = h.array.constructor), t !== h.array.constructor))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.",
        ),
        null
      );
    if ((e === void 0 && (e = h.itemSize), e !== h.itemSize))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.",
        ),
        null
      );
    if ((i === void 0 && (i = h.normalized), i !== h.normalized))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.",
        ),
        null
      );
    if ((r === -1 && (r = h.gpuType), r !== h.gpuType))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.",
        ),
        null
      );
    s += h.count * e;
  }
  let o = new t(s),
    a = new BufferAttribute(o, e, i),
    l = 0;
  for (let c = 0; c < n.length; ++c) {
    let h = n[c];
    if (h.isInterleavedBufferAttribute) {
      let u = l / e;
      for (let f = 0, p = h.count; f < p; f++)
        for (let g = 0; g < e; g++) {
          let x = h.getComponent(f, g);
          a.setComponent(f + u, g, x);
        }
    } else o.set(h.array, l);
    l += h.count * e;
  }
  return (r !== void 0 && (a.gpuType = r), a);
}
var images = {},
  imagesReady = Promise.all(
    Object.entries({
      skin: "doku",
      paving: "yer",
      cloth: "kumas",
      tree: "agac",
      hills: "tepeler",
      facade: "cephe",
      shops: "dukkan",
    }).map(async ([n, t]) => {
      let e = new Image();
      ((e.src = await picture(t)), await e.decode(), (images[n] = e));
    }),
  ),
  texCache = new Map();
function tex(n, t = 0, e = 1, i = 0, r = 1) {
  let s = [n, i, t, r, e].join();
  if (texCache.has(s)) return texCache.get(s);
  let o = images[n],
    a = o;
  if (r !== 1 || e !== 1) {
    let c = document.createElement("canvas");
    ((c.width = Math.round(o.width * r)), (c.height = Math.round(o.height * e)), (a = c));
  }
  let l = new Texture(a);
  if (a !== o) drawOn(l, (c) => c.drawImage(o, i * o.width, t * o.height, a.width, a.height, 0, 0, a.width, a.height));
  return ((l.colorSpace = SRGBColorSpace), (l.anisotropy = 4), (l.needsUpdate = !0), texCache.set(s, l), l);
}
function makeSky(n) {
  let t = tex("hills");
  t.wrapS = MirroredRepeatWrapping;
  let e = new Mesh(
    new SphereGeometry(268, 32, 20),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: !1,
      uniforms: { night: { value: 0 }, rain: { value: 0 }, time: look.time, flash: look.flash, mountains: { value: t } },
      vertexShader:
        "varying vec3 pos; void main(){pos=position;gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww;}",
      fragmentShader: `varying vec3 pos; uniform sampler2D mountains; uniform float night,rain,time,flash;
 float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
 void main(){
 vec3 d=normalize(pos);
 float u=atan(d.x,-d.z)/3.14159265+.292;
 float v=.402+asin(d.y)*1.54;
 vec3 c=textureLod(mountains,vec2(u,clamp(v,.08,.997)),0.).rgb; // tam güneyde açı başa sarar: kademeli doku orada çizgi bırakırdı
 c=mix(c,vec3(.82,.77,.69),.13+.29*(1.-smoothstep(.42,.77,v)));
 c=mix(c,vec3(.19,.43,.78),smoothstep(.89,1.42,v));
 // bulutlar
 float cover=mix(.55,.12,rain),cloud=0.;
 if(d.y>.05){
  vec2 q=d.xz/(d.y+.16)*1.25+vec2(time*.011,time*.004);
  float k=.5*n2(q)+.27*n2(q*2.1+3.)+.15*n2(q*4.3+9.)+.08*n2(q*8.9);
  cloud=smoothstep(cover,cover+.25,k)*smoothstep(.05,.24,d.y);
  vec3 body=mix(vec3(1.02,1.,.98),vec3(.66,.7,.77),smoothstep(cover+.12,cover+.42,k));
  body=mix(body,vec3(.3,.33,.37)*(.7+.75*k),rain);
  c=mix(c,body,cloud*mix(.7,.98,rain));
 }
 c=mix(c,vec3(.36,.39,.42),rain*(.86-.5*smoothstep(.05,.5,d.y)));
 // gün batımı ve gün doğumu
 float low=4.*night*(1.-night);
 float west=pow(max(0.,dot(normalize(vec3(d.x,0.,d.z)),vec3(-.83,0.,.56)))*.5+.5,2.);
 vec3 warm=mix(vec3(1.,.42,.13),vec3(.42,.2,.34),smoothstep(.03,.42,d.y));
 c=mix(c,warm*(.35+.65*west),low*(1.-.8*rain)*(.35+.45*west)*(1.-smoothstep(.2,.85,d.y)));
 vec3 deep=mix(vec3(.058,.068,.152),vec3(.004,.009,.04),smoothstep(.12,.52,d.y));
 float moon=1.-smoothstep(.029,.032,distance(d,normalize(vec3(.31,.32,-1.))));
 float halo=exp(-9.*distance(d,normalize(vec3(.31,.32,-1.))));
 vec2 cell=floor(vec2(u*640.,d.y*196.));
 float star=step(.998,fract(sin(dot(cell,vec2(3.813,16.27)))*4375.31))*smoothstep(.18,.35,d.y);
 float open=(1.-cloud*.9)*(1.-rain);
 c=mix(c,c*.055+deep*smoothstep(.25,.85,v)+vec3(.84,.89,1.)*(moon*open+star*.36*open+halo*.12*(1.-rain)),night);
 c+=vec3(.55,.62,.8)*flash*(.35+.65*cloud);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  e.frustumCulled = !1;
  return ((e.renderOrder = 10), n.add(e), e);
}
/** Yolun ve kaldırımın dokusu: köprü ve karşı yaka da aynı ölçekle döşenir. */
var roadUv = (x, z) => [(x + 187) / 374, (176 - z) / 362],
  walkUv = (x, z) => [x / 44, z / 44];
function makeGround(n) {
  let t = tex("paving", 0.003, 0.494);
  ((t.wrapS = t.wrapT = RepeatWrapping), t.repeat.set(38, 72));
  let e = new Mesh(new PlaneGeometry(374, 362).translate(0, 5, 0), groundLook(new MeshLambertMaterial({ map: t, color: 13815505 }), !0));
  ((e.rotation.x = -Math.PI / 2), (e.receiveShadow = !0), n.add(e));
  {
    // karşı yakanın yolları
    let a = 2 * MIDSEA - QUAY,
      b = WOODS,
      q = new PlaneGeometry(374, b - a).rotateX(-Math.PI / 2).translate(0, 0, (a + b) / 2),
      over = new Mesh(q, e.material);
    for (let k = 0; k < 4; k++) q.attributes.uv.setXY(k, ...roadUv(q.attributes.position.getX(k), q.attributes.position.getZ(k)));
    ((over.receiveShadow = !0), n.add(over));
    // Yenişehir'in yolları
    let w = new PlaneGeometry(2 * CITY.half + 2, CITY.z1 - CITY.z0).rotateX(-Math.PI / 2).translate(0, 0, (CITY.z0 + CITY.z1) / 2),
      young = new Mesh(w, e.material);
    for (let k = 0; k < 4; k++) w.attributes.uv.setXY(k, ...roadUv(w.attributes.position.getX(k), w.attributes.position.getZ(k)));
    ((young.receiveShadow = !0), n.add(young));
  }
  let i = tex("paving", 0.502, 0.496);
  ((i.wrapS = i.wrapT = RepeatWrapping), i.repeat.set(7, 14));
  let r = groundLook(new MeshLambertMaterial({ map: i, color: 16316144 }), !1),
    s = new PlaneGeometry(42, 42),
    o = new Map(),
    a = document.createElement("canvas");
  ((a.width = images.facade.width), (a.height = images.facade.height * 2));
  let c = drawOn(new CanvasTexture(a), (l) => (l.drawImage(images.facade, 0, 0), l.drawImage(images.shops, 0, a.height / 2, a.width, a.height / 2)));
  ((c.colorSpace = SRGBColorSpace), (c.anisotropy = 4));
  let h = facadeLook(new MeshLambertMaterial({ map: c, vertexColors: !0 })),
    u = treeLook(new MeshLambertMaterial({ map: tex("tree"), side: DoubleSide, alphaTest: 0.53, color: 12700080 }));
  u.shadowSide = DoubleSide;
  let f = tex("facade", 0.001, 0.748);
  ((f.wrapS = RepeatWrapping), (f.repeat.x = 3));
  let p = facadeLook(new MeshLambertMaterial({ map: f, color: 16248544 }), !0),
    g = new BoxGeometry(38, 10, 38).translate(0, 5, 0),
    lid = new BoxGeometry(38.6, 0.5, 38.6).translate(0, 10.1, 0),
    lidMat = new MeshLambertMaterial({ color: 11818038 }),
    x = new Map();
  return {
    roadMat: e.material,
    walkMat: r,
    /** Uzaktaki adalar: bir yakanın bütün blokları iki çizimde. hide(i, on): ayrıntılısı görünen adanın kabası çekilir. */
    distant(list) {
      let parts = [new InstancedMesh(g, p, list.length), new InstancedMesh(lid, lidMat, list.length)],
        q = new Object3D(),
        state = [],
        hide = (k, on) => {
          if (state[k] === on) return;
          state[k] = on;
          q.position.set(list[k][0] + 19, 0, list[k][1] + 19);
          q.scale.set(on ? 0 : 1, on ? 0 : 0.93 + 0.09 * ((k * 5) % 3), on ? 0 : 1);
          q.updateMatrix();
          for (let m of parts) (m.setMatrixAt(k, q.matrix), (m.instanceMatrix.needsUpdate = !0));
        };
      for (let m of parts) ((m.frustumCulled = !1), n.add(m));
      list.forEach((_, k) => hide(k, !1));
      return { hide, see: (on) => parts.forEach((m) => (m.visible = on)) };
    },
    sidewalk(m, d, M) {
      let y = new Mesh(s, r);
      (y.position.set(d, 0.122, M), (y.rotation.x = -Math.PI / 2), (y.receiveShadow = !0), m.add(y));
    },
    plane(m, d, M, y, _, T, E, w = 16777215) {
      let R = new PlaneGeometry(12.628, T),
        v = R.attributes.uv,
        b = [];
      for (let P = 0; P < 4; P++) {
        v.setXY(P, 0.003 + 0.994 * v.getX(P), 1 - (E + 1) * 0.125 + 0.002 + v.getY(P) * 0.121);
        let B = new Color(w).multiplyScalar(P < 2 ? 0.92 : 0.84);
        b.push(...B.toArray());
      }
      (R.setAttribute("color", new Float32BufferAttribute(b, 3)),
        R.rotateY(y),
        R.translate(d + 0.05 * Math.sin(y), _, M + 0.05 * Math.cos(y)),
        o.has(m) || o.set(m, []),
        o.get(m).push(R));
    },
    tree(m, d, M, y, _) {
      let T = x.get(m) || [],
        E = y * (0.75 + 0.19 * _);
      for (let w = 0; w < 2; w++) {
        let R = new PlaneGeometry(E, y);
        (R.translate(0.027 * E, y / 2, 0),
          R.rotateY((_ * Math.PI) / 2 + (w * Math.PI) / 2),
          R.translate(d, 0.08, M),
          T.push(R));
      }
      x.set(m, T);
    },
    finish() {
      for (let [m, d] of o) {
        let M = new Mesh(mergeGeometries(d), h);
        ((M.receiveShadow = !0), m.add(M));
      }
      for (let [m, d] of x) {
        let M = new Mesh(mergeGeometries(d), u);
        ((M.castShadow = !0), (M.receiveShadow = !1), m.add(M));
      }
      (x.clear(), o.clear());
    },
  };
}
var skinCache = new Map();
function skinMaterial(n) {
  if (skinCache.has(n)) return skinCache.get(n);
  let t = new MeshStandardMaterial({ map: tex("skin"), vertexColors: !0, roughness: 0.81 });
  return (
    (t.onBeforeCompile = (e) => {
      ((e.vertexShader =
        `attribute float coverage; varying float blendSkin;
` +
        e.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
blendSkin=coverage;`,
        )),
        (e.fragmentShader =
          `varying float blendSkin;
` +
          e.fragmentShader.replace("#include <map_fragment>", "").replace(
            "#include <color_fragment>",
            `#include <color_fragment>
 diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vMapUv,-0.6).rgb,blendSkin);`,
          )));
    }),
    personLook(t),
    skinCache.set(n, t),
    t
  );
}
var gauss = (n) => Math.exp(-n * n),
  clamp01 = (n) => Math.min(1, Math.max(0, n)),
  FACE_PROFILE = [
    [-135, 7, 12, -64],
    [-128, 37, 40, -53],
    [-113, 62, 64, -36],
    [-85, 80, 82, -15],
    [-57, 88, 99, 0],
    [-22, 94, 111, 8],
    [0, 93, 113, 13],
    [26, 92, 118, 11],
    [65, 93, 114, 14],
    [89, 87, 103, 17],
    [116, 66, 83, 18],
    [135, 38, 48, 16],
    [143, 1, 1, 15],
  ];
function headGeometry(n, t, e, hair) {
  let i = n % 6,
    r = e ? 44 : 84,
    s = e ? 32 : 62,
    o = [],
    a = [],
    l = [],
    c = [],
    h = [],
    u = new Color(hair || (i === 4 ? 5583136 : 1578007));
  for (let g = 0; g <= s; g++) {
    let x = -135 + (278 * g) / s,
      m = FACE_PROFILE.findIndex((w, R) => R && w[0] >= x),
      d = FACE_PROFILE[m - 1],
      M = FACE_PROFILE[m],
      y = (x - d[0]) / (M[0] - d[0]),
      [, _, T, E] = d.map((w, R) => w + (M[R] - w) * y);
    for (let w = 0; w <= r; w++) {
      let R = (w / r - 0.5) * 2 * Math.PI,
        v = Math.cos(R),
        b = _ * Math.sin(R),
        P = Math.abs(b),
        B = E - T * v;
      if (v > 0) {
        let Z = gauss(b / 13) * gauss((x + 17) / 32),
          dt = gauss(b / 14) * gauss((x + 38) / 13);
        B -=
          (17 * Z +
            (i === 1 ? 14 : 23) * dt +
            8 * gauss((P - 13) / 7) * gauss((x + 45) / 7) +
            7 * gauss((P - 36) / 29) * gauss((x - 19) / 11) -
            8 * gauss((P - 35) / 22) * gauss(x / 12) +
            6 * gauss((P - 49) / 24) * gauss((x + 26) / 19) +
            8 * gauss(b / 42) * gauss((x + 73) / 18) +
            5 * gauss(b / 27) * gauss((x + 111) / 13)) *
          clamp01(v * 3);
      }
      o.push(b / 1e3, x / 1e3, B / 1e3);
      let L = 0.286 - x * (i === 1 ? 0.0064 : 0.0069),
        D = 0.5 + R * 0.55;
      a.push(((i % 3) + 0.012 + 0.976 * clamp01(D)) / 3, 1 - (Math.floor(i / 3) + 0.01 + 0.98 * clamp01(L)) / 2);
      (c.push(clamp01((1.27 - Math.abs(R)) * 3.7) * clamp01((76 - x) / 29) * clamp01((x + 131) / 25)));
      let k = 26 + 42 * v + 9 * clamp01((v - 0.44) * 6) + 2 * Math.sin(R * 27),
        V = clamp01((x - k + 19) / 39) * 0.75 + 0.25 * clamp01((x - k + 2) / 5);
      new Color(t)
        .lerp(u, V)
        .multiplyScalar(0.83 + 0.17 * clamp01((x + 128) / 45))
        .toArray(l, l.length);
      let K = g * (r + 1) + w;
      w < r && g < s && h.push(K, K + r + 1, K + 1, K + 1, K + r + 1, K + r + 2);
    }
  }
  let f = new BufferGeometry();
  for (let [g, x, m] of [
    ["position", o, 3],
    ["color", l, 3],
    ["uv", a, 2],
    ["coverage", c, 1],
  ])
    f.setAttribute(g, new Float32BufferAttribute(x, m));
  (f.setIndex(h), f.computeVertexNormals());
  let p = new Mesh(f, skinMaterial(i));
  return ((p.castShadow = !0), p);
}
// Yaşını almış dükkân sahiplerinin saçı: fırıncı Hasan, Ali ve Orhan
var KEEPER_HAIR = { 4: 0xb8b3aa, 6: 0x8b857c, 8: 0x5a5753 };
/** Konuşurken açılan ağız: dudakların arasında, kapalıyken görünmeyen koyu bir oyuk. */
var mouthParts;
function addMouth(head, { x, y, z, w }) {
  mouthParts ??= [new SphereGeometry(1, 12, 8), new MeshBasicMaterial({ color: 0x2b0c0d }), new MeshBasicMaterial({ color: 0xe9e2d6 })];
  let [ball, dark, white] = mouthParts,
    m = new Group(),
    hole = new Mesh(ball, dark),
    teeth = new Mesh(ball, white);
  hole.userData.noShadow = teeth.userData.noShadow = !0;
  (m.add(hole, teeth), m.position.set(x, y, z), (m.visible = !1), head.add(m));
  return (k) => {
    if (!(m.visible = k > 0.06)) return;
    hole.scale.set(w * (0.92 - 0.2 * k), 0.003 + 0.0115 * k, 0.0045);
    teeth.scale.set(w * 0.62, 0.0028, 0.0052);
    teeth.position.y = 0.0016 + 0.007 * k;
    teeth.visible = k > 0.35;
  };
}
/** Yüz geometrisinde verilen yükseklikte burnun altındaki en öndeki nokta. */
function faceFront(geo, y) {
  let p = geo.attributes.position,
    best = 1e9,
    z = 0;
  for (let i = 0; i < p.count; i++) {
    let d = Math.abs(p.getX(i)) * 2 + Math.abs(p.getY(i) - y);
    p.getZ(i) < 0 && d < best && ((best = d), (z = p.getZ(i)));
  }
  return z;
}
var clothMat;
function clothMaterial() {
  return (
    clothMat ||
      ((clothMat = new MeshLambertMaterial({ map: tex("cloth"), vertexColors: !0 })),
      (clothMat.onBeforeCompile = (n) => {
        n.fragmentShader = n.fragmentShader.replace(
          "#include <map_fragment>",
          `
    if(vMapUv.x>=0.0){
      vec3 cotton=texture2D(map,vMapUv).rgb;
      float light=dot(cotton,vec3(.21,.72,.07));
      if(vMapUv.y<.5 && vMapUv.x>.5)diffuseColor.rgb*=cotton*1.85;
      else diffuseColor.rgb*=min(vec3(1.35),vec3(light*6.7));
    }`,
        );
      }),
      personLook(clothMat, !0)),
    clothMat
  );
}
function loft(n, t = "coat", e = 16) {
  let i = [],
    r = [],
    s = [];
  for (let a = 0; a < n.length; a++) {
    let [l, c, h, u = 0] = n[a],
      f = (l - n[0][0]) / (n.at(-1)[0] - n[0][0]);
    for (let p = 0; p <= e; p++) {
      let g = (p / e) * 2 * Math.PI - Math.PI / 2,
        x =
          t === "tank"
            ? 0
            : Math.sin(Math.PI * f) *
              (t === "coat" ? 0.026 : 0.041) *
              Math.sin(5 * g + 9 * f) *
              Math.cos(3 * g - 12 * f);
      i.push(c * (1 + x) * Math.sin(g), l, u + h * (1 + x) * Math.cos(g));
      let m = p > e / 2;
      if (
        (t === "coat"
          ? r.push((m ? 0.5 : 0) + 0.012 + 0.476 * (m ? (2 * p) / e - 1 : (2 * p) / e), 0.506 + 0.486 * f)
          : r.push((t === "leg" ? 0.5 : 0) + 0.01 + (0.48 * p) / e, 0.01 + 0.48 * f),
        p && a)
      ) {
        let d = a * (e + 1) + p;
        s.push(d - e - 2, d - e - 1, d, d - e - 2, d, d - 1);
      }
    }
  }
  let o = new BufferGeometry();
  return (
    o.setIndex(s),
    o.setAttribute("position", new Float32BufferAttribute(i, 3)),
    o.setAttribute("uv", new Float32BufferAttribute(r, 2)),
    o.computeVertexNormals(),
    o
  );
}
var torsoGeometry = loft([
  [-0.015, 0.181, 0.129],
  [0.007, 0.188, 0.14],
  [0.045, 0.191, 0.146],
  [0.063, 0.204, 0.153],
  [0.082, 0.201, 0.145],
  [0.13, 0.192, 0.136],
  [0.24, 0.183, 0.13],
  [0.365, 0.208, 0.143],
  [0.48, 0.222, 0.139],
  [0.54, 0.214, 0.129],
  [0.576, 0.176, 0.112],
  [0.605, 0.102, 0.093],
  [0.61, 0.06, 0.066],
]);
function limb(n, t, e, i, r, s, o = !1) {
  let a = new Vector3(...t),
    l = new Vector3(...e).sub(a),
    c = loft(
      [
        [-0.04, i * 0.65, i * 0.65],
        [0, i, i],
        [0.19, i * 1.04, i],
        [0.54, (i + r) * 0.51, (i + r) * 0.52],
        [0.75, r * 1.08, r * 1.12],
        [0.81, r * 0.96, r],
        [0.86, r * 1.09, r * 1.08],
        [0.94, r, r],
        [1.01, r * 0.91, r * 0.95],
        [1.035, 0.003, 0.003],
      ],
      o ? "leg" : "arm",
      10,
    ),
    h = new Mesh(c);
  ((h.userData = { fabric: !0, c: s }),
    h.position.copy(a),
    (h.scale.y = l.length()),
    h.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), l.normalize()),
    n.add(h));
}
var tmpNormal = new Vector3();
function roundedUV(n, t, e, i, r, s) {
  let o = (2 * Math.PI * r) / 4,
    a = Math.max(s - 2 * r, 0),
    l = Math.PI / 4;
  (tmpNormal.copy(t), (tmpNormal[i] = 0), tmpNormal.normalize());
  let c = (0.5 * o) / (o + a),
    h = 1 - tmpNormal.angleTo(n) / l;
  return Math.sign(tmpNormal[e]) === 1 ? h * c : a / (o + a) + c + c * (1 - h);
}
var RoundedBox = class n extends BoxGeometry {
  constructor(t = 1, e = 1, i = 1, r = 2, s = 0.1) {
    let o = r * 2 + 1;
    if (
      ((s = Math.min(t / 2, e / 2, i / 2, s)),
      super(1, 1, 1, o, o, o),
      (this.type = "RoundedBoxGeometry"),
      (this.parameters = { width: t, height: e, depth: i, segments: r, radius: s }),
      o === 1)
    )
      return;
    let a = this.toNonIndexed();
    ((this.index = null),
      (this.attributes.position = a.attributes.position),
      (this.attributes.normal = a.attributes.normal),
      (this.attributes.uv = a.attributes.uv));
    let l = new Vector3(),
      c = new Vector3(),
      h = new Vector3(t, e, i).divideScalar(2).subScalar(s),
      u = this.attributes.position.array,
      f = this.attributes.normal.array,
      p = this.attributes.uv.array,
      g = u.length / 6,
      x = new Vector3(),
      m = 0.5 / o;
    for (let d = 0, M = 0; d < u.length; d += 3, M += 2)
      switch (
        (l.fromArray(u, d),
        c.copy(l),
        (c.x -= Math.sign(c.x) * m),
        (c.y -= Math.sign(c.y) * m),
        (c.z -= Math.sign(c.z) * m),
        c.normalize(),
        (u[d + 0] = h.x * Math.sign(l.x) + c.x * s),
        (u[d + 1] = h.y * Math.sign(l.y) + c.y * s),
        (u[d + 2] = h.z * Math.sign(l.z) + c.z * s),
        (f[d + 0] = c.x),
        (f[d + 1] = c.y),
        (f[d + 2] = c.z),
        Math.floor(d / g))
      ) {
        case 0:
          (x.set(1, 0, 0),
            (p[M + 0] = roundedUV(x, c, "z", "y", s, i)),
            (p[M + 1] = 1 - roundedUV(x, c, "y", "z", s, e)));
          break;
        case 1:
          (x.set(-1, 0, 0),
            (p[M + 0] = 1 - roundedUV(x, c, "z", "y", s, i)),
            (p[M + 1] = 1 - roundedUV(x, c, "y", "z", s, e)));
          break;
        case 2:
          (x.set(0, 1, 0),
            (p[M + 0] = 1 - roundedUV(x, c, "x", "z", s, t)),
            (p[M + 1] = roundedUV(x, c, "z", "x", s, i)));
          break;
        case 3:
          (x.set(0, -1, 0),
            (p[M + 0] = 1 - roundedUV(x, c, "x", "z", s, t)),
            (p[M + 1] = 1 - roundedUV(x, c, "z", "x", s, i)));
          break;
        case 4:
          (x.set(0, 0, 1),
            (p[M + 0] = 1 - roundedUV(x, c, "x", "y", s, t)),
            (p[M + 1] = 1 - roundedUV(x, c, "y", "x", s, e)));
          break;
        case 5:
          (x.set(0, 0, -1),
            (p[M + 0] = roundedUV(x, c, "x", "y", s, t)),
            (p[M + 1] = 1 - roundedUV(x, c, "y", "x", s, e)));
          break;
      }
  }
  static fromJSON(t) {
    return new n(t.width, t.height, t.depth, t.segments, t.radius);
  }
};
var PI = Math.PI,
  unitBox = new BoxGeometry(),
  unitBall = new SphereGeometry(1, 10, 8),
  unitRod = new CylinderGeometry(1, 1, 1, 7),
  roundedCache = new Map(),
  vertexMat = new MeshLambertMaterial({ vertexColors: !0 }),
  glowMat = new MeshBasicMaterial({ color: 16725530 });
function group(n, t = 0, e = 0, i = 0) {
  let r = new Group();
  return (n.add(r), r.position.set(t, e, i), r);
}
function part(n, t, e, i, r, s, o = 1, a = 1, l = 1) {
  let c = new Mesh(t, vertexMat);
  return ((c.userData.c = e), c.position.set(i, r, s), c.scale.set(o, a, l), n.add(c), c);
}
var box = (n, t, e, i, r, s, o, a) => part(n, unitBox, t, e, i, r, s, o, a),
  ball = (n, t, e, i, r, s, o, a) => part(n, unitBall, t, e, i, r, s, o, a);
function rbox(n, t, e, i, r, s, o, a) {
  let l = [s, o, a].join();
  return (
    roundedCache.has(l) || roundedCache.set(l, new RoundedBox(s, o, a, 1, Math.min(s, o, a) * 0.28)),
    part(n, roundedCache.get(l), t, e, i, r)
  );
}
function rod(n, t, e, i, r) {
  let s = new Vector3(...e),
    o = new Vector3(...i),
    a = part(n, unitRod, t, ...s.clone().lerp(o, 0.5).toArray(), r, s.distanceTo(o), r);
  return (a.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), o.sub(s).normalize()), a);
}
/**
 * Parçaları tek gövdede birleştirir: konum, normal ve renk doğrudan son dizilere yazılır.
 * Oyun sürerken yeni biri belirdiğinde görüntü takılmasın diye ara kopya çıkarılmaz.
 */
var bakeMat = new Matrix4(),
  bakeNormal = new Matrix3(),
  bakeColor = new Color(),
  bakeFade = new Color();
function bake(n, shadow = !0) {
  let parts = [],
    V = 0,
    I = 0,
    fabric = n.children.some((a) => a.userData.fabric);
  n.updateWorldMatrix(!0, !0);
  let inv = n.matrixWorld.clone().invert();
  n.traverse((a) => {
    if (!a.isMesh) return;
    let g = a.geometry,
      c = g.attributes.position.count;
    (parts.push(a), (V += c), (I += g.index ? g.index.count : c));
  });
  let pos = new Float32Array(V * 3),
    nor = new Int8Array(V * 3),
    col = new Uint8Array(V * 3),
    uv = fabric ? new Float32Array(V * 2).fill(-1) : null,
    idx = V > 65535 ? new Uint32Array(I) : new Uint16Array(I),
    v = 0,
    k = 0;
  for (let a of parts) {
    let g = a.geometry,
      P = g.attributes.position.array,
      N = g.attributes.normal.array,
      c = g.attributes.position.count,
      m = bakeMat.multiplyMatrices(inv, a.matrixWorld).elements,
      q = bakeNormal.getNormalMatrix(bakeMat).elements,
      { c: tint, fade } = a.userData;
    tint === void 0 ? bakeColor.setRGB(1, 1, 1) : bakeColor.set(tint);
    let r = Math.min(255, Math.round(255 * bakeColor.r)),
      gr = Math.min(255, Math.round(255 * bakeColor.g)),
      b = Math.min(255, Math.round(255 * bakeColor.b));
    for (let i = 0, o = v * 3, f = 0; i < c; i++, o += 3, f += 3) {
      let x = P[f],
        y = P[f + 1],
        z = P[f + 2];
      pos[o] = m[0] * x + m[4] * y + m[8] * z + m[12];
      pos[o + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
      pos[o + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
      let X = N[f],
        Y = N[f + 1],
        Z = N[f + 2],
        nx = q[0] * X + q[3] * Y + q[6] * Z,
        ny = q[1] * X + q[4] * Y + q[7] * Z,
        nz = q[2] * X + q[5] * Y + q[8] * Z,
        L = 127 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      nor[o] = Math.round(nx * L);
      nor[o + 1] = Math.round(ny * L);
      nor[o + 2] = Math.round(nz * L);
      if (fade) {
        bakeFade.set(fade).lerp(bakeColor, Math.min(1, y * 12));
        col[o] = Math.min(255, Math.round(255 * bakeFade.r));
        col[o + 1] = Math.min(255, Math.round(255 * bakeFade.g));
        col[o + 2] = Math.min(255, Math.round(255 * bakeFade.b));
      } else {
        col[o] = r;
        col[o + 1] = gr;
        col[o + 2] = b;
      }
    }
    if (uv && a.userData.fabric) uv.set(g.attributes.uv.array, v * 2);
    if (g.index) for (let J = g.index.array, i = 0; i < J.length; i++) idx[k++] = J[i] + v;
    else for (let i = 0; i < c; i++) idx[k++] = i + v;
    v += c;
  }
  n.clear();
  let s = new BufferGeometry();
  s.setIndex(new BufferAttribute(idx, 1));
  s.setAttribute("position", new BufferAttribute(pos, 3));
  s.setAttribute("normal", new BufferAttribute(nor, 3, !0));
  uv && s.setAttribute("uv", new BufferAttribute(uv, 2));
  s.setAttribute("color", new BufferAttribute(col, 3, !0));
  let o = new Mesh(s, fabric ? clothMaterial() : vertexMat);
  return (n.add(o), (o.castShadow = shadow), (o.receiveShadow = !0), n);
}
var DARK = 1381658,
  STEEL = 11187129,
  GREY = 6449010;
// Saç, jop, telefon: kumaş dokusu olmayan parçalar
var gearMat = personLook(new MeshLambertMaterial({ vertexColors: !0 })),
  tinyBall = new SphereGeometry(1, 6, 4);
// Üniformadaki yazı (sırt ve göğüs)
var uniformText = {}; // üniformanın sırt yazısı: iş -> malzeme
function uniformMat(job) {
  return (uniformText[job] ??= personLook(new MeshLambertMaterial({
    transparent: !0,
    depthWrite: !1,
    map: canvasTex(256, 88, (x) => {
      x.fillStyle = "#eef3fb";
      x.font = "900 64px sans-serif";
      x.textAlign = "center";
      x.fillText(job === "polis" ? "POLİS" : "GÜVENLİK", 128, 68, 240);
    }),
  })));
}
/** Kübra ve kızıl motoru */
function makeKubra(n) {
  let c = makePerson(n, 0x221c22, !1, 2, !1, !1, !1, "kubra");
  return (c.scale.set(0.95, 0.945, 0.95), c);
}
/** Polisin şapkası, kemeri, telsizi, yeleği. u gövde, g baş grubudur. */
function addUniform(u, g) {
  let navy = 0x141d36,
    black = 0x0b0e15;
  rod(g, navy, [0, 0.07, 0.004], [0, 0.132, 0.004], 0.122);
  rod(g, navy, [0, 0.13, 0.002], [0, 0.156, -0.004], 0.142);
  rod(g, 0xdfe6f2, [0, 0.074, 0.004], [0, 0.092, 0.004], 0.1235);
  rbox(g, black, 0, 0.068, -0.146, 0.172, 0.013, 0.082).rotation.x = 0.26;
  ball(g, 0xf0c33c, 0, 0.112, -0.121, 0.02, 0.024, 0.008);
  part(u, unitRod, black, 0, 0.035, 0, 0.213, 0.052, 0.165);
  box(u, 0xc9ced6, 0, 0.035, -0.166, 0.05, 0.04, 0.008);
  rbox(u, black, 0.215, -0.02, -0.01, 0.055, 0.14, 0.085);
  rbox(u, black, -0.212, 0.0, 0.02, 0.05, 0.1, 0.055);
  rod(u, black, [-0.215, 0.05, 0.03], [-0.215, 0.14, 0.03], 0.007);
  let v = part(u, torsoGeometry, 0x0d1220, 0, 0.055, 0, 1.075, 0.86, 1.13);
  v.userData.fabric = !0;
  for (let q of [-1, 1]) {
    rbox(u, 0x090c14, q * 0.095, 0.19, -0.168, 0.105, 0.1, 0.035);
    box(u, 0xd7ff3a, q * 0.1, 0.27, -0.172, 0.1, 0.012, 0.006);
    box(u, 0xd7ff3a, q * 0.1, 0.27, 0.162, 0.1, 0.012, 0.006);
    box(u, 0xf0c33c, q * 0.15, 0.578, -0.01, 0.06, 0.012, 0.09);
  }
}
/** Başın yere düşen gölgesi: aynı boyda bir yumurta yeter. */
function headShadow(geometry) {
  geometry.computeBoundingBox();
  let { min: q, max: v } = geometry.boundingBox;
  return new SphereGeometry(1, 10, 7)
    .scale((v.x - q.x) * 0.53, (v.y - q.y) * 0.53, (v.z - q.z) * 0.53)
    .translate((v.x + q.x) / 2, (v.y + q.y) / 2, (v.z + q.z) / 2);
}
var HERO_STYLE = 14,
  KUBRA_STYLE = 15, // oyuncu Kübra olarak oynuyor
  STYLES = 16;
/** Siyah mont oyuncuda lacivert, Kübra’da bordodur; öteki renkler dolaptaki gibi kalır. */
function heroCloth(hero, color) {
  let c = "#" + new Color(color).getHexString();
  return c === COATS[5] || c === "#221c22" ? (hero === "kubra" ? "#74172a" : "#18213b") : c;
}
function addHelmet(g) {
  (ball(g, 12895425, 0, 0.016, 0, 0.152, 0.171, 0.169),
    ball(g, 2434090, 0, -0.05, 0, 0.154, 0.103, 0.176),
    ball(g, 2305851, 0, 0.004, -0.084, 0.149, 0.098, 0.121),
    ball(g, 10362915, 0, 0.019, 0, 0.037, 0.173, 0.17),
    box(g, 15326137, 0, 0.047, 0.166, 0.064, 0.017, 0.009));
  for (let _ of [-1, 1]) rod(g, 2237480, [_ * 0.136, 0.002, -0.047], [_ * 0.158, 0.002, -0.047], 0.035);
}
function makePerson(n, t, e = !1, i = 0, r = !1, s = !1, o = !1, job = "", hair = 0) {
  let a = [13471335, 12220754, 14921351, 13669230][i % 4],
    l = hair || [1381141, 3351326, 2104346, 1184020, 6112566][i % 5],
    // 14. tip oyuncunun, "kubra" hikâyenin kişisi: parçaları hero.js kurar, hareketler ortaktır
    hero = job[0] === "w" ? job : job === "kubra" || (i === KUBRA_STYLE && !s) ? "kubra" : i === HERO_STYLE && !s ? "ben" : "",
    c = group(n),
    h = group(c, 0, e ? 0.886 : 0.91, e ? 0.15 : 0),
    u = group(h),
    shoulder, // omuzların asıl yeri
    sneak;
  ((u.scale.x = hero ? 1 : ([0.97, 1.22, 0.94, 1.08, 0.96, 1.1][i] ?? 1)), (u.rotation.x = e ? -0.19 : 0));
  let x = [],
    m = [],
    d = [],
    M = [],
    g,
    y,
    fine = null;
  if (hero) {
    g = new Group();
    g.rotation.x = e ? 0.19 : 0;
    let rig = buildHero(hero, heroCloth(hero, t), { h, u, ride: e, tight: o, helmet: e && r }, { personLook, mergeGeometries, group });
    M = rig.arms;
    d = rig.elbows;
    x = rig.thighs;
    m = rig.knees;
    y = rig.head;
    c.userData.arms = M;
    c.userData.detail = rig.detail;
    c.userData.fists = rig.fists;
    c.userData.speak = rig.mouth && addMouth(rig.head, rig.mouth);
    if (rig.sway) c.userData.sway = () => rig.sway(x[0].rotation.x, x[1].rotation.x, m[0].rotation.x, m[1].rotation.x);
    if (y) y.rotation.x = g.rotation.x;
    else {
      let cap = group(u, 0, 0.8, -0.03);
      cap.rotation.x = 0.19;
      cap.scale.set(1.2, 1.3, 1.25);
      addHelmet(cap);
      bake(cap);
    }
  } else {
  let f = new Color(t).multiplyScalar(1.4),
    p = part(u, torsoGeometry, f, 0, 0, 0);
  ((p.userData.fabric = !0),
    ball(u, 2106673, 0, 0.015, 0, 0.193, 0.104, 0.13),
    rod(u, a, [0, 0.54, 0], [0, 0.707, -0.015], 0.065),
    rod(u, t, [0, 0.563, 0.003], [0, 0.621, 0.008], 0.098));
  g = group(u, 0, 0.749, -0.028);
  let fineHead = null; // yalnızca yakında çizilen saç telleri
  if (
    ((g.rotation.x = e ? 0.19 : 0),
    (g.position.y = 0.811),
    g.scale.set([1.26, 1.52, 1.25, 1.37, 1.29, 1.41][i] ?? 1.28 + 0.052 * (i % 4), 1.39 + 0.037 * (i % 3), 1.42),
    (g.scale.x *= 0.94 / u.scale.x),
    (g.scale.y *= 0.9),
    (g.scale.z *= 0.92),
    rod(u, a, [0, 0.58, 0], [0, 0.765, -0.014], 0.068),
    ball(u, t, 0, 0.51, 0.12, 0.178, 0.141, 0.113),
    ball(u, new Color(t).multiplyScalar(0.52), 0, 0.57, 0.11, 0.158, 0.098, 0.1),
    e && r)
  ) {
    addHelmet(g);
  } else {
    let _ = i % 6,
      T = _ === 1 || _ === 5 || !!job,
      E = _ === 4 && !hair ? 5452321 : l;
    for (let v of [-1, 1])
      (ball(g, a, v * 0.093, -0.017, 0.001, 0.016, 0.034, 0.021),
        ball(g, 9852475, v * 0.104, -0.016, -0.004, 0.006, 0.022, 0.012),
        ball(g, a, v * 0.106, -0.024, -0.011, 0.005, 0.01, 0.007));
    T || ball(g, E, 0, 0.09, 0.016, 0.094, 0.074, 0.116);
    if (!s && !e && !T) {
      fineHead = group(u);
      (fineHead.position.copy(g.position), fineHead.rotation.copy(g.rotation), fineHead.scale.copy(g.scale));
    }
    let w = new SphereGeometry(1, 7, 5),
      R = s ? 42 : 104;
    for (let v = 0; !T && v < R; v++) {
      let b = v * 2.4 + i,
        P = Math.sqrt(v / R),
        B = Math.cos(b),
        L = _ === 2 ? 0.067 : 0.022,
        D = 0.095 + 0.06 * Math.sqrt(1 - P * P) - 0.014 * B + 0.008 * Math.sin(v * 29),
        k = part(
          v % 5 > 1 ? fineHead || g : g,
          w,
          new Color(E).multiplyScalar(0.72 + 0.28 * (v % 4)),
          0.092 * P * Math.sin(b),
          D,
          0.009 - 0.116 * P * B,
          0.019,
          L,
          0.023,
        );
      ((k.rotation.z = Math.sin(v) * 0.86),
        (k.rotation.x = B * 0.6),
        _ === 2 && v % 3 === 0 && part(g, w, E, 0.093 * Math.sin(b), 0.044, 0.052 - 0.067 * B, 0.025, 0.109, 0.038));
    }
    if (!s && !T)
      for (let v = 0; v < 68; v++) {
        let b = v * 2.4,
          P = Math.sqrt(v / 68),
          B = Math.cos(b),
          L = [];
        for (let D = 0; D <= 9; D++) {
          let k = D * 0.67 + v;
          L.push(
            new Vector3(
              0.094 * P * Math.sin(b) + 0.013 * Math.sin(k),
              0.106 + 0.065 * Math.sqrt(1 - P * P) - B * 0.017 + 0.012 * Math.cos(k) + 0.008 * Math.sin(v),
              0.002 - 0.119 * P * B + 0.003 * D,
            ),
          );
        }
        part(
          fineHead || g,
          new TubeGeometry(new CatmullRomCurve3(L), 10, 0.0035, 4),
          new Color(E).multiplyScalar(1.5 + (v % 5)),
          0,
          0,
          0,
        );
      }
    for (let v = 0; v < 18; v++) {
      let b = (v / 17) * 2 - 1;
      part(u, tinyBall, 12957334, b * 0.093, 0.48 + 0.116 * b * b, -0.144 + 0.055 * b * b, 0.005, 0.006, 0.004);
    }
    for (let v of [-1, 1]) {
      let b = box(u, new Color(t).multiplyScalar(0.65), v * 0.073, 0.59, -0.086, 0.084, 0.078, 0.035);
      b.rotation.z = v * 0.53;
    }
    box(u, 4275767, 0, 0.295, -0.141, 0.012, 0.55, 0.009);
  }
  for (let _ of [-1, 1]) {
    let T = group(h, _ * 0.202 * u.scale.x, 0.518, e ? -0.098 : 0),
      E = group(h, 0.127 * _, 0, 0);
    (M.push(T), x.push(E));
    let w = [_ * 0.055, -0.277, e ? -0.171 : 0.039],
      R = e ? [_ * (0.298 - 0.202 * u.scale.x), -0.259, -0.574] : [_ * 0.083, -0.556, -0.064];
    (limb(T, [0, 0.018, 0], w, 0.077, 0.067, f), ball(T, t, 0, 0, 0, 0.075, 0.07, 0.08));
    let v = e ? T : new Group(),
      b = e ? R : R.map((O, it) => O - w[it]),
      P = e ? w : [0, 0, 0];
    (limb(v, P, b, 0.071, 0.049, f), ball(T, t, ...w, 0.066, 0.067, 0.067));
    let [B, L, D] = b,
      k = e ? 3680551 : a;
    if (e) {
      ball(v, k, B, L - 0.019, D, 0.061, 0.047, 0.053);
      for (let O = -1.5; O <= 1.5; O++)
        rod(v, 2498333, [B + O * 0.023, L - 0.012, D - 0.043], [B + O * 0.023, L - 0.061, D - 0.035], 0.012);
    } else ball(v, k, B, L - 0.029, D, 0.029, 0.052, 0.044);
    if (!s && !e) {
      for (let O = 0; O < 4; O++) {
        let it = D + (O - 1.5) * 0.018,
          st = [0.098, 0.107, 0.104, 0.091][O];
        (rod(v, k, [B, L - 0.046, it], [B - _ * 0.009, L - st, it + 0.006], 0.009),
          ball(v, k, B - _ * 0.009, L - st, it + 0.006, 0.009, 0.011, 0.009));
      }
      rod(v, k, [B, L - 0.018, D - 0.026], [B - _ * 0.022, L - 0.062, D - 0.05], 0.014);
    }
    let V = e ? [_ * (o ? 0.036 : 0.128), o ? -0.078 : -0.109, o ? -0.369 : -0.335] : [0, -0.421, -0.034],
      K = e ? (o ? [_ * 0.003, -0.396, -0.247] : [_ * 0.088, -0.412, -0.08]) : [0, -0.805, 0.02];
    (limb(E, [0, 0.026, 0], V, 0.103, 0.085, 5461349, !0), ball(E, 1644835, ...V, 0.083, 0.084, 0.084));
    let Z = e ? E : new Group(),
      dt = e ? K : K.map((O, it) => O - V[it]);
    limb(Z, e ? V : [0, 0, 0], dt, 0.085, 0.066, 5461349, !0);
    let [mt, gt, F] = dt;
    if (
      (rbox(Z, job ? 0x14161b : i % 3 === 1 ? 5785144 : 15065042, mt, gt - 0.023, F - 0.049, 0.149, 0.122, 0.272),
      rbox(Z, job ? 0x0a0b0e : 14339512, mt, gt - 0.086, F - 0.049, 0.154, 0.029, 0.274),
      !s)
    )
      for (let O = 0; O < 4; O++)
        rod(
          Z,
          job ? 0x24272e : 11971740,
          [mt - 0.038, gt + 0.03, F - 0.012 - O * 0.021],
          [mt + 0.038, gt + 0.03, F - 0.026 - O * 0.021],
          0.005,
        );
    for (let O of job ? [] : [-0.018, 0.018]) {
      let st = ($, N) => [$[0] + _ * N, $[1], $[2] + O];
      (rod(T, 16249831, st([0, 0, 0], 0.076), st(w, 0.067), 0.008),
        rod(v, 16249831, st(P, 0.067), st(b, 0.049), 0.008),
        rod(E, 16249831, st([0, 0, 0], 0.1), st(V, 0.085), 0.009),
        rod(Z, 16249831, st(e ? V : [0, 0, 0], 0.085), st(dt, 0.065), 0.009));
    }
    if (
      (e || (box(Z, 3420471, mt, gt - 0.017, F + 0.081, 0.11, 0.052, 0.016), bake(Z), Z.position.set(...V), m.push(Z)),
      s && i % 4 === 3 && _ === 1)
    ) {
      for (let O of [-1, 1]) rod(v, 7689268, b, [b[0] + O * 0.04, b[1] - 0.157, b[2]], 0.006);
      (box(v, 12553811, b[0] + 0.047, b[1] - 0.298, b[2], 0.167, 0.29, 0.238),
        box(v, 9330746, b[0] + 0.047, b[1] - 0.16, b[2], 0.141, 0.012, 0.213));
    }
    (e || (bake(v), v.position.set(...w), d.push(v)), bake(T), bake(E), e || (E.add(Z), T.add(v)));
  }
  job && addUniform(u, g);
  if (i % 3 !== 1 && !(e && r) && !job) {
    let _ = i % 2 ? 14212066 : 16105054;
    for (let T = -8; T <= 8; T++) {
      let E = T / 8;
      part(u, tinyBall, _, 0.117 * E, 0.414 + 0.157 * Math.abs(E) ** 1.7, -0.158 + 0.095 * E * E, 0.009, 0.012, 0.009);
    }
    box(u, _, 0, 0.397, -0.161, 0.024, 0.032, 0.009);
  }
  fineHead && u.remove(fineHead);
  bake(u);
  u.children[0].userData.shadowShape = torsoGeometry;
  if (fineHead) {
    fine = group(u);
    fine.add(fineHead);
    bake(fine);
    fine.children[0].material = gearMat;
    fine.children[0].userData.noShadow = !0;
  }
  if (job)
    for (let q of [1, -1]) {
      let b = new Mesh(new PlaneGeometry(q > 0 ? 0.27 : 0.17, q > 0 ? 0.093 : 0.058), uniformMat(job));
      (b.position.set(0, q > 0 ? 0.43 : 0.36, q > 0 ? 0.172 : -0.186), (b.rotation.y = q > 0 ? 0 : PI), u.add(b));
    }
  }
  let hand = s && i % 4 === 3 ? 0 : 1,
    // elde taşınanlar: jop, telefon
    baton = null,
    phone = null;
  if (!e) {
    if (job === "polis") {
      baton = group(d[1], 0.028, -0.292, -0.1);
      rod(baton, 0x0c0d11, [0, 0.03, 0.09], [0, -0.055, -0.5], 0.0175);
      rod(baton, 0x2a2d35, [0, 0.032, 0.1], [0, 0.0, -0.1], 0.021);
      rod(baton, 0x8d939e, [0, 0.001, -0.1], [0, -0.0005, -0.112], 0.024);
      bake(baton);
      baton.children[0].material = gearMat;
    }
    // sağ elinde poşet olan telefonu sol eliyle tutar
    phone = group(d[hand], 0.02, -0.315, -0.13);
    rbox(phone, 0x101217, 0, 0, 0, 0.074, 0.012, 0.15);
    part(phone, unitBox, 0x9fd4ff, 0, -0.0075, 0, 0.064, 0.003, 0.136);
    bake(phone);
    phone.children[0].material = gearMat;
    phone.visible = !1;
    let blade = null;
    c.userData.arm = (on) => {
      if (!blade && on) {
        blade = group(d[1], 0.02, -0.302, -0.07);
        (rod(blade, 0x20160f, [0, 0.012, 0.07], [0, -0.004, -0.05], 0.0165),
          box(blade, 0xb8a06a, 0, -0.005, -0.056, 0.022, 0.05, 0.012),
          box(blade, 0xdfe6ec, 0, -0.012, -0.16, 0.006, 0.034, 0.2),
          (box(blade, 0xdfe6ec, 0, -0.016, -0.268, 0.005, 0.022, 0.05).rotation.x = -0.22),
          box(blade, 0xffffff, 0, -0.03, -0.16, 0.003, 0.004, 0.2));
        bake(blade);
        blade.children[0].material = gearMat;
        blade.children[0].castShadow = !1;
        blade.children[0].userData.noShadow = !0;
      }
      if (blade) blade.visible = on;
    };
    // elde tabanca: type -1 yok, 0 Efe 6, 1 Poyraz 12
    let guns = [null, null];
    c.userData.gun = (type, ready) => {
      if (ready || (type >= 0 && !guns[type])) guns[Math.max(0, type)] = makePistol(d[1], Math.max(0, type));
      guns.forEach((g, k) => g && (g.visible = k === type));
      baton && (baton.visible = type < 0);
    };
    /** Tabancayı iki elle tutuş; act() ardından çağrılır. w: elde, up: nişanda (0 göğüste), pitch: yukarı açı, kick: tepme, load: şarjör. */
    let tip = [-0.028, 0.028].map((x) => new Vector3(x, -0.36, -0.11)),
      [sh, el, to, pole, dir] = Array.from({ length: 5 }, () => new Vector3()),
      [q0, q1, q2] = Array.from({ length: 3 }, () => new Quaternion());
    // omuz ve dirseği, el verilen noktaya gelecek kadar büker; dirsek aşağı ve dışa bakar
    let grab = (k, x, y0, z, w) => {
      let up = d[k].position.length(),
        low = tip[k].length();
      sh.addVectors(h.position, M[k].position);
      to.set(x, y0, z).sub(sh);
      let far = Math.min(up + low - 0.004, Math.max(Math.abs(up - low) + 0.02, to.length()));
      dir.copy(to).normalize();
      pole.set(k ? 0.45 : -0.45, -1, 0.1);
      pole.addScaledVector(dir, -pole.dot(dir)).normalize();
      let c1 = Math.max(-1, Math.min(1, (up * up + far * far - low * low) / (2 * up * far)));
      el.copy(dir).multiplyScalar(up * c1).addScaledVector(pole, up * Math.sqrt(1 - c1 * c1));
      q0.setFromUnitVectors(pole.copy(d[k].position).normalize(), sh.copy(el).normalize());
      to.copy(dir).multiplyScalar(far).sub(el).applyQuaternion(q1.copy(q0).invert()).normalize();
      q1.setFromUnitVectors(pole.copy(tip[k]).normalize(), to);
      M[k].quaternion.slerp(q0, w);
      d[k].quaternion.slerp(q1, w);
    };
    c.userData.hold = (w, up, pitch = 0, kick = 0, load = 0, bow = 0) => {
      if (w < 0.01) return;
      let mix = (v, t, k) => v + (t - v) * k,
        a = up * (1 - 0.6 * load),
        t = pitch * up + 0.1 * kick,
        // göğüs hizasından nişan hizasına
        x = mix(0.1, 0.055, a),
        r = mix(0.36, 0.56 - 0.05 * kick, a),
        // bow: gövde eğikse (çömelmiş, köşeden uzanmış) tabanca omuzlarla birlikte gider
        y0 = mix(1.44, h.position.y + (M[0].position.y + M[1].position.y) / 2 + 0.012, bow),
        drop = mix(0.3, 0.035, a),
        hy = y0 - drop * Math.cos(t) + r * Math.sin(t),
        hz = -0.02 - r * Math.cos(t) - drop * Math.sin(t) + bow * M[1].position.z;
      x += bow * (M[0].position.x + M[1].position.x) * 0.5;
      u.rotation.y = mix(u.rotation.y, 0, w);
      u.rotation.z = mix(u.rotation.z, 0, w * (1 - bow));
      u.rotation.x = mix(u.rotation.x, -0.05 * up + 0.03 * kick, w * (1 - bow));
      grab(1, x, hy, hz, w);
      grab(0, mix(x - 0.052, -0.13, load), mix(hy - 0.022, 1.02, load), mix(hz + 0.012, -0.16, load), w);
      // namlu, kol nasıl bükülürse bükülsün nişan yönüne bakar
      let g = guns.find((v) => v?.visible);
      if (g) g.quaternion.copy(q2.multiplyQuaternions(M[1].quaternion, d[1].quaternion).invert()).multiply(q1.setFromAxisAngle(pole.set(1, 0, 0), t + 0.16 * kick - 0.42 * (1 - a) + 0.05 * up));
      y && (y.rotation.x = mix(y.rotation.x, pitch * 0.55, w));
    };
    // 0: uç yukarı, 1: uç kolun doğrultusunda ileri
    c.userData.aimBlade = (k) => blade && (blade.rotation.x = -1.42 * k);
  }
  return (
    hero ||
      (e && r) ||
      ((y = headGeometry(i, a, s, hair)),
      y.position.copy(g.position),
      y.rotation.copy(g.rotation),
      y.scale.copy(g.scale),
      u.add(y)),
    !hero && y && (y.userData.shadowShape = headShadow(y.geometry)),
    !hero && y && (c.userData.speak = addMouth(y, { x: 0, y: -0.071, z: faceFront(y.geometry, -0.071), w: 0.022 })),
    // Uzakta sade baş ve saç yeter; üçgen sayısı yarıya iner.
    fine &&
      ((c.userData.near = !0),
      (c.userData.detail = (on) => {
        if (on === c.userData.near) return;
        c.userData.near = on;
        c.userData.heads ??= [y.geometry, headGeometry(i, a, !0, hair).geometry];
        fine.visible = on;
        y.geometry = c.userData.heads[on ? 0 : 1];
      })),
    (c.userData.dismount = (_, T) => {
      let E = T < 0 ? 1 : 0,
        w = 1 - E,
        R = Math.sin(Math.PI * _);
      ((h.position.y = 0.91 + 0.123 * R),
        (u.rotation.x = -0.28 * (1 - _) - 0.14 * R),
        (u.rotation.z = -T * 0.14 * R),
        (x[w].rotation.z = T * 0.57 * (1 - _)),
        x[E].rotation.set(0.68 * (1 - _) - 1.73 * R, 0, -T * (0.34 * (1 - _) + 0.6 * R)),
        (m[E].rotation.x = -1.13 * (1 - _)),
        (m[w].rotation.x = -0.64 * (1 - _)),
        M.forEach((v, b) => {
          ((v.rotation.x = 0.95 * (1 - _)),
            (v.rotation.z = (b ? 1 : -1) * 0.25 * R),
            (d[b].rotation.x = 0.24 * (1 - _)));
        }));
    }),
    (shoulder = M.map((q) => q.position.clone())),
    (c.userData.rig = { head: y, arms: M, elbows: d, thighs: x, knees: m, hips: h, chest: u, shoulder, fine }),
    e ||
      ((c.userData.sit = () => {
        h.position.y = 0.56;
        x.forEach((b, P) => {
          b.rotation.x = 1.5;
          m[P].rotation.x = -1.54;
        });
      }),
      // Siper ve arama duruşları. Her biri 0–1 ağırlıkla karışır: çömelirken koşmaya, koşarken yaslanmaya yumuşak geçer.
      (sneak = (s, { arm, leg, still, time }) => {
        let { duck, lean, peek, dash, look, point, torch, side = 0, cower = 0, turn = 0 } = s,
          // gövde kalçadan eğilir, omuzlar da onunla gider (kollar kalçaya bağlıdır)
          bend = (f, r = 0) => {
            u.rotation.x -= f;
            u.rotation.z += r;
            M.forEach((q, i) => {
              q.position.z -= 0.52 * Math.sin(f);
              q.position.y -= 0.52 * (1 - Math.cos(f)) - (i ? 0.2 : -0.2) * Math.sin(r);
              q.position.x -= 0.52 * Math.sin(r);
            });
          };
        if (duck > 0.01) {
          // bir diz yerde, öbürü göğse çekili; yaya ellerini başının üstüne kapatır, tayfa önündekine tutunur
          let q = 0.02 * Math.sin(time * 3.1);
          (leg(0, 1.78, -2.3, duck), leg(1, 0.72, -2.2, duck));
          h.position.y += (0.44 - h.position.y) * duck;
          bend((0.62 + 0.2 * cower + q) * duck);
          (arm(0, 0.98 + 1.5 * cower, 0.1, 0.12 - 0.5 * cower, 0.62 + 1.3 * cower, duck), arm(1, 0.62 + 1.86 * cower, -0.1, -0.08 + 0.46 * cower, 1.25 + 0.7 * cower, duck));
          y && (y.rotation.x += (0.42 - 0.72 * cower) * duck);
        }
        if (lean > 0.01) {
          // duvara yaslanmış: dizler kırık, duvar tarafındaki el duvarda
          let w = side < 0 ? 0 : 1,
            o = w ? 1 : -1;
          (leg(0, 0.34, -0.52, lean * still), leg(1, 0.02, -0.46, lean * still));
          h.position.y -= 0.06 * lean;
          h.position.x += 0.05 * o * lean;
          bend(0.12 * lean, -0.05 * o * lean);
          (arm(w, 0.5, 0, 0.62 * o, 1.05, lean), arm(1 - w, 0.72, 0, 0.16 * o, 1.75, lean));
        }
        if (peek > 0.01) {
          if (side) {
            // köşeden: gövde duvarın dışına yatar
            (leg(side < 0 ? 1 : 0, 0.2, -0.3, peek * still), bend(0.16 * peek, 0.3 * side * peek));
            h.position.x -= 0.1 * side * peek;
            arm(side < 0 ? 0 : 1, 0.75, 0, side < 0 ? -0.35 : 0.35, 1.1, peek);
          } else {
            // alçak siperin üstünden: yarı doğrulur, elleri siperin üstünde
            (leg(0, 1, -1.25, peek * still), leg(1, 0.16, -0.95, peek * still));
            h.position.y -= 0.15 * peek;
            bend(0.34 * peek);
            (arm(0, 0.95, 0.1, 0.04, 0.85, peek), arm(1, 0.95, -0.1, -0.04, 0.85, peek));
            y && (y.rotation.x += 0.24 * peek);
          }
        }
        if (dash > 0.01) {
          // başını eğip koşar; yaya elleriyle başını korur
          h.position.y -= 0.09 * dash;
          bend(0.5 * dash);
          y && (y.rotation.x += (0.3 - 0.42 * cower) * dash);
          cower && (arm(0, 2.3, 0.1, -0.36, 1.85, dash), arm(1, 2.3, -0.1, 0.36, 1.85, dash));
        }
        if (torch > 0.01) (arm(1, 1.12, -0.05, -0.06, 0.32, torch), (u.rotation.y += 0.1 * torch));
        else if (look > 0.01) {
          // eli alnında, sağa sola bakar
          arm(1, 1.78, -0.3, -0.34, 1.98, look);
          bend(0.07 * look);
        }
        if (point > 0.01) {
          (arm(1, 1.52 + 0.06 * Math.sin(time * 9), 0, -0.02, 0.06, point), (u.rotation.y += 0.2 * point));
          y && (y.rotation.y -= 0.12 * point);
        }
        if (turn && y) ((y.rotation.y -= 0.85 * turn), (u.rotation.y -= 0.16 * turn));
      }),
      // Kavga, düşme ve duygu hareketleri; her karede walk() ardından çağrılır.
      (c.userData.act = (p) => {
        h.quaternion.identity(); // yalnız savrulan gövde döndürür
        let { stance = 0, still = 1, mv = "", k = 0, guard = 0, hit = 0, hs = 1, lie = 0, rise = 0 } = p,
          { pose = "", time = 0, give = 0, blade = 0 } = p,
          mix = (v, to, w) => v + (to - v) * w,
          soft = (v) => ((v = Math.min(1, Math.max(0, v))), v * v * (3 - 2 * v)),
          arm = (q, sx, sy, sz, el, w = 1) => {
            let b = M[q].rotation;
            b.set(mix(b.x, sx, w), mix(b.y, sy, w), mix(b.z, sz, w));
            d[q].rotation.x = mix(d[q].rotation.x, el, w);
          },
          leg = (q, th, kn, w = 1) => {
            x[q].rotation.x = mix(x[q].rotation.x, th, w);
            m[q].rotation.x = mix(m[q].rotation.x, kn, w);
          };
        phone && (phone.visible = pose === "film" || pose === "call");
        for (let q of [...d, ...m]) q.rotation.y = q.rotation.z = 0;
        M.forEach((q, i) => ((q.position.x = shoulder[i].x), (q.position.y = shoulder[i].y)));
        c.userData.fists?.(blade > 0.1 || (stance > 0.3 && lie < 0.1) || !!mv);
        h.position.z = 0;
        u.position.z = 0;
        if (stance > 0.01) {
          let b = Math.sin(time * 7.5) * 0.035;
          leg(0, 0.36, -0.4, stance * still);
          leg(1, -0.2, -0.36, stance * still);
          h.position.y -= (0.05 + 0.4 * Math.abs(b)) * stance * still;
          u.rotation.x = mix(u.rotation.x, -0.17, stance);
          u.rotation.y = mix(u.rotation.y, 0.2, stance);
          arm(0, 0.92 + b, 0.12, 0.1, 1.72, stance);
          arm(1, 0.66 - b, -0.1, -0.08, 1.96, stance);
        }
        // bıçak elde: kol önde, dirsek kırık; yürürken de ucu ileri bakar
        if (blade > 0.01 && !mv) {
          (c.userData.aimBlade?.(0.3), arm(1, 0.72, -0.12, 0.05, 1.12, blade), arm(0, 0.55, 0.1, -0.16, 1.05, 0.55 * blade * still));
          u.rotation.y = mix(u.rotation.y, 0.16, blade * still);
        }
        if (baton && !mv && !pose) arm(1, 0.5 + 0.5 * M[1].rotation.x, 0, 0.06, 0.72, 0.8);
        if (p.sneak) sneak(p.sneak, { arm, leg, still, time });
        if (guard > 0.01) {
          arm(0, 1.14, 0.1, 0.26, 2.12, guard);
          arm(1, 1.14, -0.1, -0.26, 2.12, guard);
          u.rotation.x = mix(u.rotation.x, -0.26, guard);
          h.position.y -= 0.05 * guard;
          y && (y.rotation.x -= 0.24 * guard);
        }
        if (mv && k > 0 && k < 1) {
          let at = { sol: 0.35, sag: 0.38, kros: 0.41, tekme: 0.4, jop: 0.47, siyir: 0.5, savur: 10 / 28, capraz: 11 / 30, sapla: 17 / 42 }[mv] ?? 0.4,
            out = k < at ? soft(k / at) ** 1.4 : 1 - soft((k - at) / (1 - at)),
            load = k < at ? Math.sin((PI * k) / at) : 0;
          c.userData.aimBlade?.(mv === "sapla" ? 0.35 + 0.65 * out : mv === "savur" || mv === "capraz" ? 0.3 + 0.45 * Math.sin(PI * k) : 0.3);
          if (mv === "sol") {
            arm(0, 1.55, 0.05, 0.12, 0.06, out);
            M[0].position.z -= 0.15 * out;
            u.rotation.y -= 0.42 * out;
            u.rotation.x -= 0.1 * out;
            h.position.z -= 0.07 * out;
          } else if (mv === "sag") {
            arm(1, 0.35, 0, 0.12, 2.1, load * 0.7);
            arm(1, 1.57, -0.05, -0.14, 0.05, out);
            M[1].position.z -= 0.2 * out;
            M[0].position.z += 0.07 * out;
            u.rotation.y += 0.68 * out - 0.22 * load;
            u.rotation.x -= 0.16 * out;
            h.position.z -= 0.12 * out;
            leg(1, -0.42, -0.2, out * still);
          } else if (mv === "kros") {
            arm(0, 1.1, 0, -1.25, 1.5, load);
            arm(0, 1.62, 0.2, 0.5, 1.15, out);
            M[0].position.z -= 0.17 * out;
            u.rotation.y -= 0.85 * out - 0.5 * load;
            u.rotation.z += 0.12 * out;
            h.position.z -= 0.13 * out;
            h.position.y -= 0.07 * load;
          } else if (mv === "tekme") {
            let up = k < 0.2 ? soft(k / 0.2) : k > 0.75 ? soft((1 - k) / 0.25) : 1;
            leg(1, 1.66, -1.75 * (1 - out) - 0.05, up);
            leg(0, 0.08, -0.22, 0.9);
            u.rotation.x = mix(u.rotation.x, 0.42, out);
            u.rotation.y += 0.3 * out;
            arm(0, 0.8, 0, -0.35, 1.2, out);
            arm(1, 0.15, 0, 0.5, 0.9, out);
            h.position.z -= 0.13 * out;
          } else if (mv === "jop") {
            let raise = soft(k / (at * 0.7)) * (1 - soft((k - at * 0.72) / (at * 0.28)));
            let after = k > at ? 1 - soft((k - at) / (1 - at)) : soft((k - at * 0.72) / (at * 0.28));
            arm(1, 2.85, 0, 0.3, 1.25, raise);
            arm(1, 1.12, -0.1, -0.22, 0.12, after);
            M[1].position.z -= 0.17 * after;
            u.rotation.x += 0.16 * raise - 0.36 * after;
            u.rotation.y += -0.42 * raise + 0.5 * after;
            h.position.z -= 0.1 * after;
          } else if (mv === "savur" || mv === "capraz") {
            // yatay kesik: dıştan içe ya da içten dışa
            let s = mv === "savur" ? 1 : -1,
              go = k < at ? soft((k / at - 0.45) / 0.55) : 1,
              hold = k < at ? soft(k / (at * 0.45)) : 1 - soft((k - at) / (1 - at));
            arm(1, 1.38, 0, s * (1.02 - 1.75 * go) - 0.12, s > 0 ? 0.55 - 0.42 * go : 1.35 - 1.2 * go, hold);
            arm(0, 0.7, 0, -0.35, 1.35, hold * 0.8);
            u.rotation.y += s * (0.95 * go - 0.42) * hold;
            u.rotation.x -= 0.1 * hold;
            h.position.z -= 0.1 * go * hold;
            leg(s > 0 ? 1 : 0, 0.42, -0.3, hold * still);
          } else if (mv === "sapla") {
            (arm(1, -0.35, 0, 0.16, 1.75, load), arm(1, 1.46, -0.06, -0.12, 0.04, out));
            M[1].position.z -= 0.24 * out;
            arm(0, 0.4, 0, -0.4, 1.2, Math.max(load, out) * 0.8);
            u.rotation.y += 0.82 * out - 0.4 * load;
            u.rotation.x -= 0.2 * out;
            h.position.z -= 0.16 * out;
            h.position.y -= 0.05 * out;
            leg(1, 0.55, -0.4, out * still);
          } else if (mv === "siyir") {
            let q = Math.sin(PI * k);
            u.rotation.z = hs * 0.52 * q;
            u.rotation.x -= 0.24 * q;
            h.position.y -= 0.17 * q;
            h.position.x += -hs * 0.1 * q;
            leg(0, 0.62, -0.95, q * 0.8);
            leg(1, 0.34, -0.9, q * 0.8);
          }
        }
        if (hit > 0) {
          let q = Math.sin(Math.min(1, hit * 1.25) * PI * 0.5);
          u.rotation.x += 0.4 * q;
          u.rotation.y += hs * 0.5 * q;
          u.rotation.z += hs * 0.15 * q;
          h.position.y -= 0.06 * q;
          h.position.z += 0.06 * q;
          if (y) ((y.rotation.x += 0.22 * q), (y.rotation.y += hs * 0.6 * q));
          arm(0, 0.35, 0, -0.5, 0.6, q * 0.7);
          arm(1, 0.35, 0, 0.5, 0.6, q * 0.7);
        }
        if (give > 0.01) {
          let b = 0.03 * Math.sin(time * 9);
          (arm(0, 2.05 + b, 0, -0.42, 1.25, give), arm(1, 2.05 - b, 0, 0.42, 1.25, give));
          y && (y.rotation.x -= 0.16 * give);
        }
        if (pose === "rage") {
          arm(1, 2.2 + 0.13 * Math.sin(time * 15), 0, 0.28, 0.85 + 0.32 * Math.sin(time * 15 + 1));
          arm(0, 1.42, 0, 0.06 + 0.12 * Math.sin(time * 5), 0.12);
          u.rotation.x -= 0.13;
          y && (y.rotation.x += 0.06 * Math.sin(time * 11));
        } else if (pose === "film") arm(hand, 1.2, 0, hand ? -0.32 : 0.32, 0.96);
        else if (pose === "call") (arm(hand, 0.72, 0, hand ? 0.5 : -0.5, 2.36), y && (y.rotation.z = hand ? -0.1 : 0.1));
        else if (pose === "zeybek") {
          // kollar iki yana açık, ağır ağır dönen, diz kıran oyun
          let q = time * 2.1,
            dip = Math.max(0, Math.sin(q * 0.5)) ** 3;
          (arm(0, 0.34 + 0.12 * Math.sin(q), 0.3, -1.62 - 0.16 * Math.sin(q), 0.62), arm(1, 0.34 - 0.12 * Math.sin(q), -0.3, 1.62 - 0.16 * Math.sin(q), 0.62));
          (leg(0, 0.62 * Math.max(0, Math.sin(q)) + 0.5 * dip, -0.95 * Math.max(0, Math.sin(q)) - 0.9 * dip, 1), leg(1, 0.62 * Math.max(0, -Math.sin(q)) + 0.4 * dip, -0.95 * Math.max(0, -Math.sin(q)) - 0.8 * dip, 1));
          ((h.position.y -= 0.02 + 0.1 * dip), (u.rotation.z += 0.07 * Math.sin(q)), (u.rotation.y += 0.26 * Math.sin(q * 0.5)), y && (y.rotation.x -= 0.1));
        } else if (pose === "otur") {
          // arkasına yaslanmış, elleri dizinde; ara sıra çevresine bakar
          (leg(0, 1.5, -1.45), leg(1, 1.42, -1.5));
          (arm(0, 0.62, 0.1, -0.1, 0.5), arm(1, 0.58, -0.1, 0.1, 0.55));
          ((h.position.y -= 0.42), (u.rotation.x = 0.06), y && (y.rotation.y = 0.45 * Math.sin(time * 0.35) * Math.max(0, Math.sin(time * 0.13))));
        } else if (pose === "halay") {
          // omuz omuza: kollar yanındakinin omzunda, ayaklar davulla; tilt kaçıncı vuruşta olduğumuz
          let q = (p.tilt ?? time * 0.9) * PI,
            up = Math.abs(Math.sin(q)) ** 2,
            side = Math.sin(q * 0.5) > 0 ? 1 : 0;
          (arm(0, 0.5, 0.2, -1.5, 0.34), arm(1, 0.5, -0.2, 1.5, 0.34));
          (leg(side, 0.95 * up, -1.05 * up, 1), leg(1 - side, 0.1 * up, -0.26 * up, 1));
          ((h.position.y += 0.05 * Math.sin(q * 2 + 1.2) - 0.03), (u.rotation.x -= 0.05 + 0.09 * up), (u.rotation.z += 0.05 * Math.sin(q)), y && (y.rotation.x += 0.05 * Math.sin(q * 2)));
        } else if (pose === "comel") {
          // makasla çömelmiş: dizler kırık, eller önde kesiyor
          let q = Math.max(0, Math.sin(time * 5.2));
          (leg(0, 1.72, -2.2), leg(1, 0.62, -2.05));
          h.position.y -= 0.43;
          u.rotation.x -= 0.42;
          (arm(0, 0.98 - 0.12 * q, 0.2, 0.18, 0.5 + 0.2 * q), arm(1, 0.98 + 0.12 * q, -0.2, -0.18, 0.5 - 0.2 * q));
          y && (y.rotation.x -= 0.24);
        } else if (pose === "cuff") (arm(0, 1.16, 0.2, 0.16, 0.42), arm(1, 1.16, -0.2, -0.16, 0.42), (u.rotation.x -= 0.2));
        else if (pose === "topla") {
          // iki eliyle sırayla alıp göğsündeki çantaya doldurur
          let q = Math.sin(time * 8.5);
          (arm(0, 1.02 + 0.34 * q, 0.12, 0.12, 0.95 - 0.5 * q), arm(1, 1.02 - 0.34 * q, -0.12, -0.12, 0.95 + 0.5 * q));
          ((u.rotation.x -= 0.24), (u.rotation.y += 0.1 * q), y && (y.rotation.x -= 0.16));
        } else if (pose === "kurcala") {
          // eller göğüs hizasında kilitte, baş hafif eğik
          let q = 0.05 * Math.sin(time * 9) + 0.03 * Math.sin(time * 23);
          (arm(0, 0.98, 0.42, 0.06, 0.92), arm(1, 1.04 + q, -0.42, -0.06, 0.9 - q));
          ((u.rotation.x -= 0.12), y && ((y.rotation.x -= 0.14), (y.rotation.y += 0.12)));
        }
        else if (pose === "kol") {
          // bilek güreşi: sağ dirsek örsün üstünde, sol el örsün kenarında; tilt 1 olunca karşınınkini yatırmış olur
          let q = (p.tilt ?? 0.5) * 2 - 1,
            b = q * 1.18 + 0.05 * Math.sin(time * 31) * (1 - Math.abs(q)),
            // dirseği ve eli verilen yere götürür (kişinin ayak ucuna göre)
            reach = (k, elbow, hand) => {
              let T = M[k],
                rest = d[k].position.clone().normalize(),
                E = new Vector3(...elbow).sub(h.position).sub(T.position).normalize();
              T.quaternion.setFromUnitVectors(rest, E);
              E = d[k].position.clone().applyQuaternion(T.quaternion).add(T.position).add(h.position);
              let H = new Vector3(...hand).sub(E).applyQuaternion(T.quaternion.clone().invert()).normalize();
              d[k].quaternion.setFromUnitVectors(new Vector3(k ? 0.028 : -0.028, -0.36, -0.11).normalize(), H);
            };
          h.position.y -= 0.14;
          h.position.z -= 0.05;
          (leg(0, 0.62, -0.86), leg(1, -0.12, -0.52));
          u.rotation.x -= 0.3;
          u.rotation.z += 0.16 * q;
          u.rotation.y += 0.14;
          M[1].position.z -= 0.15;
          M[0].position.z -= 0.13;
          reach(1, [0.13, 1.06, -0.36], [-0.3 * Math.sin(b), 1.06 + 0.3 * Math.cos(b), -0.54]);
          reach(0, [-0.36, 1.14, -0.12], [-0.2, 1.03, -0.4]);
        } else if (pose === "fear")
          (arm(0, 2.72 + 0.24 * Math.sin(time * 13), 0, -0.2, 0.6), arm(1, 2.6 + 0.24 * Math.cos(time * 12), 0, 0.2, 0.6));
        y && pose !== "call" && (y.rotation.z = 0);
        if (rise > 0 && rise < 1) {
          // yerden kalkarken önce çömelir
          let q = Math.sin(PI * rise);
          leg(0, 1.35, -1.75, q);
          leg(1, 0.5, -1.55, q);
          h.position.y -= 0.36 * q;
          u.rotation.x -= 0.5 * q;
          arm(1, 0.9, 0, 0.2, 0.2, q);
        }
        p.rag?.apply(p.yaw, lie);
      }),
      (c.userData.grip = d[1]),
      (c.userData.aim = (_, T, E, w) => {
        (M[1].rotation.set(1.49 + 0.2 * _ - 0.8 * T, 0.12, -0.08),
          (d[1].rotation.x = 0.12 + 0.35 * T),
          M[0].rotation.set(1.26, 0.61, 0.13),
          (d[0].rotation.x = 0.34 + 0.5 * T),
          (u.rotation.x += 0.23 * w - 0.13 * E),
          (h.position.y -= 0.69 * E),
          x.forEach((R, v) => {
            ((R.rotation.x += (1.32 - v * 0.3) * E), (m[v].rotation.x -= 1.85 * E));
          }));
      })),
    (c.userData.greet = (_) => {
      let T = Math.sin(Math.PI * Math.max(0, Math.min(1, _ / 2.3)));
      ((M[0].rotation.x += 1.04 * T),
        (M[0].rotation.z += 0.34 * T),
        (d[0].rotation.x += 1.37 * T),
        (M[0].rotation.y += 0.38 * T * Math.sin(_ * 11)),
        (u.rotation.x -= 0.1 * T));
    }),
    (c.userData.walk = (_, T, E = 0, w = 1, R = 0) => {
      if (e) return;
      if (y) {
        let D = Math.max(0, 1 - Math.abs(T)),
          k = R || _ * 0.25;
        ((y.rotation.y = 0.17 * D * Math.sin(k * 1.1 + i) + 0.035 * Math.cos(_)),
          (y.rotation.x = g.rotation.x + 0.035 * D * Math.cos(k * 1.75 + i)));
      }
      let v = gait(_, T, E, w),
        { amp: b, swing: P, lift: B } = v;
      for (let D = 0; D < 2; D++) {
        let k = D ? gait(_ + Math.PI, T, E, w) : v;
        (x[D].rotation.set(k.thigh, 0, k.sideways), (m[D].rotation.x = k.knee));
        let V = s && i % 4 === 3 && D === 1;
        (M[D].rotation.set(V ? k.shoulder * 0.23 : k.shoulder, 0, -k.sideways * 0.28), L(D, k, V));
      }
      function L(D, k, V) {
        ((d[D].rotation.x = V ? 0 : k.elbow), (M[D].position.z = k.swing * 0.029 * w - 0.075 * B));
      }
      ((h.position.y = 0.91 - P * P * (0.071 + 0.031 * B - 0.075 * sprintOf(T)) * (w * w + 0.5 * E * E)),
        (h.position.x = Math.cos(_) * b * 0.021),
        (u.rotation.y = -P * (0.137 + 0.12 * sprintOf(T)) * w),
        (u.rotation.z = P * 0.025 - 0.055 * E * b),
        (u.rotation.x = -(0.135 * B + 0.15 * sprintOf(T)) * w),
        (u.scale.y = 1 + 0.006 * Math.sin(R * 2.65 + i) * (1 - b)));
    }),
    c
  );
}
var paintMat = new MeshPhongMaterial({ vertexColors: !0, shininess: 38, specular: 6906206 });
paintMat.onBeforeCompile = (n) => {
  ((n.uniforms.environment = { value: tex("hills") }),
    (n.vertexShader =
      `varying vec3 modelPoint;
` +
      n.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 modelPoint=position;`,
      )),
    (n.fragmentShader =
      `varying vec3 modelPoint; uniform sampler2D environment;
` + n.fragmentShader),
    (n.fragmentShader = n.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    vec3 sky=texture2D(environment,vec2(atan(reflected.x,-reflected.z)/3.14159+.292,clamp(.45+reflected.y*.47,.09,.94)),1.2).rgb;
    float rise=smoothstep(.18,.9,modelPoint.y);
    float glass=1.-smoothstep(.004,.012,length(vColor.rgb-vec3(.034,.061,.082)));
    float bodyPaint=smoothstep(.07,.22,max(vColor.r,max(vColor.g,vColor.b)));
    outgoingLight*=.60+.40*rise;
    outgoingLight+=sky*bodyPaint*.09*smoothstep(-.27,.6,reflected.y);
    outgoingLight=mix(outgoingLight,vec3(.012,.021,.032)+sky*vec3(.19,.23,.27),glass);

    float fresnel=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
    float horizon=smoothstep(-.1,.13,reflected.y);
    vec3 gloss=mix(vec3(.24,.155,.12),vec3(.62,.76,.92),horizon);
    float chrome=smoothstep(.14,.39,min(vColor.r,min(vColor.g,vColor.b)));
    outgoingLight=mix(outgoingLight,gloss*(.13+.51*horizon)+sky*.47,chrome*.58);
    outgoingLight+=gloss*(.18*fresnel+.11*pow(max(0.,1.-abs(reflected.y-.34)),14.));
    #include <opaque_fragment>
  `,
    )));
};
function makeCarBody(n, t, open) {
  function r(u, f, p, g) {
    let x = new Shape(u.map(([d, M]) => new Vector2(-d, M))),
      m = new ExtrudeGeometry(x, { depth: f, bevelSize: g, bevelThickness: g, bevelSegments: 2 });
    (m.translate(0, 0, -f / 2), m.rotateY(PI / 2), part(n, m, p, 0, 0, 0));
  }
  let s = (u) =>
    Array.from({ length: 11 }, (f, p) => [u - 0.383 * Math.cos((p * PI) / 10), 0.346 + 0.38 * Math.sin((p * PI) / 10)]);
  r(
    [
      [-2.044, 0.424],
      [-1.96, 0.313],
      ...s(-1.24),
      ...s(1.24),
      [1.996, 0.323],
      [2.04, 0.44],
      [2.007, 0.827],
      [1.21, 0.893],
      [-0.949, 0.866],
      [-1.979, 0.748],
    ],
    1.626,
    t,
    0.035,
  );
  let o = [
      [0.858, 0.764, -1.119, 1.446],
      [1.331, 0.657, -0.499, 0.931],
      [1.365, 0.629, -0.451, 0.876],
    ],
    a = new BufferGeometry(),
    l = [],
    c = [];
  for (let [u, f, p, g] of o) l.push(-f, u, p, f, u, p, f, u, g, -f, u, g);
  for (let u = 0; u < 8; u++) {
    let f = u % 4 === 3 ? u - 3 : u + 1;
    c.push(u, u + 4, f, f, u + 4, f + 4);
  }
  (a.setAttribute("position", new Float32BufferAttribute(l, 3)), a.setIndex(c));
  let h = a.toNonIndexed();
  h.computeVertexNormals();
  open ? open.glass.push(h) : part(n, h, 3425873, 0, 0, 0);
  rbox(n, t, 0, 1.37, 0.215, 1.349, 0.079, 1.45);
  if (open) {
    // içi: döşeme, ön koltuklar, arka sıra, gösterge ve direksiyon
    let seat = 0x3a3d44,
      dark = 0x17181c;
    open.room.push(block(1.56, 0.03, 2.3, 0, 0.918, 0.15, dark), block(1.36, 0.1, 0.2, 0, 0.93, -0.79, 0x24262b), block(1.24, 0.22, 0.12, 0, 0.98, 1.04, seat));
    for (let u of [-0.36, 0.36]) (open.room.push(block(0.42, 0.24, 0.1, u, 0.99, 0.2, seat), block(0.22, 0.09, 0.07, u, 1.17, 0.22, seat)), u < 0 && open.room.push(tint(new TorusGeometry(0.13, 0.013, 6, 18).rotateX(-0.42).translate(u, 1.01, -0.5), 0x0d0e10)));
    for (let [q, x, z] of open.people) open.folk.push(...seated(q).map((g) => g.translate(x, 0.6, z + 0.05)));
  }
  for (let u of [-1, 1]) {
    let f = u * 0.77,
      p = u * 0.656;
    for (let [g, x, m] of [
      [-1.114, -0.497, 0.037],
      [0.093, 0.132, 0.041],
      [1.436, 0.927, 0.06],
    ])
      rod(n, g === 0.093 ? 2106409 : t, [f, 0.86, g], [p, 1.361, x], m);
    (box(n, 12763577, u * 0.812, 0.888, 0.17, 0.027, 0.021, 2.539),
      box(n, 2106409, u * 0.849, 0.485, 0, 0.02, 0.053, 1.664));
    for (let g of [-0.072, 0.798])
      (box(n, 2106409, u * 0.85, 0.784, g, 0.025, 0.049, 0.178),
        box(n, 12763577, u * 0.866, 0.799, g, 0.016, 0.018, 0.164));
    (box(n, 2106409, u * 0.849, 0.613, 0.126, 0.008, 0.528, 0.012),
      box(n, 2106409, u * 0.849, 0.648, -0.824, 0.009, 0.45, 0.009),
      box(n, 2106409, u * 0.849, 0.736, 0.967, 0.009, 0.292, 0.009),
      box(n, 12763577, u * 0.851, 0.545, 0, 0.014, 0.009, 1.68));
    for (let g of [-1, 1])
      for (let x = 0; x < 10; x++) {
        let m = (d) => [u * 0.852, 0.346 + 0.366 * Math.sin(d), g * 1.24 - 0.369 * Math.cos(d)];
        rod(n, 2106409, m((PI * x) / 10), m((PI * (x + 1)) / 10), 0.013);
      }
    (rod(n, 2106409, [f, 0.9, -0.824], [u * 0.934, 0.967, -0.815], 0.023),
      rbox(n, t, u * 0.938, 0.989, -0.815, 0.196, 0.105, 0.112),
      box(n, 12763577, u * 0.949, 0.998, -0.759, 0.145, 0.07, 0.013),
      box(n, 2106409, 0, 0.455, 2.072 * u, 1.734, 0.154, 0.127),
      box(n, 12763577, 0, 0.504, 2.141 * u, 1.709, 0.019, 0.017),
      box(n, 16446952, 0, 0.608, u * 2.1, 0.461, 0.122, 0.025),
      box(n, 2573202, -0.204, 0.608, u * 2.118, 0.043, 0.122, 0.007));
    for (let g = 0; g < 7; g++) box(n, 2106409, g * 0.048 - 0.153, 0.608, u * 2.118, 0.023, 0.067, 0.006);
    (box(n, 2106409, u * 0.566, 0.676, -2.061, 0.499, 0.155, 0.09),
      box(n, 16449518, u * 0.547, 0.68, -2.113, 0.383, 0.122, 0.027),
      box(n, 15964708, u * 0.769, 0.68, -2.108, 0.071, 0.119, 0.027),
      box(n, 2106409, u * 0.586, 0.682, 2.041, 0.477, 0.22, 0.081),
      box(n, 11343384, u * 0.586, 0.663, 2.09, 0.45, 0.141, 0.045),
      box(n, 15631136, u * 0.735, 0.76, 2.089, 0.149, 0.045, 0.038),
      box(n, 15132107, u * 0.424, 0.76, 2.089, 0.15, 0.045, 0.038),
      rod(n, 2106409, [u * 0.29, 0.898, -1.05], [u * 0.28 - 0.362, 0.941, -1.024], 0.013));
  }
  box(n, 2106409, 0, 0.675, -2.067, 0.668, 0.18, 0.056);
  for (let u = 0; u < 4; u++) box(n, GREY, 0, 0.614 + u * 0.04, -2.103, 0.625, 0.014, 0.013);
  (rod(n, GREY, [-0.574, 0.322, 1.85], [-0.574, 0.295, 2.149], 0.041),
    rod(n, 2106409, [-0.574, 0.295, 2.149], [-0.574, 0.295, 2.151], 0.033));
}
/** Yandan görünüşü verilen gövdeyi enine kalınlaştırır. */
function extrudeSide(n, points, depth, color, bevel) {
  let x = new Shape(points.map(([d, M]) => new Vector2(-d, M))),
    m = new ExtrudeGeometry(x, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
  (m.translate(0, 0, -depth / 2), m.rotateY(PI / 2), part(n, m, color, 0, 0, 0));
}
/** Ejder GT: alçak yarış arabası; ön taraf eksi z. */
function makeRacerBody(n, t, open) {
  let arch = (u) => Array.from({ length: 11 }, (f, p) => [u - 0.383 * Math.cos((p * PI) / 10), 0.346 + 0.38 * Math.sin((p * PI) / 10)]),
    tilt = (m, x) => ((m.rotation.x = x), m),
    white = 0xf4f2ea,
    black = 0x15161a,
    glass = new BufferGeometry(),
    v = [],
    q = [];
  extrudeSide(n, [[-2.04, 0.36], [-1.98, 0.24], ...arch(-1.24), ...arch(1.24), [1.99, 0.28], [2.04, 0.5], [2.0, 0.86], [1.3, 0.9], [0.4, 0.85], [-0.7, 0.85], [-1.3, 0.79], [-1.85, 0.62]], 1.62, t, 0.035);
  // alçak kabin: koyu camlar, boyalı tavan ve direkler
  for (let [y, w, a, b] of [[0.84, 0.73, -0.78, 1.42], [1.2, 0.53, -0.06, 0.62]]) v.push(-w, y, a, w, y, a, w, y, b, -w, y, b);
  for (let u = 0; u < 4; u++) {
    let f = (u + 1) % 4;
    q.push(u, u + 4, f, f, u + 4, f + 4);
  }
  (glass.setAttribute("position", new Float32BufferAttribute(v, 3)), glass.setIndex(q));
  glass = glass.toNonIndexed();
  glass.computeVertexNormals();
  if (open) {
    open.glass.push(glass);
    open.room.push(block(1.4, 0.02, 2.1, 0, 0.9, 0.3, 0x17181c), block(1.2, 0.08, 0.16, 0, 0.92, -0.52, 0x24262b));
    for (let u of [-0.27, 0.27]) open.room.push(block(0.38, 0.3, 0.08, u, 1.0, 0.42, 0x8c1d22));
    for (let [q, x, z] of open.people) open.folk.push(...seated({ ...q, size: 0.86 }).map((g) => g.translate(x, 0.44, z + 0.2)));
  } else part(n, glass, GLASS, 0, 0, 0);
  rbox(n, t, 0, 1.215, 0.28, 1.1, 0.06, 0.74);
  for (let u of [-1, 1]) {
    (rod(n, t, [u * 0.73, 0.85, -0.78], [u * 0.53, 1.21, -0.06], 0.032), rod(n, t, [u * 0.73, 0.86, 1.42], [u * 0.53, 1.21, 0.62], 0.05), rod(n, t, [u * 0.735, 0.85, 0.34], [u * 0.535, 1.21, 0.32], 0.03));
    // yan etek, hava girişi, kapı çizgileri, ayna
    (box(n, black, u * 0.86, 0.26, 0, 0.08, 0.07, 1.66), box(n, black, u * 0.846, 0.6, 0.72, 0.012, 0.2, 0.2), box(n, black, u * 0.846, 0.6, -0.62, 0.006, 0.42, 0.009), box(n, black, u * 0.846, 0.6, 0.55, 0.006, 0.42, 0.009));
    (rod(n, black, [u * 0.72, 0.88, -0.5], [u * 0.9, 0.95, -0.52], 0.018), rbox(n, t, u * 0.93, 0.97, -0.52, 0.17, 0.09, 0.11));
    // farlar, stoplar, çift egzoz
    (tilt(rbox(n, black, u * 0.6, 0.635, -1.86, 0.38, 0.05, 0.24), 0.3), tilt(rbox(n, 0xfbf6e2, u * 0.6, 0.65, -1.875, 0.32, 0.045, 0.17), 0.3));
    (box(n, black, u * 0.5, 0.7, 2.06, 0.6, 0.14, 0.03), box(n, 0xd01818, u * 0.5, 0.7, 2.078, 0.54, 0.07, 0.016));
    for (let k of [0.3, 0.44]) (rod(n, STEEL, [u * k, 0.33, 1.95], [u * k, 0.33, 2.13], 0.052), rod(n, black, [u * k, 0.33, 2.128], [u * k, 0.33, 2.134], 0.038));
    // arka kanat ayakları ve yan plakaları
    (box(n, black, u * 0.5, 1.02, 1.82, 0.03, 0.32, 0.14), box(n, t, u * 0.8, 1.2, 1.86, 0.025, 0.2, 0.4));
    // çift beyaz şerit: burun, kaput, tavan, kuyruk
    let x = u * 0.17;
    for (let [[az, ay], [bz, by]] of [[[-1.85, 0.62], [-1.3, 0.79]], [[-1.3, 0.79], [-0.8, 0.84]], [[1.46, 0.892], [2.0, 0.86]]])
      tilt(box(n, white, x, (ay + by) / 2 + 0.036, (az + bz) / 2, 0.19, 0.012, Math.hypot(bz - az, by - ay) + 0.03), -Math.atan2(by - ay, bz - az));
    box(n, white, x, 1.248, 0.28, 0.19, 0.01, 0.7);
    for (let g of [-1.24, 1.24])
      for (let k = 0; k < 10; k++) {
        let m = (d) => [u * 0.85, 0.346 + 0.372 * Math.sin(d), g - 0.375 * Math.cos(d)];
        rod(n, t, m((PI * k) / 10), m((PI * (k + 1)) / 10), 0.028);
      }
  }
  // ön ızgara, dudak, arka difüzör, kanat ve plakalar
  (box(n, black, 0, 0.4, -2.07, 1.15, 0.16, 0.03), box(n, black, 0, 0.21, -2.03, 1.72, 0.035, 0.26), box(n, black, 0, 0.34, 2.05, 1.4, 0.2, 0.05));
  tilt(rbox(n, black, 0, 1.22, 1.86, 1.6, 0.035, 0.34), 0.12);
  (box(n, 0xf6f4ea, 0, 0.4, -2.09, 0.42, 0.1, 0.012), box(n, 0xf6f4ea, 0, 0.53, 2.08, 0.46, 0.11, 0.012));
}
/** Yarış numarası: kapılarda */
function racerMarks(o) {
  for (let q of [-1, 1]) (decal(o, "07", "#15161a", 0.52, 0.34, q * 0.852, 0.62, -0.03, (q * PI) / 2, 0, "#f4f2ea"));
}
var GLASS = 3425873;
/** Dolmuş */
function makeVanBody(n, t, open) {
  let arch = (u) =>
    Array.from({ length: 11 }, (f, p) => [u - 0.4 * Math.cos((p * PI) / 10), 0.35 + 0.41 * Math.sin((p * PI) / 10)]);
  let hull = [[-2.62, 0.45], [-2.55, 0.33], ...arch(-1.6), ...arch(1.55), [2.62, 0.35], [2.69, 0.48]];
  if (open) {
    // camları açık gövde: alt yarı, tavan, direkler ve içi
    extrudeSide(n, [...hull, [2.675, 1.31], [-2.14, 1.31], [-2.24, 1.15], [-2.6, 1.0]], 1.8, t, 0.045);
    extrudeSide(n, [[2.665, 1.93], [2.5, 2.2], [-1.36, 2.22], [-1.66, 2.1], [-1.775, 1.93]], 1.8, t, 0.045);
    for (let u of [-0.905, 0.905]) {
      for (let z of [-1.5, -0.64, 0.27, 1.22, 2.22, 2.6]) box(n, t, u, 1.62, z, 0.07, 0.7, 0.09);
      rod(n, t, [u * 0.985, 1.3, -2.12], [u * 0.96, 1.96, -1.75], 0.045);
    }
    open.room.push(block(1.78, 0.03, 4.7, 0, 1.36, 0.25, 0x17181c), block(1.7, 0.12, 0.3, 0, 1.4, -1.92, 0x24262b));
    for (let z of [-0.92, 0.2, 1.12, 2.06]) for (let u of [-0.5, 0.5]) open.room.push(block(0.62, 0.32, 0.1, u, 1.5, z, 0x4a5a78));
    for (let [q, x, z] of open.people) open.folk.push(...seated(q).map((g) => g.translate(x, 1.08, z)));
  } else extrudeSide(n, [...hull, [2.66, 1.96], [2.5, 2.2], [-1.36, 2.22], [-1.66, 2.1], [-2.24, 1.15], [-2.6, 1.0]], 1.8, t, 0.045);
  let quad = (v, c) => {
    let g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(v.flat(), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g = g.toNonIndexed();
    (g.computeVertexNormals(), open ? open.glass.push(g) : part(n, g, c, 0, 0, 0));
  };
  quad([[0.8, 1.2, -2.262], [-0.8, 1.2, -2.262], [-0.74, 2.06, -1.735], [0.74, 2.06, -1.735]], GLASS);
  open ? open.glass.push(new BoxGeometry(1.42, 0.6, 0.014).toNonIndexed().translate(0, 1.6, 2.69)) : box(n, GLASS, 0, 1.6, 2.722, 1.42, 0.6, 0.014);
  for (let u of [-1, 1]) {
    for (let [z, w] of [
      [-1.06, 0.72],
      [-0.2, 0.86],
      [0.74, 0.9],
      [1.72, 0.92],
    ])
      open ? open.glass.push(new BoxGeometry(0.012, 0.62, w).toNonIndexed().translate(u * 0.925, 1.62, z)) : box(n, GLASS, u * 0.948, 1.62, z, 0.012, 0.58, w);
    box(n, 0x244f8f, u * 0.949, 1.06, 0.06, 0.01, 0.17, 5.1);
    box(n, 0xd9dde2, u * 0.95, 1.17, 0.06, 0.008, 0.03, 5.1);
    for (let z of [-1.48, -0.64, 0.27, 1.22]) box(n, DARK, u * 0.95, 1.3, z, 0.008, 1.72, 0.014);
    box(n, DARK, u * 0.95, 0.42, -0.02, 0.02, 0.09, 2.3);
    box(n, DARK, u * 0.955, 1.16, -0.86, 0.02, 0.035, 0.17);
    (rod(n, DARK, [u * 0.92, 1.42, -1.72], [u * 1.09, 1.5, -1.8], 0.018),
      rbox(n, DARK, u * 1.12, 1.52, -1.82, 0.12, 0.27, 0.07));
    (box(n, 0xfbf6e2, u * 0.7, 0.83, -2.655, 0.36, 0.2, 0.05),
      box(n, 0xf39a2c, u * 0.91, 0.83, -2.63, 0.08, 0.2, 0.07),
      box(n, 0xad1f1a, u * 0.86, 1.0, 2.72, 0.14, 0.42, 0.03),
      box(n, 0xf39a2c, u * 0.86, 1.29, 2.72, 0.14, 0.13, 0.03),
      box(n, DARK, 0, 0.47, u * 2.68, 1.86, 0.2, 0.14),
      box(n, 0xf6f4ea, 0, 0.62, u * 2.745, 0.5, 0.12, 0.02),
      box(n, DARK, 0, 0.62, u * 2.756, 0.34, 0.06, 0.006));
    for (let g of [-1.6, 1.55])
      for (let x = 0; x < 10; x++) {
        let m = (d) => [u * 0.945, 0.35 + 0.405 * Math.sin(d), g - 0.405 * Math.cos(d)];
        rod(n, DARK, m((PI * x) / 10), m((PI * (x + 1)) / 10), 0.018);
      }
  }
  box(n, DARK, 0, 0.84, -2.65, 0.92, 0.2, 0.05);
  for (let u = 0; u < 4; u++) box(n, GREY, 0, 0.77 + u * 0.045, -2.68, 0.88, 0.014, 0.012);
  (rbox(n, 0xf3f0e4, 0, 2.33, -1.35, 0.92, 0.2, 0.14), rod(n, DARK, [-0.6, 1.24, -2.25], [0.05, 1.3, -2.2], 0.012));
  for (let z of [-0.4, 0.8, 1.9]) rbox(n, 0xe3e4df, 0, 2.27, z, 1.1, 0.05, 0.6);
}
/** Kendi çizdiğimiz amblem (suv.js) */
function badge(n, kind, w, h, x, y, z, ry, rx) {
  let key = "amblem " + kind;
  labelTex.has(key) || labelTex.set(key, canvasTex(128, 128, (c) => drawBadge(c, kind, 128)));
  let m = new Mesh(new PlaneGeometry(w, h), new MeshLambertMaterial({ map: labelTex.get(key), transparent: !0, depthWrite: !1, emissive: 0x333333 }));
  ((m.rotation.order = "YXZ"), m.rotation.set(rx, ry, 0), m.position.set(x, y, z), n.add(m));
}
var labelTex = new Map();
/** Araç üstündeki yazı */
function decal(n, text, color, w, h, x, y, z, ry, rx = 0, bg = "") {
  let key = text + color + bg;
  labelTex.has(key) ||
    labelTex.set(
      key,
      canvasTex(256, Math.round((256 * h) / w), (c) => {
        let H = c.canvas.height;
        (bg && ((c.fillStyle = bg), c.fillRect(0, 0, 256, H)),
          (c.fillStyle = color),
          (c.font = "900 " + Math.round(H * 0.82) + "px sans-serif"),
          (c.textAlign = "center"),
          (c.textBaseline = "middle"),
          c.fillText(text, 128, H * 0.55, 244));
      }),
    );
  let m = new Mesh(
    new PlaneGeometry(w, h),
    new MeshLambertMaterial({ map: labelTex.get(key), transparent: !0, depthWrite: !1, emissive: 0x222222 }),
  );
  ((m.rotation.order = "YXZ"), m.rotation.set(rx, ry, 0), m.position.set(x, y, z), n.add(m));
}
/** Ambulansın kırmızı şeridi, haçı ve yazıları (minibüs gövdesinin üstüne). */
function ambulanceMarks(o) {
  for (let q of [-1, 1]) {
    decal(o, "AMBULANS", "#c81e28", 1.9, 0.34, q * 0.968, 0.86, 0.3, (q * PI) / 2);
    decal(o, "+", "#ffffff", 0.42, 0.42, q * 0.972, 0.86, -0.98, (q * PI) / 2, 0, "#c81e28");
  }
  decal(o, "ACİL", "#ffffff", 0.86, 0.19, 0, 2.33, -1.423, PI, 0, "#c81e28");
  decal(o, "AMBULANS", "#c81e28", 1.1, 0.22, 0, 1.05, 2.76, 0);
}
function addLivery(o, job) {
  if (job === "ambulans") {
    for (let u of [-1, 1]) box(o, 0xc81e28, u * 0.9555, 1.06, 0.06, 0.012, 0.19, 5.12);
    (rbox(o, 0x2356e8, -0.42, 2.36, -0.9, 0.5, 0.15, 0.24), rbox(o, 0x2356e8, 0.42, 2.36, -0.9, 0.5, 0.15, 0.24), rbox(o, 0xe8edf2, 0, 2.33, -0.9, 1.5, 0.07, 0.3));
    return;
  }
  if (job === "taksi") {
    rbox(o, 0xffd23c, 0, 1.49, 0.1, 0.52, 0.16, 0.2);
    for (let u of [-1, 1])
      for (let k = 0; k < 17; k++) box(o, k % 2 ? 0x15161a : 0xfdfdf5, u * 0.852, 0.71, -0.8 + k * 0.106, 0.008, 0.06, 0.106);
  } else {
    let blue = 0x16336f;
    (rbox(o, 0x14171d, 0, 1.44, 0.1, 1.06, 0.05, 0.26),
      rbox(o, 0x2356e8, -0.33, 1.51, 0.1, 0.42, 0.11, 0.22),
      rbox(o, 0xe02424, 0.33, 1.51, 0.1, 0.42, 0.11, 0.22),
      rbox(o, 0xd8dde4, 0, 1.51, 0.1, 0.2, 0.09, 0.2));
    for (let u of [-1, 1]) {
      (box(o, blue, u * 0.8515, 0.64, 0, 0.008, 0.3, 1.66), box(o, 0xd42a2a, u * 0.852, 0.82, 0, 0.008, 0.035, 1.66));
      rod(o, 0x20242c, [u * 0.6, 1.4, 1.0], [u * 0.6, 1.95, 1.25], 0.008);
    }
    box(o, blue, 0, 0.9, -1.55, 0.9, 0.012, 0.42);
    (rod(o, 0x14171d, [-0.7, 0.42, -2.2], [0.7, 0.42, -2.2], 0.03), rod(o, 0x14171d, [-0.62, 0.72, -2.2], [0.62, 0.72, -2.2], 0.026));
    for (let u of [-0.6, 0.6]) rod(o, 0x14171d, [u, 0.4, -2.2], [u, 0.74, -2.2], 0.026);
  }
}
// Teker: [arka yarım dingil, yarıçap]; araç numarasına göre
var WHEEL = [
    [0.592, 0.247],
    [0.683, 0.325],
    [1.24, 0.32],
    [0.64, 0.292],
    [0.683, 0.325],
    [0.683, 0.325],
    [0.74, 0.325],
    [0.683, 0.325],
    [1.24, 0.32],
    [0.683, 0.325],
    [0.7, 0.33],
    [0.683, 0.325],
    [1.24, 0.32],
    [0.7, 0.328],
    [0.7, 0.33],
    [0.71, 0.332],
    [AXLE, TYRE],
  ],
  // Yeni motorlar: [ad yazısı, ön dingil, -, lastik kalınlığı, çatal rengi, jant rengi, döküm kol sayısı]
  BIKES = {
    3: ["SERÇE", 0.61, 0, 0.031, 0xb9bec5, 0xd3d6d9, 0],
    4: ["DAĞCI", 0.74, 0, 0.042, 0xd29a2c, 0x23252b, 0],
    5: ["ŞİMŞEK", 0.7, 0, 0.066, 0x2a2c33, 0x24262d, 10],
    6: ["KARTAL", 0.94, 0, 0.062, 0xd5dae0, 0xd5dae0, 14],
    7: ["RÜZGÂR", 0.69, 0, 0.056, 0xd8a531, 0xe8c04a, 6],
    9: ["YILDIRIM", 0.69, 0, 0.056, 0xd8a531, 0xf2f4f6, 5],
    10: ["KARAYEL", 0.7, 0, 0.056, 0x1a1c21, 0x202228, 5],
    11: ["KIZIL 07", 0.7, 0, 0.066, 0x2a2c33, 0x24262d, 10],
    13: ["AKREP", 0.7, 0, 0.056, 0xd8a531, 0xd8242a, 5],
    14: ["BORA RR", 0.7, 0, 0.056, 0xd8a531, 0x17181c, 7],
    15: ["FIRTINA", 0.71, 0, 0.06, 0x1a1c21, 0xc9a13a, 5],
  };
/** Yeni motorların gövdesi. Oturuş ve gidon yeri hepsinde aynıdır, sürücü duruşu bozulmaz. */
function makeBikeBody(o, t, e, kit, front, rear, u) {
  let dark = 0x1d1f26,
    black = 0x121318,
    pipe = kit ? 0x26262b : STEEL,
    tilt = (m, x, y = 0) => ((m.rotation.x = x), (m.rotation.y = y), m),
    engine = (w = 0.24, y = 0.43) => {
      (rbox(o, 0x8c9096, 0, y, 0, w, 0.2, 0.36),
        rbox(o, 0x6d7278, 0, y - 0.1, 0.05, w * 0.92, 0.14, 0.27),
        rod(o, STEEL, [-w / 2 - 0.03, y, 0.06], [w / 2 + 0.03, y, 0.06], 0.082),
        rod(o, GREY, [-w / 2 - 0.036, y, 0.06], [w / 2 + 0.036, y, 0.06], 0.04));
    },
    muffler = (a, b, r) => {
      rod(o, pipe, a, b, r);
      let d = a.map((v, k) => (b[k] - v) * 0.07);
      rod(o, kit ? 0xe1622d : GREY, b.map((v, k) => v - d[k]), b.map((v, k) => v + d[k] * 0.1), r * 1.05);
      rod(o, black, b, b.map((v, k) => v + d[k] * 0.16), r * 0.66);
    };
  for (let m of [-1, 1])
    (rod(o, DARK, [m * 0.095, 0.35, 0.02], [m * 0.239, 0.35, 0.02], 0.025),
      rod(o, DARK, [m * 0.099, 0.899, -0.445], [m * 0.1, 1.045, -0.395], 0.03),
      // sinyal kolları ve arka plaka askısı
      rod(o, dark, [m * 0.05, 0.92, -0.53], [m * 0.17, 0.889, -0.6], 0.012),
      rod(o, dark, [m * 0.05, 0.76, 0.8], [m * 0.17, 0.731, 0.87], 0.012),
      rod(o, dark, [m * 0.05, 0.78, 0.74], [m * 0.05, 0.56, 0.955], 0.013));
  rbox(o, 16051679, 0, 0.545, 0.968, 0.235, 0.145, 0.018);
  raceBody({ o, t, e, front, rear, dark, black, tilt, engine, muffler, part, rod, rbox, puff, decal, wheel: u });
}
/** Yandan görünüşü verilen dolgun parça: list [z, y] noktaları, w en geniş yerindeki yarı eni, thin önde ve arkada ne kadar daraldığı. */
function puff(list, w, thin = [1, 1], power = 3, [cut, R] = [4, 7]) {
  let n = list.length,
    edge = [],
    at = (i) => list[(i + n) % n];
  for (let i = 0; i < n; i++)
    for (let k = 0; k < cut; k++) {
      let t = k / cut,
        [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
        f = (q) => b[q] + 0.4 * (c[q] - a[q]) * t + (3 * (c[q] - b[q]) - 0.8 * (c[q] - a[q]) - 0.4 * (d[q] - b[q])) * t * t + (2 * (b[q] - c[q]) + 0.4 * (c[q] - a[q]) + 0.4 * (d[q] - b[q])) * t * t * t;
      edge.push(k ? [f(0), f(1)] : b);
    }
  let zs = list.map((p) => p[0]),
    z0 = Math.min(...zs),
    z1 = Math.max(...zs),
    cz = list.reduce((s, p) => s + p[0], 0) / n,
    cy = list.reduce((s, p) => s + p[1], 0) / n,
    m = edge.length,
    pos = [],
    idx = [];
  for (let side of [1, -1])
    for (let r = 0; r <= R; r++) {
      let s = Math.sin((r / R) * PI * 0.5) ** 0.8,
        x = r === R ? 0 : w * (1 - s ** power) ** (1 / power);
      for (let i = 0; i <= m; i++) {
        let z = cz + (edge[i % m][0] - cz) * s,
          y = cy + (edge[i % m][1] - cy) * s,
          q = (z - z0) / (z1 - z0);
        pos.push(side * x * (q < 0.5 ? thin[0] + (1 - thin[0]) * Math.sin(q * PI) : thin[1] + (1 - thin[1]) * Math.sin(q * PI)), y, z);
        if (r && i) {
          let k = pos.length / 3 - 1,
            j = k - m - 1;
          side > 0 ? idx.push(j - 1, k - 1, k, j - 1, k, j) : idx.push(j - 1, k, k - 1, j - 1, j, k);
        }
      }
    }
  let g = new BufferGeometry();
  (g.setIndex(idx), g.setAttribute("position", new Float32BufferAttribute(pos, 3)), g.setAttribute("uv", new Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)), g.computeVertexNormals());
  return g;
}
var glowMap;
/** Ortası parlak, kenarı sönen yumuşak leke */
function glowTex() {
  return (glowMap ??= canvasTex(64, 64, (c) => {
    let g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
    (g.addColorStop(0, "#fff"), g.addColorStop(0.45, "#8a8a8a"), g.addColorStop(1, "#000"), (c.fillStyle = g), c.fillRect(0, 0, 64, 64));
  }));
}
/** Nitro alevi: egzozdan arkaya uzanan mavi koni */
function nitroFlame(to, K) {
  let g = new ConeGeometry(0.1, 0.9, 8, 1, !0).rotateX(PI / 2).translate(0, 0, 0.45),
    m = new Mesh(g, new MeshBasicMaterial({ color: 0x4fa8ff, transparent: !0, opacity: 0.8, blending: AdditiveBlending, depthWrite: !1 }));
  (K === SUV ? m.position.set(0.606, 0.236, 2.2) : m.position.set(isCar(K) ? 0.45 : K > 13 ? 0 : 0.18, isCar(K) ? 0.3 : K > 13 ? 0.93 : 0.42, isCar(K) ? 2.1 : 0.9), (m.visible = !1), to.add(m));
  return m;
}
/** Yeni motorun yan yazısı */
function bikeName(o, t) {
  let [x, y, z, hue] = { 3: [0.138, 0.63, 0.36, "#2a2a2a"], 4: [0.121, 0.705, 0.42, "#1b1b1b"], 5: [0.217, 0.845, -0.24, "#ffffff"], 6: [0.216, 0.85, -0.22, "#f0c659"], 7: [0.226, 0.555, -0.18, "#16181d"], 9: [0.226, 0.555, -0.18, "#1d4fc4"], 10: [0.224, 0.7, -0.36, "#e8ecf2"], 11: [0.217, 0.845, -0.24, "#ffffff"], 13: [0.2, 0.93, -0.14, "#ffffff"], 14: [0.19, 0.27, 0.02, "#16181d"], 15: [0.19, 0.27, 0.02, "#16181d"] }[t];
  for (let q of [-1, 1]) decal(o, BIKES[t][0], hue, 0.26, 0.075, q * x, y, z, (q * PI) / 2);
}
/** Oyuncunun arabasında görünenler: direksiyonda kendisi, varsa yanında Kübra. */
function ownCrew(D, K) {
  let red = { lady: 1, style: "uzun", hair: 0xb01820, top: 0x74172a, bottom: 0x74172a, skin: 0xe0ab84, lips: 0xa8433e },
    x = K === 8 ? 0.27 : 0.36,
    look = (q) => (q.style === KUBRA_STYLE ? red : { style: "kisa", hair: 0x17110f, top: new Color(q.style === HERO_STYLE ? heroCloth("ben", COATS[q.coat ?? 5]) : COATS[q.coat ?? 5]).getHex(), cut: "gomlek", skin: 0xd9a37e }),
    list = [[{ ...look(D), drive: 1 }, -x, 0]],
    mate = mateOf(D.tag);
  if (D === me && guestIn()) {
    // hikâyede Nuri önde, Kübra arkada
    list.push([{ style: "kivir", hair: 0xd9d5cc, top: 0x5d4a38, cut: "gomlek", skin: 0xc9976f, shades: 1 }, x, 0], [red, -0.3, 0.85]);
  } else if (D.kp?.on) list.push([red, x, 0]);
  else if (mate) list.push([look(mate), x, 0]);
  return list;
}
var SUV = 16, // Zifir V6 (suv.js)
  suvMat = polish(paintMat),
  glassMat = new MeshPhongMaterial({ color: 0x16242e, transparent: !0, opacity: 0.3, shininess: 120, specular: 0xb8c8d8, depthWrite: !1, side: DoubleSide }),
  folkMat = new MeshLambertMaterial({ vertexColors: !0 });
/** people: aracın içindekiler. Verilirse camlar saydam olur ve içi görünür. */
function makeVehicle(n, t, e, i = !1, r = !1, people = null, mod = 0) {
  let s = group(n),
    o = group(s),
    a = [],
    l = [],
    van = t === "van",
    c = van || isCar(t),
    suv = t === SUV,
    kit = { o, part, rbox, rod, ball, box, block, seated, decal: badge },
    fixed = [], // dönmeyen kaliperler
    late = null,
    h = t === 0,
    look5 = c ? null : BIKES[t],
    [, , , thick = 0.043, forkHue = STEEL, rimHue = STEEL] = look5 || [],
    u = van ? 0.34 : suv ? TYRE : c ? 0.32 : WHEEL[t][1],
    f = van ? 1.575 : suv ? AXLE : c ? 1.24 : WHEEL[t][0],
    front = look5 ? look5[1] : f,
    rim = rimOf(mod) && new Color(rimOf(mod)).getHex();
  if (rim) rimHue = rim;
  if (pipeOf(mod)) i = !0;
  for (let x of [-1, 1])
    for (let m of van ? [-0.84, 0.84] : suv ? [-TRACK, TRACK] : c ? [-0.787, 0.787] : [0]) {
      let d = group(s, m, u, x < 0 ? -front : f);
      if (suv) {
        let k = group(s, m, u, x < 0 ? -front : f);
        (suvWheel(kit, d, Math.sign(m), rim), suvCaliper(kit, k, Math.sign(m), -x));
        for (let q of [d, k]) (bake(q), (q.children[0].material = suvMat));
        (a.push(d), fixed.push(k));
        continue;
      }
      if (
        (a.push(d),
        (part(
          d,
          new TorusGeometry(u - (c ? 0.094 : h ? 0.055 : thick), c ? 0.094 : h ? 0.055 : thick, 8, 28),
          DARK,
          0,
          0,
          0,
        ).rotation.y = PI / 2),
        (part(d, new TorusGeometry(u - (c ? 0.157 : h ? 0.117 : 0.048 + thick), 0.018, 8, 32), rimHue, 0, 0, 0).rotation.y =
          PI / 2),
        // Karayel'in arka lastiği geniştir: iki yanına da birer halka
        (hasRaceBody(t)) && x === 1 && [-0.034, 0.034].forEach((q) => (part(d, new TorusGeometry(u - 0.072, 0.066, 8, 28), DARK, q, 0, 0).rotation.y = PI / 2)),
        rod(d, GREY, [-0.075, 0, 0], [0.075, 0, 0], 0.077),
        c)
      ) {
        (rod(d, 3420986, [-0.047, 0, 0], [0.047, 0, 0], 0.209), rod(d, STEEL, [-0.09, 0, 0], [0.09, 0, 0], 0.078));
        for (let y of [-1, 1])
          part(d, new TorusGeometry(0.175, 0.013, 5, 18), STEEL, y * 0.067, 0, 0).rotation.y = PI / 2;
      }
      let cast = look5?.[6], // döküm jant: az ve kalın kol
        M = c ? 6 : h ? 10 : cast || 28;
      if (t === 4) for (let y = 0; y < 26; y++) {
        // arazi lastiğinin dişleri
        let q = (y * 2 * PI) / 26;
        box(d, DARK, y % 2 ? 0.026 : -0.026, u * Math.cos(q), u * Math.sin(q), 0.04, 0.03, 0.038).rotation.x = q;
      }
      if (!c && !h)
        for (let y of [-1, 1])
          ((part(d, new TorusGeometry(0.251, 0.008, 5, 36), STEEL, y * 0.024, 0, 0).rotation.y = PI / 2),
            rod(d, STEEL, [y * 0.06, 0, 0], [y * 0.076, 0, 0], 0.063),
            rod(d, GREY, [y * 0.076, 0, 0], [y * 0.084, 0, 0], 0.026));
      for (let y = 0; y < M; y++) {
        let _ = (y * 2 * PI) / M;
        rod(
          d,
          rim || (t === 8 ? 0xe0b040 : cast ? rimHue : STEEL),
          [c ? Math.sign(m) * 0.076 : y % 2 ? 0.038 : -0.038, Math.sin(_ + 0.43) * 0.05, Math.cos(_ + 0.43) * 0.05],
          [
            c ? Math.sign(m) * 0.067 : 0,
            Math.sin(_) * (u - (c ? 0.146 : 0.086)),
            Math.cos(_) * (u - (c ? 0.146 : 0.086)),
          ],
          h || c ? 0.021 : hasRaceBody(t) ? 0.02 : cast ? 0.017 : 0.0038,
        );
      }
      if (!c && isClassic(t)) classicHub(d, t, x, kit);
      if ((x === 1 && !c && (t > 3 || t === 1) && addModel(d, "rear"), i && !c))
        for (let y of [-1, 1])
          part(d, new TorusGeometry(u - (h ? 0.062 : 0.071), 0.006, 5, 32), 16756277, y * 0.019, 0, 0).rotation.y =
            PI / 2;
      (bake(d), (d.children[0].material = paintMat));
    }
  let open = c && people ? { people, glass: [], room: [], folk: [] } : null;
  if (suv) late = suvBody(kit, e, open, neonOf(mod));
  else if (c) (t === 8 ? makeRacerBody(o, e, open) : van ? makeVanBody(o, e, open) : makeCarBody(o, e, open), typeof r === "string" && addLivery(o, r));
  else {
    for (let x of [-1, 1]) {
      let m = group(s, 0, u, x < 0 ? -front : f);
      l.push(m);
      for (let d of [-1, 1]) {
        let M = d * 0.091;
        if (x < 0) {
          let y = (front - 0.477) / (0.989 - u);
          (rod(o, forkHue, [M, u + 0.11, -front + 0.11 * y], [M, 0.989, -0.477], look5 ? 0.031 : 0.026),
            rod(m, GREY, [M, 0, 0], [M, 0.24, 0.24 * y], 0.037),
            rod(m, STEEL, [M, 0.214, 0.214 * y], [M, 0.23, 0.23 * y], 0.041));
        } else {
          rod(m, GREY, [M, 0, 0], [M, 0.412 - u, -f], 0.032);
          if (hasRaceBody(t) || MONO[t]) continue; // tek amortisörü gövdenin içinde
          (rod(m, STEEL, [M, 0, 0], [M, 0.704 - u, 0.51 - f], 0.021));
          let y = [];
          for (let _ = 0; _ <= 84; _++) {
            let T = _ / 84,
              E = T * 14 * PI;
            y.push(new Vector3(M + 0.036 * Math.cos(E), 0.06 + T * (0.6 - u), T * (0.51 - f) + 0.036 * Math.sin(E)));
          }
          part(m, new TubeGeometry(new CatmullRomCurve3(y), 84, 0.008, 5), h ? GREY : STEEL, 0, 0, 0);
        }
      }
      (bake(m), (m.children[0].material = paintMat));
    }
    for (let x of [-1, 1]) {
      (ball(o, 12112602, x * 0.343, 1.297, -0.536, 0.071, 0.046, 0.012),
        rod(o, STEEL, [x * 0.213, 1.12, -0.54], [x * 0.36, 1.118, -0.59], 0.009),
        rod(o, STEEL, [0, 0.949, -0.48], [x * 0.31, 1.116, -0.522], 0.02),
        rod(o, DARK, [x * 0.21, 1.116, -0.522], [x * 0.38, 1.116, -0.522], 0.029),
        rod(o, GREY, [x * 0.228, 1.1, -0.522], [x * 0.343, 1.297, -0.558], 0.009),
        ball(o, DARK, x * 0.343, 1.297, -0.558, 0.081, 0.056, 0.029));
      for (let m of hasRaceBody(t) ? [] : [-0.6, 0.87]) ball(o, 15365144, x * 0.185, m < 0 ? 0.889 : 0.731, m, 0.044, 0.042, 0.048);
    }
    if (isClassic(t)) classicBody({ o, t, e, kit: i, front, rear: f, u, part, rod, rbox, box, ball, puff, tilt: (m, x, y = 0) => ((m.rotation.x = x), (m.rotation.y = y), m), decal, model: (q) => addModel(o, q) });
    else makeBikeBody(o, t, e, i, front, f, u);
  }
  if (r && !c) {
    let x = h ? 0.68 : 0.747;
    (rbox(o, 14962972, 0, 1.01, x, 0.465, 0.31, 0.367), rbox(o, 2501168, 0, 1.174, x, 0.477, 0.057, 0.378));
    for (let m of [-1, 1])
      (box(o, 2303531, m * 0.143, 1.02, x + 0.184, 0.032, 0.287, 0.012),
        box(o, 16772521, m * 0.234, 1.01, x, 0.006, 0.04, 0.314));
    box(o, 16770732, 0, 1.04, x + 0.186, 0.206, 0.095, 0.008);
    for (let m = 0; m < 3; m++) box(o, 12006680, 0, 1.015 + 0.024 * m, x + 0.193, 0.121 - m * 0.022, 0.009, 0.005);
  }
  bake(o);
  o.children[0].material = suv ? suvMat : paintMat;
  c || (o.userData.late ? o.userData.late() : bikeName(o, t));
  t === 8 && racerMarks(o);
  late?.();
  if (r === "taksi") for (let q of [0, PI]) decal(o, "TAKSİ", "#15161a", 0.46, 0.14, 0, 1.49, 0.1 + (q ? -0.103 : 0.103), q);
  if (r === "polis") {
    for (let q of [-1, 1]) decal(o, "POLİS", "#ffffff", 1.05, 0.26, q * 0.858, 0.64, 0.02, (q * PI) / 2);
    (decal(o, "POLİS", "#ffffff", 0.8, 0.24, 0, 0.912, -1.55, PI, -PI / 2), decal(o, "POLİS", "#16336f", 0.6, 0.15, 0, 0.83, 2.075, 0));
  }
  if (van) {
    r === "ambulans" ? ambulanceMarks(o) : (decal(o, "DOLMUŞ", "#b3201c", 0.86, 0.17, 0, 2.33, -1.423, PI), decal(o, "ZEYTİNLİ", "#16336f", 0.62, 0.15, -0.36, 1.3, -2.215, PI, -0.55, "#f7f4e6"));
  }
  if (open) {
    let clean = (g) => (g.deleteAttribute("uv"), g.index ? g.toNonIndexed() : g),
      inside = new Mesh(mergeGeometries([...open.room, ...open.folk].map(clean)), folkMat),
      pane = new Mesh(mergeGeometries(open.glass.map(clean)), suv ? tintMat : glassMat);
    pane.renderOrder = 3;
    inside.userData.noShadow = pane.userData.noShadow = !0;
    (o.add(inside, pane), (s.userData.inside = inside));
  }
  let p = new Mesh(new BoxGeometry(c ? 0.39 : 0.16, c ? 0.12 : 0.07, 0.018), glowMat);
  (p.position.set(0, c ? 0.784 : 0.714, c ? 2.097 : 0.93), (p.visible = !1), s.add(p));
  if (c) {
    // araçta iki stop lambası
    ((p.geometry = mergeGeometries([-1, 1].map((q) => new BoxGeometry(van ? 0.14 : 0.3, van ? 0.3 : 0.1, 0.018).translate(q * (van ? 0.86 : 0.59), 0, 0)))),
      p.position.set(0, van ? 1.0 : 0.665, van ? 2.738 : 2.117));
  }
  if (suv) ((p.geometry = brakeShape()), p.position.set(0, 0, 0));
  let g = t === 1 || t === 4 || t === 5 || t === 7 || t > 9 ? makeChain(s) : null,
    lamps = headlamps(van ? "van" : suv ? "suv" : c ? "car" : h ? "scooter" : "moto");
  s.add(lamps);
  // Uzaktaki arabada dört teker tek, sade bir parçadır.
  let plain;
  s.userData.far = (on) => {
    if (!c || (plain?.visible ?? !1) === on) return;
    if (!plain) {
      let list = [];
      for (let d of a) {
        let q = group(s, d.position.x, d.position.y, d.position.z);
        if (suv) q.scale.x = 1.28;
        (rod(q, DARK, [-0.095, 0, 0], [0.095, 0, 0], u), rod(q, STEEL, [-0.101, 0, 0], [0.101, 0, 0], u * (suv ? 0.8 : 0.56)), rod(q, 0x34343a, [-0.106, 0, 0], [0.106, 0, 0], u * 0.2));
        list.push(q);
      }
      plain = group(s);
      for (let q of list) plain.attach(q);
      bake(plain);
      plain.children[0].material = paintMat;
    }
    plain.visible = on;
    for (let d of [...a, ...fixed]) d.visible = !on;
  };
  return (
    (s.userData.roll = (x, m, d = !1, M = 0) => {
      lamps.visible = look.night.value > 0.12;
      for (let y of l)
        ((y.position.y = pitchHeight(u, y.position.z, M)),
          y.position.z > 0 && (y.scale.y = (0.704 - y.position.y) / (0.704 - u)));
      ((p.visible = d), g?.(x, pitchHeight(u, f, M) - u));
      for (let y of a)
        ((y.position.y = pitchHeight(u, y.position.z, M)),
          (y.rotation.order = "YXZ"),
          (y.rotation.x -= x / u),
          y.position.z < 0 && (y.rotation.y = -m * (c ? 0.27 : 0.46)));
      fixed.forEach((y, k) => ((y.position.y = a[k].position.y), (y.rotation.y = a[k].rotation.y)));
    }),
    s
  );
}
// Yere düşen gölge: nesne güneş yönünde zemine yatırılıp bir kez daha çizilir.
// Zemin yüksekliği (yol, kaldırım, meydan) gölgelendiricide hesaplanır.
var planarMat = new ShaderMaterial({
  transparent: !0,
  side: DoubleSide,
  depthWrite: !1,
  stencilWrite: !0,
  stencilFunc: EqualStencilFunc,
  stencilRef: 0,
  stencilZPass: IncrementStencilOp,
  uniforms: { strength: { value: 0.44 }, least: { value: -1 }, hills: { value: Object.assign(new DataTexture(HILLS.y, HILLS.nx, HILLS.nz, RedFormat, FloatType), { needsUpdate: !0 }) } },
  // least: büyük yapıların içinde gölgenin düştüğü döşeme
  vertexShader: `${GROUND_GLSL}
    uniform float least;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      float g=max(ground(p.xz),least);
      vec2 q=p.xz+vec2(.667,-.452)*max(0.,p.y-g);
      g=max(ground(q),least);
      p.xz+=vec2(.667,-.452)*max(0.,p.y-g);
      p.y=g;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
  fragmentShader: "uniform float strength;void main(){gl_FragColor=vec4(.05,.055,.1,strength);}",
});
planarMat.forceSinglePass = !0;
function castPlanar(root) {
  let list = [];
  root.traverse((m) => {
    m.isMesh && !m.isInstancedMesh && !m.material.transparent && !m.userData.noShadow && list.push(m);
  });
  return list.map((m) => {
    let s = new Mesh(m.userData.shadowShape || m.geometry, planarMat);
    return ((s.frustumCulled = !1), (s.renderOrder = 1), m.add(s), s);
  });
}
/** Ayağın bastığı yükseklik. */
function groundY(x, z) {
  let r = roomAt(x, z);
  if (r >= 0 || inGarage(x, z)) return r >= FIRST_HALL ? 0.155 : 0.15;
  return onPier(x, z) ? Math.min(0.42, 0.122 + Math.max(0, z - 176) * 0.3) : groundAt(x, z);
}
function disposeTree(n) {
  (n.removeFromParent(),
    n.traverse((t) => {
      (t.isMesh &&
        (t.isInstancedMesh && (t.dispose(), t.material.dispose()),
        t.geometry.dispose(),
        t.material.transparent &&
          !t.material.isShaderMaterial &&
          (t.parent?.parent?.userData.roll && t.material.map?.dispose(), t.material.dispose())),
        t.isSprite && (t.material.map.dispose(), t.material.dispose()));
    }));
}
// Dükkân sahipleri: [x, z, ad, renk, karşılama sözü (talk.js, esnaf grubu)]
var KEEPERS = [
  [27, 27, "Murat", "#13645d", 0],
  [27, -27, "Sevim", "#954330", 3],
  null,
  [27, -16, "Barış", "#27517b", 4],
  [-27, -81, "Hasan", "#a54b29", 5],
  [81, 27, "Cem", "#376044", 6],
  [-27, 81, "Ali", "#734753", 7],
  null,
  [-27, -27, "Orhan", "#283e53", 8],
];
/** İçinde bulunulan yer: dükkânın sırası, büyük yapılarda FIRST_HALL + sırası, dışarıda -1. */
function roomAt(n, t) {
  for (let i = 0; i < KEEPERS.length; i++) {
    let e = KEEPERS[i];
    if (e && Math.abs(n - e[0]) < 4 && Math.abs(t - e[1]) < 4) return i;
  }
  let h = hallAt(n, t);
  return h < 0 ? -1 : FIRST_HALL + h;
}
// Yere sabit eşyalar 4, duvarlar 12 metrelik karelerde durur; her adımda yalnızca yakındaki karelere bakılır.
var posts = new Map(),
  wallGrid = new Map(),
  WALL_CELL = 12,
  WALL_PAD = 1.2, // duvar, bu kadar yakınındaki karelere de yazılır
  SPAN = 4096, // karenin sırası: harita ne kadar büyürse büyüsün iki kare aynı sayıya düşmez
  NONE = [],
  postsAt = (i, j) => posts.get(i * SPAN + j) || NONE;
/**
 * Yere sabit eşya: yeri, yarıçapı ve boyu. Boyu görüş ile siper hesabı içindir (3: ağaç, direk).
 * Direğin ve ağacın içinden geçilir: yürüyen de süren de takılmaz. Mahalleli yine çevresinden dolaşır.
 */
function addPost(n, t, e, h = 3) {
  let i = Math.floor(n / 4) * SPAN + Math.floor(t / 4);
  (posts.has(i) || posts.set(i, []), posts.get(i).push([n, t, e, h, h >= 3 && e < 0.6]));
}
// Araba gövdesinin yarı eni ve yarı boyu
var CAR_BODY = [0.86, 2.08],
  SUV_BODY = [0.96, 2.18],
  bodyOf = (b) => (b === 16 ? SUV_BODY : CAR_BODY),
  VAN_BODY = [0.94, 2.72],
  TANKER_BODY = [1.22, 5.1];
/** Dairenin döndürülmüş kutuya uzaklığı ve kutudan dışarı yönü: [uzaklık, x, z]. İçerideyse uzaklık eksidir. */
function boxGap(x, z, bx, bz, a, [w, l]) {
  let c = Math.cos(a),
    s = Math.sin(a),
    u = (x - bx) * c + (z - bz) * s,
    v = (z - bz) * c - (x - bx) * s,
    du = Math.abs(u) - w,
    dv = Math.abs(v) - l,
    p,
    q,
    d;
  if (du > 0 || dv > 0) {
    ((p = Math.max(0, du) * Math.sign(u)), (q = Math.max(0, dv) * Math.sign(v)));
    ((d = Math.hypot(p, q)), (p /= d), (q /= d));
  } else du > dv ? ((d = du), (p = Math.sign(u) || 1), (q = 0)) : ((d = dv), (p = 0), (q = Math.sign(v) || 1));
  return [d, p * c - q * s, p * s + q * c];
}
/** Yalnız uzaklık gerekince: aynı hesap, dizi açmadan. */
function boxDist(x, z, bx, bz, a, size) {
  let c = Math.cos(a),
    s = Math.sin(a),
    du = Math.abs((x - bx) * c + (z - bz) * s) - size[0],
    dv = Math.abs((z - bz) * c - (x - bx) * s) - size[1];
  return du > 0 || dv > 0 ? Math.hypot(Math.max(0, du), Math.max(0, dv)) : Math.max(du, dv);
}
/** Kaldırım kenarındaki bütün arabalar: hep duranlar ve hikâyenin arabaları. */
var standing = { from: null, list: [] };
function standingCars() {
  let from = taleCars();
  if (standing.from !== from) standing = { from, list: [...PARKED, ...from.map((c) => [c.x, c.z, c.a])] };
  return standing.list;
}
/** Yayanın park etmiş arabaya değmesi. Daire yayanın gezinme payını içerir; gövdeye değene kadar yaklaşabilir. */
function hitParked(n, t, e, i) {
  let list = standingCars();
  for (let k = 0; k < list.length; k++) {
    let c = list[k];
    if (Math.abs(n - c[0]) > 3.4 || Math.abs(t - c[1]) > 3.4) continue;
    let d = boxDist(n, t, c[0], c[1], c[2], CAR_BODY);
    if (d < Math.max(0.2, e - 0.18) && (!i || d <= boxDist(i.x, i.z, c[0], c[1], c[2], CAR_BODY))) return !0;
  }
  return !1;
}
/** Kübra parkta mı? Oyuncu Kübra’ysa orada ikinci bir Kübra durmaz. */
var kubraWaits = (n) => n?.style !== KUBRA_STYLE_ID && !n?.kp && !n?.kgone,
  KUBRA_STYLE_ID = 15;
/** Duran arabaya ya da yere sabit eşyaya değiyor mu? all: direk ve ağaç da sayılsın (mahalleli onların içinden geçmez). */
function hitPost(n, t, e, i, all) {
  if (hitParked(n, t, e, i)) return !0;
  if (i?.tale && taleHit(n, t, e, i)) return !0;
  if (kubraWaits(i)) {
    let l = Math.hypot(n - KUBRA.x, t - KUBRA.z);
    if (l < 0.26 + e && (!i || l <= dist(i, KUBRA))) return !0;
  }
  let r = Math.floor(n / 4),
    s = Math.floor(t / 4);
  for (let o = r - 1; o <= r + 1; o++)
    for (let a = s - 1; a <= s + 1; a++) {
      let list = postsAt(o, a);
      for (let k = 0; k < list.length; k++) {
        let p = list[k];
        if (p[4] && !all) continue;
        let d = (n - p[0]) ** 2 + (t - p[1]) ** 2;
        if (d < (p[2] + e) ** 2 && (!i || d <= (i.x - p[0]) ** 2 + (i.z - p[1]) ** 2)) return !0;
      }
    }
  return !1;
}
/** Mahallelinin yürüdüğü yolda ağaç ve direk de engeldir. */
var hitAnyPost = (x, z, r, from) => hitPost(x, z, r, from, !0);
// Kaldırımın ortası boştur: saksılar ve çay ocağının masaları duvar dibinde durur.
var SQUARE_TREES = Array.from({ length: 8 }, (_, i) => [-27 + 18 * Math.cos((i * Math.PI) / 4 + 0.39), 27 + 18 * Math.sin((i * Math.PI) / 4 + 0.39)]),
  PLANTERS = [
    [7.6, -33.33],
    [-7.6, -20.67],
    [7.6, -20.67],
    [20.67, 7.6],
    [33.33, 7.6],
    [7.6, 33.33],
  ];
function placePosts() {
  for (let [x, z] of SQUARE_TREES) addPost(x, z, 0.23);
  for (let [x, z] of PLANTERS) addPost(x, z, 0.29, 0.9);
  for (let [e, t] of CAFE) {
    addPost(e, t, 0.54, 0.8);
    for (let i of [-1, 1]) addPost(e, t + i * 0.76, 0.34, 0.85);
  }
  for (let t of [14.33, -14.33]) (addPost(7.42, t - 3.29, 0.52, 1.15), addPost(7.44, t + 3.13, 0.39, 0.85));
  for (let t = -1; t <= 1; t++) addPost(4.79 + t * 0.57, -9.4 - t * 0.36, 0.31, 1);
}
var onlineRules = !0,
  fullRules = () => !room || onlineRules,
  // Arabalar yolun bir ucundan öbürüne gider, uçta dönüp karşı şeritten geri gelir.
  // [eksen, yolun çizgisi, turun neresinde olduğu (m), tür, turun ortası, ortadan uca (m)]; son ikisi yazılmazsa 0 ve 162
  TURN = 2.6,
  CARS = [
    ["z", -54, 0, "taksi"],
    ["z", -54, 214, "araba"],
    ["z", -54, 440, "araba"],
    ["z", 54, 60, "araba"],
    ["z", 54, 290, "dolmus"],
    ["z", 54, 520, "araba"],
    ["z", 0, 120, "taksi"],
    ["z", 0, 345, "araba"],
    ["z", 0, 565, "araba"],
    ["x", -54, 30, "dolmus"],
    ["x", -54, 260, "araba"],
    ["x", -54, 480, "taksi"],
    ["x", 54, 90, "araba"],
    ["x", 54, 305, "taksi"],
    ["x", 54, 540, "araba"],
    ["x", 0, 10, "araba"],
    ["x", 0, 235, "dolmus"],
    ["x", 0, 455, "araba"],
    ["z", -108, 150, "araba"],
    ["z", -108, 480, "dolmus"],
    // x=108 caddesi köprüden geçer: karşı yakanın sonuna kadar gidip gelirler
    ["z", 108, 40, "araba", 324, 486],
    ["z", 108, 370, "taksi", 324, 486],
    ["x", -108, 200, "araba"],
    ["x", -108, 530, "araba"],
    ["x", 108, 110, "taksi"],
    ["x", 108, 430, "araba"],
    ...[610, 850, 1100, 1345, 1590, 1800].map((s, i) => ["z", 108, s, ["araba", "dolmus", "araba", "taksi", "araba", "araba"][i], 324, 486]),
    // karşı yaka
    ...[[648, 60, "araba"], [648, 330, "dolmus"], [648, 520, "araba"], [702, 140, "taksi"], [702, 390, "araba"], [702, 600, "araba"], [756, 20, "araba"], [756, 270, "taksi"], [756, 480, "araba"]].map(([r, s, k]) => ["x", r, s, k]),
    ...[[-108, 40, "araba"], [-54, 120, "taksi"], [-54, 330, "araba"], [0, 60, "araba"], [0, 290, "dolmus"], [54, 200, "araba"]].map(([r, s, k]) => ["z", r, s, k, 702, 108]),
    // otoban: son sayı hız katı; bu yolda araçlar 88 km/sa gider ve seyrektir
    ...[[0, "araba"], [230, "dolmus"], [430, "araba"], [655, "taksi"], [850, "araba"], [1080, "dolmus"], [1290, "araba"]].map(([s, k]) => ["z", 0, s, k, 2740, 361, 3.5]),
    // Yenişehir
    ...[[4104, 20, "taksi"], [4104, 220, "araba"], [4158, 90, "araba"], [4158, 300, "dolmus"], [4212, 150, "araba"], [4212, 350, "taksi"]].map(([r, s, k]) => ["x", r, s, k, 0, 98]),
    // otobanın öbür araçları: [yer, şerit (0 iç), tür]. Üç şerit de kullanılır, aralarından makas atılır.
    ...[[60, 1], [74, 2, "tanker"], [120, 0], [160, 1, "taksi"], [300, 2, "tanker"], [312, 1], [370, 0], [500, 1, "dolmus"], [512, 2], [560, 0], [600, 1], [730, 2, "tanker"], [742, 0], [790, 1], [930, 0], [944, 2, "tanker"], [1000, 2], [1150, 1], [1162, 0, "taksi"], [1220, 2, "tanker"], [1360, 1], [1372, 2], [1420, 0]].map(([s, lane, k = "araba"]) => ["z", 0, s, k, 2740, 361, 3.5, lane]),
  ],
  /** Aracın bir turu (m) ve önünden geçtiği ışıklı kavşaklar. */
  LAPS = CARS.map((c) => 4 * (c[5] || 162) + 2 * Math.PI * TURN),
  CROSSINGS = CARS.map(([ax, road, , , mid = 0, half = 162]) => (mid > 3e3 || road > 3e3 || (ax === "z" && mid > 2e3) ? [] : ax === "x" ? ROADS.slice(1, -1) : [...ROADS.slice(1, -1), ...FAR_ROADS.slice(1, -1)]).filter((c) => Math.abs(c - mid) < half - 1)),
  // Kaldırımda yürüyenlerin yolu: [eksen, yolun çizgisi, yanı, yol ortasına uzaklığı, yürüyüşün ortası]
  WALKS = [
    ["z", 0, 1, 6.6],
    ["z", -54, -1, 6.85],
    ["z", 54, 1, 7.05],
    ["z", 0, -1, 6.75],
    ["z", 0, 1, 7.25],
    ["x", 0, 1, 7.15],
    ["x", 0, -1, 6.95],
    ["x", 54, 1, 6.85],
    ["x", -54, -1, 7.05],
    ["z", -54, 1, 7.15],
    ["z", 54, -1, 6.75],
    ["x", 54, -1, 7.05],
    ["x", -54, 1, 6.85],
    ["x", 0, 1, 6.65],
    ["z", 0, -1, 7.15],
    // düğünden dönenler, sahile inenler, çarşıya çıkanlar
    ["z", 0, 1, 6.95],
    ["x", 0, -1, 7.15],
    ["z", 0, -1, 6.95],
    ["x", 0, 1, 6.85],
    ["x", 162, 1, 7.3],
    ["x", 162, 1, 7.15, 108],
    ["x", 162, 1, 7.3, -54],
    ["x", 108, 1, 6.95],
    ["x", 108, 1, 7.15, 54],
    ["z", 54, 1, 6.95, -54],
    ["z", -54, -1, 6.95, 54],
    ["z", 108, 1, 7.05],
    ["x", 54, 1, 7.15, -54],
    ["z", 0, 1, 6.95, 108],
    // karşı yakada dolaşanlar
    ["x", 648, 1, 6.95],
    ["x", 648, -1, 7.05, 54],
    ["z", 0, 1, 6.95, 702],
    ["z", 0, -1, 7.15, 648],
    ["x", 702, 1, 7.05, 54],
    ["x", 702, -1, 6.95, -54],
    ["z", 54, -1, 6.85, 702],
    ["z", 108, 1, 7.15, 702],
    ["z", -108, 1, 6.95, 756],
    ["x", 756, -1, 7.15, -108],
    ["x", 594, -1, 7.3, 0],
    ["x", 594, 1, 7.15, 54],
    ["x", 756, 1, 6.95, 108],
    ["z", -108, -1, 7.05, 648],
    // köprüden yürüyerek geçenler; son sayı: önlerinde kavşak yok
    ["z", 108, 1, 5.8, 262, 1],
    ["z", 108, -1, 5.8, 446, 1],
    // Pınarköy’ün içinde dolaşanlar
    ["x", 1117, 1, 6.2, -80, 1],
    ["z", -80, 1, 6, 1134, 1],
    ["z", -80, -1, 6.4, 1142, 1],
    // Yenişehir
    ["x", 4104, 1, 6.95, 0],
    ["x", 4104, -1, 7.1, -54],
    ["x", 4158, 1, 6.95, 54],
    ["x", 4158, -1, 7.1, 0],
    ["x", 4212, 1, 6.95, -54],
    ["x", 4212, -1, 7.1, 54],
  ],
  WALKERS = 9 + WALKS.length,
  walkerGroup = (n) => (n < 5 ? 0 : n < 9 ? 1 : n - 7),
  GROUPS = WALKERS - 7,
  walkerSpeed = (n) => 1.18 + (n % 4) * 0.09,
  walkerPeriod = (n) => (n < 5 ? 32 / 1.12 : n < 9 ? 22 / 0.94 : 190 / walkerSpeed(n)),
  delays = {
    c: CARS.map(() => 0),
    cf: CARS.map(() => 1),
    w: Array(GROUPS).fill(0),
    wf: Array(GROUPS).fill(1),
    stuck: CARS.map(() => 0),
    // çevrim içinde odanın saatine göre kapatılacak fark
    fix: { c: CARS.map(() => 0), w: Array(GROUPS).fill(0) },
    at: null, // trafiğin en son hesaplandığı an
    gap: !1, // uzun bir ara verildi: çevrim içinde önce arkadaşların saati alınır
  },
  delayed = (t, d, p) => ((t -= d % p) < 0 ? t + p : t);
/** Trafik ışığı: bütün kavşaklarda ortak, saate bağlı. 0 yeşil, 1 sarı, 2 kırmızı. */
function lightAt(t) {
  let c = t % 36;
  return {
    z: c < 14 ? 0 : c < 16 ? 1 : 2,
    x: c < 17.5 ? 2 : c < 31.5 ? 0 : c < 33.5 ? 1 : 2,
    // yaya, karşıya geçmeye yalnızca yeşilin başında çıkar
    walk: { z: c < 5, x: c > 17.5 && c < 22.5 },
  };
}
function holdTraffic(t) {
  for (let k of ["c", "w"]) for (let i = 0; i < delays[k].length; i++) delays[k][i] += t;
  delays.at != null && (delays.at += t);
}
var bodyOf = (i) => (CARS[i][3] === "dolmus" ? VAN_BODY : CARS[i][3] === "tanker" ? TANKER_BODY : CAR_BODY),
  /** Otobandaki aracın şeridi: 0 iç, 2 dış */
  laneOf = (i) => (CARS[i][6] ? (CARS[i][7] ?? 2 - (i % 2)) : 0);
function driverSays(i, ticks) {
  let [voice] = voiceOf("car", i, CARS[i][3]),
    say = pickLine("sofor", voice);
  chat.set("car" + i, { say, t: holdFor(voice, say, ticks) });
}
// Trafiğin önüne çıkabilecekler dörtlü dörtlü durur: [x, z, yarı en, yarı boy]. Diziler her adımda yeniden
// doldurulur, yenisi açılmaz; bellek dolup boşalırken oyun takılmasın diye.
var inWay = [],
  backing = [], // geri çekilmekte olan araçlar
  feet = [],
  oneCar = [0, 0, 0, 0],
  carsNow = [],
  walkNow = [],
  groupGo = [],
  roomAhead = 0, // clearAhead'in ikinci yanıtı: önündeki boş yol
  inside = 0; // üçüncüsü: önündeki aracın ne kadar içine girmiş (m)
function putInWay(p, b) {
  let s = Math.abs(Math.sin(p.a)),
    c = Math.abs(Math.cos(p.a)),
    w = b == null ? 0.3 : isCar(b) ? 0.9 : 0.4,
    l = b == null ? 0.3 : isCar(b) ? 2.1 : 1;
  inWay.push(p.x, p.z, s * l + c * w, c * l + s * w);
}
function crowdInWay(p) {
  p.seat || putInWay(p, p.ride ? p.b : null);
  p.park && putInWay(p.park, p.park.car ? 2 : 1);
  p.kp && !p.kp.on && putInWay(p.kp, null);
  let mob = p.mob || NONE,
    cars = p.law?.cars || NONE;
  for (let k = 0; k < mob.length; k++) (mob[k].dead && mob[k].t > 600) || putInWay(mob[k], null); // epeydir yatan ölü yolu kapatmaz
  for (let k = 0; k < cars.length; k++) putInWay(cars[k], 2);
}
/** Baktığı yönde en yakın engele göre hız payı (0–1); önündeki boş yolu roomAhead'e yazar. */
function clearAhead(list, x, z, h, w, l, g, q, sight = 30) {
  let m = 1,
    room = 1e3,
    deep = 0,
    s = Math.sin(h),
    c = Math.cos(h),
    as = Math.abs(s),
    ac = Math.abs(c);
  for (let i = 0; i < list.length; i += 4) {
    let dx = list[i] - x,
      dz = list[i + 1] - z,
      y = dx * s - dz * c;
    if (y <= 0 || y > sight || Math.abs(dx * c + dz * s) >= w + ac * list[i + 2] + as * list[i + 3] + 0.16) continue;
    let gap = y - l - as * list[i + 2] - ac * list[i + 3];
    room = Math.min(room, gap - 0.35);
    if (list[i + 2] + list[i + 3] > 1) deep = Math.max(deep, -gap);
    m = Math.min(m, clamp((gap - g) / q, 0, 1));
  }
  roomAhead = Math.max(0, room);
  inside = deep;
  return m;
}
/**
 * Trafiğin bir adımı. Geçen süre her çağrıda ölçülür: telefon takılsa, vuruşta görüntü donsa ya da
 * çevrim içi oyundan bir süre çıkılsa bile araç önündeki boşluktan fazla ilerleyemez.
 */
function stepTraffic(n, t, P = NONE) {
  if (t == null) return;
  let dt = delays.at == null ? STEP : t - delays.at;
  delays.at = t;
  if (dt === 0) return;
  if (!(dt > 0 && dt < 36e3)) dt = STEP;
  // Önce herkes olduğu yerde tutulur, sonra önündeki boşluk kadar ilerletilir.
  for (let i = 0; i < delays.c.length; i++) delays.c[i] += dt;
  for (let i = 0; i < delays.w.length; i++) delays.w[i] += dt;
  if (dt > 1.5) ((dt = 1.5), (delays.gap = !0));
  let ticks = dt * 60,
    ease = (list, i, m) => (list[i] = m < list[i] ? m : Math.min(m, list[i] + ticks / 90)),
    light = lightAt(t);
  inWay.length = 0;
  crowdInWay(n);
  for (let k = 0; k < P.length; k++) crowdInWay(P[k]);
  for (let i = 0; i < WALKERS; i++) {
    let w = (walkNow[i] = walkerAt(i, t));
    ((feet[4 * i] = w[0]), (feet[4 * i + 1] = w[1]), (feet[4 * i + 2] = feet[4 * i + 3] = 0.3));
  }
  for (let i = 0; i < CARS.length; i++) carsNow[i] = trafficAt(i, t);
  for (let i = 0; i < CARS.length; i++) {
    let ax = CARS[i][0],
      road = CARS[i][1],
      start = CARS[i][2],
      x = carsNow[i][0],
      z = carsNow[i][1],
      h = carsNow[i][3],
      l = bodyOf(i)[1],
      fast = CARS[i][6] || 1,
      m = clearAhead(inWay, x, z, h, 0.95, l, 0.8, 6 * fast, 30 * fast),
      room = roomAhead / fast,
      back = inside > 0.2 || (backing[i] && roomAhead === 0), // bir araçla iç içe kalmış (arkadaşınki başka ekrandan gelir): geri çekilir
      s = ax === "z" ? z : x,
      u = s * carsNow[i][2],
      byLight = 1;
    // karşıya geçen yayaya yol ver
    let foot = fast > 1 ? 1 : clearAhead(feet, x, z, h, 0.95, l, 1.2, 5);
    if (light[ax])
      for (let k = 0; k < CROSSINGS[i].length; k++) {
        let gap = CROSSINGS[i][k] * carsNow[i][2] - 8.7 - l - u;
        gap > -0.4 && gap < 9 && !(light[ax] === 1 && gap < 2.5 && delays.cf[i] > 0.6) && (byLight = clamp(gap / 7, 0, 1));
      }
    // yolun ucunda yavaşlayıp döner
    let end = (CARS[i][5] || 162) - Math.abs(s - (CARS[i][4] || 0)) / fast;
    if (end < 9) byLight = Math.min(byLight, clamp(end / 11 + 0.42, 0.42, 1));
    let lane = 1;
    for (let j = 0; j < CARS.length; j++) {
      if (j === i) continue;
      let bx = CARS[j][0];
      if (bx === ax && CARS[j][1] === road && CARS[j][4] === CARS[i][4]) {
        if (laneOf(i) !== laneOf(j)) continue;
        // aynı yoldaki öndeki araç
        let lap = LAPS[i],
          gap = ((CARS[j][2] - start - 7 * (delays.c[j] - delays.c[i])) % lap + lap) % lap - l - bodyOf(j)[1];
        if (gap < 0.45) back = !0; // öndeki geri geliyorsa yer açar
        if (gap < 12) ((lane = Math.min(lane, clamp((gap - 1.8) / 7, 0, 1))), (room = Math.min(room, Math.max(0, gap - 0.9))));
      } else if (bx !== ax && fast < 2 && delays.cf[j] < 0.15) {
        // kavşakta kalmış araç
        let p = carsNow[j][0],
          r = carsNow[j][1];
        if (Math.abs(p - x) > 14 || Math.abs(r - z) > 14) continue;
        let size = bodyOf(j);
        ((oneCar[0] = p), (oneCar[1] = r), (oneCar[2] = size[bx === "z" ? 0 : 1]), (oneCar[3] = size[bx === "z" ? 1 : 0]));
        lane = Math.min(lane, clearAhead(oneCar, x, z, h, 0.95, l, 0.8, 5));
        room = Math.min(room, roomAhead);
      }
    }
    // önünü oyuncu kapattıysa korna çalar, söylenir
    if (m < 0.12) {
      let k = delays.stuck[i],
        e = (delays.stuck[i] += Math.min(ticks, 30)),
        pass = (v) => k < v && e >= v;
      if (pass(80) || (e > 80 && Math.floor((k - 80) / 330) < Math.floor((e - 80) / 330))) {
        Math.hypot(n.x - x, n.z - z) < 26 && events.push({ k: "horn", x, z, i });
        pass(80) && driverSays(i, 170);
      } else if (Math.floor((k - 200) / 330) < Math.floor((e - 200) / 330)) driverSays(i, 170);
    } else delays.stuck[i] = 0;
    let go = Math.min(7 * ease(delays.cf, i, Math.min(m, foot, byLight, lane)) * dt, room),
      fix = delays.fix.c[i];
    if (fix) {
      // odanın saatine yavaşça uyar: geri gitmez, önündekine de girmez
      let e = fix > 0 ? Math.min(fix, go / 7) : -Math.min(-fix, 0.6 * dt, Math.max(0, room - go) / 7, m < 0.12 ? 0 : 1);
      ((go -= e * 7), (delays.fix.c[i] = Math.abs(fix - e) < 1e-4 ? 0 : fix - e));
    }
    backing[i] = back;
    if (back) {
      clearAhead(inWay, x, z, h + Math.PI, 0.95, l, 0.8, 5);
      go = -Math.min((2.4 * dt) / fast, roomAhead / fast);
      delays.cf[i] = 0;
    }
    delays.c[i] -= go / 7;
  }
  for (let i = 0; i < GROUPS; i++) groupGo[i] = 1;
  for (let i = 0; i < WALKERS; i++) {
    let x = walkNow[i][0],
      z = walkNow[i][1],
      d = walkNow[i][2],
      k = walkerGroup(i),
      way = i < 9 ? null : WALKS[i - 9],
      ax = way ? way[0] : "z",
      m = busy.has(i) ? 0 : clearAhead(inWay, x, z, ax === "z" ? (d > 0 ? Math.PI : 0) : (d * Math.PI) / 2, 0.3, 0.3, 0.6, 0.5);
    if (way && !way[5] && !light.walk[ax]) {
      let gap = -((ax === "z" ? z : x) - (way[4] || 0)) * d - 6;
      gap > -0.3 && gap < 0.9 && (m = Math.min(m, clamp(gap / 0.6, 0, 1)));
    }
    groupGo[k] = Math.min(groupGo[k], m);
  }
  for (let i = 0; i < GROUPS; i++) {
    let m = groupGo[i],
      v = ease(delays.wf, i, m),
      fix = delays.fix.w[i],
      e = fix > 0 ? Math.min(fix, v * dt) : -Math.min(-fix, 0.4 * dt * (m > 0.2));
    delays.w[i] += e - v * dt;
    fix && (delays.fix.w[i] = Math.abs(fix - e) < 1e-4 ? 0 : fix - e);
  }
}
/** Aynı an için bir kez hesaplanır; dönen dizi bir sonraki hesaba kadar geçerlidir (saklanacaksa kopyası alınır). */
var spotMemo = (n) => Array.from({ length: n }, () => ({ t: NaN, q: [0, 0, 0, 0, 0] })),
  walkerMemo = spotMemo(WALKERS),
  trafficMemo = spotMemo(CARS.length);
/** [x, z, yön, hız, bakış açısı] */
function walkerAt(n, t) {
  t = delayed(t, delays.w[walkerGroup(n)], walkerPeriod(n));
  let memo = walkerMemo[n],
    q = memo.q;
  if (memo.t === t) return q;
  memo.t = t;
  if (n < 9) {
    let r = n >= 5,
      s = r ? n - 5 : n,
      o = r ? 11 : 16,
      a = (t * (r ? 0.94 : 1.12) + 5) % (2 * o),
      l = a > o ? -1 : 1;
    q[0] = r ? -20 + (s % 2) * 1.09 : -6.2 + (s % 2) * 0.6;
    q[1] = (r ? 18 : -24) + Math.min(a, 2 * o - a) + Math.floor(s / 2) * 1.19 + 0.24 * (s % 2);
    q[2] = l;
    q[3] = r ? 0.94 : 1.12;
    q[4] = l > 0 ? Math.PI : 0;
    return q;
  }
  let e = walkerSpeed(n),
    i = (t * e + n * 37) % 190,
    s = 47.5 - Math.abs(i - 95),
    d = i > 95 ? -1 : 1,
    ax = WALKS[n - 9][0],
    mid = WALKS[n - 9][4] || 0,
    lane = LANES[n - 9],
    j = Math.floor((s + 48) * 2),
    k = (s + 48) * 2 - j,
    bend = lane[j + 1] - lane[j],
    c = lane[j] + bend * k;
  // yana kayarken gövde de o yöne döner
  q[0] = ax === "z" ? c : s + mid;
  q[1] = ax === "z" ? s + mid : c;
  q[2] = d;
  q[3] = e;
  q[4] = ax === "z" ? Math.atan2(bend * 2 * d, -d) : Math.atan2(d, -bend * 2 * d);
  return q;
}
// Ağaç, direk, masa ve saksıların arasından geçen yürüyüş hattı; yarım metrede bir hesaplanır.
var LANES = [];
function planLane([ax, road, side, pref, mid = 0, loneway]) {
  let N = 193,
    K = loneway ? 25 : 17, // köprünün ve köyün kaldırımı yola daha yakındır
    off = (k) => (loneway ? 5.3 : 6.2) + k * 0.1,
    cost = [],
    from = [],
    // yalnızca bu kaldırıma değen duvarlar
    c0 = Math.min(road + side * 4.9, road + side * 8.1),
    c1 = c0 + 3.2,
    walls = SOLIDS.filter(([r, s, o, a]) => (ax === "z" ? o > c0 && r < c1 && a > mid - 49 && s < mid + 49 : a > c0 && s < c1 && o > mid - 49 && r < mid + 49)),
    shut = (x, z) => outside(x, z) > -0.4 || walls.some(([r, s, o, a]) => x > r - 0.4 && x < o + 0.4 && z > s - 0.4 && z < a + 0.4);
  for (let j = 0; j < N; j++) {
    let s = j / 2 - 48,
      crossing = Math.abs(s) < 6.5;
    cost.push(Array(K).fill(1e9));
    from.push(Array(K).fill(0));
    for (let k = 0; k < K; k++) {
      let o = off(k),
        c = road + side * o,
        [x, z] = ax === "z" ? [c, s + mid] : [s + mid, c],
        // yaya geçidinden taşmadan karşıya geçilir
        own = (o - pref) ** 2 * 0.25 + (crossing && (o < 6.3 || o > 7.7) ? 1e4 : 0);
      if (shut(x, z) || hitAnyPost(x, z, 0.4)) own += 1e5;
      for (let q = -2; q <= 2; q++) {
        let p = k + q;
        if (p < 0 || p >= K) continue;
        let w = (j ? cost[j - 1][p] : 0) + own + q * q * 0.12;
        w < cost[j][k] && ((cost[j][k] = w), (from[j][k] = p));
      }
    }
  }
  let k = cost[N - 1].indexOf(Math.min(...cost[N - 1])),
    lane = [];
  for (let j = N - 1; j >= 0; j--) ((lane[j] = road + side * off(k)), (k = from[j][k]));
  // köşeleri yumuşat
  for (let r = 0; r < 2; r++) lane = lane.map((v, j) => (j && j < N - 1 ? (lane[j - 1] + 2 * v + lane[j + 1]) / 4 : v));
  lane.push(lane[N - 1]);
  return lane;
}
/** [x, z, yön, bakış açısı] */
function trafficAt(n, t) {
  t = delayed(t, delays.c[n], LAPS[n] / 7);
  let memo = trafficMemo[n],
    q = memo.q;
  if (memo.t === t) return q;
  memo.t = t;
  let c = CARS[n][1],
    half = LAPS[n] / 2,
    end = CARS[n][5] || 162,
    u = (t * 7 + CARS[n][2]) % LAPS[n],
    d = u < half ? 1 : -1, // gidiş ya da dönüş
    w = u % half,
    s = Math.min(w, 2 * end) - end,
    k = Math.max(0, w - 2 * end) / TURN, // uçtaki dönüşün açısı, 0–π
    side = -TURN * d * Math.cos(k),
    along = d * (s + TURN * Math.sin(k)) + (CARS[n][4] || 0);
  q[2] = k > PI2 ? -d : d;
  let fast = CARS[n][6];
  if (fast) {
    // otoban: aynı tur, boyuna uzatılmış; şeridi dış şerittir ve yolun kıvrımına uyar
    let z = (CARS[n][4] || 0) + (along - (CARS[n][4] || 0)) * fast;
    ((q[0] = wayX(z) + (side / TURN) * WAY.lanes[laneOf(n)]), (q[1] = z), (q[3] = (d > 0 ? Math.PI : 0) - k - Math.atan(wayBend(z)) * Math.cos(k)));
  } else if (CARS[n][0] === "z") ((q[0] = c + side), (q[1] = along), (q[3] = (d > 0 ? Math.PI : 0) - k));
  else ((q[0] = along), (q[1] = c - side), (q[3] = (d * Math.PI) / 2 - k));
  return q;
}
var PI2 = Math.PI / 2;
function hitTraffic(n, t, e, i, P = []) {
  let x = 0;
  let r = (s, o, a, l = 0, c = 0) => {
    a += x;
    let h = (u, f) => Math.max(0, Math.abs(u - s) - l) ** 2 + Math.max(0, Math.abs(f - o) - c) ** 2;
    return h(t, e) < a * a && h(t, e) < h(n.x, n.z);
  };
  if (
    r(3.72 + 0.38 * Math.cos(i * 0.32), -2.1 + 2.5 * Math.sin(i * 0.32), 0.47) ||
    r(-5.83, -15 + 1.6 * Math.sin(i * 0.44), 0.47)
  )
    return !0;
  // Yayalar aracı durdurmaz: çarpılan yaya street.js'te yere düşer.
  if (!n.ride)
    for (let s = 0; s < WALKERS; s++) {
      if (busy.has(s)) continue;
      let w = walkerAt(s, i);
      if (Math.abs(w[0] - t) < 1 && Math.abs(w[1] - e) < 1 && r(w[0], w[1], 0.62)) return !0;
    }
  let near = 0.24 + x,
    list = carBodies(n, P, i, 7);
  for (let k = 0; k < list.length; k++) {
    let c = list[k],
      d = boxDist(t, e, c[0], c[1], c[2], c[3]);
    if (d < near && d < boxDist(n.x, n.z, c[0], c[1], c[2], c[3])) return !0;
  }
  return !1;
}
/** Çevredeki yürüyen araçların gövdeleri: trafik, ekip arabaları, arkadaşların arabası. [x, z, açı, ölçü] */
function carBodies(n, P, t, r) {
  bodies.length = 0;
  if (t != null && fullRules())
    for (let i = 0; i < CARS.length; i++) {
      let q = trafficAt(i, t);
      if (Math.abs(q[0] - n.x) < r && Math.abs(q[1] - n.z) < r) bodies.push([q[0], q[1], q[3], bodyOf(i)]);
    }
  lawBodies(n, n, r);
  for (let k = 0; k < P.length; k++) {
    let p = P[k];
    lawBodies(p, n, r);
    p.ride && isCar(p.b) && Math.abs(p.x - n.x) < r && Math.abs(p.z - n.z) < r && bodies.push([p.x, p.z, p.a, bodyOf(p.b)]);
  }
  return bodies;
}
var bodies = []; // carBodies her çağrıda aynı listeyi yeniden doldurur
function lawBodies(p, n, r) {
  let cars = p.law?.cars || NONE;
  for (let k = 0; k < cars.length; k++) {
    let c = cars[k];
    if (Math.abs(c.x - n.x) < r && Math.abs(c.z - n.z) < r) bodies.push([c.x, c.z, c.a, CAR_BODY]);
  }
}
/** Bir araç yine de üstümüze geldiyse gövdesinin içinde kalmayız: en yakın kenarından dışarı kayarız. */
function shove(n, P, t) {
  if (roomAt(n.x, n.z) >= 0 || n.law?.jail) return;
  let r = n.ride ? 0.36 : 0.27,
    at = n.ride ? SPOTS(n.b).at : [0];
  if (n.ride && isCar(n.b)) r = 0.8;
  for (let [cx, cz, a, size] of carBodies(n, P, t, 7))
    for (let k of at) {
      let sx = Math.sin(n.a) * k,
        sz = -Math.cos(n.a) * k,
        [d, px, pz] = boxGap(n.x + sx, n.z + sz, cx, cz, a, size);
      if (d >= r) continue;
      let m = Math.min(0.16, r - d);
      // önce en yakın kenar, orası kapalıysa aracın öbür yanları
      for (let [ux, uz] of [[px, pz], [-pz, px], [pz, -px], [-px, -pz]]) {
        let x = n.x + ux * m,
          z = n.z + uz * m;
        if (blocked(x, z, 0.3) || (!n.ride && hitPost(x, z, 0.24, n))) continue;
        ((n.x = x), (n.z = z));
        break;
      }
    }
}
var CREWS = [
    { x: -17, z: 18, name: "Çınar tayfası" },
    { x: -37, z: 36, name: "Saat tayfası" },
    // ara sokaklarda oturanlar
    { x: 25.5, z: 78.6, name: "Kör Nuri’nin çocukları", alley: 0 },
    { x: 28, z: -83.4, name: "Demirci tayfası", alley: 1 },
    { x: -82, z: 24.6, name: "Kedili tayfa", alley: 2 },
    { x: -79.5, z: -29.4, name: "Tekelciler", alley: 3 },
    { x: 80, z: 78.6, name: "Sanayi tayfası", alley: 4 },
  ],
  dist = (n, t) => Math.hypot(n.x - t.x, n.z - t.z);
function crewPeople(n) {
  return [
    [1.55, 0],
    [-1.5, 0.6],
    [0, 1.85],
    [0.9, -1.6],
    [-1, -2.7],
  ].map(([t, e]) => ({ x: n.x + t, z: n.z + e, a: Math.atan2(-t, e), life: 48 }));
}
// Tayfanın köşesi: varil, koltuk, palet [x, z, yarıçap]
var CREW_STUFF = [
  [0, 0, 0.38],
  [-0.45, -2.85, 0.52],
  [-1.55, -2.85, 0.52],
  [2.5, -2, 0.42],
];
// Kübra parkın köşesinde, kızıl motorunun yanında durur (hikâyesi sonra gelecek).
var KUBRA = { x: -8.5, z: 8.9, a: 1.15, bike: [-10.05, 9.7, 0.5] };
for (let [x, z, r] of [
  [KUBRA.bike[0], KUBRA.bike[1], 0.3],
  [KUBRA.bike[0] + 0.28, KUBRA.bike[1] - 0.52, 0.24],
  [KUBRA.bike[0] - 0.28, KUBRA.bike[1] + 0.52, 0.24],
])
  addPost(x, z, r, 1);
function hitCrew(n, t, e, i) {
  let close = !1;
  for (let k = 0; k < CREWS.length; k++) if (Math.abs(t - CREWS[k].x) < 7 && Math.abs(e - CREWS[k].z) < 7) close = !0;
  if (!close) return !1;
  let r = (s, o) => {
    let a = Math.hypot(t - s.x, e - s.z);
    return a < i + o && a < dist(n, s);
  };
  return (
    CREWS.some((s) => CREW_STUFF.some(([x, z, q]) => r({ x: s.x + x, z: s.z + z }, q - 0.1))) ||
    (!n.ride &&
      CREWS.some(
        (c, k) => !(n.calm?.[k] > 0) && crewPeople(c).some((s, j) => !crewBusy.has(k * 5 + j) && r(s, 0.28)),
      ))
  );
}
// tight: düşük hızda dönüş üst sınırı (rad/sn), wheelie: ön kaldırma gücü (0 kaldıramaz)
var HANDLING = [
  { wheelbase: 1.2, steer: 0.52, grip: 15, tight: 2.6, wheelie: 0, ratios: [], idle: 1700, red: 8200, wave: 0 },
  { wheelbase: 1.36, steer: 0.5, grip: 17, tight: 2.65, wheelie: 1, ratios: [9, 17, 25.5, 35.5, 46], idle: 1400, red: 9e3, wave: 1 },
  { wheelbase: 2.48, steer: 0.54, grip: 7.6, tight: 1.8, wheelie: 0, ratios: [9, 15, 22, 28, 35], idle: 900, red: 6400, wave: 2 },
  { wheelbase: 1.24, steer: 0.54, grip: 17.5, tight: 2.95, wheelie: 0, ratios: [9, 15.5, 22, 30], idle: 1500, red: 8400, wave: 0 },
  { wheelbase: 1.4, steer: 0.54, grip: 16.5, tight: 2.8, wheelie: 1.2, ratios: [9, 16, 24, 32, 40, 47.5], idle: 1700, red: 10500, wave: 3 },
  { wheelbase: 1.4, steer: 0.48, grip: 18.5, tight: 2.65, wheelie: 1, ratios: [12, 20, 28.5, 37, 45.5, 53.5], idle: 1300, red: 10500, wave: 4 },
  { wheelbase: 1.62, steer: 0.46, grip: 13, tight: 2.15, wheelie: 0, ratios: [13, 22.5, 32.5, 41.5, 50.5], idle: 800, red: 5600, wave: 5 },
  { wheelbase: 1.38, steer: 0.45, grip: 20.5, tight: 2.55, wheelie: 0.9, ratios: [16.5, 25.5, 35, 44.5, 54.5, 64.5], idle: 1500, red: 13500, wave: 4 },
  { wheelbase: 2.48, steer: 0.54, grip: 12.5, tight: 2, wheelie: 0, ratios: [15, 25.5, 38.5, 52, 69], idle: 1100, red: 8800, wave: 2 },
  { wheelbase: 1.38, steer: 0.45, grip: 22, tight: 2.55, wheelie: 1.1, ratios: [19, 29, 39, 48.5, 57.5, 67.5], idle: 1600, red: 14500, wave: 4 },
  { wheelbase: 1.4, steer: 0.45, grip: 22.5, tight: 2.5, wheelie: 1.05, ratios: [20, 30, 40.5, 50, 59.5, 69], idle: 1400, red: 13800, wave: 4 },
  { wheelbase: 1.4, steer: 0.48, grip: 20, tight: 2.6, wheelie: 1.15, ratios: [15, 23.5, 32, 40, 47.5, 55], idle: 1300, red: 11500, wave: 4 },
  { wheelbase: 2.48, steer: 0.54, grip: 9, tight: 1.9, wheelie: 0, ratios: [9, 15, 22, 28, 35], idle: 900, red: 6400, wave: 2 },
  { wheelbase: 1.4, steer: 0.47, grip: 23, tight: 2.6, wheelie: 1.3, ratios: [18.5, 29, 40, 50, 59.5, 69], idle: 1500, red: 12500, wave: 4 },
  { wheelbase: 1.4, steer: 0.45, grip: 24.5, tight: 2.5, wheelie: 1.1, ratios: [19.5, 30.5, 41, 51.5, 60.5, 70.5], idle: 1600, red: 14500, wave: 4 },
  { wheelbase: 1.41, steer: 0.44, grip: 27, tight: 2.45, wheelie: 1.15, ratios: [20, 32, 43.5, 53.5, 63, 72], idle: 1900, red: 17000, wave: 4 },
  { wheelbase: 2.82, steer: 0.54, grip: 13, tight: 1.95, wheelie: 0, ratios: [11, 18.5, 26.5, 35.5, 44.5, 54, 63, 72], idle: 800, red: 7300, wave: 2 },
];
/** Modifiyenin sayıları: son hız çarpanı, çekiş, fren, yol tutuş. Eski kayıttaki performans kiti 1. kademe motor sayılır. */
var tuned = (n) => tuneOf(n.b === CAB ? null : n.fleet?.[n.b], VEHICLES[n.b], n.nos > 0);
function engineState(n) {
  let t = HANDLING[n.b],
    e = Math.abs(n.v),
    i = Math.min(t.ratios.length, n.gear || 1),
    r = i
      ? e / (t.ratios[i - 1] * tuned(n).top)
      : Math.min(0.9, e / 27 + Math.max(0, n.throttle || 0) * 0.42);
  return {
    rpm: Math.round(t.idle + (t.red - t.idle) * Math.min(1, r)),
    red: t.red,
    gear: n.v < -0.02 ? "R" : i || "D",
  };
}
function stepVehicle(n, t, e, i, r, s, o) {
  let a = HANDLING[n.b];
  a.wheelie && o > 0 && e >= 0 && (e = 1);
  let
    l = n.v,
    c = Math.abs(l),
    T0 = tuned(n);
  (e >= 0 && (n.holdBrake = !1),
    e < 0 && l > 0 && (n.holdBrake = !0),
    (n.braking = e < 0 && n.holdBrake),
    (n.throttle = e > 0 ? e : 0));
  let u = a.ratios,
    f = T0.top,
    p = Math.min(u.length, n.gear || 1);
  if (((n.shift = Math.max(0, (n.shift || 0) - r)), p && !n.shift)) {
    let L = p;
    (p < u.length && l > u[p - 1] * 0.94 * f ? L++ : p > 1 && l < u[p - 2] * 0.72 * f && L--,
      L !== p && ((p = L), (n.shift = 0.13)));
  }
  n.gear = p;
  let g = i.power * T0.pull * (n.shift ? 0.38 : 1) * (p ? 1.09 - 0.047 * (p - 1) : 1),
    x = e > 0 ? g * e : e * (n.braking ? i.brake * T0.stop : 2.25),
    m = 0.42 + 0.0018 * l * l + (e === 0 ? Math.min(c, 1.05) : 0),
    d = Math.min(s, Math.max(-3, l + r * x));
  ((d = Math.sign(d) * Math.max(0, Math.abs(d) - m * r)), (n.v = n.braking ? Math.max(0, d) : d));
  let M = a.wheelie && o > 0 && e > 0.45 && l > 2 ? Math.min(0.66, (l - 2) * 0.15 * a.wheelie) : 0;
  n.lift = (n.lift || 0) + (M - (n.lift || 0)) * (e < 0 ? 0.22 : 0.073);
  let y = Math.max(0, Math.min(1, (c - 8.33) / 9.17)),
    _ = isCar(n.b) ? 0 : 1 - y * y * (3 - 2 * y),
    T = (a.steer + _ * (n.b === 0 ? 0.15 : 0.204)) / (1 + c * 0.052),
    E = (l * Math.tan(T)) / a.wheelbase,
    w = !isCar(n.b) && n.braking ? Math.min(1, -e) * Math.min(1, c / 7) : 0,
    R = a.grip * T0.hold * (1 + _ * 0.44) * Math.sqrt(1 - (0.72 * w) ** 2),
    v = Math.min(a.tight, R / Math.max(c, 1));
  ((n.yaw = t * (1 - n.lift) * Math.max(-v, Math.min(v, E))), (n.a += n.yaw * r));
  let b = (a.wheelbase * n.yaw) / (l || 1);
  n.turn = isCar(n.b) ? b / a.steer : Math.atan(b) / 0.62;
  let P = isCar(n.b) ? -0.05 * n.yaw : -Math.atan((l * n.yaw) / 9.81);
  n.lean = (n.lean || 0) + ((isCar(n.b) ? P : Math.max(-0.71, Math.min(0.71, P))) - (n.lean || 0)) * 0.125;
  let B = ((n.v - l) * 0.008) / r;
  n.pitch = (n.pitch || 0) + (B - (n.pitch || 0)) * 0.16;
}
function stopVehicle(n) {
  ((n.v = n.lift = n.lean = n.pitch = n.turn = n.shift = n.yaw = n.throttle = 0),
    (n.braking = n.holdBrake = !1),
    (n.gear = 1));
}
var RING_R = 1.64,
  canTakeJob = (n) =>
    !n.ride && roomAt(n.x, n.z) !== 8 && !n.job && KEEPERS.some((t) => t && Math.hypot(n.x - t[0], n.z - t[1]) <= 1.1),
  PLACES = [
    ["Ege Kurye", 5, 4],
    ["Çınar Market", 5, -49],
    ["Usta Garaj", 5, 16],
    ["Ada Motor", 5, -14],
    ["Sahil Fırını", -49, -57],
    ["Lale Çay Ocağı", 59, 3],
    ["Taş Ev", -5, 69],
    ["Saat Meydanı", -53, 49],
    ["Kartal Silah", -5, -27],
    ...CREWS.map((n) => [n.name, n.x, n.z + 3]),
    ["Kübra", -8.1, 7.7],
    ...STOPS.map((q) => [q.name, q.x, q.z]),
    ["Polis Merkezi", 58.6, -27],
    ...FAR_STOPS.map((q) => [q.name, q.x, q.z]),
    ["Köstebek", BUYER.x, BUYER.z],
    ["Nermin Butik", ...HALLS[hallOf("butik")].door],
    ...HOMES.map((h) => [HALLS[h.hall].name, ...HALLS[h.hall].door]),
    ...COUNTRY_STOPS.map((q) => [q.name, q.x, q.z]),
    ...NEW_STOPS.map((q) => [q.name, q.x, q.z]),
    ...BRANCHES.map((q) => [q.name, q.x, q.z]),
  ],
  // STOPS listesinin PLACES içindeki ilk sırası ve oralara giden uzak teslimatlar
  FIRST_STOP = 9 + CREWS.length + 1,
  POLICE = FIRST_STOP + STOPS.length,
  /** Köy tarafının ilk sırası */
  FIRST_NEW = PLACES.length - BRANCHES.length - NEW_STOPS.length,
  FIRST_COUNTRY = FIRST_NEW - COUNTRY_STOPS.length,
  /** Bir iş yapılabilen yerler: iki yakanın ve köy tarafının durakları. */
  ACTS = [...STOPS, ...FAR_STOPS, ...COUNTRY_STOPS, ...NEW_STOPS],
  // sonrakiler köprünün öte yanındadır; oralara ancak on teslimattan sonra gidilir
  FAR_JOBS = [0, 7, 4, 6, 3, 8, 1].map((k) => FIRST_STOP + k),
  BRIDGE_JOBS = [1, 4, 7, 3, 5, 6].map((k) => POLICE + 1 + k),
  // köy tarafı yirmi teslimattan sonra; yolu uzun, parası çok
  COUNTRY_JOBS = [0, 3, 2, 4].map((k) => FIRST_COUNTRY + k),
  // otobanın öte ucu: otuz teslimattan sonra, on altı paketten biri
  NEW_JOBS = [3, 0, 4].map((k) => FIRST_NEW + k),
  VEHICLES = [
    { name: "Ada 50", max: 75 / 3.6, power: 4.6, brake: 8, price: 650, color: "#ffdeb0" },
    { name: "Yaman CG 125", max: 155 / 3.6, power: 8, brake: 10, price: 1e3, color: "#17181c" },
    { name: "Efe 1.6", max: 32, power: 5, brake: 9, price: 2600, color: "#2b9194" },
    { name: "Serçe 110", max: 100 / 3.6, power: 5.6, brake: 9, price: 900, color: "#2f6fb0", note: "Ucuz, dar sokakta en kıvrak olanı" },
    { name: "Dağcı 250", max: 160 / 3.6, power: 9, brake: 10.5, price: 1800, color: "#f0ac27", note: "Arazi motoru, ön kaldırmada en iyisi" },
    { name: "Şimşek 400", max: 180 / 3.6, power: 10.3, brake: 11.5, price: 2800, color: "#188492", note: "Hızlı ve dengeli" },
    { name: "Kartal 700", max: 170 / 3.6, power: 8.8, brake: 9, price: 3400, color: "#343542", note: "Ağır, geniş döner, sesi gür" },
    { name: "Rüzgâr 600", max: 225 / 3.6, power: 11, brake: 13, price: 4800, color: "#b32028", note: "Yarış motoru, çok çevik" },
    { name: "Ejder GT", max: 240 / 3.6, power: 9.5, brake: 14, price: 6500, color: "#c8202a", note: "Yarış arabası, yere yapışır" },
    { name: "Yıldırım 1000", max: 235 / 3.6, power: 12.5, brake: 14.5, price: 7e3, color: "#1d4fc4", note: "Pist motoru, çift egzozlu" },
    { name: "Karayel 1100", max: 240 / 3.6, power: 13, brake: 15, price: 8200, color: "#5c6d8d", note: "Geniş arka lastik, sivri kuyruk, sert çıkış" },
    // satılmaz: hikâyenin sonunda Kübra verir
    { name: "Kızıl 07", max: 185 / 3.6, power: 12, brake: 13, price: 0, color: "#c21f2b", note: "Kübra’nın motoruydu, parayla alınmaz" },
    // satılmaz: vardiyada duraktan alınır (cab.js)
    { name: "Taksi", max: 34, power: 6, brake: 9.5, price: 0, color: "#f5b81c" },
    // yarış motorları: otobanda 200’ü geçerler
    { name: "Akrep 900", max: 240 / 3.6, power: 14, brake: 15.5, price: 11e3, color: "#2a2c31", note: "Çıplak sokak canavarı, ön kaldırmayı sever" },
    { name: "Bora RR", max: 245 / 3.6, power: 15.5, brake: 16.5, price: 14500, color: "#1f8f4a", note: "Kanatlı pist motoru, sele altı çift egzoz" },
    { name: "Fırtına GP", max: 250 / 3.6, power: 17, brake: 18, price: 19e3, color: "#c8202a", note: "En hızlı motor: dört kanat, kaygan yarış lastiği" },
    { name: "Zifir V6", max: 250 / 3.6, power: 14.5, brake: 17, price: 28e3, color: "#0b0c0f", note: "510 beygir spor SUV: neonlu, dört egzozlu, mahallenin en pahalısı" },
  ],
  COATS = ["#196260", "#d38924", "#bc3837", "#414b83", "#e4dfce", "#1a1b21", ...NEW_COATS],
  clamp = (n, t, e) => Math.min(e, Math.max(t, n)),
  BLOCKS = [];
// Sokak lambaları: her sokağın iki yanında 27 metrede bir. [lamba x, lamba z, yola bakan yön x, z, cepheye asılı mı]
// Bina olan yerde lamba cepheye asılıdır; direk yalnızca meydan, park ve sahil gibi binasız yerlerde durur.
var LAMPS = [],
  // Trafik ışıkları: kavşağın ortasında, dört yana bakan tek kutu; köşedeki binalara tele asılı. [x, z, tellerin bağlandığı köşeler]
  SIGNALS = [],
  // Kaldırım kenarına park etmiş arabalar: [x, z, bakış açısı, renk]
  PARKED = [
    [59.05, -21.2, 0, "polis"],
    [59.05, -33.4, 0, "polis"],
    [-5.05, -38.4, Math.PI, "#2f5d8a"],
    [33.2, 5.05, Math.PI / 2, "#5a6b4d"],
    [-48.95, 33.6, 0, "#d9d5c9"],
    [48.95, -37.4, Math.PI, "#8e2f2a"],
    [16.4, 59.05, Math.PI / 2, "#2f5d8a"],
    [113.05, -20.6, 0, "#8e2f2a"],
    [-113.05, 33.6, Math.PI, "#d9d5c9"],
    [-24.6, 113.05, Math.PI / 2, "#5a6b4d"],
    ...SITE_CARS,
    [-5.05, 36.6, Math.PI, "taksi"],
    [-5.05, 42.4, Math.PI, "taksi"],
    ...FAR_CARS,
    ...COUNTRY_CARS,
    ...NEW_CARS,
  ];
for (let c of ROADS)
  for (let k of [-1, 1]) {
    for (let s = -148.5; s < 149; s += 27) LAMPS.push([c + k * 5.5, s, -k, 0], [s, c + k * 5.5, 0, -k]);
    for (let s = 607.5; s < 810; s += 27) LAMPS.push([c + k * 5.5, s, -k, 0]);
  }
for (let c of FAR_ROADS) for (let k of [-1, 1]) for (let s = -148.5; s < 149; s += 27) LAMPS.push([s, c + k * 5.5, 0, -k]);
// Yenişehir
for (let k of [-1, 1]) {
  for (let x of NEW_XS) for (let z = 4063.5; z < 4260; z += 27) LAMPS.push([x + k * 5.5, z, -k, 0]);
  for (let z of NEW_ROADS) for (let x = -94.5; x < 95; x += 27) LAMPS.push([x, z + k * 5.5, 0, -k]);
}
// köprünün lambaları, kaldırımın dış kenarında
for (let k of [-1, 1]) for (let z = 202.5; z < 556; z += 27) LAMPS.push([BRIDGE.x + k * 5.5, z, -k, 0]);
// Bina adaları. Eski mahalle önce gelir, sonra çevresine eklenen halka.
for (let ring of [0, 1])
  for (let n of ROADS.slice(0, -1))
    for (let t of ROADS.slice(0, -1))
      ((Math.max(Math.abs(n + 27), Math.abs(t + 27)) > 90) == ring) &&
        !(n === -54 && t === 0) &&
        !siteAt(n + 8, t + 8) &&
        BLOCKS.push([n + 8, t + 8, n + 46, t + 46]);
// Dükkân tabelaları: [ada x, ada z, cephe (0 batı, 1 doğu, 2 kuzey, 3 güney), üç dükkânın adı]
var SHOPS = [
    [8, 8, 0, "USTA GARAJ", "ÇAY OCAĞI", "BERBER"],
    [8, -46, 0, "ÇINAR MARKET", "TAŞ FIRIN", "ADA MOTOR"],
    [62, -46, 0, , "POLİS MERKEZİ"],
    [-46, 62, 1, "TAŞ EV"],
    [-46, -46, 1, , "KARTAL SİLAH", "ÇAY OCAĞI"],
    [8, 8, 2, "EGE KURYE", "NERMİN BUTİK"],
    [62, 8, 0, , "HUZUR APT."],
    [62, 8, 2, "LALE ÇAY OCAĞI"],
    [-46, -100, 3, "SAHİL FIRINI"],
    // yeni halka
    [8, -154, 3, "GELİNLİK EVİ", "KUAFÖR SEVDA", "KIRTASİYE"],
    [116, -46, 0, "MANAV", "KASAP", "TERZİ"],
    [-154, 8, 1, "NALBUR", "PİDECİ", "OYUNCAKÇI"],
    [-100, 116, 3, "BALIKÇI", "DONDURMACI", "DENİZ PANSİYON"],
    [116, 116, 0, "MİDYECİ", "SAHİL KAFE", "KİTAPÇI"],
    [116, 62, 0, "HALI YIKAMA", "ECZANE", "BÜFE"],
    // karşı yaka
    [-46, 602, 2, "BOĞAZ OTEL", "KIYI KAHVESİ", "HEDİYELİK"],
    [8, 602, 3, "MODA GİYİM", "KUYUMCU", "AYAKKABICI"],
    [8, 602, 2, "PASTANE", "BÜFE", "ÇİÇEKÇİ"],
    [-46, 656, 1, "KÖFTECİ", "ECZANE", "KİTABEVİ"],
    [62, 656, 0, "MARKET", "ELEKTRONİK", "KUAFÖR"],
    [-46, 710, 1, "FIRIN", "KASAP", "MANAV"],
    [8, 710, 2, "LOKANTA", "BERBER", "TUHAFİYE"],
    [62, 710, 1, "OTO YIKAMA", "LASTİKÇİ", "ÇAY OCAĞI"],
    [8, 764, 2, "KIRTASİYE", "TERZİ", "NALBUR"],
  ],
  shopName = (a, b, side, k) => SHOPS.find((q) => q[0] === a && q[1] === b && q[2] === side)?.[3 + k] || null,
  /** Tabelanın yeri ve baktığı yön: [x, z, dx, dz] */
  BOARDS = SHOPS.flatMap(([a, b, side, ...names]) =>
    names.map((q, k) => {
      let g = k * 12.67 + 6.33;
      return [[a, b + g, -1, 0], [a + 38, b + g, 1, 0], [a + g, b, 0, -1], [a + g, b + 38, 0, 1]][side];
    }),
  ).filter(Boolean);
// Ara sokaklar: adanın ortasını doğudan batıya geçen geçit. [ada x, ada z, ad]
var ALLEYS = [
    [8, 62, "Kör Nuri Aralığı"],
    [8, -100, "Demirciler Aralığı"],
    [-100, 8, "Kedili Sokak"],
    [-100, -46, "Tekel Arkası"],
    [62, 62, "Sanayi Aralığı"],
  ],
  ALLEY = [12.7, 25.3], // geçidin adadaki başı ve sonu
  alleyOf = (x, z) => ALLEYS.findIndex(([a, b]) => x === a && z === b),
  /** İçinde bulunulan ara sokak, yoksa -1. */
  alleyAt = (x, z) => ALLEYS.findIndex(([a, b]) => x > a - 0.5 && x < a + 38.5 && z > b + 12 && z < b + 26),
  SOLIDS = [
    ...BLOCKS.flatMap(([a, b, c, d]) => (alleyOf(a, b) < 0 ? [[a, b, c, d]] : [[a, b, c, b + ALLEY[0]], [a, b + ALLEY[1], c, d]])),
    ...SITE_SOLIDS,
    ...FAR_BLOCKS,
    ...FAR_SOLIDS,
    ...COUNTRY_SOLIDS,
    ...SHED_SOLIDS,
    ...NEW_SOLIDS,
    ...RAILS,
  ];
for (let w of SOLIDS)
  for (let i = Math.floor((w[0] - WALL_PAD) / WALL_CELL); i <= Math.floor((w[2] + WALL_PAD) / WALL_CELL); i++)
    for (let j = Math.floor((w[1] - WALL_PAD) / WALL_CELL); j <= Math.floor((w[3] + WALL_PAD) / WALL_CELL); j++) {
      let k = i * SPAN + j;
      (wallGrid.has(k) || wallGrid.set(k, []), wallGrid.get(k).push(w));
    }
// Kuzey, doğu ve batı duvarının dibinde lamba yoktur; oraları yolun iç yanındakiler aydınlatır.
LAMPS = LAMPS.filter(([x, z]) => Math.abs(x) < 164 && z > -164);
var houseAt = (x, z) => z < 3e3 && (z > MIDSEA ? FAR_BLOCKS : BLOCKS).some(([a, b, c, d]) => x > a - 0.1 && x < c + 0.1 && z > b - 0.1 && z < d + 0.1);
for (let l of LAMPS) l[4] = houseAt(l[0] - 2.6 * l[2], l[1] - 2.6 * l[3]);
for (let x of ROADS.slice(1, -1))
  for (let z of [...ROADS.slice(1, -1), ...FAR_ROADS.slice(1, -1)]) {
    let corners = [[1, 1], [-1, -1], [1, -1], [-1, 1]].map(([i, j]) => [x + 8 * i, z + 8 * j]),
      up = corners.map(([a, b]) => houseAt(a, b)),
      k = up[0] && up[1] ? [0, 1] : up[2] && up[3] ? [2, 3] : [0, 1, 2, 3].filter((i) => up[i]).slice(0, 2);
    SIGNALS.push([x, z, k.map((i) => corners[i])]);
  }
// Ara sokaklardaki eşyalar: [tür, x, z, açı, motor, renk]
var ALLEY_PROPS = ALLEYS.map(([a, b], i) => {
  let c = CREWS.find((q) => q.alley === i),
    z0 = b + ALLEY[0],
    z1 = b + ALLEY[1],
    flip = i % 2,
    [t1, c1, t2, c2] = [[1, "#2f5d8a", 3, "#8e2f2a"], [4, "#c9a227", 1, "#343542"], [3, "#5a6b4d", 0, "#188492"], [6, "#5b1f28", 1, "#b32028"], [5, "#b8342c", 4, "#2f5d8a"]][i];
  return [
    ["bike", c.x - 4.7, z0 + 1.3, 0.22, t1, c1],
    ["bike", c.x - 6.1, z0 + 1.3, -0.12, t2, c2],
    ["crates", c.x + 4.5, z0 + 0.75],
    ["tyres", c.x + 5.9, z0 + 0.6],
    ["bin", a + (flip ? 27 : 11), z1 - 0.65],
    ["pallet", a + (flip ? 12 : 27), z1 - 0.4],
    ["seat", c.x - 1.5, c.z + 0.6, 1],
    ["seat", c.x + 1.55, c.z, 0],
    ...(CREWS[3] === c ? [["ors", SPOT.masa.x, SPOT.masa.z]] : []), // Demirciler'in örsü: hikâyede üstünde bilek güreşilir
  ];
});
for (let list of ALLEY_PROPS)
  for (let [kind, x, z, a] of list) {
    if (kind === "bike") for (let k of [-0.6, 0, 0.6]) addPost(x + Math.sin(a) * k, z - Math.cos(a) * k, 0.24, 1);
    else if (kind === "bin") for (let k of [-0.55, 0, 0.55, 1.35]) addPost(x + k, z, 0.44, 1.25);
    else if (kind !== "seat") addPost(x, z, { crates: 0.5, tyres: 0.38, pallet: 0.42, ors: 0.23 }[kind], { crates: 0.95, tyres: 0.88, pallet: 0.6, ors: 0.85 }[kind]);
  }
placePosts();
for (let [x, z, dx, dz, hung] of LAMPS) hung || addPost(x - dx, z - dz, 0.1);
for (let [x, z, r, h] of [...SITE_POSTS, ...FAR_POSTS, ...COUNTRY_POSTS, ...SHED_POSTS, ...NEW_POSTS, ...NEW_FLOORS.flatMap((q) => q.trees.map(([u, v]) => [q.at[0] + u, q.at[1] + v, 0.22]))]) addPost(x, z, r, h);
// Mahallenin içinde kaldırım ağacı yoktur, sokaklar açık kalır; ağaçlar meydanda, parklarda ve sahildedir.
// Yalnız en dıştaki adaların kenarında birer tane vardır; tabelaların, geçitlerin ve başka eşyaların önünü kapatmaz.
var TREES = [];
for (let [a, b] of BLOCKS)
  if (Math.max(Math.abs(a + 19), Math.abs(b + 19)) > 120) {
    let out = Math.abs(a + 19) > 120 ? [a + 19 + Math.sign(a + 19) * 20.2, b + 12.67] : [a + 12.67, b + 19 + Math.sign(b + 19) * 20.2];
    hitAnyPost(...out, 0.75) || BOARDS.some((q) => Math.hypot(q[0] - out[0], q[1] - out[1]) < 5) || TREES.push(out);
  }
for (let [x, z] of TREES) addPost(x, z, 0.2);
LANES.push(...WALKS.map(planLane));
function nearDoor(n) {
  if (n.ride || roomAt(n.x, n.z) >= 0) return -1;
  let k = KEEPERS.findIndex((t, e) => t && distTo(n, e) <= RING_R + 1e-9),
    h = k < 0 ? hallDoor(n.x, n.z, RING_R) : -1;
  return h < 0 ? k : FIRST_HALL + h;
}
function inGarage(n, t) {
  return n >= 8 && n < 13.6 && Math.abs(t - 14.33) < 2.35;
}
/** Bu noktanın e metre yakınında duvar var mı? */
function inWall(x, z, e) {
  let list = e > WALL_PAD ? SOLIDS : wallGrid.get(Math.floor(x / WALL_CELL) * SPAN + Math.floor(z / WALL_CELL)) || NONE;
  for (let k = 0; k < list.length; k++) {
    let w = list[k];
    if (x > w[0] - e && x < w[2] + e && z > w[1] - e && z < w[3] + e) return !0;
  }
  return !1;
}
function blocked(n, t, e = 0.42) {
  let i = roomAt(n, t);
  if (i >= FIRST_HALL) return hallBlocked(HALLS[i - FIRST_HALL], n, t, e);
  if (i >= 0) {
    let k = KEEPERS[i];
    return e > 0.42 || Math.abs(n - k[0]) > 2.67 - e || t > k[1] + 3 - e || t < k[1] - 0.98 + e;
  }
  return e <= 0.42 && n >= 8 - e && n < 13.6 - e && Math.abs(t - 14.33) < 2.35 - e && !(n > 12.38 - e && t > 16.14 - e)
    ? !1
    : (outside(n, t) > -e && !(onPier(n, t) && t < BEACH.pier.z1 - e && Math.abs(n - BEACH.pier.x) < BEACH.pier.w - Math.min(e, 0.42) * 0.6)) ||
        inWall(n, t, e) ||
        Math.hypot(n + 27, t - 27) < 3 + e;
}
function newPlayer() {
  return {
    version: 1,
    x: 2,
    z: 6,
    a: 0,
    v: 0,
    ride: !1,
    b: 1,
    cash: 300,
    xp: 0,
    fleet: {},
    job: 0,
    hp: 100,
    food: 100,
    od: 0,
    bank: 0,
  };
}
/** Kameranın önünü kesen duvar. Kumsalda, iskelede, köprüde ve ormanda açık havadır. */
var wall = (x, z) => {
  if ((z > 171 && z < 585) || (z > WOODS && z < RIDGE)) return !1;
  if (z > TUNNEL.z0 && z < TUNNEL.z1) return Math.abs(Math.abs(x - wayX(z)) - 7.5) > 6.9;
  if (z > RIDGE) return inWall(x, z, 0.25);
  let h = hallAt(x, z);
  return h < 0 ? blocked(x, z, 0.25) : hallBlocked(HALLS[h], x, z, 0.25, !0);
};
/** Harita değişince bina içinde kalan eski kayıt başlangıç yerine alınır, para ve araçlar durur. */
function rescue(n) {
  if (!n || typeof n !== "object") return n;
  for (const fix of [cleanHeist, cleanCab, cleanEsnaf, cleanCloset, cleanHome, cleanTurf, cleanDrag, cleanMissions, cleanRival, cleanRun]) fix(n);
  if (Number.isFinite(n.x) && Number.isFinite(n.z) && blocked(n.x, n.z, 0.3)) ((n.x = 2), (n.z = 6), (n.a = 0), (n.v = 0), (n.ride = !1));
  if (n.park && [n.park.x, n.park.z].every(Number.isFinite) && blocked(n.park.x, n.park.z, 0.3)) delete n.park;
  if (n.park) (delete n.park.v, delete n.park.d); // kayarken kaydedildiyse duruyor sayılır
  return n;
}
function validSave(n) {
  return (
    n?.version === 1 &&
    ["x", "z", "a", "v", "b", "cash", "xp", "job", "hp", "food", "od", "bank"].every((t) => Number.isFinite(n[t])) &&
    VEHICLES[n.b] &&
    n.fleet &&
    n.cash >= 0 &&
    !blocked(n.x, n.z, 0.3) &&
    (!n.park ||
      (!n.ride &&
        [n.park.x, n.park.z, n.park.a].every(Number.isFinite) &&
        !blocked(n.park.x, n.park.z, 0.3))) &&
    (!n.job || PLACES[n.job])
  );
}
function distTo(n, t) {
  return Math.hypot(n.x - PLACES[t][1], n.z - PLACES[t][2]);
}
function ownRide(n) {
  return n.fleet[n.b];
}
function topSpeed(n) {
  return VEHICLES[n.b].max * (ownRide(n) ? tuned(n).top : 1);
}
var STEP = 1 / 60;
/** Yerde yatıyor, öldü ya da gözaltında: hiçbir iş yapamaz. */
var helpless = (n) => !!(n.f?.down || n.dead || n.law?.jail);
function parkDist(n, t, e) {
  if (e.car) return Math.max(0, boxDist(n, t, e.x, e.z, e.a, CAR_BODY));
  let i = n - e.x,
    r = t - e.z,
    s = Math.cos(e.a),
    o = Math.sin(e.a);
  return Math.hypot(i * s + r * o, Math.max(0, Math.abs(i * o - r * s) - 0.72));
}
function collides(n, t, e, i, r, s) {
  let o = (a) => {
    if (!a) return !1;
    let l = parkDist(e, i, a);
    return l < 0.24 + (a.car ? 0 : 0.2) && l <= parkDist(n.x, n.z, a);
  };
  return (
    blocked(e, i, r) ||
    hitPost(e, i, r, n) ||
    hitCrew(n, e, i, r) ||
    (s != null && hitTraffic(n, e, i, s, t)) ||
    t.some((a) => {
      let l = (c, h) => Math.hypot(c - a.x, h - a.z);
      return l(e, i) < (a.ride ? 1 : 0.6) && l(e, i) < l(n.x, n.z);
    }) ||
    o(n.park) ||
    t.some((a) => o(a.park)) ||
    (n.ev > 0 && garageOf(n, isCar).some(o))
  );
}
/** Aracın gövdesini saran daireler: yarıçap ve boyuna yerleri. */
var SPOTS = (b) => (b === 16 ? { r: 0.96, at: [-1.25, -0.42, 0.42, 1.25] } : isCar(b) ? { r: 0.87, at: [-1.2, -0.4, 0.4, 1.2] } : { r: 0.44, at: [-0.55, 0, 0.55] });
// Hem ileri hem geri kapalıysa araç iki eşyanın arasına sıkışmıştır; yavaşça sıyrılıp çıkar (duvardan geçemez).
var wedges = new WeakMap(),
  slipping = !1;
function wedged(n) {
  let w = wedges.get(n);
  (!w || Math.hypot(n.x - w.x, n.z - w.z) > 0.6) && wedges.set(n, (w = { x: n.x, z: n.z, f: 0, r: 0 }));
  n.v > 0 ? w.f++ : w.r++;
  w.f > 12 && w.r > 12 && (w.slip = !0);
}
/** (x,z) noktasındaki r yarıçaplı dairenin en derin girdiği engelden çıkış yönü ve miktarı. */
function overlap(x, z, r, n, others, time) {
  let best = 1e-6,
    bx = 0,
    bz = 0,
    out = (d, px, pz) => d > best && ((best = d), (bx = px * d), (bz = pz * d)),
    ball = (cx, cz, q) => {
      let ux = x - cx,
        uz = z - cz,
        l = Math.hypot(ux, uz);
      l < q && (l > 1e-4 ? out(q - l, ux / l, uz / l) : out(q, 1, 0));
    },
    car = (cx, cz, a, size) => {
      if (Math.abs(x - cx) > 4 || Math.abs(z - cz) > 4) return;
      let [d, px, pz] = boxGap(x, z, cx, cz, a, size);
      d < r - 0.06 && out(r - 0.06 - d, px, pz);
    };
  // haritanın kenarı; köprüde korkuluklar, karşı yakada oranın kıyısı ile ormanın sonu
  if (z > BRIDGE.z0 && z < BRIDGE.z1 && Math.abs(x - BRIDGE.x) < 7.3) z > BRIDGE.z0 + 2 && z < BRIDGE.z1 - 2 && out(Math.abs(x - BRIDGE.x) + r - BRIDGE.half, -Math.sign(x - BRIDGE.x), 0);
  else if (z > 1300) {
    let [d, px, pz] = southEdge(x, z);
    out(d + r, px, pz);
  } else {
    out(Math.abs(x) + r - EDGE, -Math.sign(x), 0);
    z < MIDSEA ? (out(r - EDGE - z, 0, 1), out(z + r - SHORE, 0, -1)) : (out(2 * MIDSEA - SHORE + r - z, 0, 1));
  }
  if (z > RIDGE) for (let [a, b, q] of LAKE) ball(a, b, q + r);
  let near = wallGrid.get(Math.floor(x / WALL_CELL) * SPAN + Math.floor(z / WALL_CELL)) || NONE;
  for (let k = 0; k < near.length; k++) {
    let a = near[k][0],
      b = near[k][1],
      c = near[k][2],
      d = near[k][3];
    if (x < a - r || x > c + r || z < b - r || z > d + r) continue;
    let [g, px, pz] = boxGap(x, z, (a + c) / 2, (b + d) / 2, 0, [(c - a) / 2, (d - b) / 2]);
    g < r && out(r - g, px, pz);
  }
  ball(-27, 27, 3 + r);
  if (slipping) return best > 1e-6 ? [bx, bz] : null;
  let ci = Math.floor(x / 4),
    cj = Math.floor(z / 4);
  for (let i = ci - 1; i <= ci + 1; i++)
    for (let j = cj - 1; j <= cj + 1; j++) {
      let list = postsAt(i, j);
      for (let k = 0; k < list.length; k++) list[k][4] || ball(list[k][0], list[k][1], list[k][2] + r - 0.06);
    }
  let parked = standingCars();
  for (let k = 0; k < parked.length; k++) car(parked[k][0], parked[k][1], parked[k][2], CAR_BODY);
  for (let c of CREWS)
    if (Math.hypot(x - c.x, z - c.z) < 7) for (let [px, pz, h] of CREW_STUFF) ball(c.x + px, c.z + pz, h + r - 0.05);
  if (time != null) {
    let list = carBodies(n || { x, z }, others, time, 9);
    for (let k = 0; k < list.length; k++) car(list[k][0], list[k][1], list[k][2], list[k][3]);
  }
  if (n?.ev > 0)
    for (let q of garageOf(n, isCar)) {
      if (Math.abs(x - q.x) > 5 || Math.abs(z - q.z) > 5) continue;
      if (q.car) car(q.x, q.z, q.a, CAR_BODY);
      else for (let k of [-0.55, 0, 0.55]) ball(q.x + Math.sin(q.a) * k, q.z - Math.cos(q.a) * k, 0.16 + r);
    }
  for (let p of others) {
    let list = [];
    p.ride ? list.push([p, p.b]) : ball(p.x, p.z, 0.3 + r);
    p.park && list.push([p.park, p.park.car ? 2 : 1]);
    for (let [q, b] of list)
      if (isCar(b)) car(q.x, q.z, q.a, bodyOf(b));
      else for (let k of [-0.55, 0, 0.55]) ball(q.x + Math.sin(q.a) * k, q.z - Math.cos(q.a) * k, 0.22 + r - 0.06);
  }
  return best > 1e-6 ? [bx, bz] : null;
}
/** Aracın bu duruşta engellere en çok ne kadar girdiği (metre). */
function squeezed(x, z, a, b, n = null, others = [], time = null) {
  let { r, at } = SPOTS(b);
  return Math.max(
    ...at.map((k) => {
      let p = overlap(x + Math.sin(a) * k, z - Math.cos(a) * k, r, n, others, time);
      return p ? Math.hypot(p[0], p[1]) : 0;
    }),
  );
}
/** Araç buraya sığıyor mu? */
var fits = (...q) => squeezed(...q) < 0.02;
/**
 * Araçla ilerleme. Duvara sürtünce kayar ve burnunu duvar boyunca çevirir; dik çarpınca durur ve hasar alır.
 * Sığmadığı yere giremez: son sağlam duruşa geri döner.
 */
function moveVehicle(n, old, others, time) {
  let w = wedges.get(n);
  if (w?.slip) {
    if (Math.hypot(n.x - w.x, n.z - w.z) > 1.2 && fits(n.x, n.z, n.a, n.b, n, others, time)) wedges.delete(n);
    else {
      ((slipping = !0), (n.v = clamp(n.v, -1.6, 1.6)));
      try {
        slide(n, old, others, time);
      } finally {
        slipping = !1;
      }
      return;
    }
  }
  slide(n, old, others, time);
}
function slide(n, old, others, time) {
  let { r, at } = SPOTS(n.b),
    nx = 0,
    nz = 0,
    push = () => {
      nx = nz = 0;
      for (let k = 0; k < 6; k++) {
        let free = !0;
        for (let o of at) {
          let p = overlap(n.x + Math.sin(n.a) * o, n.z - Math.cos(n.a) * o, r, n, others, time);
          if (!p) continue;
          ((free = !1), (n.x += p[0]), (n.z += p[1]), (nx += p[0]), (nz += p[1]));
        }
        if (free) return !0;
      }
      return !1;
    };
  let to = [n.x, n.z];
  if (!push()) {
    // Dar yerde: daha derine girmiyorsa gidebilir; olmazsa dönmeden dener; o da olmazsa durur. Böylece hiç takılı kalmaz.
    let limit = Math.max(0.02, squeezed(...old, n.b, n, others, time) + 1e-4),
      deep = () => squeezed(n.x, n.z, n.a, n.b, n, others, time) > limit;
    if (deep()) {
      ([n.x, n.z] = to), (n.a = old[2]);
      if (!push() && deep()) {
        [n.x, n.z, n.a] = old;
        if (Math.abs(n.v) > 0.01) (wedged(n), crashed(n));
        return;
      }
    }
  }
  let l = Math.hypot(nx, nz);
  if (l < 1e-5 || Math.abs(n.v) < 0.01) return;
  let s = Math.sign(n.v),
    head = -s * ((Math.sin(n.a) * nx - Math.cos(n.a) * nz) / l);
  if (head > 0.62) return wedged(n), crashed(n);
  if (head <= 0.02) return;
  let v = Math.abs(n.v);
  n.hp = Math.max(0, n.hp - Math.max(0, v - 6) * head * (n.racing ? 0.004 : 0.012));
  n.v *= 1 - 0.09 * head;
  // burnu duvar boyunca çevir
  let side = Math.cos(n.a) * nx + Math.sin(n.a) * nz;
  s > 0 && (n.a += Math.sign(side) * Math.min(0.045, head * 0.09));
}
function crashed(n) {
  ((n.hp = Math.max(0, n.hp - Math.max(0, Math.abs(n.v) - 3) * (n.racing ? 0.2 : 0.8))), stopVehicle(n));
}
// Yürüme ve koşma hızı (m/sn). Kaçan mahalleli koşan oyuncudan yavaştır.
var WALK = 3.8,
  RUN = 9.4,
  /** Karnı açken de koşulur, ama daha yavaş. */
  runSpeed = (n) => (n.food > 0 ? RUN : RUN * 0.7);
function movePlayer(n, t, e = [], i) {
  let [r, s, o] = t,
    a = STEP,
    l = VEHICLES[n.b],
    old = [n.x, n.z, n.a];
  if (n.ride) {
    stepVehicle(n, r, s, l, a, topSpeed(n), o);
    let tilt = Math.abs(n.v) > 0.4 && n.z > BRIDGE.z0 ? slopeAt(n.x, n.z, Math.sin(n.a), -Math.cos(n.a)) : 0;
    if (tilt) n.v = Math.sign(n.v) * Math.max(0, Math.min(topSpeed(n) * 1.06, Math.abs(n.v - tilt * 7 * a)));
  }
  else if (t.length === 4) {
    let g = Math.hypot(r, s);
    if (g > 0) {
      let x = t[3] * Math.PI + Math.atan2(r, s);
      n.a = Math.atan2(Math.sin(x), Math.cos(x));
    }
    ((n.side = 0), (n.forward = g ? 1 : 0), (n.v = Math.min(1, g) * (o ? runSpeed(n) : WALK)));
  } else ((n.side = 0), (n.forward = 1), (n.a += r * a * 2.7), (n.v = s * (o ? runSpeed(n) : WALK)));
  let h = n.v * a,
    u = n.x + Math.sin(n.a) * h,
    f = n.z - Math.cos(n.a) * h,
    p = 0.42;
  if (n.ride) {
    if (!n.v && !n.yaw) return;
    ((n.x = u), (n.z = f));
    moveVehicle(n, old, e, i);
    let d = Math.hypot(n.x - old[0], n.z - old[1]);
    ((n.od += d), (n.food = Math.max(0, n.food - d * 0.009)));
    return;
  }
  collides(n, e, u, f, p, i)
    ? (collides(n, e, u, n.z, p, i) || (n.x = u), collides(n, e, n.x, f, p, i) || (n.z = f))
    : ((n.x = u), (n.z = f), (n.od += Math.abs(h)), (n.food = Math.max(0, n.food - Math.abs(h) * 0.009)));
}
var roadDist = (n, j) => Math.abs(n.x - PLACES[j][1]) + Math.abs(n.z - PLACES[j][2]);
function act(n, t, e = []) {
  if (helpless(n)) return "";
  let j = n.job,
    i = n.b,
    r = n.hp,
    s = actBase(n, t, e);
  if (!j && n.job) ((n.far = Math.round(roadDist(n, n.job))), (n.total = n.left = Math.round((20 + n.far / 6) * 60)));
  else if (t === "finish" && j && !n.job) {
    let q = n.total > 0 && n.left > 0 ? 50 + Math.round((n.left / n.total) * 10) * 10 : 0,
      p = (n.far || 0) + q;
    ((n.cash += p),
      q && (n.fast = (n.fast || 0) + 1),
      (s = s.replace(/\+(\d+)/, (m, c) => "+" + (+c + p)) + (q ? " · hızlı teslimat" : "")),
      (n.far = n.total = n.left = 0));
    let cut = afterDelivery(n, j, +/\+(\d+)/.exec(s)?.[1] || 0);
    if (cut) s += " · avansa " + cut + " ₺";
  }
  if (
    (fullRules() && n.b !== i && (((n.hps ??= {})[i] = r), (n.hp = t.startsWith("buy") ? 100 : (n.hps[n.b] ?? 100))),
    s === "Konumu, bakiyeyi ve aracı kontrol et")
  ) {
    let o = roomAt(n.x, n.z),
      a = (h) => (o >= 0 ? o === h : distTo(n, h) < 9 || branchNear(n) === h),
      c = (h) => n.cash < h;
    if (t === "eat" && a(1)) return n.food >= 100 && !(n.life < 100) ? "Karnın zaten tok" : "Bakiye yetersiz";
    if (t === "deposit" && c(100)) return "Bakiye yetersiz";
    if (t === "withdraw") return "Bankada en az 100 ₺ olmalı";
  }
  return s;
}
/** Kübra yolcu: n.kp.on yanında gidiyor; n.kp {x,z,a} indiği yerde bekliyor; yoksa parktadır. */
function kubraNear(n, r = 6) {
  let k = kubraFor(n);
  return !!k && Math.hypot(k.x - n.x, k.z - n.z) < r;
}
function dropKubra(n) {
  let q = n.ride ? n : n.park || n,
    g = isCar(n.b) ? 1.6 : 0.95,
    // oyuncu bir yandan indiyse o öbür yandan iner
    m = (n.x - q.x) * Math.cos(q.a) + (n.z - q.z) * Math.sin(q.a) > 0 ? -1 : 1;
  for (let [s, d] of [[m, 0], [-m, 0], [m, 1.6], [-m, 1.6]]) {
    let x = q.x + s * g * Math.cos(q.a) - d * Math.sin(q.a),
      z = q.z + s * g * Math.sin(q.a) + d * Math.cos(q.a);
    if (blocked(x, z, 0.35) || (!n.ride && Math.hypot(x - n.x, z - n.z) < 0.7)) continue;
    n.kp = { x, z, a: q.a };
    return;
  }
  delete n.kp;
}
var wheelieSaid = 0;
function stepRider(n, e) {
  n.kgone = e.some((q) => q.style === KUBRA_STYLE_ID || q.kp) || kubraLeft(n);
  if (!n.kp) return;
  if (n.style === KUBRA_STYLE_ID || n.kgone) return void delete n.kp;
  if (n.kp.wait) return; // hikâyede yerinde bekliyor
  if (n.kp.on) {
    if (!n.ride) n.law?.jail ? delete n.kp : dropKubra(n);
    // ön kalkınca arkadan bağırır; her seferinde değil
    else if (n.lift > 0.3 && !chat.has("k0") && wheelieSaid <= 0) (kubraSays("kubraYol", 170, !1, 5), (wheelieSaid = 1800));
    wheelieSaid--;
  } else if (n.ride && !n.mate && !n.taksi && Math.abs(n.v) < 2 && !n.kp.stay && kubraNear(n, 5)) n.kp = { on: !0 };
  else {
    n.ride || delete n.kp.stay;
    if (n.kp.walk && Math.hypot(n.kp.x - n.x, n.kp.z - n.z) > 13) delete n.kp.stay;
    // uzaklaşırsan kendi başına parka döner
    if (Math.hypot(n.kp.x - n.x, n.kp.z - n.z) > 70) delete n.kp;
  }
}
function kubraAct(n) {
  if (n.kp?.on) {
    if (Math.abs(n.v) > 1) return "Önce dur, Kübra insin";
    dropKubra(n);
    n.kp && ((n.kp.stay = !0), kubraSays("kubraYol", 190, !1, linesOf("kubraYol", [3, 4], [2, 3])));
    return n.kp ? "Kübra indi, seni burada bekler" : "Kübra parka döndü";
  }
  if (!n.ride) return "Önce motora ya da arabaya bin";
  if (n.taksi) return "Taksiye müşteri biner, önce vardiyayı bitir";
  if (n.mate) return "Yanında arkadaşın var, yer yok";
  if (Math.abs(n.v) > 2 || !kubraNear(n)) return "Kübra’nın yanında dur";
  if (n.style === KUBRA_STYLE_ID) return "";
  n.kp = { on: !0 };
  kubraSays("kubraYol", 190, !1, linesOf("kubraYol", [0, 1, 2], [0, 1]));
  return isCar(n.b) ? "Kübra yanına oturdu" : "Kübra arkana bindi";
}
/** Arkadaşın aracında yolcu: n.seat bindiği oyuncunun etiketi. İki kişi aynı anda binerse etiketi küçük olan kalır. */
function mateOf(tag) {
  let two = tag ? [me, ...peers].filter((q) => q?.seat === tag) : [];
  return two.length > 1 ? two.sort((a, b) => (a.tag < b.tag ? -1 : 1))[0] : two[0];
}
/** Yanında duran, yeri boş araçlı arkadaş. */
function seatNear() {
  if (!room || me.ride || me.seat || race || aloft || roomAt(me.x, me.z) >= 0 || inGarage(me.x, me.z) || helpless(me)) return;
  let far = (p) => Math.hypot(p.x - me.x, p.z - me.z);
  return peers.filter((p) => p.ride && !p.kp?.on && Math.abs(p.v) < 2.5 && far(p) < (isCar(p.b) ? 3.6 : 2.8) && !mateOf(p.tag)).sort((p, q) => far(p) - far(q))[0];
}
function takeSeat(p) {
  if (seatNear()?.tag !== p.tag) return toast("Arkadaşının yanında dur", 1600);
  (putAway(me), resetInput(), delete me.dance);
  ((me.seat = p.tag), (me.v = 0));
  ((rideLook = wrapAngle(camYaw - p.a)), (mounting = !0));
  carried = null;
  (buzz(20), toast(p.name + (isCar(p.b) ? " ile arabadasın" : " ile motordasın"), 2200), sendState(!1));
}
/** Araçtan iner: boş olan yana, sürücü indiyse öbür yana. */
function leaveSeat(text) {
  let p = peers.find((q) => q.tag === me.seat);
  if (p && !me.law?.jail) {
    let q = !p.ride ? p.park || p : Math.abs(p.v) > 2.5 ? { x: me.x, z: me.z, a: p.a } : p,
      g = isCar(p.b) ? 1.6 : 0.95,
      right = (o) => (o.x - q.x) * Math.cos(q.a) + (o.z - q.z) * Math.sin(q.a),
      m = p.ride ? (right(me) < -0.3 ? -1 : 1) : right(p) > 0 ? -1 : 1; // yer dolduysa geldiği yana döner
    for (let [s, d] of [[m, 0], [-m, 0], [m, 1.6], [-m, 1.6], [0, 2.6]]) {
      let x = q.x + s * g * Math.cos(q.a) - d * Math.sin(q.a),
        z = q.z + s * g * Math.sin(q.a) + d * Math.cos(q.a);
      if (blocked(x, z, 0.42) || hitPost(x, z, 0.42) || peers.some((o) => !o.ride && !o.seat && Math.hypot(x - o.x, z - o.z) < 0.7)) continue;
      ((me.x = x), (me.z = z));
      break;
    }
  }
  (delete me.seat, delete me.seatV, (carried = null), (me.v = 0), resetInput());
  ((camYaw = wrapAngle(me.a + rideLook)), (rideLook = 0), (mounting = !1));
  (text && toast(text, 1800), sendState(!1));
}
function hopOff() {
  let p = peers.find((q) => q.tag === me.seat);
  p?.ride && Math.abs(p.v) > 2.5 ? tumbleOff(p.v, p.a) : leaveSeat("Araçtan indin");
}
/** Yolcu giden araçtan düşer. */
function tumbleOff(v, a) {
  leaveSeat("");
  me.rolls = (me.rolls || 0) + 1;
  tumble(me, v, a);
}
var heard = { tag: "", at: 0, v: 0, gas: 0 };
/** Sesi duyulan motor: kendi aracın ya da yolcusu olduğun araç; onun vitesini hızından buluruz. */
function motorOf() {
  let p = me.seat && peers.find((q) => q.tag === me.seat);
  if (!p) return me;
  let i = HANDLING[p.b].ratios.findIndex((r) => Math.abs(p.v) < r * 0.96);
  // sürücünün gazı gönderilmez; hızlanıyorsa açık, yavaşlıyorsa kapalı sayılır
  let now = performance.now(),
    v = Math.abs(p.v);
  if (now - heard.at > 200) {
    let grow = heard.tag === p.tag ? ((v - heard.v) * 1e3) / (now - heard.at) : 0;
    heard = { tag: p.tag, at: now, v, gas: grow > 0.6 ? 1 : grow < -0.6 || v < 0.5 ? 0 : 0.35 };
  }
  return { ...p, throttle: heard.gas, gear: i < 0 ? HANDLING[p.b].ratios.length : i + 1 };
}
var carried = null, // bindiğin aracın son bilinen yeri ve ne zaman geldiği
  hostGone = 0, // sürücü listeden düştüyse ne zamandan beri
  mateSeen = "";
/** Her karede: yolcuyu aracın yerinde taşır; sürücüye de kimin bindiğini söyler. */
function carry(dt, now) {
  if (me.seat) {
    let p = peers.find((q) => q.tag === me.seat);
    if (p) hostGone = 0;
    if (!room) leaveSeat("");
    else if (!p) {
      // bağlantı bir an kopmuş olabilir: üç saniye yerinde bekler
      ((hostGone ||= now), (me.seatV = 0));
      if (now - hostGone > 3e3) ((hostGone = 0), leaveSeat("Arkadaşın oyundan çıktı"));
    } else if (!p.ride) p.f?.down && p.f.fk === 3 && Math.abs(me.seatV) > 2.5 ? tumbleOff(me.seatV, me.a) : leaveSeat("Arkadaşın araçtan indi"); // o atladıysa sen de düşersin
    else if (mateOf(p.tag) !== me || p.kp?.on) leaveSeat("Yer doldu");
    else if (helpless(me)) leaveSeat("");
    else {
      if (!carried || carried.x !== p.x || carried.z !== p.z || carried.a !== p.a) carried = { x: p.x, z: p.z, a: p.a, at: now };
      // iki haber arasında araç son hızıyla gitmeyi sürdürür
      let s = p.v * Math.min(0.25, (now - carried.at) / 1e3),
        x = p.x + s * Math.sin(p.a),
        z = p.z - s * Math.cos(p.a),
        k = Math.hypot(x - me.x, z - me.z) > 12 ? 1 : 1 - Math.exp(-dt * 10);
      ((me.x += (x - me.x) * k), (me.z += (z - me.z) * k), (me.a += wrapAngle(p.a - me.a) * k), (me.seatV = p.v));
    }
  }
  let q = room && me.ride ? mateOf(me.tag) : null;
  me.mate = !!q;
  if ((q?.tag || "") !== mateSeen) {
    let left = !q && me.ride && peers.find((p) => p.tag === mateSeen);
    left && toast(left.name + " indi", 1800);
    mateSeen = q?.tag || "";
    q && (buzz(20), toast(q.name + (isCar(me.b) ? " yanına oturdu" : " arkana bindi"), 2400));
  }
}
/** Yakındaki özel yerin sırası, yoksa -1. Araçla biraz daha uzaktan da olur. */
function nearStop(n) {
  if (roomAt(n.x, n.z) >= 0) return -1;
  return ACTS.findIndex((q) => q.act && Math.hypot(n.x - q.x, n.z - q.z) < (n.ride ? 4.2 : 2.6));
}
/** Taksi ücreti: açılış + 25 metrede 5 lira; duraktan binince açılış ucuzdur. */
var taxiFare = (n, k) => (ACTS[nearStop(n)]?.act === "taxi" ? 15 : 25) + Math.min(235, Math.ceil(roadDist(n, k) / 25) * 5);
/** Taksi şoförünün sözü; mesajda yazar, afterAct kendi sesiyle söyletir. */
var taxiSays = (i) => "Şoför: " + lineText(lineOf("taksici", i));
/** Varış noktasının çevresinde boş yer: [x, z] ya da null. */
function landing(n, k, e) {
  let [, x, z] = PLACES[k];
  for (let r = 0; r < 5; r += 0.7)
    for (let a = 0; a < 6.2; a += 0.785) {
      let q = [x + r * Math.sin(a), z + r * Math.cos(a)];
      if (roomAt(...q) < 0 && !inGarage(...q) && !collides(n, e, q[0], q[1], 0.45)) return q;
      if (!r) break;
    }
  return null;
}
/** Hastane, taksi, lunapark ve ötekiler. Bu işlerden biri değilse null döner. */
function actStop(n, t, e) {
  if (t === "dance") {
    if (n.ride || roomAt(n.x, n.z) >= 0) return "Oynamak için sokakta ve ayakta ol";
    n.dance = !n.dance;
    if (n.dance && ACTS[nearStop(n)]?.act === "dance") n.danced = 1;
    return n.dance ? "Haydi eller havaya!" : "Güzel oynadın";
  }
  let far = t.match(/^taxi(\d+)$/);
  if (far) {
    let k = +far[1];
    if (!PLACES[k]) return "Orası neresi?";
    if (n.ride) return "Önce araçtan in";
    if (roomAt(n.x, n.z) >= 0 || inGarage(n.x, n.z)) return "Önce sokağa çık";
    if (n.job) return taxiSays(0);
    if (wanted(n)) return taxiSays(1);
    let q = landing(n, k, e),
      c = taxiFare(n, k);
    if (!q) return "Orada inecek yer yok, biraz sonra dene";
    if (n.cash < c) return "Taksi " + c + " ₺ tutar, bakiyen yetmiyor";
    ((n.cash -= c), ([n.x, n.z] = q), stopVehicle(n), delete n.dance);
    // arkası en açık olan yöne bakarak iner; kamera duvara yapışmaz
    let open = (a) => {
      let r = 0.4;
      for (; r < 4.4 && !blocked(n.x - r * Math.sin(a), n.z + r * Math.cos(a), 0.3); r += 0.4);
      return r;
    };
    n.a = [0, Math.PI, Math.PI / 2, -Math.PI / 2].reduce((a, b) => (open(b) > open(a) + 0.5 ? b : a));
    return PLACES[k][0] + " · taksi " + c + " ₺ · " + taxiSays(2);
  }
  let q = ACTS[nearStop(n)];
  if (!q || q.act !== t) return null;
  let pay = (c) => (n.cash < c ? !1 : ((n.cash -= c), !0));
  if (t === "wash") {
    if (!n.ride) return "Aracınla pompanın yanına gel";
    return pay(10) ? "Köpüklendi, durulandı: pırıl pırıl oldu · −10 ₺" : "Bakiye yetersiz";
  }
  if (n.ride) return "Önce araçtan in";
  if (t === "heal") return !(n.life < 100) ? "Doktor: Turp gibisin, geçmiş olsun" : pay(15) ? ((n.life = 100), "Pansuman yapıldı, geçmiş olsun · −15 ₺") : "Bakiye yetersiz";
  if (t === "water") return ((n.food = Math.min(100, n.food + 8)), "Buz gibi su içtin, oh be");
  if (t === "fruit") return n.food >= 100 ? "Pazarcı: Karnın tok, yarın gel" : pay(10) ? ((n.food = Math.min(100, n.food + 45)), "Karpuz kesildi, bal gibi · −10 ₺") : "Bakiye yetersiz";
  if (t === "ice") return pay(8) ? ((n.food = Math.min(100, n.food + 20)), "Maraş dondurması · −8 ₺") : "Bakiye yetersiz";
  if (t === "simit") return n.food >= 100 ? "Simitçi: Karnın tok, dönüşte uğra" : pay(6) ? ((n.food = Math.min(100, n.food + 25)), "Çıtır çıtır simit · −6 ₺") : "Bakiye yetersiz";
  if (t === "fish") return n.food >= 100 ? "Balıkçı: Doymuşsun, akşam gel" : pay(18) ? ((n.food = 100), "Balık ekmek, bol soğanlı · −18 ₺") : "Bakiye yetersiz";
  if (t === "tea") return pay(5) ? ((n.food = Math.min(100, n.food + 10)), (n.life < 100 && (n.life = Math.min(100, n.life + 20))), "Tavşan kanı çay, karşında boğaz · −5 ₺") : "Bakiye yetersiz";
  if (t === "kahve") return pay(5) ? ((n.food = Math.min(100, n.food + 10)), (n.life < 100 && (n.life = Math.min(100, n.life + 20))), "Odun ateşinde çay, dağ havası · −5 ₺") : "Bakiye yetersiz";
  if (t === "mola") return n.food >= 100 && !(n.life < 100) ? "Usta: Dolusun abi, yolun açık olsun" : pay(25) ? ((n.food = 100), (n.life < 100 && (n.life = Math.min(100, n.life + 25))), "Köfte ekmek, bol acılı · −25 ₺") : "Bakiye yetersiz";
  if (t === "avm") return n.food >= 100 && !(n.life < 100) ? "Karnın tok, vitrinlere baktın çıktın" : pay(40) ? ((n.food = 100), (n.life < 100 && (n.life = 100)), "Yemek katında karnını doyurdun · −40 ₺") : "Bakiye yetersiz";
  if (t === "park") return n.life < 100 ? ((n.life = Math.min(100, n.life + 30)), "Göletin başında soluklandın") : "Göletin başında biraz oturdun";
  if (t === "ciftlik") return n.food >= 100 ? "Çiftçi: Karnın tok, yine buyur" : pay(12) ? ((n.food = Math.min(100, n.food + 50)), "Köy ekmeği, taze peynir · −12 ₺") : "Bakiye yetersiz";
  if (t === "kamp") return n.food >= 100 && !(n.life < 100) ? "Ateşin başında içini ısıttın" : pay(15) ? ((n.food = Math.min(100, n.food + 40)), (n.life < 100 && (n.life = Math.min(100, n.life + 35))), "Közde sucuk ekmek, göl kenarında · −15 ₺") : "Bakiye yetersiz";
  if (t === "wheel") return pay(20) ? ((n.wheel = 1), "Dönme dolaptasın · −20 ₺") : "Bakiye yetersiz";
  return null;
}
var skyMode = 2, // Ayarlar'daki gökyüzü: 0 hep gündüz, 1 hep gece, 2 döner
  /** Oyundaki günün dakikası; gökyüzü sabitse öğle ya da yatsı vaktidir. */
  dayMinute = () => (dark || skyMode === 1 ? 1290 : skyMode === 0 ? 780 : worldTime % 1440);
/** Büyük yapıya giriş: elde silahla, kavgayla ya da peşinde polisle girilmez. */
function enterHall(n, i, e) {
  if (wanted(n)) return "Önce polisi atlat";
  if (inFight(n)) return "Önce kavgayı bitir";
  let home = homeOf(FIRST_HALL + i),
    shut = HALLS[i].id === "butik" ? "" : home >= 0 ? homeShut(n, home, e) : i && turnedAway(n, i, e);
  if (shut) return shut;
  goIn(n, HALLS[i], e);
  return !i ? "Ayakkabıların kapıda" : home >= 0 && hasHome(n, home) ? "Evine hoş geldin" : HALLS[i].name;
}
/** Kapının içindeki ilk boş yere geçirir. */
function goIn(n, h, e) {
  (putAway(n), delete n.dance);
  n.door = [n.x, n.z, n.a];
  [n.x, n.z, n.a] = h.in;
  for (let p of [0, -0.82, 0.82, -1.65, 1.65])
    if (!hallBlocked(h, n.x, n.z + p, 0.42) && !e.some((g) => Math.hypot(g.x - n.x, g.z - h.in[1] - p) < 0.7)) {
      n.z += p;
      break;
    }
  stopVehicle(n);
}
/** Namaza başlar; kılıyorsa selam verip bitirir. */
function pray(n, e) {
  if (n.pr) return n.pr.s === 2 ? "" : (endPrayer(n), "Allah kabul etsin");
  startPrayer(n, dayMinute(), n.style === KUBRA_STYLE_ID, e);
  return TIMES[n.pr.k][0] + " namazı";
}
function actBase(n, t, e = []) {
  // Motorlarım'dan sipariş: yalnızca garaja eklenir; bindiğin ya da park ettiğin araca dokunmaz, veresiye yazılmaz
  if (/^siparis\d+$/.test(t)) {
    let l = +t.slice(7),
      c = VEHICLES[l];
    if (!c?.price) return "Bu araç satılmaz";
    if (n.fleet[l]) return "Zaten garajında";
    if (n.cash < c.price) return "Bakiye yetersiz";
    n.cash -= c.price;
    n.fleet[l] = { color: c.color, kit: !1 };
    return c.name + " garajına geldi";
  }
  if (t === "nitro") return nitroGo(n, ownRide(n)) ?? "";
  if (t === "otur") {
    if (n.sit) return (standUp(n), "");
    let q = !n.ride && !helpless(n) && !n.pr && roomAt(n.x, n.z) < 0 ? seatAt(n, e) : -1;
    if (q < 0 || wanted(n) || inFight(n)) return q < 0 ? "Boş bir yere yaklaş" : "Şimdi oturulmaz";
    (putAway(n), delete n.dance, stopVehicle(n), (n.sit = q + 1));
    return "Oh be, dünya varmış";
  }
  if (n.sit) standUp(n);
  if (n.pr && t === "home") delete n.pr;
  if (n.pr && t !== "namaz") return /^(gard|vur)0$/.test(t) ? "" : "Önce namazını bitir";
  if (/^(ride|home|kubra|kit|(spawn|buy|color|jant|neon|tak).*)$/.test(t) && taleHold(n)) return taleHold(n);
  if (t === "taksiBasla") return startCab(n, worldTime, e);
  if (t === "taksiBitir") return endCab(n, e);
  if (n.taksi && /^(spawn|use|buy|job|taxi|kit|color|jant|neon|tak[mtnfle]|home|wheel|gun|evAl)/.test(t)) return "Önce vardiyayı bitir";
  if (t === "silah" && fistsOnly(n)) return "Bu kavga yumruk yumruğa";
  if (t === "kubra") return kubraAct(n);
  let i = heistMove(n, t, e) ?? dragMove(n, t, e, n.taksi ? "Önce vardiyayı bitir" : wanted(n) ? "Önce polisi atlat" : n.mate ? "Önce arkandakini indir" : taleHold(n));
  if (i !== null) return i;
  i = playerMove(n, t, worldTime, e);
  if (i !== null) return i;
  i = actStop(n, t, e);
  if (i !== null) return i;
  i = closetMove(n, t, HALLS[roomAt(n.x, n.z) - FIRST_HALL]?.id === "butik") ?? homeMove(n, t, e);
  if (i !== null) return i;
  let r = roomAt(n.x, n.z),
    s = (l) => (r >= 0 ? r === l : distTo(n, l) < 9 || branchNear(n) === l);
  if (t === "enter") {
    let l = nearDoor(n);
    if (l < 0) return "Giriş halkasına yaklaş";
    if (l >= FIRST_HALL) return enterHall(n, l - FIRST_HALL, e);
    let [c, h, u, , f] = KEEPERS[l];
    ((n.door = [n.x, n.z, n.a]), (n.x = c), (n.z = h));
    for (let p of [0, -0.82, 0.82, -1.65, 1.65])
      if (!e.some((g) => Math.hypot(g.x - c - p, g.z - h) < 0.7)) {
        n.x = c + p;
        break;
      }
    return (
      (n.a = 0),
      stopVehicle(n),
      u + " · " + (n.job && n.job === l ? "Teşekkürler, paketi bekliyordum." : n.job ? "Kolay gelsin!" : f)
    );
  }
  if (t === "namaz") return HALLS[r - FIRST_HALL]?.id === "cami" ? pray(n, e) : "Önce camiye gir";
  if (t === "leave" && r >= 0)
    return (
      ([n.x, n.z, n.a] = n.door || (r >= FIRST_HALL ? [...HALLS[r - FIRST_HALL].door, Math.PI / 2] : [PLACES[r][1], PLACES[r][2], 0])),
      delete n.door,
      stopVehicle(n),
      "Sokağa çıktın"
    );
  if (r >= 0 && (t === "ride" || t.startsWith("spawn"))) return "Önce sokağa çık";
  let o = ownRide(n),
    a = (l) => (n.cash < l ? !1 : ((n.cash -= l), !0));
  if (/^gun[01]$/.test(t)) {
    if (r !== 8 || n.ride) return "Kartal Silah’a gir";
    let l = Number(t[3]),
      c = GUNS[l],
      h = "";
    if (!(n.arsenal & (1 << l))) {
      h = payAt(n, 8, fair(n, 8, c.price));
      if (h === null) return "Bakiye yetersiz";
      n.arsenal = (n.arsenal || 0) | (1 << l);
    }
    return ((n.gun = l), c.name + " seçildi" + h);
  }
  // fırında simit, çay ocağında çay: sohbet ederken alınır
  if (t === "simitAl" || t === "cayIc") {
    let l = t === "cayIc" ? 5 : 4,
      c = r === l && (l === 5 || n.food < 100) ? payAt(n, l, fair(n, l, l === 5 ? 5 : 8)) : null;
    if (r !== l) return PLACES[l][0] + "’na gir";
    if (l === 4 && n.food >= 100) return "Karnın zaten tok";
    if (c === null) return "Bakiye yetersiz";
    l === 4 ? (n.food = Math.min(100, n.food + 25)) : n.life < 100 && (n.life = Math.min(100, n.life + 10));
    return (l === 4 ? "Çıtır simit" : "Tavşan kanı çay") + (c || " · afiyet olsun");
  }
  if (t === "eat" && s(1) && (n.food < 100 || n.life < 100)) {
    let l = payAt(n, 1, fair(n, 1, 20));
    if (l !== null) return ((n.food = 100), (n.ate = 1), n.life < 100 && (n.life = 100), "Afiyet olsun" + l);
  }
  if (Math.abs(n.v) > 2 && (t !== "job" || n.ride)) return t === "ride" && n.ride && !n.racing ? bail(n, e) : "Önce dur";
  if ((fullRules() ? /^spawn([0-9]|1[013-6])$/ : /^spawn[01]$/).test(t)) {
    if (n.ride) return "Önce araçtan in";
    let l = Number(t.slice(5));
    if (l !== 1 && !n.fleet[l]) return "Önce Ada Motor’dan satın al";
    if (inGarage(n.x, n.z)) return "Motoru dışarıda oluştur";
    for (let c of [1, -1]) {
      let g = isCar(l),
        h = n.x + c * (g ? 1.9 : 1.22) * Math.cos(n.a),
        u = n.z + c * (g ? 1.9 : 1.22) * Math.sin(n.a);
      if (!(
        !fits(h, u, n.a, l, n) ||
        e.some((f) => Math.hypot(h - f.x, u - f.z) < (f.ride ? 2.1 : 1.1) || (f.park && parkDist(h, u, f.park) < 1.4))
      ))
        return (
          (n.b = l),
          (n.park = g ? { x: h, z: u, a: n.a, car: !0 } : { x: h, z: u, a: n.a }),
          stopVehicle(n),
          VEHICLES[l].name + " yanında hazır"
        );
    }
    return "Yanında yer yok, biraz açığa çık";
  }
  if (t === "ride") {
    if (!n.ride && !o && !n.job && !n.taksi && !(n.b === 1 && (n.park || n.xp))) return "İş motoru için Ege Kurye’ye git";
    if (n.ride) {
      let { x: l, z: c, a: h } = n,
        g = isCar(n.b);
      for (let u of [-1, 1]) {
        let f = l + u * (g ? 1.6 : 0.93) * Math.cos(h),
          p = c + u * (g ? 1.6 : 0.93) * Math.sin(h);
        if (!(collides(n, e, f, p, 0.42) || inGarage(f, p)))
          return (
            (n.park = g ? { x: l, z: c, a: h, car: !0 } : { x: l, z: c, a: h }),
            (n.x = f),
            (n.z = p),
            (n.ride = !1),
            stopVehicle(n),
            VEHICLES[n.b].name + " park edildi"
          );
      }
      return "İnmek için biraz boşluk bırak";
    }
    if (!n.ride && n.park) {
      if (n.park.v) return "Dur, daha kayıyor";
      let { x: l, z: c, a: h } = n.park;
      if (Math.hypot(n.x - l, n.z - c) > 2.25 || inGarage(n.x, n.z))
        return isCar(n.b) ? "Park ettiğin arabaya yaklaş" : "Park ettiğin motora yaklaş";
      ((n.x = l), (n.z = c), (n.a = h), delete n.park);
    }
    return !n.ride && !fits(n.x, n.z, n.a, n.b, n)
      ? "Biraz yola çık"
      : ((n.ride = !n.ride), stopVehicle(n), n.ride ? VEHICLES[n.b].name : "Araçtan indin");
  }
  if (t === "job" && !n.job)
    return canTakeJob(n)
      ? ((n.job =
          e.find((l) => l.job && roomAt(l.x, l.z) === r)?.job ||
          // beşinci teslimattan sonra her iki paketten biri uzaktaki yeni yerlere gider
          (n.xp > 4 && n.xp % 2
            ? n.xp > 9 && n.xp % 4 === 3
              ? n.xp > 19 && n.xp % 8 === 7
                ? n.xp > 30 && n.xp % 16 === 15
                  ? NEW_JOBS[(n.xp >> 4) % NEW_JOBS.length]
                  : COUNTRY_JOBS[(n.xp >> 3) % COUNTRY_JOBS.length]
                : BRIDGE_JOBS[(n.xp >> 2) % BRIDGE_JOBS.length]
              : FAR_JOBS[(n.xp >> 1) % FAR_JOBS.length]
            : [1, 4, 5, 6, 7].filter((l) => l !== r)[n.xp % ([1, 4, 5, 6].includes(r) ? 4 : 5)])),
        o || (n.b = 1),
        "Paket alındı · " + PLACES[n.job][0])
      : "İçeri girip kasaya yaklaş";
  if (t === "finish" && n.job && s(n.job)) {
    let l = e.some(
        (h) =>
          (h.job === n.job || (h.last === n.job && h.recent > 0)) &&
          (roomAt(h.x, h.z) === n.job || distTo(h, n.job) < 10),
      ),
      c = 120 + Math.min(80, n.xp * 4) + (l ? 40 : 0) + (n.job >= FIRST_NEW ? 380 : n.job >= FIRST_COUNTRY ? 140 : 0);
    return (
      (n.cash += c),
      n.xp++,
      (n.last = n.job),
      (n.recent = 600),
      (n.job = 0),
      !o && n.ride && act(n, "ride", e),
      (l ? "Ekip teslimatı" : "Teslim edildi") + " +" + c + " ₺"
    );
  }
  if (/^buy([0-9]|1[03-6])$/.test(t) && s(3)) {
    let l = +t.slice(3),
      c = VEHICLES[l],
      h = n.fleet[l] ? "" : payAt(n, 3, fair(n, 3, c.price));
    return n.fleet[l]
      ? "Zaten garajında"
      : h !== null
        ? ((n.fleet[l] = { color: c.color, kit: !1 }),
          delete n.park,
          (n.b = l),
          (n.ride = !1),
          stopVehicle(n),
          (n.hp = 100),
          c.name + " alındı" + h)
        : "Bakiye yetersiz";
  }
  if (/^use([0-9]|1[013-6])$/.test(t) && n.fleet[t.slice(3)] && (s(2) || s(3)))
    return (
      n.b !== +t.slice(3) && delete n.park,
      (n.b = +t.slice(3)),
      stopVehicle(n),
      (n.ride = !1),
      VEHICLES[n.b].name + " hazır"
    );
  if (isTune(t) && s(2)) return tuneAct(o, t, a);
  return t === "deposit" && a(100)
        ? ((n.bank += 100), "Hesaba 100 ₺ yatırıldı")
          : t === "depositHep" && n.cash >= 100
            ? ((r = Math.floor(n.cash / 100) * 100), (n.cash -= r), (n.bank += r), "Hesaba " + r + " ₺ yatırıldı")
            : t === "withdrawHep" && n.bank >= 100
              ? ((r = n.bank), (n.bank = 0), (n.cash += r), r + " ₺ çekildi")
        : t === "withdraw" && n.bank >= 100
          ? ((n.bank -= 100), (n.cash += 100), "100 ₺ çekildi")
          : t === "home"
            ? (delete n.door, (n.x = 2), (n.z = 6), (n.a = 0), stopVehicle(n), (n.ride = !1), "Ege Kurye’ye döndün")
            : "Konumu, bakiyeyi ve aracı kontrol et";
}
/** Giderken inmek: yana atlayıp aracın hızıyla yuvarlanır. Motor öbür yanına yatıp kayar, araba boşta yavaşlar. */
function bail(n, e) {
  if (n.kp?.on) return "Kübra yanında, önce dur";
  if (n.fare) return "Arkada müşteri var, önce dur";
  let { x, z, a, v, b } = n,
    car = isCar(b),
    way = Math.random() < 0.5 ? 1 : -1;
  for (let s of [way, -way]) {
    let g = car ? 1.35 : 0.5,
      u = x + s * g * Math.cos(a),
      w = z + s * g * Math.sin(a);
    if (blocked(u, w, 0.42) || inGarage(u, w)) continue;
    ((n.park = { x, z, a, v, d: a, ...(car ? { car: !0 } : { tip: s }) }), (n.x = u), (n.z = w), (n.ride = !1));
    stopVehicle(n);
    n.hp = Math.max(0, n.hp - Math.abs(v) * 0.25);
    n.rolls = (n.rolls || 0) + 1;
    tumble(n, v, a + s * 0.09 * Math.sign(v));
    return "";
  }
  return "İnmek için biraz boşluk bırak";
}
/** Sürücüsü atlayan araç: kendi başına kayar, çarpınca ya da hızı bitince durur. */
function stepPark(n, others, time) {
  let p = n.park;
  if (!p?.v) return;
  let speed = Math.abs(p.v),
    left = speed - (p.car ? 3 + 0.5 * speed : 3 + 0.55 * speed) / 60,
    x = p.x + (p.v * Math.sin(p.d)) / 60,
    z = p.z - (p.v * Math.cos(p.d)) / 60,
    a = p.a + (p.tip ? p.tip * speed * 0.0016 : 0); // yatan motor kayarken döner
  if (!fits(x, z, a, n.b, null, others, time)) {
    events.push({ k: "crash", x: p.x, z: p.z, p: Math.min(1, speed / 18) });
    n.hp = Math.max(0, n.hp - speed * 0.6);
    left = 0;
  } else ((p.x = x), (p.z = z), (p.a = a));
  if (left < 0.3) return (delete p.v, void delete p.d);
  p.v = Math.sign(p.v) * left;
  ram(n, p, time);
  if (p.tip && speed > 1.5 && n.f?.tick % 5 === 0) events.push({ k: "scrape", x: p.x, z: p.z, p: Math.min(1, speed / 18) });
}
/** Yerde yuvarlanan, önüne çıkan arabadan seker. */
function bounce(n, others, time) {
  let f = n.f;
  if (!f?.down || Math.hypot(f.px, f.pz) < 0.02) return;
  for (let [cx, cz, a, size] of carBodies(n, others, time, 7)) {
    let [d, px, pz] = boxGap(n.x, n.z, cx, cz, a, size),
      into = f.px * px + f.pz * pz;
    if (d < 0.5 && into < 0) ((f.px -= 1.4 * into * px), (f.pz -= 1.4 * into * pz));
  }
}
/** Silah eldeyken yan yan ve geri geri yürünür: gövde noktanın gösterdiği yere bakar. Koşarken ateş edilmiyorsa koştuğu yöne döner. */
function aimStep(n, t) {
  let f = n.f,
    yaw = Math.atan2(f.ray.dx, -f.ray.dz),
    moving = n.v > 0.1,
    way = n.a,
    busy = f.trig || f.tick - (f.shotAt ?? -999) < 55;
  f.look ??= way;
  let to = moving && t[2] && !busy ? way : yaw;
  f.look += clamp(Math.atan2(Math.sin(to - f.look), Math.cos(to - f.look)), -0.3, 0.3);
  f.look = Math.atan2(Math.sin(f.look), Math.cos(f.look));
  n.a = f.look;
  f.aim = to === yaw ? 1 : 0;
  if (moving) ((n.side = Math.sin(way - n.a)), (n.forward = Math.cos(way - n.a)));
}
/** Borcu geciken esnaf haber yollar; Ada Motor hikâyede el değiştirdiyse Barış aramaz. */
var noteDebt = (who, line, n) => (who === 3 && shopKeeper(n) ? 0 : events.push({ k: "borc", who, line }));
var worldTime = 0,
  // Karakolun ve hastanenin önü
  STATION = { x: 60.95, z: -27, a: Math.PI },
  HOSPITAL = { x: 72.2, z: -81, a: -Math.PI / 2 };
function step(n, t, e = [], i) {
  i != null && (worldTime = i);
  stepTraffic(n, i, e);
  if (n.seat) n.v = n.seatV || 0; // sokak yolcuyu aracın hızında görür, kendi ekranında o yürümez
  bounce(n, e, i);
  stepStreet(n, e, i, n.tag);
  stepRider(n, e);
  stepPark(n, e, i);
  stepHeist(n, e, i);
  stepTurf(n);
  stepCab(n, i, e);
  stepMission(n);
  stepRival(n, e);
  stepCalls(n, e);
  n.hp = 100; // araç eskimez: bakım yoktur. Taksi müşterisi çarpmayı bu satırdan önce hisseder
  tickDebts(n, noteDebt);
  let strip = stepDrag(n, e);
  strip && events.push({ k: "drag", ev: strip });
  if (held(n)) t = [0, 0, 0, 0];
  if (n.seat) return void ((n.v = n.side = n.forward = 0), n.recent > 0 && n.recent--, n.job && n.left > 0 && n.left--); // yerini carry taşır
  stepNitro(n);
  if (n.sit) {
    stepSeat(n, t[0] || t[1] || n.f?.hit || n.f?.mt || helpless(n) || inFight(n));
    if (n.sit) return void ((n.side = n.forward = 0), n.recent > 0 && n.recent--, n.job && n.left > 0 && n.left--);
  }
  if (n.pr) return void (stepPrayer(n, e), n.recent > 0 && n.recent--, n.job && n.left > 0 && n.left--); // namazda çubuk işlemez
  e = e.filter((q) => !q.seat); // yolcuya çarpılmaz, bindiği araca çarpılır
  let k = n.ride ? 1 : walkScale(n) * heistPace(n, t[2]),
    v = n.v,
    foe = !n.ride && !n.pistol && !t[0] && !t[1] && k > 0 && rival(n);
  if (foe) {
    let e = Math.atan2(foe.x - n.x, n.z - foe.z) - n.a;
    n.a += clamp(Math.atan2(Math.sin(e), Math.cos(e)), -0.11, 0.11);
  }
  if (k === 0) ((n.v = 0), (n.forward = 0));
  else if (k === 1) movePlayer(n, t, e, i);
  else {
    let a = n.a;
    movePlayer(n, [t[0] * k, t[1] * k, 0, t[3]], e, i);
    n.f?.mt && (n.a = a);
  }
  if (n.pistol && !n.ride && !helpless(n) && n.f?.ray) aimStep(n, t);
  n.dance && (n.ride || t[0] || t[1] || n.f?.hit || helpless(n)) && delete n.dance;
  shove(n, e, i);
  // Trafikteki araca çarptıysan şoför iner lafı
  if (n.ride && v > 4 && n.v === 0 && i != null) {
    events.push({ k: "crash", x: n.x, z: n.z, p: Math.min(1, v / 18) });
    for (let c = 0; c < CARS.length; c++) {
      let [x, z] = trafficAt(c, i);
      if (Math.hypot(n.x - x, n.z - z) < 4.6) {
        driverSays(c, 200);
        break;
      }
    }
  }
  n.recent > 0 && n.recent--;
  n.job && n.left > 0 && n.left--;
}
setWorld({
  blocked,
  post: hitAnyPost,
  room: roomAt,
  crews: CREWS,
  alleys: ALLEYS,
  kubra: KUBRA,
  alleyAt,
  crewPeople,
  walkers: WALKERS,
  walkerAt,
  group: walkerGroup,
  cars: CARS.length,
  trafficAt,
  station: STATION,
  hospital: HOSPITAL,
  roads: ROADS,
  guns: GUNS,
  gunHold,
  trapped,
  // duyular için: engeller boylarıyla, duran arabalar, gece ve lambalar
  walls: SOLIDS.flatMap((s) => (s[0] === 8 && s[1] === 8 ? [[8, 8, 46, 11.98], [8, 16.68, 46, 46], [13.6, 11.98, 46, 16.68]] : [s])), // Usta’nın garajının ağzı açıktır, içi görünür
  posts: [...[...posts.values()].flat(), ...CREWS.flatMap((c) => CREW_STUFF.map(([x, z, r], i) => [c.x + x, c.z + z, r, i ? 0.75 : 0.95])), [-27, 27, 3, 1], [-27, 27, 1.25]], // saat kulesi: basamaklı kaide ve gövde
  standing: standingCars,
  carSize: (i) => [bodyOf(i), { dolmus: 2.2, tanker: 3.45 }[CARS[i][3]] || 1.42], // [yarı en, yarı boy], tavan yüksekliği
  dark: () => dark || nightNow > 0.6,
  lamps: LAMPS,
});
/** Oyundaki kaçıncı gün */
var dayNow = () => Math.floor(worldTime / 1440);
setHeist({
  room: roomAt,
  door: nearDoor,
  gate: (slot) => (slot ? HALLS[slot].door : PLACES[1].slice(1)),
  enter: (n, slot, e) => (slot ? goIn(n, HALLS[slot], e) : actBase(n, "enter", e)),
  minute: dayMinute,
  day: dayNow,
  fixed: () => dark || skyMode < 2,
  hold: taleHold,
});
setTurf({ crews: CREWS, hold: taleHold });
setHome({ room: roomAt, fits: (x, z, a, b, n, e) => fits(x, z, a, b, n, e, worldTime), isCar });
setMissions({ places: PLACES, hold: barred });
setRival({ places: PLACES });
setCab({
  places: PLACES,
  dests: [0, 1, 2, 3, 4, 5, 6, 7, 8, ...FAR_JOBS, POLICE, ...BRIDGE_JOBS, ...NEW_JOBS],
  stands: ACTS.filter((q) => q.act === "taxi" && (q.z < WOODS || q.z > 3e3)), // köyün durağından vardiyaya çıkılmaz
  fits,
  hold: taleHold,
  // araçtan yanına iner; yer yoksa inemez
  leave: (n, e) => (actBase(n, "ride", e), !n.ride),
});
setTale({ room: roomAt, blocked, post: hitAnyPost, alleyAt, crews: CREWS, crewPeople, crewBusy, kubra: KUBRA, kubraFor, speed: topSpeed, dark: () => dark, light: () => lightAt(worldTime), gift: VEHICLES[8].color, cars: () => CARS.map((_, i) => trafficAt(i, worldTime)) });
function makeGun(n, t) {
  let e = group(n),
    i = t ? 2340273 : 15179061;
  ((box(e, 2106673, 0, 0, 0, 0.058, 0.16, 0.068).rotation.x = 0.23),
    box(e, 3423823, 0, 0.082, -0.077, 0.066, 0.078, 0.26),
    box(e, i, 0, 0.11, -0.066, 0.07, 0.036, 0.242),
    box(e, 1186592, 0, 0.14, 0.027, 0.046, 0.03, 0.022));
  for (let r = 0; r < 4; r++) box(e, 1449769, 0, 0.112, 0.008 - r * 0.015, 0.073, 0.039, 0.006);
  return (
    rod(e, 1317411, [0, 0.084, -0.194], [0, 0.084, t ? -0.34 : -0.227], 0.026),
    t &&
      (box(e, 3291462, 0, 0.056, 0.124, 0.057, 0.047, 0.223),
      box(e, i, 0, 0.02, 0.236, 0.05, 0.123, 0.032),
      box(e, 1844272, 0, -0.022, -0.13, 0.05, 0.15, 0.051)),
    e
  );
}
/** Sokakta elde tutulan tabanca: kabza avucun içinde, namlu kolun doğrultusunda. */
function makePistol(hand, type) {
  let g = group(hand, 0.024, -0.318, -0.1),
    steel = type ? 0x2c3038 : 0x3a3e45,
    frame = 0x15171c,
    L = type ? 0.235 : 0.205;
  g.rotation.x = -1.61;
  rbox(g, frame, 0, -0.012, 0.012, 0.036, 0.125, 0.056).rotation.x = 0.24; // kabza
  rbox(g, frame, 0, 0.056, -0.05, 0.034, 0.028, L - 0.03);
  rbox(g, steel, 0, 0.088, -0.056, 0.036, 0.042, L); // sürgü
  for (let k = 0; k < 5; k++) box(g, 0x14161a, 0, 0.088, 0.036 - k * 0.0085, 0.0372, 0.034, 0.003);
  box(g, type ? 0x7d8794 : 0x9aa3ae, 0.0185, 0.092, -0.052, 0.001, 0.016, 0.05); // kovan atma yuvası
  rod(g, 0x0b0c0f, [0, 0.09, -0.05 - L / 2], [0, 0.09, -0.066 - L / 2], 0.0095);
  (box(g, 0x0b0c0f, 0, 0.115, 0.034, 0.022, 0.011, 0.008), box(g, 0xf2efe6, 0, 0.114, -0.04 - L / 2, 0.005, 0.01, 0.008));
  // tetik ve korkuluğu
  (rod(g, frame, [0, 0.042, -0.034], [0, 0.008, -0.042], 0.0045), rod(g, frame, [0, 0.008, -0.042], [0, 0.01, -0.084], 0.0045), rod(g, frame, [0, 0.01, -0.084], [0, 0.044, -0.09], 0.0045), rod(g, 0x8d939e, [0, 0.042, -0.054], [0, 0.018, -0.058], 0.0035));
  for (let q of [-1, 1]) for (let k = 0; k < 4; k++) box(g, type ? 0x24405e : 0x6b4429, q * 0.0185, 0.012 - k * 0.021, 0.006 + k * 0.005, 0.002, 0.014, 0.036);
  type && rbox(g, frame, 0, -0.088, 0.034, 0.033, 0.046, 0.05).rotateX(0.24); // uzun şarjör
  bake(g);
  g.children[0].material = gearMat;
  g.children[0].castShadow = !1;
  g.children[0].userData.noShadow = !0;
  return g;
}
function makeShooter(n, t, e, i) {
  let r = makePerson(n, t, !1, e),
    s = makeGun(r.userData.grip, i);
  (s.position.set(0.028, -0.32, -0.103), (s.rotation.x = -1.61), bake(s, !1));
  let o = new Mesh(new OctahedronGeometry(0.102), new MeshBasicMaterial({ color: 16764498, transparent: !0 }));
  return (
    o.position.set(0, 0.084, i ? -0.41 : -0.3),
    (o.scale.z = 1.8),
    s.add(o),
    (a, l, c, h, u, f, p, g, x, m) => {
      (r.position.set(l, 0, c),
        r.rotation.set(-x * 1.49, h, 0, "YXZ"),
        r.userData.walk(a * 6, m, 1, 0, a),
        r.userData.aim(u, f, p, g),
        (o.visible = u > 0.34),
        (o.rotation.z = a * 38));
    }
  );
}
function gunSound(n, t) {
  if (!n) return;
  let e = n.createOscillator(),
    i = n.createGain(),
    r = n.currentTime;
  ((e.type = "sawtooth"),
    e.frequency.setValueAtTime(t ? 380 : 230, r),
    e.frequency.exponentialRampToValueAtTime(38, r + 0.11),
    i.gain.setValueAtTime(0.095, r),
    i.gain.exponentialRampToValueAtTime(0.001, r + 0.14),
    e.connect(i).connect(n.destination),
    e.start(),
    e.stop(r + 0.15));
}
function startRange(n, t, e, i) {
  let r = new Scene(),
    s = new PerspectiveCamera(46, 1, 0.05, 45);
  ((r.background = new Color(2570826)), r.add(new HemisphereLight(16773850, 9017773, 2)));
  let o = new DirectionalLight(16767917, 2.6);
  (o.position.set(-4, 8, 4), r.add(o));
  let a = group(r);
  (box(a, 4740962, 0, -0.08, -4, 19, 0.15, 20),
    box(a, 1780024, 0, 3, -10, 18, 7, 0.25),
    box(a, 1319728, 0, 5.5, -4, 18, 0.2, 18));
  for (let T = -8; T <= 8; T++)
    (box(a, 3163219, T, 2.65, -9.8, 0.958, 5.55, 0.09), box(a, 2438725, T, 0.002, -4, 0.015, 0.005, 17));
  for (let T of [-1, 1]) {
    box(a, 2767170, T * 8, 2, -4, 0.2, 9, 18);
    for (let E = -9; E < 3; E += 2)
      (box(a, 15514182, T * 4, 0.009, E, 0.07, 0.01, 1), box(a, 9487823, T * 7.8, 2, E, 0.09, 4, 0.11));
  }
  for (let T = -1; T <= 1; T++) {
    let E = T * 2.85;
    box(a, 1385263, E, 1.7, -9.68, 2.54, 3.3, 0.16);
    for (let w of [0.2, 3.38]) box(a, 16756546, E, w, -9.55, 2.55, 0.07, 0.04);
    for (let w of [-1, 1]) box(a, 7573653, E + 1.26 * w, 1.79, -9.55, 0.059, 3.15, 0.05);
    (box(a, 16773308, E, 3.73, -9.55, 1.56, 0.11, 0.1),
      box(a, 3754070, E, 0.32, -5.53, 2.34, 0.64, 0.56),
      box(a, 15377464, E, 0.64, -5.53, 2.36, 0.035, 0.58));
    for (let w = -4; w < 5; w++) box(a, 1450284, E + w * 0.25, 0.27, -5.23, 0.1, 0.44, 0.022).rotation.z = -0.38;
  }
  (box(a, 2505800, 0, 0.49, -1.04, 6, 0.98, 0.3), box(a, 16035393, 0, 0.988, -1.04, 6, 0.024, 0.34), bake(a, !1));
  let l = makeShooter(r, COATS[t.coat] || 2324090, t.style || 0, t.gun),
    c = [0, 1, 2].map((T) => makeShooter(r, [12931127, 15052354, 10302761][T], T + 2, 0)),
    h = new Mesh(
      new BoxGeometry(0.017, 0.017, 1),
      new MeshBasicMaterial({ color: 16770979, transparent: !0, depthWrite: !1 }),
    );
  r.add(h);
  let u = new Vector3(),
    f = new Vector3(),
    p = 1,
    g = document.createElement("section");
  ((g.id = "range"),
    (g.innerHTML =
      '<header><b></b><button id="quitRange">Çık</button></header><output></output><div class="targets"></div><footer><button id="duck">Siper</button><button id="refill">Doldur</button><button class="primary" id="shoot">Ateş</button></footer>'),
    document.body.append(g));
  let x = (T) => g.querySelector(T),
    m = c.map((T, E) => {
      let w = document.createElement("button");
      return (
        (w.ariaLabel = "Rakip " + (E + 1)),
        x(".targets").append(w),
        (w.onclick = () => {
          d.bots[E].hp && (d.target = E);
        }),
        w
      );
    }),
    d = newRange(t.gun),
    M = 0,
    y = 0;
  ((x("#quitRange").onclick = () => {
    (g.remove(), disposeTree(r), i());
  }),
    (x("#duck").onclick = () => {
      d.cover = !d.cover;
    }),
    (x("#refill").onclick = () => reloadGun(d)),
    (x("#shoot").onclick = () => {
      if (d.over) {
        ((d = newRange(t.gun)), (M = 0), (y = 0));
        return;
      }
      let T = d.target;
      shootGun(d) && ((p = T), (y = 1), gunSound(e, !1));
    }));
  let _ = new Vector3();
  return (T) => {
    if (document.hidden) return;
    let E = d.time,
      w = d.attack;
    (stepRange(d, T),
      d.over === "Kazandın" &&
        !d.prize &&
        ((t.wins = (t.wins || 0) + 1),
        t.wonAt === t.xp
          ? (d.prize = "Kazandın · Yeni ödül için bir teslimat yap")
          : ((t.wonAt = t.xp), (t.cash += 50), (d.prize = "Kazandın · +50 ₺"))),
      w <= T && d.attack > w && !d.over && gunSound(e, !0),
      (y = Math.max(0, y - T * 3)),
      (M += ((d.cover ? 1 : 0) - M) * Math.min(1, T * 13)));
    let R = innerWidth / innerHeight;
    ((s.aspect = R),
      s.position.set(0.3, 1.84 + 0.06 * y, 2.5 + Math.max(0, 7 / R - 6)),
      s.lookAt(0, 1.31, -6),
      s.updateProjectionMatrix(),
      s.updateMatrixWorld());
    let v = (B) => (B - 1) * 2.85 + 0.49 * Math.sin(d.time * 1.64 + B),
      b = y > 0.3 ? p : d.target;
    ((h.visible = y > 0.38),
      h.visible &&
        (u.set(-0.43, 1.49, -0.75),
        f.set(v(p), 1.35, -6.8),
        h.position.lerpVectors(u, f, 0.5),
        h.lookAt(f),
        (h.scale.z = u.distanceTo(f)),
        (h.material.opacity = y * 0.83)),
      l(
        E,
        -0.62,
        0,
        Math.atan2(0.62 + v(b), 6.8),
        y,
        Math.sin((Math.PI * d.loading) / d.gun.load),
        M,
        d.hurt * 3,
        0,
        0,
      ),
      c.forEach((B, L) => {
        let D = d.bots[L],
          k = v(L);
        (B(E, k, -6.8, Math.PI - Math.atan2(k + 0.62, 6.8), D.flash * 5, 0, 0, D.hit * 4, D.fall, D.hp ? 1 : 0),
          _.set(k, 2.2, -6.8).project(s));
        let V = m[L];
        ((V.hidden = !D.hp),
          (V.style.left = 50 + _.x * 50 + "%"),
          (V.style.top = 50 - _.y * 50 + "%"),
          (V.className = (d.target === L ? "locked " : "") + (d.foe === L && d.attack < 0.92 ? "danger" : "")),
          (V.textContent = (D.hit ? "✦ " : d.target === L ? "◎ " : "") + D.hp + "/6"));
      }));
    let P = d.attack < 0.92;
    ((x("b").textContent = "Can " + d.hp + "  ·  " + d.gun.name + "  ·  " + d.ammo + "/" + d.gun.capacity),
      (x("output").textContent =
        d.prize ||
        d.over ||
        (d.loading
          ? "Dolduruluyor…"
          : d.cover
            ? "Siperdesin"
            : P
              ? "Siper al!"
              : d.ammo
                ? d.time < 4
                  ? "Hedefe dokun veya ateş et"
                  : "Rakip " + d.bots.filter((B) => B.hp).length + "/3"
                : "Şarjörü doldur")),
      (x("#shoot").textContent = d.over ? "Tekrar" : "Ateş"),
      (x("#shoot").disabled = !d.over && (d.cover || !!d.loading)),
      (x("#duck").textContent = d.cover ? "Doğrul" : "Siper"),
      (x("#duck").disabled = !!d.over),
      (x("#refill").disabled = !!d.over || !!d.loading || d.ammo === d.gun.capacity),
      g.classList.toggle("hit", d.hurt > 0),
      n.render(r, s));
  };
}
var byId = (n) => document.getElementById(n),
  LAYOUT_BOTH = ["mount", "interact", "pause", "phone", "cam", "goz", "mapBtn", "nav"],
  LAYOUT_WALK = ["run", "pad", "moves"],
  LAYOUT_DRIVE = ["gas", "left", "right", "brake", "lift", "horn"],
  LAYOUT_ALL = [...LAYOUT_BOTH, ...LAYOUT_WALK, ...LAYOUT_DRIVE],
  clampLayout = (n, t, e) => Math.max(t, Math.min(e, n)),
  orientation = () => (innerWidth > innerHeight ? "wide" : "tall"),
  arrangeBar = null,
  layoutKey = "",
  isArranging = () => !!arrangeBar;
function placeControl(n, t) {
  let e = byId(n);
  if (!t) {
    e.classList.remove("placed");
    return;
  }
  (e.classList.add("placed"),
    e.style.setProperty("--px", t.x * 100 + "vw"),
    e.style.setProperty("--py", t.y * 100 + "dvh"),
    e.style.setProperty("--size", t.scale));
}
function applyLayout(n, t, e = !1) {
  if (arrangeBar) return;
  let i = orientation() + (t ? "drive" : "walk");
  if (!(!e && i === layoutKey)) {
    layoutKey = i;
    for (let r of LAYOUT_ALL) placeControl(r, n.layouts?.[i]?.[r]);
  }
}
function arrangeControls(n, t, e, i) {
  let r = byId("hud"),
    s = byId("menu"),
    o = JSON.parse(JSON.stringify(n.layouts || {})),
    a = r.hidden,
    l = document.createElement("div");
  ((l.id = "layoutBar"),
    (l.innerHTML =
      '<button id="switchLayout"></button><button id="saveLayout" class="primary">Kaydet</button><button id="cancelLayout">İptal</button><div><button id="smaller" aria-label="Küçült">−</button><output></output><button id="larger" aria-label="Büyüt">+</button><button id="resetLayout">Sıfırla</button></div>'),
    document.body.append(l));
  let c = new AbortController(),
    h,
    u,
    f,
    p,
    g = LAYOUT_ALL.map((w) => [w, byId(w).hidden]),
    x = ["interact", "mount", "nav"].map((w) => [w, byId(w).textContent]);
  ((arrangeBar = l), (r.hidden = !1), (s.style.visibility = "hidden"), document.body.classList.add("arranging"));
  let m = l.querySelector("output");
  function d(w) {
    (h && byId(h).classList.remove("chosen"), (h = w), byId(w).classList.add("chosen"));
    let R = byId(w).ariaLabel || (w === "pad" ? "Joystick" : byId(w).textContent);
    m.textContent = R + " %" + Math.round((o[f][w]?.scale || 1) * 100);
  }
  function M() {
    ((f = orientation() + (t ? "drive" : "walk")),
      (o[f] ??= {}),
      (p = [...LAYOUT_BOTH, ...(t ? LAYOUT_DRIVE : LAYOUT_WALK)]),
      (byId("switchLayout").textContent = t ? "Sürüş ⇄" : "Yaya ⇄"),
      (byId("interact").textContent = "Etkileşim"),
      (byId("mount").textContent = t ? "İn" : "Motora bin"),
      (byId("nav").textContent = "Hedef · 100 m"));
    for (let w of LAYOUT_ALL) ((byId(w).hidden = !p.includes(w)), placeControl(w, o[f][w]));
    d(t ? "gas" : "pad");
  }
  function y(w, R, v, b) {
    let P = byId(w),
      B = (P.offsetWidth * b) / 2 + 6,
      L = (P.offsetHeight * b) / 2 + 6,
      D = getComputedStyle(l),
      k = parseFloat(D.paddingLeft),
      V = parseFloat(D.paddingBottom),
      K = {
        x: clampLayout(R, B + k, innerWidth - B - k) / innerWidth,
        y: clampLayout(v, L + parseFloat(D.paddingTop), innerHeight - L - V) / innerHeight,
        scale: b,
      };
    ((o[f][w] = K), placeControl(w, K), d(w));
  }
  function _(w) {
    let R = byId(h).getBoundingClientRect();
    y(
      h,
      R.x + R.width / 2,
      R.y + R.height / 2,
      clampLayout(Math.round(((o[f][h]?.scale || 1) + w) * 10) / 10, 0.7, 1.7),
    );
  }
  function T(w) {
    if ((w.stopPropagation(), w.preventDefault(), w.type === "pointerdown" && !u)) {
      let R = w.target.closest("#moves,button,#pad");
      if (!R || !p.includes(R.id)) return;
      d(R.id);
      let v = R.getBoundingClientRect();
      ((u = { id: w.pointerId, dx: v.left + v.width / 2 - w.clientX, dy: v.top + v.height / 2 - w.clientY }),
        R.setPointerCapture(w.pointerId));
    } else
      u?.id === w.pointerId &&
        (w.type === "pointermove" ? y(h, w.clientX + u.dx, w.clientY + u.dy, o[f][h]?.scale || 1) : (u = null));
  }
  for (let w of ["pointerdown", "pointermove", "pointerup", "pointercancel", "click"])
    r.addEventListener(w, T, { capture: !0, signal: c.signal });
  function E(w) {
    if (!(w && !e(o))) {
      (c.abort(),
        l.remove(),
        (arrangeBar = null),
        byId(h).classList.remove("chosen"),
        document.body.classList.remove("arranging"));
      for (let [R, v] of g) byId(R).hidden = v;
      for (let [R, v] of x) byId(R).textContent = v;
      ((s.style.visibility = ""), (r.hidden = a), (layoutKey = ""), i(w));
    }
  }
  ((byId("saveLayout").onclick = () => E(!0)), (byId("cancelLayout").onclick = () => E(!1)));
  for (let [w, R] of [
    ["smaller", -0.1],
    ["larger", 0.1],
  ])
    ((byId(w).onpointerdown = (v) => {
      (v.preventDefault(), _(R));
    }),
      (byId(w).onclick = (v) => {
        v.detail === 0 && _(R);
      }));
  ((byId("resetLayout").onclick = () => {
    ((o[f] = {}), M());
  }),
    (byId("switchLayout").onclick = () => {
      ((t = !t), M());
    }),
    window.addEventListener(
      "resize",
      () => {
        ((u = null), M());
      },
      { signal: c.signal },
    ),
    M());
}
var ENGINE_WAVES = [
  [0, 0.2, 0.7, 1, 0.26, 0.46, 0.08, 0.17],
  [0, 0.56, 1, 0.41, 0.7, 0.24, 0.35, 0.18, 0.2, 0.09],
  [0, 1, 0.34, 0.32, 0.1, 0.13, 0.045],
  [0, 0.4, 1, 0.7, 0.85, 0.42, 0.5, 0.3, 0.34, 0.16, 0.12], // arazi: çatlak tek silindir
  [0, 1, 0.55, 0.3, 0.42, 0.12, 0.2, 0.06], // dört silindir: tiz ve düzgün
  [0, 0.9, 1, 0.3, 0.75, 0.55, 0.2, 0.35, 0.12, 0.2], // V motor: gür ve pat pat
];
// Ateşleme sıklığı böleni, ikinci sesin katı ve gücü, toplam ses
var ENGINE_VOICE = [
  [120, 9, 0.23, 1],
  [120, 6, 0.095, 1],
  [30, 2, 0.095, 1],
  [115, 5, 0.12, 1.1],
  [48, 2, 0.11, 0.95],
  [78, 0.5, 0.42, 1.35],
];
function makeEngineSound(n, out = n.destination) {
  let t = n.createGain(),
    e = n.createBiquadFilter();
  ((t.gain.value = 0), (e.type = "lowpass"), (e.Q.value = 0.42), e.connect(t).connect(out));
  let i = ENGINE_WAVES.map((l) => n.createPeriodicWave(new Float32Array(l.length), Float32Array.from(l))),
    r = n.createOscillator(),
    s = n.createOscillator(),
    o = n.createGain();
  (r.connect(e), (s.type = "triangle"), s.connect(o).connect(e), r.start(), s.start());
  let a = -1,
    bike = makeBikeSound(n, out);
  return (l, c, h) => {
    let kit = Math.max(+!!l.fleet?.[l.b]?.kit, pipeOf(lookOf(l.fleet?.[l.b])));
    // motosikletin kendi sesi vardır; alttaki ses yalnız arabalar içindir
    if (bike(l.b, c, HANDLING[l.b].red, l.throttle || 0, l.shift > 0, kit, h)) return void t.gain.setTargetAtTime(0, n.currentTime, 0.032);
    let u = n.currentTime,
      f = l.throttle || 0;
    let w = HANDLING[l.b].wave,
      [div, mul, sub, loud] = ENGINE_VOICE[w];
    a !== w && ((a = w), r.setPeriodicWave(i[a]));
    let g = (c / div) * (1 + (0.008 * Math.sin(u * 17)) / (1 + c / 2e3));
    (r.frequency.setTargetAtTime(g, u, 0.024),
      s.frequency.setTargetAtTime(g * mul, u, 0.038),
      o.gain.setTargetAtTime(sub, u, 0.04),
      e.frequency.setTargetAtTime(220 + c * 0.115 + f * (950 + 620 * kit), u, 0.045),
      t.gain.setTargetAtTime(h ? (l.shift ? 0.027 : 0.077 + f * 0.074) * loud : 0, u, 0.032));
  };
}
var wrapAngle = (n) => Math.atan2(Math.sin(n), Math.cos(n)),
  dragYaw = (n, t, e) => wrapAngle(n + (t * Math.PI) / Math.min(480, Math.max(300, e * 0.5)));
function walkInput(n, t, e, i) {
  let r = Math.max(1, Math.hypot(n, t));
  return [
    Math.round((n / r) * 1e3) / 1e3,
    Math.round((t / r) * 1e3) / 1e3,
    +!!e,
    Math.round((wrapAngle(i) / Math.PI) * 1e5) / 1e5,
  ];
}
function nightAmount(n, t) {
  return n === 1 ? 1 : n !== 2 ? 0 : MathUtils.smoothstep(Math.cos((t * Math.PI) / 720), 0.02, 0.74);
}
/** Güneş, ay, pus ve farın ışığı. Sokak lambaları gölgelendiricide hesaplanır (look.js). */
function makeStreetLights(n, t, e, i) {
  let h = new SpotLight(16773067, 0, 24, 0.5, 0.7, 1.2);
  n.add(h, h.target);
  let u = new Color(16772042),
    f = new Color(9813247),
    p = new Color(16772055),
    g = new Color(1517386),
    low = new Color(0xffa566),
    lowFog = new Color(0xe2a27c),
    grey = new Color(0xc9d2dc),
    lampHue = new Color(0xffd9a4),
    tunnelHue = new Color(0xffcf92),
    alarmHue = new Color(0xff3a28);
  return (x, m, d) => {
    let at0 = roomAt(d.x, d.z),
      inside = at0 >= 0,
      M = inside ? 0 : nightAmount(x, m),
      R = inside ? 0 : look.rain.value,
      F = inside ? 0 : look.flash.value,
      dusk = 4 * M * (1 - M);
    ((t.material.uniforms.night.value = M),
      (t.material.uniforms.rain.value = R),
      n.fog.color.copy(p).lerp(g, M).lerp(lowFog, dusk * 0.55 * (1 - R)),
      overcast(n.fog.color, M),
      (n.fog.density = 0.0075 + 0.0055 * R),
      e.color.copy(u).lerp(low, Math.min(1, dusk * 1.2)).lerp(f, M * M).lerp(grey, R * 0.7),
      (e.intensity = (2.95 - 2.5 * M) * (1 - 0.78 * R) + 3 * F),
      (i.intensity = (1.5 - 1.02 * M) * (1 - 0.12 * R) + 1.4 * F),
      i.color.set(14542847).lerp(f, M),
      (h.intensity = d.ride ? 78 * M : 0));
    let tun = inside ? 0 : inTunnel(d.x, d.z);
    if (tun) {
      // tünelde güneş yoktur; sıra lambaların sıcak ışığı vardır
      (e.color.lerp(lampHue, tun), (e.intensity += (0.34 - e.intensity) * tun));
      (i.color.lerp(tunnelHue, tun), (i.intensity += (1.0 - i.intensity) * tun));
      if (d.ride) h.intensity = Math.max(h.intensity, 34 * tun);
    }
    if (at0 >= FIRST_HALL) {
      // caminin içi: gündüz pencereden yumuşak gün ışığı, gece kandillerin sıcak ışığı
      let k = nightAmount(x, m);
      (e.color.set(0xfff0d8).lerp(lampHue, k), (e.intensity = 0.7 - 0.25 * k));
      (i.color.set(0xfff3e2).lerp(lampHue, k), (i.intensity = 1.75 - 0.4 * k));
      n.fog.density = 0.002;
      if (HALLS[at0 - FIRST_HALL].villa != null && !mood.home) {
        // uyuyan ev: ay ışığı ve el feneri; ev sahibi uyanınca lambalar yanar
        let on = mood.lit;
        (e.color.set(0x9fb4f0).lerp(lampHue, on), (e.intensity = 0.32 + 0.4 * on));
        (i.color.set(0x8398d8).lerp(lampHue, on), (i.intensity = 0.55 + 0.95 * on));
        h.intensity = 26 * (1 - on);
        h.position.set(d.x + 0.3 * Math.cos(d.a) + 0.2 * Math.sin(d.a), 1.3, d.z + 0.3 * Math.sin(d.a) - 0.2 * Math.cos(d.a));
        h.target.position.set(d.x + 4 * Math.sin(d.a), 0.5, d.z - 4 * Math.cos(d.a));
        return M;
      }
      if (mood.red > 0.01) (i.color.lerp(alarmHue, mood.red * 0.7), e.color.lerp(alarmHue, mood.red * 0.6));
    }
    let y = Math.sin(d.a),
      _ = -Math.cos(d.a),
      T = isCar(d.b) ? 2.16 : 0.77;
    let at = (q, up) => [d.x + y * q, up + elevation(d.x + y * q, d.z + _ * q), d.z + _ * q];
    return (h.position.set(...at(T, 0.97)), h.target.position.set(...at(8, 0)), M);
  };
}
function makeShopRoom(n, t) {
  let e = group(n),
    i = 9456684,
    r = 16772042;
  for (let c = -4; c <= 4; c++)
    for (let h = -5; h <= 5; h++)
      box(e, (c + h) % 2 ? 14337708 : 15390912, c * 0.65, 0.06, h * 0.65, 0.646, 0.12, 0.646);
  for (let c of [-1, 1]) {
    (box(e, r, 2.76 * c, 1.7, 0, 0.16, 3.4, 6.6),
      box(e, r, 0, 1.7, 3.22 * c, 5.6, 3.4, 0.16),
      box(e, i, 2.66 * c, 0.54, 0, 0.04, 1, 6.4),
      box(e, i, 0, 0.54, 3.12 * c, 5.4, 1, 0.04));
    for (let h = 0; h < 4; h++) {
      let u = 0.65 + h * 0.51;
      box(e, i, c * 1.65, u, -2.82, 1.54, 0.064, 0.51);
      for (let f = 0; f < 6; f++) {
        let p = c * (1.05 + f * 0.237);
        (box(e, [14195266, 10302769, 3508085, 3758194, 12484688][(f + h) % 5], p, u + 0.2, -2.76, 0.205, 0.335, 0.235),
          box(e, r, p, u + 0.21, -2.637, 0.166, 0.082, 0.01));
      }
    }
    (rod(e, 2501937, [c * 1.32, 3.4, -1], [c * 1.32, 2.58, -1], 0.016),
      rod(e, 3356730, [c * 1.32, 2.58, -1], [c * 1.32, 2.39, -1], 0.22),
      rod(e, 16768917, [c * 1.32, 2.39, -1], [c * 1.32, 2.34, -1], 0.19));
  }
  (box(e, r, 0, 3.42, 0, 5.6, 0.14, 6.6), box(e, i, 0, 0.57, -1.36, 5.4, 0.91, 0.72));
  for (let c = -15; c <= 15; c++) box(e, 12218434, c * 0.17, 0.56, -0.99, 0.125, 0.84, 0.035);
  (box(e, 16768952, 0, 1.05, -1.36, 5.46, 0.09, 0.87),
    box(e, 2630442, 1.1, 1.16, -1.34, 0.6, 0.14, 0.42),
    box(e, 2499889, 1.1, 1.41, -1.38, 0.54, 0.38, 0.065),
    box(e, 6407341, 1.1, 1.42, -1.343, 0.43, 0.23, 0.01),
    bake(e, !1));
  let s = group(e, -0.98, 1.1, -1.32);
  (box(s, 13734479, 0, 0.14, 0, 0.52, 0.28, 0.38),
    box(s, 16766095, 0, 0.14, 0, 0.08, 0.287, 0.39),
    box(s, 16775662, 0.13, 0.16, 0.193, 0.13, 0.09, 0.01),
    bake(s, !1));
  let o = new Map(),
    a = -1,
    l = 0,
    hold = 0,
    last = 0;
  return (c, h, u, f, robbed) => {
    let p = roomAt(h, u);
    if (((e.visible = p >= 0 && p < FIRST_HALL), !e.visible)) {
      a = -1;
      return;
    }
    let [g, x, m, d] = KEEPERS[p];
    if (a !== p) {
      if (((l = c), (a = p), e.position.set(g, 0, x), !o.has(p))) {
        let y = group(e),
          // Sevim marketin sahibi: kendi görünüşü var (hero.js, STREET_LADIES'in sonuncusu)
          _ = p === 1 ? makePerson(y, d, !1, 1, !1, !1, !1, "w10") : makePerson(y, d, !1, [1, 4, 2, 5, 6, 8, 10, 0, 9][p], !1, !1, !1, "", KEEPER_HAIR[p]),
          T = group(y);
        box(T, d, 0, 0.57, -0.934, 5.3, 0.64, 0.025);
        for (let R of [-2.34, 2.34]) box(T, 15648903, R, 0.56, -0.912, 0.024, 0.6, 0.02);
        if (p === 8) {
          box(T, 1385006, 0, 1.55, -2.37, 5.27, 2.05, 0.12);
          for (let R = 0; R < 15; R++) box(T, 3622744, 0, 0.68 + R * 0.123, -2.295, 5.1, 0.025, 0.02);
          for (let R = 0; R < 2; R++) {
            let v = makeGun(T, R);
            (v.position.set(1.38, 1.41 + 0.56 * R, -2.18), (v.rotation.y = -Math.PI / 2), v.scale.setScalar(2.1));
          }
        }
        if (p === 6) {
          box(T, 15388313, 0, 1.55, -2.52, 5.29, 3, 0.06);
          for (let R of [-1, 1]) {
            box(T, 6634274, R * 1.62, 1.66, -2.44, 1.55, 1.61, 0.06);
            for (let v of [-1, 1])
              for (let b of [-1, 1]) box(T, 10146783, R * 1.62 + 0.36 * v, 1.66 + b * 0.38, -2.39, 0.65, 0.69, 0.05);
            for (let v = 0; v < 6; v++)
              rod(
                T,
                v % 2 ? 11617585 : 9582116,
                [R * (2.05 + v * 0.096), 0.45, -2.28],
                [R * (2.05 + v * 0.096), 2.6, -2.28],
                0.075,
              );
          }
        }
        if (p === 4 || p === 1)
          for (let R = 0; R < 3; R++)
            for (let v = 0; v < 4; v++)
              ball(
                T,
                p === 4 ? 13994549 : v % 2 ? 13189670 : 9419841,
                1.59 + v * 0.22,
                1.18 + R * 0.09,
                -1.14 - R * 0.16,
                0.108,
                0.088,
                p === 4 ? 0.21 : 0.1,
              );
        if (p === 5 || p === 6)
          for (let R = 0; R < 3; R++) {
            let v = 1.57 + R * 0.32;
            (rod(T, r, [v, 1.1, -1.24], [v, 1.122, -1.24], 0.15),
              rod(T, 10827801, [v, 1.12, -1.24], [v, 1.3, -1.24], 0.071),
              rod(T, 15050856, [v, 1.3, -1.24], [v, 1.31, -1.24], 0.078));
          }
        if (p === 3)
          for (let R = 0; R < 3; R++)
            part(T, new TorusGeometry(0.24, 0.065, 8, 20), 2434088, 1.86, 1.18 + R * 0.14, -1.36).rotation.x =
              Math.PI / 2;
        (bake(T, !1), _.position.set(-1.05, 0.12, -2), (_.rotation.y = Math.PI));
        let E = t(1024, 160, (R) => {
            ((R.fillStyle = d),
              R.fillRect(0, 0, 1024, 160),
              (R.fillStyle = "#fff2cf"),
              (R.font = "bold 75px sans-serif"),
              (R.textAlign = "center"),
              R.fillText(PLACES[p][0].toLocaleUpperCase("tr"), 512, 107, 970));
          }),
          w = new Mesh(new PlaneGeometry(3.65, 0.57), new MeshBasicMaterial({ map: E }));
        (w.position.set(0, 2.74, -3.09), y.add(w), o.set(p, { g: y, owner: _ }));
      }
      for (let [y, _] of o) _.g.visible = y === p;
    }
    let { g: Y, owner: M } = o.get(p),
      who = shopOwner(p);
    if (p === 3) {
      // hikâyenin sonunda tezgâhta Serkan durur
      M.visible = who === 0;
      let next = o.get(p).next;
      if (who === 2 && !next) ((next = o.get(p).next = makePerson(Y, 0x565d57, !1, 3, !1, !1, !1, "", 0x66190f)), next.position.copy(M.position));
      if (next) next.visible = who === 2;
      if (who === 1) return void (s.visible = !1);
      if (who === 2) M = next;
    }
    // soygunda ellerini kaldırır
    if (p === 1) hold += ((robbed ? 1 : 0) - hold) * Math.min(1, (c - last) * 5);
    last = c;
    ((M.rotation.y = Math.PI + Math.atan2(h - g + 1.05, u - x + 2) * 0.65),
      M.userData.walk(0, 0, 0, 1, c),
      p === 1 && hold > 0.01 ? M.userData.act({ time: c, give: hold }) : M.userData.greet(c - l),
      M.userData.speak?.(Math.max(0, sound?.voices.mouth("s") ?? 0)),
      (s.visible = p !== 8 && !f),
      (s.position.z = -1.4 + 0.27 * Math.min(1, (c - l) * 0.9)));
  };
}
function makeGarage(n, t) {
  (box(n, 3360594, 0, 3.44, -0.12, 12.66, 0.69, 0.3), box(n, 5527128, 0, 0.125, -3.45, 7.6, 0.04, 6.9));
  for (let l = 0; l < 7; l++) box(n, 3750201, 0, 0.148, -l - 0.6, 7.6, 0.005, 0.018);
  for (let l of [-1, 1]) {
    box(n, 3303288, 5.02 * l, 1.62, -3.45, 2.57, 3.24, 7);
    for (let c = 0; c < 14; c++) box(n, 3360594, l * (3.81 + c * 0.184), 1.58, 0.08, 0.026, 3.12, 0.07);
    (box(n, 15127475, l * 3.73, 1.66, -3.46, 0.08, 3.32, 6.92),
      box(n, 2643817, l * 3.66, 0.65, -3.46, 0.08, 1.3, 6.92),
      box(n, 16759600, l * 2.31, 0.15, -3, 0.068, 0.006, 6));
    for (let c = 0; c < 8; c++)
      box(n, 16759600, l * 2.11, 0.152, -c * 0.72 - 0.4, 0.29, 0.008, 0.11).rotation.y = l * 0.52;
    for (let c of [-1.35, -4.6])
      (box(n, 3360594, l * 1.85, 3.55, c, 2.1, 0.14, 0.31), box(n, 16774333, l * 1.85, 3.46, c, 1.98, 0.055, 0.24));
    (box(n, 11940387, l * 1.63, 0.62, -6.2, 2.45, 0.94, 1.02), box(n, 3360594, l * 1.63, 1.13, -6.2, 2.54, 0.11, 1.1));
    for (let c = 0; c < 5; c++)
      (box(n, 6956314, l * 1.63, 0.27 + c * 0.175, -5.681, 2.32, 0.022, 0.02),
        box(n, 15981742, l * 1.63, 0.34 + c * 0.175, -5.64, 0.69, 0.035, 0.054));
    for (let c = 0; c < 5; c++) {
      let h = l * (0.65 + c * 0.16);
      (rod(n, c % 2 ? 3360594 : 15981742, [h, 1.18, -5.97], [h, 1.43, -5.97], 0.066),
        rod(n, 11940387, [h, 1.43, -5.97], [h, 1.49, -5.97], 0.035));
    }
  }
  for (let l = 0; l < 3; l++) {
    box(n, 3360594, 3.18, 0.33 + l * 0.86, -3.78, 0.88, 0.07, 3.8);
    for (let c = 0; c < 6; c++)
      part(n, new TorusGeometry(0.29, 0.083, 8, 24), 2105122, 3.15, 0.75 + l * 0.86, -2.38 - c * 0.54);
  }
  for (let l of [-2, -5.56]) box(n, 3360594, 2.76, 1.47, l, 0.054, 2.8, 0.055);
  box(n, 11940387, -3, 0.24, -3.38, 1.27, 0.19, 2.85);
  let s = group(t, 8, 0, 14.33);
  s.rotation.y = -Math.PI / 2;
  let o = makeVehicle(s, 1, 10034201);
  (o.position.set(-3, 0.34, -3.38), (o.rotation.y = Math.PI));
  let a = makePerson(s, 3688550, !1, 3, !1, !0);
  return (a.position.set(2.23, 0.15, -4.98), (a.rotation.y = 2.67), s);
}
var lowBall = new SphereGeometry(1, 8, 5);
function blob(n, t, e, i, r, s, o, a) {
  return part(n, lowBall, t, e, i, r, s, o, a);
}
function makeCat(n, t, e, i, bead = !1) {
  let r = group(n),
    s = group(r),
    o = group(s, 0, 0.344, -0.222),
    a = 16378322,
    l = 2169126;
  (blob(s, e, 0, 0.24, 0, 0.092, 0.107, 0.227),
    blob(s, e, 0, 0.231, 0.111, 0.098, 0.109, 0.12),
    blob(s, a, 0, 0.24, -0.146, 0.073, 0.115, 0.075),
    blob(o, e, 0, 0, 0, 0.087, 0.082, 0.084));
  let c = new ConeGeometry(0.043, 0.093, 4);
  for (let g of [-1, 1]) {
    ((part(o, c, e, g * 0.059, 0.071, 0).rotation.z = -g * 0.34),
      (part(o, c, 13336944, g * 0.059, 0.073, -0.013, 0.69, 0.71, 0.83).rotation.z = -g * 0.34),
      blob(o, a, g * 0.02, -0.023, -0.071, 0.032, 0.025, 0.021),
      blob(o, 13162088, g * 0.038, 0.008, -0.074, 0.015, 0.013, 0.008),
      blob(o, l, g * 0.038, 0.008, -0.081, 0.005, 0.011, 0.004));
    for (let x = 0; x < 3; x++) rod(o, a, [g * 0.03, -0.02, -0.085], [g * 0.108, -0.036 + x * 0.013, -0.089], 0.0014);
  }
  blob(o, 10179667, 0, -0.012, -0.092, 0.011, 0.007, 0.007);
  for (let g = -2; g <= 2; g++)
    blob(s, i, 0, 0.288, g * 0.061, 0.088 - 0.009 * Math.abs(g), 0.062 - 0.007 * Math.abs(g), 0.019);
  if (bead) {
    // boynunda ip ve mavi nazar boncuğu
    (part(s, new TorusGeometry(0.066, 0.011, 6, 16), 0x23508f, 0, 0.285, -0.17).rotation.x = 0.5);
    (blob(s, 0x1f6fe0, 0, 0.222, -0.222, 0.03, 0.03, 0.016), blob(s, 0xffffff, 0, 0.222, -0.236, 0.018, 0.018, 0.008), blob(s, 0x11192b, 0, 0.222, -0.243, 0.009, 0.009, 0.005));
  }
  let h = group(s, 0, 0.258, 0.173),
    u = [0, 0, 0];
  for (let g = 1; g <= 9; g++) {
    let x = g / 9,
      m = [0.033 * Math.sin(6 * x), 0.328 * x, 0.17 * Math.sin(x * 2.45)];
    (rod(h, g % 3 === 0 ? i : e, u, m, 0.023 - 0.006 * x), (u = m));
  }
  bake(h);
  let f = [];
  for (let g of [-1, 1])
    for (let x of [-1, 1]) {
      let m = group(r, x * 0.05, 0.242, g * 0.135);
      (blob(m, e, 0, -0.061, 0, 0.045, 0.101, 0.056),
        rod(m, e, [0, -0.042, 0], [0, -0.211, g * 0.016], 0.026),
        blob(m, a, 0, -0.213, -0.012, 0.031, 0.029, 0.052),
        bake(m),
        f.push([m, (x === 1 ? PI : 0) + (g === 1 ? 1.2 : 0)]));
    }
  (s.remove(o, h), bake(s), bake(o), s.add(o, h));
  let p = new Mesh(new PlaneGeometry(0.61, 1.01), t);
  return (
    (p.rotation.x = -PI / 2),
    (p.position.y = 0.014),
    r.add(p),
    r.traverse((g) => (g.castShadow = !1)),
    (g, x, m, d, M, y, _, T, held = !1) => {
      if (((r.visible = Math.hypot(_ - x, T - m) < (bead ? 46 : 18)), !r.visible)) return;
      p.visible = !held;
      (r.position.set(x, d, m), (r.rotation.y = M));
      let E = Math.hypot(_ - x, T - m) < 3.5;
      ((o.rotation.y = E ? Math.sin(Math.atan2(x - _, m - T) - M) * 0.94 : Math.sin(g * 1.12) * 0.25),
        (o.rotation.x = E ? 0.23 : Math.sin(2 * g) * 0.085),
        (h.rotation.z = 0.39 * Math.sin(g * 2.1)),
        (h.rotation.x = 0.27 * Math.cos(g)));
      for (let [w, R] of f) w.rotation.x = Math.sin(g * 11 + R) * 0.56 * y;
      s.position.y = y * Math.sin(g * 22) * 0.008;
    }
  );
}
function makeCats(n, t) {
  let e = makeCat(n, t, 12744250, 8800299),
    i = makeCat(n, t, 9012866, 3551797),
    ledger,
    pet; // Boncuk: hikâyede gerekince kurulur
  return (r, s, o) => {
    let q = inMenu || !tellable(me, room) ? null : catOf();
    if (q && me.ride && isCar(me.b) && q.held) q = null;
    if (q) {
      pet ||= makeCat(n, t, 0xf6f1e6, 0xe9dfca, !0);
      pet(r, q.x, q.z, groundY(q.x, q.z) + 0.012 + (q.y || 0), -q.a, Math.min(1, q.v), s, o, !!q.held);
    } else pet?.(r, 1e4, 1e4, 0, 0, 0, s, o);
    // gece alınacak bahis defteri, kasaların üstünde
    let near = !inMenu && tellable(me, room) && taleOf(me).c === 4 && bookThere(me) && Math.hypot(me.x - SPOT.defter.x, me.z - SPOT.defter.z) < 45;
    if (near && !ledger) {
      ledger = group(n, SPOT.defter.x + 0.06, 0.945, SPOT.defter.z - 0.98);
      ledger.rotation.y = 0.35;
      (box(ledger, 0x7a1f1c, 0, 0, 0, 0.3, 0.05, 0.4), box(ledger, 0xf0e6cc, 0.012, 0, 0, 0.286, 0.034, 0.384), box(ledger, 0xe9dfc6, 0, 0.027, -0.05, 0.17, 0.004, 0.09), box(ledger, 0x17181c, 0.02, 0.028, 0.16, 0.02, 0.006, 0.3));
    }
    ledger && (ledger.visible = near);
    let a = r * 0.32,
      l = Math.tanh(Math.cos(a) * 8);
    e(r, 3.72 + 0.38 * Math.cos(a), -2.1 + 2.5 * Math.sin(a), 0.018, (PI * (1 + l)) / 2, Math.abs(Math.cos(a)), s, o);
    let c = r * 0.44,
      h = Math.tanh(Math.cos(c) * 8);
    i(r, -5.83, -15 + 1.6 * Math.sin(c), 0.128, (PI * (1 + h)) / 2, Math.abs(Math.cos(c)), s, o);
  };
}
function makeBirds(n) {
  let t = new BufferGeometry();
  t.setAttribute(
    "position",
    new Float32BufferAttribute([0, 0, 0, -0.19, 0.24, 0.42, 0, 0.36, 0.57, 0.19, 0.24, 0.42, 0, 0.26, 1], 3),
  );
  let e = [0, 1, 2, 0, 2, 3, 1, 4, 2, 2, 4, 3];
  t.setIndex([...e, ...e.slice().reverse()]);
  let i = [];
  for (let a = 0; a < 5; a++) i.push(0, 0.95, 0.31);
  t.setAttribute("normal", new Float32BufferAttribute(i, 3));
  let r = new CylinderGeometry(0.272, 0.185, 0.45, 12),
    s = new OctahedronGeometry(0.056, 0),
    o = [];
  for (let [a, l] of PLANTERS) {
    let c = group(n, a, 0.12, l);
    (part(c, r, 11887170, 0, 0.225, 0),
      rod(c, 13269076, [0, 0.397, 0], [0, 0.464, 0], 0.291),
      rod(c, 4270372, [0, 0.46, 0], [0, 0.472, 0], 0.255));
    for (let h = 0; h < 23; h++) {
      let u = h * 2.4 + a,
        f = 0.24 + 0.19 * Math.abs(Math.sin(h * 1.62)),
        p = part(c, t, [3233580, 5599543, 7902261, 9546052][h % 4], 0, 0.468, 0, f, f, f);
      ((p.rotation.order = "YXZ"), (p.rotation.y = u), (p.rotation.x = -(h % 8) * 0.152));
    }
    for (let h = 0; h < 6; h++) {
      let u = h * 2.4 + l,
        f = Math.cos(u) * 0.204,
        p = Math.sin(u) * 0.204,
        g = 0.8 + 0.158 * Math.sin(h * 3.8);
      rod(c, 6321198, [0, 0.47, 0], [f, g, p], 0.008);
      for (let x = 0; x < 5; x++)
        part(
          c,
          s,
          x % 2 ? 16733302 : 12327746,
          f + 0.048 * Math.cos(x * 2.4),
          g + 0.04 * Math.sin(x * 4),
          p + 0.046 * Math.sin(x * 2.4),
        );
    }
    (bake(c), o.push(c));
  }
  return (a, l) => {
    for (let c of o) c.visible = Math.hypot(c.position.x - a, c.position.z - l) < 24;
  };
}
var seed = 431,
  rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  pick = (n) => n[Math.floor(rnd() * n.length)];
function canvasTex(n, t, e) {
  let i = document.createElement("canvas");
  ((i.width = n), (i.height = t));
  let r = new CanvasTexture(i);
  drawOn(r, e);
  return ((r.colorSpace = SRGBColorSpace), (r.anisotropy = 4), r);
}
var nightNow = 0,
  lastBolt = 0;
/** Yağmur, ıslaklık ve şimşek; saate bağlı olduğu için odadaki herkes aynı havayı görür. */
function stepWeather(clock, dt, p) {
  let w = weatherAt(clock, prefs.weather || 0),
    k = 1 - Math.exp(-dt * 1.4);
  look.time.value = clock % 3600;
  look.night.value = nightNow;
  look.rain.value += (w.rain - look.rain.value) * k;
  look.wet.value += (w.wet - look.wet.value) * k;
  look.flash.value *= Math.exp(-dt * 7);
  let bolt = Math.floor(clock / 17),
    r = Math.abs(Math.sin(bolt * 12.9898) * 43758.5453) % 1;
  if (bolt !== lastBolt) {
    if (lastBolt && look.rain.value > 0.6 && r > 0.55 && roomAt(p.x, p.z) < 0) {
      look.flash.value = 1;
      setTimeout(() => prefs.sound && sound?.play({ k: "thunder", p: 0.35 + 0.5 * r }), 700 + r * 1600);
    }
    lastBolt = bolt;
  }
}
var OLD_SEEDS = {
  "-100,-46": 1400614239,
  "-100,8": 1767766804,
  "-46,-100": 1556296647,
  "-46,-46": 1386491501,
  "-46,62": 332453850,
  "8,-100": 688151071,
  "8,-46": 1932267124,
  "8,8": 856707666,
  "8,62": 1609119902,
  "62,-46": 610678239,
  "62,8": 1078445729,
  "62,62": 893838988,
};
// Küçük haritada özel yerlerin rengi ve işareti
var SITE_TINT = { hastane: "#d9dde0", cami: "#cbbf9f", okul: "#c9a25c", lunapark: "#c778a8", pazar: "#c78b4a", dugun: "#b98aa0", benzinlik: "#7f8d99", zeytinlik: "#5f8a54", koru: "#4d7c4a", banka: "#cdbf9e", barinak: "#9fb7c4", carsi: "#cdb287", saha: "#3f8f55", villa: "#86a564", tepe: "#b08a62", sanayi: "#8b9298" },
  tintOf = (id) => SITE_TINT[id.replace(/\d/, "")],
  FAR_MARKS = FAR_STOPS.map((q, i) => [q.x, q.z, ["∩", "Ç", "T", "₺", "≈", "V", "▲", "S", "✦"][i], ["#16498d", "#b9641e", "#d9a400", "#14503c", "#1f7ba3", "#7a4f9a", "#9a5f34", "#4a5a68", "#2f7a4a"][i]]),
  TUNE_MARKS = BRANCHES.map((q) => [q.x, q.z, q.of === 2 ? "M" : "G", "#c4551a"]),
  NEW_MARKS = NEW_STOPS.map((q, i) => [q.x, q.z, ["K", "B", "T", "A", "P"][i], ["#8a4a24", "#c4551a", "#d9a400", "#2f5d8a", "#2f7a4a"][i]]),
  LAND_MARKS = COUNTRY_STOPS.map((q, i) => [q.x, q.z, ["K", "T", "▲", "Ç", "D"][i], ["#7a5a34", "#d9a400", "#2f7a4a", "#8a6a2c", "#3a4350"][i]]),
  MAP_MARKS = STOPS.map((q, i) => [q.x, q.z, ["H", "☾", "T", "B", "₺", "◎", "♥", "O", "≈"][i], ["#d3202a", "#1f7a5c", "#d9a400", "#4a5a68", "#b9641e", "#a83c86", "#c2447a", "#b07a1c", "#1f7ba3"][i]]);
/** Butik ve satılık evler; senin olan ev yeşildir. */
var lifeMarks = (n) => [[...HALLS[hallOf("butik")].door, "N", "#a8437c"], ...HOMES.map((h, i) => [...HALLS[h.hall].door, "⌂", hasHome(n, i) ? "#2f8a4c" : "#75808a"])];
/** scene: ışıklar ve sis; n: dışarının konduğu küme */
function makeWorld(scene, n) {
  let t = new DirectionalLight(16772042, 2.65),
    e = new HemisphereLight(14542847, 16240811, 1.57);
  (scene.add(e, t, t.target),
    t.position.set(-28, 42, 19),
    (t.castShadow = !0),
    t.shadow.mapSize.set(1536, 1536),
    Object.assign(t.shadow.camera, { left: -26, right: 26, bottom: -26, top: 26, near: 1, far: 115 }),
    t.shadow.camera.updateProjectionMatrix(),
    (t.shadow.normalBias = 0.016),
    (t.shadow.bias = -3e-4),
    (scene.fog = new FogExp2(16772055, 0.0075)));
  let i = makeSky(n),
    r = makeGround(n),
    s = group(n),
    o = new IcosahedronGeometry(1, 0),
    a = new PlaneGeometry(),
    edge = group(n), // duvarlar ve arkalarındaki ağaçlar
    sheetNow = s;
  /** Yol çizgisi. Köprünün iki başındaki geçitler dışında sahile taşmaz. */
  function l(F, O, it, st, $ = 0.017, N = 16247511) {
    if (Math.abs(F) > PAVED || O < -PAVED || (O > WOODS - 1 && O < 3e3) || (O > PAVED && O < 2 * MIDSEA - PAVED && (Math.abs(F - BRIDGE.x) > 5.08 || (O > BRIDGE.z0 && O < BRIDGE.z1)))) return;
    part(sheetNow, a, N, F, $, O, it, st, 1).rotation.x = -PI / 2;
  }
  function c(F, O, it, st = 4) {
    r.tree(F, O, it, st * 1.68 + rnd() * 0.98, rnd());
  }
  /** Bir yakanın çizgileri: X kuzey-güney yolları, Z doğu-batı yolları. */
  function lines(X, Z) {
    for (let F of X) for (let O = Z[0] + 1; O < Z.at(-1); O += 6) Z.some((it) => Math.abs(O - it) < 10) || l(F, O, 0.114, 2.5);
    for (let F of Z) for (let O = X[0] + 1; O < X.at(-1); O += 6) X.some((it) => Math.abs(O - it) < 10) || l(O, F, 2.5, 0.114);
    for (let F of X)
      for (let O of Z)
        for (let st of [-1, 1]) {
          // dört yaya geçidi ve durma çizgileri
          for (let it = -4; it <= 4; it++) (l(F + it * 1.2, O + st * 7.05, 0.52, 1.6), l(F + st * 7.05, O + it * 1.2, 1.6, 0.52));
          (l(F - st * 2.9, O - st * 8.4, 5.2, 0.34), l(F - st * 8.4, O + st * 2.9, 0.34, 5.2));
        }
    for (let it of [-5.62, 5.62]) {
      for (let F of X) for (let O of Z.slice(0, -1)) l(F + it, O + 27, 0.09, 37);
      for (let F of Z) for (let O of X.slice(0, -1)) l(O + 27, F + it, 37, 0.09);
    }
  }
  lines(ROADS, ROADS);
  // kuzey, doğu ve batı duvarı ile arkasındaki ağaçlar; güneyi sahile açıktır
  for (let F of [-1, 1]) box(edge, 13087640, (EDGE + 1) * F, 0.4, 0, 0.42, 0.8, 2 * EDGE + 2);
  box(edge, 13087640, 0, 0.4, -EDGE - 1, 2 * EDGE + 2, 0.8, 0.42);
  for (let O = -EDGE + 4; O < EDGE; O += 11) {
    for (let F of [-1, 1]) c(edge, F * (EDGE + 4), O, 4 + rnd() * 2);
    c(edge, O, -EDGE - 4, 4 + rnd() * 2);
  }
  (bake(s, !1), bake(edge, !1));
  markLook(s.children[0]);
  let h = [
      "ÇAY OCAĞI",
      "ZEYTİN ECZANESİ",
      "FIRIN",
      "BERBER",
      "AKASYA",
      "DÖNER",
      "MANAV",
      "KÖŞE KAFE",
      "BÜFE",
      "EV YEMEKLERİ",
    ],
    u = [15711878, 16177850, 16181197, 15311741, 15256984, 11914430],
    f = 4141874,
    p = 11818038,
    g = [],
    x = new Map();
  function m(F, O, it, st, $, N, G = !1) {
    let J = $ + N,
      tt =
        x.get(J) ||
        canvasTex(512, G ? 340 : 80, (wt) => {
          if (((wt.fillStyle = N), wt.fillRect(0, 0, 512, 360), (wt.fillStyle = "#fff5d7"), G)) {
            let I = (lt, ct, ot) => {
              (wt.beginPath(), wt.arc(lt, 170, ct, 0, 2 * PI), (wt.fillStyle = ot), wt.fill());
            };
            (I(202, 95, "white"), I(225, 77, N), wt.beginPath());
            for (let lt = 0; lt < 10; lt++) {
              let ct = lt % 2 ? 22 : 51;
              wt.lineTo(322 - ct * Math.cos((PI * lt) / 5), 170 + ct * Math.sin((PI * lt) / 5));
            }
            ((wt.fillStyle = "white"), wt.fill());
          } else {
            let I = wt.createLinearGradient(0, 0, 0, 80);
            (I.addColorStop(0, "#23110950"),
              I.addColorStop(0.34, "#ffffff0a"),
              I.addColorStop(1, "#15080038"),
              (wt.fillStyle = I),
              wt.fillRect(0, 0, 512, 80),
              (wt.fillStyle = "#ffdfa2"),
              wt.fillRect(3, 5, 506, 1),
              wt.fillRect(3, 74, 506, 1),
              (wt.fillStyle = "#fff6d8"),
              (wt.shadowColor = "#261206ba"),
              (wt.shadowOffsetY = 2),
              (wt.shadowBlur = 3),
              (wt.font = "bold 49px serif"),
              (wt.textAlign = "center"),
              wt.fillText($, 256, 60, 480));
          }
        });
    x.set(J, tt);
    let Tt = new Mesh(new PlaneGeometry(G ? 1.81 : 6.1, G ? 1.2 : 0.94), new MeshBasicMaterial({ map: tt }));
    (Tt.position.set(F, O, it), (Tt.rotation.y = st), (Tt.visible = !1), n.add(Tt), g.push(Tt));
  }
  let d = (F, O, it, st, $, N, G) => part(F, a, O, it, st, $, N, G, 1),
    M = [],
    y;
  function _(F, O, it, st, $, N) {
    let G = group(F, O, 0, it);
    G.rotation.y = st;
    let J = 1 + Math.floor(rnd() * 3),
      tt = 3.8 + J * 3,
      Tt = pick(u),
      wt = N === "USTA GARAJ";
    (wt || N === "EGE KURYE"
      ? (box(G, Tt, 0, (tt + 3.78) / 2, -3.49, 12.66, tt - 3.78, 7),
        wt ? (y = makeGarage(G, n)) : box(G, Tt, 0, 1.89, -1.22, 12.66, 3.78, 2.46))
      : box(G, Tt, 0, tt / 2, -3.49, 12.66, tt, 7),
      box(G, p, 0, tt + 0.22, -3.5, 12.98, 0.42, 7.9),
      box(G, 16575184, 0, tt - 0.05, 0.14, 12.87, 0.19, 0.52));
    let I = pick([16772833, 16776954, 15134971, 16771800, 15857392]),
      lt = N === "USTA GARAJ" || N === "ADA MOTOR",
      ct = N?.includes("ÇAY") || N?.includes("KAFE"),
      ot = lt ? 6 : ct ? 7 : N?.includes("FIRIN") || N?.includes("MARKET") ? 3 : N ? 2 : pick([2, 3, 7, 2]);
    // adsız dükkânların çoğu evdir: düz giriş katı, tentesiz; sokak daha sakin görünür
    let house = !N && Math.abs(Math.round(O * 7 + it * 3 + st * 5)) % 4 > 0;
    if (house) ot = 5;
    r.plane(F, wt ? O + 6.96 : O, it, st, 1.89, 3.78, ot, I);
    for (let nt of [-1, 1]) box(G, 12101267, nt * 6.26, 1.82, 0.106, 0.15, 3.6, 0.22);
    let at = lt ? 4 : pick([0, 1, 4, 5]);
    if (N === "USTA GARAJ") {
      let nt = new Texture();
      ((nt.colorSpace = SRGBColorSpace), (nt.anisotropy = 4));
      picture("garaj").then((s) => new TextureLoader().load(s, (q) => ((nt.image = q.image), (nt.needsUpdate = !0))));
      let pt = new Mesh(new PlaneGeometry(2.12, 1.19), new MeshBasicMaterial({ map: nt }));
      ((pt.rotation.y = st), pt.position.copy(G.localToWorld(new Vector3(-5, 1.86, 0.36))), n.add(pt));
    }
    if (lt) {
      for (let nt of [-1, 1])
        (box(G, 5662581, nt * 3.79, 1.64, 0.178, 0.126, 3.25, 0.25),
          box(G, 10127218, nt * 3.79, 1.67, 0.316, 0.031, 3.3, 0.016),
          rod(G, 3747625, [nt * 2.34, 2.36, 0.66], [nt * 2.34, 3.1, 0.66], 0.015),
          part(G, new CylinderGeometry(0.074, 0.263, 0.17, 12), 3748911, nt * 2.34, 2.28, 0.66),
          ball(G, 16767875, nt * 2.34, 2.2, 0.66, 0.129, 0.086, 0.129));
      box(G, 6050887, 0, 3.2, 0.216, 7.74, 0.26, 0.28);
      for (let nt = 0; nt < 4; nt++)
        part(
          G,
          new TorusGeometry(0.29, 0.097, 6, 18),
          2433577,
          3.13 + 0.035 * nt,
          0.232 + nt * 0.182,
          0.56,
        ).rotation.x = PI / 2;
      (box(G, 10432551, -3.29, 0.611, 0.58, 0.86, 0.97, 0.56), box(G, 3353386, -3.29, 1.12, 0.58, 0.9, 0.065, 0.6));
      for (let nt = 0; nt < 5; nt++) box(G, 14004102, -3.29, 0.32 + nt * 0.161, 0.868, 0.701, 0.024, 0.027);
    }
    let bt = lt ? "#23608b" : N === "EGE KURYE" ? "#d04b23" : N === "POLİS MERKEZİ" ? "#1b3c8c" : pick(["#99382a", "#166864", "#a34b26", "#38516c"]);
    if (house) box(G, 15258295, 0, 3.72, 0.1, 12.66, 0.16, 0.3);
    else ((box(G, bt, 0, 3.125, 0.72, 12.44, 0.14, 1.58).rotation.x = 0.24), box(G, bt, 0, 2.8, 1.468, 12.44, 0.45, 0.098));
    (N || (!house && Math.abs(O) < 30 && Math.abs(it) < 60)) &&
      m(O + Math.sin(st) * 1.55 - (N === "EGE KURYE" ? 3 : 0), 2.884, it + Math.cos(st) * 1.55, st, N || pick(h), bt);
    for (let nt = 0; nt < J; nt++) {
      let pt = 5.15 + nt * 3;
      if (
        (r.plane(F, O, it, st, 5.3 + nt * 3, 3.01, at, I),
        box(G, 15258295, 0, pt - 1.35, 0.09, 12.66, 0.08, 0.35),
        at === 5 || (at === 4 && nt > 0))
      )
        continue;
      let Xt = nt % 2 ? 2.4 : -2.4;
      box(G, 16574151, Xt, pt - 1.12, 0.65, 6.56, 0.19, 1.46);
      for (let Vt of [-1, 1]) box(G, f, Xt + Vt * 3.2, pt - 0.606, 0.762, 0.055, 0.87, 1.28);
      for (let Vt = -9; Vt <= 9; Vt++) d(G, f, Xt + Vt * 0.35, pt - 0.606, 1.32, 0.043, 0.826);
      if ((box(G, f, Xt, pt - 0.179, 1.32, 6.51, 0.079, 0.084), rnd() > 0.56)) {
        box(G, 11881010, Xt, pt - 0.89, 1.125, 1.6, 0.31, 0.43);
        for (let Vt = -2; Vt <= 2; Vt++)
          part(G, o, Vt % 2 ? 13381709 : 5275181, Xt + Vt * 0.31, pt - 0.594, 1.145, 0.224, 0.208, 0.217);
      }
      nt === 0 &&
        N &&
        $ % 2 === 0 &&
        m(
          O + Math.sin(st) * 1.41 + Math.cos(st) * Xt,
          pt - 0.79,
          it + Math.cos(st) * 1.41 - Math.sin(st) * Xt,
          st,
          "",
          "#c92226",
          !0,
        );
    }
  }
  /** Ara sokağa bakan arka cephe: tentesiz, kepenkli, soluk. */
  function backWall(F, O, it, st, $) {
    let G = group(F, O, 0, it),
      J = 1 + ($ % 2),
      tt = 3.8 + J * 3;
    G.rotation.y = st;
    box(G, [14399640, 13741213, 14991246][$ % 3], 0, tt / 2, -3.49, 12.66, tt, 7);
    box(G, p, 0, tt + 0.18, -3.4, 12.9, 0.34, 7.5);
    r.plane(F, O, it, st, 1.89, 3.78, $ % 2 ? 6 : 5, 12630180);
    for (let nt = 0; nt < J; nt++) r.plane(F, O, it, st, 5.3 + nt * 3, 3.01, 5, 13682856);
  }
  let T = group(n);
  m(6.36, 5.48, 14.58, -PI / 2, "", "#c92226", !0);
  let E = new MeshBasicMaterial({ side: DoubleSide, map: x.get("#c92226") }),
    w = new PlaneGeometry(0.98, 0.68),
    R = new InstancedMesh(w, E, 14),
    v = [];
  n.add(R);
  for (let [F, O, it] of [
    [0, -39, 0],
    [39, 0, PI / 2],
  ]) {
    let st = group(T, F, 0, O);
    st.rotation.y = it;
    let $ = (N) => 5.32 + 0.021 * N * N;
    for (let N = -8; N < 8; N += 2) rod(st, 5326660, [N, $(N), 0], [N + 2, $(N + 2), 0], 0.018);
    for (let N = -6; N <= 6; N += 2) {
      let G = new Object3D();
      (G.position.set(F + N * Math.cos(it), $(N) - 0.32, O - N * Math.sin(it)),
        (G.rotation.order = "YXZ"),
        G.rotation.set(0.09 * Math.cos(N), it, 0.042 * N),
        v.push(G));
    }
  }
  bake(T);
  let b = [],
    boxes = [r.distant(BLOCKS), r.distant(FAR_BLOCKS)],
    fresh = [], // yeni kurulan parçalar: ekran kartına görünmeden önce gönderilir
    hush = (q) => ((q.visible = !1), q);
  /** Ada: kaldırım, kenar taşı ve ağaçlar. */
  function pavement(F, O, trees) {
    let it = hush(group(n));
    box(it, 14207155, F + 19, 0.03, O + 19, 42, 0.13, 42); // döşemenin epey altında: uzaktan bakınca karışmasınlar
    for (let N of [-1, 1]) (box(it, 14207155, F + 19 + N * 20.87, 0.1, O + 19, 0.26, 0.18, 42), box(it, 14207155, F + 19, 0.1, O + 19 + N * 20.87, 42, 0.18, 0.26));
    for (let [x, z, h] of trees) c(it, x, z, h);
    return it;
  }
  /** Bir bina adası. Adım adım kurulur, bitene kadar görünmez; kurulan parçaları verir. */
  function* raise(F, O, shore, k) {
    // Her adanın görünüşü kendi tohumundan gelir; eski mahallenin binaları eskisi gibi kalır.
    seed = OLD_SEEDS[F + "," + O] || 7e5 + (F + 200) * 911 + (O + 200) * 7919;
    let st = [0, 1, 2, 3].map(() => hush(group(n))),
      alley = alleyOf(F, O) >= 0;
    if (alley) {
      let q = hush(group(n));
      for (let k of [0, 1]) (backWall(q, F + 12.68 + k * 12.66, O + 12.58, 0, k), backWall(q, F + 12.68 + k * 12.66, O + 25.42, PI, k + 1));
      (bake(q), st.push(q));
    }
    for (let N = 0; N < 3; N++) {
      let G = N * 12.67 + 6.33;
      (alley && N === 1) ||
        (_(st[0], F, O + G, -PI / 2, N, shopName(F, O, 0, N)), _(st[1], F + 38, O + G, PI / 2, N, shopName(F, O, 1, N)));
      yield;
      (_(st[2], F + G, O, PI, N, shopName(F, O, 2, N)), _(st[3], F + G, O + 38, 0, N, shopName(F, O, 3, N)));
      yield;
    }
    let it = pavement(F, O, TREES.filter(([x, z]) => x > F - 4 && x < F + 42 && z > O - 4 && z < O + 42));
    (bake(it), r.sidewalk(it, F + 19, O + 19));
    yield;
    for (let N of st.slice(0, 4)) bake(N);
    r.finish();
    // Geçitli adada doğu ve batı cephesi karşıdan da görünür.
    st.forEach((q, N) => M.push([q, F + 19, O + 19, N === 4 ? 6 : alley && N < 2 ? 4 + N : N]));
    b.push([it, F + 19, O + 19, boxes[shore], k]);
    return [...st, it];
  }
  /** Binasız bir yerin kaldırımı. */
  function* floor(q) {
    let [F, O] = q.at,
      it = pavement(F, O, q.trees.map(([u, v, h]) => [F + u, O + v, h]));
    (bake(it), r.sidewalk(it, F + 19, O + 19), r.finish(), b.push([it, F + 19, O + 19, null]));
    return [it];
  }
  BLOCKS.forEach(([F, O], k) => {
    for (let _ of raise(F, O, 0, k));
  });
  for (let q of SITES) for (let _ of floor(q));
  // Karşı yaka yaklaşınca, her karede bir adım kurulur; taksiyle birden gidilince yakındakiler hemen.
  let overLines = hush(group(n)),
    overEdge = hush(group(n)),
    newLines = hush(group(n)),
    queue = [
      { x: 0, z: 4090, seed: 6150, steps: newOutline() },
      ...NEW_FLOORS.map((q) => ({ x: q.at[0] + 19, z: q.at[1] + 19, seed: 8e5 + (q.at[0] + 200) * 911 + q.at[1] * 7, steps: floor(q) })),
      { z: 2 * MIDSEA - QUAY, seed: 5150, steps: outline() },
      ...FAR_BLOCKS.map(([F, O], k) => ({ x: F + 19, z: O + 19, steps: raise(F, O, 1, k) })),
      ...FAR_SITES.map((q) => ({ x: q.at[0] + 19, z: q.at[1] + 19, seed: 9e5 + (q.at[0] + 200) * 911 + q.at[1] * 79, steps: floor(q) })),
    ];
  /** Karşı yakanın yol çizgileri, yan duvarları ve arkalarındaki ağaçlar. */
  function* outline() {
    sheetNow = overLines;
    lines(ROADS, FAR_ROADS);
    sheetNow = s;
    bake(overLines, !1);
    markLook(overLines.children[0]);
    yield;
    let [z0, z1] = [2 * MIDSEA - QUAY, WOODS + 1];
    for (let F of [-1, 1]) {
      box(overEdge, 13087640, (EDGE + 1) * F, 0.4, (z0 + z1) / 2, 0.42, 0.8, z1 - z0);
      for (let O = z0 + 8; O < z1; O += 13) c(overEdge, F * (EDGE + 4), O, 4 + rnd() * 2);
    }
    // yolun bittiği yerde ormana karşı alçak bordür; iki orman yolunun ağzı açıktır
    for (let [p, q] of [[-EDGE - 1, -113.4], [-102.6, 102.6], [113.4, EDGE + 1]]) box(overEdge, 13087640, (p + q) / 2, 0.14, WOODS + 0.1, q - p, 0.3, 0.34);
    (bake(overEdge, !1), r.finish());
    return [overLines, overEdge];
  }
  /** Yenişehir'in yol çizgileri */
  function* newOutline() {
    sheetNow = newLines;
    lines(NEW_XS, NEW_ROADS);
    sheetNow = s;
    bake(newLines, !1);
    markLook(newLines.children[0]);
    newLines.visible = !0;
    return [newLines];
  }
  function build(x, z) {
    let done = !1,
      keep = seed;
    for (; queue.length; ) {
      let best = 250,
        q = null;
      for (let o of queue) {
        let d = o.x == null ? Math.max(0, o.z - z) : Math.hypot(o.x - x, o.z - z);
        d < best && ((best = d), (q = o));
      }
      if (!q) break;
      let now = best < 90,
        step;
      if (q.seed) seed = q.seed;
      do step = q.steps.next();
      while (now && !step.done);
      q.seed = seed;
      step.done && (queue.splice(queue.indexOf(q), 1), fresh.push(...step.value), (done = !0));
      if (!now) break;
    }
    seed = keep;
    return done;
  }
  let P = group(n);
  box(P, 13877158, -27, 0.026, 27, 42, 0.08, 42);
  for (let [F, O] of SQUARE_TREES) c(P, F, O, 5);
  (rod(P, 15520162, [-27, 0, 27], [-27, 1, 27], 3),
    rod(P, 5290684, [-27, 1, 27], [-27, 1.08, 27], 2.81),
    box(P, 16436113, -27, 4, 27, 2.4, 8, 2.4),
    (part(P, new ConeGeometry(2.4, 2, 4), p, -27, 9, 27).rotation.y = PI / 4),
    ball(P, 16777215, -25.84, 6.5, 27, 0.12, 0.9, 0.9),
    box(P, f, -25.71, 6.76, 27, 0.034, 0.6, 0.068),
    box(P, f, -25.71, 6.51, 27.235, 0.04, 0.06, 0.55));
  let B = group(n);
  for (let [F, O, it] of CAFE) {
    let st = group(B, F, 0.122, O);
    st.rotation.y = it;
    let $ = 7618604;
    (rod(st, f, [0, 0.02, 0], [0, 0.74, 0], 0.039),
      rod(st, f, [0, 0.01, 0], [0, 0.055, 0], 0.26),
      box(st, $, 0, 0.74, 0, 0.84, 0.07, 0.78));
    let N = 11815227;
    box(st, N, 0, 0.784, 0, 0.88, 0.014, 0.8);
    for (let G = -3; G <= 3; G++)
      ((d(st, 15972762, G * 0.12, 0.794, 0, 0.032, 0.81).rotation.x = -PI / 2),
        (d(st, 15972762, 0, 0.795, G * 0.12, 0.89, 0.032).rotation.x = -PI / 2));
    for (let G of [-1, 1]) {
      box(st, N, G * 0.434, 0.696, 0, 0.016, 0.177, 0.8);
      for (let tt = -3; tt <= 3; tt++) box(st, 15972762, G * 0.446, 0.696, tt * 0.12, 0.006, 0.18, 0.032);
      let J = group(st, 0, 0, G * 0.763);
      ((J.rotation.y = G * 0.13), box(J, $, 0, 0.438, 0, 0.45, 0.046, 0.456));
      for (let tt of [-1, 1])
        (box(J, $, tt * 0.19, 0.221, -G * 0.187, 0.045, 0.442, 0.045),
          (box(J, $, tt * 0.19, 0.467, G * 0.195, 0.045, 0.934, 0.045).rotation.x = 0.075 * G));
      for (let tt of [0.67, 0.77, 0.87]) box(J, 9853499, 0, tt, G * 0.214, 0.428, 0.071, 0.032);
      (rod(st, 16774619, [G * 0.107, 0.797, G * 0.22], [G * 0.107, 0.81, G * 0.22], 0.082),
        rod(st, 9187354, [G * 0.107, 0.81, G * 0.22], [G * 0.107, 0.913, G * 0.22], 0.034),
        rod(st, 16765843, [G * 0.107, 0.914, G * 0.22], [G * 0.107, 0.921, G * 0.22], 0.037));
    }
  }
  (bake(B), bake(P), r.sidewalk(P, -27, 27), r.finish());
  let k = makeVehicle(n, 0, "#ffdfaa");
  (k.position.set(4.79, 0.014, -9.4), (k.rotation.y = -1));
  let V = canvasTex(64, 64, (F) => {
      let O = F.createRadialGradient(32, 32, 0, 32, 32, 32);
      (O.addColorStop(0, "#17121cbd"), O.addColorStop(1, "#17121c00"), (F.fillStyle = O), F.fillRect(0, 0, 64, 64));
    }),
    K = new MeshBasicMaterial({ map: V, transparent: !0, depthWrite: !1 }),
    Z = makeCats(n, K),
    dt = makeBirds(n);
  {
    let it = new Mesh(new PlaneGeometry(1.1, 2.2), K);
    ((it.rotation.x = -Math.PI / 2), (it.position.y = 0.039), k.add(it));
  }
  let mt = makeShopRoom(n, canvasTex),
    gt = makeStreetLights(scene, i, t, e),
    sawX = 1e9,
    sawZ = 1e9,
    sawH = 0;
  /** H: kameranın yüksekliği. Yüksekten (köprüden) bakınca uzak adalar da ayrıntılı ve dört yanıyla görünür. */
  let update = (F, O, it, st, $, N, H, robbed) => {
    ((nightNow = gt($, F, N)),
      mt(F, O, it, st, robbed),
      Z(F, O, it),
      dt(O, it),
      (B.visible = Math.hypot(O, it) < 67));
    E.color.setScalar(1 - 0.5 * nightNow);
    for (let J = 0; J < v.length; J++) {
      let tt = v[J];
      ((tt.rotation.x = 0.12 + 0.14 * Math.sin(F * 2 + tt.position.x + tt.position.z)),
        tt.updateMatrix(),
        R.setMatrixAt(J, tt.matrix));
    }
    ((R.instanceMatrix.needsUpdate = !0), (y.visible = Math.hypot(O - 8, it - 14.33) < 32));
    let G = !1,
      high = Math.min(1, Math.max(0, (H - 5) / 8));
    // Neyin göründüğü yalnızca yer değişince yeniden hesaplanır; duran oyuncuda ve her karede boşuna dönmez.
    if (build(O, it) || Math.abs(O - sawX) + Math.abs(it - sawZ) > 0.35 || Math.abs(high - sawH) > 0.05) {
      ((sawX = O), (sawZ = it), (sawH = high));
      let range = 70 + 40 * high;
      for (let k = 0; k < M.length; k++) {
        let J = M[k][0],
          tt = M[k][1],
          Tt = M[k][2],
          wt = M[k][3],
          front = wt === 0 || wt === 4 ? tt - O : wt === 1 || wt === 5 ? O - tt : wt === 2 ? Tt - it : wt === 3 ? it - Tt : -1,
          I =
            (tt === 27 && Tt === 27 && wt === 0 && y.visible) ||
            ((front > 12 ||
                high > 0.1 ||
                // geçidin içi yalnızca hizasından bakınca görünür
                (wt > 3 && Math.abs(Tt - it) < 9 + Math.max(0, Math.abs(tt - O) - 14) * 0.75)) && Math.hypot(tt - O, Tt - it) < range);
        // uzaktakinin gölgesi zaten haritaya girmez, onun için gölge yeniden çizilmez
        (J.visible !== I && Math.hypot(tt - O, Tt - it) < 48 && (G = !0), (J.visible = I));
      }
      for (let k = 0; k < g.length; k++) {
        let J = g[k],
          tt = O - J.position.x,
          Tt = it - J.position.z;
        J.visible = tt * tt + Tt * Tt < 2e3 && tt * Math.sin(J.rotation.y) + Tt * Math.cos(J.rotation.y) > -1;
      }
      for (let k = 0; k < b.length; k++) {
        let [J, tt, Tt, coarse, at] = b[k],
          d = Math.hypot(tt - O, Tt - it);
        J.visible = d < (coarse ? 70 + 100 * high : 95 + 85 * high);
        coarse?.hide(at, d < range);
      }
      // iki yakadan pusun izin verdiği
      let here = it < 300 || hazeBetween(O, it, H, O, QUAY) < 1.9,
        over = (it > 460 && it < 1300) || hazeBetween(O, it, H, O, 2 * MIDSEA - QUAY) < 1.9;
      ((newLines.visible = it > 3600), (s.visible = edge.visible = here), (overLines.visible = overEdge.visible = over && !queue.some((q) => q.x == null)));
      (boxes[0].see(here), boxes[1].see(over));
    }
    let up = elevation(O, it);
    return (
      Math.abs(t.target.position.x - O) + Math.abs(t.target.position.z - it) > 8 + 4 * thrift &&
        ((G = !0), t.position.set(O - 28, 42 + up, it + 19), t.target.position.set(O, up, it)),
      G
    );
  };
  return Object.assign(update, { dome: i, ground: { roadMat: r.roadMat, walkMat: r.walkMat, roadUv, walkUv }, fresh });
}
function makeCrews(n) {
  let t = CREWS.map((e, i) => {
    let r = group(n, e.x, e.alley == null ? 0.07 : 0.125, e.z),
      s = group(r);
    rod(s, 8468522, [0, 0, 0], [0, 0.87, 0], 0.36);
    for (let h of [0.06, 0.32, 0.61, 0.87]) rod(s, 3418163, [0, h, 0], [0, h + 0.038, 0], 0.38);
    (box(s, 6306096, -1, 0.24, -2.85, 2, 0.48, 0.83), box(s, 8734518, -1, 0.62, -3.2, 2, 0.73, 0.21));
    for (let h of [-1.46, -0.54]) box(s, 11363654, h, 0.48, -2.8, 0.89, 0.12, 0.65);
    for (let h = 0; h < 5; h++) box(s, 11101494, 2.5, 0.06 + h * 0.115, -2, 0.74, 0.09, 0.65);
    bake(s);
    return (h, f, p) => {
      r.visible = !p && Math.hypot(h.x - e.x, h.z - e.z) < 45;
    };
  });
  return (...e) => t.forEach((i) => i(...e));
}
/** Eski ya da zayıf cihaz: görüntü baştan daha hafif açılır. */
/**
 * three.js her karede gizli parçaların da yerini hesaplar; sahnenin üçte ikisi gizlidir. Burada gizli dallar atlanır,
 * göründükleri karede yerleri baştan hesaplanır.
 */
function placeShown(o, force) {
  if (o.matrixAutoUpdate) o.updateMatrix();
  if (o.matrixWorldNeedsUpdate || force) {
    if (o.matrixWorldAutoUpdate) o.parent ? o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix) : o.matrixWorld.copy(o.matrix);
    ((o.matrixWorldNeedsUpdate = !1), (force = !0));
  }
  for (let q of o.children) if (q.visible) q.updateMatrixWorld === Object3D.prototype.updateMatrixWorld ? placeShown(q, force) : q.updateMatrixWorld(force);
}
var WEAK = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
var thrift = 0; // arttıkça gölge daha seyrek yenilenir
function makeRenderer(n, t) {
  let e = new WebGLRenderer({
    canvas: n,
    antialias: devicePixelRatio > 1.25,
    alpha: !1,
    stencil: !0,
    powerPreference: "high-performance",
  });
  ((e.shadowMap.enabled = !0), (e.shadowMap.type = PCFSoftShadowMap), (e.shadowMap.autoUpdate = !1));
  e.debug.checkShaderErrors = !1; // hata raporu her yeni malzemede ekran kartını bekletirdi
  ((e.toneMapping = CustomToneMapping), (e.toneMappingExposure = 0.92));
  let i = Object.assign(new Scene(), { updateMatrixWorld: (force) => placeShown(i, force) }),
    outdoors = group(i), // sokaklar, yapılar, insanlar: cami gibi büyük bir yapının içindeyken çizilmez
    r = new PerspectiveCamera(56, 1, 0.095, 1200),
    s = makeCrews(outdoors),
    o = makeWorld(i, outdoors),
    rainFall = makeRain(i),
    raceView = makeRaceView(i, { canvasTex, makeVehicle }),
    sharedKit = { stripLights: () => lightsOf(me, peers), LAMPS, SIGNALS, PARKED, CREWS, STATION, makeVehicle, mergeGeometries, paintMat, canvasTex, lightAt, groundY },
    city = makeCity(outdoors, sharedKit),
    sites = makeSites(outdoors, sharedKit),
    bridge = makeBridge(outdoors, { mergeGeometries, canvasTex, ...o.ground }),
    coast = makeCoast(outdoors, { mergeGeometries }),
    grounds = makeGrounds({ canvasTex, mergeGeometries, treeMap: tex("tree") }),
    woods = makeWoods(outdoors, grounds),
    country = makeCountry(outdoors, grounds),
    highway = makeHighway(outdoors, grounds, { asphalt: tex("paving", 0.003, 0.494), canvasTex, mergeGeometries }),
    mosque = makeMosque(i, { canvasTex, mergeGeometries, makePerson, castPlanar }),
    rooms = makeRooms(i, { canvasTex, mergeGeometries, makePerson, castPlanar, mouth: () => mouthOf("s") }),
    closet = makeCloset(i, { canvasTex, mergeGeometries, makePerson, castPlanar, mouth: () => mouthOf("s") }),
    turf = makeTurfView(outdoors, { canvasTex, mergeGeometries, CREWS, high: groundY }),
    alleys = makeAlleys(outdoors, {
      ALLEYS, ALLEY_PROPS, CREWS, makeVehicle, paintMat, mergeGeometries, canvasTex,
      blob: () => new IcosahedronGeometry(1, 1),
      ring: (r, w) => new TorusGeometry(r, w, 6, 14),
    }),
    a = new Map(),
    l = t.getContext("2d"),
    level = 3,
    street = makeStreetView(outdoors, {
      mergeGeometries,
      makePerson,
      makeVehicle,
      canvasTex,
      castPlanar,
      strideRate,
      groundY,
      blocked,
      makeKubra,
      KUBRA,
      WALKERS,
      walkerAt,
      CARS,
      trafficAt,
      delays,
      CREWS,
      crewPeople,
      level: () => (lean > 1 ? 0 : level),
      night: () => nightNow,
      clean: () => !!prefs.noBlood || stage.on, // kan kapalı; konuşma sahnesinde de görünmez
      event: (e) => events.push(e),
      mouth: mouthOf,
      partner: () => stage.partner(),
      gaze: gazeOf,
      cast: (i) => (!inMenu && tellable(me, room) ? castAt(me, i) : null),
      left: () => !inMenu && tellable(me, room) && kubraLeft(me),
      beat: () => (armOf()?.halay ? armOf().t / 66 : 0),
      red: () => (!inMenu && tellable(me, room) ? redBike(me) : null),
      guest: () => !inMenu && guestIn(),
      sky: () => (aloft?.tale ? aloft : null),
      tale: makeTaleView(i, {
        makePerson,
        makeVehicle,
        makeKubra,
        castPlanar,
        groundY,
        canvasTex,
        tools: { group, box, rbox, ball, rod, bake },
        gift: VEHICLES[8].color,
        lent: "#2f5da8",
        signAt: [0, 1.02, -0.62],
        signTurn: [-0.95, PI, 0],
      }),
      // hikâyenin kişileri tek başına oynarken, arabaları herkesin sokağında
      props: () => ({
        people: !inMenu && tellable(me, room) ? taleFolk() : [],
        parked: taleCars(),
        bag: tellable(me, room) && taleOf(me).s !== "tasev",
      }),
    }),
    shake = 0,
    sideCam = 0,
    gunCam = 0,
    camQ = new Quaternion(),
    camP = new Vector3(),
    camGap = 0,
    camLift = 0,
    camHill = 0, // kameranın yolun eğimine uyması
    stood = 0, // oyuncunun durduğu süre (sn): uzaktaki yerler o zaman hazırlanır
    gunGap = 9,
    crowd = 0;
  let h = canvasTex(128, 78, (L) => {
      ((L.fillStyle = "#f5f4dd"),
        L.fillRect(0, 0, 128, 78),
        (L.fillStyle = "#16498d"),
        L.fillRect(0, 0, 14, 78),
        (L.fillStyle = "#192029"),
        (L.font = "bold 33px sans-serif"),
        (L.textAlign = "center"),
        L.fillText("35 ML", 70, 34),
        L.fillText("125", 70, 70));
    }),
    u = canvasTex(64, 64, (L) => {
      let D = L.createRadialGradient(32, 32, 2, 32, 32, 32);
      (D.addColorStop(0, "#0a090ea0"), D.addColorStop(1, "#0a090e00"), (L.fillStyle = D), L.fillRect(0, 0, 64, 64));
    }),
    f = new Mesh(new OctahedronGeometry(0.43), new MeshBasicMaterial({ color: 16761124 }));
  i.add(f);
  let p = new Mesh(new RingGeometry(1.45, RING_R, 48), f.material);
  ((p.rotation.x = -Math.PI / 2), i.add(p));
  let g = p.clone();
  (g.position.set(PLACES[0][1], 0.17, PLACES[0][2]), i.add(g));
  // büyük yapıların kapısındaki halkalar
  let gates = HALLS.map((h) => {
    let q = p.clone();
    return (q.position.set(h.door[0], elevation(...h.door) + 0.19, h.door[1]), i.add(q), q);
  });
  /** Duran aracı yere oturtur: köprüde ve tepelerde yolun eğimine uyar. */
  function slope(g, car) {
    let { x, z } = g.position,
      s = Math.sin(-g.rotation.y),
      c = Math.cos(g.rotation.y);
    g.position.y = groundY(x, z);
    g.rotation.x = Math.atan(slopeAt(x, z, s, -c, 1.2));
    if (car) g.rotation.z = Math.atan(slopeAt(x, z, c, s, 0.8));
  }
  /** Arabanın gövdesi gazda ve frende bir an belli belirsiz esner, hemen düzelir; tekerlekler yerdedir. Hızlıyken ani frende
   *  arka tekerlekler bir an birkaç santim kalkar (F.hop, radyan). */
  function flex(F, pitch, k, v) {
    F.used = (F.used || 0) + (pitch - (F.used || 0)) * (1 - Math.exp(-k * 2.2));
    let jolt = F.used - pitch;
    F.hop = (F.hop || 0) + ((v > 9 ? clamp((jolt - 0.045) * 0.6, 0, 0.02) : 0) - (F.hop || 0)) * (1 - Math.exp(-k * 10));
    return (F.dive += (clamp((pitch - F.used) * 0.3, -0.018, 0.015) - F.dive) * (1 - Math.exp(-k * 9)));
  }
  /** Yokuşta: süren araç yola uyar, ayaktaki insan dik durur, yerde yatan eğime yatar; altındaki gölge hep eğimlidir. */
  function slant(F, D, car, k) {
    let { x, z } = F.g.position;
    if (z < BRIDGE.z0 - 2 && !F.sloped) return;
    F.sloped = z >= BRIDGE.z0 - 2;
    let s = Math.sin(-F.g.rotation.y),
      c = Math.cos(F.g.rotation.y),
      up = Math.atan(slopeAt(x, z, s, -c, D.ride ? 1.2 : 0.5)),
      side = Math.atan(slopeAt(x, z, c, s, 0.8)),
      w = (F.lie = D.ride ? 1 : (F.lie || 0) + ((D.f?.down ? 1 : 0) - (F.lie || 0)) * (1 - Math.exp(-k * 6))),
      r = D.ride && !car ? 0 : w;
    ((F.g.rotation.x = up * w), (F.g.rotation.z = side * r));
    F.blob.rotation.set(-Math.PI / 2 + up * (1 - w), -side * (1 - r), 0);
  }
  /** Neonun yere vuran ışığı; h: yerden yüksekliği */
  function underglow(to, K, mod) {
    let hue = neonOf(mod) || (K === SUV && NEON_RED); // Zifir fabrikadan neonlu gelir
    if (!hue) return null;
    let m = new Mesh(new PlaneGeometry(isCar(K) ? 3.6 : 2, isCar(K) ? 6 : 3.4), new MeshBasicMaterial({ map: glowTex(), color: hue, transparent: !0, opacity: neonOf(mod) ? 0.85 : 0.6, blending: AdditiveBlending, depthWrite: !1 }));
    ((m.rotation.x = -Math.PI / 2), (m.position.y = 0.11), (m.renderOrder = 2), to.add(m));
    return m;
  }
  function x(L, D, k, V, K, Z, mod = 0) {
    let dt = group(i, L.x, 0, L.z);
    ((dt.rotation.order = "YXZ"), (dt.rotation.y = -L.a), slope(dt, isCar(V)));
    // sürücüsü atladıysa kayar; arkadaşınkinin yeri seyrek gelir, arası yumuşatılır
    let glide = ($, q, own) => {
      let k = own || Math.hypot(q.x - dt.position.x, q.z - dt.position.z) > 6 ? 1 : 1 - Math.exp(-$ * 12);
      ((dt.position.x += (q.x - dt.position.x) * k), (dt.position.z += (q.z - dt.position.z) * k), (dt.rotation.y += wrapAngle(-q.a - dt.rotation.y) * k));
      slope(dt, isCar(V));
    };
    underglow(dt, V, mod);
    if (isCar(V)) {
      makeVehicle(dt, V, D, K, Z, null, mod);
      return { anchor: dt, update: glide };
    }
    let mt = makeVehicle(dt, V, D, K, Z, null, mod),
      gt = new Mesh(new PlaneGeometry(0.223, 0.134), new MeshBasicMaterial({ map: h, transparent: !0 }));
    (gt.position.set(0, 0.545, 0.983), mt.add(gt));
    let F = group(mt, -0.145, 0.314, 0.14);
    (rod(F, 3487802, [0, 0, 0], [-0.222, -0.244, 0.065], 0.018),
      rod(F, 9867402, [-0.033, -0.04, 0.025], [-0.16, -0.148, 0.09], 0.008),
      box(F, 2368551, -0.222, -0.244, 0.065, 0.093, 0.022, 0.083),
      bake(F));
    let O = new Mesh(new PlaneGeometry(1.5, 2.85), new MeshBasicMaterial({ map: u, transparent: !0, depthWrite: !1 }));
    ((O.rotation.x = -Math.PI / 2), (O.position.y = 0.035), dt.add(O));
    let it = k ? 0 : 0.35,
      laid = k ? 0 : Math.abs(L.tip || 0), // yere yatmışlığı 0–1
      st = ($) => (($ = Math.max(0, Math.min(1, $))), $ * $ * (3 - 2 * $));
    return {
      anchor: dt,
      update($, q, own) {
        glide($, q, own);
        if (q.tip) {
          // ayaklığı kapalı, gidonu ve ayak demiri yere değene kadar yatar
          laid = Math.min(1, laid + $ * (0.8 + 5 * laid));
          ((F.rotation.x = -1.24), (mt.rotation.z = q.tip * 1.34 * laid), (mt.position.y = 0.165 * Math.sin(1.34 * laid)));
          return;
        }
        let N = it / 0.35;
        ((F.rotation.x = -1.24 * (1 - st(N / 0.58))),
          (mt.rotation.z = 0.151 * st((N - 0.32) / 0.68)),
          (mt.position.y = WHEEL[V][1] * (1 - Math.cos(mt.rotation.z))),
          (it = Math.min(0.35, it + $)));
      },
    };
  }
  // --- sürücü gözü: kokpit yalnızca bu bakışta kurulur ---
  let cockpit = null,
    eyeFov = 60,
    eyeIn = 0,
    cockKey = "",
    eyeKey = null, // gövdesi kameradan saklanan kişi kaydı
    idleFor = 0,
    eyeAt = new Vector3(),
    headAt = new Vector3();
  /** Kameradan saklar; yere düşen gölgesi kalır. */
  function ghost(root, on) {
    root?.traverse((q) => q.isMesh && q.material !== planarMat && q.layers.set(on ? 3 : 0));
  }
  function dropEye() {
    if (eyeKey) (ghost(eyeKey.g, !1), (eyeKey = null));
    if (cockpit) cockpit.root.visible = !1;
  }
  /** Kamera sürücünün ya da yürüyenin gözüne geçer. L oyuncu, M baktığı yön, Z yana bakış, O aşağı yukarı bakış */
  function eyeView(L, Z, O, K, V) {
    let F = a.get("self"),
      tall = r.aspect < 1,
      sway = (q) => shake * Math.sin(V * q);
    if (eyeKey !== F) (dropEye(), (eyeKey = F));
    F.g.updateMatrixWorld(!0);
    r.rotation.order = "YXZ";
    let fov;
    if (L.ride) {
      let car = isCar(L.b),
        paint = (L === me && lentColor()) || ownRide(L)?.color || VEHICLES[L.b].color,
        crew = car ? ownCrew(L, L.b).slice(1) : [],
        key = [L.b, paint, L.coat, L.style, crew.length, crew.map((q) => q[0].style + q[0].top)].join();
      if (key !== cockKey) {
        cockpit?.dispose();
        cockKey = key;
        let kubra = L.style === KUBRA_STYLE,
          coat = new Color(heroCloth(kubra ? "kubra" : "ben", COATS[L.coat ?? 5])).getHex();
        cockpit = makeCockpit(e, mergeGeometries, { b: L.b, car, paint, wear: { sleeve: coat, bare: skinOf(kubra), legs: 0x181b22, band: 0xe01f1c } });
        cockpit.root.matrixAutoUpdate = !1;
        if (crew.length) {
          let [y, z, size] = L.b === 8 ? [0.44, 0.2, 0.86] : L.b === SUV ? [0.6, 0.16, 0.94] : [0.6, 0.05, 1];
          cockpit.root.add(new Mesh(mergeGeometries(crew.flatMap(([q, x, s]) => seated({ ...q, size }).map((g) => (g.translate(x, y, s + z), g.deleteAttribute("uv"), g.index ? g.toNonIndexed() : g)))), folkMat));
        }
        i.add(cockpit.root);
      }
      let back = !car && Math.abs(wrapAngle(Z)) > 1.75; // arkasına bakınca motorun kuyruğu ve yolcusu görünür
      (ghost(F.body, !back), back && ghost(F.human, !0));
      cockpit.root.visible = !0;
      cockpit.root.matrix.copy(F.body.matrixWorld);
      // dar ekranda iki el de kadraja girsin diye kokpit azıcık daralır, göz geri çekilir
      if (tall && !car) cockpit.root.matrix.scale(eyeAt.set(Math.min(0.88, 0.285 / cockpit.span), 1, 1));
      cockpit.root.matrixWorldNeedsUpdate = !0;
      let s = engineState(L),
        v = Math.abs(L.v),
        time = new Date();
      idleFor = v < 0.3 && !L.throttle ? idleFor + K : 0;
      cockpit.update(K, {
        kph: Math.round(v * 3.6), gear: s.gear, rpm: s.rpm, red: s.red, top: Math.ceil((VEHICLES[L.b].max * 3.6 + 15) / 20) * 20, fuel: 0.72,
        clock: String(time.getHours()).padStart(2, "0") + ":" + String(time.getMinutes()).padStart(2, "0"),
        gas: L.throttle || 0, brake: L.braking ? 1 : 0, shift: L.shift > 0, turn: L.turn || 0, horn: L.honk ? 1 : 0, still: idleFor,
        night: Math.max(nightNow, 0.72 * inTunnel(L.x, L.z)),
      });
      let lean = F.body.rotation.z,
        front = Math.cos(Z),
        hum = Math.min(1, s.rpm / s.red) * 0.0011;
      eyeAt.set(...cockpit.eye);
      if (tall) (eyeAt.z += car ? 0.05 : cockpit.span > 0.33 ? 0.15 : 0.07), (eyeAt.y += car ? 0 : 0.03);
      eyeAt.x += Math.sin(V * 71) * hum;
      eyeAt.y += Math.sin(V * 93) * hum + sway(73) * 0.05;
      eyeAt.applyMatrix4(F.body.matrixWorld);
      // duvar dibinde yatınca göz duvarın arkasına geçmesin: kokpitle birlikte içeri kayar
      let dx = F.g.position.x - eyeAt.x,
        dz = F.g.position.z - eyeAt.z,
        need = 0;
      for (; need < 1 && blocked(eyeAt.x + dx * need, eyeAt.z + dz * need, car ? 0.1 : 0.34); ) need += 0.125;
      eyeIn = need > eyeIn ? need : eyeIn + (need - eyeIn) * Math.min(1, K * 5);
      ((dx *= eyeIn), (dz *= eyeIn));
      eyeAt.x += dx;
      eyeAt.z += dz;
      cockpit.root.matrix.elements[12] += dx;
      cockpit.root.matrix.elements[14] += dz;
      r.position.copy(eyeAt);
      r.rotation.set(
        clamp(cockpit.look + (tall ? (car ? -0.02 : 0.05) : car ? -0.06 : 0.13) - O + (car ? F.body.rotation.x : F.lift * 0.5) * front + F.g.rotation.x * front + sway(61) * 0.03, -1.35, 0.9),
        F.g.rotation.y - Z - (L.turn || 0) * (car ? 0.16 : 0.1),
        lean * (car ? 1 : 0.25) * front + sway(47) * 0.02,
      );
      fov = (car ? (tall ? 90 : 66) : tall ? clamp((Math.atan(0.58 / r.aspect) * 360) / Math.PI, 74, 100) : 68) + Math.min(11, v * 0.17);
    } else {
      // yayan: gövden durur, başın çizilmez; ellerin yumrukta, bıçakta ve silahta önündedir
      if (cockpit) cockpit.root.visible = !1;
      let look = L.a + Z,
        head = F.human.userData.rig.head;
      F.g.rotation.y = -look;
      F.g.updateMatrixWorld(!0);
      head.getWorldPosition(eyeAt).sub(F.g.position);
      Math.abs(eyeAt.y - headAt.y) > 1 ? headAt.copy(eyeAt) : headAt.lerp(eyeAt, 1 - Math.exp(-K * 14));
      ghost(head, !0);
      r.position.set(F.g.position.x + headAt.x + Math.sin(look) * 0.13, F.g.position.y + headAt.y + 0.05 + sway(73) * 0.05, F.g.position.z + headAt.z - Math.cos(look) * 0.13);
      r.rotation.set(clamp(-O - 0.03, -1.35, 1), -look + sway(47) * 0.03, 0);
      fov = (tall ? 82 : 62) + 8 * sprintOf(L.v) - 6 * gunCam;
      if (L.f && gunCam > 0.004) {
        let q = r.getWorldDirection(headDir);
        L.f.ray = { x: r.position.x, y: r.position.y - groundY(L.x, L.z), z: r.position.z, dx: q.x, dy: q.y, dz: q.z };
      }
    }
    eyeFov += (fov - eyeFov) * (Math.abs(eyeFov - fov) > 14 ? 1 : Math.min(1, K * 6));
    r.fov = eyeFov;
    r.updateProjectionMatrix();
    F.g.visible = !0;
    F.human && (F.human.visible = !0);
  }
  let headDir = new Vector3();
  function m(L, D, k, V = !1) {
    let K = V ? 1 : D.b,
      Z = V ? "#b51c26" : D.color || (D === me && lentColor()) || ownRide(D)?.color || VEHICLES[K].color,
      dt = !!(D.kit ?? D.fleet?.[K]?.kit),
      mt = K === CAB ? "taksi" : !!D.job,
      mod = V ? 0 : (D.mod ?? lookOf(D.fleet?.[K])),
      mate = D.ride && !V ? mateOf(D.tag) : null,
      gt = [
        dt,
        mt,
        mod,
        K,
        Z,
        D.ride,
        D.coat,
        D.style,
        D.helmet,
        D.preview,
        !!D.park,
        D.name,
        V,
        D.ride && !!D.kp?.on,
        mate && [mate.tag, mate.coat, mate.style, mate.helmet].join("|"),
        D === me && guestIn(),
      ].join(),
      F = a.get(L);
    if (F?.mode !== gt) {
      let it = F?.motor && !F.menu;
      (F?.parking && disposeTree(F.parking.anchor), F && disposeTree(F.g));
      let st = group(i),
        $ = group(st);
      st.rotation.order = "YXZ";
      let N = D.ride || (V && !D.preview) ? makeVehicle($, K, Z, dt, mt, D.ride && isCar(K) ? ownCrew(D, K) : null, mod) : null;
      if (N && !isCar(K)) {
        let tt = new Mesh(new PlaneGeometry(0.223, 0.134), new MeshBasicMaterial({ map: h, transparent: !0 }));
        (tt.position.set(0, 0.545, 0.983), N.add(tt));
      }
      let rider = null,
        G = D.ride && isCar(K) ? null : makePerson($, COATS[D.coat ?? 5], D.ride, D.style || 0, D.helmet, !1, K === 0);
      if (D.ride && (D.kp?.on || mate) && !isCar(K)) {
        // Kübra ya da arkadaş arkada: biraz geride ve yüksekte oturur, belinden tutunur
        let y = D.kp?.on ? makePerson($, "#1a1b21", !0, KUBRA_STYLE, !1, !1, K === 0) : makePerson($, COATS[mate.coat ?? 5], !0, mate.style || 0, mate.helmet, !1, K === 0);
        (y.scale.set(0.95, 0.945, 0.95), y.position.set(0, 0.1, 0.4));
        y.userData.rig.arms.forEach((q) => q.rotation.set(-0.42, 0, 0));
        rider = y;
      }
      V && !D.preview && (G.position.set(0.85, 0, -0.55), (G.rotation.y = 1.94), (N.rotation.z = 0.115));
      let J = new Mesh(
        new PlaneGeometry(
          D.ride && isCar(K) ? 3.2 : D.ride || V ? 1.67 : 1.03,
          D.ride && isCar(K) ? 5.84 : D.ride || V ? 3 : 1.1,
        ),
        new MeshBasicMaterial({ map: u, transparent: !0, depthWrite: !1 }),
      );
      if (((J.rotation.x = -Math.PI / 2), (J.position.y = 0.036), st.add(J), L !== "self" && D.name && mate !== me)) {
        let tt = canvasTex(256, 56, (wt) => {
            ((wt.fillStyle = "#111b24df"),
              wt.fillRect(0, 0, 256, 56),
              (wt.font = "bold 28px sans-serif"),
              (wt.fillStyle = "#ffda54"),
              (wt.textAlign = "center"),
              wt.fillText(mate ? D.name + " + " + mate.name : D.name, 128, 38, 241));
          }),
          Tt = new Sprite(new SpriteMaterial({ map: tt }));
        (st.add(Tt), (Tt.position.y = 2.19), Tt.scale.set(2, 0.44, 1));
      }
      if (
        (st.traverse((tt) => {
          tt.castShadow = !1;
        }),
        L === "self" || level !== 0)
      ) {
        castPlanar($);
      }
      ((F = { g: st, body: $, human: G, rider, motor: N, blob: J, mode: gt, phase: 0, rate: 0, dive: 0, lift: 0, step: 0 }),
        D.ride && !V && (underglow(st, K, mod), (F.flame = nitroFlame(st, K))),
        (F.menu = V),
        !V &&
          !D.ride &&
          D.park &&
          ((F.parking = x(D.park, Z, it, K, dt, mt, mod)),
          it &&
            !isCar(K) &&
            !D.f?.down &&
            ((F.exitTime = 0),
            (F.exitSide =
              Math.sign((D.x - D.park.x) * Math.cos(D.park.a) + (D.z - D.park.z) * Math.sin(D.park.a)) || -1))),
        a.set(L, F),
        F.g.position.set(D.x, 0, D.z),
        (F.g.rotation.y = -D.a));
    }
    F.parking?.update(k, D.park, L === "self");
    if (F.flame) ((F.flame.visible = D.nos > 0), D.nos > 0 && F.flame.scale.set(1, 1, 0.8 + 0.4 * Math.random()));
    if (F.motor && (F.fare || 0) !== (D.fare || 0)) {
      // taksinin arka koltuğundaki müşteri: araba yeniden kurulmadan biner, iner
      F.fareMan && (F.fareMan.removeFromParent(), F.fareMan.geometry.dispose());
      F.fareMan = null;
      if (D.fare && K === CAB) {
        F.fareMan = new Mesh(mergeGeometries(seated(fareLook(D.fare - 1)).map((g) => (g.translate(0.36, 0.6, 0.91), g.deleteAttribute("uv"), g.index ? g.toNonIndexed() : g))), folkMat);
        F.motor.userData.inside.add(F.fareMan);
      }
      F.fare = D.fare || 0;
    }
    // yolcu, bindiği aracın üstünde çizilir
    F.g.visible = V || !D.seat || ![me, ...peers].some((q) => q.tag === D.seat && q.ride);
    L !== "self" && F.human?.userData.detail?.(Math.hypot(D.x - r.position.x, D.z - r.position.z) < 13);
    // hızlı mesaj söyleyen oyuncunun ağzı
    let word = L === "self" ? "me" : "o" + D.tag,
      talks = !V && chat.has(word);
    (talks || F.talks) && F.human?.userData.speak?.(talks ? mouthOf(word) : 0);
    F.talks = talks;
    if (F.rider) {
      let says = mate ? (mate === me ? "me" : "o" + mate.tag) : L === "self" ? "k0" : "";
      F.rider.userData.speak?.(chat.has(says) ? mouthOf(says) : 0);
    }
    let O = L === "self" || D.tag === me.seat || Math.hypot(D.x - F.g.position.x, D.z - F.g.position.z) > 8 ? 1 : 1 - Math.exp(-k * 6);
    if (
      ((F.g.position.x += (D.x - F.g.position.x) * O),
      (F.g.position.z += (D.z - F.g.position.z) * O),
      // kaldırıma ve iskeleye yumuşakça çıkar; köprünün ve tepelerin yokuşunu olduğu gibi izler
      (F.step += (groundY(D.x, D.z) - elevation(D.x, D.z) - F.step) * (V || F.fresh !== !1 ? 1 : 1 - Math.exp(-k * 13))),
      (F.g.position.y = F.step + elevation(F.g.position.x, F.g.position.z)),
      (F.fresh = !1),
      // yerdeyken gövdeyi savrulma döndürür (ragdoll.js)
      (F.g.rotation.y += D.f?.down && !D.ride ? 0 : wrapAngle(-D.a - F.g.rotation.y) * (!D.ride && L === "self" ? 1 - Math.exp(-k * 17) : O)),
      slant(F, D, isCar(K), k),
      (F.phase += k * strideRate(D.v)),
      rooms.dress(F.human, !inMenu && !!D.mask, D === me ? D.tools & 2 : D.bag, D.style || 0),
      // kaskın, maskenin ve camideki takkenin altında şapka görünmez; arkada yolcu varken sırt boştur
      closet.wear(F.human, D.wear, D.style || 0, (D.helmet ? 3 : 0) | (!inMenu && D.mask ? 15 : 0) | (F.rider ? 8 : 0) | (!inMenu && roomAt(D.x, D.z) === FIRST_HALL ? 1 : 0)),
      D.ride || posePlayer(F, D, k),
      D.ride || L !== "self" || inMenu || !catOf()?.held || F.human.userData.arms.forEach((q, j) => q.rotation.set(1.02, 0, j ? -0.34 : 0.34)),
      F.exitTime !== void 0)
    ) {
      let it = Math.min(1, F.exitTime / 0.42);
      ((F.human.position.x = -F.exitSide * 0.93 * (1 - it * it * (3 - 2 * it))),
        F.human.userData.dismount(it, F.exitSide),
        (F.exitTime = it === 1 ? void 0 : F.exitTime + k));
    }
    if (F.motor) {
      let it = D.lift || 0,
        st = 1 - Math.exp(-k * 14);
      ((F.body.rotation.z += ((D.lean || 0) - F.body.rotation.z) * st), (F.lift += (it - F.lift) * st));
      let $ = isCar(K) ? flex(F, D.pitch || 0, k, D.v) : suspension(F, (D.pitch || 0) * Math.max(0, 1 - F.lift * 5), k, K === 0);
      (F.motor.userData.roll(D.v * k, D.turn || 0, !!D.braking, $),
        (F.body.rotation.x = F.lift + $ - (F.hop || 0)));
      let N = F.lift;
      ((F.body.position.y =
        Math.abs(Math.sin(N)) * WHEEL[K][0] +
        Math.sin(F.hop || 0) * WHEEL[K][0] +
        (1 - Math.cos(F.body.rotation.z)) * (K === 0 ? 0.055 : isCar(K) ? 0.24 : BIKES[K]?.[3] ?? 0.043) +
        (HANDLING[K].wheelie ? WHEEL[K][1] * (1 - Math.cos(N)) : 0)),
        (F.body.position.z = HANDLING[K].wheelie ? WHEEL[K][0] * (1 - Math.cos(N)) + WHEEL[K][1] * Math.sin(N) : 0));
    }
  }
  /** Evinin önünde duran öbür araçların: yaklaşınca birer birer kurulur. */
  let yard = new Map(),
    yardWait = 0;
  function garageView(n, dt, idle) {
    let list = garageOf(n, isCar),
      look = (q) => [q.x, q.z, n.fleet[q.b].color, n.fleet[q.b].kit, lookOf(n.fleet[q.b])].join(),
      d = list.length ? Math.hypot(list[0].x - n.x, list[0].z - n.z) : 1e3;
    if (!yard.size && d > 70) return null;
    for (let [b, q] of yard) if (d > 85 || !list.some((g) => g.b === b && look(g) === q.look)) (disposeTree(q.v.anchor), yard.delete(b));
    let g = d < 70 && (yardWait -= dt) < 0 && (idle || d < 45) && list.find((q) => !yard.has(q.b));
    if (!g) return null;
    yardWait = 0.12;
    let v = x(g, n.fleet[g.b].color, !1, g.b, !!n.fleet[g.b].kit, !1, lookOf(n.fleet[g.b]));
    (v.update(0, g, !0), yard.set(g.b, { v, look: look(g) }));
    return v.anchor;
  }
  let eyesNow = !1,
    solidAt = (x, z) => blocked(x, z, 0.05),
    ahead = new Vector3(),
    robs = []; // sürmekte olan soygunlar: bizimki ve arkadaşlarınki
  function posePlayer(F, D, dt) {
    let f = D.f,
      h = F.human.userData,
      t = performance.now() / 1e3,
      e = 1 - Math.exp(-dt * 11),
      fell = falling(F, F.human, F.g, (!inMenu && f) || {}, dt, solidAt, (p) => events.push({ k: "thud", x: F.g.position.x, z: F.g.position.z, p, me: D === me }));
    if (D === me && fell.rise) me.a = -F.g.rotation.y; // doğrulduğu yöne bakarak kalkar
    D.style !== KUBRA_STYLE_ID && f && street.bleed(F, F.g.position, F.human, f, fell, dt);
    h.walk(F.phase, D.v, D.side, D.forward, t);
    if (!inMenu) mosque.dress(F.human, roomAt(D.x, D.z) === FIRST_HALL, D.style === KUBRA_STYLE_ID);
    // namaz: yerine varınca başlar, bitince ayaktaki duruşa yumuşakça döner
    let rite = !inMenu && D.pr?.s ? prayerNow(D.pr) : null;
    F.pray = rite ? Math.min(1, (F.pray || 0) + dt * 2.6) : Math.max(0, (F.pray || 0) - dt * 2.6);
    if (F.pray > 0) {
      if (rite) F.rite = rite;
      h.act({}); // önceki duruştan kalanları sıfırlar
      h.arm?.(!1);
      h.gun?.(-1);
      posePrayer(F.human, F.rite.mix, (F.prayAt ??= {}), dt, D.style === KUBRA_STYLE_ID, F.rite.up, F.pray);
      F.fought = !0;
      return;
    }
    F.prayAt = null;
    // koşarken her adımda ayağın dibinden toz kalkar
    let foot = Math.floor(F.phase / Math.PI);
    if (foot !== F.foot && !inMenu && sprintOf(D.v) > 0.1 && roomAt(D.x, D.z) < 0)
      street.effect({ k: "dust", x: D.x - 0.25 * Math.sin(D.a), z: D.z + 0.25 * Math.cos(D.a), p: 0.55 }, r.position);
    F.foot = foot;
    let knife = !!D.knife && !inMenu;
    h.arm?.(knife);
    let gun = !!D.pistol && !inMenu && !D.ride;
    h.gun?.(gun ? (D.gun === 1 ? 1 : 0) : -1);
    F.blade = (F.blade || 0) + ((knife || gun ? 1 : 0) - (F.blade || 0)) * (1 - Math.exp(-dt * 14));
    F.gun = gun ? Math.min(1, (F.gun || 0) + dt * 7) : 0;
    let low = D === me ? !f?.aim : sprintOf(D.v) > 0.1 && D.forward > 0.9;
    F.up = (F.up || 0) + ((low ? 0 : 1) - (F.up || 0)) * (1 - Math.exp(-dt * 16));
    // her atışta kol teper; arkadaşın atışını sırası değişince anlarız
    F.kick = (F.kick || 0) * Math.exp(-dt * 17);
    if (D.sh && D.sh[0] !== F.shotN) {
      if (F.shotN != null || D === me) {
        F.kick = 1;
        if (D !== me && gun) events.push({ k: "shot", x: D.x + 0.62 * Math.sin(D.a) + 0.16 * Math.cos(D.a), y: 1.44, z: D.z - 0.62 * Math.cos(D.a) + 0.16 * Math.sin(D.a), tx: D.sh[1], ty: D.sh[2], tz: D.sh[3], gun: D.gun, on: "far" });
      }
      F.shotN = D.sh[0];
    } else if (!D.sh) F.shotN ??= 0;
    let duel = D === me && !inMenu ? armOf() : null;
    if (duel?.halay) return void ((F.fought = !0), h.act({ pose: "halay", time: t, tilt: duel.t / 66 }));
    let hands = inMenu || !robs.length ? "" : handsOf(D, robs);
    if (inMenu || (!f && !D.dance && !D.sit && !duel && !hands && F.blade < 0.02)) return void (F.fought && (h.act({}), (F.fought = !1)));
    F.fought = !0;
    f ||= { calm: 999, mt: 0, g: 0, down: 0, hit: 0 };
    F.stance = (F.stance || 0) + ((f.calm < 240 && !f.down ? 1 : 0) - (F.stance || 0)) * e;
    let caught = (D.law?.cuff > 22 && !f.mt && !f.g && Math.abs(D.v) < 0.6) || D.law?.jail;
    F.give = (F.give || 0) + ((caught ? 1 : 0) - (F.give || 0)) * (1 - Math.exp(-dt * 7));
    F.guard = (F.guard || 0) + ((f.g ? 1 : 0) - (F.guard || 0)) * (1 - Math.exp(-dt * 20));
    h.act({
      stance: F.stance,
      still: 1 - Math.min(1, Math.abs(D.v) / 1.5),
      guard: F.guard,
      mv: f.mt ? f.mv : "",
      k: f.mt ? moveProgress(f.mv, f.mt, f.md) : 0,
      hit: f.hit ? f.hit / Math.max(1, f.hd) : 0,
      hs: f.hs || 1,
      ...fell,
      give: F.give,
      blade: f.down ? 0 : F.blade,
      time: t,
      pose: duel ? "kol" : D.sit && !f.down ? "otur" : D.dance && !f.mt && !f.down ? "zeybek" : hands || undefined,
      tilt: duel?.p,
    });
    if (F.gun > 0.01 && !f.down && !f.mt && !f.hit && F.give < 0.3) {
      let cap = GUNS[D.gun === 1 ? 1 : 0].load * 60,
        load = f.load > 0 ? Math.sin(Math.PI * Math.min(1, f.load / cap)) : 0,
        q = D === me && f.ray ? Math.atan2(f.ray.dy, Math.hypot(f.ray.dx, f.ray.dz)) : 0;
      h.hold?.(F.gun, F.up, Math.max(-0.7, Math.min(0.8, q)), F.kick, load);
    }
    D.wave > 0 && h.greet((90 - D.wave) / 39);
  }
  function d(L, D, k) {
    ((l.fillStyle = "#344448"),
      l.fillRect(0, 0, 236, 236),
      l.save(),
      l.translate(118, 118),
      l.rotate(-M),
      l.scale(0.91, 0.91),
      l.translate(-L.x, -L.z),
      (l.fillStyle = "#587756"),
      l.fillRect(-48, 6, 42, 42),
      (l.fillStyle = "#8c9293"));
    for (let gt of ROADS) (l.fillRect(-EDGE, gt - 6, 2 * EDGE, 12), l.fillRect(gt - 6, -EDGE, 12, EDGE + PAVED));
    // kordon, kumsal, deniz ve özel yerlerin zemini
    for (let [gt, F, O] of [["#b9a88a", 167, 9], ["#e3cd97", 176, 11]]) ((l.fillStyle = gt), l.fillRect(-EDGE - 60, F, 2 * EDGE + 120, O));
    if (L.z > 20) (drawStrait(l), L.z > 400 && drawFarLand(l), L.z > 1200 && drawSouth(l));
    ((l.fillStyle = "#a07c4e"), l.fillRect(BEACH.pier.x - 2, 176, 4, 36));
    if (L.z < 340) for (let gt of SITES) ((l.fillStyle = tintOf(gt.id)), l.fillRect(gt.at[0] - 2, gt.at[1] - 2, 42, 42));
    // ara sokaklar ve tayfaların ateşi
    l.fillStyle = "#6d7679";
    for (let [gt, F] of ALLEYS) l.fillRect(gt - 2, F + ALLEY[0], 42, ALLEY[1] - ALLEY[0]);
    CREWS.forEach((gt, F) => {
      ((l.fillStyle = L.calm?.[F] > 0 ? "#7d6a5a" : SIDES[holder(L, F)].hue), l.beginPath(), l.arc(gt.x, gt.z, 6, 0, 7), l.fill());
      ((l.fillStyle = "#ffe08a"), l.beginPath(), l.arc(gt.x, gt.z, 2, 0, 7), l.fill());
    });
    {
      let k = kubraFor(L);
      k && ((l.fillStyle = "#ff6fae"), l.beginPath(), l.arc(k.x, k.z, 5, 0, 7), l.fill());
    }
    let { x: K, z: Z, loose } = aim(D);
    loose && ((K = L.x), (Z = L.z));
    // yol tarifi: sokaklardan giden en kısa yol
    let way = routeShown() && guide.path;
    way && strokeRoute(l, way, 8);
    if (L.park) {
      let gt = L.park.x - L.x,
        F = L.park.z - L.z,
        O = Math.hypot(gt, F);
      if (O > 4) {
        let it = Math.min(1, 108 / O);
        (l.save(),
          l.translate(L.x + gt * it, L.z + F * it),
          l.rotate(M),
          (l.fillStyle = "#1c69bd"),
          l.fillRect(-12, -13, 24, 26),
          (l.fillStyle = "white"),
          (l.font = "bold 22px sans-serif"),
          (l.textAlign = "center"),
          l.fillText("P", 0, 8),
          l.restore());
      }
    }
    if (way) {
      let gt = K - L.x,
        F = Z - L.z,
        O = Math.hypot(gt, F),
        it = Math.min(1, 112 / (O || 1));
      ((K = L.x + gt * it), (Z = L.z + F * it));
    }
    for (let gt of [...k, { x: K, z: Z, goal: !0 }])
      ((l.fillStyle = gt.goal ? "#ffcc32" : gt.foe ? "#ff3b30" : "#4bfff5"), l.beginPath(), l.arc(gt.x, gt.z, 7, 0, Math.PI * 2), l.fill());
    for (let [gt, F, O, it] of [...(L.z > 280 ? FAR_MARKS : MAP_MARKS), ...TUNE_MARKS, ...lifeMarks(L)])
      (l.save(), l.translate(gt, F), l.rotate(M), (l.fillStyle = it), l.beginPath(), l.arc(0, 0, 10, 0, 7), l.fill(), (l.fillStyle = "white"), (l.font = "bold 14px sans-serif"), (l.textAlign = "center"), l.fillText(O, 0, 5), l.restore());
    // karakol
    (l.save(), l.translate(STATION.x + 3, STATION.z - 2), l.rotate(M), (l.fillStyle = "#1b3c8c"), l.fillRect(-9, -9, 18, 18));
    ((l.fillStyle = "white"), (l.font = "bold 15px sans-serif"), (l.textAlign = "center"), l.fillText("★", 0, 6), l.restore());
    let beat = Math.sin(performance.now() / 90) > 0;
    // seni göremiyorlarsa aradıkları yer: son görüldüğün noktanın çevresi
    if (L.law?.lost > 50 && L.law.spot && L.law.sent) {
      let { x, z } = L.law.spot;
      ((l.fillStyle = "#3f7bff38"), (l.strokeStyle = "#7fb0ff"), (l.lineWidth = 2.5), l.beginPath(), l.arc(x, z, 17, 0, 7), l.fill(), l.stroke());
    }
    for (let c of L.law?.cars || [])
      ((l.fillStyle = beat ? "#3f7bff" : "#ff3b30"), l.beginPath(), l.arc(c.x, c.z, 8, 0, 7), l.fill(), (l.strokeStyle = "white"), (l.lineWidth = 2.5), l.stroke());
    for (let c of L.mob || [])
      (c.st === "cop" || c.st === "fight") &&
        !c.down &&
        ((l.fillStyle = c.st === "cop" ? "#3f7bff" : "#ff4a3a"), l.beginPath(), l.arc(c.x, c.z, 5, 0, 7), l.fill());
    (l.restore(),
      l.save(),
      l.translate(118, 118),
      l.rotate(L.a - M),
      l.translate(-118, -118),
      (l.fillStyle = "white"),
      (l.strokeStyle = "#1a292d"),
      (l.lineWidth = 3),
      l.beginPath(),
      l.moveTo(118, 100),
      l.lineTo(130, 133),
      l.lineTo(118, 128),
      l.lineTo(106, 133),
      l.closePath(),
      l.stroke(),
      l.fill(),
      l.restore());
  }
  let M = 0,
    y = !0,
    _ = 3,
    T = 1,
    R = -1,
    v = !1,
    fallCam = 0,
    lieCam = 0,
    bowCam = 0,
    senseView = null; // görüş konileri, ayarlardan açılınca kurulur
  e.domElement.addEventListener("webglcontextrestored", redrawAll);
  function b(L) {
    ((T = Math.min(devicePixelRatio, L)), e.setPixelRatio(T), e.setSize(innerWidth, innerHeight, !1));
  }
  // Otomatik görüntü: kareler uzarsa önce çözünürlük, sonra yol ayrıntısı, en son kişi gölgeleri iner;
  // uzun süre akıcıysa çözünürlük yavaşça artar. Telefon 30 kareyle sınırlıysa (düşük güç modu)
  // çözünürlüğü düşürmek işe yaramaz; o zaman geri alınır.
  let pace = 0.017, // ortalama kare süresi (sn)
    settle = 2, // her değişiklikten sonra ölçmeden beklenen süre (sn)
    calm = 0, // akıcı geçen süre (sn)
    last = 0,
    roof = 2,
    before = 0,
    falls = 0, // çözünürlük kaç kez indi: her değişiklik ekranı bir an takar, bu yüzden boşuna inip çıkmaz
    lean = 0, // 1: yol ayrıntısı kapalı, 2: kişi gölgeleri de kapalı
    locked = !1;
  function tune(dt) {
    // Tek bir uzun kare (yükleme, sekme değişimi) sayılmaz.
    let spike = dt > 0.1 && last < 0.1;
    last = dt;
    if (spike) return;
    pace += (dt - pace) * (1 - Math.exp(-dt / 0.35));
    if ((settle -= dt) > 0) return;
    let goal = Math.max(1 / 60, 1 / fpsNow),
      floor = pace > 0.055 ? 0.6 : pace > 0.043 ? 0.75 : 1.05;
    if (pace > (locked ? 0.041 : goal * 1.45)) {
      if (!locked && before && pace > before * 0.93 && pace > 0.031 && pace < 0.036) ((locked = !0), b(1.5));
      else if (T > floor) ((roof = T - 0.05), (before = pace), falls++, b(Math.max(floor, T - (pace > 0.045 ? 0.5 : 0.3))));
      else if (lean < 2) ((thrift = ++lean), (look.detail.value = 0));
      settle = 1;
      calm = 0;
    } else if (pace < goal * 1.12 && (calm += dt) > 12) {
      let top = Math.min(devicePixelRatio, PHONE ? 1.5 : 2, roof + (calm > 60 && falls < 3 ? 0.3 : 0));
      if (T < top - 0.12) (b(Math.min(top, T + 0.3)), (settle = 1), (calm = 0));
    }
  }
  /** Kare sınırı değişince eski ölçüm sayılmaz */
  function repace() {
    ((pace = 1 / fpsNow), (settle = 1), (before = 0));
  }
  function P(L) {
    ((_ = L),
      (level = L),
      (r.aspect = innerWidth / innerHeight),
      r.updateProjectionMatrix(),
      b([0.8, 1.35, 2, WEAK ? 1.15 : PHONE ? 1.5 : 1.6][L] || 1),
      (e.shadowMap.enabled = L !== 0),
      (e.shadowMap.needsUpdate = !0),
      (lean = calm = falls = 0),
      (thrift = WEAK ? 1 : 0),
      (look.detail.value = L === 0 ? 0 : 1),
      (pace = 0.017),
      (settle = 2));
  }
  /**
   * Isınma: sahnedeki her malzeme ve biçim, menü açıkken yerin altında bir kez çizilir. Gölgelendirici derlemesi
   * ve doku yüklemesi böylece oyunun ortasına kalmaz, bir şey ilk göründüğünde görüntü takılmaz.
   */
  let cold = [],
    warmer = new Group(),
    seen = new Set(),
    suvReady = !1,
    brew = 0;
  /** Bu daldaki, daha önce çizilmemiş malzeme ve biçimleri ısıtma sırasına koyar. */
  function gather(root) {
    let first = [],
      shapes = [];
    root.traverse((o) => {
      if (!o.material) return;
      if (!seen.has(o.material.uuid)) first.push(o); // önce her malzemeden bir tane
      else if (!seen.has(o.geometry.uuid)) shapes.push(o); // sonra kalan biçimler
      seen.add(o.material.uuid).add(o.geometry.uuid);
    });
    cold = [...cold, ...shapes.reverse(), ...first.reverse()]; // sıra sondan alınır
  }
  warmer.position.y = -300;
  i.add(warmer);
  street.prepare();
  // "Düşük" ayarda gölge yoktur: programlar baştan gölgesiz derlenir, sonradan ikinci kez değil
  e.shadowMap.enabled = prefs.level !== 0;
  e.compile(i, r); // derleme arka planda başlar, menüdeyken biter
  function warm(menu) {
    warmer.clear();
    for (let k = menu ? 5 : 2; k > 0 && cold.length; k--) {
      let o = cold.pop(),
        q = o.isSprite ? new Sprite(o.material) : o.isInstancedMesh ? new InstancedMesh(o.geometry, o.material, 1) : new Mesh(o.geometry, o.material);
      if (o.instanceColor) q.setColorAt(0, new Color(1, 1, 1));
      q.frustumCulled = !1;
      if (menu && o.castShadow) q.castShadow = e.shadowMap.needsUpdate = !0; // gölge haritasının gölgelendiricisi de derlenir
      warmer.add(q);
    }
  }
  return {
    show: (L, D, k, V, K, Z, dt, mt, gt, F = null, O = 0, it = 0) => {
      sendDrawn(e, k ? 6 : 3);
      if (!seen.size) gather(i);
      if (cold.length || warmer.children.length) warm(k);
      if (k && !cold.length && !suvReady) {
        // Zifir'in gövdesi ve boyaları menüdeyken hazırlanır, yolda ilk göründüğünde görüntü takılmaz
        suvReady = !0;
        let g = new Group();
        makeVehicle(g, SUV, VEHICLES[SUV].color, !1, !1, [[{ style: "kisa", drive: 1 }, -0.36, 0]]);
        gather(g);
      }
      _ === 3 && K > 0 && !k && tune(K);
      let st = k
        ? { x: 3.45, z: 2, a: 0, v: F?.pace || 0, ride: !1, coat: L.coat, style: L.style, wear: L.wear, preview: !!F, ...F }
        : F
          ? { ...L, a: 0, v: F.pace || 0, ride: !1, preview: !0, ...F } // butikte deneme kabini
          : L;
      // Mahalleli menüdeyken ve oyuncu dururken kurulur: koşarken yeni insan kurmak görüntüyü takar
      if (!cold.length && (k || stood > 1) && ++brew % (k ? 2 : 8) === 0) gather(street.stock(k ? st : L) || warmer);
      stepWeather(gt, K, st);
      robs = k ? [] : [L, ...D].flatMap((q) => q.rob || []);
      (s(st, performance.now() / 1e3, k), m("self", st, K, k));
      for (let J of D) m(J.tag, J.tag === L.seat ? { ...J, x: L.x, z: L.z, a: L.a } : J, K);
      if (aloft?.tale) {
        // Kübra kabinde karşı sırada oturur; kabinle birlikte taşınır
        let [x, y, z] = cabinAt(aloft.k, gt);
        Object.assign(aloft, { x, y, z });
      }
      street.update(k ? { x: st.x, z: st.z } : L, k ? [] : D, gt, K, st, k, k ? null : r.position);
      if (prefs.cones || senseView) (senseView ??= makeSenseView(i)).update(L, gt, K, r.position, !!prefs.cones && !k && !stage.on);
      let within = roomAt(st.x, st.z) >= FIRST_HALL;
      if (outdoors.visible === within) ((outdoors.visible = !within), (e.shadowMap.needsUpdate = !0));
      planarMat.uniforms.strength.value = within ? 0.24 : 0.44 * (1 - 0.5 * inTunnel(st.x, st.z)) * (1 - 0.78 * nightNow) * (1 - 0.72 * look.rain.value);
      planarMat.uniforms.least.value = within ? 0.157 : -1;
      for (let [J, tt] of a)
        J !== "self" &&
          !D.some((Tt) => Tt.tag === J) &&
          (disposeTree(tt.g), tt.parking && disposeTree(tt.parking.anchor), a.delete(J));
      let up = r.position.y,
        indoor = roomAt(st.x, st.z) >= 0;
      (o(gt, st.x, st.z, st.job, it, st, up, robs.some((q) => q.s === 0 && q.st === 1)) || k !== v) && ((e.shadowMap.needsUpdate = !0), (v = k));
      city(gt, st.x, st.z, nightNow, look.rain.value, indoor, r);
      alleys(st.x, st.z, nightNow, indoor);
      bridge(gt, st.x, st.z, up, nightNow, indoor);
      coast(st.x, st.z, up, indoor);
      // Yeni kurulan yerin parçaları, yer görünmeden önce birkaç kareye yayılarak ekran kartına gider.
      // Uzaktaki yerler menüde ve oyuncu dururken hazırlanır, yol alırken takılma olmaz.
      stood = !k && Math.abs(L.v) < 0.2 && !wanted(L) && !inFight(L) ? stood + K : 0;
      let fresh = o.fresh.splice(0);
      fresh.push(woods(st.x, st.z, up, indoor), country(st.x, st.z, up, indoor), highway(st.x, st.z, up, indoor, nightNow), sites(gt, st.x, st.z, up, nightNow, indoor, (k || stood > 1.5) && !cold.length));
      {
        let door = HALLS[0].door;
        fresh.push(mosque.update(K, gt, st, roomAt(st.x, st.z) === FIRST_HALL, !k && Math.hypot(st.x - door[0], st.z - door[1]) < 30 && !cold.length, nightAmount(it, gt), k ? NONE : [L, ...D]));
        let slot = k ? -1 : slotOf(roomAt(st.x, st.z)),
          job = slot < 0 ? null : robs.find((q) => q.s === slot && q.st < 2),
          host = k ? null : hostOf(L, D),
          hall = HALLS[roomAt(st.x, st.z) - FIRST_HALL],
          home = k || !hall ? -1 : homeOf(roomAt(st.x, st.z)),
          idle = !k && !cold.length,
          dim = nightAmount(it, gt),
          near = k || hall ? -1 : HALLS.findIndex((h, j) => j > 0 && Math.hypot(st.x - h.door[0], st.z - h.door[1]) < 26),
          butik = !k && (hall || HALLS[near])?.id === "butik";
        // evlerin içi önceden yalnızca girebilecek olan için hazırlanır: evi olan, maymuncuğu olan ya da arkadaşı işte olan
        if (near > 1 && !(hostHere(L, homeOf(FIRST_HALL + near), D) || (!butik && ((L.tools & 5) === 5 || host)))) near = -1;
        fresh.push(...rooms.update(K, gt, st, { slot, near, rob: job, mine: !!job && host?.rob === job, scout: L.scout || 0, night: dim, idle, own: home >= 0 && hostHere(L, home, D) ? planOf(hall) : null }));
        fresh.push(...closet.update(K, gt, st, { inside: butik && !!hall, near: butik, night: dim, idle, trying: !!F }), turf(L, k || indoor), k ? null : garageView(L, K, stood > 0.6));
      }
      for (let q of fresh) q && ((e.shadowMap.needsUpdate = !0), gather(q));
      raceView(k ? null : race, race && !race.tale && ghosts[race.i], V, K);
      rainFall(roomAt(st.x, st.z) < 0 && !inGarage(st.x, st.z) && !inTunnel(st.x, st.z), _ === 0);
      // yolcunun kamerası sürücününki gibidir
      let drive = !k && L.seat && D.find((q) => q.tag === L.seat);
      if (drive) L = { ...L, ride: !0, b: drive.b, v: drive.v, lift: 0 };
      let N = k ? 49 : L.ride ? 49 + Math.min(12, Math.abs(L.v) * 0.42) : 52 + 9 * sprintOf(L.v) - 5 * gunCam;
      if ((Math.abs(r.fov - N) > 0.1 && ((r.fov += (N - r.fov) * Math.min(1, K * 5)), r.updateProjectionMatrix()), F)) {
        let J = r.aspect > 1,
          tt = a.get("self").human;
        tt.rotation.y = F.yaw;
        let Tt = F.pace ? (J ? 2.74 : 5.35) : J ? 1.18 : 1.87;
        let up = k ? 0 : groundY(st.x, st.z);
        (r.position.set(st.x, up + (F.pace ? 1.16 : 1.57), st.z + Tt), r.lookAt(st.x, up + (F.pace ? 0.91 : 1.59), st.z));
        let wt = J ? -0.24 : 0,
          I = J ? 0 : 0.216;
        r.setViewOffset(innerWidth, innerHeight, -wt * innerWidth, I * innerHeight, innerWidth, innerHeight);
      } else if (k) {
        let J = r.aspect < 1,
          tt = Math.sin(V * 0.19) * 0.22;
        (r.position.set(J ? -1.16 : 0.41 + tt, J ? 1.17 : 0.94, J ? -1.48 : 0.13),
          r.lookAt(J ? 3.54 : 4.28, J ? 1.26 : 1.04, J ? 2.29 : 1.02),
          (y = !0));
      } else {
        let J = L.a + Z + (L.lift || 0) * 1.03;
        let snap = y;
        ((M += Math.atan2(Math.sin(J - M), Math.cos(J - M)) * (y || !L.ride ? 1 : 1 - Math.exp(-K * 11))), (y = !1));
        // Kavgada kamera omuz üstüne kayar, biraz yükselir: rakipler oyuncunun arkasında kalmaz.
        sideCam += ((!L.ride && inFight(L) && !L.f?.down ? 0.62 : 0) - sideCam) * (1 - Math.exp(-K * 4));
        let tall = r.aspect < 1;
        // Rakip çoksa kamera biraz daha yukarıdan bakar.
        let foes = sideCam > 0.05 ? (L.mob || []).filter((q) => (q.st === "fight" || q.st === "cop") && !q.down && Math.hypot(q.x - L.x, q.z - L.z) < 7).length : 0;
        crowd += (Math.min(3, Math.max(0, foes - 1)) - crowd) * (1 - Math.exp(-K * 2.5));
        // Yerde yuvarlanırken geriye çekilip aşağı bakar; araçtan inince de uzaklığını birden değiştirmez.
        let lying = !L.ride && L.f?.down ? 1 : 0;
        fallCam = L.ride ? (isCar(L.b) ? 1.8 : 1) : fallCam + ((L.dead ? 1.9 : lying) - fallCam) * (1 - Math.exp(-K * 2.6));
        lieCam += (lying - lieCam) * (1 - Math.exp(-K * 4));
        // namazda eğildikçe kamera da alçalır
        bowCam += ((L.pr ? a.get("self").human?.userData.bow || 0 : 0) - bowCam) * (1 - Math.exp(-K * 2.2));
        let tt = (L.ride ? (isCar(L.b) ? 6.6 : 5.18 + (L.lift || 0) * 1.7) : 3.68 * (1 + Math.max(sideCam * (tall ? 0.72 : 0.42), fallCam * 0.42))) * dt,
          Tt = (L.ride ? 0.115 : 0.155 + sideCam * 0.24 + crowd * 0.045 + lieCam * 0.12) + O,
          hall = HALLS[roomAt(L.x, L.z) - FIRST_HALL], // büyük yapının içi
          wt = Math.cos(Tt),
          I = -Math.sin(M),
          lt = Math.cos(M);
        tt *= wt;
        for (let pt = 0.15; pt <= tt; pt += 0.16)
          if (wall(L.x + I * pt, L.z + lt * pt)) {
            tt = pt - 0.13;
            break;
          }
        // Engel girince hemen yaklaşır, engel geçince yumuşakça geri açılır.
        let indoors = roomAt(L.x, L.z) >= 0 || inGarage(L.x, L.z);
        camGap = (indoors && !hall) || snap || tt < camGap ? tt : camGap + (tt - camGap) * (1 - Math.exp(-K * 5));
        tt = camGap;
        // Sırtı duvara dayalıyken kamera omuzların üstüne çıkar, sırta yapışmaz.
        let squeeze = indoors && !hall ? 0 : Math.min(1, Math.max(0, (1.9 - tt) / 1.5));
        roomAt(L.x, L.z) >= 0
          ? ((tt = Math.min(tt, hall ? 4.6 : 2.4)), (a.get("self").human.visible = tt > 0.7))
          : inGarage(L.x, L.z)
            ? ((tt = Math.min(tt, 2.72)), (a.get("self").human.visible = tt > 0.67))
            : a.get("self").human && (a.get("self").human.visible = !0);
        let ct = 1.37 + (L.lift || 0) * 0.91,
          ot = Math.max(
            0.25,
            Math.min(hall ? hall.ceil : inGarage(L.x, L.z) || roomAt(L.x, L.z) >= 0 ? 3.02 : inTunnel(L.x, L.z) ? 5.5 : 12, ct + tt * Math.tan(Tt)),
          );
        // Yokuşta kamera yolun eğimine uyar: çıkarken önünü, inerken aşağıyı gösterir.
        let base = elevation(L.x, L.z),
          climb = slopeAt(L.x, L.z, -I, -lt, 2.4) * 0.85;
        camHill = snap ? climb : camHill + (climb - camHill) * (1 - Math.exp(-K * 5));
        let off = wall(L.x + I * tt + lt * sideCam, L.z + lt * tt - I * sideCam) ? 0 : sideCam * (tall ? 0.45 : 1);
        shake *= Math.exp(-K * 9);
        let jolt = (q) => shake * Math.sin(V * q) * 0.12;
        r.position.set(L.x + I * tt + lt * off + jolt(91), base - tt * camHill + ot + squeeze * 0.8 + jolt(73), L.z + lt * tt - I * off + jolt(83));
        let at = (L.ride ? Math.min(1.7, 0.68 + Math.abs(L.v) * 0.05) : 0.68) + squeeze * 2.1,
          eyeAt = base + at * camHill + (L.ride ? 1.12 : 1.2 - 0.6 * lieCam - 0.45 * bowCam) + (L.lift || 0) * 0.012 - at * Math.tan(O);
        r.lookAt(
          L.x - I * at + lt * off * 0.8,
          eyeAt,
          L.z - lt * at - I * off * 0.8,
        );
        squeeze > 0.9 && a.get("self").human && (a.get("self").human.visible = !1);
        // Araya biri girerse kaybolmaz: kamera yükselir, onun üstünden oyuncuya bakar. Yönü değişmez.
        let folk = Math.abs(L.v) < (L.ride ? 4 : 99) && !aloft ? street.standing(D) : [],
          over = 0;
        for (let q of folk) {
          let s = (q.x - L.x) * I + (q.z - L.z) * lt,
            across = Math.abs((q.x - L.x) * lt - (q.z - L.z) * I - (off * s) / Math.max(0.5, tt));
          if (s < (L.ride ? 1.3 : 0.32) || s > tt + 0.6 || across > 0.75) continue;
          let need = Math.max(s > tt - 0.7 ? 2.3 : 0, 1.5 + (0.42 * tt) / s);
          over = Math.max(over, (Math.min(indoors ? 2.7 : 3.2, need) - ot - squeeze * 0.8) * Math.min(1, (0.75 - across) / 0.25));
        }
        camLift = snap ? over : camLift + (over - camLift) * (1 - Math.exp(-K * (over > camLift ? 4.5 : 1.8)));
        // Tepe ya da köprünün sırtı araya girerse kamera onun üstüne çıkar.
        let need = Math.max(0, camLift);
        if (L.z > BRIDGE.z0)
          for (let q = 0; q < 0.8; q += 0.25) {
            let { x, y, z } = r.position,
              line = y + (base + 1.3 - y) * q;
            need = Math.max(need, (groundAt(x + (L.x - x) * q, z + (L.z - z) * q) + 0.32 - line) / (1 - q));
          }
        if (need > 0.01) {
          r.position.y += need;
          r.lookAt(L.x - I * at + lt * off * 0.8, eyeAt, L.z - lt * at - I * off * 0.8);
        }
        // Silah eldeyken kamera sağ omzun arkasındadır; ekranın ortası merminin gittiği yerdir.
        gunCam += ((L.pistol && !L.ride && !L.f?.down && !indoors ? 1 : 0) - gunCam) * (1 - Math.exp(-K * 9));
        if (gunCam > 0.004) {
          let w = gunCam * gunCam * (3 - 2 * gunCam),
            q = O * 0.86 + 0.045,
            [sx, sz] = [Math.sin(M), -Math.cos(M)],
            want = tall ? 0.42 : 0.68,
            side = want,
            back = (tall ? 3.15 : 2.35) * Math.min(1.5, dt);
          while (side > 0.05 && wall(L.x - sz * (side + 0.1), L.z + sx * (side + 0.1))) side -= 0.06;
          let ox = L.x - sz * side,
            oz = L.z + sx * side,
            flat = Math.cos(q);
          for (let pt = 0.1; pt <= back; pt += 0.12)
            if (wall(ox - sx * flat * pt, oz - sz * flat * pt)) {
              back = Math.max(0.1, pt - 0.13);
              break;
            }
          // nişan alırken araya giren olursa kamera onun önüne geçer; mermi yine ortaya gider
          for (let q of folk) {
            let s = -(q.x - ox) * sx - (q.z - oz) * sz;
            if (s > 0.4 && Math.abs((q.x - ox) * sz - (q.z - oz) * sx) < 0.72) back = Math.min(back, Math.max(0.8, s - 0.85)); // eğilenin başı önde durur
          }
          back = gunGap = back < gunGap ? Math.max(back, gunGap - K * 6) : Math.min(back, gunGap + K * 2.5);
          camP.copy(r.position);
          camQ.copy(r.quaternion);
          let py = groundY(L.x, L.z),
            gx = ox - sx * flat * back,
            gz = oz - sz * flat * back,
            gy = Math.max(groundAt(gx, gz) + 0.35, py + 1.62 + Math.max(0, 0.9 - back) * 0.45 + Math.sin(q) * back);
          r.position.set(gx + jolt(91) * 0.5, gy + jolt(73) * 0.5, gz + jolt(83) * 0.5);
          r.lookAt(r.position.x + sx * flat, r.position.y - Math.sin(q), r.position.z + sz * flat);
          (r.position.lerpVectors(camP, r.position, w), r.quaternion.slerpQuaternions(camQ, r.quaternion.clone(), w));
          if (L.f) L.f.ray = { x: r.position.x, y: r.position.y - py, z: r.position.z, dx: sx * flat, dy: -Math.sin(q), dz: sz * flat };
          back < 0.75 && a.get("self").human && (a.get("self").human.visible = !1);
        } else if (L.f) L.f.ray = null;
        let eyes = eyesOn(L) && !stage.on;
        eyes ? eyeView(L, Z, O, K, V) : dropEye();
        eyesNow = eyes;
        if (aloft) {
          // kabinin içinden bakış; ayakları yerde duran gövde çizilmez
          let [px, py, pz] = cabinAt(aloft.k, gt),
            up = -O + 0.02;
          // baktığın yandaki çemberin önünden bakılır, demirler görüntüyü bölmez
          pz -= aloft.tale ? -0.62 : Math.cos(M) * 1.2;
          r.position.set(px, py - 0.52, pz);
          r.lookAt(px + Math.sin(M) * Math.cos(up), py - 0.52 + Math.sin(up), pz - Math.cos(M) * Math.cos(up));
          a.get("self").human && (a.get("self").human.visible = !1);
        }
        // Hikâye sahnesinde kamera konuşanın yüzüne bakar.
        let film = stage.shot(wall, tall);
        if (film) {
          r.position.set(film.x, film.y + groundY(L.x, L.z), film.z);
          r.lookAt(film.tx, film.ty + groundY(film.tx, film.tz), film.tz);
          Math.abs(r.fov - film.fov) > 0.1 && ((r.fov = film.fov), r.updateProjectionMatrix());
          a.get("self").human && (a.get("self").human.visible = !film.near);
        }
        let { x: bt, z: nt, loose } = aim(mt);
        loose && (bt = 1e3); // aranan yer işaretlenmez
        let rise = elevation(bt, nt);
        (f.position.set(bt, rise + 2.6 + 0.19 * Math.sin(3 * V), nt),
          p.position.set(bt, rise + 0.17, nt),
          (p.rotation.x = -Math.PI / 2 + Math.atan(slopeAt(bt, nt, 0, -1))),
          (f.rotation.y = V * 2),
          V - R > (PHONE ? 0.1 : 0.065) && (d(L, mt, D), (R = V)));
      }
      let G = roomAt(st.x, st.z);
      return (
        (p.visible = !k && G < 0 && !race && !stage.on),
        G >= 0 && G < FIRST_HALL && G !== 8 && !st.job && !stage.on && !robs.some((q) => q.s === 0 && q.st < 2)
          ? ((p.visible = !0), p.position.set(KEEPERS[G][0], 0.14, KEEPERS[G][1]), p.scale.setScalar(1.1 / RING_R))
          : p.scale.setScalar(1),
        (g.visible = G < 0 && !k && !L.job && mt !== 0),
        gates.forEach((q, j) => (q.visible = G < 0 && !k && !race && !stage.on && Math.hypot(st.x - q.position.x, st.z - q.position.z) < (j > 1 ? 24 : 60))),
        (f.visible = G < 0 && !k && !race && !stage.on && r.position.distanceToSquared(f.position) > 16),
        o.dome.position.copy(r.position),
        // köprüde ve tepede kameranın dibinde duvar olmaz: yakın sınır uzayınca uzaktakiler titremeden çizilir
        (gt = !k && !F && eyesNow ? 0.045 : r.position.y > 6 ? 0.3 : 0.095) !== r.near && ((r.near = gt), r.updateProjectionMatrix()),
        e.render(i, r),
        street.labels(r, innerWidth, innerHeight, k || G >= 0, wanted(L) ? 66 : 0),
        F && r.clearViewOffset(),
        e.info.render
      );
    },
    resize: P,
    repace,
    renderer: e,
    effect: (n) => street.effect(n, r.position),
    shake: (n) => (shake = Math.min(1.6, shake + n)),
    yaw: () => M,
    /** Yerdeki nokta kameranın baktığı yanda ve kişilerin çizildiği uzaklıkta mı? Kimse göz önünde kaybolmaz. */
    sees(x, z) {
      let dx = x - r.position.x,
        dz = z - r.position.z,
        d = Math.hypot(dx, dz),
        v = r.getWorldDirection(ahead),
        wide = Math.atan(Math.tan((r.fov * Math.PI) / 360) * r.aspect) + 0.25;
      return d < 5 || (d < 62 && Math.abs(wrapAngle(Math.atan2(dx, -dz) - Math.atan2(v.x, -v.z))) < wide);
    },
    roomTalk: rooms.talk,
    talkers: () => street.talkers,
    voicesNear: (m, t) => street.voicesNear(m, t),
    street,
    scene: i,
    camera: r,
  };
}
function showPoster(n, t) {
  let e = document.createElement("dialog");
  e.className = "art";
  let i = new Image();
  ((i.src = n), (i.alt = t));
  let r = document.createElement("button");
  ((r.textContent = "Kapat"),
    e.append(i, r),
    document.body.append(e),
    (e.onclick = () => e.close()),
    (e.onclose = () => e.remove()),
    e.showModal());
}
var ui = (n) => document.getElementById(n),
  y4 = {
    pin: "M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10 M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10",
    refresh: "M20 10A8 8 0 1 0 19 16M20 4V10H14",
    gear: "M9 3H15L16 6L19 6L22 11L20 13L20 16L17 20L14 19L12 22L8 20L7 17L4 17L2 12L4 10L4 7L7 5Z M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12",
    user: "M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7 M4 21Q4 14 12 14T20 21",
    play: "M6 3L21 12L6 21Z",
    users: "M13 7A4 4 0 1 1 5 7A4 4 0 1 1 13 7 M1 21Q1 14 9 14T17 21M17 3Q23 7 17 11M18 15Q23 16 23 21",
    mute: "M2 9H6L11 5V19L6 15H2Z M16 10L21 15M16 15L21 10",
    sound: "M2 9H6L11 5V19L6 15H2Z M15 9Q18 12 15 15 M18 5Q25 12 18 19",
    phone: "M6 2H18V22H6Z M11 18H13",
    eye: "M1.500 12Q6 5 12 5T22.500 12Q18 19 12 19T1.500 12 M15.500 12A3.500 3.500 0 1 1 8.500 12A3.500 3.500 0 1 1 15.500 12",
    camera: "M2 7H7L9 4H15L17 7H22V20H2Z M16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13",
    menu: "M4 6H20M4 12H20M4 18H20",
    gas: "M6 20L10 4H19L15 20Z M11 17L13 7 M14 17L16 7",
    brake:
      "M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12 M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12M3 6Q-1 12 3 18 M21 6Q25 12 21 18",
    right: "M8 4L16 12L8 20",
    left: "M16 4L8 12L16 20",
    fist: "M6 11V7.5A1.6 1.6 0 0 1 9.2 7.500V10M9.200 8V5.800A1.600 1.600 0 0 1 12.400 5.800V10M12.400 7A1.600 1.600 0 0 1 15.600 7V10.500M15.600 8.500A1.500 1.500 0 0 1 18.600 8.500V14Q18.600 20 12.500 20Q6 20 5.200 14.500Q4.600 11 7.500 11H11.500Q13.500 11 13.300 12.800Q13 14.500 10.500 14.300",
    gun: "M3 7H20.500V11.500H12.500L11.500 14.500H8.500L7.500 20H3.500L5 11.500H3ZM12.500 11.500V14.500H9M17 7V5.500",
    aim: "M19 12A7 7 0 1 1 5 12A7 7 0 1 1 19 12M12 1.500V7M12 17V22.500M1.500 12H7M17 12H22.500M12.700 12A.700 .700 0 1 1 11.300 12A.700 .700 0 1 1 12.700 12",
    knife: "M3 21L8.500 15.500M7 12.500L11.500 17M9.500 15L19.500 3Q21.500 9 12.500 16",
    kick: "M8.500 3.500A1.300 1.300 0 1 1 5.900 3.500A1.300 1.300 0 1 1 8.500 3.500M7.500 7.500L9.500 13L15.500 11.500L21 7M9.500 13L8.500 21M7.500 7.500L4 11.500M7.500 7.500L12.500 8.500M19.500 5L22 8.500",
    guard: "M12 3L20 6V12Q19 18 12 21.500Q5 18 4 12V6Z",
    dodge: "M13 4.500A1.500 1.500 0 1 1 10 4.500A1.500 1.500 0 1 1 13 4.500M11 8Q15 11 13 15L16 21M13 15L8 20M11 8L7 12M18 5Q22 9 20 13M21.500 11L20 13.500L17.700 12",
    wave: "M7.500 13V6.500A1.300 1.300 0 0 1 10 6.500V11M10 10.500V4.500A1.300 1.300 0 0 1 12.600 4.500V10.500M12.600 10.500V5.500A1.300 1.300 0 0 1 15.200 5.500V11.500M15.200 11.500V8A1.300 1.300 0 0 1 17.800 8V14Q17.500 21 12.500 21Q9 21 7.500 18L4.500 13.500A1.300 1.300 0 0 1 6.800 12L8 13.800M20 3Q22 5 21.500 7.500",
    horn: "M3 10V14H6L13 18.500V5.500L6 10ZM16.500 8.500Q19 12 16.500 15.500M19.500 6Q23.500 12 19.500 18",
    badge: "M12 2.500L14.900 8.600L21.500 9.500L16.700 14.100L17.900 20.700L12 17.500L6.100 20.700L7.300 14.100L2.500 9.500L9.100 8.600Z",
    heart: "M12 20.500Q2.500 14 3 8.500Q3.500 4.500 7.500 4.500Q10.500 4.500 12 7.500Q13.500 4.500 16.500 4.500Q20.500 4.500 21 8.500Q21.500 14 12 20.500Z",
    front: "M12 20V5M5.500 11L12 4.500L18.500 11",
    run: "M15 3A1 1 0 1 1 13 3A1 1 0 1 1 15 3M6 11L8 7L13 7L17 11L20 10 M13 7L10 14L16 16L17 22M10 14L7 19L2 19",
  },
  ICONS = (n) =>
    '<svg viewBox="0 0 24 24"><path d="' + y4[n] + '" fill="' + (n === "play" || n === "badge" || n === "heart" ? "currentColor" : "none") + '"/></svg>';
document.querySelectorAll("[data-i]").forEach((n) => (n.innerHTML = ICONS(n.dataset.i)));
var toastTimer;
function toast(n, t = 3e3) {
  ((ui("toast").hidden = !1),
    (ui("toast").textContent = n),
    clearTimeout(toastTimer),
    (toastTimer = setTimeout(() => (ui("toast").hidden = !0), t)));
}
function load(n) {
  try {
    return JSON.parse(localStorage.getItem(n));
  } catch {
    return null;
  }
}
function store(n, t) {
  try {
    return (localStorage.setItem(n, JSON.stringify(t)), !0);
  } catch {
    return (toast("Cihaz kaydı yapılamadı"), !1);
  }
}
var randomCode = (n) =>
    Array.from(crypto.getRandomValues(new Uint8Array(n)), (t) => t.toString(16).padStart(2, "0")).join(""),
  prefs = {
    level: 3,
    dayMode: 0,
    sensitivity: 1,
    fps: 60,
    sound: !1,
    coat: 5,
    style: 14,
    helmet: !1,
    name: "",
    ...load("prefs"),
  },
  me = newPlayer(),
  inMenu = !0,
  room = "",
  peers = [],
  goal = 0, // PLACES sırası; −1 hikâye, −2 haritaya konan işaret, −3 bir arkadaş, −4 görev defteri, 9 + n tayfa köşesi
  pin = null, // haritaya konan işaret
  follow = "", // yol gösterilen arkadaş
  routeOn = !1, // yolu sen açtın: vardığında haber verilir
  muted = "", // çizgisi istenmeyen hedef: kapattığın ya da vardığın yer; hedef değişince unutulur
  rideLook = 0,
  camYaw = 0,
  camPitch = 0,
  wasRiding = !1,
  zoom = 1,
  steer = 0,
  view,
  audio,
  engineTick,
  sound,
  joined = !1,
  session = 0,
  race = null,
  ghosts = cleanGhosts(load("ghosts")),
  clockSkew = 0,
  token = load("key") || randomCode(24);
function loadSave() {
  for (let n of ["save", "backup"]) {
    let t = rescue(load(n));
    if (validSave(t)) return (forget(t), t);
  }
}
var worthOf = null,
  worthWas = 0;
/** Arkadaşlarla oynarken para sınırsızdır; tek kişilik kayda dokunmaz. */
function rich() {
  return !!(room && joined && !inMenu);
}
function purse() {
  return (rich() ? "Sınırsız" : me.cash) + " ₺";
}
function persist() {
  if (room && !inMenu && joined) return store("online", me);
  if (!room && !inMenu) {
    let n = load("save");
    return (validSave(n) && store("backup", n), store("save", me));
  }
}
function startAudio() {
  prefs.sound &&
    (audio ||
      ((audio = new (window.AudioContext || window.webkitAudioContext)()),
      (sound = makeSound(audio)),
      (engineTick = makeEngineSound(audio, sound.out))),
    audio.resume().catch(() => {}));
}
prefs.fpsDefault60 || ((prefs.fps = 60), (prefs.fpsDefault60 = !0));
// Yeni sesler bir kez açık gelir; kapatan kapalı kalır.
prefs.soundV2 || ((prefs.sound = !0), (prefs.soundV2 = !0));
// Gün artık kendiliğinden döner: gündüz, akşam, gece. Ayarlardan sabitlenebilir.
prefs.skyV2 || ((prefs.dayMode = 2), (prefs.skyV2 = !0));
// Oyuncunun kendi tipi bir kez seçili gelir; dolaptan değiştirilebilir.
prefs.heroV1 || ((prefs.style = 14), (prefs.coat = 5), (prefs.helmet = !1), (prefs.heroV1 = !0));
// CG artık fabrikadan siyah çıkar; eski kırmızı fabrika boyası bir kez siyaha döner.
if (!prefs.blackCG) {
  for (let n of ["save", "backup", "online"]) {
    let t = load(n);
    t?.fleet?.[1]?.color === "#b32028" && ((t.fleet[1].color = "#17181c"), store(n, t));
  }
  prefs.blackCG = !0;
}
function refreshMenu() {
  skyMode = prefs.dayMode;
  (store("prefs", prefs),
    (ui("nick").textContent = prefs.name || "Karakterim"),
    (ui("who").innerHTML = ICONS("user") + "Karakter · " + (prefs.style === KUBRA_STYLE ? "Kübra" : prefs.style === HERO_STYLE ? "Kıvırcık" : "Tip " + (prefs.style + 1))),
    (ui("play").innerHTML = ICONS("play") + (loadSave() ? "Devam et" : "Oyuna başla")),
    menuTale(),
    (document.querySelector(".sound").innerHTML = ICONS(prefs.sound ? "sound" : "mute")),
    (me.coat = prefs.coat),
    (me.style = prefs.style),
    (me.helmet = prefs.helmet),
    inMenu && ({ wear: me.wear, dolap: me.dolap } = loadSave() || {}),
    view?.resize(prefs.level));
}
/** Ana menüde hikâyenin neresinde olduğumuz. */
function menuTale() {
  let s = loadSave(),
    e = ui("taleLine");
  if ((e.hidden = !s || prefs.style === KUBRA_STYLE)) return;
  let q = taleOf(s);
  e.textContent = "Hikâye · " + (q.c >= LAST ? "Kızıl 07 tamamlandı" : chapterNo(q, q.c) + ". bölüm: " + CHAPTERS[q.c].name);
}
function resetInput() {
  steer = 0;
  controls?.reset();
}
var preview = null,
  /** Yalnızca telefon başka uygulamaya geçince: dönünce açılan menü kapanana kadar oyun bekler. */
  frozen = !1;
function closeSheet() {
  frozen = !1;
  (preview && ((preview = null), ui("modal").classList.remove("fitting"), (ui("menu").style.visibility = "")),
    (ui("modal").hidden = !0),
    resetInput());
}
function openSheet(n) {
  frozen = !1;
  (resetInput(), (ui("modal").hidden = !1));
  let t = ui("sheet");
  t.replaceChildren();
  let e = (o, a = "", l = t) => {
    let c = document.createElement(o);
    return ((c.textContent = a), l.append(c), c);
  };
  function i() {
    let o = e("div");
    return ((o.className = "row"), o);
  }
  function r(o, a, l = "", c = t) {
    let h = e("button", o, c);
    return ((h.className = l), (h.onclick = a), h);
  }
  let s = i();
  s.classList.add("head");
  return (
    e("h2", n, s),
    (r("×", closeSheet, "round", s).ariaLabel = "Kapat"),
    {
      row: i,
      btn: r,
      p: (o) => e("p", o),
      input: (o, a) => {
        let l = e("input");
        return ((l.value = o), (l.placeholder = a), (l.ariaLabel = a), (l.autocomplete = "off"), l);
      },
    }
  );
}
const coatItem = (c) => WEAR.findIndex((w) => w[1] === 4 && w[3] === c), // rengin dolaptaki sırası
  coatName = (c) => ["Yeşil", "Hardal", "Bordo", "Mavi", "Krem", "Siyah"][c] || WEAR[coatItem(c)][0].split(" ")[0];
const NAME_MAX = 100;
const fullName = (v) => (typeof v == "string" && v.slice(0, NAME_MAX).trim()) || "Oyuncu";
/** Dar yerlerde (baş üstü, harita, bildirim) uzun adın kısası; tamamı listede ve profilde yazar */
const shortName = (v) => ([...v].length > 20 ? [...v].slice(0, 19).join("").trimEnd() + "…" : v);
function characterSheet(n) {
  let { btn: t, p: e, input: i, row: r } = openSheet("Karakterim"),
    s = i(prefs.name, "Takma ad");
  ((s.maxLength = NAME_MAX),
    (preview = { style: prefs.style, coat: prefs.coat, helmet: prefs.helmet, yaw: 2.82, wear: me.wear }),
    ui("modal").classList.add("fitting"),
    (ui("menu").style.visibility = "hidden"));
  let who = r();
  who.classList.add("who");
  for (let [d, M] of [["Kıvırcık", HERO_STYLE], ["Kübra", KUBRA_STYLE]]) t(d, () => c(M - preview.style), "", who);
  let o = r();
  o.classList.add("portraits");
  let a = [5, 2, 0, 3, 4, 1].map((d, M) => {
      let y = t(
        "",
        () => {
          (c(M - preview.style), x.children[d].click(), (preview.helmet = !1), g());
        },
        "portrait",
        o,
      );
      return (
        (y.ariaLabel = "Portre " + (M + 1)),
        (y.style.backgroundImage = "url(resim/portreler.webp)"),
        (y.style.backgroundPosition = (M % 3) * 50 + "% " + (M < 3 ? 0 : 100) + "%"),
        y
      );
    }),
    l = r();
  function c(d) {
    ((preview.style = (preview.style + d + STYLES) % STYLES),
      a.forEach((M, y) => M.setAttribute("aria-pressed", y === preview.style)),
      (h.textContent = preview.style === HERO_STYLE ? "Kıvırcık" : preview.style === KUBRA_STYLE ? "Kübra" : "Tip " + (preview.style + 1) + " / " + STYLES),
      [...who.children].forEach((y, M) => y.setAttribute("aria-pressed", preview.style === [HERO_STYLE, KUBRA_STYLE][M])),
      (lastDraw = -1e3));
  }
  t("‹", () => c(-1), "prev", l);
  let h = t("", () => c(1), "look", l);
  (t("›", () => c(1), "next", l), c(0));
  let u = r(),
    f = t(
      "Yürü",
      () => {
        ((preview.pace = preview.pace === 1.5 ? 6 : preview.pace ? 0 : 1.5),
          (f.textContent = preview.pace === 1.5 ? "Koş" : preview.pace ? "Yüz" : "Yürü"),
          (lastDraw = -1e3));
      },
      "motion",
      u,
    );
  (t(
    "Döndür",
    () => {
      ((preview.yaw += Math.PI / 4), (lastDraw = -1e3));
    },
    "",
    u,
  ),
    t("Çizim", () => showPoster("resim/cizim.webp", "Ana karakterin üç açıdan görünüşü"), "", u));
  let p = t(
    "",
    () => {
      ((preview.helmet = !preview.helmet), g());
    },
    "",
    u,
  );
  function g() {
    p.textContent = preview.helmet ? "Kask açık" : "Kask kapalı";
  }
  g();
  let x = r(),
    m = prefs.coat;
  (COATS.forEach((d, M) => {
    if (M > 5 && M !== m && !owns(me, coatItem(M))) return; // Nermin Butik’ten alınmayan renk
    let y = t(
      "",
      () => {
        ((m = M),
          [...x.children].forEach((_) => _.classList.toggle("on", _ === y)),
          (preview.coat = M),
          (lastDraw = -1e3));
      },
      "swatch" + (m === M ? " on" : ""),
      x,
    );
    ((y.style.background = d), (y.ariaLabel = coatName(M)));
  }),
    t(
      "Kaydet",
      () => {
        ((prefs.name = s.value.trim() || "Efe"),
          (prefs.coat = m),
          (prefs.style = preview.style),
          (prefs.helmet = preview.helmet),
          refreshMenu(),
          closeSheet(),
          n?.());
      },
      "primary",
    ));
}
function settingsSheet() {
  let kit = openSheet("Ayarlar"),
    { btn: n, p: t } = kit;
  room && joined ? (t("Oda kodun · " + (peers.length + 1) + " kişi odada"), roomShare(kit)) : n("Arkadaşlarla oyna", () => ui("online").click());
  (n("Butonları düzenle", () =>
    arrangeControls(
      prefs,
      inMenu || me.ride,
      (e) => (store("prefs", { ...prefs, layouts: e }) ? ((prefs.layouts = e), !0) : !1),
      (e) => {
        (applyLayout(prefs, me.ride, !0), settingsSheet(), e && toast("Düzen kaydedildi", 1200));
      },
    ),
  ),
    t("Yaya ve sürüş arasında geçiş yap. Düğmeyi sürükle, boyutunu − ve + ile değiştir."),
    n("Kaydını yedekle", backupSheet),
    n("Görüntü · " + ["Düşük", "Orta", "Yüksek", "Otomatik"][prefs.level], () => {
      ((prefs.level = (prefs.level + 1) % 4), refreshMenu(), settingsSheet());
    }),
    n("Gökyüzü · " + ["Gündüz", "Gece", "24 dk döngü"][prefs.dayMode], () => {
      ((prefs.dayMode = (prefs.dayMode + 1) % 3), refreshMenu(), settingsSheet());
    }),
    n("Hava · " + ["Değişken", "Hep açık", "Hep yağmurlu"][prefs.weather || 0], () => {
      ((prefs.weather = ((prefs.weather || 0) + 1) % 3), refreshMenu(), settingsSheet());
    }),
    n("Kare sınırı · " + (prefs.fps === 30 ? "30 · serin, az pil" : "60 · akıcı"), () => {
      ((prefs.fps = prefs.fps === 30 ? 60 : 30), refreshMenu(), settingsSheet());
    }),
    n("Direksiyon · %" + Math.round(prefs.sensitivity * 100), () => {
      ((prefs.sensitivity = prefs.sensitivity >= 1.2 ? 0.7 : Math.round((prefs.sensitivity + 0.1) * 10) / 10),
        refreshMenu(),
        settingsSheet());
    }),
    n("Kamera · " + (prefs.chase ? "Arkadan takip" : "Çevirdiğim yerde kalsın"), () => {
      ((prefs.chase = !prefs.chase), refreshMenu(), settingsSheet());
    }),
    n("Bakış · " + (prefs.goz ? "Kendi gözünden" : "Arkadan"), () => {
      ((prefs.goz = !prefs.goz), refreshMenu(), settingsSheet());
    }),
    n("Yol puanı · " + (prefs.noScore ? "Kapalı" : "Açık"), () => {
      ((prefs.noScore = !prefs.noScore), refreshMenu(), settingsSheet());
    }),
    n("Yürüme çubuğu · " + (prefs.floatPad ? "Oynak" : "Sabit"), () => {
      ((prefs.floatPad = !prefs.floatPad), refreshMenu(), settingsSheet());
    }),
    n("Sürüşte dönüş · " + (prefs.stickDrive ? "Çubuk" : "Sol ve sağ tuşları"), () => {
      ((prefs.stickDrive = !prefs.stickDrive), refreshMenu(), settingsSheet());
    }),
    n("Kan · " + (prefs.noBlood ? "Kapalı" : "Açık"), () => {
      ((prefs.noBlood = !prefs.noBlood), refreshMenu(), settingsSheet());
    }),
    n("Görüş konileri · " + (prefs.cones ? "Açık" : "Kapalı"), () => {
      ((prefs.cones = !prefs.cones), refreshMenu(), settingsSheet());
    }),
    n("Ses · " + (prefs.sound ? "Açık" : "Kapalı"), () => {
      ((prefs.sound = !prefs.sound), startAudio(), refreshMenu(), settingsSheet());
    }),
    n("Konuşmalar · " + (prefs.mute ? "Yalnızca yazı" : "Sesli"), () => {
      ((prefs.mute = !prefs.mute), prefs.mute && sound?.voices.silence(), refreshMenu(), settingsSheet());
    }),
    t(
      "Görüş konileri kimin nereye baktığını yerde gösterir: beyaz seni bilmiyor, sarı bir şey sezdi, kırmızı seni görüyor, turuncu arıyor. Yeşil halka siper, sarı halka sesin gittiği yer. Sabit çubuk yerinden oynamaz; oynak çubuk sol tarafta parmağını nereye koyarsan oraya gelir. Yürüyüş her zaman kameranın baktığı yöne göredir. Ekranın sağını sürükleyerek etrafa bak. Koşu tuşuna kısa dokunursan koşu açık kalır, basılı tutarsan bırakana kadar koşarsın. Sürüşte sol ve sağ tuşları arasında parmağını kaldırmadan kayabilirsin. Gazı azaltmak için parmağını aşağı kaydır. Geri gitmek için durduktan sonra freni bırakıp tekrar bas. CG’de Tek teker tuşunu basılı tutunca gaz otomatik verilir. Konuşma sesleri yapay zekâ ile üretildi.",
    ));
}
/** Yedeğe giren her şey: iki kayıt, ad ve görünüş. Yarış hayaletleri büyük olduğu için girmez. */
function backupOf() {
  inMenu || persist();
  let { name, coat, style, helmet } = prefs;
  return { v: 1, t: Date.now(), save: loadSave() ? load("save") : null, online: load("online"), prefs: { name, coat, style, helmet } };
}
/** Yedekteki geçerli kayıtlar; hiçbiri geçerli değilse null */
function readBackup(d) {
  let fit = (q) => (q && typeof q === "object" && ((q = rescue(q)), validSave(q)) ? q : null),
    o = {};
  try {
    for (let k of ["save", "online"]) o[k] = fit(d?.[k]);
  } catch {
    return null;
  }
  return o.save || o.online ? { ...o, t: Number.isFinite(d.t) ? d.t : 0, prefs: d.prefs && typeof d.prefs === "object" ? d.prefs : {} } : null;
}
var saveLine = (n) => {
  let q = n.tale ? taleOf(n) : null;
  return n.cash + n.bank + " ₺ · " + Object.keys(n.fleet).length + " araç" + (q?.c ? " · hikâye " + (q.c >= LAST ? "bitti" : chapterNo(q, q.c) + ". bölüm") : "");
};
function backupSheet() {
  let { btn, p, input, row } = openSheet("Kaydını yedekle"),
    data = backupOf();
  p("Kaydın yalnızca bu telefonun tarayıcısında durur. Tarayıcı verisi silinirse gider; ara sıra yedeğini al.");
  if (data.save || validSave(data.online)) {
    data.save && p("Şimdiki kaydın: " + saveLine(data.save));
    let field = input("Yedek hazırlanıyor…", "Yedek kodun"),
      two = row();
    field.readOnly = !0;
    let copy = btn("Kodu kopyala", () => copyText(field.value, "Yedek kopyalandı. Notlarına ya da kendine mesaj olarak yapıştır.", field), "primary", two),
      file = btn("Dosya olarak kaydet", () => saveBackup(field.value), "", two);
    copy.disabled = file.disabled = !0;
    file.hidden = onClaude(); // orada dosya indirilemez
    packBackup(data).then((code) => ((field.value = code), (copy.disabled = file.disabled = !1)), () => (field.value = "Yedek hazırlanamadı"));
  } else p("Henüz yedeklenecek bir kaydın yok.");
  if (!inMenu) return void p("Yedeği geri yüklemek için ana menüye dön, oradan Ayarlar’a gir.");
  p("Yedeği geri yükle");
  let code = input("", "Yedek kodunu buraya yapıştır"),
    two = row(),
    pick = document.createElement("input"),
    look = async (text) => {
      let d = readBackup(await openBackup(text));
      d ? restoreSheet(d) : toast("Bu bir yedek değil ya da eksik kopyalanmış", 3500);
    };
  ((pick.type = "file"), (pick.accept = ".txt,text/plain"), (pick.hidden = !0), ui("sheet").append(pick));
  pick.onchange = () => pick.files[0] && (pick.files[0].size > 4e5 ? toast("Bu bir yedek değil") : pick.files[0].text().then(look));
  (btn("Koddan yükle", () => look(code.value), "", two), btn("Dosyadan yükle", () => pick.click(), "", two));
  let old = load("onceki");
  old && readBackup(old) && btn("Son geri yüklemeyi geri al", () => restoreSheet(readBackup(old)));
}
async function saveBackup(code) {
  let day = new Date().toLocaleDateString("sv"),
    file = new File([code], "mahalle-life-yedek-" + day + ".txt", { type: "text/plain" });
  if (navigator.canShare?.({ files: [file] }))
    try {
      return await navigator.share({ files: [file] });
    } catch (e) {
      if (e?.name === "AbortError") return;
    }
  let a = document.createElement("a");
  ((a.href = URL.createObjectURL(file)), (a.download = file.name), a.click(), setTimeout(() => URL.revokeObjectURL(a.href), 2e4), toast("Yedek dosyası indirildi"));
}
function restoreSheet(d) {
  let { btn, p } = openSheet("Yedeği geri yükle"),
    now = loadSave();
  (d.t && p("Yedeğin tarihi: " + new Date(d.t).toLocaleString("tr", { dateStyle: "long", timeStyle: "short" })),
    d.save && p("Yedekteki kayıt: " + saveLine(d.save)),
    now && p("Şimdiki kayıt: " + saveLine(now)),
    p("Yedek, şimdiki kaydın yerine geçer. Pişman olursan aynı ekrandan geri alabilirsin."));
  btn(
    "Geri yükle",
    () => {
      if (!store("onceki", backupOf())) return;
      for (let k of ["save", "online"]) d[k] && store(k, d[k]);
      let q = d.prefs;
      (typeof q.name === "string" && q.name.trim() && (prefs.name = fullName(q.name)),
        Number.isInteger(q.style) && q.style >= 0 && q.style <= 15 && (prefs.style = q.style),
        COATS[q.coat] && (prefs.coat = q.coat),
        typeof q.helmet === "boolean" && (prefs.helmet = q.helmet),
        refreshMenu(),
        closeSheet(),
        toast("Kaydın geri yüklendi", 3e3));
    },
    "primary",
  );
  btn("Vazgeç", backupSheet);
}
function enterWorld() {
  ((inMenu = !1),
    (ui("menu").hidden = !0),
    (ui("hud").hidden = !1),
    // Efe 6 herkesin cebinde; Poyraz 12 Kartal Silah'ta satılır
    (me.arsenal = (me.arsenal || 0) | 1),
    me.arsenal & (1 << (me.gun || 0)) || (me.gun = 0),
    returnCar(me),
    resetTale(tellable(me, room) ? me : null),
    (dark = tellable(me, room) && taleNight(me)),
    (hum.length = 0),
    (goal = me.gv ? -4 : me.job || (taleGoal() ? -1 : me.xp && !ownRide(me) ? 3 : 0)),
    closeSheet(),
    startAudio(),
    (rideLook = 0),
    (camYaw = me.a),
    (camPitch = 0),
    (wasRiding = me.ride),
    (zoom = 1),
    toast(
      me.job
        ? "Haritadaki mavi yolu izle"
        : goal === -1
          ? "Hikâye · " + aim().name
        : canTakeJob(me)
          ? "Kurye işine başlamak için “Paket al”a dokun."
          : goal === 0
            ? "Sarı halkaya git, içeri gir ve kasadan paketi al"
            : "Haritadan hedef seç",
    ));
}
function startSolo() {
  ((me = loadSave() || newPlayer()),
    stopVehicle(me),
    (me.coat = prefs.coat),
    (me.style = prefs.style),
    (me.helmet = prefs.helmet),
    enterWorld(),
    persist(),
    navigator.storage?.persist?.().catch(() => {})); // tarayıcıdan kaydı kendiliğinden silmemesi istenir
}
function toMenu() {
  (range && ui("quitRange").click(),
    stage.abort(),
    stage.quiet(),
    persist(),
    (dark = !1),
    endRace(""),
    session++,
    net?.leave().catch(() => {}),
    (net = null),
    (lastSent = ""),
    (room = ""),
    (peers = []),
    (joined = !1),
    (inMenu = !0),
    (ui("hud").hidden = !0),
    (ui("menu").hidden = !1),
    (me = newPlayer()),
    (shownCash = -1),
    closeSheet(),
    refreshMenu());
}
const GAME_URL = "https://claude.ai/artifact/UbmsFARupCSpd4Adh7byHn",
  // Oyunun hesap istemeyen kopyası: arkadaşlar burada buluşur.
  WEB_URL = "https://cigdemeren777-design.github.io/mahalle-life/",
  // claude.ai dışında açıldıysa oda, telefonları doğrudan bağlayan peernet.js ile kurulur; davet de bu adresi gösterir.
  onClaude = () => !!window.claude?.use,
  /** Bu sayfadaki oyunun sürümü; yazısı index.html'in altındadır */
  VERSION = versionIn(document.getElementById("menu").textContent),
  gameLink = () => (onClaude() || !/^http/.test(location.protocol) ? GAME_URL : location.origin + location.pathname),
  roomService = () => (onClaude() ? window.claude.use("room") : import("./peernet.js").catch(() => Promise.reject({ code: "outside" }))),
  ACCESS_HELP = [
    "1. Oyunun sahibi oyun sayfasındaki Paylaş menüsünden arkadaşının e-postasını ekler.",
    "2. Arkadaşın o e-postayla Claude’a giriş yapar.",
    "3. Davet bağlantısını açar ve “Odaya katıl”a basar.",
  ];
async function copyText(text, done, field) {
  try {
    (await navigator.clipboard.writeText(text), toast(done));
  } catch {
    (field?.select(), toast("Kopyalanamadı. Yazıyı basılı tutup kopyala.", 4e3));
  }
}
/** Davet yazısı ve WhatsApp adresi. */
var inviteText = (code, link) => "Mahalle Life’ta odama gel! Oda kodu: " + code + "\n" + link,
  whatsapp = (code, link) => "https://wa.me/?text=" + encodeURIComponent(inviteText(code, link));
/** Telefonun paylaş menüsünü açar; menü yoksa bağlantıyı kopyalar. */
async function shareLink(code, link, field) {
  try {
    return await navigator.share({ title: "Mahalle Life", text: "Mahalle Life’ta odama gel! Oda kodu: " + code, url: link });
  } catch (e) {
    if (e?.name === "AbortError") return; // menüyü kendisi kapattı
  }
  copyText(link, "Davet linki kopyalandı. Arkadaşına yapıştırıp gönder.", field);
}
/** Pencereye başka sayfaya giden düğme ekler. */
function sheetLink(text, cls, parent = ui("sheet")) {
  let a = document.createElement("a");
  ((a.className = "share " + cls), (a.target = "_blank"), (a.rel = "noopener"), (a.textContent = text), parent.append(a));
  return a;
}
/** Odanın kodu ve paylaşma düğmeleri; davet, ayarlar ve oyun menüsü aynı parçayı kullanır. */
function roomShare({ btn, input, row }) {
  let code = room,
    link = gameLink() + "#oda-" + code.toLowerCase(),
    big = document.createElement("output");
  ui("toast").hidden = !0; // eski yazı kodun üstünü kapatmasın
  ((big.className = "roomcode"), (big.ariaLabel = "Oda kodu"), (big.textContent = code), ui("sheet").append(big));
  let field = input(link, "Davet bağlantısı");
  field.readOnly = !0;
  !onClaude() && navigator.share && btn("Davet linkini paylaş", () => shareLink(code, link, field), "primary");
  let two = row();
  (btn("Kodu kopyala", () => copyText(code, "Oda kodu kopyalandı"), "", two),
    btn("Linki kopyala", () => copyText(link, "Davet linki kopyalandı", field), "", two));
  sheetLink("WhatsApp’tan gönder", "").href = whatsapp(code, link);
}
function inviteSheet() {
  let k = openSheet("Arkadaşını davet et");
  (k.p("Oda kodu · " + (peers.length ? peers.length + 1 + " kişi odada" : "şu an odada yalnızsın")), roomShare(k));
  if (onClaude()) {
    k.p("Önemli: kod ya da bağlantı tek başına yetmez. Claude, odaya yalnızca e-postayla davet edilenleri alır:");
    ACCESS_HELP.forEach((x) => k.p(x));
  } else k.p("Arkadaşın bağlantıyı açıp “Odaya katıl”a bassın ya da oyunda bu kodu yazsın. Hesap gerekmez. Sen oyundayken girsin.");
  k.btn("Oyuna dön", closeSheet, "primary");
}
/** Yazılan koddan ya da yapıştırılan davet bağlantısından oda kodunu çıkarır. */
function codeOf(text) {
  let m = /#oda-([a-z0-9]{4,32})/i.exec(text),
    c = (m ? m[1] : text.replace(/[\s-]/g, "")).toUpperCase();
  return /^[A-Z0-9]{4,32}$/.test(c) ? c : "";
}
function enterRoom(code) {
  if (!store("key", token)) return;
  let alone = !inMenu && !room;
  inMenu || toMenu(); // önceki oyun kaydedilir, eski odadan çıkılır
  (closeSheet(),
    (room = code),
    (joined = !1),
    toast("Odaya bağlanılıyor…", 6e4),
    joinRoom(++session, alone));
}
/** claude.ai’deyken arkadaşla oynama: oda, hesap istemeyen web adresinde açılır; kod ve bağlantı orada da aynıdır. */
function webSheet() {
  let { btn, input, p, row } = openSheet("Arkadaşlarla oyna"),
    asked = hashRoom(),
    link = (c) => WEB_URL + "#oda-" + c.toLowerCase();
  p(asked ? "Bir odaya davet edildin. Oda kodu: " + asked : "Oda, oyunun web sayfasında açılır. Hesap gerekmez.");
  // Paylaşılan ya da açılan son oda alanda durur: davet ile girilen oda hep aynı olsun.
  let field = input(asked || load("davet") || "", "Oda kodu ya da davet linki"),
    two = row(),
    join = sheetLink("Odaya katıl", asked ? "go" : "plain", two),
    fresh = sheetLink("Yeni oda oluştur", asked ? "plain" : "go", two),
    wa = sheetLink("Davet linkini WhatsApp’ta paylaş", ""),
    next = randomCode(3).toUpperCase(),
    // Alandaki oda; alan boşsa yeni oda alana yazılır.
    mine = () => codeOf(field.value) || next,
    use = (c) => {
      ((field.value = c), store("davet", c), c === next && (next = randomCode(3).toUpperCase()), aim());
    },
    aim = () => {
      let c = codeOf(field.value);
      c ? (join.href = link(c)) : join.removeAttribute("href");
      fresh.href = link(next);
      wa.href = whatsapp(mine(), link(mine()));
    };
  field.maxLength = 300;
  field.oninput = aim;
  join.onclick = () => (join.hasAttribute("href") ? store("davet", codeOf(field.value)) : toast("Kod en az 4 harf veya rakam olmalı"));
  // Adres dokunuş anında belirlenir; alan, sayfa açıldıktan sonra yenilenir.
  fresh.onclick = () => {
    let c = next;
    ((fresh.href = link(c)), setTimeout(use, 0, c));
  };
  wa.onclick = () => {
    let c = mine();
    ((wa.href = whatsapp(c, link(c))), setTimeout(use, 0, c), toast("Gönderdikten sonra sen de “Odaya katıl”a bas", 6e3));
  };
  aim();
  btn("Davet linkini kopyala", () => {
    use(mine());
    let url = link(field.value);
    // Kopyalama engelliyse link alana yazılır ve seçilir; alan linki de kod sayar.
    copyText(url, "Link kopyalandı. Arkadaşına gönder, sonra “Odaya katıl”a bas.", { select: () => ((field.value = url), field.select()) });
  });
  p("Web sayfasındaki kaydın buradakinden ayrıdır.");
  btn("Claude davetiyle oyna", () => onlineSheet(!0));
}
function onlineSheet(invited) {
  if (WEB_URL && onClaude() && invited !== !0) return webSheet();
  let { btn: n, input: t, p: e } = openSheet("Arkadaşlarla oyna"),
    asked = hashRoom(),
    i = asked || load("room") || "";
  e(asked ? "Oda kodu: " + asked + ". Girince arkadaşınla aynı mahallede olursun." : "Arkadaşının kodunu yaz ya da kendi odanı kur. Çevrim içi kaydın tek kişilik kayıttan ayrıdır.");
  let r = t(i, "Oda kodu ya da davet bağlantısı");
  r.maxLength = 300;
  (n(
    "Odaya katıl",
    () => {
      let c = codeOf(r.value);
      c ? enterRoom(c) : toast("Kod en az 4 harf veya rakam olmalı");
    },
    i ? "primary" : "",
  ),
    n("Yeni oda oluştur", () => enterRoom(randomCode(3).toUpperCase()), i ? "" : "primary"));
}
/** Odaya girilemeyince ne olduğunu ve ne yapılacağını anlatır. */
function roomErrorSheet(why, code, alone) {
  let k = openSheet(why === "full" ? "Oda dolu" : "Odaya girilemedi");
  if (why === "outside") {
    k.p("Çevrim içi oyun yalnızca oyunun claude.ai sayfasında çalışır. Bu bağlantıyı aç:");
    k.input(GAME_URL + "#oda-" + code.toLowerCase(), "Oyun bağlantısı").readOnly = !0;
  } else if (why === "full") k.p("Bir odada en fazla 8 kişi oynayabilir. Yeni bir oda açın.");
  else if (why === "access") {
    k.p("Kod yanlış değil. Bu hesap çevrim içi oyuna davetli görünmüyor ya da Claude’a giriş yapılmamış. Oyunu açabilmek odaya girmeye yetmiyor.");
    ACCESS_HELP.forEach((x) => k.p(x));
    k.btn("Sayfayı yenile ve tekrar dene", () => location.reload(), "primary");
  } else if (why === "blind") {
    k.p("Oda bulundu ama arkadaşının telefonuna ulaşılamadı. Oyun onda açık ve ekranda olmalı.");
    k.p("Yine olmazsa ikiniz de aynı Wi-Fi’a bağlanın; bazı mobil hatlar telefonların doğrudan bağlanmasına izin vermiyor.");
  } else k.p("Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.");
  ((why === "net" || why === "blind") && k.btn("Tekrar dene", () => enterRoom(code), "primary"),
    why === "full" && k.btn("Yeni oda oluştur", () => enterRoom(randomCode(3).toUpperCase()), "primary"),
    k.btn(alone ? "Tek başıma devam et" : "Kapat", () => (closeSheet(), alone && startSolo())));
}
var GOALS = [
    ["İlk paketini teslim et", 40, (q) => q.xp > 0],
    ["Çınar Market’te yemek ye", 30, (q) => q.ate],
    ["Bir paketi süresi dolmadan teslim et", 60, (q) => q.fast > 0],
    ["Kendi aracını satın al", 80, (q) => Object.keys(q.fleet).length > 0],
    ["Arenada bir tur kazan", 60, (q) => q.wins > 0],
    ["Bir tayfanın dostu ol (itibar 2)", 80, (q) => q.rep?.some((v) => v > 1)],
    ["5 paket teslim et", 100, (q) => q.xp > 4],
    ["Aracına performans kiti tak", 80, (q) => Object.values(q.fleet).some((v) => v?.kit)],
    ["Efe 1.6 satın al", 160, (q) => q.fleet[2]],
    ["20 paket teslim et", 400, (q) => q.xp > 19],
    ["Bir kavgada rakibini yere ser", 40, (q) => q.downs > 0],
    ["Gelen yumruğu savuştur", 40, (q) => q.dodges > 0],
    ["Bir tayfayı tek başına dağıt", 120, (q) => q.crewWins > 0],
    ["Giden araçtan atla", 100, (q) => q.rolls > 0],
    ["Beş kişiye selam ver", 40, (q) => q.hellos > 4],
    ["Bir yarışta madalya kazan", 60, (q) => q.medals?.some((v) => v > 0)],
    ["Üç parkurda da altın al", 600, (q) => q.medals?.filter((v) => v > 2).length > 2],
    ["Lunaparkta dönme dolaba bin", 40, (q) => q.wheel],
    ["Düğün salonunun önünde halaya katıl", 40, (q) => q.danced],
    ["Okul bahçesinde üç gol at", 60, (q) => q.golls > 2],
    ["Marketi soyup izini kaybettir", 80, (q) => q.robs?.[0] > 0],
    ["Zeytin Bank’ın kasasını soy", 240, (q) => q.robs?.[1] > 0],
    ["Bir villayı kimseyi uyandırmadan soy", 160, (q) => q.robs?.[3] > 0],
    ["Köstebek’e 3000 ₺’lik mal sat", 200, (q) => q.sold >= 3000],
    ["Nermin Butik’ten bir şey al", 40, (q) => q.dolap > 0],
    ["Bir esnafla dostluğu 6’ya çıkar", 100, (q) => Object.values(q.dost || {}).some((v) => v > 5)],
    ["Kendi evini al", 200, (q) => q.ev > 0],
    ["Tayfana bir köşe kazandır", 100, (q) => q.kazanc > 0],
    ["Takside 5 müşteri taşı", 100, (q) => q.yolcu > 4],
    ["Bir müşteriden beş yıldız al", 60, (q) => q.bes > 0],
  ],
  goalDue = 0,
  saidBy = new Map(),
  WORDS = TALK.oyuncu[1];
/** Oyuncunun hızlı mesajı: başının üstünde yazar ve kendi sesiyle duyulur. */
/** Konuşanın ağzı ne kadar açık (0–1): sesi duyuluyorsa sesine göre, duyulmuyorsa kendiliğinden kıpırdar. */
function mouthOf(key) {
  let k = prefs.sound && !prefs.mute && sound ? sound.voices.mouth(key) : -1,
    t = performance.now() / 1e3 + key.length * 1.7 + key.charCodeAt(key.length - 1);
  return k < 0 ? Math.max(0, Math.sin(t * 15) * 0.55 + 0.35 * Math.sin(t * 6.1)) : k;
}
function playerSays(key, style, i) {
  const said = lineOf("oyuncu", i);
  chat.set(key, { say: said, t: holdFor(heroVoice(style), said, 170) });
}
function rankName() {
  return me.xp < 5 ? "Çırak" : me.xp < 15 ? "Kurye" : me.xp < 40 ? "Usta kurye" : "Efsane";
}
function checkGoals(n) {
  let i = GOALS.findIndex((g, k) => !((me.goals >> k) & 1) && g[2](me));
  if (i < 0) return void (goalDue = 0);
  if (!goalDue) return void (goalDue = n + 2200);
  if (n < goalDue) return;
  ((goalDue = 0),
    (me.goals |= 1 << i),
    (me.cash += GOALS[i][1]),
    persist(),
    sound?.play({ k: "win" }),
    toast("Başarı · " + GOALS[i][0] + " +" + GOALS[i][1] + " ₺", 4e3));
}
function goalsSheet() {
  let { p: t, btn: n } = openSheet("Başarılar · " + rankName());
  me.rek && t("Yol rekoru · " + [me.rek.p && me.rek.p.toLocaleString("tr") + " puan", me.rek.k && "kombo x" + me.rek.k, me.rek.m && "tek teker " + me.rek.m + " m", me.rek.d && me.rek.d + "°"].filter(Boolean).join(" · "));
  (GOALS.forEach((g, i) => t(((me.goals >> i) & 1 ? "✓ " : "○ ") + g[0] + " · " + g[1] + " ₺")),
    n("Kapat", closeSheet, "primary"));
}
function talkSheet() {
  let { btn: n } = openSheet("Hızlı mesaj");
  WORDS.forEach((w, i) =>
    n(w, () => {
      ((me.say = i), (me.sayN = ((me.sayN || 0) % 1e6) + 1), closeSheet(), toast("Sen: " + w, 2500), playerSays("me", me.style, i));
    }),
  );
}
function hearPeers(o, first) {
  let live = new Set();
  for (let p of o) {
    live.add(p.tag);
    let k = saidBy.get(p.tag);
    (k === void 0
      ? first || toast(p.name + " mahalleye geldi", 3e3)
      : p.sayN !== k && p.sayN && (toast(p.name + ": " + WORDS[p.say], 4e3), playerSays("o" + p.tag, p.style, p.say)),
      saidBy.set(p.tag, p.sayN));
  }
  for (let k of [...saidBy.keys()]) live.has(k) || saidBy.delete(k);
}
var net = null,
  lastSent = "",
  lastSendAt = 0,
  seenPeers = null,
  firstPeers = !1,
  hashRoom = () => /^#oda-([a-z0-9]{4,32})$/i.exec(location.hash)?.[1].toUpperCase();
function safePeer(q) {
  let d = q.presence?.s;
  if (!d || typeof d != "object") return null;
  let f = (v, m, k = 0) => (Number.isFinite(v) ? Math.max(-m, Math.min(m, v)) : k),
    g = (v, m) => (Number.isInteger(v) && v >= 0 && v <= m ? v : 0),
    t = (v) => (typeof v == "string" ? v.slice(0, 40) : ""),
    w = (v) =>
      v && typeof v == "object"
        ? { x: f(v.x, 220), z: f(v.z, MAP_END + 30), a: f(v.a, 1e4), ...(v.car === !0 ? { car: !0 } : {}), ...(v.tip === 1 || v.tip === -1 ? { tip: v.tip } : {}) }
        : void 0,
    o = {
      tag: q.peer,
      sv: versionIn("v" + t(d.sv)), // oynadığı sürüm; söylemiyorsa 0.47.0'dan eskidir
      fleet: {},
      x: f(d.x, 220),
      z: f(d.z, MAP_END + 30),
      a: f(d.a, 1e4),
      v: f(d.v, 80),
      ride: d.ride === !0,
      b: g(d.b, VEHICLES.length - 1),
      job: g(d.job, PLACES.length - 1),
      last: g(d.last, PLACES.length - 1),
      recent: f(d.recent, 600),
      coat: g(d.coat, COATS.length - 1),
      wear: readWear(d.wear),
      ev: g(d.ev, 3),
      fare: g(d.fare, 999),
      style: g(d.style, 15),
      dance: d.dance === !0,
      sit: g(d.sit, SEATS.length),
      mod: readLook(d.mod),
      nos: d.nos === 1 ? 1 : 0,
      helmet: d.helmet === !0,
      kit: d.kit === !0,
      braking: d.braking === !0,
      name: shortName(fullName(d.name)),
      full: fullName(d.name),
      say: g(d.say, 5),
      sayN: g(d.sayN, 1e6 + 1),
      side: f(d.side, 1),
      forward: f(d.forward, 1),
      lean: f(d.lean, 1),
      lift: f(d.lift, 1),
      pitch: f(d.pitch, 1),
      turn: f(d.turn, 2),
      yaw: f(d.yaw, 3),
      color: /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : VEHICLES[g(d.b, VEHICLES.length - 1)].color,
    };
  if (Array.isArray(d.rb)) o.rb = RACES.map((_, i) => g(d.rb[i], 99999));
  if (typeof d.seat == "string" && d.seat && !o.ride) o.seat = d.seat.slice(0, 80);
  if (d.pr) o.pr = readPrayer(d.pr);
  if (d.kp && typeof d.kp == "object" && o.style !== KUBRA_STYLE) o.kp = d.kp.on === !0 ? { on: !0 } : w(d.kp);
  let u = w(d.park);
  u && (o.park = u);
  readStreet(o, d);
  readHeist(o, d);
  readDrag(o, d);
  readRival(o, d);
  return o;
}
/** Listedeki aracın ya da yaya grubunun bir turu (sn). */
var turnOf = (i) => (i < CARS.length ? LAPS[i] / 7 : walkerPeriod(((i -= CARS.length), i < 2 ? i * 5 : i + 7)));
/** Trafiğin saati odadaki bir kişiden alınır. Fark küçükse araçlar yavaşça uyar, uzaktaki araç doğrudan yerine geçer. */
function adoptTraffic(d, all) {
  if (!Array.isArray(d) || d.length !== CARS.length + GROUPS) return;
  delays.gap = !1;
  d.forEach((v, i) => {
    if (!Number.isFinite(v) || v < 0 || v > 1e6) return;
    let k = i < CARS.length ? "c" : "w",
      j = k === "c" ? i : i - CARS.length,
      period = turnOf(i),
      e = v - delays[k][j];
    e -= Math.round(e / period) * period; // tam tur farkı fark değildir
    if (Math.abs(e) < 0.02) return void (delays.fix[k][j] = 0);
    let far = all || Math.abs(e) > 25;
    if (!far && k === "c" && Math.abs(e) > 1.5) {
      let [x, z] = trafficAt(j, worldTime);
      far = Math.hypot(x - me.x, z - me.z) > 95;
    }
    if (!far && k === "w" && Math.abs(e) > 6) far = !0;
    if (far) ((delays[k][j] += e), (delays.fix[k][j] = 0));
    else delays.fix[k][j] = e;
  });
}
/** Arkadaşın oyunu seninkinden eski ya da yeniyse bir kez söylenir; yoksa ikiniz farklı şeyler görürsünüz. */
var oldSaid = new Set();
function checkVersions() {
  for (let o of peers) {
    let d = VERSION ? newer(VERSION, o.sv || "0.46") : 0;
    if (!d || oldSaid.has(o.tag + o.sv)) continue;
    oldSaid.add(o.tag + o.sv);
    later(
      d > 0 ? o.name + " eski sürümde oynuyor. Sayfayı yenilesin, yoksa farklı şeyler görürsünüz." : "Oyunun eski sürümde (v" + VERSION + "), " + o.name + " yenisinde. Ana menüden Güncelle’ye bas.",
    );
  }
}
var later = (text) => setTimeout(() => room && joined && toast(text, 5500), 3200); // "… katıldı" yazısından sonra
function syncRoom(n, t) {
  if (!room || !joined || !net || inMenu) return;
  let P = net.peers();
  if (P !== seenPeers) {
    seenPeers = P;
    let o = P.filter((q) => !q.sameTab && q.kind === "viewer").slice(0, 7);
    peers = o.map(safePeer).filter(Boolean);
    hearPeers(peers, firstPeers);
    checkVersions();
    let first = firstPeers;
    firstPeers = !1;
    let mine = P.find((q) => q.sameTab)?.peer || "~",
      h = o.filter((q) => q.presence.s && q.presence.h !== !0).sort((a, b) => (a.peer < b.peer ? -1 : 1))[0];
    me.tag = mine;
    if (h && (h.peer < mine || delays.gap)) adoptTraffic(h.presence.d, first || delays.gap);
    else if (!h) delays.gap = !1;
  }
  if (frozen || range)
    stepTraffic(me, ((Date.now() + clockSkew) % 864e5) / 1e3, peers);
  n - lastSendAt > 85 && ((lastSendAt = n), sendState(!1));
}
function sendState(h) {
  if (!net) return;
  let s = {};
  for (let k of [
    "x",
    "z",
    "a",
    "v",
    "ride",
    "b",
    "job",
    "last",
    "recent",
    "coat",
    "style",
    "helmet",
    "braking",
    "side",
    "forward",
    "lean",
    "lift",
    "pitch",
    "turn",
    "yaw",
    "park",
    "say",
    "sayN",
    "atk",
    "wave",
    "knife",
    "pistol",
    "gun",
    "sh",
    "dance",
    "sit",
    "kp",
    "seat",
  ])
    me[k] != null && (s[k] = me[k]);
  packStreet(s, me);
  packHeist(s, me);
  packDrag(s, me);
  packRival(s, me);
  me.pr && (s.pr = packPrayer(me.pr));
  (me.wear && (s.wear = packWear(me.wear)), me.ev && (s.ev = me.ev), me.fare && (s.fare = me.fare));
  s.name = prefs.name;
  VERSION && (s.sv = VERSION);
  prefs.best?.some((v) => v) && (s.rb = prefs.best);
  let g = ownRide(me);
  g && ((s.color = g.color), (s.kit = !!g.kit), lookOf(g) && (s.mod = lookOf(g)));
  me.ride && me.nos > 0 && (s.nos = 1);
  let o = JSON.stringify({ s, d: delays.gap && peers.length ? 0 : [...delays.c, ...delays.w].map((v, i) => v % turnOf(i)), h }, (k, v) =>
    typeof v == "number" ? Math.round(v * 1e3) / 1e3 : v,
  );
  o !== lastSent && ((lastSent = o), net.presence(JSON.parse(o)).catch(() => {}));
}
document.addEventListener("visibilitychange", () => sendState(document.hidden));
async function joinRoom(n, alone) {
  let w = (p, t) => Promise.race([p, new Promise((a, b) => setTimeout(() => b({ code: "time" }), t))]),
    pause = (t) => new Promise((a) => setTimeout(a, t)),
    code = room;
  try {
    let c = await w(roomService(), 65e3);
    if (session !== n) return;
    if (!c) throw { code: "not_granted" };
    let r;
    // Kısa süreli aksaklıkta üç kez denenir; izin yoksa beklemeden söylenir.
    for (let k = 0; !r; k++)
      try {
        r = await w(c.join("oda-" + code.toLowerCase()), onClaude() ? 12e3 : 45e3);
      } catch (e) {
        if (session !== n) return;
        if (k > 1 || !["upstream_error", "limit_reached", "time"].includes(e?.code)) throw e;
        (toast("Odaya bağlanılıyor… " + (k + 2) + ". deneme", 6e4), await pause(1200 * (k + 1)));
      }
    if (session !== n) return void r.leave();
    await pause(1500);
    if (session !== n) return void r.leave();
    if (r.peers().filter((q) => !q.sameTab && q.kind === "viewer").length > 7) {
      r.leave();
      throw { code: "full" };
    }
    ((net = r), (seenPeers = null), (firstPeers = !0), saidBy.clear(), (clockSkew = 0));
    let o = rescue(load("online"));
    ((me = validSave(o) ? o : newPlayer()),
      forget(me),
      (me.coat = prefs.coat),
      (me.style = prefs.style),
      (me.helmet = prefs.helmet),
      (joined = !0),
      store("room", room),
      enterWorld(),
      syncRoom(performance.now(), 0),
      peers.length ? toast(peers.length + 1 + " kişi aynı mahallede") : inviteSheet());
    let k;
    r.onConnection(
      (v) => {
        (clearTimeout(k),
          v || (k = setTimeout(() => net === r && toast("Bağlantı koptu, yeniden bağlanılıyor…", 4e3), 2500)));
      },
      () => {
        net === r && (toMenu(), toast("Odayla bağlantı kesildi. Yeniden katıl."));
      },
    );
  } catch (e) {
    if (session !== n) return;
    console.warn("oda", e?.code || e);
    (toMenu(), (ui("toast").hidden = !0));
    let why = { outside: "outside", full: "full", unreachable: "blind", not_granted: "access", not_permitted: "access", revoked: "access", capability_disabled: "access", capability_removed: "access" };
    (store("room", code), roomErrorSheet(why[e?.code] || "net", code, alone));
  }
}
var range = null;
function gunShop(note) {
  let { btn: n, p: t } = openSheet("Kartal Silah · " + purse());
  note && t(note);
  (t("Orhan · Silahını seç. Sokakta da onu taşırsın: silah tuşuna bas, eline gelsin. İçeride arena da var. Mühimmat ücretsiz."),
    GUNS.forEach((e, i) => {
      let r = !!(me.arsenal & (1 << i)),
        s = r && me.gun === i,
        o = e.name + " · " + (s ? "Seçili" : r ? "Seç" : fair(me, 8, e.price) + " ₺"),
        a = n(o, () => doAct("gun" + i));
      ((a.disabled = s), t(i === 0 ? "6 atış · Yüksek hasar" : "12 atış · Hızlı seri atış"));
    }),
    t("Malzeme · maske, çanta ve maymuncuk kalıcıdır, bir kez alınır"),
    GEAR.forEach((g, i) => {
      let own = !!(me.tools & (1 << i));
      ((n(g.name + " · " + (own ? "Sende var" : fair(me, 8, g.price) + " ₺"), () => doAct("gear" + i)).disabled = own), t(g.note));
    }),
    me.arsenal & (1 << me.gun) &&
      n(
        "Arenaya gir",
        () => {
          (closeSheet(),
            startAudio(),
            (ui("hud").hidden = !0),
            (ui("toast").hidden = !0),
            (range = startRange(view.renderer, me, prefs.sound ? audio : null, () => {
              ((range = null), (ui("hud").hidden = !1), resetInput(), updateHud());
            })));
        },
        "primary",
      ));
}
function afterAct(n, t) {
  ((me.ride !== wasRiding || n === "Ege Kurye’ye döndün") &&
    (resetInput(),
    me.ride === wasRiding
      ? ((camYaw = me.a), (camPitch = rideLook = 0))
      : me.ride
        ? ((rideLook = wrapAngle(camYaw - me.a)), (mounting = !0))
        : ((camYaw = wrapAngle(me.a + rideLook)), (rideLook = 0)),
    (wasRiding = me.ride)),
    me.gv ? (goal = -4) : me.job ? (goal = me.job) : t && (goal = taleGoal() ? -1 : ownRide(me) ? 0 : 3),
    VEHICLES.some((v) => n.startsWith(v.name + " alındı")) && goal >= 0 && (goal = 2),
    roomAt(me.x, me.z) === 8 && (GUNS.some((e) => n.startsWith(e.name + " seçildi")) || GEAR.some((g) => n.startsWith(g.name + " çantanda"))) ? gunShop(n.split(" · ")[1]) : n && toast(n));
  const said = TALK.taksici[1].findIndex((_, i) => n.endsWith(taxiSays(i)));
  if (said >= 0) events.push({ k: "say", key: "taksi", voice: "t0", line: lineOf("taksici", said), near: true });
  persist();
}
/** Dükkân sahibinin sözü: yazısı üstte çıkar, sesi kendisinden gelir. */
function keeperSays(t, i) {
  const who = shopOwner(t);
  if (who === 1) return toast("Dükkânda kimse yok, fiyatlar duvarda yazıyor", 2600);
  const said = who ? lineOf("h4r", 6) : lineOf("esnaf", i);
  toast(KEEPER_NAME(t) + " · " + lineText(said), 3200);
  events.push({ k: "say", key: "s", voice: who ? ownVoice(said) : "s" + t, line: said, near: true });
}
/** Ada Motor hikâyede el değiştirir: 0 Barış, 1 tezgâhta kimse yok, 2 Serkan. Öbür dükkânlarda hep 0. */
var shopOwner = (t) => (t === 3 && !inMenu && tellable(me, room) ? shopKeeper(me) : 0),
  KEEPER_NAME = (t) => ["", "", "Serkan"][shopOwner(t)] || KEEPERS[t][2];
var greetedAt = {};
/** İçeri girince karşılar; art arda girip çıkana her seferinde seslenmez. */
function keeperGreets() {
  const t = roomAt(me.x, me.z);
  if (t < 0 || worldTime - (greetedAt[t] ?? -99) < 20) return;
  if (HALLS[t - FIRST_HALL]?.id === "butik") return void ((greetedAt[t] = worldTime), toast(nerminSays(0), 3000));
  if (t >= FIRST_HALL) return;
  // hikâyede tezgâhta konuşulacak sahne varsa sözü o açar
  if (shopOwner(t) === 2 && taleAct(me)?.scene) return;
  greetedAt[t] = worldTime;
  if (t === 1 && me.hot?.[0] > 0) return heistSays("Sevim", "s1", freshLine(linesOf("soygunMarket", [4, 5]), "s1"));
  keeperSays(t, t === 0 && me.job ? 1 : KEEPERS[t][4]);
}
function doAct(n) {
  ((n === "enter" || n === "maskeli") && (doorYaw = camYaw), closeSheet());
  if (helpless(me)) return;
  if (me.seat) return hopOff(); // yolcu önce iner
  let t = me.job,
    e = roomAt(me.x, me.z);
  (afterAct(act(me, n, peers), t),
    e !== roomAt(me.x, me.z) &&
      (resetInput(), (camYaw = n === "leave" ? (doorYaw ?? me.a) : me.a), (camPitch = rideLook = 0), n === "enter" ? keeperGreets() : sound?.voices.hush("s")));
}
/** Aracın yandan fotoğrafı; hepsi tek dosyada, dört sütun beş satır (aracfoto.cjs çeker). */
function ridePhoto(i) {
  let q = document.createElement("i");
  q.className = "ridephoto";
  q.style.backgroundPosition = ((i % 4) * 100) / 3 + "% " + (Math.floor(i / 4) * 100) / 4 + "%";
  return q;
}
function small(text) {
  let q = document.createElement("small");
  q.textContent = text;
  return q;
}
const rideNote = (i) => VEHICLES[i].note || ["Hafif scooter, sakin sürüş", "Kurye motoru, her işe gelir", "Kapalı araba, yağmurda ıslanmazsın"][i];
/** Fotoğraflı araç düğmesi: adı, fiyatı, hızı, notu */
function rideCard(btn, i, tag, go) {
  let card = btn("", go, "ridecard"),
    text = document.createElement("span"),
    name = document.createElement("b");
  name.textContent = VEHICLES[i].name + " · " + tag;
  text.append(name, small(Math.round(VEHICLES[i].max * 3.6) + " km/sa · " + rideNote(i)));
  card.append(ridePhoto(i), text);
}
function shopSheet(n) {
  let { btn: t, p: e, row: i } = openSheet((distTo(me, n) < 9 || roomAt(me.x, me.z) >= 0 ? PLACES[n][0] : BRANCHES.find((q) => branchNear(me) === q.of && Math.hypot(q.x - me.x, q.z - me.z) < 6)?.name || PLACES[n][0]) + " · " + purse()),
    r = ownRide(me);
  (canTakeJob(me) && roomAt(me.x, me.z) === n && t("Paket al", () => doAct("job"), "primary"),
    n === 3 &&
      VEHICLES.forEach((s, o) =>
        {
          if (!s.price) return; // parayla alınmayan
          rideCard(t, o, me.fleet[o] ? "Seç" : fair(me, 3, s.price) + " ₺", () => doAct((me.fleet[o] ? "use" : "buy") + o));
        },
      ),
    n === 1 && t("Tost ve ayran · " + fair(me, 1, 20) + " ₺ · can ve tokluk dolar", () => doAct("eat")));
  if (n === 2) {
    if (distTo(me, 2) < 9) {
      let s = t("", () => showPoster("resim/garaj.webp", "Usta Garaj"), "poster");
      ((s.ariaLabel = "Garaj fotoğrafını büyüt"), (s.style.backgroundImage = "url(resim/garaj.webp)"));
      inGarage(me.x, me.z) || e("Atölyeye mavi tentenin altından yürüyerek girebilirsin.");
    }
    if ((e(VEHICLES[me.b].name + " · " + Math.round(topSpeed(me) * 3.6) + " km/sa"), r)) {
      for (let [k, [name, what, steps]] of Object.entries(PARTS)) {
        let at = partOf(r, k),
          next = steps[at];
        next ? t(name + (steps.length > 1 ? " · " + next[0] : "") + " · " + next[1] + " ₺", () => doAct("tak" + k)).append(small(what + (at ? " · şimdi " + steps[at - 1][0].toLocaleLowerCase("tr") : ""))) : e(name + (steps.length > 1 ? " · " + steps[at - 1][0] : "") + " takılı");
      }
      let swatches = (title, list, names, now, act) => {
        e(title);
        let o = i();
        list.forEach((a, l) => {
          let c = t(a ? "" : "✕", () => doAct(act + l), "swatch" + (now === l ? " on" : ""), o);
          (a && (c.style.background = a), (c.ariaLabel = names[l]));
        });
      };
      swatches("Boya · " + COSTS.boya + " ₺", PAINTS, PAINT_NAMES, PAINTS.indexOf(r.color), "color");
      swatches("Jant · " + COSTS.jant + " ₺ · ✕ fabrika çıkışı", RIMS, RIM_NAMES, +r.ja || 0, "jant");
      swatches("Alt neon · " + COSTS.neon + " ₺ · ✕ söker", NEONS, NEON_NAMES, +r.ne || 0, "neon");
    } else e("Modifiye için Ada Motor’dan araç satın al.");
    Object.keys(me.fleet).forEach((o) => t(VEHICLES[o].name + " seç", () => doAct("use" + o)));
  }
}
/** Özel yerlerin düğmesi. */
/** Drag yarışının sesleri ve yazıları */
function dragEvent(e) {
  if (e === "isik" || e === "yesil") (sound?.play({ k: "beep", f: e === "yesil" ? 1040 : 560, d: e === "yesil" ? 0.35 : 0.14 }), buzz(e === "yesil" ? 40 : 15), e === "yesil" && toast("BAS!", 900));
  else if (e === "bitti") (sound?.play({ k: "coin" }), persist());
  else if (e === "sonuc") (sound?.play({ k: me.drag.of > 1 && me.drag.rank > 1 ? "bad" : "win" }), toast(dragSays(me), 4200), persist());
  else if (e === "iptal") toast("Yarış iptal oldu", 1800);
}
function stopAct(q) {
  if (q.act === "taxi") return taxiSheet();
  let paid = me.cash;
  doAct(q.act);
  if (q.act === "wheel" && me.cash < paid) board();
}
var aloft = null; // dönme dolaptayken { k: kabin, end: inme anı }
var clockNow = () => ((Date.now() + clockSkew) % 864e5) / 1e3;
/** En alttaki kabine biner; bir tam tur sonra kendiliğinden iner. */
function board() {
  let t = clockNow(),
    n = WHEEL_AT.cabins;
  aloft = { k: ((Math.round((-t / WHEEL_AT.turn) * n) % n) + n) % n, end: t + WHEEL_AT.turn };
  ((camYaw = 0), (camPitch = 0.12), resetInput());
}
function stepDown(n) {
  let tale = aloft?.tale;
  ((aloft = null), (camPitch = 0), resetInput());
  if (tale) (offWheel(me), persist());
  else n && toast(n);
}
/** Hikâyede Kübra'yla binilir: bilet ondan, konuşma dolap yükselince başlar. */
function boardTale() {
  if (me.ride) doAct("ride");
  if (me.ride || aloft || race) return;
  board();
  onWheel(me);
  let [x, y, z] = cabinAt(aloft.k, clockNow());
  Object.assign(aloft, { x, y, z, tale: clockNow() + 4 });
  camYaw = 0; // Kübra'nın karşısında
  toast("Biletler Kübra’dan", 2600);
}
/** Siyah perde: taksi yolculuğu, hikâyede gece ve yer değiştirme. */
function curtain(fn, text = "Taksi yolda…") {
  let n = ui("curtain");
  n.firstElementChild.textContent = text;
  ((n.hidden = !1), requestAnimationFrame(() => (n.className = "on")));
  setTimeout(() => (fn(), setTimeout(() => ((n.className = ""), setTimeout(() => (n.hidden = !0), 420)), 380)), 430);
}
function taxiSheet() {
  if (me.taksi) return toast("Önce vardiyayı bitir", 2200);
  if (me.ct) return callSheet();
  let { btn: n, p } = openSheet("Taksi · nereye?"),
    drivers = room ? peers.filter((q) => q.tk) : [];
  drivers.forEach((q) => n(q.name + " taksici · " + Math.round(Math.hypot(q.x - me.x, q.z - me.z)) + " m · onu çağır", () => friendCab(q), "primary"));
  sound?.voices.want(["t0"]);
  if (ACTS[nearStop(me)]?.act === "taxi" && (me.z < WOODS || me.z > 3e3))
    n("Taksiye çık · müşteri taşı, para kazan" + (me.yolcu ? " · " + me.yolcu + " müşteri taşıdın" : ""), startShift, "primary");
  p(me.job ? "Elinde paket varken taksiye binemezsin." : "Ücret mesafeye göre. Bakiyen " + me.cash + " ₺.");
  PLACES.map((q, k) => k)
    .filter((k) => (k < 9 || k >= FIRST_STOP) && distTo(me, k) > 25)
    .sort((a, b) => distTo(me, a) - distTo(me, b))
    .forEach((k) =>
      n(PLACES[k][0] + " · " + taxiFare(me, k) + " ₺", () => {
        closeSheet();
        let test = me.job || wanted(me) || me.ride || me.cash < taxiFare(me, k);
        test ? doAct("taxi" + k) : curtain(() => (doAct("taxi" + k), (camYaw = me.a), (camPitch = 0)));
      }),
    );
}
/** Taksicilik yapan arkadaşını çağır: önce nereye gideceğini seçersin */
function friendCab(q) {
  let { btn: n, p } = openSheet(q.name + " ile nereye?");
  p("Ücret mesafeye göre. Şoförün kabul ederse seni almaya gelir.");
  PLACES.map((_, k) => k)
    .filter((k) => (k < 9 || k >= FIRST_STOP) && distTo(me, k) > 60)
    .sort((a, b) => distTo(me, a) - distTo(me, b))
    .forEach((k) => n(PLACES[k][0] + " · " + priceTo(me, k) + " ₺", () => (closeSheet(), toast(callCab(me, peers.find((o) => o.tag === q.tag), k), 2600), sendState(!1))));
}
function callSheet() {
  let { btn: n, p } = openSheet("Taksin"),
    q = peers.find((o) => o.tag === me.ct.to);
  p(me.ct.st === 1 ? me.ct.who + " cevap verecek." : me.ct.who + " yolda" + (q ? " · " + Math.round(Math.hypot(q.x - me.x, q.z - me.z)) + " m" : "") + ". Gelince yanına bin; adrese varınca ücret kendiliğinden ödenir.");
  n("Vazgeç", () => (dropCab(me), closeSheet(), toast("Taksiden vazgeçtin")));
  n("Kapat", closeSheet, "primary");
}
/** Telefon → Görevler: her görevin sonu vardır; biten yeniden yapılabilir */
function missionsSheet() {
  let done = doneCount(me),
    { btn: n, p } = openSheet("Görevler · " + done + "/" + MISSIONS.length);
  if (me.gv) (n("Görevi bırak · " + MISSIONS[me.gv.i].name, () => (toast(quitMission(me), 2600), (goal = me.job || (taleGoal() ? -1 : 0)), closeSheet())), n("Yolu göster", () => ((goal = -4), (routeOn = !0), (muted = ""), closeSheet()), "primary"));
  p(done === MISSIONS.length ? "Defterin tamam. İstediğini yeniden yapıp süreni geçebilirsin." : "Dokununca başlar. Bitince biter; istersen yeniden yaparsın.");
  MISSIONS.forEach((q, i) => {
    let best = me.gb?.[i];
    n((best ? "✓ " : "") + q.name + " · " + payOf(me, i) + " ₺" + (best ? " · en iyi " + timeOf(best) + " · yeniden yap" : ""), () => {
      let said = startMission(me, i);
      (closeSheet(), toast(said + (me.gv?.i === i ? ". " + q.note : ""), 4200));
      if (me.gv?.i === i && !me.gv.t) ((goal = -4), persist());
    });
    p(q.note);
  });
}
/** Telefon → Rekabet: arkadaşını ve yarışacağın işi seç */
function rivalSheet() {
  if (me.rk) {
    let { btn: n, p } = openSheet(DUELS[me.rk.m].name);
    (p(DUELS[me.rk.m].text + "."), p(rivalLine(me, peers)));
    n(me.rk.st === 1 ? "İsteği geri al" : "Çekil · yenilmiş sayılırsın", () => (toast(quitRival(me)), closeSheet()));
    return n("Kapat", closeSheet, "primary");
  }
  if (peers.length === 1) return duelSheet(peers[0]);
  let { btn: n, p } = openSheet("Rekabet · kime?");
  p(peers.length ? "Kazandığın kupa " + (me.kupa || 0) + ", kaybettiğin " + (me.kayip || 0) + "." : "Şu an odada yalnızsın. Arkadaşın gelince buradan istek gönderirsin.");
  peers.forEach((o) => n(o.full + (VERSION && newer(VERSION, o.sv || "0.46") > 0 ? " · eski sürüm" : "") + (o.kupa ? " · " + o.kupa + " kupa" : ""), () => duelSheet(o), "primary"));
  peers.length || n("Davet et", inviteSheet, "primary");
}
function duelSheet(o) {
  let { btn: n, p } = openSheet(o.full + " ile rekabet");
  p("Kazandığın kupa " + (me.kupa || 0) + ", kaybettiğin " + (me.kayip || 0) + ".");
  DUELS.forEach((d, i) => (n(d.name, () => sendDuel(o.tag, i), "primary"), p(d.text + ".")));
}
function sendDuel(tag, i) {
  (closeSheet(), toast(askRival(me, peers.find((o) => o.tag === tag), i), 2800), sendState(!1));
}
var rematch = null; // biten rekabetin rövanşı: { to, m, name, until }
/** Arkadaştan gelen istek: solda küçük kart, oyunu durdurmaz */
function updateCard() {
  let box = ui("deal"),
    a = room && !stage.on && rivalCall(me, peers),
    b = room && !a && cabRequest(me, peers),
    c = !a && !b && rematch && !me.rk && performance.now() < rematch.until && peers.some((p) => p.tag === rematch.to) ? rematch : null,
    key = a ? "r" + a.rk.id : b ? "t" + b.ct.id : c ? "c" + c.until : "";
  if (box.dataset.key === key) return;
  ((box.dataset.key = key), (box.hidden = !key));
  if (!key) return;
  let [yes, no] = box.querySelectorAll("button"),
    text = a ? a.name + " · " + DUELS[a.rk.m].name + ": " + DUELS[a.rk.m].text : b ? b.name + " taksi çağırıyor · " + Math.round(Math.hypot(b.x - me.x, b.z - me.z)) + " m · gideceği yer " + PLACES[b.ct.k][0] : c.name + " ile rövanş?",
    reply = (ok) => () => {
      let said = a ? answerRival(me, peers.find((p) => p.tag === a.tag), ok) : b ? answerCab(me, peers.find((p) => p.tag === b.tag), ok) : (ok && sendDuel(c.to, c.m), (rematch = null), "");
      (said && toast(said, 2400), sendState(!1), updateCard());
    };
  ((box.firstElementChild.textContent = text), (yes.textContent = c ? "Rövanş" : "Kabul"), (no.textContent = c ? "Kapat" : "Reddet"));
  ((yes.onclick = reply(!0)), (no.onclick = reply(!1)), buzz(30), sound?.play({ k: "ui" }));
}
/** Görev, rekabet ve arkadaş taksisinin haberleri */
function noteDeal(e) {
  let win = () => sound?.play({ k: "win" });
  if (e.k === "gorev") {
    let q = MISSIONS[e.i];
    if (e.step) return void (buzz(15), e.name && toast("Tamam · sıradaki " + e.name, 2400));
    goal === -4 && ((goal = me.job || (taleGoal() ? -1 : 0)), (routeOn = !1));
    persist();
    if (e.fail) return toast(q.name + " olmadı · " + e.why, 3400);
    win();
    return toast(q.name + " bitti · +" + e.pay + " ₺ · " + timeOf(e.t) + (e.best ? " · yeni en iyi süren" : "") + (e.all ? " · Görev defterin tamamlandı!" : ""), 4600);
  }
  if (e.k === "rakip") {
    if (e.count !== undefined) return toast(e.count ? String(e.count) : "GAZ!", 900);
    if (e.step) return toast(e.name + " tamam" + (e.left ? " · " + e.left + " köşe kaldı" : ""), 2200);
    if (e.start) return void (win(), toast(DUELS[e.m].name + " başladı · rakibin " + e.name, 3200));
    if (e.no) return toast(e.name + " kabul etmedi", 2600);
    if (e.late) return toast(e.name + " cevap vermedi", 2600);
    if (e.gone) return toast(e.name + " oyundan çıktı, rekabet bitti", 2800);
    (e.win && win(), persist());
    rematch = { to: e.to, m: e.m, name: e.name, until: performance.now() + 14e3 };
    return toast(e.win ? "Kazandın! " + (e.why ? e.name + " " + e.why : "Rakibin " + e.name) + " · kupa " + me.kupa : e.name + " kazandı", 4600);
  }
  toast(
    e.yes ? e.name + " kabul etti, seni almaya geliyor" : e.no ? e.name + " şu an gelemiyor" : e.late ? e.name + " cevap vermedi" : e.off ? "Taksin iptal oldu" : e.left ? e.name + " vazgeçti"
      : e.paid !== undefined ? "Geldiniz · −" + e.paid + " ₺" : e.board ? e.name + " bindi · " + e.to : "Yolculuk bitti · +" + e.earned + " ₺",
    3e3,
  );
  (e.earned || e.paid !== undefined) && sound?.play({ k: "coin" });
}
/** Boğaz ve köprü; küçük ve büyük haritada aynı renklerle. */
function drawStrait(g) {
  ((g.fillStyle = "#3f8fae"), g.fillRect(-EDGE - 60, WATERLINE, 2 * EDGE + 120, 2 * (MIDSEA - WATERLINE)));
  ((g.fillStyle = "#d5dade"), g.fillRect(BRIDGE.x - 8.4, PAVED, 16.8, 2 * (MIDSEA - PAVED)));
  ((g.fillStyle = "#7d868b"), g.fillRect(BRIDGE.x - 5, PAVED - 5, 10, 2 * (MIDSEA - PAVED) + 10));
}
/** Karşı yakanın kıyısı, yolları, yerleri ve orman yolu. */
function drawFarLand(g) {
  let shore = 2 * MIDSEA;
  for (let [hue, z, h] of [["#e3cd97", shore - WATERLINE, 11], ["#b9a88a", shore - QUAY, 9], ["#4f7046", WOODS, RIDGE - WOODS + 60], ["#7f9a55", RIDGE + 60, FAR_END - RIDGE - 46]]) ((g.fillStyle = hue), g.fillRect(-EDGE - 60, z, 2 * EDGE + 120, h));
  g.fillStyle = "#8c9293";
  for (let x of ROADS) g.fillRect(x - 6, shore - PAVED, 12, WOODS - shore + PAVED);
  for (let z of FAR_ROADS) g.fillRect(-EDGE, z - 6, 2 * EDGE, 12);
  for (let q of FAR_SITES) ((g.fillStyle = tintOf(q.id)), g.fillRect(q.at[0] - 2, q.at[1] - 2, 42, 42));
  ((g.strokeStyle = "#b9a98c"), (g.lineWidth = 8), (g.lineJoin = "round"), g.beginPath());
  for (let way of [TRAIL, ...COUNTRY]) (way.forEach(([x, z], k) => (k ? k % 3 && k < way.length - 1 || g.lineTo(x, z) : g.moveTo(x, z))));
  (g.stroke(), (g.fillStyle = "#4f9ab0"), g.beginPath());
  for (let [x, z, r] of LAKE) (g.moveTo(x + r, z), g.arc(x, z, r + 2, 0, 7));
  (g.fill(), (g.fillStyle = "#5d6468"), g.fillRect(-158, STRIP.z - STRIP.half, 316, 2 * STRIP.half));
  g.fillStyle = "#6b5f55";
  for (let [a, b, c, d] of COUNTRY_SOLIDS) g.fillRect(a, b, c - a, d - b);
  ( (g.fillStyle = "#cbb98f"), g.beginPath(), g.arc(LOOKOUT.x, LOOKOUT.z, LOOKOUT.r, 0, 7), g.fill());
}
/** Otoban, dinlenme tesisi ve Yenişehir. zm: büyük haritada otobanı kısaltan ölçü */
function drawSouth(g, zm = (z) => z) {
  ((g.fillStyle = "#5c7a48"), g.fillRect(-480, zm(FAR_END + 30), 960, zm(MAP_END + 200) - zm(FAR_END + 30)));
  ((g.strokeStyle = "#5d6468"), (g.lineWidth = 2 * WAY.half - 6), (g.lineJoin = "round"), g.beginPath());
  for (let z = WAY.z0 - 30; z <= WAY.z1 + 8; z += 20) g.lineTo(wayX(z), zm(z));
  (g.stroke(), (g.strokeStyle = "#e8d9a0"), (g.lineWidth = 1.6), g.stroke());
  ((g.fillStyle = "#7d7f80"), g.fillRect(REST.x0 + 6, zm(REST.z0), REST.x1 - REST.x0 - 6, zm(REST.z1) - zm(REST.z0)));
  ((g.fillStyle = "#8c9293"), g.fillRect(-CITY.half, zm(CITY.z0), 2 * CITY.half, zm(CITY.z1) - zm(CITY.z0)));
  for (let [a, b, kind] of LOTS) ((g.fillStyle = { park: "#587756", meydan: "#b9a88a", saha: "#7f9a55" }[kind] || "#4d5a66"), g.fillRect(a, zm(b), 38, 38));
}
var mapZoom = 1.5; // büyük haritanın son yakınlığı; 1: haritanın eni ekrana sığar
/** Büyük harita: sürüklenir, iki parmakla ya da düğmelerle yakınlaşır; dokunulan yer hedef olur ve yolu çizilir. Boğaz ile otoban kısaltılır. */
function mapSheet() {
  let { btn: n, p } = openSheet("Harita"),
    go = n("Yola çık", () => closeSheet(), "primary"),
    c = document.createElement("canvas"),
    frame = document.createElement("div"),
    thin = 0.3, // boğazın kısaltması
    farAt = 2 * MIDSEA - WATERLINE,
    slim = 0.09, // otobanın kısaltması
    cityAt = CITY.z0 - 8,
    wayAt = FAR_END + 6,
    zm = (z) =>
      z <= WATERLINE ? z : z < farAt ? WATERLINE + (z - WATERLINE) * thin : z - (farAt - WATERLINE) * (1 - thin) - (Math.min(z, cityAt) - Math.min(z, wayAt)) * (1 - slim),
    W = 372,
    ox = 186,
    oz = 180,
    H = oz + Math.ceil(zm(MAP_END + 14));
  ((c.className = "bigmap"), c.setAttribute("aria-label", "Büyük harita"), (frame.className = "mapframe"));
  let tool = (sign, name, fn) => {
    let b = document.createElement("button");
    ((b.textContent = sign), b.setAttribute("aria-label", name), (b.onclick = fn), frame.append(b));
  };
  frame.append(c);
  tool("+", "Yakınlaştır", () => zoomTo(mapZoom * 1.6));
  tool("−", "Uzaklaştır", () => zoomTo(mapZoom / 1.6));
  tool("◎", "Bulunduğum yer", () => ((tied = !0), zoomTo(Math.max(mapZoom, 1.5))));
  go.before(frame); // düğme belirince harita yerinden oynamaz
  let vw = 1,
    vh = 1,
    sharp = 1,
    cx = 0, // ekranın ortasındaki harita noktası
    cy = 0,
    tied = !0, // sürüklenene kadar harita oyuncuyu izler
    path = null,
    pathKey = "",
    asked = 0;
  let scale = () => (vw / W) * mapZoom;
  /** Yakınlığı ve ortayı haritanın sınırları içinde tutar */
  function settleView() {
    mapZoom = Math.max(Math.min(1, (vh / H / vw) * W), Math.min(8, mapZoom));
    if (tied) ((cx = me.x), (cy = zm(me.z)));
    let a = vw / scale() / 2,
      b = vh / scale() / 2;
    cx = a >= ox ? 0 : Math.max(a - ox, Math.min(ox - a, cx));
    cy = b >= H / 2 ? H / 2 - oz : Math.max(b - oz, Math.min(H - oz - b, cy));
  }
  /** (px, py): yerinde kalacak ekran noktası */
  function zoomTo(z, px = vw / 2, py = vh / 2) {
    let x = cx + (px - vw / 2) / scale(),
      y = cy + (py - vh / 2) / scale();
    mapZoom = z;
    settleView();
    if (!tied) ((cx = x - (px - vw / 2) / scale()), (cy = y - (py - vh / 2) / scale()));
    redraw();
  }
  /** Arkadaşın işaretinin ekrandaki yeri (harita dışındaysa kenarda) ve gerçek yeri */
  let seat = (o) => {
    let px = vw / 2 + (o.x - cx) * scale(),
      py = vh / 2 + (zm(o.z) - cy) * scale();
    return [Math.max(20, Math.min(vw - 20, px)), Math.max(40, Math.min(vh - 20, py)), px, py];
  };
  let redraw = () => (asked ||= requestAnimationFrame(() => ((asked = 0), c.isConnected && draw())));
  let g = c.getContext("2d");
  function draw() {
    settleView();
    let k = scale() * sharp,
      u = Math.min(1.7, mapZoom ** -0.7), // işaretler ve yazılar haritayla aynı hızda büyümez
      big = mapZoom ** -0.7, // ok, iğne ve yol en uzaktan da seçilir
      names = mapZoom > 0.8;
    (g.setTransform(1, 0, 0, 1, 0, 0), (g.fillStyle = "#3c4d50"), g.fillRect(0, 0, c.width, c.height));
    g.setTransform(k, 0, 0, k, c.width / 2 - cx * k, c.height / 2 - cy * k);
    ((g.fillStyle = "#b9a88a"), g.fillRect(-ox, 167, W, 9), (g.fillStyle = "#e3cd97"), g.fillRect(-ox, 176, W, 11));
    (g.save(), g.translate(0, WATERLINE * (1 - thin)), g.scale(1, thin), drawStrait(g), g.restore());
    ((g.fillStyle = "#a07c4e"), g.fillRect(BEACH.pier.x - 2, 176, 4, 34), (g.fillStyle = "#8c9293"));
    for (let r of ROADS) (g.fillRect(-EDGE, r - 6, 2 * EDGE, 12), g.fillRect(r - 6, -EDGE, 12, EDGE + PAVED));
    g.fillStyle = "#6b5f55";
    for (let [a, b] of BLOCKS) g.fillRect(a, b, 38, 38);
    ((g.fillStyle = "#587756"), g.fillRect(-48, 6, 42, 42), (g.fillStyle = "#8b8378"));
    for (let [a, b] of ALLEYS) g.fillRect(a, b + ALLEY[0], 38, ALLEY[1] - ALLEY[0]);
    for (let q of SITES) ((g.fillStyle = tintOf(q.id)), g.fillRect(q.at[0] - 2, q.at[1] - 2, 42, 42));
    (g.save(), g.translate(0, zm(farAt) - farAt), drawFarLand(g), (g.fillStyle = "#6b5f55"));
    for (let [a, b] of FAR_BLOCKS) g.fillRect(a, b, 38, 38);
    g.restore();
    drawSouth(g, zm);
    let q = aim(goal);
    let way = routeShown() && !q.loose && roomAt(me.x, me.z) < 0;
    if (way) {
      let key = [me.x, me.z, q.x, q.z].map((v) => Math.round(v)).join();
      if (key !== pathKey) ((pathKey = key), (path = findRoute(me.x, me.z, q.x, q.z, me.a)));
      strokeRoute(g, path, 5.4 * big, zm);
    }
    let dot = (x, z, r, hue, t = "", line) => {
        ((g.fillStyle = hue), g.beginPath(), g.arc(x, zm(z), r * u, 0, 7), g.fill());
        line && ((g.strokeStyle = line), (g.lineWidth = 2 * u), g.stroke());
        t && ((g.fillStyle = "white"), (g.font = "bold " + 9 * u + "px sans-serif"), (g.textAlign = "center"), g.fillText(t, x, zm(z) + 3.3 * u));
      },
      // dy: yazının noktaya göre yeri
      label = (x, z, dy, t, side = 0) => {
        if (!names) return;
        ((g.font = "bold " + 8.4 * u + "px sans-serif"), (g.textAlign = "center"));
        let w = g.measureText(t).width / 2 + 2 * u,
          y = zm(z) + dy * u,
          a = Math.max(-ox + w, Math.min(ox - w, x + side * (w + 6 * u)));
        ((g.fillStyle = "#101a1ecc"), g.fillRect(a - w, y - 7 * u, 2 * w, 9.6 * u), (g.fillStyle = "white"), g.fillText(t, a, y + 0.4 * u));
      };
    CREWS.forEach((q, id) => dot(q.x, q.z, 5.4, SIDES[holder(me, id)].hue, "", me.hedef?.id === id ? "#fff" : "#1a1410"));
    // Ege Kurye’nin yazısı solda durur, sağında butiğin işareti var
    PLACES.forEach(([t, x, z], k) => k < 9 && (dot(x, z, 4.4, "#26363c", "", "#ffce32"), label(x, z, k ? 3 : 6, t, x < 0 || !k ? -1 : 1)));
    kubraFor(me) && dot(kubraFor(me).x, kubraFor(me).z, 4.5, "#ff6fae");
    for (let [x, z, t, hue] of [...MAP_MARKS, ...FAR_MARKS, ...LAND_MARKS, ...NEW_MARKS, ...TUNE_MARKS, ...lifeMarks(me)]) dot(x, z, 7, hue, t);
    for (let q of [...STOPS, ...FAR_STOPS, ...COUNTRY_STOPS, ...NEW_STOPS]) label(q.x, q.z, q.name === "Karşı Çarşı" || q.name === "Pınarköy" ? -11 : 17, q.name);
    (dot(PLACES[POLICE][1], PLACES[POLICE][2], 6, "#1b3c8c", "★"), label(STATION.x + 3, STATION.z, -10, "Karakol"));
    dot(q.x, q.z, 6, "#ffcc32", "", "#4a3300");
    if (way || (goal === -2 && pin)) {
      let y = zm(q.z);
      ((g.fillStyle = "#e5352b"), (g.strokeStyle = "white"), (g.lineWidth = 1.6 * big), g.beginPath(), g.moveTo(q.x, y), g.arc(q.x, y - 15 * big, 7.5 * big, 2.6, 0.54), g.closePath(), g.fill(), g.stroke());
      ((g.fillStyle = "white"), g.beginPath(), g.arc(q.x, y - 15 * big, 2.8 * big, 0, 7), g.fill());
    }
    g.save();
    // Arkadaşlar her yakınlıkta aynı boyda; ekranın dışındakinin adı ve uzaklığı kenarda durur
    for (let o of peers) {
      let [x, y, px, py] = seat(o),
        away = Math.hypot(px - x, py - y) > 24,
        text = o.name + (away ? " · " + Math.round(Math.hypot(o.x - me.x, o.z - me.z)) + " m" : "");
      (g.setTransform(sharp, 0, 0, sharp, x * sharp, y * sharp), (g.fillStyle = "#4bfff555"), g.beginPath(), g.arc(0, 0, 18, 0, 7), g.fill());
      ((g.fillStyle = "#4bfff5"), (g.strokeStyle = "#06292b"), (g.lineWidth = 2.5), g.beginPath(), g.arc(0, 0, 11, 0, 7), g.fill(), g.stroke());
      (g.save(), g.rotate(away ? Math.atan2(px - x, y - py) : o.a), (g.fillStyle = "#06292b"), g.beginPath(), g.moveTo(0, -8), g.lineTo(5.5, 5.5), g.lineTo(0, 2.5), g.lineTo(-5.5, 5.5), g.closePath(), g.fill(), g.restore());
      ((g.font = "bold 14px sans-serif"), (g.textAlign = "center"));
      let w = g.measureText(text).width / 2 + 7,
        at = Math.max(w + 4 - x, Math.min(vw - w - 4 - x, 0));
      ((g.fillStyle = "#4bfff5"), g.fillRect(at - w, -37, 2 * w, 20), (g.fillStyle = "#06292b"), g.fillText(text, at, -22));
    }
    g.restore();
    (g.save(), g.translate(me.x, zm(me.z)), g.rotate(me.a), g.scale(big, big), (g.fillStyle = "white"), (g.strokeStyle = "#12191c"), (g.lineWidth = 2), g.beginPath(), g.moveTo(0, -10), g.lineTo(7, 8), g.lineTo(0, 4), g.lineTo(-7, 8), g.closePath(), g.fill(), g.stroke(), g.restore());
  }
  let fit = () => {
    let r = frame.getBoundingClientRect();
    if (!r.width) return;
    ((vw = r.width), (vh = r.height), (sharp = Math.min(devicePixelRatio, 2)), (c.width = vw * sharp), (c.height = vh * sharp), draw());
  };
  new ResizeObserver(fit).observe(frame);
  fit();
  // oyun arkada sürerken haritadaki yerin de ilerler
  let was = "",
    live = setInterval(() => {
      if (!c.isConnected || ui("modal").hidden) return clearInterval(live);
      let at = [me, ...peers].map((q) => Math.round(q.x) + "," + Math.round(q.z) + "," + q.a.toFixed(1)).join();
      if (at !== was) ((was = at), draw());
    }, 400);
  // bir parmak sürükler, iki parmak yakınlaştırır; kıpırdamadan bırakılan dokunuş hedef seçer
  let fingers = new Map(),
    still = !1,
    from = [0, 0],
    spot = (e) => {
      let r = c.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    },
    grip = () => {
      let [a, b = a] = [...fingers.values()];
      return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1])];
    };
  c.onpointerdown = (e) => {
    if (e.button) return;
    fingers.set(e.pointerId, spot(e));
    ((still = fingers.size === 1), (from = spot(e)));
    try {
      c.setPointerCapture(e.pointerId);
    } catch {}
  };
  c.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) return;
    let now = spot(e);
    if (still && Math.hypot(now[0] - from[0], now[1] - from[1]) < 9) return;
    let [ax, ay, ad] = grip();
    fingers.set(e.pointerId, now);
    let [bx, by, bd] = grip();
    ((still = tied = !1), (cx -= (bx - ax) / scale()), (cy -= (by - ay) / scale()));
    ad > 12 && bd > 12 ? zoomTo((mapZoom * bd) / ad, bx, by) : redraw();
  };
  c.onpointerup = (e) => {
    fingers.delete(e.pointerId) && still && !fingers.size && choose(...from);
    still = !1;
  };
  c.onpointercancel = (e) => (fingers.delete(e.pointerId), (still = !1));
  c.onwheel = (e) => (e.preventDefault(), (tied = !1), zoomTo(mapZoom * Math.exp(-e.deltaY * 0.0022), ...spot(e)));
  function choose(px, py) {
    let x = cx + (px - vw / 2) / scale(),
      y = cy + (py - vh / 2) / scale(),
      reach = Math.min(1.7, mapZoom ** -0.8),
      gap = zm(farAt),
      z = y <= WATERLINE ? y : y < gap ? WATERLINE + (y - WATERLINE) / thin : y < zm(wayAt) ? y + farAt - gap : y < zm(cityAt) ? wayAt + (y - zm(wayAt)) / slim : y + cityAt - zm(cityAt),
      near = (list, m) => list.map(([a, b, i]) => [Math.hypot(a - x, zm(b) - y), i]).filter((q) => q[0] < m).sort((a, b) => a[0] - b[0])[0]?.[1],
      friend = peers.map((o) => [Math.hypot(seat(o)[0] - px, seat(o)[1] - py), o.tag]).filter((q) => q[0] < 22).sort((a, b) => a[0] - b[0])[0]?.[1],
      place = near(PLACES.map(([, a, b], i) => [a, b, i]), 9 * reach);
    if (friend !== undefined) ((goal = -3), (follow = friend));
    else if (place !== undefined) goal = place;
    else {
      // denizin ortasına ya da haritanın dışına konan işaret en yakın yola kayar
      let q = outside(x, z) > -1 || inWall(x, z, 0.5) ? kerbOf(x, z) : { x, z };
      ((goal = -2), (pin = { x: q.x, z: q.z }));
    }
    ((routeOn = !0), (muted = ""));
    let far = roadLength(me.x, me.z, aim().x, aim().z);
    // yolun başı ekranda değilse harita ikinizi birden gösterecek kadar uzaklaşır
    let to = aim(),
      half = (a, b, v) => Math.abs(a - b) * scale() > v / 2 - 12;
    tied = !1;
    if (half(me.x, cx, vw) || half(zm(me.z), cy, vh)) {
      mapZoom = Math.min(mapZoom, Math.min(vw / (Math.abs(to.x - me.x) + 50), vh / (Math.abs(zm(to.z) - zm(me.z)) + 60)) / (vw / W));
      ((cx = (to.x + me.x) / 2), (cy = (zm(to.z) + zm(me.z)) / 2));
    }
    (draw(), toast(aim().name + " · " + (far < 950 ? Math.round(far / 10) * 10 + " m" : (far / 1e3).toFixed(1).replace(".", ",") + " km") + " · yol gösteriliyor"));
    go.hidden = !1;
  }
  go.hidden = !routeShown();
  p("Gitmek istediğin yere dokun: işaretlenir, yolu çizilir. İki parmakla ya da + − ile yakınlaştır, sürükleyerek gez; ◎ seni ortalar. Arkadaşına dokunursan ona götürür. Mavi köşeler Çınarlıların, turuncular Sanayililerin; N butik, ⌂ ev.");
  taleGoal() && goal !== -1 && n("Hikâye hedefi · " + taleAim(me).name, () => head(-1), "primary");
  n("Liste olarak göster", navSheet);
}
/** Hedefi seçer, yol çizgisini açar. */
function head(g, who = "") {
  ((goal = g), (follow = who), (routeOn = !0), (muted = ""), closeSheet());
  toast("Yol gösteriliyor · " + aim().name, 1800);
}
function navSheet() {
  let { btn: n, p } = openSheet("Navigasyon"),
    away = (o) => Math.round(Math.hypot(o.x - me.x, o.z - me.z)) + " m";
  let shown = routeShown();
  n(shown ? "Yol çizgisini kapat" : "Yol çizgisini aç · " + aim().name, () => ((routeOn = !shown), (muted = shown ? routeKey() : ""), closeSheet()), "primary");
  n("Haritadan seç", mapSheet);
  if (peers.length) p("Arkadaşların · basınca bulunduğu yere yol gösterir");
  for (let o of peers) n(o.full + " · " + away(o), () => head(-3, o.tag), goal === -3 && follow === o.tag ? "primary" : "");
  if (peers.length) p("Yerler");
  me.gv && n("Görev · " + MISSIONS[me.gv.i].name, () => head(-4), goal === -4 ? "primary" : "");
  taleGoal() && n("Hikâye · " + taleAim(me).name, () => head(-1), goal === -1 ? "primary" : "");
  PLACES.forEach(([t], e) => n(t + " · " + Math.round(distTo(me, e)) + " m", () => head(e), e === goal ? "primary" : ""));
}
function motorsSheet(n = me.fleet[me.b] ? me.b : 1) {
  let { btn: t, p: e, row: i } = openSheet("Motorlarım"),
    r;
  motorTabs(t, i, !1);
  r = i();
  for (let s of [11, 15, 14, 13, 10, 9, 7, 5, 4, 6, 1, 3, 0, 16, 8, 2]) {
    if (s !== 1 && !me.fleet[s]) continue;
    t(VEHICLES[s].name, () => motorsSheet(s), n === s ? "primary" : "", r).setAttribute(
      "aria-pressed",
      String(n === s),
    );
  }
  // boyattıysan fotoğraftaki renk tutmaz, o zaman gösterilmez
  if (!me.fleet[n]?.color || me.fleet[n].color === VEHICLES[n].color) {
    let photo = ridePhoto(n);
    photo.classList.add("big");
    ui("sheet").append(photo);
  }
  if (
    (e(
      me.fleet[n]
        ? (isCar(n) ? "Kendi araban" : "Kendi motorun") + " · en çok " + Math.round(topSpeed({ ...me, b: n }) * 3.6) + " km/sa" + (VEHICLES[n].note ? " · " + VEHICLES[n].note : "")
        : "Ücretsiz kurye motoru · Teslimattan sonra da kullanabilirsin.",
    ),
    me.ride)
  ) {
    t("Araçtan in", () => doAct("ride"));
    return;
  }
  if (me.park && me.b === n) {
    let s = Math.hypot(me.park.x - me.x, me.park.z - me.z);
    (e("Park yeri · " + s.toFixed(1).replace(".", ",") + " m"),
      s <= 2.25 && t(isCar(n) ? "Araca bin" : "Motora bin", () => doAct("ride"), "primary"));
  }
  (t("Yanımda oluştur", () => doAct("spawn" + n), "primary"),
    me.park && e("Yeni konum seçilince önceki motor kaldırılır."));
}
function motorTabs(btn, row, buy) {
  let r = row();
  btn("Garajım", () => motorsSheet(), buy ? "" : "primary", r).setAttribute("aria-pressed", String(!buy));
  btn("Satın al", () => buySheet(), buy ? "primary" : "", r).setAttribute("aria-pressed", String(buy));
}
/** Motorlarım → Satın al: araçlar ucuzdan pahalıya; dokununca aracın sayfası açılır */
function buySheet(n) {
  let { btn: t, p: e, row: i } = openSheet("Motorlarım · " + purse());
  motorTabs(t, i, !0);
  if (n == null) {
    let list = VEHICLES.map((v, k) => k).filter((k) => VEHICLES[k].price && !me.fleet[k]);
    list.sort((a, b) => VEHICLES[a].price - VEHICLES[b].price);
    list.length ? e("Aldığın araç garajına gelir; istediğin yerde yanında oluşturursun.") : e("Satılan bütün araçlar garajında.");
    for (let k of list) rideCard(t, k, VEHICLES[k].price + " ₺", () => buySheet(k));
    return;
  }
  let v = VEHICLES[n],
    photo = ridePhoto(n);
  photo.classList.add("big");
  ui("sheet").append(photo);
  e(v.name + " · " + Math.round(v.max * 3.6) + " km/sa · " + rideNote(n));
  if (me.cash < v.price) e("Fiyatı " + v.price + " ₺ · " + Math.ceil(v.price - me.cash) + " ₺ eksiğin var.");
  else
    t(
      "Satın al · " + v.price + " ₺",
      () => {
        let said = act(me, "siparis" + n, peers);
        (me.fleet[n] && sound?.play({ k: "coin" }), persist(), motorsSheet(me.fleet[n] ? n : void 0), toast(said));
      },
      "primary",
    );
  t("Diğer araçlar", () => buySheet());
}
function phoneSheet() {
  let { btn: n, p: t, row: e } = openSheet(prefs.name + " · " + purse());
  (t(
    rankName() +
      "  ·  Teslimat " +
      me.xp +
      "  ·  Tokluk %" +
      Math.round(me.food) +
      "  ·  " +
      (me.od / 1e3).toFixed(2) +
      " km",
  ),
    tellable(me, room)
      ? (n("Hikâye · " + (CHAPTERS[taleOf(me).c]?.name || "Kızıl 07 tamamlandı"), taleSheet, "primary"),
        taleOf(me).m.length && n("Mesajlar" + (unread(me) ? " · " + unread(me) + " yeni" : ""), threadsSheet))
      : room || t("Kübra’nın hikâyesi erkek karakterle ve tek başına oynanır."),
    n("Görevler · " + doneCount(me) + "/" + MISSIONS.length + (me.gv ? " · " + MISSIONS[me.gv.i].name : ""), missionsSheet, me.gv ? "primary" : ""),
    n("Başarılar · " + GOALS.filter((g, i) => (me.goals >> i) & 1).length + "/" + GOALS.length, goalsSheet),
    room && n(me.rk ? "Rekabet · " + DUELS[me.rk.m].name : "Rekabet isteği gönder" + (me.kupa ? " · " + me.kupa + " kupa" : ""), rivalSheet, me.rk ? "primary" : ""),
    me.taksi && n("Vardiyayı bitir · " + me.taksi.sum + " ₺ kazandın", endShift, "primary"),
    n("Mahalle hayatı" + (me.hedef ? " · köşe saldırı altında" : debts(me).length ? " · " + debts(me).length + " borç" : ""), lifeSheet),
    n("Soygun defteri" + (goodsLeft(me) ? " · elinde " + goodsLeft(me) + " mal" : ""), heistSheet),
    room && n("Hızlı mesaj", talkSheet),
    n("Motorlarım", () => motorsSheet()),
    t("Banka · " + me.bank + " ₺"));
  let i = e();
  (n("100 ₺ yatır", () => doAct("deposit"), "", i),
    n("100 ₺ çek", () => doAct("withdraw"), "", i),
    room && n("Davet et · " + (1 + peers.length) + " kişi", inviteSheet, "primary"),
    me.job &&
      n("Teslimatı göster", () => {
        ((goal = me.job), closeSheet());
      }),
    n("Yarış" + (me.medals?.some((v) => v) ? " · " + me.medals.map((v) => ["–", "🥉", "🥈", "🥇"][v] || "–").join(" ") : ""), raceSheet),
    n("Harita", mapSheet),
    n("Navigasyon", navSheet),
    me.taksi || n("Taksi çağır", taxiSheet),
    !me.ride && n(me.dance ? "Oyunu bırak" : "Zeybek oyna", () => doAct("dance")),
    n("Kartal Silah · Yol göster", () => {
      ((goal = 8), closeSheet(), toast("Çay Ocağı yanındaki sarı halkaya git"));
    }),
    me.taksi || n("Kurye merkezine dön", () => doAct("home")));
}
// --- Soygunun ekranları ---
const HEIST_VOICES = { e1: 0, k3: 1, k9: 3, e4: 4 }; // bankada konuşanın yeri (halls.js, BANK_FOLK)
/** İçerideki kişinin ya da Köstebek'in sözü: yazısı üstte, sesi kendisinden */
function heistSays(who, voice, line) {
  toast(who + " · " + lineText(line), 3300);
  view.roomTalk(HEIST_VOICES[voice] ?? -1);
  events.push({ k: "say", key: "s", voice, line, near: true });
}
const placeNamed = (name) => PLACES.findIndex((q) => q[0] === name),
  headFor = (i, text) => () => ((goal = i), closeSheet(), toast(text, 2800));
/** Telefon → Soygun defteri: malzeme, işlerin durumu, elindeki mal */
function heistSheet() {
  let { btn: n, p } = openSheet("Soygun defteri"),
    state = (slot) => refusal(me, slot, peers) || "Hazır, girebilirsin",
    villa = Array.from({ length: SLOTS - 2 }, (_, i) => i + 2).find((i) => !refusal(me, i, peers)) || 2;
  p("Malzeme · " + GEAR.map((g, i) => (me.tools & (1 << i) ? "✓ " : "○ ") + g.name).join("   "));
  (me.tools & 7) !== 7 && n("Malzeme Kartal Silah’ta · Yol göster", headFor(8, "Kartal Silah’a gir, malzeme listenin altında"));
  p("1 · Çınar Market · kolay iş. Kapıda “Maskeli gir”e bas, kasanın önünde dur; para dolunca çık. Sevim düğmeye uzanmadan kaçarsan polis hiç gelmez.");
  n(state(0) + " · Yol göster", headFor(1, "Kapıda “Maskeli gir”e bas"));
  p("2 · Zeytin Bank · 08.00–18.00. Önce maskesiz gir ve parlayan üç yeri incele (" + [1, 2, 4].filter((b) => me.scout & b).length + "/3). Sonra maske ve çantayla dön, kasanın dört pimini oturt; 60 saniye dolunca alarm çalar. Arkada bir çıkış daha var.");
  n(state(1) + " · Yol göster", headFor(placeNamed("Zeytin Bank"), "Banka köprünün öte yakasında"));
  p("3 · Villalar · yalnız gece, 21.00–05.00. Maymuncukla kapıyı aç, koşmadan gez, parlayan eşyayı topla. Göz dolarsa ev sahibi uyanır.");
  n(state(villa) + " · Yol göster", headFor(placeNamed("Villalar"), "Villaların kapısındaki halkada “Kilidi aç”a bas"));
  let have = (me.goods || []).flatMap((c, i) => (c ? c + " " + GOODS[i][0] : []));
  p(have.length ? "Elindeki mal · " + have.join(", ") + " · bugün " + stockWorth(me) + " ₺ eder" : "Villadan çıkan malı geceleri Köstebek alır; konteynerlerin arasında bekler.");
  n("Köstebek · Yol göster", headFor(placeNamed("Köstebek"), "Karşı sanayideki konteynerlerin orada, yalnız gece"), have.length ? "primary" : "");
  let [a, b, c, d] = me.robs || [0, 0, 0, 0];
  p("Biten işler · market " + a + ", banka " + b + ", villa " + c + (d ? " (" + d + " sessiz)" : "") + (me.sold ? " · satış " + me.sold + " ₺" : ""));
  p("Arkadaşların yakındaysa “Soyguna katıl”a basar: içerideki kasacı, kapıdaki gözcü, araçtaki şoför olur; para eşit bölünür. Yakalanırsan yalnız o işin parası gider.");
}
/** Bankanın gişesi */
function tellerSheet() {
  let { btn: n, p, row } = openSheet("Zeytin Bank · Gişe"),
    act = (name) => () => (doAct(name), tellerSheet());
  p("Hesabında " + me.bank + " ₺, cebinde " + me.cash + " ₺ var.");
  let a = row(),
    b = row();
  n("100 ₺ yatır", act("deposit"), "", a).disabled = me.cash < 100;
  n("Hepsini yatır", act("depositHep"), "", a).disabled = me.cash < 100;
  n("100 ₺ çek", act("withdraw"), "", b).disabled = me.bank < 100;
  n("Hepsini çek", act("withdrawHep"), "", b).disabled = me.bank < 100;
  n("Kapat", closeSheet, "primary");
}
/** Gizli alıcı: malı satın alır, gecede bir kez pazarlık eder. */
function buyerSheet(again) {
  if (wanted(me)) return toast("Peşinde polis varken Köstebek ortaya çıkmaz", 2600);
  again === true || greetBuyer(me);
  if (!goodsLeft(me)) return again === true ? closeSheet() : undefined;
  let { btn: n, p } = openSheet("Köstebek · " + purse()),
    act = (name) => () => {
      let said = act2(name);
      buyerSheet(true);
      /₺$/.test(said) && sound?.play({ k: "coin" });
    },
    act2 = (name) => {
      let said = heistMove(me, name, peers);
      persist();
      return said;
    };
  p("Fiyatlar her gün değişir" + (me.deal?.[0] === dayNow() ? " · bu gece pazarlık ettin" : ""));
  GOODS.forEach(([name], i) => me.goods[i] && n(name + (me.goods[i] > 1 ? " × " + me.goods[i] : "") + " · " + priceOf(me, i) + " ₺", act("sat" + i)));
  n("Hepsini sat · " + stockWorth(me) + " ₺", act("satHep"), "primary");
  me.deal?.[0] !== dayNow() && n("Pazarlık et", act("pazarlik"));
}
/** Kilidin iğnesi yeşildeyken basılır; parmak değer değmez işler. */
function pinTap() {
  let e = act(me, "pim", peers);
  e && toast(e, 1400);
}
let dialHeld = !1,
  dialPins = -1,
  heistBar = -1,
  heistKind = "";
const bells = new Map(); // alarmı çalan yer -> [çalmaya başladığı an, son vuruş]
for (let id of ["dial", "interact"])
  ui(id).addEventListener("pointerdown", (e) => {
    if (ui("dial").hidden) return;
    (e.preventDefault(), (dialHeld = !0), pinTap());
  });
ui("dial").onclick = () => (dialHeld = !1);
const pinClick = () => (dialHeld ? (dialHeld = !1) : pinTap());
/** Her karede: kilidin iğnesi ve çalan alarm zili */
function heistTick(now) {
  let own = me.rob || me.join,
    lock = !inMenu && !range && ui("modal").hidden && own?.lock,
    d = ui("dial");
  if (d.hidden !== !lock) d.hidden = !lock;
  if (lock) {
    let [zone, needle] = [d.querySelector(".zone"), d.querySelector(".needle")];
    zone.style.strokeDasharray = 2 * lock.w + " 1";
    zone.style.strokeDashoffset = lock.w - lock.z;
    needle.style.rotate = lock.a + "turn";
    d.classList.toggle("bad", lock.bad > 0);
    let key = own.pins + "/" + (me.rob?.s > 1 ? 2 : 4);
    if (dialPins !== key) ((dialPins = key), (d.querySelector("b").textContent = key));
  }
  if (inMenu || range) return void bells.clear();
  for (let q of [me, ...peers]) {
    let r = q.rob;
    if (!r?.alarm || r.s > 1) continue;
    let b = bells.get(r.s);
    if (!b) bells.set(r.s, (b = [now, 0]));
    if (now - b[0] > 45e3 || now - b[1] < 560) continue;
    b[1] = now;
    let [x, z] = r.s ? HALLS[1].door : PLACES[1].slice(1);
    Math.hypot(me.x - x, me.z - z) < 90 && prefs.sound && sound?.play({ k: "bell", x, z, in: slotOf(roomAt(me.x, me.z)) === r.s });
  }
  for (let s of bells.keys()) [me, ...peers].some((q) => q.rob?.s === s && q.rob.alarm) || bells.delete(s);
}
/** Soygunun olayları */
function heistEvent(e) {
  if (e.k === "talk") return e.me ? tell("me", e.line, holdFor(e.voice, e.line, 120)) : heistSays(e.who, e.voice, e.line);
  if (e.k === "alarm") (view.shake(0.3), buzz(90));
  else if (e.k === "vault") (view.shake(0.22), buzz(60));
  else if (e.k === "pin") buzz(24);
  else if (e.k === "miss") buzz(45);
  else if (e.k === "unlock") ((camYaw = me.a), (camPitch = 0), (doorYaw = me.a), resetInput(), buzz(30), toast("İçeridesin · koşma, parlayan eşyayı topla", 2800));
  else if (e.k === "heist") {
    let got = [e.cash >= 10 && e.cash + " ₺", e.goods.length && e.goods.length + " parça mal"].filter(Boolean).join(" ve ");
    if (e.win) {
      toast((e.by ? "Payın geldi · " : e.quiet ? "Tereyağından kıl çeker gibi · " : "Soygun tamam · ") + (got || "eli boş") + (e.mates ? " · " + (e.mates + 1) + " kişiye bölündü" : "") + (e.goods.length ? " · Köstebek’e sat" : ""), 5200);
      sound?.play({ k: "win" });
      if (e.goods.length && goal >= 0 && !me.job) goal = placeNamed("Köstebek");
    } else toast("Bu işin kazancı gitti · " + got, 4200);
    persist();
  }
}
// --- Mahalle hayatının ekranları: sohbet, butik, ev, taksi, köşeler ---
const at2 = ({ x, z }) => ({ x, z }),
  minutes = (t) => Math.floor(t / 3600) + ":" + String(Math.floor(t / 60) % 60).padStart(2, "0"),
  hhmm = (m) => String(Math.floor(m / 60) % 24).padStart(2, "0") + "." + String(Math.floor(m) % 60).padStart(2, "0"),
  stars = (k) => "★".repeat(k) + "☆".repeat(5 - k);
/** Nermin'in sözü: sesi duyulur, yazısı dönen metindir. */
function nerminSays(i) {
  const line = lineOf("sohbet9", i);
  events.push({ k: "say", key: "s", voice: "n0", line, near: true });
  return "Nermin · " + lineText(line);
}
function openChat(t) {
  if (stage.on || race || aloft || inMenu || range || me.ride || helpless(me)) return;
  if (wanted(me)) return toast("Önce polisi atlat", 2200);
  (putAway(me), delete me.dance, resetInput());
  stage.chat({ purse: () => purse(), ...t });
}
/** Dükkânın sahibiyle sohbet; 9 Nermin'dir. */
function chatKeeper(k) {
  if (shopOwner(k)) return keeperSays(k, KEEPERS[k][4]);
  const own = k === NERMIN,
    at = own ? { x: BUTIK.at[0] + BUTIK.keeper[0], z: BUTIK.at[1] + BUTIK.keeper[1] } : { x: KEEPERS[k][0] - 1.05, z: KEEPERS[k][1] - 2 };
  openChat({
    key: "s",
    voice: own ? "n0" : "s" + k,
    name: FOLK[k].who,
    desk: true,
    at,
    ...keeperTalk(me, k, {
      day: dayNow,
      buy: (t) => act(me, t, peers),
      house: (n) => houseTalk(n, persist),
      done: persist,
      hello: () => (own ? lineOf("sohbet9", 0) : lineOf("esnaf", k === 0 ? (me.job ? 1 : 2) : KEEPERS[k][4])),
    }),
  });
}
/** Ateşin başındaki tayfayla sohbet: adlarına ilk oturan konuşur. */
function chatCrew(id) {
  const c = CREWS[id],
    p = crewPeople(c)[0];
  openChat({
    key: "c" + id * 5,
    voice: spokesman(id),
    name: c.name,
    cls: SIDES[holder(me, id)].cls,
    at: { x: p.x, z: p.z, low: c.alley == null ? 0 : 0.34 },
    ...turfTalk(me, id, persist),
    close: () => me.savas && toast("Yumruk yumruğa · beşini de yere ser", 2800),
  });
}
/** Yanında konuşulabilecek biri: [düğmenin yazısı, iş] ya da null */
function talkNear(t, hall) {
  if (hall) return hall.id === "butik" ? ["Sohbet et", () => chatKeeper(NERMIN)] : null;
  if (t >= 0) return FOLK[t] && !shopOwner(t) ? ["Sohbet et", () => chatKeeper(t)] : null;
  if (me.ride || me.pr || me.savas || me.taksi || me.mask || wanted(me) || inFight(me) || (tellable(me, room) && watchOf(me) >= 0)) return null;
  const id = CREWS.findIndex((c, i) => Math.hypot(c.x + 1.55 - me.x, c.z - me.z) < 3.4 && !(me.calm?.[i] > 0) && !crewBusy.has(i * 5));
  return id < 0 ? null : ["Tayfayla konuş", () => chatCrew(id)];
}
/** Caminin, butiğin ve evinin içindeki düğme */
function hallAct(hall, room) {
  if (hall.id === "cami") return [!me.pr ? "Namaz kıl" : me.pr.s === 2 ? "" : "Namazı bitir", () => doAct("namaz")];
  if (hall.id === "butik") return ["Kıyafetler", () => wearSheet(true)];
  const h = homeOf(room);
  if (h < 0 || !hostHere(me, h, peers)) return null;
  return { yatak: ["Uyu", sleepSheet], dolap: ["Gardırop", () => wearSheet(false)], buz: ["Bir şeyler ye", () => doAct("evBuz")], garaj: hasHome(me, h) && ["Garaj", garageSheet] }[homeSpot(me, h)] || null;
}
/** Butiğin askıları (shop) ya da evdeki gardırop: seçtiğin önce üstünde denenir. */
function wearSheet(shop) {
  let { btn, row, p } = openSheet(shop ? "Nermin Butik" : "Gardırop"),
    title = ui("sheet").querySelector("h2"),
    slot = 0,
    pick = -1,
    tried = false;
  if (!shop && !me.dolap) p("Dolabın boş. Şapka, gözlük, çanta ve yeni renkler Nermin Butik’te.");
  preview = { style: me.style, coat: me.coat, helmet: !1, yaw: 2.82, wear: [...(me.wear || [0, 0, 0, 0])], ...(shop ? { x: BUTIK.at[0] + BUTIK.stand[0], z: BUTIK.at[1] + BUTIK.stand[1] } : {}) };
  ui("modal").classList.add("fitting");
  let tabs = row(),
    list = document.createElement("div"),
    said = p(""),
    foot = row();
  ((tabs.className = "row tabs"), (list.className = "rack"), (said.className = "said"));
  tabs.after(list);
  let turn = btn("Döndür", () => ((preview.yaw += Math.PI / 4), (lastDraw = -1e3)), "", foot),
    go = btn("", () => take(), "primary", foot);
  // 4. yer kumaş rengidir: ilk altısı herkeste vardır, eksi sayıyla tutulur (−2 … −7)
  const base = (i) => i < -1,
    coat = (i) => (base(i) ? -i - 2 : WEAR[i][3]),
    worn = (i) => (slot === 4 ? me.coat === coat(i) : wornAt(me, slot) === i),
    mine = (i) => base(i) || owns(me, i),
    put = (c) => ((me.coat = prefs.coat = c), store("prefs", prefs));
  function take() {
    if (pick === -1) return;
    if (slot === 4 && mine(pick)) put(coat(pick));
    else {
      let cash = me.cash,
        note = act(me, "giy" + pick, peers);
      if (boughtWear(note)) {
        said.textContent = nerminSays(14);
        slot === 4 && put(coat(pick));
        sound?.play({ k: "coin" });
        cash - me.cash < 1 || (shownCash = me.cash);
        / deftere yazıldı/.test(note) && toast(note, 2600);
      } else if (!owns(me, pick)) said.textContent = note;
      preview.wear = [...(me.wear || [0, 0, 0, 0])];
    }
    (persist(), draw());
  }
  function choose(i) {
    pick = i;
    if (slot === 4) preview.coat = coat(i);
    else preview.wear[slot] = i + 1;
    if (shop && !tried && !mine(i)) ((tried = true), (said.textContent = nerminSays(13)));
    draw();
  }
  function draw() {
    lastDraw = -1e3;
    title.textContent = (shop ? "Nermin Butik · " : "Gardırop · ") + purse();
    tabs.replaceChildren();
    SLOT_NAMES.forEach((q, k) =>
      btn(q, () => ((slot = k), (pick = -1), (preview.wear = [...(me.wear || [0, 0, 0, 0])]), (preview.coat = me.coat), draw()), k === slot ? "primary" : "", tabs).setAttribute("aria-pressed", String(k === slot)),
    );
    let top = list.scrollTop;
    list.replaceChildren();
    let all = [...(slot === 4 ? [0, 1, 2, 3, 4, 5].map((c) => -c - 2) : []), ...WEAR.map((w, i) => i).filter((i) => WEAR[i][1] === slot && (shop || owns(me, i)))];
    for (let i of all) {
      let b = btn("", () => choose(i), i === pick ? "on" : "", list),
        name = document.createElement("b"),
        note = document.createElement("small");
      name.textContent = slot === 4 ? coatName(coat(i)) : WEAR[i][0];
      note.textContent = worn(i) ? "Üstünde" : mine(i) ? "Dolabında" : priceOfWear(me, i) + " ₺";
      if (slot === 4) {
        let dot = document.createElement("i");
        dot.style.background = COATS[coat(i)];
        b.append(dot);
      }
      b.append(name, note);
    }
    all.length || list.append(Object.assign(document.createElement("p"), { textContent: "Burası boş" }));
    list.scrollTop = top;
    go.textContent = pick === -1 ? "Bir şey seç" : !mine(pick) ? "Al · " + priceOfWear(me, pick) + " ₺" : slot === 4 ? "Giy" : worn(pick) ? "Çıkar" : "Tak";
    go.disabled = pick === -1 || (slot === 4 && worn(pick));
  }
  draw();
}
/** Yatak: tek başınayken ve gökyüzü dönüyorsa saat de ilerler. */
function sleepSheet() {
  if (room || dark || prefs.dayMode !== 2 || taleHold(me) || me.hedef) return doAct("evUyu");
  let { btn: n, p } = openSheet("Yatak · saat " + hhmm(worldTime % 1440));
  p("Uyuyunca canın dolar, saat ilerler.");
  for (let [text, m] of [["Sabaha kadar uyu", 450], ["Akşama kadar uyu", 1290]])
    n(text + " · " + hhmm(m), () => {
      closeSheet();
      blackout(() => {
        doAct("evUyu");
        clockSkew += ((m - (worldTime % 1440) + 1440) % 1440) * 1e3; // oyunun bir dakikası bir saniyedir
      }, "Zzz…");
    });
  n("Biraz uzan", () => doAct("evUyu"));
}
/** Evin garajı: seçilen araç bakımlı olarak kapının önüne gelir. */
function garageSheet() {
  let { btn: t, p } = openSheet("Garajın");
  p("Seçtiğin araç kapının önüne gelir.");
  for (let b of [...new Set([...Object.keys(me.fleet).map(Number), 1])]) {
    let card = t("", () => doAct("evAl" + b), "ridecard"),
      text = document.createElement("span"),
      name = document.createElement("b"),
      note = document.createElement("small");
    name.textContent = VEHICLES[b].name;
    note.textContent = (me.b === b && me.park ? "Şu an kullandığın" : "Garajda") + (me.fleet[b]?.kit ? " · motoru güçlü" : "") + (me.fleet[b]?.ni ? " · nitrolu" : "");
    (text.append(name, note), card.append(ridePhoto(b), text));
  }
}
function startShift() {
  closeSheet();
  let no = cabShut(me);
  if (no) return toast(no, 2400);
  curtain(() => (doAct("taksiBasla"), (camYaw = me.a), (camPitch = rideLook = 0)), "Taksi hazırlanıyor…");
}
function endShift() {
  closeSheet();
  if (me.fare) return toast("Önce müşteriyi indir", 2200);
  if (Math.abs(me.v) > 0.6) return toast("Önce dur", 2200);
  curtain(() => (doAct("taksiBitir"), (camYaw = me.a), (camPitch = rideLook = 0)), "Taksi durağa dönüyor…");
}
/** Telefon → Mahalle hayatı: köşeler, veresiye defteri, taksi, ev ve butik */
function lifeSheet() {
  let { btn: n, p } = openSheet("Mahalle hayatı · " + purse()),
    corner = nextCorner(me),
    near = CREWS.map((c, i) => i).sort((a, b) => dist(me, CREWS[a]) - dist(me, CREWS[b]))[0];
  p("Tayfalar · " + (me.taraf ? SIDES[me.taraf].from + " · " + heldBy(me, me.taraf) + "/" + CORNERS + " köşe · " : "") + turfNews(me));
  if (!me.taraf || corner >= 0) {
    let id = me.taraf ? corner : near;
    n(CREWS[id].name + " · Yol göster", headFor(9 + id, me.taraf ? "Yanlarına git, “Tayfayla konuş”a bas" : "Ateşin başındakilere selam ver, sonra konuş"), me.hedef ? "primary" : "");
  }
  let book = debts(me);
  p(book.length ? "Veresiye defteri · toplam " + book.reduce((a, q) => a + q[1], 0) + " ₺" : "Veresiye defteri · borcun yok");
  for (let [k, sum, left] of book)
    n(FOLK[k].who + " · " + sum + " ₺ · " + (left > 0 ? Math.ceil(left / 86400) + " gün kaldı" : "gecikti") + " · Öde", () => {
      let paid = settle(me, k);
      (persist(), paid && sound?.play({ k: "coin" }), lifeSheet());
      paid ? toast(FOLK[k].who + " · " + paid + " ₺ ödendi" + (owed(me, k) ? ", kalan " + owed(me, k) + " ₺" : ", borcun bitti"), 2600) : toast("Cebinde para yok", 2200);
    }, left > 0 ? "" : "primary").disabled = me.cash < 1;
  p("Dostluk · " + Object.keys(FOLK).map((k) => FOLK[k].who + " " + trust(me, +k)).join(", "));
  p("Taksicilik · " + (me.yolcu ? me.yolcu + " müşteri, " + (me.bes || 0) + " kez beş yıldız" : "duraktan sarı arabayı al, müşteri taşı"));
  if (me.taksi) n("Vardiyayı bitir", endShift);
  else {
    let stand = PLACES.map((q, i) => i).filter((i) => ACTS.some((s) => s.act === "taxi" && s.name === PLACES[i][0])).sort((a, b) => distTo(me, a) - distTo(me, b))[0];
    n(PLACES[stand][0] + " · Yol göster", headFor(stand, "Durakta “Taksiye bin”e bas, “Taksiye çık”ı seç"));
  }
  HOMES.forEach((h, i) =>
    hasHome(me, i)
      ? n("Evim · " + h.where + " · Yol göster", headFor(placeNamed(HALLS[h.hall].name), "Kapıdaki halkada “Evine gir”e bas"))
      : n("Satılık " + h.kind.toLowerCase() + " · " + h.price + " ₺ · Ali’ye git", headFor(6, "Taş Ev’de Ali’yle konuş, “Satılık ev var mı?” de")),
  );
  n("Nermin Butik · Yol göster", headFor(placeNamed("Nermin Butik"), "Ege Kurye’nin adasında, arka caddede"));
}
var beforeRaid = null; // baskından önceki hedef; baskın bitince geri gelir
/** Köşelerin, taksinin ve veresiye defterinin haberleri */
function lifeEvent(e) {
  let ring = () => (sound?.play({ k: "beep", f: 880, d: 0.08 }), setTimeout(() => sound?.play({ k: "beep", f: 1320, d: 0.12 }), 110), buzz(30));
  if (e.k === "borc") {
    ring();
    toast(FOLK[e.who].who + " · " + lineText(e.line), 4200);
    events.push({ k: "say", key: "s", voice: e.who === NERMIN ? "n0" : "s" + e.who, line: e.line, near: true });
  } else if (e.k === "bolge") {
    if (e.dues) return toast("Bölge payı · +" + e.dues + " ₺", 2600);
    if (e.warn) {
      (ring(), toast("Köşen saldırı altında · " + e.name + " · 3 dakikan var", 4600));
      if (!me.job) ((beforeRaid = goal), (goal = 9 + e.id));
    } else if (e.start) toast("Köşeyi koru! · " + e.name, 2800);
    else if (e.win) {
      sound?.play({ k: "win" });
      e.all ? stage.ending("BÜTÜN MAHALLE SİZİN", SIDES[me.taraf].name, "Yedi köşe de sizde · +" + e.pay + " ₺") : toast("Köşe sizin · " + e.name + " · +" + e.pay + " ₺", 4200);
    } else (sound?.play({ k: "bad" }), toast(e.lost ? e.name + " karşı tarafa geçti" + (e.late ? ", yetişemedin" : "") : "Bu sefer olmadı, köşe onlarda kaldı", 4200));
    if (beforeRaid !== null && !e.warn && !e.start) {
      if (goal === 9 + e.id && !me.job) goal = beforeRaid;
      beforeRaid = null;
    }
    persist();
  } else if (e.call) (ring(), toast("Müşteri el kaldırdı · " + e.far + " m", 2600));
  else if (e.board) toast("Adres · " + e.name, 3200);
  else if (e.done) (sound?.play({ k: "win" }), toast(stars(e.stars) + " · " + e.fare + " ₺" + (e.tip ? " + " + e.tip + " ₺ bahşiş" : "") + (e.bonus ? " + " + e.bonus + " ₺ prim" : ""), 4200), persist());
  else if (e.end) toast(e.n ? "Vardiya bitti · " + e.n + " müşteri · " + e.sum + " ₺ · " + e.stars.toFixed(1).replace(".", ",") + " yıldız" + (e.cost ? " · tamir −" + e.cost + " ₺" : "") : "Vardiya bitti" + (e.cost ? " · tamir −" + e.cost + " ₺" : ""), 4600);
  else toast(e.text || e.note, 2800);
}
/** Yakındaki butiğin, taksi durağının ve müşterinin sesleri önceden iner. */
const lifeVoices = () => [
  ...(Math.hypot(me.x - 27, me.z - 12) < 34 ? ["n0"] : []),
  ...(me.taksi || ACTS.some((q) => q.act === "taxi" && Math.hypot(q.x - me.x, q.z - me.z) < 30) ? ["t0"] : []),
  ...(me.taksi?.who >= 0 ? [voiceOf("w", me.taksi.who)[0]] : []),
];
/** Hikâyenin bölümleri, Kübra'nın güveni ve şu anki hedef. */
function taleSheet() {
  let { btn: n, p } = openSheet("Kızıl 07"),
    q = taleOf(me);
  p("Kübra’nın gözünde: " + (q.c >= LAST ? prefs.name : trustName(q.t)));
  let bar = document.createElement("div");
  ((bar.className = "trust"), (bar.innerHTML = "<i></i>"), (bar.firstChild.style.width = clamp(((q.t + 1) / 13) * 100, 4, 100) + "%"));
  ui("sheet").append(bar);
  if (q.s === "bekle") p("Önce bir paket teslim et. Murat sonra seni arayacak.");
  CHAPTERS.forEach((c, i) => {
    if (i === 10 && q.y.teklif < 2) return; // yalnızca Barış'ın arabasını alana açılır
    let done = i !== q.c && (i < q.c || chapterDone(q, i)),
      now = i === q.c && i < LAST;
    p((done ? "✓ " : now ? "▶ " : "🔒 ") + chapterNo(q, i) + ". " + c.name + (done || now ? " · " + c.about : ""));
  });
  if (q.c >= LAST) p("Hikâye bitti. Bölümleri baştan oynayıp başka cevaplar verebilirsin.");
  let to = taleAim(me);
  to && n("Hedefi göster · " + to.name, () => ((goal = -1), closeSheet()), "primary");
  CHAPTERS.forEach(
    (c, i) =>
      canReplay(q, i) &&
      n(chapterNo(q, i) + ". bölümü baştan oyna", () => {
        (closeSheet(), replay(me, i), persist());
      }),
  );
}
/** Telefondaki mesajlar: kişi listesi ve yazışma. */
function threadsSheet() {
  let { btn: n } = openSheet("Mesajlar"),
    q = taleOf(me),
    fresh = new Set(q.m.filter((id) => !q.o[id]).map((id) => MESSAGES[id].from));
  [...new Set([...q.m].reverse().map((id) => MESSAGES[id].from))].forEach((who) => n((fresh.has(who) ? "● " : "") + who, () => threadSheet(who), fresh.has(who) ? "primary" : ""));
}
function threadSheet(who) {
  let { btn: n } = openSheet(who),
    q = taleOf(me),
    box = document.createElement("div"),
    line = (text, mine) => {
      let e = document.createElement("p");
      ((e.textContent = text), mine && (e.className = "me"), box.append(e));
    },
    ask;
  box.className = "talk";
  ui("sheet").append(box);
  for (let id of q.m) {
    let m = MESSAGES[id];
    if (m.from !== who) continue;
    q.o[id] = 1;
    line(m.text.replace("{ad}", prefs.name));
    let a = m.ask?.[q.a[id]];
    a ? (line(a[0], !0), line(a[1])) : m.ask && (ask = [id, m.ask]);
  }
  persist();
  ask && ask[1].forEach(([text], i) => n(text, () => ((q.a[ask[0]] = i), persist(), threadSheet(who)), "primary"));
  n("Kapat", closeSheet);
}
function pauseSheet() {
  let { btn: n, p: t } = openSheet("Oyun menüsü");
  (n("Devam et", closeSheet, "primary"),
    n("Nasıl oynanır?", helpSheet),
    n("Ayarlar", settingsSheet),
    room ? n("Arkadaş davet et · " + room, inviteSheet) : n("Arkadaşlarla oyna", () => ui("online").click()),
    room
      ? t("Çevrim içi oyun devam ediyor. İlerlemen bu tarayıcıya kaydedilir.")
      : n("Kaydet", () => {
          persist() && toast("Kaydedildi");
        }),
    n("Ana menü", toMenu),
    matchMedia("(any-pointer:fine)").matches &&
      t(
        "Klavye · WASD/oklar: hareket · Shift: koş, tek teker · Boşluk: fren · E: etkileşim · F: bin, in, çık · Q/R: kamerayı döndür · C: kamera · Z: kendi gözünden / arkadan · M: harita · T: telefon · J/K/L/I: yumruk, tekme, gard, savuştur · G: selam · H: korna · Esc: menü",
      ));
}
ui("character").onclick = () => characterSheet();
ui("who").onclick = () => ((prefs.style = prefs.style === KUBRA_STYLE ? HERO_STYLE : KUBRA_STYLE), refreshMenu(), (lastDraw = -1e3));
/** Web sayfasındaki sürüm; öğrenilemezse "". Sayfanın tarayıcıda saklanan kopyası da tazelenir. */
async function newestVersion() {
  try {
    let r = await fetch(location.pathname, { cache: "reload" });
    return r.ok ? versionIn(await r.text()) : "";
  } catch {
    return "";
  }
}
var lastLook = 0;
/** Yeni sürüm çıktıysa: menüde beklerken sayfa kendiliğinden bir kez yenilenir, oyundayken haber verilir. */
async function lookForUpdate() {
  if (onClaude() || !VERSION || Date.now() - lastLook < 6e5) return;
  lastLook = Date.now();
  let v = await newestVersion();
  if (!v || newer(v, VERSION) <= 0) return;
  ui("refresh").classList.add("fresh");
  if (!inMenu) return void toast("Yeni sürüm çıktı (v" + v + "). Ana menüden Güncelle’ye bas.", 4500);
  try {
    // davet bağlantısıyla yeni açılan sayfa da yenilenir; odaya girmeye başlayan rahatsız edilmez
    if (sessionStorage.getItem("yenilendi") === v || room || !(ui("modal").hidden || (hashRoom() && performance.now() < 8e3))) return;
    sessionStorage.setItem("yenilendi", v);
  } catch {
    return;
  }
  location.reload();
}
ui("refresh").onclick = async (n) => {
  n.currentTarget.disabled = !0;
  onClaude() || (await Promise.race([newestVersion(), new Promise((a) => setTimeout(a, 4e3))]));
  location.reload();
};
document.addEventListener("visibilitychange", () => document.hidden || lookForUpdate());
setTimeout(lookForUpdate, 1500);
ui("play").onclick = () => (prefs.name ? startSolo() : characterSheet(startSolo));
ui("online").onclick = () => (prefs.name ? onlineSheet() : characterSheet(onlineSheet));
document.querySelector(".settings").onclick = settingsSheet;
document.querySelector(".sound").onclick = () => {
  ((prefs.sound = !prefs.sound), startAudio(), refreshMenu());
};
ui("front").onclick = () => ((mounting = !0), (camPitch = 0));
ui("mapBtn").onclick = () => (race ? raceSheet() : mapSheet());
ui("nav").onclick = () => (race ? raceSheet() : navSheet());
ui("phone").onclick = phoneSheet;
ui("pause").onclick = pauseSheet;
ui("goz").onclick = () => {
  prefs.goz = !prefs.goz;
  (store("prefs", prefs), (camPitch = 0), (rideLook = 0), prefs.goz || (mounting = !0));
  toast(prefs.goz ? "Bakış · Kendi gözünden" : "Bakış · Arkadan", 1100);
};
ui("cam").onclick = () => {
  if (eyesOn(me)) return ui("goz").click();
  zoom = zoom === 1 ? 1.55 : zoom > 1 ? 0.72 : 1; // yalnızca uzaklık değişir, bakılan yön kalır
  toast("Kamera · " + (zoom === 1 ? "Normal" : zoom > 1 ? "Uzak" : "Yakın"), 1100);
};
function needsMotorSheet() {
  return me.ride
    ? !1
    : me.park
      ? Math.hypot(me.x - me.park.x, me.z - me.park.z) > 2.25
      : !ownRide(me) && !me.job && !me.xp;
}
ui("mount").onclick = () =>
  me.seat ? hopOff() : roomAt(me.x, me.z) >= 0 ? doAct("leave") : needsMotorSheet() ? motorsSheet() : doAct("ride");
var hungry = !1,
  interactFn,
  doorYaw,
  shownCash = -1;
ui("interact").onclick = () => interactFn?.();
var extraFn; // soygunun ikinci düğmesi
ui("extra").onclick = () => extraFn?.();
/** Şu anki hedefin adı: hedef değişince mavi çizgi yeniden çıkar. */
var routeKey = () => goal + "|" + (goal === -3 ? follow : aim().name);
/** Mavi yol çizgisi: gidilecek belli bir yer varsa kendiliğinden görünür, yarışta görünmez. */
function routeShown() {
  if (race) return !1;
  return routeOn || (!aim().loose && muted !== routeKey());
}
/** Yolu haritalardaki gibi çizer: beyaz kenarlı mavi çizgi. zm: haritanın kısalttığı yerler */
function strokeRoute(g, path, w, zm = (z) => z) {
  ((g.lineJoin = g.lineCap = "round"), g.beginPath());
  for (let [x, z] of path) g.lineTo(x, zm(z));
  ((g.strokeStyle = "white"), (g.lineWidth = w), g.stroke());
  ((g.strokeStyle = "#1f7bff"), (g.lineWidth = w * 0.66), g.stroke(), (g.lineCap = "butt"));
}
/** Yol tarifi: hedefe giden yolu izler, sıradaki dönüşü hedef kutusunun altına yazar. */
var guide = makeGuide(),
  guided = { at: 0, way: "", since: 0, left: 0 },
  ARROWS = { düz: "M12 20V5M6 11l6-6 6 6", sağ: "M7 20v-7a4 4 0 0 1 4-4h8M14 4l5 5-5 5", sol: "M17 20v-7a4 4 0 0 0-4-4H5M10 4 5 9l5 5", geri: "M17 20v-9a5 5 0 0 0-10 0v6M3 13l4 4 4-4" };
function updateGuide() {
  let now = performance.now() / 1e3;
  if (now - guided.at < 0.12) return;
  guided.at = now;
  let q = aim(),
    box = ui("turn"),
    straight = Math.hypot(q.x - me.x, q.z - me.z);
  if (routeOn && !race && !me.taksi && !me.rk && straight < (goal === -2 ? 9 : 7) && goal !== -3 && goal !== -4) {
    // vardın: çizgi kendiliğinden kapanır
    (toast("Vardın · " + q.name), (routeOn = !1), (muted = goal >= 0 && goal !== me.job ? routeKey() : ""));
    if (goal === -2) ((goal = me.job || (taleGoal() ? -1 : 0)), (pin = null));
  }
  if (muted && muted !== routeKey()) muted = "";
  if (!routeShown() || q.loose || aloft || roomAt(me.x, me.z) >= 0) {
    (guide.clear(), (guided.left = 0), (box.hidden = !0));
    return;
  }
  guide.update(me.x, me.z, me.a, q.x, q.z, now);
  let way = guide.advice(me.a);
  guided.left = way && straight > 30 ? way.left : 0;
  if (!guided.left || way.left < 40 || race || stage.on || me.dead) return void (box.hidden = !0);
  // "geri dön" bir an ters bakınca değil, gerçekten ters giderken çıkar
  if (way.way !== guided.way) ((guided.way = way.way), (guided.since = now));
  if (way.way === "geri" && (now - guided.since < 1 || !me.ride || me.v < 1)) return;
  let near = way.d < 22,
    text = { geri: "Geri dön", düz: "Düz devam", sağ: "sağa", sol: "sola" }[way.way];
  if (way.way === "sağ" || way.way === "sol") text = near ? text[0].toUpperCase() + text.slice(1) + " dön" : Math.round(way.d / 10) * 10 + " m sonra " + text;
  (box.dataset.way !== way.way && ((box.dataset.way = way.way), box.querySelector("path").setAttribute("d", ARROWS[way.way])), box.lastChild.textContent !== text && (box.lastChild.textContent = text));
  (box.classList.toggle("near", near && way.way !== "düz"), (box.hidden = !1));
}
/** Göstergeye yalnızca değişen değer yazılır: aynısını yazmak da tarayıcıya sayfayı yeniden düzenletir. */
function put(id, key, value) {
  let e = ui(id);
  if (key === "textContent") value = String(value ?? "");
  if (e[key] !== value) e[key] = value;
}
function updateHud() {
  if (isArranging()) return;
  updateGuide();
  applyLayout(prefs, me.ride);
  let n = me.ride,
    nav;
  for (let r of ["gas", "brake"]) put(r, "hidden", !n);
  for (let r of ["left", "right"]) put(r, "hidden", !n || !!prefs.stickDrive);
  if (
    (put("run", "hidden", n),
    put("pad", "hidden", n && !prefs.stickDrive),
    (!rich() && me.cash > shownCash && shownCash >= 0 && sound?.play({ k: "coin" }), (shownCash = me.cash)),
    put("cash", "textContent", purse()),
    put("status", "textContent", room ? (joined ? peers.length + 1 + " çevrim içi" : "Bağlanıyor…") : "Tek oyuncu"),
    (nav = (
      aim().name +
      (aim().loose ? "" : " · " + Math.round(aim().far ?? (guided.left || Math.hypot(me.x - aim().x, me.z - aim().z))) + " m") +
      (me.job && goal === me.job && me.total
        ? me.left > 0
          ? " · " + Math.floor(me.left / 3600) + ":" + String(Math.floor(me.left / 60) % 60).padStart(2, "0")
          : " · süre doldu"
        : "") +
      (me.hedef && !me.savas && !me.taksi && goal === 9 + me.hedef.id ? " · " + minutes(me.hedef.t) : "") +
      (me.cd ? "" : cabLine(me)) +
      (goal === -4 && me.gv ? missionLine(me) : "") +
      (me.rk ? " · " + rivalLine(me, peers) : "")).replace(/ · $/, "")),
    updateCard(),
    put("lift", "hidden", !n || !HANDLING[me.b].wheelie),
    put("horn", "hidden", !n),
    put("speed", "hidden", !n || eyesOn(me)),
    ui("hud").classList.toggle("eyes", eyesOn(me)),
    n)
  ) {
    let r = engineState(me);
    (put("kph", "textContent", Math.round(Math.abs(me.v) * 3.6)),
      put("gear", "textContent", r.gear),
      put("rev", "value", (r.rpm * 100) / r.red),
      put("model", "textContent", VEHICLES[me.b].name));
  }
  if ( (!me.ride && me.v > 5)) me.food <= 0 && !hungry && ((hungry = !0), toast("Karnın aç, yavaş koşuyorsun. Çınar Market’te bir şeyler ye.", 4e3));
  if (me.food > 0) hungry = !1;
  let fresh = tellable(me, room) ? unread(me) : 0;
  if (ui("phone").dataset.new !== (fresh ? String(fresh) : undefined)) fresh ? (ui("phone").dataset.new = fresh) : delete ui("phone").dataset.new;
  ui("hud").classList.toggle("aboard", !!me.seat);
  ui("hud").classList.toggle("praying", !!me.pr);
  put("front", "hidden", !(n || me.seat) || mounting || Math.abs(rideLook) < 0.35);
  put("mount", "hidden", !!aloft || helpless(me) || !!me.pr);
  ui("hud").classList.toggle("aloft", !!aloft);
  let t = roomAt(me.x, me.z),
    e = nearDoor(me),
    hall = HALLS[t - FIRST_HALL],
    q = race || me.seat || aloft || helpless(me) ? null : heistHud(me, peers) || dragHud(me, peers), // soygunun ya da drag yarışının satırı ve düğmeleri
    busy = t >= 0 && hostOf(me, peers)?.rob.st < 2;
  heistBar = q?.bar ?? -1;
  ui("nav").classList.toggle("tale", goal === -1 && !race && !q?.text);
  ui("hud").classList.toggle("heist", !!q?.text);
  heistKind = slotOf(t) === 1 ? "bell" : "";
  (ui("toast").classList.toggle("greeting", t >= 0),
    t >= 0 && (nav = hall ? (me.pr && prayerNow(me.pr).text) || hall.name : PLACES[t][0] + (shopOwner(t) === 1 ? "" : " · " + KEEPER_NAME(t))),
    q?.text && (nav = q.text),
    put("nav", "textContent", nav),
    put("mount", "textContent", t >= 0 ? "Dışarı çık" : me.seat ? "İn" : needsMotorSheet() ? "Motorlarım" : n ? "İn" : isCar(me.b) ? "Araca bin" : "Motora bin"));
  if (q?.leave === !1) put("mount", "hidden", !0);
  let i = "",
    work = !race && !aloft && !busy && !me.taksi && !me.savas && tellable(me, room) && taleAct(me);
  let lift = seatNear();
  if (lift && e >= 0 && Math.hypot(lift.x - me.x, lift.z - me.z) > 1.8) lift = null; // kapının dibindeysen önce kapı
  if (race || me.seat);
  else if (me.taksi && me.ride) {
    if (!me.fare && Math.abs(me.v) < 0.7 && me.taksi.st !== 2 && ACTS.some((s) => s.act === "taxi" && Math.hypot(s.x - me.x, s.z - me.z) < 24)) ((i = "Vardiyayı bitir"), (interactFn = endShift));
  } else if (q?.main || busy) {
    if (q?.main) ((i = q.main[0]), (interactFn = { pim: pinClick, gise: tellerSheet }[q.main[1]] || (() => doAct(q.main[1]))));
  } else if (nearBuyer(me)) ((i = "Köstebek ile konuş"), (interactFn = buyerSheet));
  else if (lift) ((i = (isCar(lift.b) ? "Yanına bin · " : "Arkasına bin · ") + lift.name), (interactFn = () => takeSeat(lift)));
  else if (work) ((i = work.label), (interactFn = () => (work.scene ? startScene(work.scene) : (buzz(20), taleDo(me, work.act)))));
  else if (e >= 0) ((i = e < FIRST_HALL ? "İçeri gir" : hasHome(me, homeOf(e)) && homeOf(e) >= 0 ? "Evine gir" : HALLS[e - FIRST_HALL].label), (interactFn = () => doAct("enter")));
  else if (hall) [i, interactFn] = hallAct(hall, t) || [""];
  else if (t === 8) ((i = "Silahlar"), (interactFn = gunShop));
  else if (t !== 1 && t !== 3 && canTakeJob(me)) ((i = "Paket al"), (interactFn = () => doAct("job")));
  else if ((t === 1 || t === 3) && me.job !== t) ((i = PLACES[t][0]), (interactFn = () => shopSheet(t)));
  else if (t > 0 && me.job === t) ((i = "Teslim et"), (interactFn = () => doAct("finish")));
  else if (t >= 0);
  else if (inGarage(me.x, me.z)) ((i = "Usta Garaj"), (interactFn = () => shopSheet(2)));
  else if (me.job && distTo(me, me.job) < 9) ((i = "Teslim et"), (interactFn = () => doAct("finish")));
  else {
    let r = !guestIn() && !me.taksi && ([1, 2, 3].find((s) => distTo(me, s) < 9) ?? (branchNear(me) > 0 ? branchNear(me) : 0)); // emanet arabayla dükkâna uğranmaz
    r && ((i = distTo(me, r) < 9 ? PLACES[r][0] : r === 2 ? "Modifiye" : "Motor Galerisi"), (interactFn = () => shopSheet(r)));
    let q = ACTS[nearStop(me)];
    if (q && !r) ((i = me.dance ? "Oyunu bırak" : q.label), (interactFn = () => stopAct(q)));
  }
  // sohbet: dükkânda sahibiyle, sokakta tayfayla; asıl düğme boşsa oraya, değilse yanına konur
  let side0 = q?.side;
  let talk = q?.side || work || busy || race || me.seat || helpless(me) ? null : talkNear(t, hall);
  if (talk && !i) (([i, interactFn] = talk), (talk = null), t >= 0 && (i = "Konuş"));
  if (me.ride && Math.abs(me.v) < 2 && !i && !race && !me.kp?.wait && !me.mate && !me.taksi) {
    if (me.kp?.on) Math.abs(me.v) < 0.6 && ((i = "Kübra insin"), (interactFn = () => doAct("kubra")));
    else if (kubraNear(me)) ((i = "Kübra’yı bindir"), (interactFn = () => doAct("kubra")));
  }
  if (me.ride && !race?.count && !side0 && partOf(ownRide(me), "ni")) side0 = [me.nos > 0 ? "NİTRO!" : me.nos ? "Doluyor " + Math.ceil(-me.nos / 60) : "NİTRO", "nitro"];
  if (me.sit) ((i = "Kalk"), (interactFn = () => doAct("otur")), (talk = null));
  else if (!me.ride && !race && !busy && t < 0 && !me.pistol && !helpless(me) && seatAt(me, peers) >= 0) i ? talk || (side0 ??= ["Otur", "otur"]) : ((i = "Otur"), (interactFn = () => doAct("otur")));
  if (me.ride && !i) {
    let p = besideMe();
    if (p) ((i = p.name + " ile yarış"), (interactFn = () => sendDuel(p.tag, SPRINT)));
  }
  if (helpless(me)) i = "";
  if (aloft) ((i = "Dolaptan in"), (interactFn = () => stepDown("Bir tur daha ister misin?")));
  let eye = ui("goz");
  (eye.classList.toggle("on", !!prefs.goz), eye.ariaPressed !== String(!!prefs.goz) && eye.setAttribute("aria-pressed", !!prefs.goz));
  (put("interact", "hidden", !i), put("interact", "textContent", i));
  let side = side0;
  if (talk) side = talk;
  put("extra", "hidden", !side);
  ui("extra").classList.toggle("soft", !!talk);
  if (side) (put("extra", "textContent", side[0]), (extraFn = talk ? side[1] : () => doAct(side[1])));
}
var controls = makeControls({
  floating: () => !!prefs.floatPad,
  playing: () => !inMenu && !range && !stage.on && ui("modal").hidden && !isArranging(),
  look(dx, dy) {
    if (me.pistol && !me.ride) ((dx *= 0.72), (dy *= 0.72)); // nişanda daha ince döner
    camPitch = clamp(camPitch + (dy * 2.25) / innerHeight, -0.94, 1.17);
    if (me.ride || me.seat) rideLook = dragYaw(rideLook, dx, innerWidth);
    else camYaw = dragYaw(camYaw, dx, innerWidth);
  },
  move: (name, down) => fightKey(name, down),
  // ateş tuşu basılıyken parmak kayarsa nişan da kayar; farede kısa tık ateş eder
  aiming: () => !!me?.pistol,
  tap: () => (fightKey("vur", !0), fightKey("vur", !1)),
  pad(button, down) {
    if (!down) return;
    if (stage.on) return void stage.key({ 0: stage.asking ? "Digit1" : "Space", 2: "Digit2", 3: "Digit3", 4: "Digit4", 5: "Digit5", 1: stage.chatting ? "Escape" : "" }[button]);
    let id = { 0: "interact", 2: "@vur", 3: "mount", 1: "@tekme", 4: "cam", 13: "goz", 5: "@siyir", 12: "extra", 8: "mapBtn", 9: "pause" }[button];
    if (!id) return;
    if (id === "pause" && !ui("modal").hidden) return closeSheet();
    if (!ui("modal").hidden || inMenu || range) return;
    if (id[0] === "@") return fightKey(id.slice(1), !0);
    ui(id).hidden || ui(id).click();
  },
});
guardZoom();
// Telefon araya girince (arama, kilit, başka uygulama) ses durur; ilk dokunuşta geri gelir.
for (const type of ["pointerup", "touchend", "keydown"]) window.addEventListener(type, () => audio && audio.state !== "running" && !document.hidden && prefs.sound && audio.resume().catch(() => {}), { capture: true, passive: true });
window.onblur = resetInput;
window.onpagehide = persist;
document.onvisibilitychange = () => {
  (resetInput(),
    persist(),
    document.hidden
      ? (audio?.suspend(), !inMenu && !range && !room && !stage.on && ui("modal").hidden && (pauseSheet(), (frozen = !0)))
      : prefs.sound && audio?.resume());
};
window.onresize = () => {
  (view?.resize(prefs.level), applyLayout(prefs, me.ride, !0));
};
setInterval(persist, 3e3);
var keys = new Set(),
  KEYMAP = {
    KeyW: "u",
    ArrowUp: "u",
    KeyS: "d",
    ArrowDown: "d",
    KeyA: "l",
    ArrowLeft: "l",
    KeyD: "r",
    ArrowRight: "r",
    ShiftLeft: "s",
    ShiftRight: "s",
    Space: "b",
    KeyQ: "q",
    KeyR: "q",
    KeyX: "x",
  };
function applyKeys() {
  let h = (k) => +[...keys].some((c) => KEYMAP[c] === k),
    k = controls.key;
  k.x = h("r") - h("l");
  k.run = k.lift = h("s");
  k.gas = me.ride ? h("u") : 0;
  k.brake = me.ride ? Math.max(h("d"), h("b")) : 0;
  k.y = me.ride ? 0 : h("u") - h("d");
  if (!me.ride && h("x")) ((k.x *= 0.5), (k.y *= 0.5), (k.run = 0)); // sessiz yürüyüş
  controls.refresh();
}
addEventListener("blur", () => keys.clear());
// Kavga tuşları: J vur, K tekme, L gard, I savuştur, G selam, B yumruk/bıçak/silah, H korna
var MOVE_KEYS = {
  KeyJ: "vur",
  Digit1: "vur",
  KeyK: "tekme",
  Digit2: "tekme",
  KeyL: "gard",
  Digit3: "gard",
  KeyI: "siyir",
  Digit4: "siyir",
  KeyG: "selam",
  Digit5: "selam",
  KeyB: "silah",
  Digit6: "silah",
  KeyH: "horn",
};
addEventListener("keyup", (n) => {
  MOVE_KEYS[n.code] && !inMenu && !range && fightKey(MOVE_KEYS[n.code], !1);
  keys.delete(n.code) && !inMenu && !range && ui("modal").hidden && applyKeys();
});
addEventListener("keydown", (n) => {
  if (n.ctrlKey || n.metaKey || n.altKey || isArranging()) return;
  let t = n.code,
    e = !ui("modal").hidden;
  if (stage.on && !e) return void (n.preventDefault(), n.repeat || stage.key(t));
  if (t === "Escape") {
    if (n.repeat) return;
    e ? closeSheet() : range ? ui("quitRange").click() : inMenu || pauseSheet();
    return;
  }
  if (e || inMenu || /^(INPUT|SELECT|TEXTAREA)$/.test(n.target.tagName)) return;
  let i = (r) => {
    r && !r.hidden && !r.disabled && r.click();
  };
  if (range) {
    let r = { Space: "shoot", KeyF: "shoot", KeyC: "duck", KeyS: "duck", ArrowDown: "duck", KeyR: "refill" }[t],
      s = /^Digit([123])$/.exec(t);
    if (r || s) {
      (n.preventDefault(),
        document.activeElement?.blur(),
        (n.repeat && r !== "shoot") || i(r ? ui(r) : document.querySelectorAll("#range .targets button")[s[1] - 1]));
    }
    return;
  }
  if (KEYMAP[t]) {
    (n.preventDefault(), document.activeElement?.blur(), keys.add(t), applyKeys());
    return;
  }
  if (n.repeat) return;
  let r = { KeyE: "interact", KeyF: "mount", KeyC: "cam", KeyZ: "goz", KeyM: "mapBtn", KeyT: "phone", KeyV: "extra" }[t];
  if (r) {
    (n.preventDefault(), i(ui(r)));
    return;
  }
  let m = MOVE_KEYS[t];
  m && (m !== "horn" || me.ride) && (n.preventDefault(), fightKey(m, !0));
});
var lastFrame = 0,
  acc = 0,
  mounting = !1, // araca yeni binildi, kamera arkaya süzülüyor
  lastHud = 0,
  lastDraw = -500;
function fightKey(name, down) {
  if (stage.on || me.seat) return;
  if (name === "horn") return honk(down);
  if (!down) {
    if (name !== "gard" && name !== "vur") return;
    name += "0";
  }
  let e = act(me, name, peers);
  e && toast(e, 1100);
}
/** Korna: yakındaki yayalar irkilir, önünü kesen araç sinirlenir. */
function honk(down) {
  me.honk = down ? 1 : 0;
  if (!down || !me.ride) return;
  for (let p of people(me, worldTime, 7))
    if (p.idle && Math.random() < 0.4) chatter(p.k + p.i, Math.random() < 0.6 ? "kilpayi" : "kizgin", 130);
}
var freezeUntil = 0;
/** Kendi gözünden bakılıyor mu? Yere düşünce, otururken, namazda ve arkadaşın aracında kamera arkadadır. */
var eyesOn = (n) => !!prefs.goz && !n.seat && !n.dead && !n.f?.down && !n.pr && !n.sit && !n.dance && !aloft && !n.law?.jail;
var run = newRun(),
  runCars = [];
/** Yol puanının bir adımı: yakındaki araçlar, polisler ve araba süren arkadaşlar */
function runStep() {
  if (!me.ride && !run.p) return;
  runCars.length = 0;
  if (me.ride && me.v > 10) {
    for (let i = 0; i < CARS.length; i++) {
      let q = trafficAt(i, worldTime);
      if (Math.abs(q[0] - me.x) < 16 && Math.abs(q[1] - me.z) < 16) runCars.push([i, q[0], q[1], q[3], bodyOf(i)]);
    }
    for (let p of peers) if (p.ride && Math.abs(p.x - me.x) < 16 && Math.abs(p.z - me.z) < 16) runCars.push([p.tag, p.x, p.z, p.a, isCar(p.b) ? CAR_BODY : [0.35, 1]]);
  }
  stepRun(run, me, runCars, isCar(me.b) ? 0.88 : 0.36);
}
var runNote = 0;
function runHud(now) {
  let box = ui("puan"),
    [total, combo, note] = box.children;
  for (let e of run.out.splice(0)) {
    if (prefs.noScore || inMenu) continue;
    if (e.k === "bitti") {
      if (e.p >= 300 && !race) toast((e.best ? "Yeni rekor · " : "Yol puanı · ") + e.p.toLocaleString("tr"), 2200);
      continue;
    }
    note.className = e.k;
    note.textContent = { yakin: "YAKIN GEÇİŞ", makas: "ÇILGIN GEÇİŞ", ara: "MAKAS", teker: e.d + "° TEKER " + e.m + " m" }[e.k] + " +" + e.p + (e.best ? " · REKOR" : "");
    note.style.animation = "none";
    (note.offsetWidth, (note.style.animation = ""));
    runNote = now + 1500;
    e.k !== "teker" && prefs.sound && sound?.play({ k: "whoosh", x: me.x + e.side * 1.5, z: me.z, p: 1.1 });
    e.k === "ara" && buzz(15);
  }
  let on = !prefs.noScore && !inMenu && me.ride && !race && !stage.on && (run.p >= 60 || run.now > 0) && ui("modal").hidden;
  if (box.hidden === on) box.hidden = !on;
  if (!on) return;
  let set = (q, t) => q.textContent !== t && (q.textContent = t);
  set(total, Math.floor(run.p).toLocaleString("tr"));
  set(combo, run.k > 1 ? "KOMBO x" + run.k : "");
  if (run.now) ((note.className = "teker"), set(note, run.now + "° TEKER " + Math.floor(run.lift) + " m"));
  else if (now > runNote) set(note, "");
}
/** Yan yana sürülen arkadaş: tek dokunuşla yarış istenir */
var besideMe = () => (!room || !me.ride || me.rk || race || Math.abs(me.v) < 3 ? null : peers.find((p) => p.ride && !p.rk && Math.abs(p.v) > 3 && Math.hypot(p.x - me.x, p.z - me.z) < 15));
/** Sokakta olanların ekrana ve titreşime yansıması. */
function streetEvents() {
  for (let e of events.splice(0)) {
    view.effect(e);
    if (e.k === "blade") {
      prefs.sound && sound?.play({ k: "whoosh", x: e.x, z: e.z, p: 1.2 });
      continue;
    }
    if (e.k === "hush") {
      sound?.voices.hush(e.key);
      continue;
    }
    if (e.k === "talk") {
      heistEvent(e);
      continue;
    }
    if (e.k === "drag") {
      dragEvent(e.ev);
      continue;
    }
    if (e.k === "gorev" || e.k === "rakip" || e.k === "cagri") {
      noteDeal(e);
      continue;
    }
    if (e.k === "bolge" || e.k === "taksi" || e.k === "borc") {
      lifeEvent(e);
      continue;
    }
    if (e.k === "say") {
      // hikâye konuşması sürerken sokağın öbür sesleri araya girmez
      prefs.sound && !prefs.mute && (!stage.on || ownVoice(e.line) || e.key === stage.chatting?.key) && (e.near || !frozen) && sound?.voices.say(e);
      continue;
    }
    prefs.sound && sound?.play(e);
    if (e.k === "shot") {
      if (e.car >= 0) driverSays(e.car, 170);
      if (!e.me) continue;
      view.shake(e.gun ? 0.16 : 0.26);
      camPitch = clamp(camPitch - (e.gun ? 0.006 : 0.012), -0.94, 1.17);
      buzz(e.gun ? 12 : 22);
      let el = ui("reticle");
      el.classList.remove("kick", "hit");
      void el.offsetWidth;
      el.classList.add("kick");
      (e.on === "man" || e.on === "pal") && el.classList.add("hit");
      continue;
    }
    if (e.k === "load" || e.k === "scrape") continue;
    let d = e.x == null ? 0 : Math.hypot(e.x - me.x, e.z - me.z);
    if (e.k === "hit" && !e.remote && !e.shot && d < 4) {
      view.shake(0.25 + 0.4 * e.p);
      freezeUntil = performance.now() + 28 + 34 * Math.min(1.4, e.p);
    } else if (e.k === "hurt") {
      view.shake(0.5 + 0.5 * e.p);
      hurtFlash(e.wound && !e.clean);
      buzz(35);
    } else if (e.k === "crash") (view.shake(0.4 + e.p), buzz(60));
    else if (e.k === "note") toast(e.text, 1700);
    else if (e.k === "escaped") (sound?.play({ k: "win" }), toast("İzini kaybettirdin", 2200));
    else if (e.k === "busted") (sound?.play({ k: "bad" }), darkText("YAKALANDIN", "Ceza " + e.fine + " ₺ · Karakoldan bırakılıyorsun"));
    else if (e.k === "free" || e.k === "woke") ((camYaw = me.a), (camPitch = 0), resetInput(), persist());
    else if (e.k === "fall" && e.me) {
      (view.shake(0.4 + 0.5 * e.p), hurtFlash(!1), buzz(e.dead ? 180 : 60));
      if (e.dead) (sound?.play({ k: "bad" }), darkText("ÖLDÜN", "Hastaneye kaldırılıyorsun", "olum"));
    } else if (e.k === "thud" && e.me) (view.shake(0.5 * e.p), buzz(20));
    else if (e.k === "dodge") toast("Savuşturdun! Şimdi vur", 700);
    else heistEvent(e);
  }
}
// --- Hikâye: sahneler, yolda konuşma, mesaj ve bölüm yazıları ---
var hum = []; // yolda sırayla söylenecek sözler: [konuşan, sıra]
var stage = makeStage({
  loud: () => prefs.sound && !prefs.mute && !!sound,
  name: () => shortName(prefs.name),
  tell: (key, line, ticks, heard) => (tell(key, line, ticks), (chat.get(key).heard = heard)), // heard: sesini sahne kendisi istedi
  loading: (key) => prefs.sound && !prefs.mute && !!sound?.voices.loading(key),
  hush: (key) => (chat.delete(key), sound?.voices.hush(key)),
  event: (e) => events.push(e),
  car: SPOT.araba,
  // dönme dolabın kabininde karşı sıradan bakış
  sky(tall) {
    let { x, y, z } = aloft || SPOT.dolap;
    return { x: x + 0.06, y: y - 0.6, z: z + (tall ? 0.66 : 0.6), tx: x - 0.02, ty: y - (tall ? 0.86 : 0.74), tz: z - 0.34, fov: tall ? 62 : 50, near: !0 };
  },
  place: (who) => placeOf(who, me),
  marks: (extra, picked) => marksOf(me, extra, picked),
  wall: SPOT.duvar,
  open: (S, x, z) => openTo(me, S, x, z),
  done(id, trust, picked) {
    (sceneDone(me, id, trust, picked), persist());
    if (id === "kapi") camYaw = 2; // kaldırımdaki ağacın gövdesi görüşü kapatmasın
  },
  stop: resetInput,
  tense: () => !!me.savas || inFight(me),
  arm: armOf,
  tap() {
    (armTap(), buzz(12), sound?.play({ k: "whoosh", x: me.x, z: me.z, p: 0.35 }));
  },
});
function startScene(id) {
  if (stage.on || race || !!aloft !== (id === "dolap")) return;
  if (me.ride && id !== "foya") (stopVehicle(me), doAct("ride")); // araç olduğu yerde bırakılır
  if (me.ride && id !== "foya") return;
  putAway(me);
  delete me.dance;
  hum.length = 0;
  for (const [key, c] of [...chat]) c.tale && (chat.delete(key), sound?.voices.hush(key)); // yolda söylenen söz sahnenin üstüne binmesin
  resetInput();
  if (!aloft) (standFor(me, id), (camYaw = me.a));
  sound?.voices.want(voicesIn(id));
  voicesAt = performance.now();
  stage.start(id);
}
function openThread(who) {
  if (inMenu || range || stage.on || race) return;
  threadSheet(who);
}
/** Ekran kararır, karanlıkta fn çalışır; bu arada menüye dönüldüyse çalışmaz. */
function blackout(fn, text = "") {
  let now = session;
  curtain(() => !inMenu && session === now && (fn(), persist()), text);
}
var dark = !1, // hikâyenin gecesi: 5. bölüm boyunca gökyüzü ayarı ne olursa olsun gecedir
  darkWait = 0;
function nightTick(dt) {
  let want = taleNight(me);
  if (want === dark) return void (darkWait = 0);
  if (stage.on || !ui("modal").hidden || race || (darkWait += dt) < (want ? 4.3 : 9)) return;
  darkWait = -9;
  blackout(() => (dark = taleNight(me)), want ? "Gece" : "Sabah");
}
/** Gece tayfaya sokulurken: ne kadar fark edildin, nöbetçi bakıyor mu? */
function watchHud() {
  let w = ui("watch"),
    sus = stage.on ? -1 : heistBar >= 0 ? heistBar : tellable(me, room) ? watchOf(me) : -1;
  if (w.hidden !== sus < 0) w.hidden = sus < 0;
  if (sus < 0) return;
  w.style.setProperty("--sus", sus.toFixed(3));
  w.className = (heistBar >= 0 ? heistKind : guardLooks() ? "eye" : "") + (sus > 0.6 ? " hot" : "");
}
/** Hikâyede Vites'le ya da Kübra'yla yarış: kendi aracınla girersin. */
function startTaleRace(i) {
  if (me.job || wanted(me) || helpless(me)) return (raceOff(me), toast(me.job ? "Önce paketi teslim et, sonra yarış" : "Önce polisi atlat", 2400));
  blackout(() => {
    me.hp = Math.max(70, me.hp);
    startRace(i, !0);
    race ? raceReady(me) : raceOff(me);
  });
}
/** Her karede: hikâyenin olaylarını ekrana ve sese çevirir. */
/** Hikâye konuşmasında key kimliğindeki kişinin baktığı yer; konuşmada yoksa null. */
function gazeOf(key) {
  const who = stage.eyes(key);
  return who ? placeOf(who, me) : null;
}
function taleTick(dt) {
  let free = stage.chatting;
  if (free) {
    // serbest sohbet hikâyeye bağlı değildir: arkadaşlarla ve Kübra’yla da sürer
    if (helpless(me) || me.f?.hit || wanted(me)) stage.abort();
    else if (ui("modal").hidden) {
      stage.tick(dt);
      me.a += clamp(wrapAngle(Math.atan2(free.at.x - me.x, me.z - free.at.z) - me.a), -6 * dt, 6 * dt);
    }
  }
  if (!tellable(me, room)) return void ((dark = !1), watchHud(), stage.on && !stage.chatting && stage.abort());
  (nightTick(dt), watchHud());
  if (stage.chatting) return;
  // Sahnenin ortasında dayak yersek ya da gözaltına alınırsak sahne kesilir; sonra baştan konuşulur.
  if (stage.on && (me.f?.hit || me.f?.down || me.law?.jail)) stage.abort();
  ui("modal").hidden && stage.tick(dt);
  stage.on && faceSpeaker(me, gazeOf("me"), dt);
  // soygun sürerken hikâyenin yazıları bekler
  if ((me.rob || me.join || me.taksi || me.savas) && !stage.on) return;
  for (let e of taleEvents()) {
    if (e.k === "msg") {
      stage.message(e.id, openThread);
      sound?.play({ k: "beep", f: 880, d: 0.08 });
      setTimeout(() => sound?.play({ k: "beep", f: 1320, d: 0.12 }), 110);
      (buzz(30), persist());
    } else if (e.k === "hedef") {
      // baskın sürerken ok köşede kalır, hikâye sonra gösterilir
      if (beforeRaid !== null && (me.hedef || me.savas)) beforeRaid = -1;
      else me.job || (goal = -1);
      persist();
    } else if (e.k === "bölüm") stage.chapter(e.c, chapterNo(taleOf(me), e.c) + ". BÖLÜM");
    else if (e.k === "bitti") {
      stage.chapter(e.c, chapterNo(taleOf(me), e.c) + ". BÖLÜM BİTTİ", e.pay ? "+" + e.pay + " ₺" : "");
      sound?.play({ k: "win" });
      let now = session;
      setTimeout(() => !inMenu && session === now && tellable(me, room) && taleOf(me).c === e.next && (e.next < LAST ? stage.chapter(e.next, chapterNo(taleOf(me), e.next) + ". BÖLÜM") : stage.ending("SON", "Kızıl 07", "Kübra artık sana “" + prefs.name + "” diyor")), 5200);
      persist();
    } else if (e.k === "söz") {
      if (stage.dancing) {
        // halayda söz beklemez: çubuğun üstünde yazar
        let w = wordOf(e.who, e.i),
          line = lineOf(w.group, w.i);
        stage.hear(e.who, lineText(line));
        tell(CAST[e.who].key, line, 130);
      } else hum.push([e.who, e.i]);
    }
    else if (e.k === "not") setTimeout(toast, e.wait || 0, e.text, e.t || 1900);
    else if (e.k === "yarış") startTaleRace(e.race ?? TALE_RACE);
    else if (e.k === "ses") prefs.sound && sound?.play(e.e);
    else if (e.k === "kes") {
      let now = session;
      setTimeout(
        () =>
          !inMenu &&
          session === now &&
          blackout(() => {
            e.fn();
            ((dark = taleNight(me)), (darkWait = 0), (wasRiding = me.ride));
            ((camYaw = me.a), (camPitch = 0), (rideLook = 0), resetInput());
            e.id && startScene(e.id);
          }, e.text),
        e.wait || 0,
      );
    } else if (e.k === "kol") {
      putAway(me);
      (delete me.dance, resetInput(), (hum.length = 0), stage.duel(e.halay ? { ...SPOT.halay, halay: !0 } : SPOT.masa));
    } else if (e.k === "kolbitti") (sound?.play({ k: e.won ? "win" : "bad" }), buzz(e.won ? 60 : 25));
    else if (e.k === "miyav") prefs.sound && sound?.play({ k: "meow", x: e.x, z: e.z, p: e.p });
    else if (e.k === "sahne") startScene(e.id);
    else if (e.k === "dolap") boardTale();
    else if (e.k === "insin") (dropKubra(me), me.kp && (me.kp.stay = !0));
    else if (e.k === "kazandı") sound?.play({ k: "win" });
  }
  if (aloft?.tale && !aloft.told && !stage.on && clockNow() > aloft.tale) ((aloft.told = !0), startScene("dolap"));
  if (hum.length && !stage.on && !["k0", "me", "nuri", "serkan", "baris"].some((k) => chat.has(k)) && ui("modal").hidden) {
    let [who, i] = hum.shift(),
      w = wordOf(who, i),
      line = lineOf(w.group, w.i);
    tell(CAST[who].key, line, holdFor(w.voice, line, 110) + 14);
  }
}
var voicesAt = 0;
/** Sürekli sesler: rüzgâr, adım, siren, geçen araçlar, yağmur. */
function soundscape(dt) {
  if (!sound) return;
  if (inMenu || range || !prefs.sound || document.hidden) return sound.silence();
  if (frozen) return sound.silence(true);
  const room = roomAt(me.x, me.z);
  let near = (list) => list.reduce((b, c) => (c.d = Math.hypot(c.x - me.x, c.z - me.z)) < (b?.d ?? 60) ? c : b, null),
    cars = CARS.map((c, i) => {
      let [x, z] = trafficAt(i, worldTime);
      return { x, z, v: 7 * delays.cf[i] };
    }),
    on = motorOf(), // yolcuysan arkadaşının aracı
    riding = me.ride || !!me.seat,
    v = Math.abs(on.v);
  sound.update(dt, {
    x: me.x,
    z: me.z,
    yaw: view.yaw(),
    v: on.v,
    b: on.b,
    ride: riding,
    inside: room >= 0 || inGarage(me.x, me.z),
    night: nightNow,
    rain: look.rain.value,
    wet: look.wet.value > 0.3,
    horn: me.ride && me.honk,
    skid: riding ? clamp((on.braking ? (v - 6) / 14 : 0) + Math.max(0, Math.abs(on.turn || 0) * v * 0.07 - 0.75), 0, 1) : 0,
    siren: near([me, ...peers].flatMap((p) => (p.law?.cars || []).filter((c) => c.st !== "go" && c.men?.length !== 0).map((c) => ({ x: c.x, z: c.z })))),
    car: near([...cars, ...(tellable(me, room) ? taleRiders() : [])]),
    people: view.talkers(),
  });
  // Sesler ihtiyaç oldukça iner: önce yakındakiler, sonra polis, oyuncular ve esnaf.
  const now = performance.now();
  if (!prefs.mute && now - voicesAt > 2500) {
    voicesAt = now;
    sound.voices.want([
      ...stage.voices(),
      ...(tellable(me, room) ? taleVoices(me) : []),
      ...KEEPERS.flatMap((k, i) => (k && (room === i || distTo(me, i) < 20) ? ["s" + i] : [])),
      ...lifeVoices(),
      ...(wanted(me) || me.law?.cars?.length ? ["p0", "p1"] : []),
      ...view.voicesNear(me, worldTime),
      ...[me, ...peers].map((p) => heroVoice(p.style)),
      "p0",
      "p1",
      ...KEEPERS.flatMap((k, i) => (k && distTo(me, i) < 60 ? ["s" + i] : [])),
    ]);
  }
}
document.addEventListener("click", (e) => {
  e.target.closest?.("button:not(#hud #moves button)") && prefs.sound && sound?.play({ k: "click" });
});
function buzz(ms) {
  try {
    navigator.vibrate?.(ms);
  } catch {}
}
function hurtFlash(wound) {
  let e = ui("hurt");
  ((e.className = ""), e.offsetWidth, (e.className = wound && !prefs.noBlood ? "on kan" : "on"));
}
function darkText(title, text, cls = "") {
  let b = ui("dark");
  ((b.className = cls), (b.firstElementChild.textContent = title), (b.lastElementChild.textContent = text));
}
/** Karakola ya da hastaneye giderken ekran kararır. Oyunun adımına bağlıdır: oyun duraklayınca o da durur. */
function darkTick() {
  let b = ui("dark"),
    [t, a0, a1, b0, b1] = me?.dead ? [me.dead.t, 95, 150, 250, 330] : me?.law?.jail ? [me.law.jail.t, 5, 45, 140, 190] : [0, 1, 2, 3, 4],
    v = inMenu ? 0 : clamp(Math.min((t - a0) / (a1 - a0), (b1 - t) / (b1 - b0)), 0, 1);
  if (b.hidden !== v <= 0) b.hidden = v <= 0;
  if (v > 0) b.style.opacity = v.toFixed(3);
}
/** Haritanın ve sarı işaretin gösterdiği yer: yarışta sıradaki kapı, yoksa seçili hedef. */
function aim(g = goal) {
  if (race && !race.done) {
    let q = gateOf(race);
    return { name: race.count ? RACES[race.i].name : "Kapı " + (race.gate + 1) + "/" + RACES[race.i].gates.length, x: q.x, z: q.z };
  }
  if (me?.savas) {
    let left = (me.mob || []).filter((a) => a.k === "c" && Math.floor(a.i / 5) === me.savas.id && a.st === "fight" && !a.down).length;
    return { name: "Köşe kavgası" + (left ? " · " + left + " kişi" : ""), ...at2(CREWS[me.savas.id]), loose: !0 };
  }
  let cab = callAim(me, peers) || rivalAim(me) || cabAim(me);
  if (cab) return cab;
  if (g === -2 && pin) return { name: "İşaret", ...pin };
  if (g === -3) {
    let o = peers.find((p) => p.tag === follow);
    if (o) return { name: o.name, x: o.x, z: o.z, live: !0 };
    ((goal = me.job || 0), (routeOn = !1), (g = goal), toast("Arkadaşın çıktı, yol kapandı"));
  }
  if (g === -4) {
    let q = missionAim(me);
    if (q) return q;
    ((goal = me.job || 0), (g = goal));
  }
  if (g < 0) {
    // -1: hikâyenin gösterdiği yer
    let q = tellable(me, room) && taleAim(me);
    if (q) return q;
    g = 0;
  }
  let [name, x, z] = PLACES[g];
  // kuryelikte usta olana işe dön denmez; isterse listeden seçer
  if (g === 0 && !routeOn && !me.job && me.xp >= 40) return { name: "Serbest gez", x, z, loose: !0 };
  return { name, x, z };
}
/** Hikâyenin yapılacak işi varsa hedef odur. */
var taleGoal = () => tellable(me, room) && !!taleAim(me);
function startRace(i, tale) {
  if (me.job) return toast("Önce paketi teslim et", 2200);
  if (wanted(me)) return toast("Önce polisi atlat", 2200);
  if (me.taksi || me.savas) return toast(me.taksi ? "Önce vardiyayı bitir" : "Önce kavgayı bitir", 2200);
  if (helpless(me)) return;
  if (taleHold(me)) return toast(taleHold(me), 2200);
  if (me.pr) return toast("Önce namazını bitir", 2200);
  if (roomAt(me.x, me.z) >= 0) doAct("leave");
  let q = RACES[i].start;
  if (me.seat) return toast("Önce arkadaşının aracından in", 2200);
  // Yarışa kendi aracınla girersin; aracın yoksa CG ödünç verilir.
  ownRide(me) || (me.b = 1);
  delete me.park;
  ((me.ride = !0), (me.x = q.x), (me.z = q.z), (me.a = q.a));
  stopVehicle(me);
  ((camYaw = me.a), (camPitch = 0), (rideLook = 0), (wasRiding = !0));
  race = newRace(i);
  race.tale = tale; // hikâyede Vites'e karşı: madalya ve rekor işlemez
  me.racing = !0; // polis karışmaz, araç az hasar alır
  closeSheet();
}
function endRace(text) {
  if (!race) return;
  race = null;
  delete me.racing;
  (ui("race").hidden = !0), (ui("count").hidden = !0);
  text && toast(text, 2600);
}
/** Yarıştan ayrılma; Vites'e karşıysa yarış kaybedilmiş sayılır. */
function quitRace(text) {
  let tale = race?.tale;
  endRace(text);
  tale && (sound?.play({ k: "bad" }), raceOver(me, !1));
}
/** Her oyun adımından sonra: sayım, kapılar, bitiş. */
function raceTick() {
  if (!race || race.done) return;
  if (!me.ride || me.law?.jail) return quitRace("Yarıştan çıktın");
  let e = stepRace(race, me);
  if (race.tale && !race.count && e !== "done" && stepRace07(me, CARS.map((_, i) => trafficAt(i, worldTime)))) return quitRace(rivalOf()?.name + " önce bitirdi");
  if (!e) return;
  if (e === "gate") (sound?.play({ k: "beep", f: 990, d: 0.09 }), buzz(20));
  else if (e === "done") finishRace();
  else {
    let c = ui("count");
    (c.hidden = !1), (c.textContent = e === "go" ? "BAŞLA!" : e);
    (c.className = ""), c.offsetWidth, (c.className = "on");
    sound?.play({ k: "beep", f: e === "go" ? 1040 : 560, d: e === "go" ? 0.35 : 0.14 });
    clearTimeout(c.timer);
    c.timer = setTimeout(() => (c.hidden = !0), 900);
  }
}
function finishRace() {
  if (race.tale) return (sound?.play({ k: "win" }), endRace((rivalOf()?.tag === "vites" ? "Vites’i" : "Kübra’yı") + " geçtin!"), raceOver(me, !0));
  let i = race.i,
    t = raceTime(race),
    m = medalFor(i, t),
    old = prefs.best?.[i] || 0,
    record = !old || t < old,
    had = me.medals?.[i] || 0,
    prize = 0;
  if (record) {
    prefs.best = RACES.map((_, k) => (k === i ? t : prefs.best?.[k] || 0));
    store("prefs", prefs);
    ghosts[i] = { t, p: race.path, b: me.b };
    store("ghosts", ghosts);
  }
  // Her madalyanın parası bir kez verilir.
  for (let k = had + 1; k <= m; k++) prize += PRIZES[3 - k];
  if (m > had) me.medals = RACES.map((_, k) => (k === i ? m : me.medals?.[k] || 0));
  me.cash += prize;
  persist();
  sound?.play({ k: m ? "win" : "bad" });
  endRace("");
  let { btn: n, p } = openSheet(RACES[i].name + " · " + clock(t));
  p((m ? MEDALS[m] + " madalya" : "Madalya için " + clock(RACES[i].medals[2]) + " altına in") + (prize ? " · +" + prize + " ₺" : ""));
  p(record ? (old ? "Yeni rekor! Eskisi " + clock(old) : "İlk derecen kaydedildi") : "En iyi derecen " + clock(old));
  m && m < 3 && p(MEDALS[m + 1] + " için " + clock(RACES[i].medals[2 - m]) + " altına in.");
  n("Tekrar yarış", () => startRace(i), "primary");
  n("Diğer parkurlar", raceSheet);
  n("Kapat", closeSheet);
}
function raceSheet() {
  let { btn: n, p } = openSheet("Yarış");
  p("Kapılardan sırayla geç, süreyi yen. En iyi turun, mavi hayalet olarak seninle yarışır.");
  if (race)
    n("Yarışı bırak", () => (closeSheet(), quitRace("Yarış bırakıldı")), "primary");
  RACES.forEach((q, i) => {
    if (q.tale && !me.medals?.[i] && !chapterDone(taleOf(me), 3)) return; // Vites'i geçince açılır
    let b = prefs.best?.[i],
      won = Math.max(me.medals?.[i] || 0, b ? medalFor(i, b) : 0); // kazanılmış madalya geri alınmaz
    n(q.name + " · " + q.metres + " m" + (b ? " · " + clock(b) + (won ? " " + ["", "🥉", "🥈", "🥇"][won] : "") : ""), () => startRace(i));
    let f = peers.filter((o) => o.rb?.[i]).map((o) => o.name + " " + clock(o.rb[i]));
    p("Altın " + clock(q.medals[0]) + " · Gümüş " + clock(q.medals[1]) + " · Bronz " + clock(q.medals[2]) + (f.length ? " · Arkadaşların: " + f.join(", ") : ""));
  });
}
function raceHud() {
  let r = ui("race");
  if (r.hidden !== !race) r.hidden = !race;
  if (!race) return;
  let t = raceTime(race),
    g = ghosts[race.i],
    gap = Math.round(raceGap());
  r.firstElementChild.textContent = clock(t);
  r.lastElementChild.textContent = race.count ? "Sarı kapılardan sırayla geç" : "Kapı " + (race.gate + 1) + "/" + RACES[race.i].gates.length + (race.tale ? (gap > 0 ? " · " + rivalOf()?.name + " " + gap + " m önde" : " · " + -gap + " m öndesin") : g ? " · Rekor " + clock(g.t) : "");
}
function helpSheet() {
  let { btn: n, p } = openSheet("Nasıl oynanır?");
  for (let t of [
    "Yürüme · Sol çubukla yürü, sağ tarafı sürükleyerek bak. Koşu tuşuna dokununca koşarsın.",
    "Kavga · Kırmızı tuş yumruk atar; art arda basınca sol, sağ ve kroşe gelir. Rakip varken tekme, gard ve savuşturma açılır. Yumruk gelirken savuşturursan karşı vuruşun iki kat etkili olur.",
    "Tepkiler · Yürüyenlere çarparsan söylenirler, üstüne gidersen kavga çıkar. Kimi kaçar, kimi izler. Yeşil tuşla selam verip gönül alabilirsin.",
    "Hikâye · İlk teslimattan sonra Murat mesaj atar ve “Kızıl 07” başlar. Pembe çerçeveli hedefi izle, konuşurken cevabını seç; Kübra’nın sana güveni buna göre değişir. Telefon → Hikâye’den bölümleri görürsün. Yalnızca tek başına ve erkek karakterle oynanır.",
    "Hikâyenin oyunları · Bilek güreşinde büyük düğmeye (klavyede Boşluk) hızlı hızlı bas. Kübra yanındayken kavgada sana yardım eder. Gece defteri alırken yavaş yürü; göz kırmızı yanınca nöbetçi o yana bakıyordur, dur ya da duvarın arkasında kal.",
    "Son bölümler · Barış’ı beklerken köşede dur, o eğilince yavaşça yaklaş; göz kırmızıyken kıpırdama. Kovalarken bir tur boyunca peşini bırakma. Halayda işaret yeşile gelince, davulla birlikte ADIM’a bas.",
    "Bıçak · Vurma tuşunun yanındaki tuşla yumruk, bıçak ve silah arasında geçersin. Bıçak daha ağırdır ama yavaştır; çekince çevredekiler kaçışır. Yumruk bayıltır, bıçak ve silah öldürür.",
    "Kan · Vuruşlarda az miktarda kan görünür. İstemezsen Ayarlar’dan kapat.",
    "Silah · Aynı tuşa bir daha dokununca Efe 6 eline gelir. Ekranı sürükleyip ortadaki noktayı hedefe getir, ATEŞ’e bas; basılı tutarsan sırayla ateş eder, parmağını kaydırınca nişan da kayar. Duvarın, direğin, ağacın ve arabanın arkasındaki vurulmaz. Karşındaki polisse o da silah çeker; silahını kaldırırsan ateş etmez. Daha hızlısı Kartal Silah’ta.",
    "Akıllı insanlar · Herkes yalnızca baktığı yönü görür, duvarın arkasını göremez. Koşu, yumruk, motor ve silah sesini duyarlar; çubuğu az itersen (klavyede X) ses çıkarmadan yürürsün. Başının üstünde “?” çıkan bir şey sezmiştir, “!” çıkan seni görmüştür. Koşan, motora binen ya da silah çeken uzaktan seçilir; duran ve sakin yürüyen dikkat çekmez. Köşeyi dönersen son gördükleri yere gelir, sonra dağılıp ararlar; birbirlerine ve polise yerini söylerler. Ateş edince en yakın duvarın, arabanın ya da eşyanın arkasına saklanırlar. Gece karanlıkta zor görülürsün; polis fenerle arar.",
    "Polis · Kavgaya ve kazaya polis gelmez. Biri ölürse gelir, o da her üç ölümün yalnızca birinde; hangisinde geleceği belli olmaz. Tek ekip gelir, yenisi çağrılmaz. Gözden kaybol ve görünme; haritadaki mavi daire aradıkları yerdir, süre dolunca vazgeçerler. Yakalanırsan 75 ₺ ceza ödeyip karakoldan çıkarsın.",
    "Ölüm · Canın bıçakla, mermiyle ya da kavgada biterse ölürsün; biraz sonra hastanenin önünde sapasağlam uyanırsın, paran gitmez. Joplanınca yalnızca bayılırsın.",
    "Giderken inmek · Araç giderken İn’e basarsan yola atlarsın: aracın hızıyla yuvarlanırsın, canın pek az gider; motorun yan yatıp kayar.",
    "Trafik · Arabalar ışığa ve yayaya uyar. Önünü kesersen korna çalar. Hızla çarptığın kişi ölebilir. Direk ve ağaçların içinden geçersin.",
    "Yarış · Telefon → Yarış. Her parkurda üç madalya; en iyi turun hayalet olarak yanında gider.",
    "Oturmak · Sandalye, bank ve taburelerin yanında “Otur”a bas; can yavaşça dolar. Yürüyünce ya da “Kalk”a basınca kalkarsın.",
    "Sıradan motorlar · Ada 50 75, Serçe 110 100, CG 125 155, Dağcı 160, Kartal 170, Şimşek 180 km/sa yapar. Modifiyecide motor yaptırırsan biraz daha çıkarlar.",
    "Yarış motorları · Rüzgâr 600 (225 km/sa), Yıldırım (235), Karayel (240), Akrep 900 (240), Bora RR (245) ve Fırtına GP (250) dükkânda. Arabalardan Ejder GT 240, Zifir V6 250 yapar.",
    "Modifiye · Sanayi’den başka yerlerde de modifiyeciler var, haritada görünürler. Motor, fren, lastik, turbo, egzoz, renk, jant, alttan ışık ve nitro takılır. Nitro takılıysa sürerken düğmesi çıkar.",
    "Navigasyon · Hedef kutusuna dokun: yer seç ya da haritadan istediğin noktayı işaretle. Paket, görev ve hikâye hedefinin yolu haritada mavi çizgiyle kendiliğinden görünür; başka yola saparsan yenilenir, istersen kapatırsın. Çevrim içinde arkadaşının adına basarsan bulunduğu yere götürür.",
    "Yeni yerler · Hastanede iyileş, benzinlikte aracını yıkat, pazardan meyve al, lunaparkta dönme dolaba bin, düğünde halaya katıl, okul bahçesinde top oyna, sahile in. Haritaya dokununca hepsini görürsün.",
    "Cami · Merkez Camii’nin kapısındaki halkadan içeri gir, Namaz kıl’a bas. Vakit oyundaki saate göredir; rekâtlar sırasıyla kılınır, bitince nafileyle sürer. Namazı bitir’e basınca selam verip kalkarsın. İçeride ayakkabı çıkar, silah ve kavga olmaz; peşinde polis varken girilmez.",
    "Soygun · Telefon → Soygun defteri işleri sırayla anlatır. Maske, çanta ve maymuncuk Kartal Silah’ta. Alarm çalmadan çıkarsan polis gelmez; çalarsa tek ekip gelir, ara sokakta saklan ya da kimse görmeden maskeni çıkar. Kilitte iğne yeşile gelince bas. Yakalanırsan yalnız o işin parası gider, ceza yine 75 ₺.",
    "Taksi · Meydandaki duraktan ya da Telefon → Taksi çağır ile istediğin yere git.",
    "Görevler · Telefon → Görevler. On iki görevin her birinin bir sonu var; bitirince biter, istersen yeniden yapıp süreni geçersin.",
    "Rekabet · Arkadaşınla oynarken Telefon → Rekabet isteği gönder. Kurye, taksi, para, otoban, köşe avı, gol ve kavga kapışması var; kabul ederse başlar, kazanan kupa alır.",
    "Arkadaşının taksisi · Arkadaşın vardiyadaysa Taksi çağır listesinde en üstte çıkar. Kabul edince seni almaya gelir, adrese varınca ücreti ödersin.",
    "Otoban ve Yenişehir · Eski Havaalanı’ndan güneye 2,6 km otoban iner; yolda ışıklı tünel, ortasında dinlenme tesisi, sonunda Yenişehir var. Yarış listesinde Otoban Sprinti de bulunur.",
    "Taksicilik · Durakta “Taksiye bin”e bas, “Taksiye çık”ı seç. El kaldıran müşterinin yanında dur, adresine götür. Çarpmadan, hız yapmadan gidersen beş yıldız ve bahşiş alırsın; her beşinci müşteride durak prim verir.",
    "Esnaf · Dükkânlarda “Konuş” ya da “Sohbet et”e bas. Güzel cevap verdikçe ve paket getirdikçe dostluk artar: 3 olunca veresiye ya da avans, 6 olunca yüzde on indirim. Borcunu üç gün içinde kapat; Telefon → Mahalle hayatı’ndan da ödeyebilirsin.",
    "Nermin Butik · Ege Kurye’nin köşesinin arkasında. Şapka, gözlük, zincir, atkı, çanta ve kumaş renkleri var; üstünde dener, beğenirsen alırsın.",
    "Ev · Taş Ev’deki Ali’ye “Satılık ev var mı?” de. Daire 3000 ₺, villa 12000 ₺; taksit de olur. Evinde uyur, üstünü değişir, dolaptan yer, garajından aracını bakımlı hâlde alırsın.",
    "Tayfalar · Yedi köşeyi Çınarlılarla Sanayililer paylaşır. Selam verip tanışınca katılabilirsin. Karşı köşeyi yumruk yumruğa alırsan günde 25 ₺ bölge payı gelir; onlar da bazen saldırır, üç dakikada yetişirsen köşe sende kalır.",
    "Bakış · Üstteki göz düğmesi motorda, arabada ve yayan kendi gözünden bakışa geçirir; yeniden basınca arkadan görürsün.",
    "Yol puanı · Hızlı sürünce işler. Araçların dibinden geçmek yakın geçiş, iki aracın arasından geçmek makas sayılır; üst üste yaptıkça kombo büyür. Çarpınca sıfırlanır, rekorun Telefon → Başarılar’ın üstünde durur. Tek tekerin derecesi ve metresi de yazılır.",
    "Yol yarışı · Arkadaşınla yan yana sürerken çıkan “ile yarış” düğmesine bas; kabul ederse hemen başlar, 1500 metreyi ilk bitiren kazanır.",
    "Kamera · Nereye çevirirsen orada kalır. Araçtayken ok tuşuyla tekrar öne bakarsın; Ayarlar’dan arkadan takibe de alabilirsin.",
    "Ara sokaklar · Beş adanın ortasından geçit geçer; her birinde başka bir tayfa oturur. Haritada mavi ya da turuncu ateşle görünürler.",
    "Hava · Gün 24 dakikada döner, arada yağmur yağar. İkisini de Ayarlar’dan sabitleyebilirsin.",
  ])
    p(t);
  matchMedia("(any-pointer:fine)").matches &&
    p("Klavye · WASD yürü, Shift koş, X sessiz yürü, Boşluk fren, F bin/in, E etkileşim, V ikinci düğme (sohbet, soygun), J vur, K tekme, L gard, I savuştur, B yumruk, bıçak ya da silah (silahta J ya da fareyle tık ateş eder), G selam, H korna, Q/R kamera, Z kendi gözünden bakış, T telefon, M harita, Esc menü");
  n("Kapat", closeSheet, "primary");
}
/** Can, aranma seviyesi ve kavga düğmeleri. */
function streetHud() {
  let l = me.law || {},
    open = roomAt(me.x, me.z) < 0 && !inGarage(me.x, me.z),
    foot = !me.ride && open && !l.jail && !me.dead,
    near = foot ? people(me, worldTime, 5) : [],
    hot = foot && (inFight(me) || near.some((p) => p.st === "fight" || p.st === "cop")),
    idle = foot && (near.some((p) => p.idle && Math.hypot(p.x - me.x, p.z - me.z) < 4.1) || kubraNear(me, 4.1)),
    moves = ui("moves"),
    hide = (e, h) => e.hidden !== h && (e.hidden = h);
  hide(moves, !foot);
  if (foot) {
    let [punch, weapon, kick, guard, dodge, hello] = moves.children,
      hand = me.pistol ? 2 : me.knife ? 1 : 0;
    if (weapon.hand !== hand) {
      weapon.hand = hand;
      weapon.setAttribute("aria-label", ["Yumruk; dokun, bıçağa geç", "Bıçak; dokun, silaha geç", "Silah; dokun, yumruğa geç"][hand]);
      [...weapon.children].forEach((b, i) => b.classList.toggle("on", i === hand));
      punch.innerHTML = hand === 2 ? ICONS("aim") + "<b>ATEŞ</b><small></small>" : ICONS(["fist", "knife"][hand]);
      punch.classList.toggle("gun", hand === 2);
      punch.setAttribute("aria-label", ["Yumruk", "Bıçak", "Ateş et"][hand]);
    }
    if (hand === 2) {
      let g = GUNS[me.gun === 1 ? 1 : 0],
        f = me.f || {},
        left = f.load > 0 ? 0 : (f.ammo ?? g.capacity),
        text = f.load > 0 ? "Doluyor" : left + "/" + g.capacity,
        el = punch.lastElementChild;
      el.textContent !== text && (el.textContent = text);
      punch.style.setProperty("--ammo", f.load > 0 ? 1 - f.load / (g.load * 60) : left / g.capacity);
    }
    hide(kick, !hot && !near.length);
    hide(guard, !hot || !!me.pistol);
    hide(dodge, !hot);
    hide(hello, hot || !idle);
  }
  // Ekranın ortasındaki nokta: birinin üstüne gelince kızarır
  let aiming = foot && !!me.pistol && !stage.on && !!me.f?.ray && !me.f.down,
    ret = ui("reticle");
  hide(ret, !aiming);
  if (aiming) {
    let q = aimAt(me, worldTime, peers)?.kind;
    ret.classList.toggle("on", q === "man" || q === "pal");
    ret.classList.toggle("no", q === "kubra");
  }
  ui("hud").classList.toggle("fight", hot);
  let life = me.life ?? 100;
  hide(ui("life"), life >= 100 && !hot);
  ui("life").classList.toggle("low", life < 35);
  ui("life").style.setProperty("--fill", life / 100);
  put("life", "ariaLabel", "Can %" + life);
  ui("hurt").classList.toggle("low", life < 35 && !l.jail && !me.dead);
  let show = wanted(me) && (l.eta > 0 || !!l.sent) && !l.jail && !me.dead;
  hide(ui("law"), !show);
  if (!show) return;
  let text, v;
  if (l.cuff > 12) ((text = "Yakalanıyorsun, uzaklaş!"), (v = l.cuff / 95));
  else if (l.eta > 0) text = "Polis yolda · " + Math.ceil(l.eta / 60) + " sn";
  else if (l.lost > 50) ((text = "Seni arıyorlar · görünme"), (v = l.lost / LOSE)); // kimse görmüyorken dolar
  else text = me.pistol ? "Nişan aldılar · silahı bırak" : "Polis peşinde";
  let el = ui("law");
  el.className = l.cuff > 12 ? "danger" : l.lost > 50 ? "calm" : "";
  el.querySelector("small").textContent = text;
  let bar = el.querySelector("b");
  hide(bar, v == null);
  v != null && bar.style.setProperty("--fill", Math.min(1, v));
}
// Kamera oyuncunun bıraktığı yerde kalır. İsteyen, Ayarlar'dan "Arkadan takip"i açar.
/** Okul bahçesindeki top: herkesin kendi ekranında döner, arkadaşlar da vurabilir. */
function kickAbout(t) {
  if (Math.abs(me.x + 81) > 45 || Math.abs(me.z + 77) > 45) return;
  let near = [me, ...peers].filter((q) => !q.seat).map((q) => ({ x: q.x, z: q.z, a: q.a, v: Math.abs(q.v || 0), r: q.ride ? 0.8 : 0.42, kick: q.f?.mv === "tekme" && q.f.mt > 0, face: q.ride || q === me ? q.a : q.a })),
    r = stepBall(t, near);
  if (r === "gol") {
    ((me.golls = (me.golls || 0) + 1), sound?.play({ k: "win" }), toast("GOOOL! · " + me.golls + ". golün", 2600), persist());
  } else if (r > 0.6) sound?.play({ k: "step", p: Math.min(1, r / 9) });
}
function followWalker(t) {
  if (me.ride || me.seat || inMenu || !prefs.chase || !me.v || controls.sinceLook() < 900) return;
  let e = wrapAngle(me.a - camYaw);
  Math.abs(e) < 2.5 && (camYaw = wrapAngle(camYaw + e * (1 - Math.exp(-t * 0.85))));
}
/**
 * Araca binince kamera bir kez arkaya süzülür. Ondan sonra oyuncu nereye çevirirse orada kalır;
 * öne dönmek için "Öne bak" düğmesi vardır ("Arkadan takip" açıksa kendiliğinden döner).
 */
function settleLook(t) {
  if (!me.ride && !me.seat) return;
  if (controls.looking()) mounting = !1;
  else if (mounting || (prefs.chase && Math.abs(motorOf().v) > 0.6)) {
    rideLook *= Math.exp(-t * 3.4);
    if (Math.abs(rideLook) < 0.004) ((rideLook = 0), (mounting = !1));
  }
}
/** Namaza yürürken bakış safın arkasına süzülür; ekranı kaydıran oyuncunun baktığı yere karışmaz. */
function facePrayer(t) {
  if (me.pr?.s !== 0 || controls.looking() || controls.sinceLook() < me.pr.t * 1e3 + 300) return;
  let k = 1 - Math.exp(-t * 2.4);
  camYaw = wrapAngle(camYaw + wrapAngle(-Math.PI / 2 - camYaw) * k);
  camPitch += (0.06 - camPitch) * k;
}
/** Telefon boşuna ısınmasın: menüde, pencere açıkken ve öylece dururken 30 kare yeter; dokununca hemen 60'a döner. */
const PHONE = matchMedia("(pointer:coarse)").matches;
var fpsNow = 60,
  busyAt = 0;
function easeFrames(n) {
  let c = controls.c;
  if (me && !inMenu && (Math.abs(me.v) > 0.2 || c.x || c.y || c.gas || c.brake || me.seat || me.dead || me.f?.down || stage.on || aloft || race || controls.sinceLook() < 1500 || wanted(me) || inFight(me))) busyAt = n;
  let next = PHONE && (inMenu || !ui("modal").hidden || n - busyAt > 1500) ? 30 : prefs.fps;
  if (next !== fpsNow) ((fpsNow = next), view?.repace());
}
function frame(n) {
  if ((requestAnimationFrame(frame), n - lastFrame < 1e3 / fpsNow - 1)) return;
  easeFrames(n);
  let t = Math.min(0.18, (n - lastFrame) / 1e3);
  if (!inMenu && !room) {
    let e = (n - lastFrame) / 1e3;
    holdTraffic(range || frozen ? e : e - t);
  }
  keys.size && !me.ride && !me.seat && !inMenu && (camYaw += t * 2.2 * (keys.has("KeyR") - keys.has("KeyQ")));
  for (let p of peers) agePeer(p, t);
  inMenu || carry(t, n);
  // kazanılan para: çevrim içinde cüzdan sınırsız olduğu için ayrı sayılır; bankaya girip çıkan sayılmaz
  let worth = me ? me.cash + me.bank : 0;
  if (me === worthOf && worth > worthWas) me.kaz = (me.kaz || 0) + Math.round(worth - worthWas);
  if (rich()) me.cash = 1e9;
  ((worthOf = me), (worthWas = me ? me.cash + me.bank : 0));
  controls.gamepad(t);
  controls.tick(t);
  followWalker(t);
  inMenu || facePrayer(t);
  if (aloft?.tale && stage.on && clockNow() > aloft.end) aloft.end += WHEEL_AT.turn; // konuşma bitmeden inilmez
  if (aloft && (clockNow() > aloft.end || clockNow() < aloft.end - 200 || me.ride || me.f?.hit || wanted(me) || helpless(me))) stepDown("Tur bitti");
  if (!inMenu && !frozen && !range) kickAbout(t);
  if (((lastFrame = n), syncRoom(n, t), range)) {
    range(t);
    return;
  }
  // Yumruk oturunca görüntü bir an donar.
  if (!inMenu && !frozen && (!room || joined) && n >= freezeUntil)
    for (
      settleLook(t), acc += t;
      acc >= STEP;
    ) {
      let c = controls.c,
        i;
      if (me.ride) {
        let r = isCar(me.b) ? 0 : Math.max(0, 1 - Math.abs(me.v) / 17.5),
          lift = HANDLING[me.b].wheelie && c.lift && !c.brake ? 1 : 0;
        steer += (c.x - steer) * (c.x ? 0.115 + 0.105 * r : 0.24 + 0.07 * r) * prefs.sensitivity;
        i = race?.count || rivalHolds(me) || (me.ride && !ui("modal").hidden) /* pencere açıkken gaz bırakılır: fren yok, araç boşta yavaşlar */ ? [0, 0, 0] : [Math.round(steer * 100) / 100, Math.round((lift || c.gas - c.brake) * 100) / 100, lift];
      } else i = aloft || stage.on || me.seat ? [0, 0, 0, 0] : walkInput(c.x, c.y, c.run, camYaw);
      // Kübra yanında sürerken çarpışılmaz; öbürlerine çarpılır
      let foes = tellable(me, room) ? taleRiders().filter((f) => !f.pal) : [];
      (step(me, i, foes.length ? [...peers, ...foes] : peers, ((Date.now() + clockSkew) % 864e5) / 1e3), runStep(), raceTick(), (acc -= STEP));
      tellable(me, room) && stepTale(me, stage.on || !!race || !!aloft || !!me.rob || !!me.join || !!me.taksi || !!me.savas);
      if (frozen || inMenu) break;
    }
  else if (!inMenu && !frozen && (!room || joined)) stepTraffic(me, ((Date.now() + clockSkew) % 864e5) / 1e3, peers);
  if (
    (audio && engineTick(motorOf(), engineState(motorOf()).rpm, !inMenu && prefs.sound && (me.ride || !!me.seat) && !document.hidden),
    !inMenu && n - lastHud > 90)
  ) {
    (updateHud(), streetHud(), checkGoals(n));
    lastHud = n;
  }
  if (!inMenu && !range) taleTick(t);
  streetEvents();
  heistTick(n);
  darkTick();
  raceHud();
  runHud(n);
  soundscape(t);
  if (frozen && n - lastDraw < 420) return;
  lastDraw = n;
  let others = !inMenu && tellable(me, room) ? taleRiders() : [];
  let e = view.show(
    me,
    others.length ? [...peers, ...others] : peers,
    inMenu,
    n / 1e3,
    t,
    me.ride || me.seat ? rideLook : camYaw - me.a,
    zoom,
    goal,
    ((Date.now() + clockSkew) % 864e5) / 1e3,
    preview,
    camPitch,
    dark && !inMenu ? 1 : prefs.dayMode,
  );
  if (location.search.includes("olcum=1")) {
    let i = ui("metrics") || document.body.appendChild(document.createElement("output"));
    ((i.id = "metrics"),
      (i.style = "position:fixed;left:40%;bottom:1px;background:#000b;pointer-events:none;font-size:12px"),
      (i.textContent = e.calls + " çizim · " + e.triangles + " üçgen"));
  }
}
try {
  (await imagesReady,
    (view = makeRenderer(ui("scene"), ui("map"))),
    (world().onScreen = view.sees),
    refreshMenu(),
    (ui("toast").hidden = !0),
    requestAnimationFrame(frame),
    hashRoom() && ui("online").click(),
    addEventListener("hashchange", () => hashRoom() && hashRoom() !== room && ui("online").click()),
    window.claude?.use?.("room")?.catch?.(() => {}), // oda bağlantısı önceden hazırlanır
    0);
} catch (n) {
  (console.error(n), toast("3B görüntü başlatılamadı. Safari veya Chrome ile aç.", 6e4));
}
