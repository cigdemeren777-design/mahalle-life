// polisin geliş süresi: node test/gelis.test.mjs [kural dosyası]   ihbar (ilk yıldız) → görevli görünür → yanında
import './build.mjs';
const file=process.argv[2]||'./rules.mjs';const R=await import(file+'?'+Date.now());const {act,step,newPlayer,walkerAt,stars,WALKERS,blocked,hitPost,forget}=R;
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const still=[0,0,0,0],base=43200;
const put=(n,i,t,gap)=>{const [x,z]=walkerAt(i,t);for(let k=0;k<16;k++){const a=k*Math.PI/8,nx=x-gap*Math.sin(a),nz=z+gap*Math.cos(a);if(!blocked(nx,nz)&&!hitPost(nx,nz,.42)){n.x=nx;n.z=nz;n.a=a;return true}}return false};
const look=(n,x,z)=>{const a=Math.atan2(x-n.x,n.z-z);n.a=a;const rx=n.x-2.3*Math.sin(a),rz=n.z+2.3*Math.cos(a),h=Math.hypot(x-rx,z-rz);n.f.ray={x:rx,y:1.72,z:rz,dx:Math.sin(a),dy:-.4/h,dz:-Math.cos(a)}};
function olc(tur){const seen=[],near=[];for(const i of [1,4,9,14,20]){forget(newPlayer());const n=newPlayer(),t={v:base+i*7};step(n,still,[],t.v);if(!put(n,i,t.v,tur==='silah'?7:1.15))continue;
 if(tur==='bicak')n.knife=true;if(tur==='silah')n.pistol=true;let st=-1,co=-1,yan=-1;
 for(let k=0;k<60*130&&yan<0;k++){n.life=100;n.food=100;
  if(st<0){const foe=n.mob.filter(a=>a.k==='w'&&!a.down).sort((a,b)=>Math.hypot(a.x-n.x,a.z-n.z)-Math.hypot(b.x-n.x,b.z-n.z))[0];if(tur==='silah'){look(n,n.x,n.z-20);if(k===5)act(n,'vur');if(k===7)act(n,'vur0')}else if(k%26===0){if(foe){n.a=Math.atan2(foe.x-n.x,n.z-foe.z);if(Math.hypot(foe.x-n.x,foe.z-n.z)>1.6){n.x+=(foe.x-n.x)*.5;n.z+=(foe.z-n.z)*.5}}act(n,'vur')}}
  step(n,still,[],t.v+=1/60);const c=n.mob.filter(a=>a.k==='p'||a.k==='z');
  if(st<0&&stars(n))st=k;if(st>=0&&co<0&&(c.length||n.law?.cars?.length))co=k;if(co>=0&&c.some(a=>Math.hypot(a.x-n.x,a.z-n.z)<(tur==='silah'?20:3.5)))yan=k}
 if(st>=0&&yan>0){seen.push((co-st)/60);near.push((yan-st)/60)}}
 const o=a=>a.length?(a.reduce((s,v)=>s+v,0)/a.length):0;return{n:near.length,seen:o(seen),near:o(near),min:Math.min(...near)}}
// silahlıya yaklaşmaz, uzaktan ateş eder: onda 20 metre sayılır
const lim={yumruk:[55,80],bicak:[42,75],silah:[36,60]};
for(const t in lim){const r=olc(t);T(t+' · ihbardan sonra görevli yanında',r.n>=3&&r.min>=lim[t][0]&&r.near<=lim[t][1],r.n+' deneme · görünür '+r.seen.toFixed(0)+' sn · yanında '+r.near.toFixed(0)+' sn (en çabuk '+r.min.toFixed(0)+')')}
console.log(ok+' geçti, '+bad+' kaldı');process.exit(bad?1:0);
