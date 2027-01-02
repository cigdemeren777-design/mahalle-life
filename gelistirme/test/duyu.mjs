// duyuların gerçek haritada denetimi (deneme betiği)
import * as R from './rules.mjs';
import * as S from '../src/senses.js';
R.setDark(false);
const n=R.newPlayer?.();
console.log('duvar',R.SOLIDS.length,'araba',R.PARKED.length);
// 1) rastgele çiftlerde: ışın ile örnekleme aynı şeyi mi söylüyor?
let fark=0,k=0; const rnd=()=>Math.random();
for(let i=0;i<4000;i++){const a={x:-150+300*rnd(),z:-150+300*rnd()},q=rnd()*6.283,d=4+rnd()*30,b={x:a.x+d*Math.sin(q),z:a.z-d*Math.cos(q)};
 if(R.blocked(a.x,a.z,.05)||R.blocked(b.x,b.z,.05))continue; k++;
 let acik=true; for(let s=.05;s<d;s+=.05){const x=a.x+(b.x-a.x)*s/d,z=a.z+(b.z-a.z)*s/d; for(const w of R.SOLIDS){const h=w[4]??10; if(h>2&&x>w[0]&&x<w[2]&&z>w[1]&&z<w[3]&&!(w[0]===8&&w[1]===8)){acik=false;break}} if(!acik)break}
 const c=S.cast(a.x,a.z,1.9,b.x,b.z,1.9), o=S.lastHit(); const duvar=c<1&&o.kind==='duvar', ardinda=c<1&&o.kind!=='duvar';
 if(ardinda)continue; if(duvar===acik){fark++; if(fark<6)console.log('fark',a,b,acik,c,o)}}
console.log('karşılaştırılan',k,'fark',fark);
// 2) araba: ayaktakinin başı görünür, çömelen görünmez
const c0=R.PARKED.find(c=>!R.blocked(c[0],c[1],3))||R.PARKED[0]; const [x,z,a]=c0; const yan={x:x+3*Math.cos(a),z:z+3*Math.sin(a)},ote={x:x-1.4*Math.cos(a),z:z-1.4*Math.sin(a)};
console.log('araba',c0,'baş',S.cast(yan.x,yan.z,1.62,ote.x,ote.z,1.66),'göğüs',S.cast(yan.x,yan.z,1.62,ote.x,ote.z,1.15),'çömelen',S.cast(yan.x,yan.z,1.62,ote.x,ote.z,.92));
// 3) siper bulma: her yerden siper aranır, bulunanların hepsi gerçekten gizliyor mu, varılabiliyor mu?
let bul=0,yok=0,t0=performance.now(),tur={},uz=0; const free=(x,z,r)=>!R.blocked(x,z,r)&&!R.hitPost(x,z,r);
for(let i=0;i<1500;i++){const a={x:-120+240*rnd(),z:-120+240*rnd()}; if(!free(a.x,a.z,.35))continue; const q=rnd()*6.283,d=8+rnd()*14,f={x:a.x+d*Math.sin(q),z:a.z-d*Math.cos(q)}; if(!free(f.x,f.z,.35)||!S.open(a,f))continue;
 const c=S.findCover(a,f,{free}); if(!c){yok++;continue} bul++; tur[c.kind+(c.low?' alçak':'')]=(tur[c.kind+(c.low?' alçak':'')]||0)+1; uz+=Math.hypot(c.x-a.x,c.z-a.z); if(!S.covers(c,f))console.log('GİZLEMİYOR',c)}
console.log('siper bulundu',bul,'yok',yok,tur,'ortalama uzaklık',(uz/bul).toFixed(1),'arama başına ms',((performance.now()-t0)/(bul+yok)).toFixed(3));
// 4) ışın hızı
t0=performance.now(); for(let i=0;i<100000;i++){S.cast(-100+i%200,(i*7)%200-100,1.6,-100+(i+20)%200,(i*7)%200-80,1.2)} console.log('100 bin ışın',(performance.now()-t0).toFixed(0),'ms');
