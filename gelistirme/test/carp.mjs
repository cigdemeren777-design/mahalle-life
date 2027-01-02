// çarpma: dik duvara çeşitli hızlarda; motorda fırlama, arabada geri sekme
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {step,newPlayer,VEHICLES,events}=R;
const mk=(o)=>({...newPlayer(),xp:3,fleet:Object.fromEntries(VEHICLES.map((v,i)=>[i,{color:v.color,kit:false}])),...o});
// duvarı bul: pistin güneyi
let duvar=null;for(let x=-100;x<60&&!duvar;x+=2){const n=mk({b:1,ride:true,x,z:1350,a:Math.PI,v:12});let t=43200;for(let k=0;k<200;k++){t+=1/60;const v=n.v;step(n,[0,.4,0],[],t);if(v>6&&n.v<=0){duvar=[x,n.z];break}}}
console.log('duvar',duvar);
for(const b of [1,9,15,2,8,16])for(const kmh of [20,40,70,100,160]){const n=mk({b,ride:true,x:duvar[0],z:duvar[1]-9,a:Math.PI,v:kmh/3.6});let t=43200,o=null;events.length=0;
 for(let k=0;k<300;k++){t+=1/60;const v=n.v;step(n,[0,k<60&&!o?1:0,0],[],t);if(!o&&v>2&&(n.v<=0||!n.ride))o={k,v:Math.round(v*3.6),geri:+n.v.toFixed(2),bin:n.ride,hp:Math.round(n.hp),olay:events.map(e=>e.k).join()}}
 console.log(VEHICLES[b].name.padEnd(14),String(kmh).padStart(3),JSON.stringify(o),'| 5 sn sonra',n.ride?'aracın üstünde':'yerde/ayakta','can',Math.round(n.hp),'uzaklık',n.park?Math.hypot(n.x-n.park.x,n.z-n.park.z).toFixed(1):'-',n.f?.down?'yatıyor':'')}

// otobanda önündeki araca arkadan: onun hızına iner, fırlamaz
{const {trafficAt,CARS}=R;let t=43200,say={};for(let i=0;i<CARS.length;i++){if(!CARS[i][6])continue;for(const b of [9,16]){let q=[...trafficAt(i,t)],w=[...trafficAt(i,t-.1)],hz=Math.hypot(q[0]-w[0],q[1]-w[1])*10;if(hz<8)continue;
 const n=mk({b,ride:true,x:q[0]-Math.sin(q[3])*12,z:q[1]+Math.cos(q[3])*12,a:q[3],v:hz+14});let u=t,o=null;events.length=0;for(let k=0;k<240;k++){u+=1/60;const v=n.v;step(n,[0,0,0],[],u);if(!o&&events.some(e=>e.k==='crash'))o='vurdu '+Math.round(v*3.6)+' → '+Math.round(n.v*3.6)+' (öndeki '+Math.round(hz*3.6)+')'}
 console.log('otoban',i,VEHICLES[b].name,o||'değmedi','4 sn sonra',n.ride?Math.round(n.v*3.6)+' km/sa':'düştü','can',Math.round(n.hp))}}}
