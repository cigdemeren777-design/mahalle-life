const R=await import('./rules.mjs');const {step,newPlayer}=R;const n={...newPlayer(),xp:1,style:14,x:27,z:190,a:Math.PI};
for(let i=0;i<300;i++){step(n,[0,1,1,Math.PI],[],43200+i/60);if(i%30==0)console.log(i,n.x.toFixed(2),n.z.toFixed(2),n.v.toFixed(2),n.a.toFixed(2),n.st??'')}
