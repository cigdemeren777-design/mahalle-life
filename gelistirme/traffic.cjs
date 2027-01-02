const L=require('./logic.cjs')('fixed/game.js');const {nu,ic,qh,$h}=L;
const mk=o=>Object.assign(ic(),{cash:5000},o);let worst=99,wp=99;
for(const [o,name] of [[{},'yaya'],[{ride:true,b:1,fleet:{1:{}}},'motor'],[{ride:true,b:2,fleet:{2:{}}},'araba'],[{x:20,park:{x:-2,z:0,a:0,car:true},b:2,fleet:{2:{}}},'park']]){
 const n=mk({x:-2,z:0,a:0,...o});let min=99;const T=86395;let t=T; // crosses midnight later
 let c0=qh(4,t)[1];n.z=c0+30;if(n.park)n.park.z=n.z;const tz=n.z;
 for(let i=0;i<60*20;i++){t=70+i/60;if(i==0){const z=qh(4,t)[1];n.z=z+30;if(n.park)n.park.z=n.z}nu(n,[0,0,0],[],t);const c=qh(4,t),q=n.park||n;min=Math.min(min,Math.hypot(c[0]-q.x,c[1]-q.z))}
 const z1=qh(4,t)[1];if(n.park)delete n.park;else n.x=20;for(let i=0;i<180;i++){t+=1/60;nu(n,[0,0,0],[],t)}
 console.log(name,'min mesafe',min.toFixed(2),'yol açılınca ilerledi',(qh(4,t)[1]-z1).toFixed(1));}
const n=mk({x:5.32,z:0});let t=0,min=99;for(let i=0;i<60*200;i++){t=i/60;nu(n,[0,0,0],[],t);for(let k=9;k<14;k++){const w=$h(k,t);min=Math.min(min,Math.hypot(w[0]-n.x,w[1]-n.z))}}console.log('yaya kaldırımda min',min.toFixed(2));
