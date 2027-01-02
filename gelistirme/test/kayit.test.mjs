import './build.mjs';const R=await import('./rules.mjs?'+Date.now());const {act,newPlayer,step,validSave,VEHICLES}=R;let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const n=newPlayer();n.cash=20000;for(let i=0;i<8;i++){n.x=5;n.z=-14;const m=act(n,'buy'+i);const s=validSave(JSON.parse(JSON.stringify(n)));T('satın al ve kaydet '+VEHICLES[i].name,!!s,m)}
for(let i=0;i<8;i++){n.x=5;n.z=-14;act(n,'use'+i);const s=validSave(JSON.parse(JSON.stringify(n)));T('kullan '+i+' b='+n.b,!!s&&n.b===i)}
console.log(ok+' geçti, '+bad+' kaldı');
