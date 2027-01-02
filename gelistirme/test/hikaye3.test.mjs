// Hikâyenin 3. parçası (6–8. bölüm). node hikaye3.test.mjs [ilac|nuri|kapi|kayit]
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now()),S=await import('../src/story.js'),C=await import('../src/script.js'),L=await import('../src/talk.js'),ST=await import('../src/street.js');
const {step,newPlayer,validSave,KUBRA,act,blocked,hitPost,KEEPERS,PLACES,roomAt,fits,lightAt}=R;
const only=process.argv[2]||'';let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
let clk=0;const ev=[],said=[];
const drain=n=>{for(const e of S.taleEvents()){ev.push(e);if(e.k==='söz')said.push(e.who+e.i)}};
const one=(n,i=[0,0,0,0],busy=false)=>{step(n,i,[],43200+(clk+=1/60));S.stepTale(n,busy);drain(n)};
const tick=(n,s=1,i=[0,0,0,0],busy=false)=>{for(let k=0;k<s*60;k++)one(n,i,busy)};
const seen=k=>ev.filter(e=>e.k===k),q=n=>S.taleOf(n),put=(n,x,z)=>{n.x=x;n.z=z;n.v=0};
const cut=n=>{const e=seen('kes').at(-1);T('perde',!!e);ev.length=0;e?.fn();drain(n);return e};
const P=(c,s,o={},t={})=>{const n={...newPlayer(),xp:5,style:14,x:5,z:12,a:0,cash:1000,fleet:{1:{color:'#b32028'}},b:1,tale:{c,s,t:6,m:Object.keys(C.MESSAGES).slice(0,Object.keys(C.MESSAGES).indexOf('kubra6')),p:(1<<c)-1,f:{},...t},...o};S.resetTale(n);S.taleEvents();ev.length=said.length=0;return n};
const free=p=>p&&!blocked(p.x,p.z,.3)&&!hitPost(p.x,p.z,.28);
const scene=(n,id,pick=()=>0)=>{S.standFor(n,id);const todo=structuredClone(C.SCENES[id]),mk={},spoke=[];let t=0;while(todo.length){const s=todo.shift();if(Array.isArray(s)){spoke.push(s[0]+s[1]);const w=C.wordOf(...s);if(!L.lineText(L.lineOf(w.group,w.i)))T('söz yok '+s,false);const p=S.placeOf(s[0],n);if(!p||!Number.isFinite(p.x+p.z))T('yeri yok '+s,false)}else if(s.ask){const l=s.ask.filter(o=>!o[4]||S.marksOf(n,t,mk)[o[4]]);const o=l[Math.min(l.length-1,pick(l,id)|0)];t+=o[1];Object.assign(mk,o[3]);todo.unshift(['b',o[0]],...o[2])}else if(s.if)todo.unshift(...((S.marksOf(n,t,mk)[s.if]?s.then:s.else)||[]))}
 S.sceneDone(n,id,t,mk);drain(n);return{mk,t,spoke}};
const ways=[(l)=>0,(l)=>1,(l)=>2];

