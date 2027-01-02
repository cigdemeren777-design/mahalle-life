const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0],f='web/'+(u==='/'?'index.html':path.basename(u));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]});r.end(fs.readFileSync(f))}).listen(8107);
const base={version:1,x:2,z:6,a:0,v:0,ride:false,b:1,cash:3000,xp:3,fleet:{1:{color:'#b32028',kit:false},2:{color:'#2b9194',kit:false}},job:0,hp:100,food:100,od:0,bank:0};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const run=async(name,save,fn,rec)=>{const c=await b.newContext({viewport:{width:900,height:430},serviceWorkers:'block',deviceScaleFactor:rec?1:2,...(rec?{recordVideo:{dir:'vid/'+name,size:{width:900,height:430}}}:{})});
 await c.addInitScript(s=>{localStorage.setItem('save',s);localStorage.setItem('prefs',JSON.stringify({name:'Test',coat:5,style:0}))},JSON.stringify({...base,...save}));
 const p=await c.newPage();p.setDefaultTimeout(40000);p.on('pageerror',e=>console.log(name,'PAGEERR',e.message));
 await p.goto('http://localhost:8107/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('toast').hidden);await p.evaluate(()=>document.getElementById('play').click());await p.waitForTimeout(2500);
 const st=async()=>{await p.waitForTimeout(3300);return p.evaluate(()=>{const s=JSON.parse(localStorage.save);return {x:+s.x.toFixed(1),z:+s.z.toFixed(1),ride:s.ride,hp:Math.round(s.hp),park:s.park,toast:document.getElementById('toast').textContent,modal:!document.getElementById('modal').hidden,range:!!document.getElementById('range'),street:s.street&&{fight:s.street.fight,hello:s.street.hello}}})};
 const hold=async(k,ms)=>{await p.keyboard.down(k);await p.waitForTimeout(ms);await p.keyboard.up(k)};
 try{await fn(p,hold,async l=>console.log(name,l,JSON.stringify(await st())))}catch(e){console.log(name,'FAIL',e.message.slice(0,200))}await c.close()};
const S=p=>p.evaluate(()=>({nav:document.getElementById('nav').textContent,toast:document.getElementById('toast').textContent,cash:document.getElementById('cash').textContent}));
await Promise.all([
run('gorev',{x:5,z:-49,xp:0,fleet:{},job:1,total:2000,left:1500,far:98},async(p)=>{await p.waitForTimeout(500);await p.keyboard.press('KeyE');await p.waitForTimeout(500);await p.keyboard.press('KeyE');await p.waitForTimeout(500);await p.screenshot({path:'play/teslim.png'});console.log('gorev',JSON.stringify(await S(p)));for(let i=0;i<3;i++){await p.waitForTimeout(2400);console.log(' ',JSON.stringify(await S(p)))}}),
]);
await b.close();srv.close()})()
