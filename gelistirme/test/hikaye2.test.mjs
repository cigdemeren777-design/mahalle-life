// Hikâyenin 2. parçası (3–5. bölüm). node hikaye2.test.mjs [kavga|bilek|yaris|gece|kayit]
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now()),S=await import('../src/story.js'),C=await import('../src/script.js'),L=await import('../src/talk.js'),ST=await import('../src/street.js'),Q=await import('../src/race.js');
const {step,newPlayer,validSave,KUBRA,act,blocked,hitPost,CREWS}=R;
const only=process.argv[2]||'';let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
let clk=0;const ev=[],said=[];
const drain=n=>{for(const e of S.taleEvents()){ev.push(e);if(e.k==='söz')said.push(e.who+e.i)}};
const one=(n,i=[0,0,0,0],busy=false)=>{step(n,i,[],43200+(clk+=1/60));S.stepTale(n,busy);drain(n)};
const tick=(n,s=1,i=[0,0,0,0],busy=false)=>{for(let k=0;k<s*60;k++)one(n,typeof i==='function'?i(n):i,busy)};
const seen=k=>ev.filter(e=>e.k===k),q=n=>S.taleOf(n),put=(n,x,z)=>{n.x=x;n.z=z;n.v=0};
const M12=['murat1','murat2','kubra1','kubra2'];
const P=(c,s,o={},t={})=>{const n={...newPlayer(),xp:5,style:14,x:5,z:12,a:0,cash:1000,fleet:{1:{color:'#b32028'}},b:1,tale:{c,s,t:3,m:[...M12],p:(1<<c)-1,f:{},...t},...o};S.resetTale(n);S.taleEvents();ev.length=said.length=0;return n};
const scene=(n,id,pick=()=>true)=>{const todo=structuredClone(C.SCENES[id]),mk={};let t=0;while(todo.length){const s=todo.shift();if(Array.isArray(s)){const w=C.wordOf(...s);if(!L.lineText(L.lineOf(w.group,w.i)))T('söz yok '+s,false)}else if(s.ask){const l=s.ask.filter(o=>!o[4]||S.marksOf(n,t,mk)[o[4]]),o=l.find(pick)||l[0];t+=o[1];Object.assign(mk,o[3]);todo.unshift(...o[2])}else if(s.if)todo.unshift(...((S.marksOf(n,t,mk)[s.if]?s.then:s.else)||[]))}
 S.standFor(n,id);S.sceneDone(n,id,t,mk);drain(n);return mk};
const fin=o=>o&&Object.values(o).every(v=>typeof v!=='number'||Number.isFinite(v));
const kfree=n=>n.kp&&!blocked(n.kp.x,n.kp.z,.3);
const go=(n,x,z,run=0,lim=40)=>{let g=0;while(Math.hypot(n.x-x,n.z-z)>.5&&g++<lim*60)one(n,[0,1,run,S.toward(n,{x,z})/Math.PI]);return g/60};
const has=(m,k)=>o=>o[3]&&k in o[3]&&(m===undefined||o[3][k]===m);

