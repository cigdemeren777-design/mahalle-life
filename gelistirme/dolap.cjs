const L=require('./lib.cjs');(async()=>{const port=9700+Math.floor(Math.random()*200);const s=L.serve('src',port),b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{x:-27,z:40},{play:false,prefs:{level:2}});await p.waitForTimeout(500);
await p.evaluate(()=>document.getElementById('nick').click());await p.waitForTimeout(1500);await p.screenshot({path:'goz/d1.png'});
console.log(await p.evaluate(()=>document.querySelector('.look')?.textContent));
await p.evaluate(()=>document.querySelector('.next').click());console.log(await p.evaluate(()=>document.querySelector('.look').textContent));
await p.evaluate(()=>document.querySelector('.prev').click());await p.evaluate(()=>document.querySelectorAll('.swatch')[2].click());await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent==='Yürü').click());await p.waitForTimeout(1200);await p.screenshot({path:'goz/d2.png'});
await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent==='Kaydet').click());console.log(await p.evaluate(()=>localStorage.prefs),p.errors.length);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)})
