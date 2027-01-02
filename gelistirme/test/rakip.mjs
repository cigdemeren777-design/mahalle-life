// rakip tek başına ve yarışta: node rakip.mjs
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now()),Q=await import('../src/race.js');
for(const [nm,gapf] of [['geride kalan oyuncu',0],['önde giden oyuncu',60]]){for(const t0 of [43200,43290,50000]){const f=Q.newRival(3,{});let t=t0,k=0,hit=0,minD=99,nan=false;for(;k<60*150;k++){t+=1/60;const cars=R.CARS.map((c,i)=>{const [x,z]=R.trafficAt(i,t);return[x,z,2]});
 const m=Math.max(0,Math.min(600,Math.floor(f.m)+ (gapf?30:-30)));const n={x:f.x+(gapf?0:0),z:f.z};const done=(()=>{f.me=m;const s=Q.stepRival(f,{x:1e5,z:1e5},cars);return s})();f.me=m;
 for(const c of cars)minD=Math.min(minD,Math.hypot(c[0]-f.x,c[1]-f.z));if(![f.x,f.z,f.a,f.v].every(Number.isFinite))nan=true;if(R.blocked(f.x,f.z,.3)||R.hitPost(f.x,f.z,.3))hit++;if(done)break}
 console.log(nm,'süre',(k/60).toFixed(1),'duvara değme',hit,'araca en yakın',minD.toFixed(2),nan?'NaN':'' )}}
