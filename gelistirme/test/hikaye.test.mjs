import './build.mjs';
const R=await import('./rules.mjs?'+Date.now()),S=await import('../src/story.js'),C=await import('../src/script.js'),L=await import('../src/talk.js');
const {step,newPlayer,validSave,KUBRA,act,blocked,hitPost,CREWS,roomAt,topSpeed}=R;
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
let clk=0;const ev=[];
const tick=(n,s=1,i=[0,0,0,0],busy=false)=>{for(let k=0;k<s*60;k++){step(n,typeof i==='function'?i(n):i,[],43200+(clk+=1/60));S.stepTale(n,busy);ev.push(...S.taleEvents())}};
const seen=k=>ev.filter(e=>e.k===k),P=(o={})=>({...newPlayer(),xp:1,style:14,x:5,z:12,a:0,cash:100,...o});
const start=n=>{S.resetTale();ev.length=0;S.taleEvents();return n};
const q=n=>S.taleOf(n);
/** Sahneyi seçeneklerin k'ıncısını seçerek yürütür; söylenen sözleri döndürür. */
const scene=(n,id,pick=0)=>{const todo=structuredClone(C.SCENES[id]),said=[],mk={};let t=0;while(todo.length){const s=todo.shift();if(Array.isArray(s))said.push(s);else if(s.ask){const l=s.ask.filter(o=>!o[4]||S.marksOf(n,t,mk)[o[4]]),o=typeof pick==='function'?l.find(pick)||l[0]:l[Math.min(pick,l.length-1)];t+=o[1];Object.assign(mk,o[3]);todo.unshift(['b',o[0]],...o[2])}else if(s.if)todo.unshift(...((S.marksOf(n,t,mk)[s.if]?s.then:s.else)||[]))}
 for(const [w,i] of said){const x=L.lineText(L.lineOf(C.wordOf(w,i).group,C.wordOf(w,i).i));if(!x)T('söz yok '+w+i,false)}
 S.standFor(n,id);S.sceneDone(n,id,t,mk);ev.push(...S.taleEvents());return said};
const put=(n,x,z)=>{n.x=x;n.z=z;n.v=0};

