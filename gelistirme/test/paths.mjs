import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {hitPost,blocked,walkerAt,WALKERS}=R;
// şu anki yürüyüş çizgilerinde ağaç/direk/masa teması
let hits={};for(let i=0;i<WALKERS;i++){let n=0;for(let t=0;t<400;t+=.25){const [x,z]=walkerAt(i,43200+t);if(hitPost(x,z,.24,{x:x+50,z:z+50})||blocked(x,z,.2))n++}hits[i]=n}
console.log('temas eden örnek sayısı',JSON.stringify(hits));
// her çizgi için boş kaldırım hattı ara
for(const ax of ['z','x'])for(const base of [-54,0,54])for(const s of [-1,1]){const ok=[];for(let o=5.3;o<=7.6;o+=.1){let bad=0,where=[];for(let u=-47.5;u<=47.5;u+=.1){const c=base+s*o,[x,z]=ax==='z'?[c,u]:[u,c];if(hitPost(x,z,.27,{x:x+50,z:z+50})||blocked(x,z,.27)){bad++;const w=Math.round(u);where.at(-1)!==w&&where.push(w)}}if(bad===0)ok.push(o.toFixed(1));else if(o>5.95&&o<7.05&&Math.abs(o*10%2)<.01)ok.push('('+o.toFixed(1)+':'+where.slice(0,6).join('/')+')')}console.log(ax,base*1+'',s>0?'+':'-',ok.join(' '))}
