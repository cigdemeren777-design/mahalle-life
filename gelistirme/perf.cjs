// aynı noktada eski ve yeni sürümün kare süresi (yazılımsal çizim: yalnızca birbirine göre anlamlı)
const L=require('./lib.cjs');(async()=>{const [,,dir,pf='{}',port='8700',x='0.5',z='-4']=process.argv;const s=L.serve(dir,+port),b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,{x:+x,z:+z,a:0},{ctx:{viewport:{width:844,height:390},deviceScaleFactor:1},prefs:{level:1,sound:false,soundV2:true,skyV2:true,...JSON.parse(pf)},settle:2500});
const r=await p.evaluate(()=>new Promise(res=>{const t=[];let l=performance.now(),n0=l;const f=n=>{t.push(n-l);l=n;if(n-n0>7000){t.sort((a,b)=>a-b);res({n:t.length,med:t[t.length>>1].toFixed(0),p90:t[Math.floor(t.length*.9)].toFixed(0),calls:__view.renderer.info.render.calls,tri:__view.renderer.info.render.triangles})}else requestAnimationFrame(f)};requestAnimationFrame(f)}));
console.log(dir,pf,JSON.stringify(r));await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,200));process.exit(1)})
