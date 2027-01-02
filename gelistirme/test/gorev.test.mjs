// Görev defteri, rekabet ve arkadaşa taksi: başı, sonu, bozuk veri, gecikmeli iki oyuncu
import './build.mjs';
const R=await import('./rules.mjs'),{step,newPlayer,PLACES,events,blocked}=R;
const G={...await import('../src/gorev.js'),...await import('../src/rakip.js')},only=process.argv[2];let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const still=[0,0,0,0],base=43200;const yeni=()=>Object.assign(newPlayer(),{cash:1000,food:100,life:100});
if(!only||only==='gorev'){
 for(let i=0;i<G.MISSIONS.length;i++){const m=G.MISSIONS[i],n=yeni();let t=base;G.startMission(n,i);let guard=0,gor=[];events.length=0;
  while(n.gv&&guard++<40){const q=m.steps[n.gv.s],a=G.missionAim(n);if(!a||!Number.isFinite(a.x)){gor.push('hedef yok');break}
   if(q.to){n.x=a.x;n.z=a.z;n.v=0;if(blocked(n.x,n.z,.3))gor.push(q.to+' kapalı')}else if(q.stat)n[q.stat]=(n[q.stat]||0)+1;else{n.ride=true;n.v=62;for(let k=0;k<200&&n.gv;k++)G.stepMission(n)}
   if(n.gv)G.stepMission(n)}
  const e=events.find(e=>e.k==='gorev'&&e.done);T(m.name+' başlar ve biter',!n.gv&&e?.pay===m.pay&&n.gb[i]>0&&n.cash===1000+m.pay&&!gor.length,gor.join());
  G.startMission(n,i);T(m.name+' yeniden yapılır, ödülü azalır',n.gv?.i===i&&G.payOf(n,i)<m.pay)}
 {const n=yeni();G.startMission(n,1);n.x=G.missionAim(n).x;n.z=G.missionAim(n).z;n.v=0;G.stepMission(n);n.x=0;n.z=0;for(let k=0;k<211*60&&n.gv;k++)G.stepMission(n);T('süre dolunca biter',!n.gv&&!n.gb?.[1])}
 {const n=yeni();G.startMission(n,4);n.x=G.missionAim(n).x;n.z=G.missionAim(n).z;n.v=0;G.stepMission(n);n.ride=true;n.v=18;G.stepMission(n);T('hız sınırı geçilince yanar',!n.gv)}
 {const n=yeni();n.gv={i:99,s:0,t:0,k:0,h:0};n.gb={0:5,77:3,2:'x'};G.cleanMissions(n);T('bozuk görev kaydı onarılır',!n.gv&&JSON.stringify(n.gb)==='{"0":5}')}
 {const n=yeni();let sum=0;for(let i=0;i<G.MISSIONS.length;i++){(n.gb??={})[i]=9}T('defter biter',G.doneCount(n)===G.MISSIONS.length)}
}
// iki oyuncu, gecikmeli yayın
const iki=(lag=9)=>{const A=yeni(),B=yeni();A.tag='a1';B.tag='b2';const q=[[],[]];const w={A,B,t:base,pa:null,pb:null,ea:[],eb:[]};
 const yay=(n,name)=>{const s={};G.packRival(s,n);const d=JSON.parse(JSON.stringify(s)),o={tag:n.tag,name,x:n.x,z:n.z,ride:n.ride,b:n.b,v:n.v,seat:n.seat};G.readRival(o,d);return o};
 w.adim=(k=1)=>{for(;k-->0;){q[0].push(yay(A,'Ali'));q[1].push(yay(B,'Banu'));if(q[0].length>lag)w.pa=q[0].shift();if(q[1].length>lag)w.pb=q[1].shift();w.t+=1/60;
   events.length=0;G.stepRival(A,w.pb?[w.pb]:[]);G.stepCalls(A,w.pb?[w.pb]:[]);w.ea.push(...events.splice(0));G.stepRival(B,w.pa?[w.pa]:[]);G.stepCalls(B,w.pa?[w.pa]:[]);w.eb.push(...events.splice(0))}};w.adim(lag+2);return w};
