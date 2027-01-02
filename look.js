// Görünüm: renk eğrisi, güneşli pus, sokak lambası ışığı, ıslak yol, gece camları, yağmur.
// Işıklar ucuz olsun diye gerçek ışık kaynağı değil, gölgelendiricide hesaplanır: lambalar her
// sokakta 27 metrede bir durduğu için en yakın lamba tek satırda bulunur.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  PlaneGeometry,
  ShaderChunk,
  ShaderMaterial,
  Sphere,
  Vector3,
} from "./three.module.min.js";
import { BRIDGE, DECK_GLSL, MIDSEA, OPEN } from "./map.js";

/** Bütün gölgelendiricilerin paylaştığı değerler; her karede setLook ile değişir. */
export const look = {
  time: { value: 0 },
  wet: { value: 0 }, // yolun ıslaklığı
  rain: { value: 0 },
  night: { value: 0 },
  detail: { value: 1 }, // düşük görüntüde yüzey ayrıntısı kapanır
  flash: { value: 0 }, // şimşek
};

const NOISE = `
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}`;

/** Köprünün gece ışıkları: renk halatlar boyunca yürür ve yavaşça değişir. */
const LED = `
vec3 ledColor(float z,float t){return .16+.84*(.5+.5*cos(6.2832*(t*.021+z*.0011+vec3(.02,.36,.66))));}`;

// --- renk eğrisi: parlakları yumuşatır, gölgeleri hafif soğutur ---
ShaderChunk.tonemapping_pars_fragment = ShaderChunk.tonemapping_pars_fragment.replace(
  "vec3 CustomToneMapping( vec3 color ) { return color; }",
  `vec3 CustomToneMapping(vec3 color){
    color*=toneMappingExposure;
    vec3 x=color;
    x=(x*(2.51*x+.09))/(x*(2.43*x+.66)+.145);
    float l=dot(x,vec3(.2126,.7152,.0722));
    x=mix(vec3(l),x,.97);
    x*=mix(vec3(.94,.985,1.06),vec3(1.03,1.,.955),smoothstep(.01,.4,l));
    return clamp(x,0.,1.);
  }`,
);

// --- pus + sokak lambaları: bütün Lambert/Phong yüzeyler ---
ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG
varying float vFogDepth;varying vec3 vToPoint;
#endif`;
ShaderChunk.fog_vertex = `#ifdef USE_FOG
vFogDepth=-mvPosition.z;
vToPoint=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;
#endif`;
ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
uniform vec3 fogColor;varying float vFogDepth;varying vec3 vToPoint;
#ifdef FOG_EXP2
uniform float fogDensity;
#else
uniform float fogNear;uniform float fogFar;
#endif
${DECK_GLSL}
float nightNow(){return 1.-smoothstep(.12,.5,fogColor.r);}
float oneLamp(vec3 L,vec3 n){
  float d2=dot(L,L);
  float face=.3+.7*max(0.,dot(n,L)*inversesqrt(d2));
  return face*(1.-smoothstep(40.,330.,d2))*21./(d2+7.);
}
float oneFire(vec3 L,vec3 n){float d2=dot(L,L);return (.25+.75*max(0.,dot(n,L)*inversesqrt(d2)))*8./(d2+2.2)*smoothstep(190.,30.,d2);}
/* Lambalar: yol ortasından 5.5 m, sokak boyunca 27 metrede bir (13.5, 40.5 ...); iki yakada da aynı hizada.
   Köprüde yalnız iki kenardadır ve yolla yükselir; kordonda 25 metrede bir alçak lambalar vardır. */
