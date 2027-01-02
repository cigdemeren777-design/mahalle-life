// eller boştayken yol: otobanda ve mahallede yalnızca gaz; kumsal ve orman zemini
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {step,newPlayer,VEHICLES}=R;const M=await import('../src/map.js');
const mk=(o)=>({...newPlayer(),xp:3,fleet:Object.fromEntries(VEHICLES.map((v,i)=>[i,{color:v.color,kit:false}])),...o});
const {WAY,wayX,wayBend,QUAY,WOODS}=M;
for(const b of [1,9,16]){const n=mk({b,ride:true,x:wayX(WAY.z0+60)+5,z:WAY.z0+60,a:Math.PI-Math.atan(wayBend(WAY.z0+60)),v:20});let en=0,son=0,s=0;for(let k=0;k<60*60&&n.z<WAY.z1-80;k++){step(n,[0,1,0],[],null);n.hp=100;const o=(n.x-wayX(n.z))-5;en=Math.max(en,Math.abs(o));son=o;s=k/60}
 console.log('otoban',VEHICLES[b].name,'süre',s.toFixed(0)+'sn','hız',Math.round(n.v*3.6),'şeritten en çok',en.toFixed(1)+'m','sonda',son.toFixed(1)+'m')}
for(const b of [1,16]){for(const e of [2,4,6,10]){const n=mk({b,ride:true,x:wayX(WAY.z0+300)+3,z:WAY.z0+300,a:Math.PI-Math.atan(wayBend(WAY.z0+300))+e/57.3,v:33});for(let k=0;k<180;k++)step(n,[0,.5,0],[],null);console.log('  ',VEHICLES[b].name,'yoldan',e+'° sapık bırakınca 3 sn sonra',((n.a-Math.PI+Math.atan(wayBend(n.z)))*57.3).toFixed(1)+'°')}}
for(const b of [1,4,9,2,8,16]){const o=[];for(const [ad,x,z,a] of [['asfalt',-120,1350,Math.PI/2],['kumsal',-60,QUAY+6,Math.PI/2],['orman',M.HILLS.x0+200,WOODS+120,Math.PI/2]]){const r=M.roughAt(x,z);const n=mk({b,ride:true,x,z,a,v:0});let en=0;for(let k=0;k<300;k++){step(n,[0,1,0],[],null);n.hp=100;n.x=x;n.z=z;n.a=a;en=Math.max(en,n.v)}o.push(ad+' (gevşek '+r.toFixed(1)+') 5 sn: '+Math.round(en*3.6))}console.log(VEHICLES[b].name.padEnd(14),o.join(' | '))}
