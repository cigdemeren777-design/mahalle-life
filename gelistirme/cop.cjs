// node cop.cjs <klasör> <port> <yürü|motor|polis> → saniyede üretilen çöp bellek ve en çok üretenler
const L=require('./lib.cjs');const [,,dir='src',port='9741',sen='yürü']=process.argv;
(async()=>{const s=L.serve(dir,+port,`window.__crime=(v)=>{me.law.h=1;me.law.eta=30};`),b=await L.launch();const p=await L.open(b,`http://localhost:${port}/`,{x:0.5,z:-4,a:0,ride:sen==='motor',b:1},{ctx:{viewport:{width:320,height:180},deviceScaleFactor:1},prefs:{level:0,sound:true,soundV2:true,skyV2:true},settle:2500});
if(sen==='polis')await p.evaluate(()=>{__me.pistol=true;__crime(2.6);__me.law.eta=30;setInterval(()=>{__me.life=100;__me.law.h=2.6},50)});
await p.evaluate(()=>{const R=__view.renderer;if(!R.__k){R.__k=1;R.render=()=>{}}});await p.waitForTimeout(sen==='polis'?9000:1500);
const c=await p.context().newCDPSession(p);await c.send('HeapProfiler.enable');await c.send('HeapProfiler.startSampling',{samplingInterval:4096,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
const k0=await p.evaluate(()=>{window.__n=0;const f=()=>{window.__n++;requestAnimationFrame(f)};requestAnimationFrame(f);return performance.now()});await p.waitForTimeout(8000);
const {profile}=await c.send('HeapProfiler.stopSampling');const [n,ms]=await p.evaluate(t=>[window.__n,performance.now()-t],k0);
const self=new Map();let top=0;const git=(q,yol)=>{const ad0=(q.callFrame.functionName||'?')+'@'+q.callFrame.url.split('/').pop().replace('three.','').replace('.min.js','')+':'+q.callFrame.lineNumber;const ad=/^(next|values|hypot|push|slice|map|filter|some|from|concat|splice|join|sort|find|entries|forEach|reduce|\(garbage)/.test(ad0)?ad0.split('@')[0]+' ← '+yol:ad0;const b=(q.selfSize||0);top+=b;self.set(ad,(self.get(ad)||0)+b);for(const x of q.children)git(x,ad)};git(profile.head,'');
console.log(dir,sen,'kare',n,'saniyede',Math.round(top/ms*1000/1024)+' KB','kare başına',(top/n/1024).toFixed(1)+' KB');console.log([...self].sort((a,b)=>b[1]-a[1]).slice(0,+(process.env.TOP||34)).map(([k,v])=>(v/n/1024).toFixed(2)+' KB '+k).join('\n'));
await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