vec3 lampLight(vec3 p,vec3 n){
  bool city=p.z>4030.&&p.z<4290.&&abs(p.x)<125.;
  if(!city&&(abs(p.x)>187.||p.z<-187.||p.z>835.))return vec3(0.);
  bool over=p.z>${MIDSEA}.;
  float zl=floor(p.z/27.)*27.+13.5,q=over?${2 * MIDSEA}.-p.z:p.z;
  if(q>187.){
    if(abs(p.x-${BRIDGE.x}.)>24.)return vec3(0.);
    zl=clamp(zl,202.5,553.5);
    return vec3(1.,.69,.36)*oneLamp(vec3((p.x<${BRIDGE.x}.?${BRIDGE.x - 5.5}:${BRIDGE.x + 5.5})-p.x,5.8+deck(zl)-p.y,zl-p.z),n);
  }
  zl=city?clamp(zl,4063.5,4252.5):over?clamp(zl,607.5,796.5):clamp(zl,-148.5,148.5);
  vec2 c=p.xz-54.*floor(p.xz/54.+.5);
  vec3 A=vec3((abs(p.x)>162.?-5.5*sign(p.x):c.x<0.?-5.5:5.5)-c.x,5.8-p.y,zl-p.z);
  vec3 B=vec3(clamp(floor(p.x/27.)*27.+13.5,-148.5,148.5)-p.x,5.8-p.y,(p.z<-162.?5.5:p.z>810.&&!city?5.5:c.y<0.?-5.5:5.5)-c.y);
  vec3 c2=vec3(1.,.69,.36)*(oneLamp(A,n)+oneLamp(B,n));
  if(q>150.)c2+=vec3(1.,.78,.5)*.6*oneLamp(vec3(clamp(25.*floor(p.x/25.+.5),-150.,150.)-p.x,3.9-p.y,(over?581.:175.)-p.z),n);
  /* meydandaki iki varil ateşi */
  if(p.x>-52.&&p.x<-2.&&p.z>3.&&p.z<51.)c2+=vec3(1.,.46,.15)*(oneFire(vec3(-17.,1.4,18.)-p,n)+oneFire(vec3(-37.,1.4,36.)-p,n));
  /* düğün bahçesinin iki sıra ampulü: her noktaya sıranın en yakın yeri ışık verir */
  if(p.x>60.&&p.x<101.&&p.z>113.&&p.z<139.){
    float x=clamp(p.x,69.,93.)-p.x;
    c2+=vec3(1.,.76,.47)*.75*(oneFire(vec3(x,3.5-p.y,123.-p.z),n)+oneFire(vec3(x,3.5-p.y,130.-p.z),n));
  }
  return c2;
}
#endif`;
ShaderChunk.fog_fragment = `#ifdef USE_FOG
#ifdef FOG_EXP2
/* boğazın üstünde hava açıktır, yüksekten bakınca da pus azalır (map.js, hazeBetween) */
float farZ=cameraPosition.z+vToPoint.z,nearEnd=min(cameraPosition.z,farZ),farEnd=max(cameraPosition.z,farZ);
float overSea=clamp((min(farEnd,${BRIDGE.z1}.)-max(nearEnd,${BRIDGE.z0}.))/max(farEnd-nearEnd,.01),0.,1.);
overSea=min(1.,overSea+.9*max(0.,min(farEnd,${OPEN[1]}.)-max(nearEnd,${OPEN[0]}.))/max(farEnd-nearEnd,.01));
float haziness=fogDensity*vFogDepth*mix(1.-.66*clamp((cameraPosition.y-5.)/8.,0.,1.),.25,overSea);
float fogFactor=1.-exp(-haziness*haziness);
#else
float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);
#endif
{
  float toSun=max(0.,dot(normalize(vToPoint),normalize(vec3(-.8,.18,.54))));
  vec3 haze=mix(fogColor,vec3(1.,.9,.72),.55*pow(toSun,5.)*smoothstep(.75,1.,fogColor.r));
  /* çok uzaktakiler, arkadaki tepeler gibi mavimsi soluklaşır */
  haze*=mix(vec3(1.),vec3(.74,.85,1.),smoothstep(100.,300.,vFogDepth)*smoothstep(.35,.7,fogColor.r));
  gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,fogFactor);
}
#endif`;
ShaderChunk.aomap_fragment =
  ShaderChunk.aomap_fragment +
  `
#if defined(USE_FOG)&&(defined(LAMBERT)||defined(PHONG)||defined(STANDARD))
{
  float lampOn=nightNow();
  if(lampOn>.001)reflectedLight.directDiffuse+=lampLight(cameraPosition+vToPoint,inverseTransformDirection(normal,viewMatrix))*lampOn*diffuseColor.rgb*1.2;
}
#endif`;

const link = (s) => {
  s.uniforms.uTime = look.time;
  s.uniforms.uWet = look.wet;
  s.uniforms.uRain = look.rain;
  s.uniforms.uDetail = look.detail;
};