if(!only||only==='ilac'){for(const [w,pick] of ways.entries()){
 const n=P(5,'son');tick(n,6);T('5. parçayı bitirmiş kayıt 6. bölüme girer',q(n).s==='ilac'&&seen('bölüm').some(e=>e.c===5));T('hedef hastane',/Hastane/.test(S.taleAim(n).name),S.taleAim(n).name);
 T('uzakta düğme yok',!S.taleAct(n));put(n,73.6,-79.4);T('hastanede düğme',S.taleAct(n)?.act==='ilac',JSON.stringify(S.taleAct(n)));S.taleDo(n,'ilac');drain(n);T('ilaç alındı',q(n).s==='tasev'&&/Taş Ev/.test(S.taleAim(n).name));
 T('Serkan odada, sokaktan görünmez yerde',S.taleFolk().some(p=>p.id==='serkan'&&roomAt(p.x,p.z)===6));
 put(n,...[PLACES[6][1],PLACES[6][2]]);act(n,'enter');T('Taş Ev’e girildi',roomAt(n.x,n.z)===6);T('Serkan’la konuşulur',S.taleAct(n)?.scene==='serkan',JSON.stringify(S.taleAct(n)));
 const s=S.SPOT.serkan;put(n,s.x-2.2,s.z);tick(n,2,[0,1,0,.5]);T('Serkan’ın içinden geçilmez',Math.hypot(n.x-s.x,n.z-s.z)>.6,Math.hypot(n.x-s.x,n.z-s.z).toFixed(2));
 let r=scene(n,'serkan',pick);const d=Math.hypot(n.x-s.x,n.z-s.z);T('karşısında durulur',d>1.2&&d<2.2&&roomAt(n.x,n.z)===6&&!blocked(n.x,n.z,.3),d.toFixed(2)+' '+r.spoke.length+' söz');T('Kübra’ya dönülür',q(n).s==='soyle');
 act(n,'leave');put(n,KUBRA.x+1.4,KUBRA.z+.8);tick(n,.2);T('Kübra’yla konuşulur',S.taleAct(n)?.scene==='soyle');const t0=q(n).t;r=scene(n,'soyle',pick);T('güven işlendi, izler',q(n).t===t0+r.t&&(q(n).f.durust===1)===(w!==1),JSON.stringify([r.mk,r.t,w]));if(w===2)T('söylediğim yüzüne vurulur',r.spoke.includes('k201'));
 T('önce motor',q(n).s==='dolap'&&/motor/.test(S.taleAim(n).name),S.taleAim(n).name);n.ride=true;tick(n,.3);T('Kübra bindi, lunaparka',n.kp?.on&&/lunapark/.test(S.taleAim(n).name),S.taleAim(n).name);n.x=-27;n.z=126;act(n,'ride');tick(n,1);T('inince yürüyerek gelir',!n.ride&&n.kp&&!n.kp.on&&n.kp.walk===true&&free(n.kp),JSON.stringify(n.kp));
 put(n,-27,128);n.kp={x:-28.5,z:128,a:0};T('dolabın düğmesi',S.taleAct(n)?.act==='dolap');S.taleDo(n,'dolap');drain(n);T('dolap olayı',seen('dolap').length===1);S.onWheel(n);tick(n,1,[0,0,0,0],true);T('kabinde iken yerde görünmez',n.kp?.on&&!n.ride);
 if(w===0){S.offWheel(n);T('konuşmadan inilirse yeniden binilir',q(n).s==='dolap'&&S.taleAct(n)?.act==='dolap'&&free(n.kp));S.onWheel(n)}
 r=scene2(n,'dolap',pick);T('henüz bitmedi',q(n).s==='dolap'&&q(n).f.bindi===1);const c=n.cash;S.offWheel(n);drain(n);T('inince bölüm biter',q(n).c===6&&q(n).s==='nuri'&&n.cash===c+300&&said.includes('k218')&&free(n.kp),q(n).s+' '+(n.cash-c));T('gönül akılda',q(n).y.gonul===(w?1:0),q(n).y.gonul);
 tick(n,20);T('mesajlar',['kubra6','serkan1','kubra7'].every(m=>q(n).m.includes(m)),q(n).m.slice(-4).join());T('sesler',S.taleVoices(n).join()==='nuri-3,kubra-3,kivircik-3')}}
function scene2(n,id,pick){const kp=n.kp,x=n.x,z=n.z;const st=S.standFor;const r=(()=>{const todo=structuredClone(C.SCENES[id]),mk={},spoke=[];let t=0;while(todo.length){const s=todo.shift();if(Array.isArray(s))spoke.push(s[0]+s[1]);else if(s.ask){const o=s.ask[Math.min(s.ask.length-1,pick(s.ask)|0)];t+=o[1];Object.assign(mk,o[3]);todo.unshift(['b',o[0]],...o[2])}}S.sceneDone(n,id,t,mk);drain(n);return{mk,t,spoke}})();return r}

