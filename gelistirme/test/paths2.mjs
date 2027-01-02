import './build.mjs';
const {hitPost,blocked,walkerAt,WALKERS,validSave,newPlayer}=await import('./rules.mjs?'+Date.now());
let bad=0,jump=0;for(let i=9;i<WALKERS;i++){let p=null,w=new Set;for(let t=0;t<200;t+=1/30){const [x,z,d,v,a]=walkerAt(i,t);if(hitPost(x,z,.24)||blocked(x,z,.24))w.add(x.toFixed(0)+'/'+z.toFixed(0));if(p&&Math.hypot(x-p[0],z-p[1])>.09)jump++;p=[x,z]}if(w.size){bad++;console.log(i,[...w].slice(0,8).join(' '))}}
console.log(bad?'FAIL':'PASS','yayalar ağaç/direk/masa/araba içinden geçmez',bad,'· sıçrama',jump,'· yeni oyuncu geçerli',validSave(newPlayer()));