// --- 1. bölüm, 2. bölüm: barışçı yol ---
function chapter1(pick=0,fast=true){
 const n=start(P());tick(n,6);T('ilk teslimattan sonra başlar',q(n).s==='dukkan'&&seen('bölüm').length===1);tick(n,2);T('Murat mesaj atar',q(n).m.includes('murat1')&&seen('msg').length===1);
 T('hedef Ege Kurye',S.taleAim(n).name.includes('Murat'));T('dışarıda iş yok',!S.taleAct(n));put(n,27,27);T('dükkânda konuşulur',S.taleAct(n)?.scene==='dukkan',S.taleAct(n)?.label);
 scene(n,'dukkan',pick);T('paket adımı',q(n).s==='paket');T('hedef Kübra',Math.hypot(S.taleAim(n).x-KUBRA.x,S.taleAim(n).z-KUBRA.z)<.1);
 put(n,KUBRA.x+1.5,KUBRA.z+1);T('Kübra ile konuşulur',S.taleAct(n)?.scene==='paket');scene(n,'paket',pick);T('bin adımı',q(n).s==='bin');
 T('motor yoksa söyler',/motor çağır/.test(S.taleAim(n).name));n.ride=true;n.fleet={0:{color:'#222'},1:{color:'#b32028'}};n.b=1;tick(n,.5);T('Kübra biner, kaçış başlar',n.kp?.on&&q(n).s==='atlat',JSON.stringify(n.kp));
 // ana yolda düz git: güvenli düz çizgi
 const path=[[0,40],[0,-54],[54,-54],[54,54],[108,54],[108,108],[54,108],[54,0],[0,0]];let at=0,t=0,x=0,z=20;put(n,0,20);n.a=0;const v=fast?16:7;let near=1e9,tail=false,maxgap=0;
 while(q(n).s==='atlat'&&t<200*60){const [gx,gz]=path[at%path.length],d=Math.hypot(gx-x,gz-z);if(d<v/60)at++;else{x+=(gx-x)/d*v/60;z+=(gz-z)/d*v/60;n.a=Math.atan2(gx-x,z-gz)}n.x=x;n.z=z;n.v=v;S.stepTale(n);ev.push(...S.taleEvents());t++;const f=S.taleRiders().find(q=>q.tag==='kasklı');if(f){tail=true;near=Math.min(near,Math.hypot(f.x-x,f.z-z));maxgap=Math.max(maxgap,f.gap);if(![f.x,f.z,f.a,f.v,f.lean].every(Number.isFinite))T('kasklı sayı bozuk',false)}}
 T('kasklı göründü ve atlatıldı ('+v+' m/sn)',tail&&q(n).s==='sahil',(t/60).toFixed(0)+' sn, en yakın '+near.toFixed(1)+' m, en uzak '+maxgap.toFixed(0)+' m');
 n.v=0;put(n,20,172.4);tick(n,1);T('sahilde kendiliğinden konuşulur',seen('sahne').some(e=>e.id==='sahil'));act(n,'ride');tick(n,.1);T('inince Kübra da iner',!n.ride&&Number.isFinite(n.kp?.x),JSON.stringify(n.kp));
 const cash=n.cash;scene(n,'sahil',pick);T('1. bölüm biter, +200',q(n).c===1&&q(n).s==='duvar'&&n.cash===cash+200);T('Kübra karşımda, ayrı yerde',Math.hypot(n.kp.x-n.x,n.kp.z-n.z)>1.2&&!blocked(n.kp.x,n.kp.z,.35),Math.hypot(n.kp.x-n.x,n.kp.z-n.z).toFixed(2));
 tick(n,20);T('bölüm sonu mesajları',q(n).m.join()==='murat1,murat2,kubra1',q(n).m.join());return n}
function peace(n,pick){
 put(n,S.SPOT.duvar.x,S.SPOT.duvar.z);T('duvarın önü boş',!blocked(n.x,n.z,.4)&&!hitPost(n.x,n.z,.36));T('duvara bakılır',S.taleAct(n)?.scene==='duvar');scene(n,'duvar',pick);T('pamuk adımı',q(n).s==='pamuk');
 const A=S.taleAim(n);put(n,A.x+1.6,A.z-.4);tick(n,.1);T('Pamuk ile konuşulur',S.taleAct(n)?.scene==='pamuk');scene(n,'pamuk',pick);T('ara adımı',q(n).s==='ara');
 put(n,27,190);n.a=Math.PI;tick(n,.2);const c=S.catOf();T('Boncuk iskelede',c&&c.st==='sit'&&S.taleAim(n).name.includes('yavaş'));
 for(const h of S.HIDES)T('kedinin durağı boş '+h,!blocked(h[0],h[1],.2)&&!hitPost(h[0],h[1],.2));
 // koşunca kaçar
 n.a=Math.PI;let ran=false;for(let i=0;i<60*8&&!ran;i++){step(n,[0,1,1,1],[],43200+(clk+=1/60));S.stepTale(n);ev.push(...S.taleEvents());ran=S.catOf().st==='run'}T('koşunca kaçar',ran,Math.hypot(n.x-c.x,n.z-c.z).toFixed(1)+' m');T('uyarı verir',seen('not').length===1);
 tick(n,8);T('kedi yeni yerinde oturur',S.catOf().st==='sit',JSON.stringify([S.catOf().x,S.catOf().z]));
 // yürüyerek yaklaş
 const k=S.catOf();put(n,k.x-6,k.z+(k.z>176?0:1));if(k.z>176)put(n,27,k.z+5);let g=0;while(!S.taleAct(n)&&g++<900){const a=S.toward(n,k);step(n,[0,1,0,a/Math.PI],[],43200+(clk+=1/60));S.stepTale(n);ev.push(...S.taleEvents())}
 T('yürüyünce yakalanır',S.taleAct(n)?.act==='kedi',(g/60).toFixed(1)+' sn');S.takeCat(n);tick(n,.2);T('kucakta',q(n).s==='getir'&&S.catOf()?.held);
 const B=S.taleAim(n);put(n,B.x+1.6,B.z-.4);tick(n,.1);T('kedi verilir',S.taleAct(n)?.scene==='boncuk');scene(n,'boncuk',pick);T('Kedililer dost',(n.rep?.[4]||0)>=2&&q(n).s==='anlat');tick(n,.2);T('kedi evinde kalır',S.catOf()?.st==='home')}
