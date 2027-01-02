// node test/gomulu.mjs <araç> [sn]: rastgele sürüşte duvara gömülme anını yazar
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {step,newPlayer,events,SOLIDS,blocked}=R;
const b=+process.argv[2]||14,SURE=+(process.argv[3]||35)*1000,T0=Date.now();let N=0,say=0;
for(let r=0;Date.now()-T0<SURE&&say<4;r++){const n=Object.assign(newPlayer(),{b,ride:true,x:2,z:20+r%5,a:r%5,fleet:{[b]:{color:'#b32028',kit:true}},cash:100,food:100});let t=43200+r*99,s=0,g=1,rolls=n.rolls,at=-1,iz=[],last=[n.x,n.z],still=0;
 for(let k=0;k<60*90;k++){t+=1/60;if(k%40===0){s=Math.random()*2-1;g=still>2?(Math.floor(k/80)%2?-1:1):1}const v0=n.v,x0=n.x,z0=n.z;step(n,[s,g,0],[],t);events.length=0;n.hp=100;n.food=100;n.law&&(n.law.h=0,n.law.eta=0,n.law.cuff=0);N++;
  if(k%60===0){const d=Math.hypot(n.x-last[0],n.z-last[1]);still=d<.3?still+1:0;last=[n.x,n.z]}
  if(n.rolls!==rolls){rolls=n.rolls;at=k;iz=[`fırladı v0 ${v0.toFixed(1)} yer ${x0.toFixed(2)},${z0.toFixed(2)} → ${n.x.toFixed(2)},${n.z.toFixed(2)} park ${n.park?.x?.toFixed(2)},${n.park?.z?.toFixed(2)}`]}
  const pay=n.ride?.3:.15,q=SOLIDS.find(([a,c,d,e])=>n.x>a-pay&&n.x<d+pay&&n.z>c-pay&&n.z<e+pay);if(q){say++;console.log(n.ride?'araçta':'yaya','adım',k,'fırlamadan',k-at,'sonra',n.x.toFixed(3),n.z.toFixed(3),'önce',x0.toFixed(3),z0.toFixed(3),'duvar',q.slice(0,4).map(v=>v.toFixed(2)).join(),'hız',v0.toFixed(1),'engel .42',blocked(n.x,n.z,.42),'.24',blocked(n.x,n.z,.24),'düşüş',JSON.stringify(n.fall||n.tumble||null)?.slice(0,160),iz.join(' | '));break}}}
console.log('adım',N,'bulunan',say);process.exit(0);