/** Deniz: dalga, iki kıyıda köpük, ufka doğru gökyüzü yansıması, köprünün gölgesi ve suya vuran ışıkları. Kıyı çizgisi z=187'dedir, karşı kıyı onun aynasıdır. */
export function seaLook(material) {
  material.transparent = true;
  material.onBeforeCompile = (s) => {
    link(s);
    s.fragmentShader =
      "uniform float uTime,uRain;\n" +
      s.fragmentShader.replace("void main() {", NOISE + LED + "\nvoid main() {").replace(
        "#include <opaque_fragment>",
        `{
          vec3 wp=cameraPosition+vToPoint;vec2 p=wp.xz;float t=uTime,night=nightNow(),d=length(vToPoint),q=p.y>${MIDSEA}.?${2 * MIDSEA}.-p.y:p.y;
          float swell=noise(p*.09+vec2(t*.05,-t*.16)),chop=noise(p*.55+vec2(t*.3,-t*.42)),fine=noise(p*2.3+vec2(-t*.7,t*.9));
          float calm=1./(1.+d*.02);
          vec3 N=normalize(vec3((chop-.5)*.34*calm+(fine-.5)*.22*calm,1.,(swell-.5)*.4*calm+(noise(p*.55+9.-t*.3)-.5)*.34*calm));
          vec3 V=normalize(vToPoint),R=reflect(V,N);
          float fres=.04+.96*pow(1.-max(0.,dot(-V,N)),4.);
          float deep=smoothstep(186.,214.,q);
          vec3 water=mix(vec3(.30,.60,.58),vec3(.035,.20,.30),deep)*mix(1.,.06,night)*mix(1.,.6,uRain);
          vec3 sky=mix(mix(vec3(.42,.62,.84),vec3(.55,.6,.65),uRain),vec3(.012,.02,.05),night);
          vec3 c=mix(water,sky*(.75+.4*abs(R.y)),clamp(fres,0.,.8));
          float sun=pow(max(0.,dot(R,normalize(vec3(-.62,.5,.42)))),220.)*(1.-night)*(1.-uRain);
          float moon=pow(max(0.,dot(R,normalize(vec3(.31,.32,-1.)))),90.)*night;
          c+=vec3(1.,.93,.78)*sun*1.6+vec3(.5,.55,.7)*moon*.6;
          // köprünün suya düşen gölgesi; gece halatlardaki ışıkların yansıması
          float up=deck(p.y);
          c*=1.-.42*(1.-night)*(1.-uRain)*smoothstep(9.5,6.5,abs(p.x-.667*up-${BRIDGE.x}.))*step(${BRIDGE.z0 + 34}.,p.y)*step(p.y,${BRIDGE.z1 - 34}.);
          if(night>.01&&abs(R.x)>.004){
            float k=(${BRIDGE.x}.-p.x)/R.x,z=p.y+R.z*k,m=(z-${MIDSEA}.)/${MIDSEA - BRIDGE.towers[0]}.,h=abs(R.y)*k,low=deck(z);
            if(k>0.&&abs(m)<1.35){
              float top=abs(m)<1.?16.9+28.5*m*m:45.4*(1.35-abs(m))/.35;
              c+=ledColor(z,t)*night*.55*smoothstep(top+5.,top-3.,h)*smoothstep(low-4.,low+1.,h)*(.35+.65*noise(vec2(p.x*.6+p.y*.6,t*1.4)))/(1.+k*.004);
            }
          }
          // kıyıya gelip çekilen köpük
          float edge=187.+.75*sin(t*.55+p.x*.05)+1.1*(noise(vec2(p.x*.16,t*.12))-.5)-.6;
          float foam=smoothstep(1.7,.1,abs(q-edge-.5))*smoothstep(.34,.62,noise(p*1.9+vec2(t*.2,-t*.5)));
          float second=smoothstep(.55,.0,abs(q-edge-4.2-1.2*sin(t*.35)))*smoothstep(.42,.7,noise(vec2(p.x*.5,t*.3)));
          c=mix(c,vec3(.95,.98,1.)*mix(1.,.16,night),clamp(foam+.55*second,0.,.9));
          outgoingLight=c;
          diffuseColor.a=smoothstep(edge-.15,edge+3.2,q)*.5+.5*smoothstep(edge+1.,edge+16.,q)+foam*.5;
          if(q<edge-.2)diffuseColor.a=0.;
          diffuseColor.a=clamp(diffuseColor.a,0.,1.);
        }
        #include <opaque_fragment>`,
      )
        // ufukta deniz sisin içinde bembeyaz olmasın
        .replace("#include <fog_fragment>", "vec3 clearSea=gl_FragColor.rgb;\n#include <fog_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,clearSea,.55);");
  };
  material.customProgramCacheKey = () => "sea";
  return material;
}
/** Yol ve kaldırım: kenar gölgesi, lastik izi, yama, çatlak, su birikintisi ve yansıma. */
export function groundLook(material, road) {
  material.onBeforeCompile = (s) => {
    link(s);
    s.fragmentShader =
      "uniform float uTime,uWet,uRain,uDetail;\n" +
      s.fragmentShader
        .replace("void main() {", NOISE + (road ? ROAD : WALK) + REFLECT + "\nvoid main() {")
        .replace("#include <map_fragment>", "#include <map_fragment>\nvec3 wp=cameraPosition+vToPoint;float puddle=0.;\nif(uDetail>.5)surface(wp.xz,diffuseColor.rgb,puddle);")
        .replace("#include <opaque_fragment>", "outgoingLight=wetLook(outgoingLight,wp,puddle);\n#include <opaque_fragment>");
  };
  material.customProgramCacheKey = () => "ground" + road;
  return material;
}
const ROAD = `
void surface(vec2 p,inout vec3 c,out float puddle){
  vec2 g=abs(mod(p+27.,54.)-27.);
  if(p.y>${BRIDGE.z0}.&&p.y<${BRIDGE.z1}.)g.y=27.; // köprüde kavşak yok
  float edge=max(6.-g.x,6.-g.y);
  float big=noise(p*.13),mid=noise(p*.71+7.),fine=noise(p*5.3);
  c*=.86+.2*big+.09*(mid-.5);
  float along=g.x<g.y?g.x:g.y;
  float open=step(6.4,max(g.x,g.y));
  float lane=abs(along-2.6);
  c*=1.-open*.13*exp(-pow((lane-.74)*3.6,2.));
  c*=1.-open*.2*exp(-pow(lane*3.4,2.))*smoothstep(.35,.8,noise(vec2(p.x+p.y,p.x-p.y)*.37));
  vec2 cell=floor(p/7.3);vec2 q=fract(p/7.3);float r=hash(cell+3.);
  if(r>.83){
    vec2 a=vec2(.12+.3*hash(cell+9.),.1+.3*hash(cell+5.)),b=a+vec2(.24+.3*hash(cell+1.),.2+.34*hash(cell+2.));
    vec2 in2=min(q-a,b-q);float d=min(in2.x,in2.y)*7.3;
    c*=1.-.24*smoothstep(0.,.03,d);
    c*=1.-.32*smoothstep(.05,0.,abs(d))*step(-.05,d);
  }
  float crack=abs(noise(p*.83+noise(p*2.6)*.7)-.5);
  c*=1.-.42*smoothstep(.013,.002,crack)*smoothstep(.45,.62,noise(p*.21+4.));
  vec2 m=vec2(along-1.05,mod(g.x<g.y?p.y:p.x,27.)-19.);
  float hole=length(m);
  if(hole<.42&&open>.5){float ring=smoothstep(.02,0.,abs(hole-.37));c=mix(c*.55,c*.2,ring);c*=.82+.36*step(.5,fract(m.x*9.))*step(.5,fract(m.y*9.));}
  c*=1.-.42*exp(-max(edge,0.)*3.2);
  c=mix(c,c*vec3(1.04,.97,.86),exp(-max(edge,0.)*1.4)*.7);
  float low=.62*big+.38*mid+.16*exp(-max(edge,0.)*1.7);
  puddle=smoothstep(.6,.68,low)*uWet;
  c*=.965+.07*fine;
}`;
const WALK = `
void surface(vec2 p,inout vec3 c,out float puddle){
  vec2 u=abs(mod(p,54.)-27.);
  if(p.y>${BRIDGE.z0}.&&p.y<${BRIDGE.z1}.)u.y=0.;
  float wall=19.-max(u.x,u.y);
  float d=wall<0.?-wall:0.;
  float big=noise(p*.19),mid=noise(p*1.1);
  c*=.88+.17*big+.08*(mid-.5);
  bool square=p.x>-48.&&p.x<-6.&&p.y>6.&&p.y<48.;
  if(!square){c*=1.-.44*exp(-d*1.25);c*=1.-.2*smoothstep(.55,.8,noise(p*.6+3.))*exp(-d*.5);}
  float curb=21.-max(u.x,u.y);c*=1.-.2*exp(-max(curb,0.)*4.);
  puddle=smoothstep(.7,.78,.6*big+.4*mid)*uWet*.8;
}`;
// Islak zeminde görünenler: gökyüzü, karşı cephe, yanan dükkânlar ve lambalar.
const REFLECT = `
vec3 wetLook(vec3 lit,vec3 p,float puddle){
  if(uWet<.004)return lit;
  float night=nightNow();
  vec3 V=normalize(vToPoint);
  float t=uTime;
  vec2 rip=vec2(noise(p.xz*9.+t*2.1),noise(p.xz*9.-t*1.7))-.5;
  float rough=mix(.055,.012+.028*uRain,puddle),blur=mix(.75,.2,puddle);
  vec3 N=normalize(vec3(rip.x*rough,1.,rip.y*rough));
  float dist=length(vToPoint);
  vec3 R=reflect(V,N);R.y=abs(R.y);
  float fres=.035+.965*pow(1.-clamp(-V.y,0.,1.),4.);
  vec2 c=p.xz-54.*floor(p.xz/54.+.5);
  vec3 sky=mix(mix(vec3(.55,.68,.86),vec3(.6,.64,.69),uRain),vec3(.012,.018,.04),night);
  vec3 col=sky*(.8+.3*R.y);
  bool alongZ=abs(c.x)<abs(c.y);
  float a=alongZ?c.x:c.y,ra=alongZ?R.x:R.z,s=alongZ?p.z:p.x,rs=alongZ?R.z:R.x;
  if(abs(ra)>.02&&abs(a)<8.&&(p.z<${BRIDGE.z0}.||p.z>${BRIDGE.z1}.)){
    float k=((ra>0.?8.:-8.)-a)/ra,h=R.y*k,w=s+rs*k;
    if(k<60.){
      vec3 wall=mix(vec3(.3,.22,.17),vec3(.02,.02,.03),night);
      float shop=smoothstep(3.5+blur*1.6,3.3-blur,h)*smoothstep(.1-blur,.4+blur,h);
      float id=hash(vec2(floor(w/12.67),ra>0.?1.:2.));
      float pane=.62+.38*sin(w*2.98)*(1.-blur*.7);
      wall+=vec3(1.,.6,.28)*shop*pane*(id>.22?.95:.12)*night;
      vec2 g=vec2(w/3.16,(h-3.8)/3.);vec2 e=abs(fract(g)-.5);
      wall+=vec3(1.,.7,.36)*night*.6*step(.56,hash(floor(g)))*smoothstep(3.6,4.2+blur,h)*smoothstep(.3+blur*.2,.2-blur*.2,e.x)*smoothstep(.4+blur*.2,.3-blur*.2,e.y);
      col=mix(col,wall,smoothstep(60.,25.,k)*smoothstep(10.+blur*3.,10.-blur*4.,h));
    }
  }
  if(night>.01){
    float k=5.8/max(R.y,.02);vec2 h=p.xz+R.xz*k;
    vec2 e=h-54.*floor(h/54.+.5);
    float A=length(vec2(abs(e.x)-5.5,h.y-floor(h.y/27.)*27.-13.5)),B=length(vec2(h.x-floor(h.x/27.)*27.-13.5,abs(e.y)-5.5));
    float g=exp(-A*A*1.1)+exp(-B*B*1.1)+.16*(exp(-A*.8)+exp(-B*.8));
    col+=vec3(1.,.72,.38)*g*2.4*night*smoothstep(60.,20.,k);
  }
  lit*=mix(1.,.6,uWet);
  float amount=fres*mix(.34*uWet,.95,puddle);
  if(uRain>.05&&dist<16.){
    vec2 q=p.xz*5.2;vec2 i=floor(q);float ph=fract(t*2.1+hash(i)*7.);
    i+=floor(t*2.1+hash(i)*7.)*3.7;
    float ring=length(fract(q)-.5-(vec2(hash(i+1.),hash(i+2.))-.5)*.62);
    amount+=uRain*(.05+.2*puddle)*step(.45,hash(i+5.))*smoothstep(.07,.0,abs(ring-ph*.36))*(1.-ph)*smoothstep(13.,4.,dist);
  }
  return mix(lit,col,clamp(amount,0.,.93));
}`;