function finish(n,pick){delete n.kp;put(n,KUBRA.x+1.5,KUBRA.z+1);tick(n,.2);T('Kübra’ya anlatılır',S.taleAct(n)?.scene==='donus');const c=n.cash,s=scene(n,'donus',pick);T('2. bölüm biter, +300, 3. bölüm açılır',q(n).c===2&&q(n).s==='al'&&n.cash===c+300);tick(n,20);T('son mesajlar',q(n).m.slice(-2).join()==='kubra2,kubra3',q(n).m.join());T('hedef Kübra’yı almak',/Kübra|motor/i.test(S.taleAim(n).name),S.taleAim(n).name);return s}
{const n=chapter1(0);peace(n,0);const s=finish(n,0);T('güven yüksek → "kurye"',s.some(([w,i])=>w==='k'&&i===38),q(n).t+' '+S.trustName(q(n).t));
 const save=JSON.parse(JSON.stringify(n));T('kayıt geçerli',validSave(save)&&save.tale.c===2&&!('ok' in save.tale));
 const cash=n.cash;S.replay(n,0);T('baştan oynanır',q(n).c===0&&q(n).s==='dukkan'&&q(n).t===0);scene(n,'dukkan');scene(n,'paket');n.tale.s='sahil';scene(n,'sahil');T('ödül ikinci kez verilmez',n.cash===cash&&q(n).c===1);T('mesajlar iki kez gelmez',new Set(q(n).m).size===q(n).m.length)}
{const n=chapter1(2,false);
 // kavga yolu
 put(n,-78,27);n.calm=[0,0,0,0,3600];tick(n,1);T('kavgadan sonra önce duvar',q(n).s==='duvar'&&q(n).f.dovdu);T('dağıldılar işareti',S.marksOf(n).dagildi);
 put(n,S.SPOT.duvar.x,S.SPOT.duvar.z);const t0=q(n).t,s=scene(n,'duvar',0);T('kavga yolunda Pamuk atlanır',q(n).s==='anlat'&&q(n).t===t0-1,JSON.stringify(s));tick(n,12);T('bilinmeyen numara yazar',q(n).m.includes('bilinmez'));
 const e=finish(n,2);T('kavga yolu sözü',e.some(([w,i])=>w==='k'&&i===31)&&!e.some(([w,i])=>w==='k'&&i===30));T('güven düşük → "hırt"',e.some(([w,i])=>w==='k'&&i===39),q(n).t)}
{const n=chapter1(1);peace(n,1);finish(n,1)}
// --- kim oynar, kim oynamaz ---
T('Kübra ile oynarken yok',!S.tellable({style:15},''));T('odada yok',!S.tellable({style:14},'oda'));T('erkekle tek başına var',S.tellable({style:14},'')&&S.tellable({style:3},''));
{const n=start(P({xp:0}));tick(n,10);T('ilk teslimattan önce başlamaz',q(n).s==='bekle'&&!seen('msg').length)}
{const n=start(P({job:3}));tick(n,8);T('paket taşırken başlamaz',q(n).s==='bekle')}
{for(const t of [null,5,'x',[],{},{c:9,s:'yok'},{c:1,s:'duvar',t:NaN,m:'a',f:null,a:[1],k:'z',o:4,p:'q'},{c:0,s:'atlat',m:['yok','murat1','murat1']}]){const n=start(P({tale:t}));let e='';try{tick(n,1);S.taleAim(n);S.taleAct(n);S.unread(n);S.marksOf(n)}catch(x){e=x.message}T('bozuk kayıt '+JSON.stringify(t),!e&&Number.isFinite(q(n).t)&&Array.isArray(q(n).m),e)}}
// kaçarken inersen geri döner
{const n=start(P({tale:{c:0,s:'atlat',t:0,m:['murat1']},x:0,z:20,ride:true,fleet:{1:{color:'#b32028'}},b:1,kp:{on:true}}));tick(n,.5);n.ride=false;delete n.kp;tick(n,2);T('kaçarken inersen yeniden binilir',q(n).s==='bin')}
// ikinci deneme daha kolay: araç kırılırsa hemen vazgeçilmez, süre azalır
{const go=k=>{const n=start(P({tale:{c:0,s:'atlat',t:0,m:['murat1'],f:{kacis:k}},x:0,z:20,ride:true,fleet:{1:{color:'#b32028'}},b:1,kp:{on:true}}));let t=0,x=0;while(q(n).s==='atlat'&&t<9000){x+=12/60;n.x=x%300;n.z=20;n.x=x;n.v=12;n.a=Math.PI/2;S.stepTale(n);S.taleEvents();t++}return t/60};const a=go(0),b=go(2);T('sonraki deneme daha kolay',b<a,a.toFixed(0)+' sn → '+b.toFixed(0)+' sn');
 const n=start(P({tale:{c:0,s:'atlat',t:0,m:['murat1']},x:0,z:20,ride:true,fleet:{1:{color:'#b32028'}},b:1,kp:{on:true}}));for(let i=0;i<400;i++){n.x+=.2;n.v=12;S.stepTale(n);S.taleEvents()}n.ride=false;delete n.kp;for(let i=0;i<90;i++)S.stepTale(n);T('inince deneme sayılır',q(n).s==='bin'&&q(n).f.kacis===1)}
