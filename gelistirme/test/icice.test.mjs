// Arkadaşın aracı trafik aracının içine denk gelirse trafik geri çekilir, iç içe kalmaz
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {step,newPlayer,trafficAt,CARS}=R;
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const n=newPlayer();n.ride=false;n.x=61;n.z=95;let t=43200;const run=(P,s,f)=>{for(let k=0;k<s*60;k++){t+=1/60;step(n,[0,0,0,0],P,t);f?.(k)}};run([],8);
const boxes=i=>CARS[i][3]==='dolmus'?2.72:CARS[i][3]==='tanker'?5.1:2.08;
let straight=0;
for(const [ad,list] of [['otoban',CARS.map((c,i)=>i).filter(i=>CARS[i][6])],['mahalle',CARS.map((c,i)=>i).filter(i=>!CARS[i][6])]]){let worst=9,teleport=0,done=0,gone=0;
 for(const i of list.filter((_,k)=>k%4===0)){for(let w=0;w<20;w++){const [,z,,]=trafficAt(i,t),a0=[...trafficAt(i,t)];run([],.5);const a1=trafficAt(i,t);if(Math.hypot(a1[0]-a0[0],a1[1]-a0[1])>1.5&&Math.abs(Math.sin(2*a1[3]))<.6)break}
  const q=[...trafficAt(i,t)],s=Math.sin(q[3]),c=-Math.cos(q[3]);const d=boxes(i)+1; // bizim aracın 1 m kadarı öndekinin içinde
  const p=Object.assign(newPlayer(),{tag:'f',ride:false,b:16,x:q[0]+s*d+c*3,z:q[1]+c*d+s*3,park:{x:q[0]+s*d,z:q[1]+c*d,a:q[3],car:true}});p.x=0;p.z=5000;
  let last=q;run([p],5,()=>{const r=[...trafficAt(i,t)];teleport=Math.max(teleport,Math.hypot(r[0]-last[0],r[1]-last[1]));last=r});
  const r=trafficAt(i,t),gap=(p.park.x-r[0])*s+(p.park.z-r[1])*c-boxes(i)-2.18;worst=Math.min(worst,gap);done++;
  const b=[...r];run([],4);const e=trafficAt(i,t);Math.hypot(e[0]-b[0],e[1]-b[1])>4&&gone++}
 T(ad+': iç içe kalmaz',worst>-.15,done+' araç, en az aralık '+worst.toFixed(2)+' m');T(ad+': ışınlanmaz',teleport<.6,teleport.toFixed(2)+' m/kare');T(ad+': yol açılınca gider',gone>=done*.6,gone+'/'+done)}
console.log(ok+' geçti, '+bad+' kaldı');process.exit(bad?1:0);
