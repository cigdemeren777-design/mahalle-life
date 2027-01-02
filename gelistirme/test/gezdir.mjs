// Nuri'yi gezdirme süresi, sürüş hızına göre
import './build.mjs';const R=await import('./rules.mjs?'+Date.now()),S=await import('../src/story.js'),C=await import('../src/script.js');
const k=Object.keys(C.MESSAGES),m=k.slice(0,k.indexOf('murat5'));
for(const hiz of [7,11,16,22,30]){const n={...R.newPlayer(),xp:5,style:14,x:4.6,z:72,a:0,cash:1000,fleet:{1:{color:'#b32028'}},b:1,kp:{x:3.5,z:73.5,a:0},tale:{c:6,s:'nuri',t:6,m,p:63,f:{yine:1}}};S.resetTale(n);S.taleEvents();S.taleDo(n,'araba');S.taleEvents().find(e=>e.k==='kes').fn();S.taleEvents();
 const way=[[0,54],[0,0],[-54,0],[-54,-54],[0,-54],[54,-54],[54,0],[54,54]];let w=0,t=0,red=0,tail=0;n.x=1.9;const said=[];
 while(S.taleOf(n).s==='gezdir'&&t<60*400){const [gx,gz]=way[w%8],dx=gx-n.x,dz=gz-n.z,l=Math.hypot(dx,dz);if(l<6)w++;n.a=Math.atan2(dx,-dz);n.v=hiz;n.x+=dx/l*Math.min(l,hiz/60);n.z+=dz/l*Math.min(l,hiz/60);n.ride=true;S.stepTale(n);for(const e of S.taleEvents())e.k==='söz'&&(said.push(e.who+e.i),e.who+e.i==='n207'&&(red=t));if(!tail&&S.taleRiders().find(q=>q.tag==='kasklı'))tail=t;t++}
 console.log(hiz*3.6|0,'km/sa · kırmızı',(red/60).toFixed(0),'sn · kasklı',(tail/60).toFixed(0),'sn · bitti',S.taleOf(n).s,(t/60).toFixed(0),'sn')}