if(!only||only==='bilek'){
 const n=P(2,'al',{x:KUBRA.x+2,z:KUBRA.z+3,ride:true});tick(n,.3);T('Kübra biner → demir',q(n).s==='demir'&&n.kp?.on&&said.includes('k100'),q(n).s);
 put(n,CREWS[3].x-24,CREWS[3].z+2);tick(n,.2);T('geçidin ağzında inmek ister',seen('insin').length>0&&said.includes('k102'));act(n,'ride');tick(n,.1);T('indi, yanımda',!n.ride&&n.kp&&!n.kp.on,JSON.stringify(n.kp));
 const c=S.taleAim(n);T('hedef Örs',/Örs/.test(c.name),c.name);tick(n,.1);T('Kübra yürüyüş kipinde',n.kp.walk===true);
 const s=go(n,c.x-1.2,c.z+2.2);tick(n,1.5);T('Kübra peşimden geldi',Math.hypot(n.kp.x-n.x,n.kp.z-n.z)<3.2&&kfree(n),s.toFixed(1)+' sn, '+Math.hypot(n.kp.x-n.x,n.kp.z-n.z).toFixed(1)+' m');T('Örs ile konuşulur',S.taleAct(n)?.scene==='demir',JSON.stringify(S.taleAct(n)));
 scene(n,'demir',o=>o[3]?.bilek);T('bilek güreşi başlar',q(n).s==='bilek'&&seen('kol').length===1&&S.armOf());
 T('iki yan boş',!blocked(n.x,n.z,.3)&&!hitPost(n.x,n.z,.25)&&Math.abs(Math.hypot(n.x-S.SPOT.masa.x,n.z-S.SPOT.masa.z)-.54)<.01&&kfree(n));
 const play=(hz,label)=>{let t=0;while(q(n).s==='bilek'&&t<60*60){if(hz&&t%Math.round(60/hz)===0)S.armTap();one(n,[0,0,0,0],true);t++}return[q(n).s,(t/60).toFixed(1)]};
 let r=play(0);T('basmazsan kaybedersin',r[0]==='demir'&&said.includes('d108'),r.join(' '));T('yeniden denenir',q(n).f.yine===1);
 for(const hz of [3,4,5,6,8]){const w=[];for(const g of [0,1,2,3]){const m=P(2,'demir',{x:CREWS[3].x,z:CREWS[3].z+4,kp:{x:CREWS[3].x+1.5,z:CREWS[3].z+4,a:0}},{f:{guc:g}});tick(m,.1);S.sceneDone(m,'demir',0,{bilek:1});drain(m);let t=0;while(q(m).s==='bilek'&&t<60*80){if(t%Math.round(60/hz)===0)S.armTap();one(m,[0,0,0,0],true);t++}w.push((q(m).s==='ors'?'yendi ':'yenildi ')+(t/60).toFixed(0)+'sn')}console.log('  saniyede '+hz+' dokunuş, 1–4. deneme:',w.join(' | '))}
 const m=P(2,'demir',{x:CREWS[3].x,z:CREWS[3].z+4,hp:40,kp:{x:CREWS[3].x+1.5,z:CREWS[3].z+4,a:0}});tick(m,.1);scene(m,'demir',o=>o[3]?.bilek);{let t=0;while(q(m).s==='bilek'&&t<4800){if(t%9===0)S.armTap();one(m,[0,0,0,0],true);t++}}
 T('yenince Örs sahnesi kendiliğinden',q(m).s==='ors'&&seen('sahne').some(e=>e.id==='ors')&&said.includes('d107'));const cash=m.cash;scene(m,'ors');T('3. bölüm biter +400, motor bakımlı',q(m).c===3&&q(m).s==='sanayi'&&m.cash===cash+400&&m.hp===100);tick(m,20);T('mesajlar',q(m).m.includes('murat4')&&!q(m).m.includes('murat3'),q(m).m.join());T('Örs yerine döner',!m.mob?.some(a=>a.k==='c'&&a.st==='actor'))}

