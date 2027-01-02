// node cizim.cjs <klasör> <port> x,z,a[,otoban] ... : o noktada karede çizilen üçgen ve çağrı sayısı (4 sn'nin ortalaması ve en çoğu)
const L=require('./lib.cjs');(async()=>{const [,,dir,port,...yer]=process.argv;L.serve(dir,+port,"window.__M=()=>me;");const b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,{x:0.5,z:-4,a:0,ride:false},{ctx:{viewport:{width:640,height:300},deviceScaleFactor:1},prefs:{level:1,sound:false,soundV2:true,skyV2:true,dayMode:0,weather:1},settle:900});
await p.evaluate(()=>{const R=__view.renderer||__view.r;window.__say=[];const i=R.info;i.autoReset=false;const f=requestAnimationFrame;(function d(){__say.push([i.render.triangles,i.render.calls]);i.reset();f(d)})()});
for(const y of yer){const [x,z,a]=y.split(',').map(Number);await p.evaluate(([x,z,a])=>{const m=__M();m.x=x;m.z=z;m.a=a;m.v=0;},[x,z,a]);await p.waitForTimeout(1600);await p.evaluate(()=>{__say.length=0});await p.waitForTimeout(3500);
const s=await p.evaluate(()=>{const q=__say.filter(v=>v[0]>0),o=k=>Math.round(q.reduce((s,v)=>s+v[k],0)/q.length);return q.length+' kare · üçgen ort '+o(0)+' en çok '+Math.max(...q.map(v=>v[0]))+' · çağrı ort '+o(1)+' en çok '+Math.max(...q.map(v=>v[1]))});console.log(dir,y,s)}
console.log('hata',p.errors.length,p.errors[0]||'');process.exit(0)})().catch(e=>{console.log('HATA',e.message.slice(0,500));process.exit(1)});
