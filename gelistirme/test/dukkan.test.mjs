import './build.mjs';const R=await import('./rules.mjs?'+Date.now());const {act,newPlayer,step,PLACES,VEHICLES,validSave,HANDLING}=R;
const src=(await import('fs')).readFileSync('../src/game.js','utf8');console.log(src.match(/Önce Ada Motor[^\n]*/)?.[0]);
let bad=0;for(let i=3;i<8;i++){const n=newPlayer();n.x=5;n.z=-14;n.cash=5000;const c=n.cash;const m=['buy'+i,'b'+i,'al'+i].map(k=>{try{return act(n,k)}catch(e){return e.message}});console.log(i,JSON.stringify(VEHICLES[i]),m.join('|'),c-n.cash,!!n.fleet[i])}
