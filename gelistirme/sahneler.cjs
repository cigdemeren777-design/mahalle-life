// node sahneler.cjs <dir> <port> <sahne,...> : her sahneyi oynatır; her sözde ses istenir ve çalar mı, konuşan muhatabına, dinleyenler konuşana bakar mı, sözü olmayan Kübra orada mı
const L=require('./lib.cjs'),fs=require('fs');const [,,dir,port,list]=process.argv;let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:(bad++,console.log('FAIL '+n+' · '+x))};
const document2=r=>!r.duel;
(async()=>{const C=await import(process.cwd()+'/src/script.js');const s=L.serve(dir,+port,`window.__heads=()=>{const o={},C=window.__R?.CAST||{};for(const t of view.talkers())if(t.b?.human)for(const k in C)if(C[k].key===t.key)o[k]=-t.b.human.rotation.y;return o};window.__X={startScene,placeOf,taleOf,stage,standFor,resetTale,said:window.__X?.said||[],get kub(){return me.kp}};if(sound&&!sound.__w){sound.__w=1;const o=sound.voices.say;sound.voices.say=async e=>{const r=await o(e);window.__X.said.push([e.key,e.line,r,e.voice,!!e.tale]);return r}};`);
const b=await L.launch();
const ids=list==='hepsi'?Object.keys(C.SCENES):list.split(',');
const mk=Object.keys(C.MESSAGES);
const setup={ // bölüm, adım, yer, ek
dukkan:[0,'dukkan',5,-13.4],paket:[0,'paket'],sahil:[0,'sahil',20,170],duvar:[1,'duvar'],pamuk:[1,'pamuk'],boncuk:[1,'getir'],donus:[1,'anlat'],demir:[2,'demir',29.4,-78.9],yine:[2,'demir',29.4,-78.9,{yine:1}],ors:[2,'ors',29.4,-78.9,{},'ors'],vites:[3,'sanayi',79,81.4],kazandin:[3,'kazandin',79,81.4,{bahis:300}],plan:[4,'gece',-59.8,-29.6],pazar:[4,'pazar',-77.6,-32.2,{satin:1}],okuma:[4,'kiyi',20,170],serkan:[5,'tasev',null,null,{},'tasev'],soyle:[5,'soyle'],nuri:[6,'nuri',4.2,73.8],foya:[6,'cami',4,73],kapi:[7,'bul',1.6,-14],baris:[7,'baris',5,-13.4],karar:[7,'disari',4.2,-13.2],kirik:[7,'disari',4.2,-13.2,{},'',{teklif:2}],kizil:[8,'bulus'],sucustu:[8,'bulus',64,116,{},'pusu'],tuzak:[8,'bulus',64,116],rakip:[8,'cizgi',64.9,116.4],yalniz:[8,'bulus',64,116,{},'',{teklif:2}],sofra:[9,'davet',78,118,{aksam:1}],soguk:[9,'davet',78,118,{aksam:1}],anahtar:[9,'kapida',80,118],veda:[9,'sur',20,165],tezgah:[10,'tezgah',5,-13.4],orgu:[10,'orgu',29.4,-78.9],ozur:[10,'ozur',18,171]};
const p=await L.open(b,`http://localhost:${port}/`,{x:2,z:9,ride:false,park:{x:2.4,z:14,a:0},cash:1200},{settle:1200,prefs:{level:0,skyV2:true,dayMode:0,sound:true,name:'Ege'},ctx:{viewport:process.env.DPR?{width:844,height:390}:{width:480,height:230},deviceScaleFactor:+(process.env.DPR||1)},timeout:20000});
await p.evaluate(async()=>{window.__S=await import('./story.js');window.__R=await import('./script.js');window.__SV=await import('./street.js')});
for(const id of ids){if(id!==ids[0])await p.reload({waitUntil:'domcontentloaded'}),await p.waitForFunction(()=>document.getElementById('toast')?.hidden,null,{timeout:30000}),await p.evaluate(()=>document.getElementById('play').click()),await p.waitForTimeout(1200),await p.evaluate(async()=>{window.__S=await import('./story.js');window.__R=await import('./script.js');window.__SV=await import('./street.js')});if(!setup[id]){console.log('atla',id);continue}
 const [c,st,x,z,f={},how='',y={}]=setup[id];
 const start=await p.evaluate(([id,c,st,x,z,f,how,y,mk])=>{const X=__X,m=__me;X.stage.abort();X.said.length=0;m.mob=[];__SV.crewBusy.clear();delete m.kp;m.ride=false;m.law=null;m.life=100;if(m.f)m.f.down=0;
  m.tale={c,s:st,t:5,p:(1<<c)-1,m:mk,o:Object.fromEntries(mk.map(k=>[k,1])),k:Array(11).fill(6),f:{...f},y:{teklif:c>8?2:1,gonul:1,...y}};X.resetTale(m);
  const K=__mk.KUBRA;if(x==null){m.x=K.x+1.5;m.z=K.z+1}else{m.x=x;m.z=z}m.v=0;m.a=0;
  return true},[id,c,st,x,z,f,how,y,mk]);
 if(id==='serkan')await p.evaluate(()=>{const m=__me;m.x=-5;m.z=70.4;m.kp={x:-6.2,z:70.8,a:0,walk:true}}),await p.waitForTimeout(500),await p.evaluate(()=>{__mk.act('enter')}),await p.waitForTimeout(600);
 else if(['dukkan','baris','tezgah'].includes(id))await p.evaluate(()=>{__mk.act('enter')}),await p.waitForTimeout(700),T(id+' dükkâna girildi',await p.evaluate(()=>Math.hypot(__me.x-5,__me.z+13.4)>1));
 else if(['sucustu','tuzak','yalniz'].includes(id)){await p.evaluate(()=>__S.sceneDone(__me,'kizil',0,{}));await p.waitForFunction(()=>__S.taleFolk().some(f=>f.id==='baris'),null,{timeout:15000});await p.waitForTimeout(900);await p.evaluate(id=>{if(id!=='sucustu')__X.taleOf(__me).s=id},id)}
 else if(id==='pazar')await p.evaluate(()=>{const m=__me;m.kp={x:-59.7,z:-31.4,a:0,wait:true}});
 else if(x!=null)await p.evaluate(()=>{const m=__me;if(!m.kp)m.kp={x:m.x+1.2,z:m.z+.6,a:0}});
 if(id==='ors')await p.evaluate(()=>{__SV.callOut(__me,17)});
 await p.waitForTimeout(500);
 const inn=await p.evaluate(id=>{__X.said.length=0;__X.startScene(id);return __X.stage.on},id);if(!inn){T(id+' başlar',false);continue}
 let n=0,last='';const t0=Date.now();
 while(Date.now()-t0<60000){const on=await p.evaluate(()=>__X.stage.on);if(!on)break;
  const ask=await p.evaluate(()=>__X.stage.asking);
  if(ask){await p.waitForTimeout(500);await p.evaluate(()=>{window.__pick=((window.__pick||0)+1);const l=[...document.querySelectorAll('#stage .asks button')];l[window.__pick%l.length].click()});continue}
  await p.waitForTimeout(650);
  const r=await p.evaluate(()=>{const X=__X,m=__me,C=__R.CAST,out={on:X.stage.on,duel:!document.querySelector('#stage .duel').hidden,said:X.said.slice(-1)[0],n:X.said.length,all:X.said.slice(-3),text:document.querySelector('#stage .text').textContent,name:document.querySelector('#stage .name').className.split(' ')[1],look:{}};
   if(!X.stage.eyes)return out;
   const h=(p,q)=>Math.atan2(q.x-p.x,p.z-q.z),w=a=>Math.atan2(Math.sin(a),Math.cos(a));
   for(const k of Object.keys(C)){const key=C[k].key;if(key==='s')continue;const who=X.stage.eyes(key);if(!who||who===k)continue;const P=X.placeOf(k,m),Q=X.placeOf(who,m);if(!P||!Q)continue;out.look[k]={who,want:h(P,Q)}}
   out.head=window.__heads?.()||{};out.me=m.a;out.kp=m.kp&&!m.kp.on?{x:m.kp.x,z:m.kp.z,a:m.kp.a}:null;out.kd=m.kp?Math.hypot(m.kp.x-m.x,m.kp.z-m.z):null;return out});
  if(!r.on||!document2(r))break;const w=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));
  const say=r.said;T(id+' '+r.name+' sesi çaldı',say&&say[2]===true&&say[0]===C.CAST[r.name].key,JSON.stringify(say)+' '+r.text);
  T(id+' tek ses',r.n===n+1,r.n+' / '+(n+1)+' '+JSON.stringify(r.all));n=r.n;
  for(const [k,l] of Object.entries(r.look)){const got=r.head[k]??(k==='b'?r.me:undefined);if(got===undefined||(id.startsWith('so')&&'sn'.includes(k)))continue;/* sofrada oturan ancak omzuna kadar döner */T(`${id} "${r.text.slice(0,30)}" ${k}→${l.who}`,w(got-l.want)<(k==='s'||k==='n'?.95:.45),'fark '+w(got-l.want).toFixed(2))}
  if(!C.inScene(id,'k'))T(id+' Kübra yok',r.kd===null||r.kd>3.5,r.kd);
  if(process.env.KARE&&n%+process.env.KARE===1)await p.screenshot({path:`shots/s33/${id}-${n}.png`});
  await p.evaluate(()=>document.getElementById('stage').click());await p.waitForTimeout(60)}
 console.log(id,n,'söz');await p.evaluate(()=>{__X.stage.abort()});await p.waitForTimeout(250);
}
console.log(ok+' geçti, '+bad+' kaldı · sayfa hatası '+p.errors.length);await b.close();s.close();process.exit(bad?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(2)});