// Kübra Kedili Sokak ağzında iner
{const n=start(P({tale:{c:1,s:'duvar',t:0,m:['murat1','murat2','kubra1']},x:-60,z:22,ride:true,fleet:{1:{color:'#b32028'}},b:1,kp:{on:true}}));tick(n,.1);T('sokakta inmek ister',seen('insin').length>0)}
// sahnede dururken hikâye ilerlemez
{const n=start(P());tick(n,10,undefined,true);T('sahne/pencere açıkken ilerlemez',q(n).s==='bekle')}
// kullanılmayan söz kalmasın
{const used=new Set(['h1b:29']),key=(w,i)=>{const o=C.wordOf(w,i);return o.group+':'+o.i}; // h1b:29 kediyi kaçırınca sırayla söylenir
 for(const s of Object.values(C.SCENES)){const w=a=>a.forEach(x=>Array.isArray(x)?used.add(key(...x)):x.ask?x.ask.forEach(o=>{used.add(key('b',o[0]));w(o[2])}):x.if&&(w(x.then||[]),w(x.else||[])));w(s)}
 const src=(await import('fs')).readFileSync(new URL('../src/story.js',import.meta.url),'utf8');for(const [,w,i] of src.matchAll(/(?:word\(|\[)"(\w)", (\d+)[)\]]/g))used.add(key(w,+i));
 const all=Object.entries(C.STORY_TALK).flatMap(([g,l])=>(Array.isArray(l[0])?l[0]:l[1]).map((_,i)=>g+':'+i));T('kullanılmayan söz yok ('+all.length+')',all.every(x=>used.has(x)),all.filter(x=>!used.has(x)).join(' '))}
console.log(ok+' geçti, '+bad+' kaldı');process.exit(bad?1:0);