if(!only||only==='nuri'){
 const n=P(6,'nuri',{x:KUBRA.x+2,z:KUBRA.z+3,ride:true,hp:77});T('Nuri taburesinde, arabası köşede',S.taleFolk().some(p=>p.id==='nuri'&&p.sit)&&S.taleCars().some(c=>c.id==='mavi'));
 const N=S.SPOT.nuri,M=S.SPOT.mavi;T('Nuri’nin yeri boş',free(N),JSON.stringify([blocked(N.x,N.z,.3),hitPost(N.x,N.z,.28)]));
 {const c=S.taleCars();S.taleEvents();const o=P(6,'gezdir');T('yarım kalan gezinti başa döner',q(o).s==='nuri'&&q(o).f.gezi===1)}
 const m=P(6,'nuri',{x:KUBRA.x+2,z:KUBRA.z+3,ride:true,hp:77});T('önce Kübra',/Kübra’yı al/.test(S.taleAim(m).name),S.taleAim(m).name);tick(m,.3);T('Kübra bindi, hedef Nuri',m.kp?.on&&/Nuri/.test(S.taleAim(m).name),S.taleAim(m).name);
 put(m,3.4,72);m.a=0;T('araçla yanaşınca konuşulur',S.taleAct(m)?.scene==='nuri',JSON.stringify(S.taleAct(m)));act(m,'ride');T('indi',!m.ride&&m.park);
 T('mavi araba katı',hitPost(M.x,M.z,.3)&&!fits(M.x,M.z,0,1));
 const r=scene(m,'nuri');const d=Math.hypot(m.x-N.x,m.z-N.z);T('Nuri’nin karşısında, Kübra yanında',d>1.2&&d<2.1&&free(m)&&free(m.kp)&&Math.hypot(m.kp.x-m.x,m.kp.z-m.z)>.8,d.toFixed(2)+' '+JSON.stringify(m.kp));
 const park={...m.park};cut(m);T('mavi arabadayız',m.ride&&m.b===2&&S.guestIn()&&S.lentColor()&&q(m).s==='gezdir'&&m.hp===100);T('sığıyor',fits(m.x,m.z,m.a,2));T('köşedeki araba ve Nuri gitti',!S.taleCars().some(c=>c.id==='mavi')&&!S.taleFolk().some(p=>p.id==='nuri'));
 T('inilmez',/Nuri/.test(act(m,'ride'))&&m.ride,act(m,'ride'));T('ışınlanılmaz',/Nuri/.test(act(m,'home')));T('Kübra inmez',/Nuri/.test(act(m,'kubra'))&&m.kp.on);T('kayıt geçerli',validSave(JSON.parse(JSON.stringify(m))));
 {const y=JSON.parse(JSON.stringify(m));S.returnCar(y);T('yarıda çıkan kendi motorunu bulur',y.b===1&&y.hp>70&&!y.ride&&y.park?.x===park.x&&!y.tale.f.oz,JSON.stringify([y.b,y.hp,y.park]));const z=JSON.parse(JSON.stringify(m));z.tale.f.oz={b:'x',hp:null,park:{x:1e9}};S.returnCar(z);T('bozuk kayıt',z.b===1&&z.hp===100&&!z.park)}
 S.resetTale(m); // yukarıdaki kopyalar ortak durumu sıfırladı: gezintiyi yeniden kur
 T('yeniden al düğmesi',q(m).s==='nuri'&&m.b===1&&!m.ride);put(m,4.6,72);m.kp={x:3.5,z:73.5,a:0};tick(m,.1);T('Nuri’yi arabaya al',S.taleAct(m)?.act==='araba',JSON.stringify(S.taleAct(m)));S.taleDo(m,'araba');drain(m);cut(m);
 // kavşaklara doğru sür: yol üstünde ışıkta durmadan
 const way=[[0,54],[0,0],[-54,0],[-54,-54],[0,-54],[54,-54],[54,0],[54,54],[0,54],[0,0],[-54,0],[-54,-54]];let w=0,t=0,red=0,tail=0,gap=[];const pos=[m.x,m.z];m.x=1.9;
 while(q(m).s==='gezdir'&&t<60*260){const [gx,gz]=way[w%way.length],dx=gx-m.x,dz=gz-m.z,l=Math.hypot(dx,dz);if(l<6)w++;const v=S.taleRiders().find(q=>q.tag==='kasklı')?17:11;m.a=Math.atan2(dx,-dz);m.v=v;m.x+=dx/l*Math.min(l,v/60);m.z+=dz/l*Math.min(l,v/60);clk+=1/60;R.step(m,[0,0,0],[],43200+clk);m.v=v;m.ride=true;S.stepTale(m);drain(m);if(!red&&said.includes('n207'))red=t;if(!tail&&S.taleRiders().find(q=>q.tag==='kasklı'))tail=t;S.taleRiders().find(q=>q.tag==='kasklı')&&gap.push(S.taleRiders().find(q=>q.tag==='kasklı').gap);t++}
 T('kırmızı ışık sözleri',red>0&&['n207','b224','n208','k221'].every(x=>said.includes(x)),(red/60).toFixed(0)+' sn');T('sonra kasklı',tail>red&&['n209','b225','n210'].every(x=>said.includes(x)),(tail/60).toFixed(0)+' sn, ara '+Math.round(Math.min(...gap))+'–'+Math.round(Math.max(...gap))+' m');T('atlatınca camiye',q(m).s==='cami'&&said.includes('n211')&&!S.taleRiders().find(q=>q.tag==='kasklı'),(t/60).toFixed(0)+' sn');
 T('hedef cami',/Cami/i.test(S.taleAim(m).name)&&fits(S.SPOT.cami.x,S.SPOT.cami.z,0,2));put(m,S.SPOT.cami.x,S.SPOT.cami.z);tick(m,1);T('durunca kendiliğinden',seen('sahne').some(e=>e.id==='foya'));
 const f=scene(m,'foya',()=>1);T('caminin kapısında üç kişi, hepsi boş yerde',!m.ride&&m.park?.car&&free(m)&&free(m.kp)&&free(S.placeOf('n',m)),JSON.stringify([m.x,m.z,m.kp,S.placeOf('n',m)]));T('bitti işareti',q(m).f.son===1);
 {const y=JSON.parse(JSON.stringify(m));}const c=m.cash;tick(m,2);T('perdeyi beklerken gezinti bozulmaz',q(m).s==='cami');cut(m);T('kendi motorum geri, 8. bölüm',m.b===1&&q(m).c===7&&q(m).s==='bul'&&m.cash===c+400&&!q(m).f.son&&m.park&&!m.park.car&&free(m),JSON.stringify([m.b,q(m).s,m.cash-c]));T('Nuri taburesinde',S.taleFolk().some(p=>p.id==='nuri'&&p.sit));
 {const n=P(6,'nuri',{x:4.6,z:72,kp:{x:3.5,z:73.5,a:0}},{f:{gezi:1}});S.taleDo(n,'araba');drain(n);cut(n);n.law={h:0,cars:[],jail:60};n.ride=false;for(let i=0;i<30;i++)S.stepTale(n);T('gözaltındayken bekler',q(n).s==='gezdir');n.law.jail=0;for(let i=0;i<60;i++)S.stepTale(n);drain(n);T('gözaltı gezintiyi böler, araç geri',q(n).s==='nuri'&&q(n).f.gezi===1&&n.b===1&&!S.guestIn()&&S.taleCars().some(c=>c.id==='mavi'))}
 {const n=P(6,'cami',{},{f:{son:1,oz:{b:1,hp:50,park:null}},m:[]});T('perdede kapatılan kayıt bölümü bitirir',q(n).c===7&&q(n).s==='bul'&&n.b===1&&n.hp===50)}}

