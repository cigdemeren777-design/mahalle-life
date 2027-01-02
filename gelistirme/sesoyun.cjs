// oyunun içinde sesi gerçekten ölçer: motorda dur, gaz ver
const L=require('./lib.cjs');(async()=>{L.serve('src',9973);const b=await L.launch();for(const t of [14,2]){const c=await b.newContext();await c.close();
const p=await L.open(b,'http://localhost:9973/',{x:0,z:3900,a:0,ride:true,b:t,fleet:{[t]:{color:'#1d4fc4'}},xp:4},{prefs:{level:0,sound:true},settle:1500,ctx:{viewport:{width:640,height:360}}});
await p.evaluate(()=>{});await p.mouse.click(320,120);await p.waitForTimeout(700);
const v=()=>p.evaluate(()=>[+__me.v.toFixed(1),__me.gear]);const a=await v();const t0=Date.now();await p.keyboard.down('KeyW');await p.waitForTimeout(6000);console.log(t,a,await v(),'hata',p.errors.length,p.errors[0]||'');await p.context().close()}process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
