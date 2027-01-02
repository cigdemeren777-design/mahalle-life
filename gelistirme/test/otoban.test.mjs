// Otoban, tesis, Yenişehir: sürüş, trafik, sınırlar, işler, yol tarifi
import * as R from './rules.mjs';
import * as M from '../src/map.js';import * as Y from '../src/yeni.js';import {findRoute,roadLength} from '../src/route.js';import {BRANCHES} from '../src/tune.js';
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const P=()=>Object.assign(R.newPlayer(),{cash:5000,b:15,ride:true,fleet:{1:{color:'#b32028'},15:{color:'#c8202a'}}});
// 1. dış şeritten değil, orta şeritten Yenişehir'e sür
for(const [dir,z0,z1] of [[1,1440,4040],[-1,4030,1420]]){
 const n=P();n.x=M.wayX(z0)-dir*6.75;n.z=z0;n.a=dir>0?Math.PI:0;let t=+(process.env.BAS||0),top=0,hit=0,last=0,k=0;
 for(;k<60*90&&(dir>0?n.z<z1:n.z>z1);k++){t+=1/60;const see=n.z+dir*Math.max(14,Math.abs(n.v)*.7);const L=[3.05,6.75,10.4],gap=L.map(()=>200);n.ln??=1;
  for(let i=0;i<R.CARS.length;i++)if(R.CARS[i][6]){const q=R.trafficAt(i,t);const d=(q[1]-n.z)*dir,o=(M.wayX(q[1])-q[0])*dir;L.forEach((l,k)=>{if(d>-11&&d<200&&Math.abs(o-l)<2.4)gap[k]=Math.min(gap[k],d<11?0:d)})}
  if(gap[n.ln]<(+process.env.ESIK||130)){const best=[n.ln-1,n.ln+1].filter(k=>k>=0&&k<3).sort((a,b)=>gap[b]-gap[a])[0];if(gap[best]>gap[n.ln]+15)n.ln=best}const lane=L[n.ln];
  const want=Math.atan2(M.wayX(see)-dir*lane-n.x,-(see-n.z));let d=want-n.a;d-=2*Math.PI*Math.round(d/2/Math.PI);
  R.step(n,[Math.max(-1,Math.min(1,d*(+process.env.KAZ||5))),1,0],[],t);top=Math.max(top,n.v*3.6);if(last-n.v>3){hit++;process.env.YAZ&&console.log('  çarpma z',n.z.toFixed(0),'şerit',n.ln,'yan',((M.wayX(n.z)-n.x)*dir).toFixed(1),'hız',(last*3.6).toFixed(0),'→',(n.v*3.6).toFixed(0),'boşluk',gap.map(v=>v.toFixed(0)).join())}last=n.v}
 T((dir>0?'gidiş':'dönüş')+' 2,6 km',dir>0?n.z>=z1:n.z<=z1,(k/60).toFixed(0)+' sn, en çok '+top.toFixed(0)+' km/sa, '+hit+' çarpma');T('225 km/sa görülür',top>222);T('çarpmadan gidilir',hit===0,hit)}
// 2. trafik seyrek, yolun içinde, birbirine girmiyor
{let dmin=1e9,off=0,vmin=1e9,vmax=0;const idx=R.CARS.map((c,i)=>i).filter(i=>R.CARS[i][6]);for(let t=0;t<400;t+=1){const q=idx.map(i=>[...R.trafficAt(i,t)]),r=idx.map(i=>[...R.trafficAt(i,t+.1)]);
 q.forEach((a,i)=>{off=Math.max(off,Math.abs(a[0]-M.wayX(a[1])));const v=Math.hypot(r[i][0]-a[0],r[i][1]-a[1])*36;if(a[1]>1520&&a[1]<3960){vmin=Math.min(vmin,v);vmax=Math.max(vmax,v)}q.forEach((b,j)=>j>i&&(dmin=Math.min(dmin,Math.hypot(a[0]-b[0],a[1]-b[1]))))})}
 T('otobanda '+idx.length+' araç',idx.length===30);T('araçlar yolun içinde',off<11.5,off.toFixed(1));T('88 km/sa giderler',vmin>80&&vmax<95,vmin.toFixed(0)+'–'+vmax.toFixed(0));T('birbirine girmezler',dmin>3.4,dmin.toFixed(1))}
