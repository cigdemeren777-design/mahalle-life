// kasklının görüntüsü: arkadan geleni ve geri bakışı çeker
const L=require('./lib.cjs');(async()=>{const s=L.serve('src',9870,'window.__story={taleOf,tailOf:()=>taleRiders()[0]};window.__look=a=>{rideLook=a};'),b=await L.launch();
const p=await L.open(b,'http://localhost:9870/',{x:0,z:20,a:0,ride:true,b:1,kp:{on:true},tale:{c:0,s:'atlat',m:['murat1'],o:{murat1:1}}},{settle:900,prefs:{level:2,skyV2:true,dayMode:0},ctx:{viewport:{width:390,height:844},hasTouch:true,isMobile:true}});
for(let i=0;i<14;i++){await p.evaluate(()=>{__me.v=10;__me.a=0;__me.x=0});await p.waitForTimeout(700);if(await p.evaluate(()=>__story.tailOf()?.gap<17))break}
await p.evaluate(()=>{__me.v=0;__look(2.7)});await p.waitForTimeout(900);await p.screenshot({path:'shots/s/takip-0.png'});await p.waitForTimeout(1500);await p.evaluate(()=>__look(3));await p.waitForTimeout(500);await p.screenshot({path:'shots/s/takip-1.png'});
console.log(await p.evaluate(()=>JSON.stringify([__me.z,__story.tailOf()])),p.errors.length);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)})