const basla=(w,m)=>{G.askRival(w.A,w.pb,m);w.adim(50);const c=G.rivalCall(w.B,[w.pa]);G.answerRival(w.B,c,true);w.adim(50)};
if(!only||only==='rekabet'){
 for(const lag of [3,20])for(let m=0;m<G.DUELS.length;m++){const d=G.DUELS[m],w=iki(lag);basla(w,m);const on=w.A.rk?.st===2&&w.B.rk?.st===2;
  const git=(n,hiz)=>{if(!n.rk||n.rk.st!==2)return;const a=G.rivalAim(n);if(d.stat){if(Math.random()<hiz)n[d.stat]=(n[d.stat]||0)+(d.stat==='kaz'?60:d.stat==='yol'?40:1)}else if(a){const L=Math.hypot(a.x-n.x,a.z-n.z),s=Math.min(L,G.rivalHolds(n)?0:n.rk.wait?200:hiz*60);n.x+=(a.x-n.x)/(L||1)*s;n.z+=(a.z-n.z)/(L||1)*s;n.v=0}};
  for(let k=0;k<60*300&&!(w.A.rk?.r&&w.B.rk?.r);k++){git(w.A,.02);git(w.B,.012);w.adim()}
  const ra=w.A.rk?.r,rb=w.B.rk?.r;T(d.name+' (gecikme '+lag+') bir kazanan çıkar',on&&ra&&rb&&ra===-rb,ra+' '+rb+' kupa '+(w.A.kupa||0)+'-'+(w.B.kupa||0));w.adim(320);T(d.name+' biter, yenisi açılır',!w.A.rk&&!w.B.rk)}
 {let ters=0,cift=0;for(let s=0;s<40;s++){const w=iki(5+s%15);basla(w,6);for(let k=0;k<400;k++){if(k===60+s%7)w.A.golls=5;if(k===60+(s*3)%8)w.B.golls=5;w.adim();if(w.A.rk?.r&&w.B.rk?.r)break}const a=w.A.kupa||0,b=w.B.kupa||0;if(a+b!==1)a+b?cift++:ters++}T('aynı anda bitince de tek kazanan',!ters&&!cift,ters+' '+cift)}
 {const w=iki();G.askRival(w.A,w.pb,0);w.adim(20);G.answerRival(w.B,G.rivalCall(w.B,[w.pa]),false);w.adim(30);T('reddedilir',!w.A.rk&&w.ea.some(e=>e.no)&&!G.rivalCall(w.B,[w.pa]))}
 {const w=iki();G.askRival(w.A,w.pb,0);G.askRival(w.B,w.pa,5);w.adim(60);T('karşılıklı istek tek rekabet olur',w.A.rk?.st===2&&w.B.rk?.st===2&&w.A.rk.id===w.B.rk.id&&w.A.rk.m===w.B.rk.m)}
 {const w=iki();G.askRival(w.A,w.pb,0);w.adim(31*60);T('cevapsız istek düşer',!w.A.rk&&w.ea.some(e=>e.late))}
 {const w=iki();basla(w,0);G.quitRival(w.B);w.adim(30);T('çekilen kaybeder',w.A.kupa===1&&w.B.kayip===1)}
 {const o={};G.readRival(o,{rk:[1,2,3],ct:'x',cd:[1,{},9,1e9],tk:5,kupa:-4});G.readRival(o,{rk:[5,'a',99,1,0,0,0],ct:[1,'a',9999]});T('bozuk paket okunmaz',!o.rk&&!o.ct&&!o.tk&&o.kupa===0&&(!o.cd||o.cd.pay===0))}
}
if(!only||only==='taksi'){
 const k=PLACES.findIndex(p=>p[0]==='Lunapark');
 {const w=iki(),{A,B}=w;B.ride=true;B.b=12;B.x=30;B.z=30;B.taksi={oz:{b:1},st:0,t:0,n:0,sum:0,stars:0,last:-1,who:-1};A.x=2;A.z=40;w.adim(20);T('şoför boş görünür',w.pb.tk===1);
  G.callCab(A,w.pb,k);w.adim(20);const c=G.cabRequest(B,[w.pa]);T('istek şoföre gider',c?.name==='Ali');G.answerCab(B,c,true);w.adim(20);T('kabul haberi gelir',w.ea.some(e=>e.yes)&&w.pb.tk!==1);
  T('şoföre arkadaşı gösterilir',G.callAim(B,[w.pa]).name==='Ali');B.x=3;B.z=41;A.seat='b2';w.adim(20);const g=G.callAim(B,[w.pa]);T('binince adres gösterilir',g.name==='Lunapark');A.x=B.x=g.x;A.z=B.z=g.z;const a0=A.cash,b0=B.cash;w.adim(40);T('ücret el değiştirir',a0-A.cash===B.cash-b0&&B.cash>b0&&!A.ct,(B.cash-b0)+' ₺');w.adim(320);T('şoför yine boş',!B.cd&&B.taksi.n===1&&B.yolcu===1)}
 {const w=iki(),{A,B}=w;B.ride=true;B.b=12;B.taksi={oz:{b:1},st:0,t:0,n:0,sum:0,stars:0,last:-1,who:-1};w.adim(20);G.callCab(A,w.pb,k);w.adim(20);G.answerCab(B,G.cabRequest(B,[w.pa]),false);w.adim(30);T('şoför reddeder',!A.ct&&w.ea.some(e=>e.no));
  w.adim(320);G.callCab(A,w.pb,k);w.adim(20);G.answerCab(B,G.cabRequest(B,[w.pa]),true);w.adim(20);G.dropCab(A);w.adim(200);T('yolcu vazgeçerse şoför boşa çıkar',!B.cd&&w.eb.some(e=>e.left))}
}
console.log(ok+' geçti, '+bad+' kaldı');
