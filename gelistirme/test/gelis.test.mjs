// polisin geliş süresi: node test/gelis.test.mjs   ölüm ihbarı → görevli görünür → yanında
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {act,step,newPlayer,walkerAt,wanted,WALKERS,blocked,hitPost,forget}=R;const S=await import('../src/street.js');
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const still=[0,0,0,0],base=43200;
const put=(n,i,t,gap)=>{const [x,z]=walkerAt(i,t);for(let k=0;k<16;k++){const a=k*Math.PI/8,nx=x-gap*Math.sin(a),nz=z+gap*Math.cos(a);if(!blocked(nx,nz)&&!hitPost(nx,nz,.42)){n.x=nx;n.z=nz;n.a=a;return true}}return false};
const look=(n,x,z)=>{const a=Math.atan2(x-n.x,n.z-z);n.a=a;const rx=n.x-2.3*Math.sin(a),rz=n.z+2.3*Math.cos(a),h=Math.hypot(x-rx,z-rz);n.f.ray={x:rx,y:1.72,z:rz,dx:Math.sin(a),dy:-.4/h,dz:-Math.cos(a)}};
function olc(tur){const seen=[],near=[];for(const i of [1,4,9,14,20,26,31,36,39,42,45,48]){forget(newPlayer());const n=newPlayer(),t={v:base+i*7};step(n,still,[],t.v);if(!put(n,i,t.v,tur==='mermi'?6:1.1))continue;n.tally={k:0,at:0};
 const [x,z,,,a]=walkerAt(i,t.v);const m=S.wake(n,{k:'w',i,x,z,a},'watch');m.hp=1;m.hit=25;let st=-1,co=-1,yan=-1;
 if(tur==='araba'){n.b=2;n.fleet={2:{color:'#2b9194',kit:false}};n.ride=true;const g=Math.atan2(x-n.x,n.z-z);n.x=x-3*Math.sin(g);n.z=z+3*Math.cos(g);n.a=g;n.v=15}
 for(let k=0;k<60*130&&yan<0;k++){n.life=100;n.food=100;if(n.law)n.law.cuff=0;if(tur==='bicak'&&k<30)n.knife=true;if(tur==='mermi'&&k<30)n.pistol=true;if(tur!=='araba'&&k===2){tur==='mermi'&&look(n,m.x,m.z);act(n,'vur')}if(k===4)act(n,'vur0');if(tur==='araba'&&!m.down)n.v=15;if(k>60)n.v=0;
  step(n,still,[],t.v+=1/60);const c=n.mob.filter(a=>a.k==='p');
  if(st<0&&wanted(n))st=k;if(st>=0&&co<0&&(c.length||n.law?.cars?.length))co=k;if(co>=0&&c.some(a=>Math.hypot(a.x-n.x,a.z-n.z)<6))yan=k;if(st<0&&k>200)break}
 if(st>=0&&yan>0){seen.push((co-st)/60);near.push((yan-st)/60)}}
 const o=a=>a.length?(a.reduce((s,v)=>s+v,0)/a.length):0;return{n:near.length,seen:o(seen),near:o(near),min:Math.min(...near)}}
const lim={mermi:[40,100],bicak:[45,80],araba:[52,90]};
for(const t in lim){const r=olc(t);T(t+' · ihbardan sonra görevli yanında',r.n>=3&&r.min>=lim[t][0]&&r.near<=lim[t][1],r.n+' deneme · yola çıkar '+r.seen.toFixed(0)+' sn · yanında '+r.near.toFixed(0)+' sn (en çabuk '+r.min.toFixed(0)+')')}
console.log(ok+' geçti, '+bad+' kaldı');process.exit(bad?1:0);
