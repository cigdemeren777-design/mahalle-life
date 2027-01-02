import * as A from './rules-live-v028.mjs';
import * as B from './rules.mjs';
let sd=7; const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const mk=(R)=>{const p=R.newPlayer(); p.style=1; return p;};
const a=mk(A),b=mk(B); let t=0, k=0, son=0;
for(let s=0;s<60*900&&son<6;s++){ const dt=s%5000===4999?2.2:s%777===0?0:1/60*(s%11===0?2:1); t+=dt;
  if(s%240===0){ const c=A.trafficAt(k++%A.CARS.length,t); const q={x:c[0]+Math.sin(c[3])*(4+rnd()*8),z:c[1]-Math.cos(c[3])*(4+rnd()*8),a:rnd()*6}; const ride=rnd()<.5, bb=[1,2,5][k%3], mob=rnd()<.5?[{x:q.x+2,z:q.z+1,a:1},{x:q.x-3,z:q.z+4,a:2}]:[], law=rnd()<.3?{cars:[{x:q.x+6,z:q.z,a:.3}]}:undefined, park=rnd()<.4?{x:q.x+8,z:q.z+3,a:1,car:k%2===0}:undefined;
    for(const p of [a,b]) Object.assign(p,q,{ride,b:bb,mob,law,park}); }
  A.stepTraffic(a,t,[]); B.stepTraffic(b,t,[]);
  for(const key of ['c','cf','stuck','w','wf']) for(let i=0;i<A.delays[key].length;i++){ const d=Math.abs(A.delays[key][i]-B.delays[key][i]); if(d>1e-9&&son<6){ son++; console.log('adım',s,'t',t.toFixed(3),key,i,A.delays[key][i],B.delays[key][i]); } }
  if(s%50===0) for(let i=0;i<A.WALKERS;i++){const p=A.walkerAt(i,t),q=B.walkerAt(i,t); for(let j=0;j<5;j++) if(Math.abs(p[j]-q[j])>1e-9&&son<6){ son++; console.log('yaya',s,i,j,p,q);} }
}