/** Yol çizgileri: boya aşınmış ve kirlenmiştir, ıslakken koyulaşır. */
export function markLook(mesh) {
  const m = mesh.material.clone();
  m.transparent = true;
  m.polygonOffset = true;
  m.polygonOffsetFactor = -1;
  m.onBeforeCompile = (s) => {
    link(s);
    s.fragmentShader =
      "uniform float uWet;\n" +
      s.fragmentShader.replace("void main() {", NOISE + "\nvoid main() {").replace(
        "#include <opaque_fragment>",
        `vec3 wp=cameraPosition+vToPoint;
        float wear=.55*noise(wp.xz*3.1)+.3*noise(wp.xz*9.7)+.2*noise(wp.xz*31.);
        outgoingLight*=mix(.8,.5,uWet)*(.86+.2*noise(wp.xz*.6));
        diffuseColor.a*=mix(.38,.97,smoothstep(.26,.56,wear));
        #include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => "mark";
  mesh.material = m;
  mesh.renderOrder = 0;
}

/** Bina cepheleri: gece dükkânlar ve bazı pencereler yanar. */
export function facadeLook(material, far = false) {
  material.onBeforeCompile = (s) => {
    link(s);
    s.fragmentShader = s.fragmentShader
      .replace("void main() {", NOISE + "\nvoid main() {")
      .replace(
        "#include <opaque_fragment>",
        `{
          float on=nightNow();
          vec3 wp=cameraPosition+vToPoint;
          if(on<.99){float foot=exp(-max(wp.y-.1,0.)*1.9);outgoingLight*=1.-.2*foot*(1.-on);}
          if(on>.001){
            vec3 wn=inverseTransformDirection(normal,viewMatrix);
            float along=abs(wn.x)>abs(wn.z)?wp.z:wp.x,side=abs(wn.x)>abs(wn.z)?wp.x:wp.z;
            float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));
            if(wp.y<3.72){
              float row=floor((1.-vMapUv.y)*8.);
              float shop=${far ? "" : "abs(row-6.)<.5?0.:"}hash(vec2(floor(along/12.67+.5),floor(side/6.)));
              outgoingLight+=diffuseColor.rgb*vec3(1.6,1.02,.55)*(shop>.22?1.25:.12)*on;
            }else{
              vec2 cell=floor(vec2(along/2.11,(wp.y-3.8)/3.01));
              float lamp=step(.56,hash(cell+floor(side/9.)*3.));
              float pane=smoothstep(.17,.05,lum);
              vec3 tint=mix(vec3(1.,.66,.3),vec3(.8,.86,1.),step(.86,hash(cell+8.)));
              outgoingLight+=tint*pane*lamp*on*(.42+.4*hash(cell+2.));
            }
          }
        }
        #include <opaque_fragment>`,
      );
  };
  material.customProgramCacheKey = () => "facade" + far;
  return material;
}

