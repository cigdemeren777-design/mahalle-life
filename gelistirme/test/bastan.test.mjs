// Hikâyeyi tek kayıtla baştan sona oynar. node bastan.test.mjs [ilk|orta|son|karisik|dusuk|kabul] [b]
// dusuk: hep en az güven veren cevap, ama Barış'a hayır; kabul: arabayı alır, sonra gönül alır.
// Her adımda kayıt kapatılıp açılır; sıradaki adım yalnızca hedef + düğme ile bulunur (oyuncunun gördüğü şeyler).
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now()),S=await import('../src/story.js'),C=await import('../src/script.js'),L=await import('../src/talk.js');
const {step,newPlayer,validSave,KUBRA,CREWS,act,blocked,hitPost,PLACES,roomAt}=R;
const kind=process.argv[2]||'ilk',B=+(process.argv[3]||1);let bad=0,ok=0;const T=(n,c,x='')=>{if(c)ok++;else{bad++;console.log('FAIL '+n+(x!==''?' · '+x:''))}};
let seed=kind.length*7+B;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const pick=(l,id)=>id==='baris'&&kind==='dusuk'?l.findIndex(o=>o[3]?.teklif===1):id==='baris'&&kind==='kabul'?l.findIndex(o=>o[3]?.teklif===2):kind==='dusuk'?l.reduce((b,o,i)=>(o[1]||0)<(l[b][1]||0)?i:b,0):kind==='kabul'||kind==='ilk'?0:kind==='son'?l.length-1:kind==='orta'?Math.min(1,l.length-1):Math.floor(rnd()*l.length);
let clk=0,n,log=[],texts=[],q=()=>S.taleOf(n);const queue=[];const spokenLines=new Set(),steps=[];
const HUD=s=>typeof s==='string'&&s.length;
n={...newPlayer(),style:14,xp:1,cash:900,b:B,fleet:{1:{color:'#b32028'},[B]:{color:'#5c6d8d',kit:false}}};S.resetTale(n);
const drain=()=>{for(const e of S.taleEvents())queue.push(e)};
const one=(i=[0,0,0,0],busy=false)=>{step(n,i,[],43200+(clk+=1/60));S.stepTale(n,busy);drain()};
const tick=(s,i,busy)=>{for(let k=0;k<s*60;k++){one(i,busy);if(!busy&&queue.length&&!inEv)events()}};let inEv=false;
const put=(x,z)=>{search:for(let r=0;r<4;r+=.4)for(let o=0;o<6.2;o+=.5){const a=x+r*Math.sin(o),b=z+r*Math.cos(o);if(!blocked(a,b,.4)&&!hitPost(a,b,.36)||!r&&roomAt(x,z)>=0){x=a;z=b;break search}}n.x=x;n.z=z;n.v=0};
function scene(id){S.standFor(n,id);T('sahne var '+id,!!C.SCENES[id]);T('ayakta boş yer '+id,!blocked(n.x,n.z,.3)&&!hitPost(n.x,n.z,.26),[n.x,n.z].join());
 if(n.kp&&!n.kp.on)T('Kübra boş yerde '+id,!blocked(n.kp.x,n.kp.z,.28)&&!hitPost(n.kp.x,n.kp.z,.24),[n.kp.x,n.kp.z].join());
 const todo=structuredClone(C.SCENES[id]),mk={};let t=0,g=0;
 while(todo.length&&g++<400){const s=todo.shift();if(Array.isArray(s)){const w=C.wordOf(...s),tx=L.lineText(L.lineOf(w.group,w.i));T('söz '+id+' '+s,HUD(tx));const p=S.placeOf(s[0],n);T('yer '+id+' '+s,p&&Number.isFinite(p.x+p.z));spokenLines.add(s[0]+s[1]);texts.push(s[0]+': '+tx)}
  else if(s.ask){const l=s.ask.filter(o=>!o[4]||S.marksOf(n,t,mk)[o[4]]);T('seçenek '+id,l.length>0);const o=l[Math.max(0,pick(l,id))];t+=o[1]||0;Object.assign(mk,o[3]);todo.unshift(['b',o[0]],...(o[2]||[]))}
  else if(s.if){const y=S.marksOf(n,t,mk)[s.if.replace('!','')];todo.unshift(...((s.if[0]==='!'?!y:y)?s.then||[]:s.else||[]))}else if(s.goto)todo.unshift(...structuredClone(s.goto))}
 T('sahne biter '+id,g<400);S.sceneDone(n,id,t,mk);drain();log.push(id)}
