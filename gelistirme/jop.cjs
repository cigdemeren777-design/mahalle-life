// jop vuruşunu üç anında dondurup yandan çeker. node jop.cjs <evre 0-1>
const L=require('./lib.cjs');(async()=>{const k=+process.argv[2],port=8660+Math.round(k*10),s=L.serve('src',port),b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,{x:2,z:-8,a:0},{ctx:{viewport:{width:760,height:400},deviceScaleFactor:1.5},prefs:{level:1,dayMode:0,skyV2:true,weather:1,sound:false,soundV2:true},settle:500});
await p.evaluate(()=>{__me.cash=5000;__me.law.h=1.6;__me.law.eta=2;__me.law.res=4000});
await p.waitForFunction(()=>__me.mob.filter(m=>m.k==='p'&&Math.hypot(m.x-__me.x,m.z-__me.z)<1.7).length>0,null,{timeout:26000});
await p.keyboard.down('KeyR');await p.waitForTimeout(620);await p.keyboard.up('KeyR');
await p.evaluate(k=>{__me.life=100;__me.law.res=4000;const m=__me.mob.find(m=>m.k==='p'&&Math.hypot(m.x-__me.x,m.z-__me.z)<1.8);m.mv='jop';m.md=60;Object.defineProperty(m,'mt',{get:()=>60*(1-k),set(){}});setInterval(()=>{__me.life=100;m.mv='jop'},20)},k);
await p.waitForTimeout(900);await p.screenshot({path:`play/jop-${Math.round(k*100)}.png`,clip:{x:150,y:40,width:460,height:300}});console.log(k,'hata',p.errors.length,await p.evaluate(()=>JSON.stringify(__me.mob.map(m=>[m.k,m.st,m.mv,m.pose]))));await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)})
