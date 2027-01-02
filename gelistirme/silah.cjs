// node silah.cjs <genis|dar> : silahı gerçek düğmelerle çeker, nişan alır, ateş eder; kareler
const L=require('./lib.cjs');(async()=>{const dar=process.argv[2]==='dar',port=dar?9931:9930,s=L.serve('src',port,"window.__ev=events;window.__hud=streetHud;window.__setCam=(y,p)=>{camYaw=y;camPitch=p};window.__aim=()=>aimAt(me,worldTime,peers);window.__people=(r)=>people(me,worldTime,r);window.__stars=()=>stars(me);"),b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{x:3,z:14,a:0,ride:false,tale:undefined,xp:0},{settle:1500,prefs:{level:1,sound:false},ctx:dar?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:900,height:430}}});
const shot=n=>p.screenshot({path:`kare/silah_${dar?'d':'g'}_${n}.png`}),wait=ms=>p.waitForTimeout(ms);
const st=()=>p.evaluate(()=>({pistol:!!__me.pistol,knife:!!__me.knife,ammo:__me.f?.ammo,load:__me.f?.load,shots:__me.shots,h:__me.law?.h,eta:__me.law?.eta,ret:!document.getElementById('reticle').hidden,cls:document.getElementById('reticle').className,fire:document.querySelector('[data-m=vur]').innerText.replace(/\n/g,' ')}));
const tap=async sel=>dar?p.tap(sel):p.locator(sel).click();
await tap('#weapon');await wait(400);console.log('1',JSON.stringify(await st()));await tap('#weapon');await wait(1600);console.log('2',JSON.stringify(await st()));await shot(1);
// en yakın yayaya nişan al
const aimed=await p.evaluate(()=>{const q=__people(40).filter(a=>!a.down).sort((a,b)=>Math.hypot(a.x-__me.x,a.z-__me.z)-Math.hypot(b.x-__me.x,b.z-__me.z));window.__q=q[0];return q.slice(0,4).map(a=>[a.k,a.i,+a.x.toFixed(1),+a.z.toFixed(1)])});console.log(JSON.stringify(aimed));
let kind='';for(let i=0;i<40&&kind!=='man';i++){kind=await p.evaluate(()=>{const q=__people(45).filter(a=>!a.down).sort((a,b)=>Math.hypot(a.x-__me.x,a.z-__me.z)-Math.hypot(b.x-__me.x,b.z-__me.z)).find(a=>Math.hypot(a.x-__me.x,a.z-__me.z)>4);const r=__me.f.ray;if(!q||!r)return'yok';__setCam(Math.atan2(q.x-r.x,r.z-q.z),.02);return __aim()?.kind});await wait(120)}
console.log('nişan',kind);await shot(2);const f=dar?'[data-m=vur]':'[data-m=vur]';const bx=await p.locator(f).boundingBox();console.log(JSON.stringify(bx));
await p.mouse.move(bx.x+40,bx.y+40);await p.mouse.down();await wait(160);await shot(3);await wait(1200);await p.mouse.up();console.log('3',JSON.stringify(await st()));await wait(500);await shot(4);await wait(2500);console.log('4',JSON.stringify(await st()));await shot(5);
console.log('hata',p.errors.length);await b.close();s.close?.();process.exit(0)})().catch(e=>{console.log('X',e);process.exit(1)});
