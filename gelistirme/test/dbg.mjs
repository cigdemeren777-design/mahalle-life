import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {act,step,newPlayer,chat,KUBRA,stars}=R;
let base=43200,b=base;for(;;b+=2){let ok=true;for(let q=b;q<b+7;q+=.5)for(let i=0;i<R.WALKERS;i++){const [x,z]=R.walkerAt(i,q);if(Math.hypot(x-KUBRA.x,z-KUBRA.z)<6)ok=false}if(ok)break}
const n=newPlayer();n.x=KUBRA.x+1.5;n.z=KUBRA.z-2.2;for(let k=0;k<30;k++){b+=1/60;step(n,[0,0,0,0],[],b)}
console.log(R.WALKERS,'boş',b,'style',n.style,'kgone',n.kgone,'kp',n.kp,JSON.stringify(chat.get('k0')));console.log(JSON.stringify(act(n,'selam')),JSON.stringify([...chat]),n.x,n.z,R.people?.(n,b,5).map(p=>[p.k,p.i,Math.hypot(p.x-n.x,p.z-n.z).toFixed(1)]).join(' '))
