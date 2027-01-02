import * as R from './rules.mjs'; import * as S from '../src/senses.js';
const {step,newPlayer,blocked,hitPost,forget}=R; const bos=(x,z,r=.42)=>!blocked(x,z,r)&&!hitPost(x,z,r); const n=newPlayer();forget(n);step(n,[0,0,0,0],[],43200);
const L=[];for(let i=0;i<9000&&L.length<1500;i++){const a={x:-110+220*Math.random(),z:-110+220*Math.random()},q=Math.random()*6.283,f={x:a.x+13*Math.sin(q),z:a.z-13*Math.cos(q)};bos(a.x,a.z,.35)&&bos(f.x,f.z,.35)&&S.open(a,f)&&L.push([a,f])}
for(const [a,f] of L)S.findCover(a,f,{free:bos}); let t=performance.now(),k={};for(const [a,f] of L){const c=S.findCover(a,f,{free:bos});k[c?c.kind:'yok']=(k[c?c.kind:'yok']||0)+1} t=performance.now()-t;console.log('bir siper araması',(t/L.length).toFixed(3),'ms',JSON.stringify(k));