/** Haritanın dışındaki evler: pencereler gündüz koyu, gece yer yer yanar. */
export function cityLook(material) {
  material.onBeforeCompile = (s) => {
    link(s);
    s.fragmentShader = s.fragmentShader.replace("void main() {", NOISE + "\nvoid main() {").replace(
      "#include <opaque_fragment>",
      `{
        vec3 wp=cameraPosition+vToPoint,wn=inverseTransformDirection(normal,viewMatrix);
        if(abs(wn.y)<.3){
          float on=nightNow(),d=length(vToPoint);
          vec2 g=vec2((abs(wn.x)>abs(wn.z)?wp.z:wp.x)/2.7,wp.y/3.1),e=abs(fract(g)-.5);
          float soft=.02+d*.0004,win=smoothstep(.24+soft,.24-soft,e.x)*smoothstep(.27+soft,.27-soft,e.y),id=hash(floor(g)+floor(wp.xz/19.)*7.);
          outgoingLight*=1.-.45*win*(1.-on);
          outgoingLight+=mix(vec3(1.,.68,.34),vec3(.8,.86,1.),step(.88,id))*win*step(.52,id)*on*.85;
        }
      }
      #include <opaque_fragment>`,
    );
  };
  material.customProgramCacheKey = () => "city";
  return material;
}
/** Köprünün halatları: gece renkli yanar. */
export function ledLook(material) {
  material.onBeforeCompile = (s) => {
    link(s);
    s.fragmentShader = "uniform float uTime;\n" + s.fragmentShader.replace("void main() {", LED + "\nvoid main() {").replace(
      "#include <opaque_fragment>",
      `{float on=nightNow();if(on>.001)outgoingLight=mix(outgoingLight,ledColor(cameraPosition.z+vToPoint.z,uTime)*1.15,on*.86);}
      #include <opaque_fragment>`,
    );
  };
  material.customProgramCacheKey = () => "led" + material.type;
  return material;
}
/** Sisle aynı pus hesabı (map.js, hazeBetween): noktanın kameradan ne kadar soluk göründüğü. */
const HAZE = `
float hazeTo(vec3 p){float a=min(cameraPosition.z,p.z),b=max(cameraPosition.z,p.z);
  float sea=clamp((min(b,${BRIDGE.z1}.)-max(a,${BRIDGE.z0}.))/max(b-a,.01),0.,1.);
  sea=min(1.,sea+.9*max(0.,min(b,${OPEN[1]}.)-max(a,${OPEN[0]}.))/max(b-a,.01));
  return distance(p,cameraPosition)*.0075*mix(1.-.66*clamp((cameraPosition.y-5.)/8.,0.,1.),.25,sea);}`;