if(!only||only==='kavga'){
 // oyuncu gibi: en yakın rakibe yürür, yumruk atar; savunma payı değişken
 const fight=(skill,yenik=0,lim=100,knife)=>{const n=P(2,'demir',{x:CREWS[3].x-1,z:CREWS[3].z+4,knife,kp:{x:CREWS[3].x+1.2,z:CREWS[3].z+4.4,a:0}},{f:{yenik}});tick(n,.2);scene(n,'demir',o=>o[3]?.kavga);
  let t=0,hurt=0,down=0,law=0,her=0,kh=0,nan=false,far=0;while(q(n).s==='dov'&&t<lim*60){const f=n.mob.filter(a=>a.st==='fight'&&!a.down).sort((a,b)=>Math.hypot(a.x-n.x,a.z-n.z)-Math.hypot(b.x-n.x,b.z-n.z))[0];let i=[0,0,0,0];
   if(f){const d=Math.hypot(f.x-n.x,f.z-n.z);i=[0,d>1.05?1:0,0,S.toward(n,f)/Math.PI];if(d<1.3&&t%Math.round(26/skill)===0)act(n,'vur')}
   if(n.f?.down)down=1;if(n.law?.h>0||n.law?.cars?.length)law=1;one(n,i);if(n.kp?.mt)kh++;if(!fin(n.kp)||n.mob.some(a=>!fin(a)))nan=true;if(n.kp)far=Math.max(far,Math.hypot(n.kp.x-n.x,n.kp.z-n.z));t++}
  return{n,s:q(n).s,t:t/60,life:Math.round(n.life),wins:n.kp?.wins||0,law,kh,nan,far,down}};
 const r=fight(1);T('kavga biter',['ors','demir'].includes(r.s),JSON.stringify({...r,n:0}));T('polis karışmaz',!r.law);T('Kübra dövüşür, sayılar sağlam',r.kh>20&&!r.nan);
 for(const y of [0,1,2,3]){let w=0,ts=[],k=0;for(let i=0;i<6;i++){const r=fight([.6,.8,1][i%3],y);r.s==='ors'&&w++;ts.push(r.t.toFixed(0)+(r.s==='ors'?'':'×'));k+=r.wins}console.log('  '+y+' yenilgiden sonra: kazanma '+w+'/6, süreler '+ts.join(' ')+' sn, Kübra’nın devirdiği '+k)}
 let g,k=0;do g=fight(1,3);while(g.s!=='ors'&&k++<8);const n=g.n;T('kazanınca Örs sahnesi',g.s==='ors'&&seen('sahne').some(e=>e.id==='ors'));const o=n.mob.find(a=>a.k==='c'&&a.i===17);T('Örs ayakta konuşur',o?.st==='actor'&&!o.down,JSON.stringify(o));T('brawl kapandı',!n.brawl);
 scene(n,'ors');T('kavga yolu: 4. bölüm, murat3',q(n).c===3);tick(n,18);T('murat3 geldi',q(n).m.includes('murat3')&&!q(n).m.includes('murat4'),q(n).m.join());
 const b=fight(1,3,100,true);T('bıçak çekince azarlar',said.includes('k110'));
 // yenilgi: hiç vurma
 {const n=P(2,'demir',{x:CREWS[3].x-1,z:CREWS[3].z+4,kp:{x:CREWS[3].x+1.2,z:CREWS[3].z+4.4,a:0}});tick(n,.2);scene(n,'demir',o=>o[3]?.kavga);let t=0;while(q(n).s==='dov'&&t<9000){one(n);t++}T('hiç vurmasan da kavga sonuçlanır',q(n).s!=='dov',q(n).s+' '+(t/60).toFixed(0)+' sn, can '+Math.round(n.life));T('yenilince yeniden konuşulur',q(n).s==='ors'||(said.includes('k111')&&q(n).f.yenik===1));tick(n,45);T('tayfa yerine döner, yeniden konuşulur',q(n).s==='ors'||!n.mob?.some(a=>a.k==='c'&&a.st==='fight'));if(q(n).s==='demir'){const a=S.taleAim(n);put(n,a.x+1.5,a.z+1.5);n.kp??={x:n.x+1,z:n.z+1,a:0};tick(n,.2);T('"yine" sahnesi',S.taleAct(n)?.scene==='yine',JSON.stringify([S.taleAct(n),S.taleAim(n)]))}}
 // kaçma
 {const n=P(2,'demir',{x:CREWS[3].x-1,z:CREWS[3].z+4,kp:{x:CREWS[3].x+1.2,z:CREWS[3].z+4.4,a:0}});tick(n,.2);scene(n,'demir',o=>o[3]?.kavga);put(n,0,-54);let t=0;while(q(n).s==='dov'&&t<9000){one(n);t++}T('uzaklaşınca baştan',q(n).s==='demir',(t/60).toFixed(0)+' sn');T('kimse kovalamaz',!n.mob?.some(a=>a.st==='fight'))}}

