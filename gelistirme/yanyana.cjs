// node yanyana.cjs : görseldeki durum (sahil, motorun yanı) + tam arkada durma
const L=require('./lib.cjs');(async()=>{const s=L.serve('src',9931,'window.__setcam=(a,p)=>{camYaw=a;p!=null&&(camPitch=p)};'),b=await L.launch();
const p=await L.open(b,'http://localhost:9931/',{x:21,z:172.4,a:1.2,ride:false,park:{x:19.8,z:172.4,a:1.2},b:1,cash:2810,tale:{c:0,s:'sahil',t:3,m:['murat1'],o:{murat1:1},p:0,f:{atlatti:1}}},{settle:800,prefs:{level:2,skyV2:true,dayMode:0},ctx:{viewport:{width:844,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true}});
await p.evaluate(()=>{__me.kp={x:21.3,z:172.8,a:0,wait:false}});await p.waitForTimeout(400);
for(const [i,y] of [1.2,2.4,0].entries()){await p.evaluate(y=>__setcam(y,0),y);await p.waitForTimeout(1500);await p.screenshot({path:`shots/yan${i}.png`});console.log(await p.evaluate(()=>JSON.stringify([__me.x,__me.z,__me.kp,Math.hypot(__me.x-__me.kp?.x,__me.z-__me.kp?.z)])))}
await p.evaluate(()=>{const k=__me.kp;k.wait=true;k.x=__me.x;k.z=__me.z+1.3});await p.evaluate(()=>__setcam(0,0));await p.waitForTimeout(1200);await p.screenshot({path:'shots/yan3.png'});
console.log('hata',p.errors.length);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)})
