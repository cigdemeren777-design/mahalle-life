const L=require('./lib.cjs');(async()=>{const s=L.serve('src',9333),b=await L.launch();const p=await L.open(b,'http://localhost:9333/',{x:5,z:-48.6,a:0,tools:1},{settle:900,prefs:{level:0,skyV2:true,dayMode:0,weather:1,sound:false,style:14},ctx:{viewport:{width:844,height:390},hasTouch:true,isMobile:true}});
await p.evaluate(()=>document.getElementById('interact').click());await p.waitForTimeout(700);
const bak=async(n)=>console.log(n,JSON.stringify(await p.evaluate(()=>({me:[__me.x,__me.z,__me.a].map(v=>+v.toFixed(2)),cam:__view.camera.position.toArray().map(v=>+v.toFixed(2))}))));
await bak('giriş');await p.keyboard.down('KeyD');await p.waitForTimeout(420);await p.keyboard.up('KeyD');await bak('sağa');await p.keyboard.down('KeyW');await p.waitForTimeout(1300);await bak('ileri basılı');await p.keyboard.up('KeyW');await p.waitForTimeout(400);await bak('durdu');await p.screenshot({path:'kare31/kam.jpg',type:'jpeg',quality:86});
await b.close();s.close();process.exit(0)})()
