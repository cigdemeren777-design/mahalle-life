import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {act,step,newPlayer,events,stars,hitPost,chat,KUBRA}=R;const still=[0,0,0,0],base=43200;
for(let u=0;u<4;u++){R.forget(newPlayer());const n=newPlayer();let boş=base+u*37;for(;;boş+=2){let ok=true;for(let q=boş;q<boş+7;q+=.5)for(let i=0;i<R.WALKERS;i++){const [x,z]=R.walkerAt(i,q);if(Math.hypot(x-KUBRA.x,z-KUBRA.z)<6)ok=false}if(ok)break}
const t={v:boş};n.x=KUBRA.x+1.5;n.z=KUBRA.z-2.2;for(let k=0;k<30;k++){t.v+=1/60;step(n,still,[],t.v)}
const yakin=R.people?R.people(n,t.v,5).map(p=>p.k+p.i+' '+Math.hypot(p.x-n.x,p.z-n.z).toFixed(1)+(p.idle?' idle':'')):'?';
const s=act(n,'selam');step(n,still,[],t.v);console.log(boş,'dönen',s,'yakın',yakin,'k0',JSON.stringify(chat.get('k0')),'mob',n.mob.map(m=>m.k+m.i+m.st),'el',n.wave,'chat',[...chat.keys()])}
