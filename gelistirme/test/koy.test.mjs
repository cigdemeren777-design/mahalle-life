// Köy tarafı: yollar, göl, duraklar, taksi, yürüyenler, yol tarifi ve arkadaşla drag yarışı.
// node test/koy.test.mjs [yol|yer|drag]
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {step,act,newPlayer,validSave,walkerAt,WALKERS,blocked,hitPost,events,PLACES,FIRST_COUNTRY,COUNTRY_STOPS,COUNTRY_CARS,VEHICLES,fits,outside,elevation,boxGap,STRIP,wall,rescue,SOLIDS}=R;
const M=await import('../src/map.js'),C=await import('../src/country.js'),Y=await import('../src/route.js');
const only=process.argv[2];let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const PI=Math.PI,base=43200,fresh=(o={})=>{R.forget(newPlayer());return Object.assign(newPlayer(),{cash:1000,food:100},o)};
const rider=(b,o)=>fresh({b,ride:true,xp:3,fleet:{[b]:{color:'#b32028',kit:true}},...o});
if(!only||only==='yol'){
 for(const [w,way] of M.COUNTRY.entries())for(const [b,back] of [[1,0],[2,1],[8,0]]){const P=back?[...way].reverse():way;if(P.length<40)continue;
  const n=rider(b,{x:P[1][0],z:P[1][1],a:Math.atan2(P[3][0]-P[1][0],P[1][1]-P[3][1])});let t=base,i=2,k=0,off=0;
  for(;k<60*120&&i<P.length;k++){const [gx,gz]=P[Math.min(P.length-1,i+2)];if(Math.hypot(n.x-P[i][0],n.z-P[i][1])<3.4)i++;const e=Math.atan2(Math.sin(Math.atan2(gx-n.x,n.z-gz)-n.a),Math.cos(Math.atan2(gx-n.x,n.z-gz)-n.a));step(n,[Math.max(-1,Math.min(1,e*2.6)),n.v>12?-.2:Math.abs(e)>.6?.2:1,0],[],t+=1/60);let d=99;for(let j=Math.max(0,i-6);j<Math.min(P.length,i+6);j++)d=Math.min(d,Math.hypot(n.x-P[j][0],n.z-P[j][1]));off=Math.max(off,d)}
  T('köy yolu '+w+' araç '+b+(back?' geri':''),i>=P.length,(k/60).toFixed(0)+' sn, sapma '+off.toFixed(1)+' m, '+i+'/'+P.length)}
 const shut=M.COUNTRY.flat().filter(([x,z])=>blocked(x,z,1.2)||hitPost(x,z,1.2));T('yolların üstü boş',!shut.length,JSON.stringify(shut.slice(0,4)));
 const r=Y.findRoute(2,6,PLACES[FIRST_COUNTRY][1],PLACES[FIRST_COUNTRY][2]);const len=r.reduce((s,p,i)=>i?s+Math.hypot(p[0]-r[i-1][0],p[1]-r[i-1][1]):0,0);T('mahalleden köye yol tarifi',r.some(p=>Math.abs(p[0]-108)<1)&&len>1200&&len<2600,Math.round(len)+' m');
 let worst=0;const at=[];for(const [x,z] of M.COUNTRY.flat()){const q=Y.findRoute(x,z,0,1350);if(q.length<2)worst++}T('her noktadan piste tarif var',!worst);
 for(const [x,z,s] of [[-150,1100,1],[150,1000,1],[0,1390,1],[-172,1300,0]]){const n=fresh({x,z,a:s?PI:-PI/2});let t=base,out=0;for(let k=0;k<60*20;k++){step(n,[0,1,1,0],[],t+=1/60);if(outside(n.x,n.z)>0)out++}T('sınırdan çıkılmaz '+x+','+z,!out,n.x.toFixed(0)+','+n.z.toFixed(0))}
 {let deep=0;for(let i=0;i<16;i++){const a=i*PI/8,n=fresh({x:72+62*Math.sin(a),z:1142-46*Math.cos(a),a:a+PI});if(blocked(n.x,n.z,.4))continue;let t=base;for(let k=0;k<60*12;k++)step(n,[0,1,1,0],[],t+=1/60);deep=Math.max(deep,M.lakeDepth(n.x,n.z))}T('gölün ortasına girilmez',deep<.05,deep.toFixed(2))}
 {let deep=0;for(const b of [1,2,8]){const n=rider(b,{x:72,z:1186,a:0});let t=base;for(let k=0;k<60*8;k++)step(n,[k%200<40?.3:0,1,0],[],t+=1/60);deep=Math.max(deep,M.lakeDepth(n.x,n.z))}T('göle araçla girilmez',deep<.05,deep.toFixed(2))}
}
if(!only||only==='yer'){
 T('yerler listenin sonunda',FIRST_COUNTRY===40&&COUNTRY_STOPS.every((s,k)=>PLACES[FIRST_COUNTRY+k][0]===s.name),PLACES.length+' yer');
 const tight=COUNTRY_STOPS.filter(s=>blocked(s.x,s.z,.42)||hitPost(s.x,s.z,.42)||![0,.78,1.57,2.36].some(a=>fits(s.x,s.z,a,1))).map(s=>s.name);T('duraklara yaya ve motorla yanaşılır',!tight.length,tight.join(', '));
 for(const [act2,k] of [['kahve',0],['kamp',2],['ciftlik',3]]){const s=COUNTRY_STOPS[k],n=fresh({x:s.x,z:s.z,food:40,life:50});step(n,[0,0,0],[],base);const m=act(n,act2,[]);T(s.name+' işi',/−\d+ ₺/.test(m)&&n.food>40&&n.cash<1000,m)}
 for(let k=FIRST_COUNTRY;k<PLACES.length;k++){const n=fresh({x:5.5,z:69,cash:9999});step(n,[0,0,0],[],base);const m=act(n,'taxi'+k,[]);T('taksi '+PLACES[k][0],Math.hypot(n.x-PLACES[k][1],n.z-PLACES[k][2])<6&&validSave(n),m.slice(0,60))}
 {const s=COUNTRY_STOPS[1],n=fresh({x:s.x,z:s.z,cash:9999});const m=act(n,'taxi0',[]);T('köyden mahalleye taksi',n.z<200,m.slice(0,50));const q=fresh({x:s.x,z:s.z});T('köyden vardiyaya çıkılmaz',/durağına git/.test(act(q,'taksiBasla',[]))&&!q.taksi)}
 const inWall=COUNTRY_CARS.filter(([x,z,a])=>[-1.9,0,1.9].some(d=>blocked(x+Math.sin(a)*d,z-Math.cos(a)*d,.6)));T('park etmiş arabalar duvara girmez',!inWall.length,JSON.stringify(inWall));
 {let hit=0,far=0;for(let i=0;i<WALKERS;i++)for(let k=0;k<200;k++){const [x,z]=walkerAt(i,base+k*.97);if(z<1050||z>1300)continue;if(blocked(x,z,.3)||hitPost(x,z,.3))hit++;if(z<1080||z>1192)far++}T('köyde yürüyenler duvara girmez',!hit&&!far,hit+' '+far)}
 T('evin içinden kamera geçmez',wall(-97,1099)&&!wall(-80,1130)&&!wall(-60,900));
 T('kapalı evin içindeki kayıt kurtarılır',(()=>{const q=rescue({...newPlayer(),x:-97,z:1099});return validSave(q)&&q.z===6})());
 T('köydeki kayıt geçerli',validSave({...newPlayer(),x:-80,z:1130})&&validSave({...newPlayer(),x:0,z:1350})&&!validSave({...newPlayer(),x:72,z:1140}));
 const flat=[];for(const s of C.PLACES3)for(const [a,b,c,d] of s.solids)for(const [x,z] of [[a,b],[c,b],[a,d],[c,d]]){const h=elevation(s.at[0]+x,s.at[1]+z);if(Math.abs(h-M.VALLEY)>.12)flat.push(s.id+' '+x+','+z+' '+h.toFixed(2))}T('yapılar düz yerde',!flat.length,flat.slice(0,5).join(' | '));
}
if(!only||only==='drag'){
 const send=(n)=>{const s={x:n.x,z:n.z,v:n.v};C.packDrag(s,n);const o={tag:n.tag,name:n.name,x:n.x,z:n.z,a:n.a,v:n.v,ride:n.ride,b:n.b,fleet:n.fleet,mob:[],park:null};C.readDrag(o,JSON.parse(JSON.stringify(s)));return o};
 const got=()=>events.splice(0).filter(e=>e.k==='drag').map(e=>e.ev);
 {const n=rider(1,{x:-127,z:1352,a:1});T('düğme çıkar',C.dragHud(n,[])?.main[1]==='drag');act(n,'drag',[]);let t=base,ev=[];for(let k=0;k<90;k++)step(n,[0,1,0],[],t+=1/60);T('ışıktan önce kıpırdamaz',Math.abs(n.x+130)<.01&&n.drag.st===0);act(n,'dragBasla',[]);got();for(let k=0;k<60*40&&!(n.drag?.told);k++){step(n,[0,1,0],[],t+=1/60);ev.push(...got())}
  T('tek başına süre tutulur',ev.join()==='isik,isik,isik,yesil,bitti,sonuc'&&n.dragBest===n.drag.cs&&n.cash===1000,C.dragSays(n)+' '+ev.join());for(let k=0;k<400;k++)step(n,[0,-.5,0],[],t+=1/60);T('sonra pist boşalır',!n.drag&&n.dragBest>0&&n.x<174)}
 const duo=(b1,b2,lag,cut)=>{const a=rider(b1,{x:-129,z:1351,a:PI/2,tag:'aaa',name:'Ali'}),b=rider(b2,{x:-126,z:1355,a:PI/2,tag:'bbb',name:'Veli'});R.forget({});Object.assign(a,{tag:'aaa'});Object.assign(b,{tag:'bbb'});let t=base;act(a,'drag',[send(b)]);const qa=[],qb=[];let pa=send(a),pb=send(b);const says=[];
  says.push(C.dragHud(b,[pa])?.main[0]);says.push(act(b,'drag',[pa]));for(let k=0;k<60*45;k++){t+=1/60;if(k===60)act(a,'dragBasla',[pb]);if(cut&&k===cut)return {a,b,says,run(m){for(let j=0;j<m;j++)step(b,[0,1,0],[],t+=1/60)}};if(k%6===0){qa.push([k+lag,send(a)]);qb.push([k+lag,send(b)])}while(qa[0]?.[0]<=k)pa=qa.shift()[1];while(qb[0]?.[0]<=k)pb=qb.shift()[1];step(a,[0,1,0],[pb],t);if(a.drag&&a.drag.told&&!a.r)a.r={...a.drag,say:C.dragSays(a)};step(b,[0,1,0],[pa],t);if(b.drag&&b.drag.told&&!b.r)b.r={...b.drag,say:C.dragSays(b)};if(a.r&&b.r)break}return {a,b,says}};
 for(const lag of [3,24]){const {a,b,says}=duo(10,0,lag);T('iki arkadaş yarışır (gecikme '+lag+')',a.r?.rank===1&&b.r?.rank===2&&a.r.of===2&&a.cash===1100&&b.cash===1000&&a.r.lane!==b.r.lane,JSON.stringify([says,a.r?.say,b.r?.say]))}
 {const {b}=duo(1,1,3);T('aynı araçla fark az',b.r&&Math.abs(b.r.cs-b.r.foe.cs)<15,b.r&&b.r.cs-b.r.foe.cs)}
 {const q=duo(1,1,3,30);q.run(200);T('başlatan giderse yarış düşer',!q.b.drag)}
 {const n=rider(1,{x:-129,z:1351,a:PI/2});n.ride=false;T('yaya yarışamaz',/aracına/.test(act(n,'drag',[])));const o={};C.readDrag(o,{drag:[9,-1,7,'x',1.5,1e9]});T('bozuk veri temizlenir',o.drag.st===0&&o.drag.lane===0&&o.drag.cs===0)}
}
console.log(ok+' geçti, '+bad+' kaldı');
