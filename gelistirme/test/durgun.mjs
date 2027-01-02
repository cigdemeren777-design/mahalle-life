// hangi araç durdu, önünde ne var?
const R=await import('./rules.mjs?'+Date.now());const {step,newPlayer,walkerAt,trafficAt,CARS,WALKERS}=R;
const n=newPlayer();n.x=61;n.z=95;const still=[0,0,0,0];let t=43200;const m=Array(CARS.length).fill(0);let last=null;const stop=Array(CARS.length).fill(0);
for(let k=0;k<60*240;k++){t+=1/60;step(n,still,[],t);if(k%6)continue;const c=CARS.map((_,i)=>[...trafficAt(i,t)]);if(last)for(let i=0;i<c.length;i++){const d=Math.hypot(c[i][0]-last[i][0],c[i][1]-last[i][1]);if(d<5)m[i]+=d;if(d<.001)stop[i]++}last=c}
m.forEach((v,i)=>{if(v<200){const c=last[i];const w=Array.from({length:WALKERS},(_,j)=>[j,...walkerAt(j,t)]).filter(q=>Math.hypot(q[1]-c[0],q[2]-c[1])<9).map(q=>q[0]+':'+q.slice(1,6).map(v=>+(+v).toFixed(2)));
const o=last.map((q,j)=>[j,...q]).filter(q=>q[0]!==i&&Math.hypot(q[1]-c[0],q[2]-c[1])<14).map(q=>q[0]+':'+q.slice(1,5).map(v=>+(+v).toFixed(2)));
console.log('araç',i,JSON.stringify(CARS[i]),'yol',v.toFixed(1),'yer',c.map(v=>+v.toFixed(2)).join(' '),'\n  yaya',w.join(' | '),'\n  araç',o.join(' | '))}});
