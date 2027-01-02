import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {step,newPlayer,events}=R;
// park etmiş arabaya, ağaca, direğe, duvara çarpan her araç geri gidip kurtulabiliyor mu
let bad=0,n0=0;
for(const b of [1,2])for(const [nm,x,z,a] of [['park araba',-58,-44,Math.PI],['park araba yandan',-54,-34.6,-Math.PI/2],['ağaç',-52,-42,Math.PI/2],['direk',-52,-45,Math.PI/2],['duvar',20,-4,0],['ışık direği',-52,-61,-Math.PI/2-.2],['karakol önü',56,-28,Math.PI/2-.2]]){
 const n={...newPlayer(),x,z,a,ride:true,b,xp:3,fleet:{1:{},2:{}}};let t=43200,hit=0;
 for(let k=0;k<60*4;k++){t+=1/60;const v=n.v;step(n,[0,1,0],[],t);if(v>2&&n.v===0){hit=1;break}}
 const hx=n.x,hz=n.z;for(let k=0;k<20;k++){t+=1/60;step(n,[0,0,0],[],t)}
 for(let k=0;k<60*3;k++){t+=1/60;step(n,[.6,-1,0],[],t)}
 const d=Math.hypot(n.x-hx,n.z-hz);n0++;const ok=!hit||d>1.5;ok||bad++;console.log(ok?'PASS':'FAIL',b===1?'CG ':'Efe',nm,hit?'çarptı':'çarpmadı',hx.toFixed(1),hz.toFixed(1),'geri',d.toFixed(1)+' m')}
console.log(bad+' kaldı / '+n0)