export { HAZE, LED };

/** Ağaçlar: rüzgârda salınır, yaprağın içinden ışık geçer. */
export function treeLook(material) {
  material.onBeforeCompile = (s) => {
    link(s);
    s.vertexShader = "uniform float uTime,uRain;\n" + s.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      {float h=max(0.,transformed.y-1.6);float g=1.+1.6*uRain;
       float w=sin(uTime*1.25+transformed.x*.35+transformed.z*.27)+.5*sin(uTime*2.9+transformed.z*.9);
       transformed.x+=w*h*.0085*g;transformed.z+=w*h*.006*g;}`,
    );
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `{float day=1.-nightNow();vec3 d=normalize(vToPoint);
        float back=pow(max(0.,dot(d,normalize(vec3(-.62,.5,.42)))),3.);
        outgoingLight+=diffuseColor.rgb*vec3(.95,1.05,.35)*back*.85*day;}
      #include <opaque_fragment>`,
    );
  };
  material.customProgramCacheKey = () => "tree";
  return material;
}

// Ön farlar beyaz, arkadakiler kırmızı parlar; yola düşen ışık ayrı bir yüzeydir.
const LAMP_AT = {
  car: { front: [[-0.53, 0.68, -2.14], [0.53, 0.68, -2.14]], rear: [[-0.62, 0.68, 2.14], [0.62, 0.68, 2.14]], beam: [4.4, 10, -7] },
  racer: { front: [[-0.64, 0.6, -1.92], [0.64, 0.6, -1.92]], rear: [[-0.6, 0.745, 2.14], [0.6, 0.745, 2.14]], beam: [4.6, 11, -7] },
  van: { front: [[-0.63, 0.79, -2.61], [0.63, 0.79, -2.61]], rear: [[-0.862, 1.02, 2.69], [0.862, 1.02, 2.69]], beam: [4.6, 10, -7.6] },
  suv: { front: [[-0.72, 0.75, -1.86], [0.72, 0.75, -1.86]], rear: [[-0.66, 0.88, 2.12], [0.66, 0.88, 2.12]], beam: [4.8, 11, -7.4] },
  truck: { front: [[-0.86, 0.92, -5.23], [0.86, 0.92, -5.23]], rear: [[-0.98, 0.95, 5.16], [0.98, 0.95, 5.16]], beam: [5.2, 13, -11.57] },
  moto: { front: [[0, 0.96, -0.74]], rear: [[0, 0.72, 0.96]], beam: [2.6, 9, -5.2] },
  race: { front: [[-0.1, 0.95, -0.95], [0.1, 0.95, -0.95]], rear: [[0, 1.146, 1.0]], beam: [2.8, 10, -5.6] },
  scooter: { front: [[0, 0.96, -0.74]], rear: [[0, 0.72, 0.96]], beam: [2.4, 7, -4.2] },
};
const glare = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uNight: look.night },
    vertexShader: `attribute vec3 spot;attribute vec3 hue;varying vec2 q;varying vec3 c;
      void main(){q=position.xy;vec4 v=modelViewMatrix*vec4(spot,1.);
        vec3 n=normalize((modelViewMatrix*vec4(0.,0.,position.z,0.)).xyz);
        float see=clamp(dot(n,normalize(-v.xyz))*1.6,0.,1.);
        c=hue*see;v.xy+=position.xy*(hue.g>.5?.62:.3)*(1.+.012*-v.z);v.z+=.12;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform float uNight;varying vec2 q;varying vec3 c;
      void main(){float r=length(q);if(r>1.)discard;
        gl_FragColor=vec4(c*(.9*exp(-r*r*22.)+.35*exp(-r*r*5.)*(1.-r))*smoothstep(.1,.7,uNight),1.);}`,
  }),
  beamMat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uNight: look.night, uWet: look.wet },
    vertexShader: "varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform float uNight,uWet;varying vec2 q;
      void main(){float y=q.y,w=mix(.16,.5,y);
        float a=smoothstep(w,w*.25,abs(q.x-.5))*smoothstep(0.,.13,y)*pow(1.-y,1.35);
        gl_FragColor=vec4(vec3(1.,.93,.76)*a*.42*(1.-.35*uWet)*smoothstep(.15,.8,uNight),1.);}`,
  }),
  lampShapes = {};
export function headlamps(kind) {
  if (!lampShapes[kind]) {
    const { front, rear, beam } = LAMP_AT[kind],
      pos = [],
      spot = [],
      hue = [],
      idx = [];
    for (const [list, dir, color] of [[front, -1, [1, 0.94, 0.8]], [rear, 1, [1, 0.07, 0.04]]])
      for (const p of list) {
        const o = pos.length / 3;
        for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) (pos.push(x, y, dir), spot.push(...p), hue.push(...color));
        idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
      }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute("spot", new BufferAttribute(new Float32Array(spot), 3));
    g.setAttribute("hue", new BufferAttribute(new Float32Array(hue), 3));
    g.setIndex(idx);
    g.boundingSphere = new Sphere(new Vector3(0, 1, 0), 4);
    lampShapes[kind] = [g, new PlaneGeometry(beam[0], beam[1]).rotateX(-Math.PI / 2).translate(0, 0.055, beam[2])];
  }
  const g = new Group(),
    a = new Mesh(lampShapes[kind][0], glare),
    b = new Mesh(lampShapes[kind][1], beamMat);
  a.renderOrder = 7;
  b.renderOrder = 2;
  g.add(a, b);
  g.visible = false;
  return g;
}

/** Yağmur: kameranın çevresinde dönen tek çizimlik damla kümesi. */
export function makeRain(scene) {
  const count = 1500,
    g = new InstancedBufferGeometry(),
    seed = new Float32Array(count * 4);
  for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute("seed", new InstancedBufferAttribute(seed, 4));
  g.instanceCount = count;
  const m = new Mesh(
    g,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      uniforms: { uTime: look.time, uRain: look.rain, uNight: look.night },
      vertexShader: `attribute vec4 seed;uniform float uTime,uRain;varying float a,y;
        void main(){
          y=position.y;
          vec3 box=vec3(22.,13.,22.);
          vec3 p=seed.xyz*box;
          p.y-=uTime*(11.+4.*seed.w);p.x+=uTime*1.6;
          vec3 c=cameraPosition-box*.5+vec3(0.,1.5,0.);
          p=mod(p-c,box)+c;
          vec3 fall=normalize(vec3(-1.6,12.,0.));
          vec3 side=normalize(cross(fall,p-cameraPosition));
          float d=distance(p,cameraPosition);
          p+=side*position.x*(.0045+.0013*d)+fall*position.y*(.42+.3*seed.w);
          a=step(seed.w,uRain)*smoothstep(.6,2.,d)*smoothstep(11.,6.,d);
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader: `uniform float uNight;varying float a,y;
        void main(){gl_FragColor=vec4(mix(vec3(.8,.85,.91),vec3(.6,.64,.72),uNight),a*mix(.34,.24,uNight)*y*(1.-y)*4.);}`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 6;
  m.visible = false;
  scene.add(m);
  return (open, low) => {
    m.visible = open && look.rain.value > 0.02;
    g.instanceCount = low ? 600 : count;
  };
}

