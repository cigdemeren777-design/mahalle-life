const R=await import('./rules.mjs');const {step,newPlayer,VEHICLES,topSpeed,engineState}=R;
for(let b=0;b<VEHICLES.length;b++)for(const kit of [false,true]){const n={...newPlayer(),ride:true,b,x:0,z:0,fleet:{[b]:{color:'#222',kit}},hp:100};let t=0,s=[],g=1,at=0,top=0,osc=0;
 for(;t<60*40;t++){n.x=0;n.z=20;n.a=0;n.hp=100;step(n,[0,1,0],[]);if(n.gear!==g){if(n.gear<g)osc++;s.push(n.gear+'@'+Math.round(n.v*3.6));g=n.gear}if(!at&&n.v*3.6>=99.5)at=t/60;top=Math.max(top,n.v)}
 console.log(VEHICLES[b].name.padEnd(14),kit?'kit':'   ','son',(top*3.6).toFixed(1),'0-100',at.toFixed(1),'geri vites',osc,s.join(' '))}
