const L=require('./lib.cjs');(async()=>{const s=L.serve('src',9899),b=await L.launch();
const p=await L.open(b,'http://localhost:9899/',{x:0,z:60,a:0,cash:9000},{prefs:{level:2,skyV2:true,dayMode:0,heroV1:true,style:14},settle:500});
for(const i of [8,9]){await p.evaluate(i=>{const m=__me;m.fleet[i]={color:__mk.VEHICLES[i].color,kit:false};m.b=i;m.ride=true;delete m.park;m.x=1.8;m.z=70;m.a=0;m.v=0},i);await p.keyboard.down('KeyW');await p.waitForTimeout(2200);await p.screenshot({path:'shots/h/ys'+i+'.png'});await p.keyboard.up('KeyW');console.log(await p.evaluate(()=>[__me.b,__me.v.toFixed(1),__me.z.toFixed(0),document.getElementById('model').textContent]))}
await p.evaluate(()=>{const m=__me;m.b=8;m.ride=false;m.v=0;m.x=3.4;m.z=70;m.a=0;m.park={x:1.6,z:66,a:.2,car:true}});await p.waitForTimeout(900);await p.screenshot({path:'shots/h/ysp.png'});
console.log('hata',p.errors);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)})
