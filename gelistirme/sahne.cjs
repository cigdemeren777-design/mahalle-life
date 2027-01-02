// Sahnede kaç nesne var, hangileri her kare boşuna hesaplanıyor
const L=require('./lib.cjs');const port=+process.argv[2]||9471;
(async()=>{L.serve(process.env.SRC||'src',port,"window.__v=()=>view;");const b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,{x:0,z:-20,a:0,ride:true,b:10,v:0,fleet:{10:{color:'#5c6d8d'}}},{settle:9000,ctx:{viewport:{width:300,height:140},deviceScaleFactor:1},prefs:{level:0,skyV2:true,dayMode:0,weather:1,sound:false}});
const r=await p.evaluate(async()=>{const s=__v().scene;const N=s.children;let all=0,auto=0,vis=0;const c=(o)=>{let n=0;o.traverse(()=>n++);return n};
const shot=()=>{const m=new Map();s.traverse(o=>m.set(o,o.matrixWorld.elements.join()));return m};const m0=shot();await new Promise(r=>setTimeout(r,2500));const m1=shot();
let still=0;const rows=[];const walk=(o,path,d,v)=>{};s.traverse(o=>{all++;if(o.matrixAutoUpdate)auto++;if(m0.get(o)===m1.get(o))still++});
const vv=(o,on)=>{on=on&&o.visible;if(on)vis++;o.children.forEach(k=>vv(k,on))};vv(s,true);
const desc=(o)=>{let n=c(o),mv=0,a=0;o.traverse(q=>{if(m0.get(q)!==m1.get(q))mv++;if(q.matrixAutoUpdate)a++});return{n,mv,a,v:o.visible,t:o.type,k:o.children.length,u:Object.keys(o.userData).join()}};
for(const o of N)rows.push([N.indexOf(o),desc(o)]);const sub=[];for(const o of N)if(c(o)>300)o.children.forEach((k,i)=>{const d=desc(k);if(d.n>40)sub.push([N.indexOf(o)+'/'+i,d])});
return{all,auto,still,vis,inf:__v().renderer.info.memory,prog:__v().renderer.info.programs.length,rows:rows.filter(r=>r[1].n>15).sort((a,b)=>b[1].n-a[1].n).slice(0,30),sub:sub.sort((a,b)=>b[1].n-a[1].n).slice(0,45)}});
console.log(JSON.stringify({...r,rows:0,sub:0}));for(const q of r.rows)console.log('S',q[0],JSON.stringify(q[1]));for(const q of r.sub)console.log('  A',q[0],JSON.stringify(q[1]));process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
