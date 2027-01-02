// kullanıcıya gösterilecek kareler. node son.cjs <ad>
const L=require('./lib.cjs');const S={
 kavga:{at:{x:-17,z:21.2,a:0},day:0,w:844,h:390},
 dikey:{at:{x:-17,z:21.2,a:0},day:0,w:390,h:780},
 polis:{at:{x:2,z:-8,a:0},day:0,w:844,h:390},
 yagmur:{at:{x:-56,z:40,a:0},day:1,weather:2,w:844,h:390,js:"__me.ride=true;__me.b=2;__me.v=8"},
 teslim:{at:{x:2,z:-8,a:0},day:0,w:844,h:390},
 yaris:{at:{x:2,z:12,a:0},day:0,w:844,h:390},
 karakol:{at:{x:55.5,z:-29.5,a:1.25},day:1,w:844,h:390},
 gece:{at:{x:-17,z:22.5,a:0},day:1,w:844,h:390},
};
(async()=>{const n=process.argv[2],q=S[n],port=8800+Object.keys(S).indexOf(n),s=L.serve('src',port),b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,q.at,{ctx:{viewport:{width:q.w,height:q.h},deviceScaleFactor:2,...(q.h>q.w?{hasTouch:true,isMobile:true}:{})},prefs:{level:1,dayMode:q.day,skyV2:true,weather:q.weather??1,sound:false,soundV2:true},settle:900});
if(q.js)await p.evaluate(q.js);
if(n==='kavga'||n==='dikey'){await p.keyboard.press('KeyJ');await p.waitForFunction(()=>__me.mob.some(m=>m.st==='fight'&&m.sayT>40),null,{timeout:12000});for(let i=0;i<2;i++){await p.evaluate(()=>{__me.life=88});await p.keyboard.press('KeyJ');await p.waitForTimeout(420)}await p.waitForFunction(()=>__me.mob.some(m=>m.sayT>50),null,{timeout:6000}).catch(()=>{});}
if(n==='polis'){await p.evaluate(()=>{__me.cash=5000;__me.law.h=1.7;__me.law.eta=2;__me.law.res=5000});await p.waitForFunction(()=>__me.mob.filter(m=>m.k==='p'&&Math.hypot(m.x-__me.x,m.z-__me.z)<3.6).length>1,null,{timeout:26000});await p.evaluate(()=>{setInterval(()=>{__me.life=74;__me.law.res=5000},30)});await p.waitForFunction(()=>__me.mob.some(m=>m.k==='p'&&m.mt>0&&m.mt/m.md<.7&&m.mt/m.md>.4),null,{timeout:12000}).catch(()=>console.log('vuruş anı yakalanmadı'))}
if(n==='teslim'){await p.evaluate(()=>{__me.cash=5000;__me.law.h=1.6;__me.law.eta=2});await p.waitForFunction(()=>__me.law.cuff>30,null,{timeout:28000});await p.evaluate(()=>{Object.defineProperty(__me.law,'cuff',{get:()=>70,set(){}})});await p.waitForTimeout(1500)}
if(n==='yaris'){await p.evaluate(()=>document.getElementById('phone').click());for(const t of ['Yarış','Meydan'])await p.evaluate(t=>[...document.querySelectorAll('#sheet button')].find(e=>e.textContent.startsWith(t)).click(),t);await p.waitForFunction(()=>!document.getElementById('count').hidden&&document.getElementById('count').textContent==='2',null,{timeout:15000});await p.waitForTimeout(220)}
if(n==='gece'||n==='karakol')await p.waitForTimeout(2500);else if(n==='yagmur')await p.waitForTimeout(900);
await p.screenshot({path:`play/son-${n}.png`});console.log(n,'hata',p.errors.length);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)})
