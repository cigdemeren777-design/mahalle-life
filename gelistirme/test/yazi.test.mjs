// Yeni yerlerin büyük tabelaları caddeden, 40 dereceye kadar yandan da okunuyor mu? Ağaç tepeleri araya girmemeli.
import './build.mjs';
const {SITES}=await import('../src/places.js');const {TREES}=await import('./rules.mjs?'+Date.now());
const S={hastane:[9.34,5.05,19,-1,0,12.6],cami:[36.2,4.6,19,1,0,6.6],okul:[19,3.7,36.8,0,1,6.4],lunapark:[19,4.5,.46,0,-1,8],pazar:[19,4.2,.58,0,-1,7.2],dugun:[19,7.4,19.86,0,-1,11.4],benzinlik:[7.36,5.42,19,-1,0,13],zeytinlik:[37.3,1.5,21.6,1,0,3.4],koru:[.9,1.5,22,-1,0,2]};
let ok=0,bad=0;
for(const s of SITES){const [u,y,v,nx,nz,w]=S[s.id],X=s.at[0]+u,Z=s.at[1]+v;const trees=[...s.trees.map(([a,b,h])=>[s.at[0]+a,s.at[1]+b,h]),...TREES.map(t=>[...t,5])];const hide=new Map();let n=0,c=0;
 for(const D of [12,18,24,30])for(let a=-40;a<=40;a+=5)for(const o of [-.35,0,.35]){const r=a*Math.PI/180,dx=nx*Math.cos(r)-nz*Math.sin(r),dz=nx*Math.sin(r)+nz*Math.cos(r),px=X+dx*D,pz=Z+dz*D,tx=X-nz*w*o,tz=Z+nx*w*o;n++;
  for(const [x,z,h] of trees){const L=Math.hypot(tx-px,tz-pz),t=((x-px)*(tx-px)+(z-pz)*(tz-pz))/L/L;if(t<.04||t>.97)continue;const d=Math.hypot(px+(tx-px)*t-x,pz+(tz-pz)*t-z),yy=2.4+(y-2.4)*t,H=h*1.68;const crown=yy>H*.42&&yy<H*1.15&&d<H*.3,trunk=d<.3;if(crown||trunk){c++;const k=(x-s.at[0])+','+(z-s.at[1]);hide.set(k,(hide.get(k)||0)+1);break}}}
 const pass=c/n<.06;pass?ok++:bad++;console.log((pass?'PASS ':'FAIL ')+s.id+' yazısı · kapalı görüş %'+Math.round(100*c/n)+' '+[...hide].map(q=>q.join(':')).join(' | '))}
console.log(ok+' geçti, '+bad+' kaldı');
