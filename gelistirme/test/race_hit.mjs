// Yarış parkurları gerçek sürüş kurallarıyla, trafik varken bitirilebiliyor mu? Süreler madalya sınırlarını belirler.
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now()),{RACES,newRace,stepRace,raceTime,medalFor,clock,cleanGhosts,ghostAt,gateOf}=await import('../src/race.js');
const {step,newPlayer,events,validSave}=R;const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function bot(i,b,skill,t0){const r=newRace(i),q=RACES[i],n={...newPlayer(),...q.start,ride:true,racing:true,b,xp:3,fleet:{1:{},2:{}}};let t=t0,stuck=0,back=0,way=0,held=0,hits=0,vv=0;
 // rota: yolun ortası; önünde araç varsa şerit değiştirir
 const pts=[];for(let l=0;l<q.laps;l++)for(let k=1;k<q.nodes.length;k++){const[a,c]=q.nodes[k-1],[d,e]=q.nodes[k],L=Math.hypot(d-a,e-c),x=(d-a)/L,z=(e-c)/L;for(let s=k===1&&l===0?14:4;s<=L-4;s+=2)pts.push([a+x*s,c+z*s,0,x,z])}
 for(let k=2;k<pts.length-3;k++){const a=Math.atan2(pts[k][0]-pts[k-2][0],pts[k][1]-pts[k-2][1]),d=Math.atan2(pts[k+3][0]-pts[k][0],pts[k+3][1]-pts[k][1]);pts[k][2]=Math.abs(wrap(d-a))>.5?1:0}
 const rad=b===2?1.1:.62;let j=0,off=0;for(let tick=0;tick<60*200;tick++){t+=1/60;let u=[0,0,0];if(!r.count){let best=1e9;for(let k=j;k<Math.min(pts.length,j+16);k++){const d=Math.hypot(pts[k][0]-n.x,pts[k][1]-n.z);if(d<best){best=d;j=k}}
   const [,,,dx,dz]=pts[Math.min(pts.length-1,j+3)],rx=-dz,rz=dx;
   if(held>0)held--;else if(tick%6===0){const cars=R.CARS.map((_,i)=>R.trafficAt(i,t));const free=o=>{let m=30;for(const[x,z,,h]of cars){const ux=x-n.x,uz=z-n.z,al=ux*dx+uz*dz,la=ux*rx+uz*rz-(o-((n.x-pts[j][0])*rx+(n.z-pts[j][1])*rz)),side=Math.abs(Math.sin(h)*dx-Math.cos(h)*dz)>.7;if(al>-3&&al<30&&Math.abs(la)<(side?.95:2.1)+rad+.25)m=Math.min(m,al)}for(let k=j;k<Math.min(pts.length,j+15);k++){const p=pts[k];if(R.hitPost(p[0]-p[4]*o,p[1]+p[3]*o,rad+.25)||R.blocked(p[0]-p[4]*o,p[1]+p[3]*o,rad+.1)){m=Math.min(m,(k-j)*2);break}}return m};
    let bo=off,bs=-1;for(const o of b===2?[1.7,-1.7,0]:[0,1.6,-1.6,2.4,-2.4]){const s=free(o)-Math.abs(o-off)*1.2-Math.abs(o)*.2;if(s>bs){bs=s;bo=o}}off=bo}
   const look=2+Math.round(Math.abs(n.v)*.2),p=pts[Math.min(pts.length-1,j+look)],a=Math.atan2(p[0]-p[4]*off-n.x,n.z-p[1]-p[3]*off),e=wrap(a-n.a);let turn=99;for(let k=j;k<Math.min(pts.length,j+34);k++)if(pts[k][2]){turn=(k-j)*2;break}
   const vmax=Math.min(40,Math.sqrt(skill.corner**2+2*skill.brake*Math.max(0,turn-4)));u=[Math.max(-1,Math.min(1,e*2.6)),n.v>vmax+.6?-1:n.v<vmax?1:0,0];
   if(back>0){back--;u=[back>64?0:(way%3===1?.8:way%3===2?-.8:0),back>84?0:-1,0];if(!back){j=Math.max(0,j-5);const l=b===2?[1.7,-1.7,0]:[0,2.4,-2.4];off=l[(l.indexOf(l.reduce((m,o)=>Math.abs(o-off)<Math.abs(m-off)?o:m))+1+way%2)%3];held=110}}else if(Math.abs(n.v)<.4){if(++stuck>20){back=90;stuck=0;way++}}else stuck=0}
  const v0=n.v;step(n,u,[],t);if(v0>4&&n.v===0){hits++;const near=R.CARS.map((_,q)=>R.trafficAt(q,t)).find(c=>Math.hypot(c[0]-n.x,c[1]-n.z)<4);const pk=R.PARKED.find(c=>Math.hypot(c[0]-n.x,c[1]-n.z)<4);console.log('HIT',i,b,Math.round(n.x/4)*4,Math.round(n.z/4)*4,near?'trafik':pk?'park':'sabit')}events.length=0;const s=stepRace(r,n);if(s==='done')return{t:raceTime(r),hits,r,n}}
 return{t:0,hits,gate:r.gate,x:n.x,z:n.z}}
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const only=process.argv[2];
for(let i=0;i<RACES.length;i++){if(only!=null&&+only!==i)continue;const f=[];for(const [nm,b,sk] of [['CG usta',1,{corner:13,brake:8}],['Efe usta',2,{corner:9.5,brake:6}],['CG acemi',1,{corner:6,brake:4}]]){const o=[43200,43290,43411,50000].map(t=>bot(i,b,sk,t));const g=o.filter(q=>q.t);f.push([nm,g.length,g.map(q=>clock(q.t)).join(' '),o.reduce((s,q)=>s+q.hits,0)]);if(!g.length)console.log('   takıldı',JSON.stringify(o.map(q=>[q.gate,q.x?.toFixed(0),q.z?.toFixed(0)])));if(nm==='CG acemi')T(RACES[i].name+' acemi sürüşle de bitiyor',g.length>=2,g.length+'/4');if(nm==='CG usta')T(RACES[i].name+' altın madalya alınabiliyor',g.some(q=>medalFor(i,q.t)===3),g.length?clock(Math.min(...g.map(q=>q.t)))+' < '+clock(RACES[i].medals[0]):'')}
 console.log(RACES[i].name,RACES[i].metres+' m','kapı',RACES[i].gates.length,'madalya',RACES[i].medals.map(clock).join(' / '));for(const q of f)console.log('   ',q[0],'biten',q[1]+'/4',q[2],'çarpma',q[3])}
T('geri sayım bitmeden süre işlemez',(()=>{const r=newRace(0),n={x:0,z:-27,a:0};for(let k=0;k<100;k++)stepRace(r,n);return r.t===0&&r.gate===0})());
T('sırası gelmeyen kapı sayılmaz',(()=>{const r=newRace(0);r.count=0;stepRace(r,{x:-54,z:-27,a:0});return r.gate===0})());
T('bozuk hayalet atılır',Object.keys(cleanGhosts({0:{t:5,p:[1,2,'x']},1:{t:'a'},2:null,9:{}})).length===0&&Object.keys(cleanGhosts('x')).length===0&&Object.keys(cleanGhosts(null)).length===0);
T('madalya sınırları',medalFor(0,1)===3&&medalFor(0,RACES[0].medals[0]+1)===2&&medalFor(0,RACES[0].medals[2]+1)===0);
T('hayalet yolu izler',(()=>{const g={t:100,p:[0,0,0,10,0,0,20,0,0,30,0,0],b:1};return Math.abs(ghostAt(g,15).x-15)<.01})());
console.log(ok+' geçti, '+bad+' kaldı');
