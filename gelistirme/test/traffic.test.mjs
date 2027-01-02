import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {step,newPlayer,walkerAt,trafficAt,lightAt,CARS,WALKERS,delays,blocked,hitPost,events}=R;
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const n=newPlayer();n.x=80;n.z=80;n.x=61;n.z=95;const still=[0,0,0,0];let t=43200;
let crash=0,foot=0,red=0,inside=0,moved=Array(CARS.length).fill(0),last=null,minfoot=9,standing=0,ticks=0;
const half=(i)=>CARS[i][0]==='z'?[.9,2.1]:[2.1,.9];
for(let k=0;k<60*240;k++){t+=1/60;step(n,still,[],t);if(k%6)continue;ticks++;const c=CARS.map((_,i)=>[...trafficAt(i,t)]);const w=Array.from({length:WALKERS},(_,i)=>walkerAt(i,t));
 for(let i=0;i<c.length;i++){for(let j=i+1;j<c.length;j++){const [a,b]=half(i),[p,q]=half(j);if(Math.abs(c[i][0]-c[j][0])<a+p&&Math.abs(c[i][1]-c[j][1])<b+q)crash++}
  const [a,b]=half(i);for(const [x,z] of w){const gx=Math.abs(x-c[i][0])-a,gz=Math.abs(z-c[i][1])-b;if(gx<.25&&gz<.25)foot++;minfoot=Math.min(minfoot,Math.max(gx,gz))}
  if(last){const d=Math.hypot(c[i][0]-last[i][0],c[i][1]-last[i][1]);if(d<5)moved[i]+=d;else standing++;
   if((CARS[i][4]||0)>2e3||CARS[i][1]>2e3)continue;/* otobanda ve Yenişehir'de ışık yok */const ax=CARS[i][0],u=(ax==='z'?c[i][1]:c[i][0])*c[i][2],pu=(ax==='z'?last[i][1]:last[i][0])*c[i][2];if(lightAt(t)[ax]===2)for(const r of[-54,0,54])if(pu<r-8.6&&u>=r-8.6)red++}}
 for(const [x,z] of w)if(blocked(x,z,.1))inside++;last=c}
T('kavşakta araçlar çarpışmaz',crash===0,crash);T('araç yayaya değmez',foot===0,foot+' · en yakın '+minfoot.toFixed(2)+' m');T('kırmızıda geçen araç yok',red===0,red);T('yayalar binaya girmez',inside===0,inside);T('bütün araçlar yol alır',Math.min(...moved)>400,'4 dk’da en az '+Math.min(...moved).toFixed(0)+' m');
// blocking a car: it stops, honks, and the driver speaks
{events.length=0;const p=newPlayer();const [x,z,d]=trafficAt(4,t);p.x=x;p.z=z+d*14;let horn=0,gap=99;for(let k=0;k<2600;k++){t+=1/60;step(p,still,[],t);const [a,b]=trafficAt(4,t);if(Math.abs(a-p.x)<1&&Math.abs(b-p.z)<30)gap=Math.min(gap,Math.abs(b-p.z)-2.1);horn+=events.filter(e=>e.k==='horn').length;events.length=0}T('önü kesilen araç durur ve korna çalar',horn>0&&gap>.4,'korna '+horn+', boşluk '+gap.toFixed(2)+' m, söz '+R.chat.has('car4'))}
console.log(ok+' geçti, '+bad+' kaldı');
