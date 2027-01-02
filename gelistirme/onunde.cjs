// node onunde.cjs <port> <yaya|silah|kubra> : oyuncuyla kamera arasına insan girince ne görünür?
const L=require('./lib.cjs');const port=+process.argv[2],is=process.argv[3];
(async()=>{L.serve('src',port,"window.__setCam=(y,p)=>{camYaw=y;camPitch=p};window.__fk=fightKey;");const b=await L.launch();setTimeout(()=>{console.log('süre doldu');process.exit(2)},80000);
const p=await L.open(b,'http://localhost:'+port+'/',{x:2,z:-54,a:0,ride:false,xp:9,gun:0,arsenal:3,style:is==='kubra'?15:0},{settle:900,prefs:{level:1,sound:false,skyV2:true,weather:1,dayMode:0},ctx:{viewport:{width:852,height:393},deviceScaleFactor:2}});
await p.evaluate(()=>{window.__koy=(ds)=>{const m=__me.mob.filter(a=>a.__t);ds.forEach(([s,y],i)=>{const a=m[i];if(a)Object.assign(a,{x:__me.x+y,z:__me.z+s,a:0,hp:99,down:0})})}});
const c=await p.evaluate(async()=>{const S=await import('./street.js');__me.x=2;__me.z=-54;__setCam(0,.02);const l=[];for(let i=0;i<3;i++)l.push(S.wake(__me,{k:'c',i:10+i,x:2,z:-50+i,a:0},'fight'));__me.mob.forEach(a=>a.__t=a.k==='c');return __me.mob.map(a=>a.k+a.i+a.st)});console.log(c.join());
if(is==='silah')await p.evaluate(()=>{__fk('silah',true);__fk('silah',true)});
const D={bos:[[20,20],[22,20],[24,20]],onde1:[[1.1,0],[22,20],[24,20]],yakin:[[.6,.1],[20,20],[20,22]],kamerada:[[3.6,0],[20,20],[20,22]],yan:[[2,.6],[2.6,-.5],[20,22]],kalabalik:[[1,.25],[2,-.3],[3.2,.2]]};const ad=[];
for(const k in D){const t=Date.now();while(Date.now()-t<1500){await p.evaluate(d=>{__me.x=2;__me.z=-54;__me.life=100;__me.v=0;__setCam(0,.02);if(__me.f)__me.f.down=0;__koy(d)},D[k]);await p.waitForTimeout(12)}const f=`kare/on_${is}_${k}.png`;await p.screenshot({path:f});ad.push(f)}
console.log(is,'hata',p.errors.length,p.errors.slice(0,2));require('fs').writeFileSync(`kare/on_${is}.txt`,ad.join(' '));await b.close();process.exit(0)})().catch(e=>{console.log('X',e.message.slice(0,300));process.exit(1)});