if(!only||only==='yaris'){
 const go=(bet,win)=>{const n=P(3,'sanayi',{x:CREWS[6].x-1,z:CREWS[6].z+3.6,park:{x:63.6,z:84,a:0},kp:{x:CREWS[6].x+1,z:CREWS[6].z+4,a:0}});tick(n,.2);T('Vites ile konuşulur',S.taleAct(n)?.scene==='vites',JSON.stringify([S.taleAct(n),S.taleAim(n)]));scene(n,'vites',has(bet,'bahis'));T('yarış başlar',q(n).s==='yaris'&&seen('yarış').length===1&&(+q(n).f.bahis||0)===bet,q(n).f.bahis);
  S.raceReady(n);const f=S.rivalOf();T('rakip hazır, Kübra bekler',f&&fin(f)&&n.kp.wait);T('Vites ateşin başında yok',S.castAt(n,32)?.hide===true);
  n.ride=true;const cars=R.CARS.map((_,i)=>R.trafficAt(i,43200));let t=0,d=false;const w=S.metre;while(!d&&t<60*200){d=S.stepRace07(n,cars);drain(n);t++}T('rakip bitirir',d,(t/60).toFixed(0)+' sn');
  const c=n.cash;S.raceOver(n,win);drain(n);const cut=seen('kes').at(-1);T('kesme olayı',!!cut&&cut.id===(win?'kazandin':''));cut.fn();tick(n,.2);T('para',n.cash===c+(win?bet:-bet),n.cash-c);T('Vites’in yanındayız',!n.ride&&n.park&&!blocked(n.x,n.z,.35)&&kfree(n)&&!hitPost(n.park.x,n.park.z,.5),JSON.stringify([n.x,n.z,n.kp]));T('rakip kalktı',!S.rivalOf());return n};
 const n=go(300,false);T('kaybedince yeniden yarış',S.taleAct(n)?.act==='yaris'&&q(n).f.kayip===1&&said.includes('v119')&&said.includes('k120'),JSON.stringify(S.taleAct(n)));S.taleDo(n,'yaris');drain(n);T('yeniden başlar',q(n).s==='yaris');S.raceOff(n);T('başlayamazsa geri döner',q(n).s==='sanayi');
 const m=go(100,true);T('kazanınca konuşulur',S.taleAct(m)?.scene==='kazandin',JSON.stringify(S.taleAct(m)));const c=m.cash;scene(m,'kazandin');T('4. bölüm biter +300',q(m).c===4&&q(m).s==='gece'&&m.cash===c+300);T('gece',S.taleNight(m));T('bölüm bitti sayılır',S.chapterDone(q(m),3));
 {const n=P(3,'sanayi',{x:CREWS[6].x-1,z:CREWS[6].z+3.6,cash:40,kp:{x:CREWS[6].x+1,z:CREWS[6].z+4,a:0}});tick(n,.2);const mk=scene(n,'vites',has(300,'bahis'));T('para yetmezse 300 seçilemez',(+q(n).f.bahis||0)===0,JSON.stringify(mk))}
 // yavaş motorla da kazanılabilir mi: rakibin süreleri
 for(const k of [0,1,2,3,4]){const n=P(3,'yaris',{},{f:{kayip:k}});q(n).s='yaris';S.raceReady(n);let t=0;put(n,54,54);while(!S.stepRace07(n,[])&&t<12000)t++;console.log('  '+k+' kayıptan sonra Vites tek başına',(t/60).toFixed(1)+' sn')}}

