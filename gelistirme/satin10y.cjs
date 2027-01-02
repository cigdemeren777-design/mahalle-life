// Karayel: Ada Motor'dan gerçek düğmelerle alınır, Motorlarım'da görünür, sürülür, boyanır, kayıttan döner
const L=require('./lib.cjs');(async()=>{const port=9948;L.serve('src',port);const b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{x:5,z:-14.4,a:0,ride:false,cash:9000,xp:0,tale:undefined},{settle:1000,prefs:{level:1,sound:false},ctx:{viewport:{width:852,height:341},deviceScaleFactor:2,hasTouch:true,isMobile:true}});const w=t=>p.waitForTimeout(t),btn=r=>p.locator('#sheet button').filter({hasText:r}).first();
const sheet=()=>p.evaluate(()=>[...document.querySelectorAll('#sheet button,#sheet p')].map(b=>b.textContent.slice(0,60)));
await p.evaluate(()=>{__me.x=5;__me.z=-14});await w(400);await p.tap('#interact').catch(()=>{});await w(900);await p.evaluate(()=>{});let s=await sheet();if(!s.some(x=>/Karayel/.test(x))){await p.tap('#interact').catch(e=>console.log('düğme yok'));await w(900);s=await sheet()}
console.log(s.join(' | '));await p.screenshot({path:'kare/satiny_1.png'});await btn(/Karayel/).click();await w(500);if((await sheet()).some(x=>/Satın al|al ·|₺/.test(x))&&!(await p.evaluate(()=>__me.fleet[10]))){console.log((await sheet()).join(' | '));await btn(/Satın|al/).click().catch(()=>{});await w(400)}
console.log('garajda',await p.evaluate(()=>[JSON.stringify(__me.fleet[10]),__me.b,__me.cash].join(' ')));await p.screenshot({path:'kare/satiny_2.png'});
await p.evaluate(()=>{const c=document.querySelector('#close');!document.getElementById('modal').hidden&&c&&c.click()});await w(200);await p.evaluate(()=>{__me.x=3.2;__me.z=-60;__me.a=0});await w(400);await p.tap('#phone').catch(()=>{});await w(500);console.log((await sheet()).join(' | ').slice(0,500));
await btn(/Motorlarım|motor/i).click().catch(()=>{});await w(500);console.log((await sheet()).join(' | ').slice(0,400));await p.screenshot({path:'kare/satiny_3.png'});
await b.close();process.exit(0)})().catch(e=>{console.log('X',e.message);process.exit(1)});
