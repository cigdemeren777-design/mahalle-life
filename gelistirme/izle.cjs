// node izle.cjs <klasör> <port> <senaryo>  → oyun başladıktan SONRA derlenen programlar, >150KB dokular ve uzun JS işleri, çağrı yığınıyla
const L=require('./lib.cjs');const [,,dir='src',port='9711',sen='gece']=process.argv;
const init=`(()=>{const P=WebGL2RenderingContext.prototype;window.__iz=[];const st=()=>new Error().stack.split('\\n').slice(3).map(s=>{const m=s.match(/at (?:new )?([\\w.$<>]+)? ?\\(?.*?([\\w.-]+\\.js):(\\d+)/);return m?(m[1]||'?').split('.').pop()+'@'+m[2].replace('three.','').replace('.min.js','')+':'+m[3]:''}).filter(s=>s&&!/^(je|Ke|Ze|kl|zl|nl|Ye)@/.test(s)).slice(0,9).join(' < ');
const px=(a)=>{for(const v of a){if(v&&v.byteLength)return v.byteLength;if(v&&v.width&&v.height)return v.width*v.height*4}return 0};const ekle=(k,b)=>window.__acik&&window.__iz.push([+(performance.now()/1e3).toFixed(1),window.__adim||'',k,b,st()]);
{const f=P.linkProgram;P.linkProgram=function(...a){ekle('program',0);return f.apply(this,a)}}
for(const k of ['texImage2D','texSubImage2D','texImage3D','texSubImage3D']){const f=P[k];P[k]=function(...a){const b=px(a);if(b>150e3)ekle('doku',Math.round(b/1024));return f.apply(this,a)}}
const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(n=>{const a=performance.now();f(n);const s=performance.now()-a;if(s>34)ekle('KARE',Math.round(s))})})()`;
const extra=`window.__crime=(v)=>{me.law.h=1;me.law.eta=30};window.__act=(k)=>act(me,k,peers);window.__saat=(h)=>{const s=(h/24)*864e5;};window.__scene=view;`;
const S={
 gece:[[0,'gündüz'],[1500,p=>p.evaluate(()=>{const b=document.querySelector('[data-daymode]');}),'']],
};
(async()=>{const s=L.serve(dir,+port,extra),b=await L.launch();
const save={x:0,z:50,a:0,ride:false,b:1,...(sen==='motor'?{ride:true}:{})};
const p=await L.open(b,`http://localhost:${port}/`,save,{ctx:{viewport:{width:640,height:300},deviceScaleFactor:1},prefs:{level:+(process.env.LEVEL||2),sound:true,soundV2:true,skyV2:true,...(process.env.PREF?JSON.parse(process.env.PREF):{})},settle:3000,init});
const adim=async(ad,fn,ms=2500)=>{await p.evaluate(a=>{window.__acik=true;window.__adim=a},ad);try{fn&&await p.evaluate(fn)}catch(e){console.log('adım hatası',ad,e.message.slice(0,160))}await p.waitForTimeout(ms)};
if(sen==='polis'){await adim('yürü',()=>{},1500);await adim('tabanca',()=>{__me.gun=1;__me.ammo=30;__me.pistol=true});await adim('polis',()=>{__me.pistol=true;__crime(2.6);__me.law.eta=20},9000);await adim('ateş',()=>{__me.life=100},4000)}
if(sen==='yer'){for(const [ad,x,z] of [['merkez',0,0],['kuzeybatı',-120,-120],['güneydoğu',120,120],['sahil',30,178],['kuzeydoğu',120,-120],['güneybatı',-120,110],['ara sokak',-27,27]])await adim(ad,`(()=>{__me.x=${x};__me.z=${z};__me.ride=false})()`,3500)}
if(sen==='saat'){for(const h of [6,8,12,17,19,20.5,22,2,5])await adim('saat '+h,`(()=>{window.__h&&0;const q=__view;q.saat&&q.saat(${h})})()`,1200)}
const r=await p.evaluate(()=>__iz);const m=new Map();for(const [t,a,k,b,y] of r){if(k==='KARE'){console.log(String(t).padStart(6),a.padEnd(10),'UZUN KARE',b,'ms');continue}console.log(String(t).padStart(6),a.padEnd(10),k,b||'',y.slice(0,330))}
await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)});
