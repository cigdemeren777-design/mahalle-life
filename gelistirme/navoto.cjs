// kendiliğinden çizilen mavi yol: paket, hikâye, sapma, kapatma, süre
const L=require('./lib.cjs');const port=+process.argv[2];let ok=0,bad=0;const T=(a,c,x='')=>{c?ok++:(bad++,console.log('FAIL',a,x))};
(async()=>{L.serve(process.env.SRC||'src',port,"window.__nav=()=>({goal,job:me.job,shown:routeShown(),path:guide.path,muted,turn:ui('turn').textContent,aim:aim()});window.__me2=()=>me;window.__act=doAct;window.__fr=findRoute;window.__goal=g=>{goal=g};");const b=await L.launch();
const ctx={viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2},prefs={level:0,skyV2:true,dayMode:0,weather:1,sound:false};
const p=await L.open(b,`http://localhost:${port}/`,{x:2,z:-54,a:0,ride:true,b:1,xp:60,job:5,left:9000,total:9000},{ctx,prefs,settle:1800});
const N=()=>p.evaluate(()=>__nav()),len=q=>q.reduce((s,v,i)=>i?s+Math.hypot(v[0]-q[i-1][0],v[1]-q[i-1][1]):0,0);
let s=await N();T('paketin yolu kendiliğinden',s.job===5&&s.goal===5&&s.shown&&s.path?.length>1,JSON.stringify(s));
T('yol adreste biter',Math.hypot(s.path.at(-1)[0]-s.aim.x,s.path.at(-1)[1]-s.aim.z)<1);await p.screenshot({path:'kare34/mavi1.png'});
for(const [x,z,a] of [[54,-54,1.57],[54,0,3.14],[-54,54,-1.57],[-108,0,0]]){await p.evaluate(([x,z,a])=>Object.assign(__me2(),{x,z,a,v:0}),[x,z,a]);await p.waitForTimeout(900);s=await N();const t=await p.evaluate(()=>{const q=__nav().aim,m=__me2();return __fr(m.x,m.z,q.x,q.z)});T('sapınca yenilenir '+x+','+z,Math.hypot(s.path[0][0]-x,s.path[0][1]-z)<3&&len(s.path)<len(t)+45,len(s.path)+'/'+len(t))}
const click=(re)=>p.evaluate(r=>{const q=[...document.querySelectorAll('#sheet button')].find(q=>new RegExp(r).test(q.textContent));q?.click();return !!q},re);
await p.evaluate(()=>document.getElementById('nav').click());await p.waitForTimeout(200);await click('Haritadan');await p.waitForTimeout(500);await p.screenshot({path:'kare34/mavi2.png'});await click('Yola çık');await p.waitForTimeout(200);
await p.evaluate(()=>document.getElementById('nav').click());await p.waitForTimeout(200);T('kapat düğmesi',await click('Yol çizgisini kapat'));await p.waitForTimeout(400);s=await N();T('kapatınca görünmez',!s.shown&&!s.path);
await p.evaluate(()=>{const m=__me2();m.job=6});await p.evaluate(()=>__goal(6));await p.waitForTimeout(400);s=await N();T('yeni hedefte geri gelir',s.shown&&!!s.path&&!s.muted,JSON.stringify(s));
console.log('yol arama ms',await p.evaluate(()=>{const t=performance.now();for(let i=0;i<50;i++)__fr(2,-54+i,0,2500);return((performance.now()-t)/50).toFixed(2)}));
T('hata yok',!p.errors.length,p.errors.slice(0,2).join());
const h=await L.open(b,`http://localhost:${port}/`,{x:2,z:-54,a:0,ride:true,b:1,xp:60,left:0},{ctx,prefs,settle:4000});
s=await h.evaluate(()=>__nav());console.log('hikâye',JSON.stringify(s).slice(0,300));T('hikâye yolu',s.goal!==-1||s.aim.loose||(s.shown&&s.path));await h.screenshot({path:'kare34/mavi3.png'});
console.log(ok+' geçti, '+bad+' kaldı');process.exit(0)})().catch(e=>{console.log('X',e.message.slice(0,500));process.exit(1)});
