// Kendi işlevlerimizin ve tarayıcı çağrılarının kare başına maliyeti (çağıranıyla)
const L=require('./lib.cjs');const [,,yer,port,kisa]=process.argv;const Y={otoban:{x:-4,z:2700,a:3.14,ride:true,b:10,v:30},mahalle:{x:0,z:-20,a:0,ride:true,b:10,v:9},yaya:{x:30,z:-54,a:1.57,ride:false,b:1}}[yer];
(async()=>{L.serve(process.env.SRC||'src',+port,"window.__v=()=>view;");const b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,{...Y,fleet:{1:{},10:{color:'#5c6d8d'}}},{settle:9000,ctx:{viewport:{width:300,height:140},deviceScaleFactor:1},prefs:{level:0,skyV2:true,dayMode:0,weather:1,sound:true}});
await p.evaluate(Y=>{Object.assign(__me,Y);window.__n=0;const r=__v().renderer,o=r.render.bind(r);r.render=(...a)=>{__n++;return o(...a)};if(Y.ride)setInterval(()=>{__me.v=Y.v},16)},Y);
const c=await p.context().newCDPSession(p);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:250});await c.send('Profiler.start');const n0=await p.evaluate(()=>__n);await p.waitForTimeout(12000);const {profile}=await c.send('Profiler.stop'),n=await p.evaluate(()=>__n)-n0;
const node=new Map(profile.nodes.map(n=>[n.id,n])),par=new Map();profile.nodes.forEach(n=>(n.children||[]).forEach(k=>par.set(k,n.id)));const own=new Map(),tot=new Map();let all=0,mat=0,gc=0;
const nm=f=>f.functionName+':'+f.url.split('/').pop().replace('.js','')+':'+(f.lineNumber+1);
profile.samples.forEach((id,i)=>{const d=profile.timeDeltas[i]/1000,f=node.get(id).callFrame;if(/\(idle\)|\(program\)/.test(f.functionName))return;all+=d;if(f.functionName==='(garbage collector)')gc+=d;if(/updateMatrix|compose|multiplyMatrices/.test(f.functionName))mat+=d;
let q=id,via='';while(q!=null){const g=node.get(q).callFrame;if(g.url&&!/three/.test(g.url))break;via=g.functionName;q=par.get(q)}if(q!=null){const k=nm(node.get(q).callFrame)+(via?' → '+via:'');own.set(k,(own.get(k)||0)+d)}
const seen=new Set();for(let q=id;q!=null;q=par.get(q)){const g=node.get(q).callFrame;if(!g.url||/three/.test(g.url))continue;const z=nm(g);if(!seen.has(z)){seen.add(z);tot.set(z,(tot.get(z)||0)+d)}}});
const T=(m,k)=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,k).map(q=>(q[1]/n).toFixed(2)+' '+q[0]).join('\n');
console.log('##',yer,'kare',n,'kare başına',(all/n).toFixed(2),'ms · yer hesabı',(mat/n).toFixed(2),'· çöp',(gc/n).toFixed(2));if(!kisa)console.log('-- toplam\n'+T(tot,28)+'\n-- kendi (→ çağırdığı)\n'+T(own,34));process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