// 3. önünde duran oyuncuyu ezmez
{const n=P();n.ride=false;let t=50,i=R.CARS.findIndex(c=>c[6])+1,min=1e9;R.step(n,[0,0,0,0],[],t);const q=[...R.trafficAt(i,t)];if(process.env.D)console.log(q);n.z=q[1]+(Math.cos(q[3])<0?120:-120);n.x=M.wayX(n.z)+(q[0]-M.wayX(q[1]));n.a=0;for(let k=0;k<60*12;k++){t+=1/60;R.step(n,[0,0,0,0],[],t);const c=R.trafficAt(i,t);min=Math.min(min,Math.hypot(c[0]-n.x,c[1]-n.z));if(process.env.D&&k%60===0)console.log(c.map(v=>v.toFixed(1)).join(),n.x.toFixed(1),n.z.toFixed(1))}T('önünde duranı ezmez',min>1.9&&!(n.life<100),min.toFixed(1)+' m')}
// 4. sınırlar: koridordan, tesisten, şehirden çıkılmaz; orta duvardan geçilmez
{let bad2=[];const go=(x,z,a,ticks=500)=>{const n=P();n.ride=false;Object.assign(n,{x,z,a});for(let k=0;k<ticks;k++)R.step(n,[0,1,1,a/Math.PI],[],null);return n};
 for(const [x,z] of [[-5,1600],[M.wayX(2000)+6,2000],[-70,2700],[-20,2700],[M.wayX(3500)+5,3500],[0,4030],[-108,4200],[100,4270],[0,1395]])for(let a=0;a<6.2;a+=Math.PI/4){const n=go(x,z,a);if(M.outside(n.x,n.z)>-.2)bad2.push([x,z,a.toFixed(1),n.x.toFixed(1),n.z.toFixed(1)].join())}
 T('sınırdan çıkılmaz',!bad2.length,bad2.slice(0,3).join(' | '));
 T('orta duvar geçilmez',M.outside(M.wayX(2000),2000)>0&&M.outside(M.wayX(2700),2700)<-5)}
// 5. işler
{for(const s of Y.NEW_STOPS){const n=P();n.ride=s.act==='wash';n.x=s.x;n.z=s.z;n.food=20;n.life=60;const free=!R.blocked(n.x,n.z,.3);T(s.name+' ulaşılır',free&&R.ACTS[R.nearStop(n)]?.name===s.name);if(s.act&&s.act!=='taxi'){const m=R.act(n,s.act,[]);T(s.name+' iş yapar',!!m&&!/yetersiz/.test(m),m)}}
 for(const b of BRANCHES.slice(5)){T(b.name+' içi boş',!R.blocked(b.x,b.z,.45)&&M.outside(b.x,b.z)<-1)}}
// 6. yol tarifi
{const l=roadLength(8.5,9,-11,4110);T('mahalleden Yenişehir’e yol',l>4000&&l<6500,Math.round(l)+' m');const q=findRoute(0,1500,5,2728);T('tesise sapar',q.some(p=>Math.abs(p[1]-2700)<2&&Math.abs(p[0]-M.wayX(2700))<2));
 const c=findRoute(-100,4104,100,4212);T('şehirde yol ızgarada',c.every(p=>M.outside(p[0],p[1])<0),c.length)}
// 7. ağaç ve direkler kapı, yol önünde değil
{const w=[];for(const x of M.NEW_XS)for(let z=4050;z<4266;z+=2)for(const d of[-2.6,2.6])R.blocked(x+d,z,.9)&&w.push([x+d,z]);for(const z of M.NEW_ROADS)for(let x=-108;x<108;x+=2)for(const d of[-2.6,2.6])R.blocked(x,z+d,.9)&&w.push([x,z+d]);T('şehrin yolları açık',!w.length,w.slice(0,4).join(' '))}
console.log(ok+' geçti, '+bad+' kaldı');
