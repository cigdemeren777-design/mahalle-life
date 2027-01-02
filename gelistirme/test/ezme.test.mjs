// Araç hiçbir koşulda oyuncunun içinde kalmaz: dururken, yürürken, koşarken, motorda, takılma ve çevrim içi düzeltmede.
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {step,newPlayer,trafficAt,CARS,delays,boxGap,CAR_BODY,VAN_BODY,events,holdTraffic,VEHICLES,chat}=R;
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const body=i=>CARS[i][3]==='dolmus'?VAN_BODY:CAR_BODY;
const gap=(n,t)=>{let g=99;for(let i=0;i<CARS.length;i++){const[x,z,,a]=trafficAt(i,t);if(Math.abs(x-n.x)>8||Math.abs(z-n.z)>8)continue;g=Math.min(g,boxGap(n.x,n.z,x,z,a,body(i))[0])}for(const c of n.law?.cars||[])g=Math.min(g,boxGap(n.x,n.z,c.x,c.z,c.a,CAR_BODY)[0]);return g};
// senaryo: arabanın önüne rastgele çıkar, rastgele yürür; bazen kare takılır
function run(name,{lag=0,fix=0,ride=false,secs=60,tries=14,still=false,run=0}){let worst=9,inside=0,ticks=0,t=43200+rnd()*2000,longest=0;
 for(let k=0;k<tries;k++){const i=Math.floor(rnd()*CARS.length);const [x,z,d,a]=trafficAt(i,t);const off=still?(rnd()-.5)*2.6:(rnd()-.5)*9,dist=5+rnd()*14;
  const n={...newPlayer(),xp:3,fleet:{1:{color:'#fff',kit:false}},b:1,ride};n.x=x+Math.sin(a)*dist+Math.cos(a)*off;n.z=z-Math.cos(a)*dist+Math.sin(a)*off;n.a=rnd()*6;if(R.blocked(n.x,n.z,.5)){k--;t+=1;for(let q=0;q<60;q++){step(newPlayer(),[0,0,0,0],[],t+q/60)}continue}
  let dir=rnd()*6,run=0;
  for(let q=0;q<secs*60/tries*3;q++){let dt=1/60;if(lag&&rnd()<lag)dt=.05+rnd()*1.6;t+=dt;
   if(fix&&q%6===0)for(let c=0;c<CARS.length;c++)if(rnd()<.3)delays.fix.c[c]=(rnd()-.5)*fix;
   if(q%50===0)dir=rnd()*6.28;
   const inp=still?(ride?[0,0,0]:[0,0,0,0]):ride?[Math.sin(q/40),rnd()<.9?.6:-1,0]:[Math.sin(dir),Math.cos(dir),q%200<100?1:0,0];
   step(n,inp,[],t);events.length=0;ticks++;const g=gap(n,t);worst=Math.min(worst,g);if(g<0){inside++;run++;longest=Math.max(longest,run)}else run=0}}
 T(name,longest<=6,'en derin '+(worst*100).toFixed(0)+' cm · içeride en uzun '+longest+' adım / '+ticks)}
run('önünde duran yayaya girmez',{still:true});
run('önünde duran motora girmez',{still:true,ride:true});
run('çevresinde yürüyüp koşan yayaya girmez',{});
run('telefon takılsa da (kare atlasa da) yayaya girmez',{still:true,lag:.03});
run('takılırken yürüyen yayaya girmez',{lag:.03});
run('çevrim içi saat düzeltmesinde duran yayaya girmez',{still:true,fix:3});
run('çevrim içi saat düzeltmesinde yürüyen yayaya girmez',{fix:3,lag:.01});
run('motorla gezerken araba içinden geçmez',{ride:true});
// vuruşta görüntü donması: adım atılmaz ama saat ilerler
{let t=50000;const n=newPlayer();const[x,z,d,a]=trafficAt(6,t);n.x=x+Math.sin(a)*4;n.z=z-Math.cos(a)*4;let w=9;for(let k=0;k<900;k++){t+=k%12===0?.09:1/60;step(n,[0,0,0,0],[],t);w=Math.min(w,gap(n,t))}T('vuruş donmasında araba sürünmez',w>.2,(w*100).toFixed(0)+' cm')}
// arka plandan dönüş: 40 sn atlama
{let t=52000,w=9;for(let k=0;k<30;k++){const n=newPlayer();const[x,z,d,a]=trafficAt(k%CARS.length,t);n.x=x+Math.sin(a)*9;n.z=z-Math.cos(a)*9;if(R.blocked(n.x,n.z,.4)){t+=3;continue}step(n,[0,0,0,0],[],t);t+=40;for(let q=0;q<40;q++){step(n,[0,0,0,0],[],t);t+=1/60;q>12&&(w=Math.min(w,gap(n,t)))}}T('kırk saniye sonra dönünce araba üstümüzde değil',w>0,(w*100).toFixed(0)+' cm')}
// ekip arabası
{let t=60000,longest=0,run=0,worst=9;for(let k=0;k<6;k++){const n={...newPlayer(),x:k%2?2:-2,z:20+k*2.5};n.law={h:2,eta:1,lost:0,cuff:0,res:0,ko:0,cars:[],sent:0};for(let q=0;q<60*22;q++){t+=1/60;step(n,[0,q%3?0:.2,0,0],[],t);events.length=0;if(n.law.jail)break;const g=gap(n,t);worst=Math.min(worst,g);if(g<0){run++;longest=Math.max(longest,run)}else run=0}}T('ekip arabası oyuncuyu ezmez',longest<=6,(worst*100).toFixed(0)+' cm · '+longest)}
console.log(ok+' geçti, '+bad+' kaldı');
