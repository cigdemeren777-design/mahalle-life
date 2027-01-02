const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0],f='fixed/'+(u==='/'?'index.html':path.basename(u));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]});r.end(fs.readFileSync(f))}).listen(8103);
const base={version:1,x:2,z:6,a:0,v:0,ride:false,b:1,cash:3000,xp:3,fleet:{1:{color:'#b32028',kit:false},2:{color:'#2b9194',kit:false}},job:0,hp:100,food:100,od:0,bank:0};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const run=async(name,save,fn,rec)=>{const c=await b.newContext({viewport:{width:900,height:430},serviceWorkers:'block',deviceScaleFactor:rec?1:2,...(rec?{recordVideo:{dir:'vid/'+name,size:{width:900,height:430}}}:{})});
 await c.addInitScript(s=>{localStorage.setItem('save',s);localStorage.setItem('prefs',JSON.stringify({name:'Test',coat:5,style:0}))},JSON.stringify({...base,...save}));
 const p=await c.newPage();p.setDefaultTimeout(40000);p.on('pageerror',e=>console.log(name,'PAGEERR',e.message));
 await p.goto('http://localhost:8103/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('toast').hidden);await p.evaluate(()=>document.getElementById('play').click());await p.waitForTimeout(2500);
 const st=async()=>{await p.waitForTimeout(3300);return p.evaluate(()=>{const s=JSON.parse(localStorage.save);return {x:+s.x.toFixed(1),z:+s.z.toFixed(1),ride:s.ride,hp:Math.round(s.hp),park:s.park,toast:document.getElementById('toast').textContent,modal:!document.getElementById('modal').hidden,range:!!document.getElementById('range'),street:s.street&&{fight:s.street.fight,hello:s.street.hello}}})};
 const hold=async(k,ms)=>{await p.keyboard.down(k);await p.waitForTimeout(ms);await p.keyboard.up(k)};
 try{await fn(p,hold,async l=>console.log(name,l,JSON.stringify(await st())))}catch(e){console.log(name,'FAIL',e.message.slice(0,200))}await c.close()};
await Promise.all([
run('klavye',{x:2,z:30},async(p,hold,s)=>{await s('start');await hold('KeyW',2000);await s('W');await hold('KeyD',500);await s('D');await p.keyboard.press('KeyT');await p.waitForTimeout(500);await p.keyboard.press('Escape');await p.keyboard.press('Escape');await p.waitForTimeout(500);await p.screenshot({path:'play/klavye-menu.png'});await s('Esc menu')}),
run('surus',{b:2,ride:true,x:2.4,z:60},async(p,hold,s)=>{await hold('KeyW',4000);await hold('Space',2500);await s('sur+fren');await p.keyboard.press('KeyF');await s('F in')},true),
run('arena',{x:-27,z:-27,arsenal:1,gun:0},async(p,hold,s)=>{await p.keyboard.press('KeyE');await p.waitForTimeout(500);await p.getByText('Arenaya gir').evaluate(e=>e.click());await p.waitForTimeout(800);await p.keyboard.press('Space');await p.waitForTimeout(500);await p.screenshot({path:'play/arena.png'});console.log('arena',await p.locator('#range b').textContent());await p.keyboard.press('Escape');await s('cikis')}),
run('tayfa',{x:-17,z:22},async(p,hold,s)=>{await p.keyboard.press('Digit1');await s('selam')}),
]);
// a car must stop in front of a standing player; menu time must not let it through
const off=(Date.now()%864e5)/1e3+7;const cz=(off*7+240)%236-118;const z=Math.max(-100,Math.min(100,cz+25));
await run('trafik',{x:-2,z,a:Math.PI},async(p,hold,s)=>{await p.waitForTimeout(2000);await p.evaluate(()=>document.getElementById('pause').click());await p.waitForTimeout(6000);await p.keyboard.press('Escape');await p.waitForTimeout(6000);await p.screenshot({path:'play/trafik-duruyor.png'});await s('')});
await b.close();srv.close()})()