function events(){if(inEv)return;inEv=true;try{evs()}finally{inEv=false}}
function evs(){let g=0;while(queue.length&&g++<60){const e=queue.shift();if(e.k==='söz'){const w=C.wordOf(e.who,e.i);T('yol sözü',HUD(L.lineText(L.lineOf(w.group,w.i))),e.who+e.i);spokenLines.add(e.who+e.i)}
 else if(e.k==='msg')T('mesaj',!!C.MESSAGES[e.id],e.id);
 else if(e.k==='sahne')scene(e.id);
 else if(e.k==='kes'){e.fn();drain();if(e.id)scene(e.id)}
 else if(e.k==='insin'){if(n.ride)act(n,'ride');drain()}
 else if(e.k==='dolap'){S.onWheel(n);tick(.5,undefined,true);scene('dolap');S.offWheel(n);drain()}
 else if(e.k==='yarış'){S.raceReady(n);n.ride=true;let t=0;const win=kind!=='orta'||q().f.kayip;while(!S.stepRace07(n,[])&&t++<(win?600:9000))drain();if(q().c===8)T('Kübra’yla yarış',e.race===2&&S.rivalOf()?.b===11);S.raceOver(n,!!win);drain()}}}
const reload=()=>{const j=JSON.parse(JSON.stringify(n));T('kayıt geçerli '+q().c+q().s,validSave(j));const keep=[j.tale.c,j.tale.s].join();n=j;n.mob=[];delete n.f;S.resetTale(n);drain();return keep};
let last='',same=0,rounds=0;const D=S.SPOT.defter;
while(rounds++<900){
 R.setDark(S.taleNight(n));tick(.4);events();const s=q().s,key=q().c+s;if(key!==last){steps.push(key);last=key;same=0;if(kind!=='orta'&&!['dov','bilek','yaris','kac','gezdir','cami','pusu','kovala','tuzak','teke','halay'].includes(s)){const a=reload(),b=[q().c,q().s].join();if(a!==b&&!/dov|bilek|yaris|kac|gezdir|cami/.test(a)&&!/,(ilac|al|gece|nuri|bul|sanayi|duvar|bulus|cizgi|davet|tezgah|soz|son)$/.test(b))T('kayıt aynı yerden '+a,false,b)}}else same++;
 if(s==='son')break;if(same>170){T('takıldı: '+key,false,JSON.stringify([S.taleAim(n),S.taleAct(n),n.x,n.z,n.ride,n.kp]));break}
 const aim=S.taleAim(n);if(s!=='bekle'&&s!=='dov'&&s!=='bilek'&&s!=='yaris')T('hedef '+key,!!aim&&HUD(aim.name),JSON.stringify(aim));
 const a=S.taleAct(n);
 if(a){T('düğme yazısı',HUD(a.label));if(a.scene){if(n.ride)act(n,'ride');scene(a.scene)}else S.taleDo(n,a.act);drain();events();continue}
 if(n.law?.jail){tick(3);continue}
 if(s==='dov'){n.calm??={};let g=0;while(q().s==='dov'&&g++<60*140){const f=n.mob.filter(a=>a.st==='fight'&&!a.down).sort((a,b)=>Math.hypot(a.x-n.x,a.z-n.z)-Math.hypot(b.x-n.x,b.z-n.z))[0];const d=f&&Math.hypot(f.x-n.x,f.z-n.z);if(f&&d<1.3&&g%26===0)act(n,'vur');one(f?[0,d>1.05?1:0,0,S.toward(n,f)/Math.PI]:undefined)}events();continue}
 if(s==='bilek'){let g=0;while(q().s==='bilek'&&g++<5000){if(g%8===0)S.armTap();one(undefined,true)}events();continue}
 if(s==='atlat'||s==='gezdir'){// hedefe doğru gerçekçi hızla yola koyul
  let g=0;while(q().s===s&&g++<60*220){const m=S.taleAim(n),dx=m.x-n.x,dz=m.z-n.z,l=Math.hypot(dx,dz)||1,v=S.taleRiders().find(q=>q.tag==='kasklı')?16:11;n.a=Math.atan2(dx,-dz);n.v=v;n.x+=dx/l*Math.min(l,v/60);n.z+=dz/l*Math.min(l,v/60);clk+=1/60;step(n,[0,0,0],[],43200+clk);n.ride=true;n.v=v;S.stepTale(n);drain()}T(s+' biter',q().s!==s,g);n.v=0;continue}
 if(s==='pusu'){const y=[[62.1,115.6],[64.2,114.9]];let g=0,w=0;while(q().s==='pusu'&&S.taleAct(n)?.act!=='yakala'&&g++<60*90){const [gx,gz]=y[Math.min(w,1)],dx=gx-n.x,dz=gz-n.z,l=Math.hypot(dx,dz);if(l<.15&&w<1)w++;const come=S.taleFolk().find(p=>p.id==='baris')?.x>67,v=come||S.guardLooks()||l<.1?0:1.6;if(v){n.x+=dx/l*v/60;n.z+=dz/l*v/60}n.v=v;S.stepTale(n);drain()}T('suçüstü',S.taleAct(n)?.act==='yakala',g);S.taleDo(n,'yakala');drain();events();continue}
 if(s==='kovala'){let kez=0,sik=0,ox=0,oz=0;const y=[[104,109.9],[109.9,104],[109.9,-104],[104,-109.9],[-104,-109.9],[-109.9,-104],[-109.9,104],[-104,109.9],[100,109.9]];let g=0,w=0;tick(1);if(!n.ride)act(n,'ride');while(q().s==='kovala'&&!queue.some(e=>e.k==='kes')&&g++<60*120){const [gx,gz]=y[w%9],dx=gx-n.x,dz=gz-n.z,l=Math.hypot(dx,dz);if(l<7)w++;n.a=Math.atan2(dx,-dz);if(g>400&&Math.hypot(n.x-ox,n.z-oz)<.05){if(++sik>40){sik=0;const o=kez++%2?3:-3;n.x-=dz/l*o;n.z+=dx/l*o}}else sik=0;ox=n.x;oz=n.z;n.v=S.taleRiders()[0]?.v>3||g>400?Math.min(20,n.v+.13):0;n.x+=dx/l*Math.min(l,n.v/60);n.z+=dz/l*Math.min(l,n.v/60);const v=n.v;clk+=1/60;step(n,[0,0,0],[],43200+clk);n.v=v;n.ride=true;n.hp=Math.max(50,n.hp);S.stepTale(n);drain()}T('kovalamaca biter',queue.some(e=>e.k==='kes'&&e.id==='tuzak'),g+' '+JSON.stringify(queue.filter(e=>e.k==='kes').map(e=>[e.id,e.text]))+' '+[n.x|0,n.z|0,n.hp|0,n.ride]+' '+JSON.stringify(S.taleRiders().map(f=>[f.tag,f.x|0,f.z|0,f.m|0])));n.v=0;events();continue}
 if(s==='halay'){let g=0;while(q().s==='halay'&&g++<5000){if(S.armOf()?.t%66===3)S.armTap();S.stepTale(n,true);drain()}T('halay biter',q().s==='kapida');events();continue}
 if(s==='kac'){if(!n.ride){n.park??={x:-54,z:-20,a:0};put(n.park.x+1.1,n.park.z);act(n,'ride');n.kp={on:true}}let g=0;while(q().s==='kac'&&g++<60*200){n.x=-54+(g*.2)%400;n.z=0;n.v=12;n.a=Math.PI/2;step(n,[0,.6,0],[],43200+(clk+=1/60));S.stepTale(n);drain()}n.v=0;continue}
 if(s==='ara'){n.ride&&act(n,'ride');const c=S.catOf();if(!c){put(27,190);tick(1);continue}put(c.x,c.z-1.4);tick(.3);continue}
 if(s==='defter'){put(D.x+.4,D.z);if(!q().f.odedi)n.calm={5:4000};tick(.2);if(S.taleAct(n)?.act==='defter'){S.taleDo(n,'defter');drain()}delete n.calm;continue}
 if(!aim){tick(5);continue}
 // Kübra'yı alma, motora binme, gitme
 if(/Motoruna bin|Kızıl motora bin/.test(aim.name)){put(aim.x+1,aim.z);tick(.2);act(n,'ride');tick(.3);continue}
 if(/motor çağır/.test(aim.name)){put(3.4,30);const r=act(n,'spawn'+n.b);if(!n.park)T('motor çağrılır',false,r);continue}
 if(['bin','al'].includes(s)&&!n.ride){if(!n.park){put(3.4,-60);T('çağır',true);act(n,'spawn'+n.b);if(!n.park)T('motor',false)}if(n.park){put(n.park.x+1,n.park.z);tick(.2);act(n,'ride')}tick(.4);continue}
 const need=['bin','al','demir','sanayi','sahil','dolap','nuri','kiyi','sur','kopru'].includes(s)||/al$|sahil/.test(aim.name);
 if(roomAt(n.x,n.z)>=0&&!['dukkan','tasev','baris','tezgah','soz'].includes(s)){act(n,'leave');tick(.2);continue}
 if(['dukkan','tasev','baris','tezgah','soz'].includes(s)){n.ride&&act(n,'ride');put(aim.x,aim.z);const r=act(n,'enter');tick(.2);if(roomAt(n.x,n.z)<0)T('içeri girilir '+s,same<20,r+' '+[n.x,n.z]);continue}
 if(need&&!n.ride&&!n.kp){n.park??=null;if(!n.park){put(3.4,30);act(n,'spawn'+n.b)}if(n.park){put(n.park.x+1,n.park.z);tick(.2);act(n,'ride')}}
 put(aim.x+(n.ride?1.2:1.3)*(rnd()>.5?1:-1),aim.z+(rnd()*2.6-1.3)+(s==='sahil'||s==='cami'||s==='kiyi'||s==='sur'||s==='kopru'?0:.6));if(n.kp&&!n.kp.on&&!n.kp.wait)Object.assign(n.kp,{x:n.x+1,z:n.z+.8});tick(.8);
}
T('sona vardı',q().s==='son'&&q().c===S.LAST,steps.join(' '));T('bütün bölümler bitti',(q().p&1023)===1023&&(q().y.teklif<2||q().p&1024),q().p);T('kızıl motor',n.fleet[11]&&q().y.ad===1);tick(260);events();
T('bekleyen mesaj kalmadı',S.unread(n)===q().m.length);console.log(kind,'b'+B,'→',ok+' geçti, '+bad+' kaldı · güven '+q().t+' ('+S.trustName(q().t)+') · teklif '+q().y.teklif+' · para '+n.cash+' · araç '+n.b+' · mesaj '+q().m.length+'/'+Object.keys(C.MESSAGES).length);
console.log('  adımlar:',steps.join(' '));console.log('  mesajlar:',q().m.join(' '));if(process.argv[4])console.log(texts.join('\n'));
// bölüm baştan oynama
for(let c=S.LAST-1;c>=0;c--){if(c===10&&q().y.teklif<2)continue;S.replay(n,c);tick(1);T('baştan '+(c+1),q().c===c&&!!S.taleAim(n),q().c+q().s)}
console.log(bad?'KALDI '+bad:'TAMAM');process.exit(bad?1:0);
