// ses olaylarını da çalıştırarak kısa oyun: hata var mı
const L=require('./lib.cjs');(async()=>{const s=L.serve('src',8260),b=await L.launch();
const p=await L.open(b,'http://localhost:8260/',{x:-17,z:21.4,a:0},{settle:700});
const st=await p.evaluate(()=>JSON.stringify({ctx:!!window.AudioContext}));
for(let i=0;i<9;i++){await p.keyboard.press(i%4===3?'KeyK':'KeyJ');await p.waitForTimeout(240)}
await p.keyboard.down('KeyL');await p.waitForTimeout(500);const g=await p.evaluate(()=>__me.f.g);await p.keyboard.up('KeyL');await p.waitForTimeout(120);const g2=await p.evaluate(()=>__me.f.g);
await p.evaluate(()=>{__me.law.h=1.5;__me.law.eta=30});await p.waitForTimeout(5000);
console.log(st,'gard',g,g2,await p.evaluate(()=>JSON.stringify({life:__me.life,n:__me.mob.length,cars:__me.law.cars.length,cuff:__me.law.cuff})),'errors',p.errors.length);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)})