if(!only||only==='gece'){
 const start=(pick,o={},f={})=>{const n=P(4,'gece',{x:-52,z:-28,...o},{f});tick(n,.1);T('Kübra köşede',n.kp?.wait&&Math.hypot(n.kp.x-S.SPOT.kose.x,n.kp.z-S.SPOT.kose.z)<.1&&!blocked(n.kp.x,n.kp.z,.3)&&!hitPost(n.kp.x,n.kp.z,.3));put(n,n.kp.x+1.5,n.kp.z+.6);tick(n,.1);T('plan konuşulur',S.taleAct(n)?.scene==='plan',JSON.stringify(S.taleAct(n)));scene(n,'plan',pick);tick(n,.1);return n};
 // dikkatli oyuncu: göz kırmızıyken durur
 const D=S.SPOT.defter,sneak=(n,careful,run=0,lim=90)=>{let t=0,max=0,caught=0,side=0,jam=0;const way=[[-63,-32.2],[-70,-32.1],[D.x,D.z]];let w=0;while(t<lim*60&&q(n).s==='defter'){const g=S.castAt(n,28);if(ev.some(e=>e.k==='kes')){caught++;const c=ev.find(e=>e.k==='kes');ev.length=0;c.fn();w=0}max=Math.max(max,S.watchOf(n));const stop=careful&&S.guardLooks()&&S.watchOf(n)>careful;const [x,z]=way[w];if(Math.hypot(n.x-x,n.z-z)<.7&&w<2)w++;const px=n.x,pz=n.z;one(n,stop?[0,0,0,0]:[0,1,run,(S.toward(n,{x,z})+(side>0?1.3:0))/Math.PI]);side=side>0?side-1:!stop&&Math.hypot(n.x-px,n.z-pz)<.004&&++jam>20?(jam=0,50):0;/* yaya önündeyse yana çekil */if(S.taleAct(n)?.act==='defter'){S.taleDo(n,'defter');drain(n)}t++}return[q(n).s,(t/60).toFixed(1)+' sn',max.toFixed(2),caught+' yakalanma']};
 for(const [nm,c,r] of [['hiç durmadan yürüyen',0,0],['bakınca duran',.05,0],['biraz geç duran',.4,0],['koşan',0,1]]){const o=[];for(const f of [0,1,2,3]){const n=start(o=>!o[3]||(!o[3].oyala&&!o[3].satin),{},{fark:f});o.push(sneak(n,c,r).join(', '))}console.log('  '+nm+' (0–3. deneme): '+o.join(' | '))}
 {const n=start(o=>o[3]?.oyala);tick(n,8);T('Kübra oyalar',Math.hypot(n.kp.x-CREWS[5].x,n.kp.z-CREWS[5].z)<5&&!blocked(n.kp.x,n.kp.z,.3)&&said.includes('k131'),JSON.stringify(n.kp));T('oyalarken yürüyerek alınır',sneak(n,0)[0]==='kac')}
 const n=start(o=>!o[3]||(!o[3].oyala&&!o[3].satin));ST.chat.clear();let laf='';const cs=ST.chat.set.bind(ST.chat);ST.chat.set=(k,v)=>(/^c2[5-9]$/.test(k)&&q(n).s==='defter'&&![...Array(40).keys()].some(i=>L.lineOf('tayfaLaf',i)===v.say)&&(laf+=k+' '),cs(k,v));const r=sneak(n,.05);delete ST.chat.set;T('dikkatli oyuncu alır',r[0]==='kac',r.join(', '));T('görmeyen tayfa laf atmaz',!laf,laf);T('sözler',['b125','t106','k132','t107'].every(x=>said.includes(x)),said.join());T('polis çağrıldı',n.law?.h>=1);T('tayfa kaçar',n.mob?.some(a=>a.k==='c'&&a.st==='flee'));tick(n,1);T('Kübra peşimde',n.kp?.walk&&!n.kp.wait,JSON.stringify(n.kp));
 // motorla kaç
 n.park={x:-54,z:-20,a:0};put(n,-54,-21.2);act(n,'ride');tick(n,4);T('motora birlikte binilir',n.ride&&n.kp?.on,JSON.stringify(n.kp));let t=0;while(q(n).s==='kac'&&t<60*200){n.x=-54+(t*.2)%400;n.z=0;n.v=12;n.a=Math.PI/2;S.stepTale(n);step(n,[0,.6,0],[],43200+(clk+=1/60));drain(n);t++}T('polis atlatılır → kıyı',q(n).s==='kiyi',(t/60).toFixed(0)+' sn '+JSON.stringify(n.law&&{h:n.law.h,eta:n.law.eta}));
 n.v=0;put(n,20,172.4);n.ride=true;n.kp={on:true};tick(n,1);T('kıyıda kendiliğinden açılır',seen('sahne').some(e=>e.id==='okuma'));act(n,'ride');tick(n,.1);const c=n.cash;scene(n,'okuma');T('5. bölüm biter +500',q(n).c===5&&q(n).s==='ilac'&&n.cash===c+500);T('sabah olur',!S.taleNight(n));tick(n,40);T('tehdit gelir',q(n).m.includes('tehdit')&&q(n).m.includes('kubra5'),q(n).m.join());T('sıradaki hedef hastane',/Hastane/.test(S.taleAim(n)?.name)&&!S.taleAct(n));T('kayıt geçerli',validSave(JSON.parse(JSON.stringify(n))));
 // satın alma
 {const n=start(o=>o[3]?.satin);T('pazarlık adımı',q(n).s==='pazar');const a=S.taleAim(n);put(n,a.x+1.4,a.z+1.2);tick(n,.1);T('Veresiye ile konuşulur',S.taleAct(n)?.scene==='pazar',JSON.stringify(S.taleAct(n)));const c=n.cash;scene(n,'pazar',o=>o[3]?.odedi);T('250 ₺ ödenir',n.cash===c-250&&q(n).f.odedi===1&&q(n).s==='defter',n.cash-c);put(n,D.x+.5,D.z);tick(n,2);T('para verince şüphelenmez',S.watchOf(n)===0);S.taleDo(n,'defter');T('defter alınır',q(n).s==='kac')}
 // yakalanma
 {const n=P(4,'kac',{},{});q(n).s='kac';n.law={h:2,eta:0,cars:[],jail:100};S.stepTale(n);n.law.jail=0;S.stepTale(n);T('polise yakalansan da sürer',q(n).s==='kiyi'&&q(n).f.yakalandi===1);tick(n,.2);T('Kübra kıyıda bekler',n.kp?.wait&&n.kp.z>150,JSON.stringify(n.kp));put(n,20,172);tick(n,.1);T('kıyıda konuşulur',S.taleAct(n)?.scene==='okuma',JSON.stringify(S.taleAct(n)))}}

