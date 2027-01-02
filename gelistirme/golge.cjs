// node golge.cjs <klasör> <port> → gölge haritası yenilenen ve yenilenmeyen karelerde çizim çağrısı, üçgen ve süre
const L=require('./lib.cjs');const [,,dir='src',port='9751']=process.argv;
(async()=>{const s=L.serve(dir,+port),b=await L.launch();const p=await L.open(b,`http://localhost:${port}/`,{x:0.5,z:-60,a:Math.PI,ride:true,b:5},{ctx:{viewport:{width:640,height:360},deviceScaleFactor:1},prefs:{level:2,sound:false,soundV2:true,skyV2:true},settle:2500});
const r=await p.evaluate(async()=>{const R=__view.renderer,gl=R.getContext(),out=[];const real=R.render.bind(R);R.info.autoReset=false;
 R.render=(a,c)=>{const g=R.shadowMap.needsUpdate;R.info.reset();const t=performance.now();real(a,c);out.push([g,R.info.render.calls,R.info.render.triangles,performance.now()-t]);};
 const t0=performance.now();while(performance.now()-t0<9000){__me.x=0.5+Math.sin((performance.now()-t0)/9000*3)*2;__me.z=-120+(performance.now()-t0)/9000*200;await new Promise(requestAnimationFrame);}
 const f=(g)=>{const q=out.filter(v=>v[0]===g);const o=(i)=>q.reduce((a,v)=>a+v[i],0)/Math.max(1,q.length);return {kare:q.length,cagri:o(1)|0,ucgen:o(2)|0,ms:+o(3).toFixed(1)}};return {golgeli:f(true),golgesiz:f(false)}});
console.log(dir,JSON.stringify(r));await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
