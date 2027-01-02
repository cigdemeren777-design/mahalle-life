// Zifir V6: son hız, hızlanma, fren, viraj, kayıt, taksi/hikâye sonrası geri gelme, arkadaş verisi
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {step,newPlayer,validSave,VEHICLES,HANDLING}=R;
const {isCar,ownable}=await import('../src/cast.js');const {giveBack,readLook}={...(await import('../src/tune.js'))};
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
T('araba sayılır',isCar(16)&&!isCar(15));T('taksi sahiplenilmez',!ownable(12)&&ownable(16)&&!ownable(17)&&!ownable(1.5));
T('en pahalı ve en hızlı',VEHICLES.every((v,i)=>i===16||v.price<VEHICLES[16].price&&v.max<=VEHICLES[16].max),VEHICLES[16].price+' ₺ '+Math.round(VEHICLES[16].max*3.6));
T('her aracın sürüşü tanımlı',HANDLING.length===VEHICLES.length,HANDLING.length);
const mk=(b,o={})=>({...newPlayer(),xp:3,fleet:{[b]:{color:VEHICLES[b].color,kit:false,...o}},b,ride:true,x:0,z:27,a:0});
const kosu=(b,o,nos)=>{const n=mk(b,o);let t=43200,t100=0;for(let i=0;i<60*60;i++){n.x=0;n.z=27;n.a=0;if(nos)n.nos=9;t+=1/60;step(n,[0,1,0],[],t);if(!t100&&n.v>=100/3.6)t100=(i+1)/60;n.food=100;n.hp=100}return[n.v*3.6,t100,n.gear]};
for(const b of [7,8,9,10,13,14,15,16]){const [v,s,g]=kosu(b);console.log('  ',VEHICLES[b].name,'son hız',v.toFixed(0),'0-100',s.toFixed(1),'sn vites',g);T(VEHICLES[b].name+' hızına çıkar',v*1.015>VEHICLES[b].max*3.6,v.toFixed(0));if(b===16)T('250’ye çıkar',v>246&&v<252,v.toFixed(1)),T('0-100 en çok 4 sn',s<4&&s>1.4,s),T('son vites',g===8,g)}
{const [v]=kosu(16,{mo:3,tu:1});T('modifiyeyle biraz artar',v>253&&v<268,v.toFixed(0))}
{const n=mk(16);n.v=100/3.6;let t=43200,yol=0;for(let i=0;i<400&&n.v>.05;i++){n.x=0;n.z=27;n.a=0;t+=1/60;step(n,[0,-1,0],[],t);yol+=n.v/60}T('100’den 20-35 m’de durur',yol>18&&yol<36,yol.toFixed(1))}
{const n=mk(16);n.x=3;const c=JSON.parse(JSON.stringify(n));T('kayıt geçerli',validSave(c));}
console.log(ok+' geçti, '+bad+' kaldı');process.exit(bad?1:0);