if(!only||only==='kapi'){for(const teklif of [1,2]){
 const n=P(7,'bul',{x:KUBRA.x+2,z:KUBRA.z+3,ride:true});tick(n,.3);T('yeri gösterilmez',S.taleAim(n).loose===true,S.taleAim(n).name);tick(n,3);T('arama sözü',said.includes('k226'));
 tick(n,71);T('bir süre sonra akıl verir',said.includes('k227')&&S.taleAim(n).loose,S.taleAim(n).name);tick(n,46);T('sonra gösterir',!S.taleAim(n).loose&&/Ada Motor/.test(S.taleAim(n).name),S.taleAim(n).name);
 const A=S.SPOT.araba;T('araba katı, kapı halkası boş',hitPost(A.x,A.z,.3)&&free(S.SPOT.motorcu)&&!fits(A.x,A.z,0,1));put(n,A.x-2.6,A.z);n.a=0;T('araçla yanaşınca bakılır',S.taleAct(n)?.scene==='kapi');act(n,'ride');tick(n,.1);T('inildi',!n.ride);
 let r=scene(n,'kapi');T('ikiniz kaldırımda',free(n)&&free(n.kp),JSON.stringify([n.x,n.z,n.kp]));T('Barış’a',q(n).s==='baris'&&/Barış/.test(S.taleAim(n).name));T('Kübra dışarıda bekler',n.kp.wait&&free(n.kp));tick(n,2);
 put(n,5,-14);act(n,'enter');T('dükkân',roomAt(n.x,n.z)===3&&S.taleAct(n)?.scene==='baris');const t0=q(n).t;r=scene(n,'baris',(l)=>{const i=l.findIndex(o=>o[3]?.teklif===teklif);return i<0?0:i});T('teklif',q(n).f.teklif===teklif&&q(n).t===t0+(teklif===1?2:-4),JSON.stringify(r));T('içerde Kübra konuşmaz',!S.taleAct(n));
 act(n,'leave');tick(n,1);T('çıkınca Kübra konuşur',seen('sahne').some(e=>e.id===(teklif===1?'karar':'kirik')),JSON.stringify(seen('sahne')));const c=n.cash;r=scene(n,teklif===1?'karar':'kirik');T('ikisi de boş yerde',free(n)&&n.kp&&free(n.kp));
 if(teklif===1){T('8. bölüm biter +500',q(n).c===8&&q(n).s==='bulus'&&n.cash===c+500&&q(n).y.teklif===1);T('araba dükkânda kalır',S.taleCars().some(c=>c.id==='araba'));tick(n,25);T('mesajlar',['murat5','kubra8','baris1','kubra9'].every(m=>q(n).m.includes(m)),q(n).m.slice(-5).join());T('Kübra kalır',!S.kubraLeft(n))}
 else{T('araba benim',n.fleet[8]&&n.b===8&&n.park?.car&&n.park.x===A.x&&q(n).y.hediye===1);T('dükkândaki gitti',!S.taleCars().some(c=>c.id==='araba'));T('perdeye kadar durur',n.kp&&!S.kubraLeft(n));cut(n);tick(n,1);T('Kübra gitti',S.kubraLeft(n)&&!n.kp&&q(n).c===8&&n.cash===c+500);tick(n,25);T('mesajlar',['baris2','kubra10'].every(m=>q(n).m.includes(m))&&!q(n).m.includes('kubra9'),q(n).m.slice(-3).join());
  T('parkta çarpacak kimse yok',!hitPost(KUBRA.x,KUBRA.z,.1,n));put(n,A.x-1.8,A.z);act(n,'ride');T('arabaya binilir',n.ride&&n.b===8);
  const k=JSON.parse(JSON.stringify(n));T('kayıt geçerli',validSave(k));S.resetTale(k);T('yüklenince de Kübra yok, araba benim',S.kubraLeft(k)&&k.b===8&&!S.taleCars().some(c=>c.id==='araba'));
  T('8. bölüm yeniden açılır',S.canReplay(q(k),7)&&!S.canReplay(q(k),9));S.replay(k,7);drain(k);T('araba geri döner, Kübra da',!k.fleet[8]&&k.b===1&&!k.ride&&S.taleCars().some(c=>c.id==='araba')&&!S.kubraLeft(k)&&q(k).s==='bul');
  // kendi Ejder'i olan
  const e=P(7,'disari',{fleet:{1:{color:'#b32028'},8:{color:'#fff',kit:true}}},{f:{teklif:2}});tick(e,.1);put(e,5.4,-13.4);tick(e,1);scene(e,'kirik');cut(e);T('kendi arabası olanın arabası değişmez',e.fleet[8].kit&&!q(e).y.hediye);S.replay(e,7);T('baştan oynayınca kendi arabası kalır',e.fleet[8]?.kit===true)}}
 {const n=P(7,'disari',{},{f:{teklif:2,son:1},y:{teklif:2,hediye:1},m:[]});T('perdede kapatılan kayıt',q(n).c===8&&S.kubraLeft(n))}}

