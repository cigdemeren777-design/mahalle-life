// kaçışı gerçek sürüşle dener: node kacis.mjs <araç>
import fs from 'fs';
const R=await import('./rules.mjs'),S=await import('../src/story.js');const {step,newPlayer,VEHICLES,topSpeed}=R;
for(const b of process.argv.slice(2).map(Number))for(const start of [43200,43260]){
 const n={...newPlayer(),xp:2,style:14,x:0,z:4,a:0,ride:true,b,fleet:{[b]:{color:'#222'}},kp:{on:true},tale:{c:0,s:'atlat',t:0,m:['murat1'],o:{},a:{},f:{}}};S.resetTale();S.taleEvents();
 let t=start,i=0,back=0,hits=0,over=0,near=99,prev=0;const said=[];
 for(;i<60*150&&S.taleOf(n).s==='atlat';i++){t+=1/60;const q=S.taleAim(n),f=S.taleRiders().find(q=>q.tag==='kasklı');let d=Math.atan2(q.x-n.x,n.z-q.z)-n.a;d=Math.atan2(Math.sin(d),Math.cos(d));
  const top=topSpeed(n),want=Math.abs(d)>.5?6:Math.hypot(q.x-n.x,q.z-n.z)<22?9:top*.8;let g=n.v<want?1:n.v>want+2?-1:0,s=Math.max(-1,Math.min(1,d*2.2));
  if(back>0){back--;g=-1;s=-s}else if(Math.abs(n.v)<.4&&i>120&&++over>50){back=60;over=0;hits++;if(hits<9)console.log((i/60).toFixed(0)+'sn',n.x.toFixed(1),n.z.toFixed(1),n.a.toFixed(2),'hedef',q.x,q.z,'araba',Math.min(...R.CARS.map((_,c)=>{const [x,z]=R.trafficAt(c,t);return Math.hypot(x-n.x,z-n.z)})).toFixed(1),'kasklı',f?Math.hypot(f.x-n.x,f.z-n.z).toFixed(1):'')}
  step(n,[s,g,0],f?[f]:[],t);S.stepTale(n);for(const e of S.taleEvents())if(e.k==='söz')said.push(e.who+e.i);if(f)near=Math.min(near,Math.hypot(f.x-n.x,f.z-n.z));if(!n.ride)break}
 console.log(S.taleOf(n).s==='sahil'?'PASS':'FAIL',VEHICLES[b].name,'son hız',topSpeed(n).toFixed(0),'süre',(i/60).toFixed(0)+'sn','takılma',hits,'en yakın',near.toFixed(1)+'m',said.join(' '),S.taleOf(n).s,n.ride)}
