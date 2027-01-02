// Modellerin yapı taşları: kutu, çubuk, yuvarlak kenar, birleştirme, malzeme ve doku. Kişiler people.js'te, araçlar rides.js'tedir.
import { reloadGun } from "./guns.js";
import { BufferGeometry, Float32BufferAttribute, Mesh, BoxGeometry, Color, InstancedMesh, MeshStandardMaterial, Object3D, BufferAttribute, SRGBColorSpace, Texture, BackSide, MirroredRepeatWrapping, ShaderMaterial, SphereGeometry, CanvasTexture, DoubleSide, MeshLambertMaterial, PlaneGeometry, RepeatWrapping, Group, MeshBasicMaterial, Vector3, CylinderGeometry, Matrix3, Matrix4, ConeGeometry, TorusGeometry } from "./three.module.min.js";
import { MODEL_DATA, picture } from "./assets.js";
import { drawOn } from "./drawn.js";
import { look, groundLook, facadeLook, treeLook, personLook } from "./look.js";
import { QUAY, MIDSEA, WOODS, CITY } from "./map.js";

function nextTarget(n) {
  for (let t = 1; t <= 3; t++) {
    let e = (n.target + t) % 3;
    if (n.bots[e].hp) {
      n.target = e;
      break;
    }
  }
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
  roundRod = new CylinderGeometry(1, 1, 1, 14), // kalın parçalar: köşesi belli olmasın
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
    a = part(n, r > 0.045 ? roundRod : unitRod, t, ...s.clone().lerp(o, 0.5).toArray(), r, s.distanceTo(o), r);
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
var uniformText = {};
 // üniformanın sırt yazısı: iş -> malzeme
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
function canvasTex(n, t, e) {
  let i = document.createElement("canvas");
  ((i.width = n), (i.height = t));
  let r = new CanvasTexture(i);
  drawOn(r, e);
  return ((r.colorSpace = SRGBColorSpace), (r.anisotropy = 4), r);
}

export { shootGun, addModel, makeChain, suspension, pitchHeight, sprintOf, strideRate, gait, mergeGeometries, imagesReady, tex, makeSky, roadUv, walkUv, makeGround, headGeometry, KEEPER_HAIR, addMouth, faceFront, torsoGeometry, limb, PI, unitBox, glowMat, group, part, box, ball, rbox, rod, bake, DARK, STEEL, GREY, gearMat, tinyBall, uniformMat, addUniform, makeGun, makePistol, gunSound, makeCat, canvasTex };
