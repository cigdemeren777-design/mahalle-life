const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
const serve=(d,p)=>http.createServer((q,r)=>{const f=path.join(d,q.url.split('?')[0]==='/'?'index.html':path.basename(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]});r.end(fs.readFileSync(f))}).listen(p);
const S=[serve('site',8101),serve('fixed',8102)];
const base={version:1,x:2,z:6,a:0,v:0,ride:false,b:1,cash:3000,xp:3,fleet:{1:{color:'#b32028',kit:false},2:{color:'#2b9194',kit:false}},job:0,hp:100,food:100,od:0,bank:0};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const [tag,port] of [['once',8101],['sonra',8102]]){
 const run=async(name,save,fn,rec)=>{const c=await b.newContext({viewport:{width:900,height:430},deviceScaleFactor:rec?1:2,serviceWorkers:'block',...(rec?{recordVideo:{dir:'vid/'+tag,size:{width:900,height:430}}}:{})});
  await c.addInitScript(s=>{if(!localStorage.getItem('save'))localStorage.setItem('save',s);localStorage.setItem('prefs',JSON.stringify({name:'Test',coat:5,style:0,helmet:false}))},JSON.stringify({...base,...save}));
  const p=await c.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>console.log(tag,name,'PAGEERR',e.message));
  await p.goto('http://localhost:'+port+'/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('toast').hidden);
  await p.evaluate(()=>document.getElementById('play').click());await p.waitForTimeout(3500);
  const h={p,click:async(s,w=1800)=>{await p.evaluate(s=>document.querySelector(s).click(),s);await p.waitForTimeout(w)},
   shot:async n=>{await p.screenshot({path:`play/${tag}-${n}.png`});const st=await p.evaluate(()=>({toast:document.getElementById('toast').hidden?'':document.getElementById('toast').textContent,mount:document.getElementById('mount').textContent,model:document.getElementById('model').textContent,kph:document.getElementById('kph').textContent}));console.log(tag,n,JSON.stringify(st))},
   hold:async(id,ms,mid)=>{const bb=await p.locator('#'+id).boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height*.8);await p.mouse.down();await p.mouse.move(bb.x+bb.width/2,bb.y+4);await p.waitForTimeout(ms);if(mid)await mid();await p.mouse.up()}};
  try{await fn(h)}catch(e){console.log(tag,name,'FAIL',e.message.slice(0,200))}await c.close()};
 await run('car',{b:2,ride:true,x:2.5,z:0},async h=>{await h.shot('1-arabada');await h.click('#mount');await h.shot('2-arabadan-inince')});
 await run('eat',{x:27,z:-27,food:100},async h=>{await h.click('#interact',600);await h.p.getByText('Tost ve ayran').first().evaluate(e=>e.click());await h.p.waitForTimeout(400);await h.shot('3-tokken-yemek')});
 await run('ride',{b:1,ride:true,x:2.2,z:40},async h=>{await h.hold('gas',5000,()=>h.shot('4-surus'));await h.p.waitForTimeout(1500)},true);
}
await b.close();S.forEach(s=>s.close())})().catch(e=>{console.log(e);process.exit(1)})