if(!only||only==='kayit'){
 for(const [c,s,to] of [[2,'dov','demir'],[2,'bilek','demir'],[3,'yaris','sanayi'],[4,'kac','kiyi']]){const n=P(c,s);T('yarım kalan '+s+' → '+to,q(n).s===to,q(n).s);tick(n,1);T('hedefi var',!!S.taleAim(n),S.taleAim(n)?.name)}
 {const n=P(2,'son',{},{k:[1,2,3]});tick(n,6);T('1. parçayı bitirmiş eski kayıt sürer',q(n).c===2&&q(n).s==='al'&&seen('bölüm').some(e=>e.c===2),q(n).s);T('k uzar',q(n).k.length===S.LAST+1&&q(n).k[0]===1)}
 {const n=P(5,'son',{},{p:31});T('biten hikâyede eski bölümler açık',[0,1,2,3,4].every(i=>S.canReplay(q(n),i))&&S.canReplay(q(n),5)&&!S.canReplay(q(n),6));S.replay(n,1);T('2. bölüm baştan',q(n).c===1);T('4. bölüme dönülebilir',S.canReplay(q(n),3)&&S.canReplay(q(n),4));const c=n.cash;S.replay(n,3);T('4. bölüm',q(n).c===3&&q(n).s==='sanayi')}
 for(const s of ['al','demir','ors','sanayi','kazandin','gece','pazar','defter','kiyi']){const c={al:2,demir:2,ors:2,sanayi:3,kazandin:3}[s]??4;const n=P(c,s);let e='';try{tick(n,3);S.taleAct(n);S.taleVoices(n)}catch(x){e=x.stack}T('yüklenir: '+s,!e&&!!S.taleAim(n),e||S.taleAim(n).name)}
 {const v=await import('../src/voicelist.js').catch(()=>null);const n=P(3,'yaris');q(n).s='yaris';T('ses paketleri',S.taleVoices(n).join()==='vites-2,kivircik-2,kubra-2',S.taleVoices(n).join())}
 T('SPOT.kose boş',!blocked(S.SPOT.kose.x,S.SPOT.kose.z,.4)&&!hitPost(S.SPOT.kose.x,S.SPOT.kose.z,.36));T('SPOT.defter boş',!blocked(S.SPOT.defter.x,S.SPOT.defter.z,.36)&&!hitPost(S.SPOT.defter.x,S.SPOT.defter.z,.36));T('örs çarpar',hitPost(S.SPOT.masa.x,S.SPOT.masa.z,.2))}
console.log(ok+' geçti, '+bad+' kaldı');process.exit(bad?1:0);
