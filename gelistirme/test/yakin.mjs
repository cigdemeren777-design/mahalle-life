import './build.mjs';const R=await import('./rules.mjs?'+Date.now()),S=await import('../src/story.js');
const L=[...Array(R.WALKERS.length??R.WALKERS).keys()];
for(const k of ['nuri','avlu','mavi','araba','serkan']){const p=S.SPOT[k];let m=9,w=-1;for(const i of L)for(let t=0;t<900;t+=.5){const q=R.walkerAt(i,43200+t);if(!q)continue;const x=q.x??q[0],z=q.z??q[1],d=Math.hypot(x-p.x,z-p.z);if(d<m){m=d;w=i}}console.log(k,'en yakın yaya',m.toFixed(2),'m · no',w)}
