// surus.mjs [ilk] [son]: her aracın sürüş karnesi. Kuralları ekransız çalıştırır, oyuncunun parmağını da taklit eder.
if(!process.env.TEKBUILD)await import('./build.mjs');
const R=await import('./rules.mjs?'+Date.now());const {step,newPlayer,VEHICLES,HANDLING,events}=R;
const km=3.6,ilk=+(process.argv[2]??0),son=+(process.argv[3]??VEHICLES.length-1);
const isCar=b=>[2,8,12,16].includes(b);
/** parmak: -1…1; oyundaki yumuşatmanın aynısı */
const {steerTo}=await import('../src/drive.js');
const parmak=(b)=>{let s=0;return(n,x)=>{s=steerTo(n,s,x);return Math.round(s*100)/100}};
const mk=b=>({...newPlayer(),xp:3,fleet:{[b]:{color:'#222'}},b,ride:true,x:0,z:27,a:0,hp:100});
let t=43200;const adim=(n,i,pin=true)=>{const a=[n.x,n.z];step(n,i,[],t+=1/60);events.length=0;n.hp=100;n.food=100;n.law&&(n.law.h=0);if(pin){n.x=0;n.z=27}return a};
const f=(x,k=1)=>x==null||!isFinite(x)?'–':x.toFixed(k);
for(let b=ilk;b<=son;b++){
 const V=VEHICLES[b],out=[];
 // hızlanma
 let n=mk(b),at={},d=0,top=0,pm=0,lift=0;for(let k=0;k<60*45;k++){adim(n,[0,1,0]);d+=n.v/60;top=Math.max(top,n.v);pm=Math.max(pm,n.pitch);for(const h of [50,60,100,150,200])if(!at[h]&&n.v*km>=h)at[h]=(k+1)/60;if(!at.top&&n.v>=V.max*.985)at.top=(k+1)/60;if(!at.d400&&d>=400)at.d400=(k+1)/60}
 out.push('0-50 '+f(at[50])+' 0-100 '+f(at[100])+' 0-200 '+f(at[200])+' 400m '+f(at.d400)+' son '+f(top*km,0)+' ('+f(at.top)+' sn)');
 // yarım gaz
 n=mk(b);let yarim=0;for(let k=0;k<60*40;k++){adim(n,[0,.4,0]);yarim=n.v}
 // fren
 const fren=v0=>{const n=mk(b);n.v=v0/km;n.gear=Math.max(1,HANDLING[b].ratios.length);let d=0,k=0,p=0;while(n.v>0&&k<1200){adim(n,[0,-1,0]);d+=n.v/60;p=Math.min(p,n.pitch);k++}return[d,k/60,p]};
 const f50=fren(50),f1=V.max*km>=100?fren(100):[NaN,NaN,0];
 // gaz kesme
 n=mk(b);n.v=Math.min(V.max,100/km);n.gear=Math.max(1,HANDLING[b].ratios.length);let k=0,ds=0;while(n.v>.1&&k<60*120){adim(n,[0,0,0]);ds+=n.v/60;k++}
 out.push('fren50 '+f(f50[0])+'m fren100 '+f(f1[0])+'m/'+f(f1[1])+'sn · boşta 100→0 '+f(k/60,0)+'sn '+f(ds,0)+'m · gaz %40 → '+f(yarim*km,0));
 // geri
 n=mk(b);for(let k=0;k<180;k++)adim(n,[0,-1,0]);out.push('geri '+f(-n.v*km,0));
 // dönüş: sabit hızda tam çevirme
 const don=(v)=>{const n=mk(b);n.v=v/km;n.gear=Math.max(1,HANDLING[b].ratios.length);const p=parmak(b);let y90=null;const L=[];for(let k=0;k<240;k++){n.v=v/km;adim(n,[p(n,1),0,0]);n.a=0;L.push(n.yaw)}const Y=L.at(-1);y90=L.findIndex(q=>q>=Y*.9)/60;return[v/km/Y,Y*v/km/9.81,y90,n.lean*57.3]};
 out.push('dönüş '+[20,40,60,100,150,200].filter(v=>v<=V.max*km+1).map(v=>{const q=don(v);return v+': r'+f(q[0],q[0]<20?1:0)+' '+f(q[1],2)+'g '+f(q[2],2)+'sn'+(isCar(b)?'':' yat'+f(Math.abs(q[3]),0)+'°')}).join(' | '));
 // kısa dokunuş (0,15 sn) ve 0,5 sn basış: bir saniye sonra yön ve yana kayma
 const dokun=(v,T)=>{const n=mk(b);n.v=v/km;n.gear=Math.max(1,HANDLING[b].ratios.length);const p=parmak(b);let X=0;for(let k=0;k<60;k++){n.v=v/km;const a=n.a;adim(n,[p(n,k<T*60?1:0),0,0]);X+=Math.sin(n.a-(n.slip||0))*v/km/60}return f(n.a*57.3,0)+'° '+f(X)+'m'};
 out.push('dokunuş 0,15sn '+[50,100,200].filter(v=>v<=V.max*km+1).map(v=>v+': '+dokun(v,.15)).join(' | ')+' · 0,5sn '+[50,100,200].filter(v=>v<=V.max*km+1).map(v=>v+': '+dokun(v,.5)).join(' | '));
 // tam gaz tam direksiyon: 60'tan başlayınca 2 sn sonra hız
 n=mk(b);n.v=60/km;n.gear=3;{const p=parmak(b);for(let k=0;k<120;k++)adim(n,[p(n,1),1,0]);out.push('virajda tam gaz 60 → '+f(n.v*km,0)+' (düzde '+(()=>{const m=mk(b);m.v=60/km;m.gear=3;for(let k=0;k<120;k++)adim(m,[0,1,0]);return f(m.v*km,0)})()+')')}
 if(isCar(b)){// el freni: 50 ve 80 km/sa'da 0,8 sn çek, sonra gaz
  for(const v of [50,80]){const n=mk(b),p=parmak(b);n.v=v/km;n.gear=3;let X=0,Z=0,ms=0,o=[];for(let k=0;k<150;k++){const e=k<48;adim(n,[p(n,1),e?0:1,e?1:0]);const w=n.a-(n.slip||0);X+=Math.sin(w)*n.v/60;Z+=Math.cos(w)*n.v/60;ms=Math.max(ms,n.slip||0);if(k===47||k===149)o.push(f(n.a*57.3,0)+'° hız '+f(n.v*km,0)+' kayma '+f(n.slip*57.3,0)+'° yer '+f(X)+','+f(Z))}out.push('el freni '+v+': en çok kayma '+f(ms*57.3,0)+'° · bırakırken '+o[0]+' · 2,5sn '+o[1])}
  const n=mk(b);let t0=0;for(let k=0;k<240;k++)adim(n,[1,0,1]);out.push('dururken spin: '+f(n.a/6.283)+' tur, hız '+f(n.v*km,0))}
 if(HANDLING[b].wheelie){n=mk(b);let L=0,kk=0;for(let k=0;k<300;k++){adim(n,[0,1,1]);if(n.lift>L){L=n.lift;kk=k}}out.push('ön kaldırma '+f(L*57.3,0)+'° '+f(kk/60)+'sn')}
 out.push('burun gaz '+f(pm*57.3,2)+'° fren '+f(f1[2]*57.3,2)+'°');
 console.log(b+' '+V.name+'\n   '+out.join('\n   '));
}
