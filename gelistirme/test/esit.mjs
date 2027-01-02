// Eski (live-v028) ve yeni kuralların aynı sonucu verdiğini denetler: duvar, eşya, trafik, yaya.
import * as A from './rules-live-v028.mjs';
import * as B from './rules.mjs';
let bad=0; const ok=(c,m)=>{ if(!c){bad++; if(bad<12) console.log('FAIL',m);} };
let sd=7; const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
let n=0;
for(let i=0;i<400000;i++){ const x=(rnd()-.5)*430,z=(rnd()-.5)*430,e=[.2,.25,.3,.34,.38,.4,.42,.44,.87,1.6][i%10];
  ok(A.blocked(x,z,e)===B.blocked(x,z,e),'blocked '+x+' '+z+' '+e); n++;
  const from=i%3?null:{x:x+(rnd()-.5),z:z+(rnd()-.5)};
  if(i%4===0) ok(A.hitPost(x,z,e,from)===B.hitPost(x,z,e,from,true),'post '+x+' '+z+' '+e); }
console.log(n,'nokta denendi, fark',bad);
// trafik: aynı saat, aynı engeller
const mk=(R)=>{const p=R.newPlayer(); p.style=1; return p;};
const a=mk(A),b=mk(B); let max=0, t=0, k=0;
const cars=[{x:0,z:0,a:0,v:0}];
for(let s=0;s<60*900;s++){ const dt=s%5000===4999?2.2:s%777===0?0:1/60*(s%11===0?2:1); t+=dt;
  if(s%240===0){ const c=A.trafficAt(k++%A.CARS.length,t); const q={x:c[0]+Math.sin(c[3])*(4+rnd()*8),z:c[1]-Math.cos(c[3])*(4+rnd()*8),a:rnd()*6}; const ride=rnd()<.5, bb=[1,2,5][k%3], mob=rnd()<.5?[{x:q.x+2,z:q.z+1,a:1},{x:q.x-3,z:q.z+4,a:2}]:[], law=rnd()<.3?{cars:[{x:q.x+6,z:q.z,a:.3}]}:undefined, park=rnd()<.4?{x:q.x+8,z:q.z+3,a:1,car:k%2===0}:undefined;
    for(const p of [a,b]) Object.assign(p,q,{ride,b:bb,mob,law,park}); }
  A.stepTraffic(a,t,[]); B.stepTraffic(b,t,[]);
  for(let i=0;i<A.CARS.length;i++) max=Math.max(max,Math.abs(A.delays.c[i]-B.delays.c[i]),Math.abs(A.delays.cf[i]-B.delays.cf[i]),Math.abs(A.delays.stuck[i]-B.delays.stuck[i]));
  for(let i=0;i<A.delays.w.length;i++) max=Math.max(max,Math.abs(A.delays.w[i]-B.delays.w[i]));
  if(s%50===0){ for(let i=0;i<A.CARS.length;i++){const p=A.trafficAt(i,t),q=B.trafficAt(i,t); for(let j=0;j<4;j++) max=Math.max(max,Math.abs(p[j]-q[j]));}
    for(let i=0;i<A.WALKERS;i++){const p=A.walkerAt(i,t),q=B.walkerAt(i,t); for(let j=0;j<5;j++) max=Math.max(max,Math.abs(p[j]-q[j]));}
    const P=[]; for(const [r,R] of [[a,A],[b,B]]) P.push(R.carBodies(r,[],t,9).map(q=>q.slice(0,3).map(v=>v.toFixed(6))+'|'+q[3])); ok(P[0].join()===P[1].join(),'gövde '+s); }
}
console.log('trafik en büyük fark',max); ok(max<1e-9,'trafik');
// sığma
let f=0; for(let i=0;i<60000;i++){const x=(rnd()-.5)*350,z=(rnd()-.5)*350,an=rnd()*6.28,v=[1,2,4,8][i%4]; const o=A.fits(x,z,an,v),q=B.fits(x,z,an,v); if(o!==q) { f++; if(!o&&q) continue; ok(false,'sığma '+x+' '+z);} }
console.log('sığma farkı (yalnız direk/ağaç yüzünden, artık serbest):',f);
console.log(bad?'KALDI '+bad:'hepsi aynı');
