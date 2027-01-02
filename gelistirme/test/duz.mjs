// Gizli bölüm: işarete dümdüz yürüyen, tepkisi geç oyuncu. node duz.mjs
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now()),S=await import('../src/story.js');const {step,newPlayer,CREWS}=R,D=S.SPOT.defter,C=CREWS[5];
console.log('tayfa',C.x,C.z,'defter',D.x,D.z);let clk=0;
const run=(route,lag,f,seed)=>{const n={...newPlayer(),xp:5,style:14,x:-60.6,z:-29.7,a:-1.57,cash:1000,tale:{c:4,s:'defter',t:3,m:['murat1','murat2','kubra1','kubra2'],p:15,f:{fark:f},o:{},a:{}},kp:{...S.SPOT.kose,wait:true}};S.resetTale(n);S.taleEvents();n.x=-60.6;n.z=-29.7;const eye=[],why={};let t=0,caught=0,side=0,jam=0,w=0;
 while(t<90*60&&S.taleOf(n).s==='defter'){eye.push(S.guardLooks());const stop=eye[Math.max(0,eye.length-1-lag)];const [x,z]=route[w]||route.at(-1);if(Math.hypot(n.x-x,n.z-z)<.7&&w<route.length-1)w++;const px=n.x,pz=n.z,b=S.watchOf(n);step(n,stop?[0,0,0,0]:[0,1,0,(S.toward(n,{x,z})+(side>0?1.3:0))/Math.PI],[],43200+seed*17+(clk+=1/60));S.stepTale(n,false);const u=S.watchOf(n)-b;if(u>0){const k=Math.hypot(n.x-C.x,n.z-C.z)<2.9?'dibinde':S.guardLooks()?'göz':'başka';why[k]=(why[k]||0)+u}
  side=side>0?side-1:!stop&&Math.hypot(n.x-px,n.z-pz)<.004&&++jam>20?(jam=0,50):0;for(const e of S.taleEvents())if(e.k==='kes'){caught++;e.fn();w=0;eye.length=0}if(S.taleAct(n)?.act==='defter')S.taleDo(n,'defter');t++}
 return (S.taleOf(n).s==='kac'?'aldı ':'ALAMADI ')+(t/60).toFixed(0)+'sn yak '+caught+' '+Object.entries(why).map(([k,v])=>k+':'+v.toFixed(1)).join(' ')};
for(const [nm,r] of [['dümdüz',[[D.x,D.z]]],['batıya',[[-75.2,-29.7],[D.x,D.z]]],['duvar dibi',[[-63,-32.2],[-70,-32.1],[D.x,D.z]]]])for(const lag of [12,24,45])console.log(nm,'tepki',(lag/60).toFixed(2)+'sn',[0,1,2,3].map(s=>run(r,lag,0,s)).join(' | '));