/**
 * Hava, herkeste aynı saatte aynıdır: 26 dakikada bir yaklaşık 5 dakika yağmur.
 * mode 0 değişken, 1 hep açık, 2 hep yağmurlu
 */
export function weatherAt(t, mode) {
  if (mode === 1) return { rain: 0, wet: 0 };
  if (mode === 2) return { rain: 0.85, wet: 1 };
  const u = (t % 1560) / 1560,
    ramp = (a, b) => Math.min(1, Math.max(0, (u - a) / (b - a))),
    rain = ramp(0.55, 0.59) * (1 - ramp(0.72, 0.77));
  return { rain: rain * 0.9, wet: Math.min(1, ramp(0.555, 0.62)) * (1 - ramp(0.78, 0.97)) };
}

const tmp = new Color();
/** Yağmurlu havada sis ve ışık grileşir. */
export function overcast(fogColor, night) {
  const r = look.rain.value;
  if (r > 0) fogColor.lerp(tmp.setRGB(0.52, 0.56, 0.6).multiplyScalar(1 - 0.93 * night), 0.85 * r);
}

/** İnsanlar: kenarlarda gökyüzü ışığı olur. */
export function personLook(material, cloth = false) {
  const before = material.onBeforeCompile,
    key = "kisi" + cloth + before.toString();
  material.customProgramCacheKey = () => key;
  material.onBeforeCompile = (s, r) => {
    before.call(material, s, r);
    s.fragmentShader = s.fragmentShader
      .replace("#include <color_fragment>", "#include <color_fragment>" + (cloth ? "\n  diffuseColor.rgb=diffuseColor.rgb*.98+.011;" : ""))
      .replace(
        "#include <opaque_fragment>",
        `#ifdef USE_FOG
  { float edge=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);
    outgoingLight+=(diffuseColor.rgb*.9+.03)*fogColor*edge*.75; }
#endif
#include <opaque_fragment>`,
      );
  };
  return material;
}