if(!only||only==='kayit'){
 for(const [c,l] of [[5,['ilac','tasev','soyle','dolap']],[6,['nuri','gezdir','cami']],[7,['bul','baris','disari']]])for(const s of l){let e='';const n=P(c,s);try{tick(n,3);S.taleAct(n);S.taleVoices(n);S.taleAim(n)}catch(x){e=x.stack}T('yüklenir: '+c+' '+s,!e&&!!S.taleAim(n)&&Number.isFinite(S.taleAim(n).x),e||S.taleAim(n)?.name)}
 for(const y of [null,5,'x',[],{teklif:'2'},{teklif:NaN}]){const n=P(8,'son',{},{y});T('bozuk y: '+JSON.stringify(y),q(n).y&&q(n).y.teklif===0&&!S.kubraLeft(n))}
 const n=P(8,'son',{},{p:255,k:[1,2,3,4,5,6,7]});T('9 bölüm açık, 10. kapalı',[0,1,2,3,4,5,6,7,8].every(i=>S.canReplay(q(n),i))&&!S.canReplay(q(n),9));T('bölüm adları',C.CHAPTERS.length===12&&S.LAST===12);
 S.resetTale();T('arkadaşlarla oyunda da araba katı',hitPost(S.SPOT.araba.x,S.SPOT.araba.z,.3)&&!fits(S.SPOT.araba.x+1,S.SPOT.araba.z,0,1)&&!hitPost(S.SPOT.nuri.x,S.SPOT.nuri.z,.1));T('arkadaşlarla oyunda kişiler yok, satılık araba var',!S.taleFolk().length&&S.taleCars().length===1&&!S.kubraLeft(n));
 const old={...newPlayer(),tale:{c:1,s:'duvar',t:2,k:[0,1,0],m:['murat1'],o:{},a:{},f:{},p:1}};S.resetTale(old);T('1. parçadan kalma kayıt',S.taleOf(old).s==='duvar'&&S.taleOf(old).y.teklif===0);
 // duran arabalar kapıları, halkaları, ağaçları kapatmaz
 for(const [nm,p] of [['araba',S.SPOT.araba],['mavi',S.SPOT.mavi]]){const o=PLACES.filter(q=>Math.hypot(q[1]-p.x,q[2]-p.z)<3.2).map(q=>q[0]);T(nm+' halka kapatmaz',!o.length,o.join())}
 S.resetTale({...newPlayer(),style:14,xp:1,tale:{c:5,s:'ilac'}});S.taleCars().splice(0);T('yarış arabası boş yere konur',fits(S.SPOT.araba.x,S.SPOT.araba.z,0,8))}
console.log(ok+' geçti, '+bad+' kaldı');process.exit(bad?1:0);
