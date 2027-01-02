import './build.mjs';
const R=await import('./rules.mjs?'+Date.now()),P=await import('../src/places.js');const {blocked,hitPost,PARKED,boxGap,CAR_BODY,ALLEYS,PLACES,LAMPS,fits}=R;
console.log(P.SITES.map(s=>s.id+' '+s.at+' gate '+s.gate).join(' | '));console.log('ALLEY0',ALLEYS[0]);
const free=(x,z,r=.4)=>!blocked(x,z,r)&&!hitPost(x,z,r);
const map=(x0,x1,z0,z1,s=.5)=>{for(let z=z0;z<=z1;z+=s){let l=z.toFixed(1).padStart(6)+' ';for(let x=x0;x<=x1;x+=s)l+=blocked(x,z,.3)?'#':hitPost(x,z,.3)?'o':'.';console.log(l)}};
console.log('Nuri aralığı ağzı x 0..12 z 62..84');map(-1,14,62,84);
console.log('Ada Motor önü x -1..12 z -34..-8');map(-1,14,-32,-6);
console.log('cami x -62..-46 z 72..92');map(-70,-46,70,92);
console.log('hastane',free(73.6,-81),'lunapark',free(-27,127));
