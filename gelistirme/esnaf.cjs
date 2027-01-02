// Her dükkânın sahibi nasıl görünüyor
const L=require('./lib.cjs');(async()=>{const s=L.serve('src',8317),b=await L.launch();
const p=await L.open(b,'http://localhost:8317/',{x:0,z:-60,a:0},{ctx:{viewport:{width:420,height:300}},prefs:{level:2},settle:400});
const K=[[27,27],[27,-27],null,[27,-16],[-27,-81],[81,27],[-27,81],null,[-27,-27]];
for(const i of [0,1,3,4,5,6,8]){await p.evaluate(([x,z])=>{const me=__me;me.ride=false;me.door=[x,z+5,0];me.x=x;me.z=z+0.35;me.a=0;me.v=0},K[i]);await p.waitForTimeout(700);await p.screenshot({path:`esnaf${i}.png`})}
console.log('hata',p.errors.length);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)})
