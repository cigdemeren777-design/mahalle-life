// Kübra yanında dururken iç içe geçmez. node yanyana.test.mjs
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now()),S=await import('../src/story.js');let bad=0;const T=(n,c,x='')=>{c||bad++;console.log((c?'PASS ':'FAIL ')+n+' · '+x)};let clk=0;
const tick=(n,s)=>{for(let k=0;k<s*60;k++){R.step(n,[0,0,0,0],[],43200+(clk+=1/60));S.stepTale(n);S.taleEvents()}};
for(const [ad,x,z,px,pz,s,c] of [['sahil',20,172.4,19.1,172.4,'sahil',0],['lunapark',-27,126,-28,126,'dolap',5]])for(const [dx,dz] of [[.1,0],[.4,.3],[-.5,.1],[0,-.6],[0,0]]){
 const n={...R.newPlayer(),xp:5,style:14,x,z,a:0,fleet:{1:{color:'#b32028'}},b:1,park:{x:px,z:pz,a:0},tale:{c,s,t:5,m:[],p:(1<<c)-1,f:{},y:{}}};S.resetTale(n);n.ride=false;n.kp={x:x+dx,z:z+dz,a:0};tick(n,3);const d=n.kp?Math.hypot(n.kp.x-n.x,n.kp.z-n.z):-1;T(ad+' '+[dx,dz],d>.93&&d<2.6&&!R.blocked(n.kp.x,n.kp.z,.28),d.toFixed(2)+' m '+q(n))}
function q(n){return S.taleOf(n).s}
console.log(bad?'KALDI '+bad:'TAMAM');process.exit(bad?1:0)
