// Ölüm, savrulma, giderken inme, hastanede uyanma, duvarın arkasındakinin vurulmaması
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {act,step,newPlayer,walkerAt,events,wanted,WALKERS,CREWS,blocked,hitPost,KUBRA,aimAt,HANDLING,VEHICLES,validSave,topSpeed}=R;
const S=await import('../src/street.js'),X=await import('../src/senses.js');
const arg=process.argv[2]||'';
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const still=[0,0,0,0],base=43200;const fin=(...v)=>v.every(Number.isFinite);
const fresh=()=>{R.forget(newPlayer());const n=newPlayer();n.cash=1000;n.food=100;return n};
const put=(n,i,t,gap=1.15)=>{const [x,z]=walkerAt(i,t);for(let k=0;k<16;k++){const a=k*Math.PI/8,nx=x-gap*Math.sin(a),nz=z+gap*Math.cos(a);if(!blocked(nx,nz)&&!hitPost(nx,nz,.42)){n.x=nx;n.z=nz;n.a=a;return true}}return false};
const look=(n,x,z,y=1.25)=>{let a=Math.atan2(x-n.x,n.z-z);for(let k=0;k<4;k++){const rx=n.x+.68*Math.cos(a)-2.3*Math.sin(a),rz=n.z+.68*Math.sin(a)+2.3*Math.cos(a);a=Math.atan2(x-rx,rz-z);const h=Math.hypot(x-rx,z-rz);n.f.ray={x:rx,y:1.72,z:rz,dx:Math.sin(a),dy:(y-1.72)/h,dz:-Math.cos(a)}}n.a=a;return a};
if(!arg||arg==='insan'){
 // savrulma: yönü vuruşun yönü, uzunluğu makul, duvara girmez
 for(const [what,arm,lo,hi] of [['yumruk','',.5,4],['bıçak','knife',.4,4],['mermi','pistol',.4,5]]){let N=0,wrong=0,inside=0,dead=0,min=99,max=0;for(let i=0;i<WALKERS;i++){const n=fresh(),t={v:base+i*7};step(n,still,[],t.v);if(!put(n,i,t.v,arm==='pistol'?6:1.1))continue;const [x,z,,,a]=walkerAt(i,t.v);const m=S.wake(n,{k:'w',i,x,z,a},'watch');m.hp=1;m.hit=25;if(arm)n[arm]=true;if(arm==='pistol'){n.f.ammo=6;look(n,x,z);if(aimAt(n,t.v)?.on!==m)continue}const dir=Math.atan2(x-n.x,n.z-z);let x0=x,z0=z;act(n,'vur');act(n,'vur0');let f=0;for(let k=0;k<200;k++){t.v+=1/60;const px=m.x,pz=m.z;if(arm)n[arm]=true;step(n,still,[],t.v);if(m.down&&!f){f=1;x0=px;z0=pz}if(blocked(m.x,m.z,.2)||!fin(m.x,m.z,m.vx,m.vz))inside++;if(f&&!m.vx&&!m.vz)break}if(!f)continue;N++;dead+=m.dead?1:0;const d=Math.hypot(m.x-x0,m.z-z0);min=Math.min(min,d);max=Math.max(max,d);if(d>.35&&Math.cos(Math.atan2(m.x-x0,z0-m.z)-dir)<.5)wrong++}
  T(what+': vuruşun yönüne savrulur',N>10&&wrong<=N*.12&&!inside&&min>=lo*.08&&max<=hi,N+' kişi, '+min.toFixed(1)+'–'+max.toFixed(1)+' m, ters '+wrong+', duvarda '+inside);T(what+(arm?' öldürür':' öldürmez'),arm?dead===N:dead===0,dead+'/'+N)}
 // ölü kalkmaz, görülmüyorken kalkar gider; ölü sıradan söz söylemez
 {const n=fresh(),t={v:base};step(n,still,[],t.v);put(n,9,t.v);const [x,z,,,a]=walkerAt(9,t.v);const m=S.wake(n,{k:'w',i:9,x,z,a},'watch');m.hp=1;m.hit=25;n.knife=true;act(n,'vur');for(let k=0;k<40;k++){t.v+=1/60;step(n,still,[],t.v)}S.world().onScreen=()=>true;let said=0;for(let k=0;k<60*60;k++){t.v+=1/60;n.life=100;n.law.h=n.law.eta=0;step(n,still,[],t.v);if(m.sayT>0)said++}T('ölü göz önündeyken kaybolmaz, kalkmaz, konuşmaz',m.dead&&m.down>=300&&n.mob.includes(m)&&!said,'kalan '+m.down);S.world().onScreen=()=>false;for(let k=0;k<120;k++){t.v+=1/60;step(n,still,[],t.v)}T('kimse bakmıyorken kaldırılır',!n.mob.includes(m))}
 // hızla çarpan araç öldürür ve uzağa savurur
 for(const [v,die] of [[5,false],[9,false],[13,true],[24,true],[38,true]]){let N=0,dead=0,far=0;for(let i=0;i<WALKERS;i+=3){const n=fresh(),t={v:base+i*7};step(n,still,[],t.v);const [x,z,,,a]=walkerAt(i,t.v);if(blocked(x,z-4,.5)||blocked(x,z+3,.5)||blocked(x,z+1,.5))continue;n.b=1;n.fleet={1:{color:'#b32028',kit:true}};n.ride=true;n.x=x;n.z=z+3;n.a=0;n.v=v;const m=S.wake(n,{k:'w',i,x,z,a},'watch');m.hit=40;for(let k=0;k<90;k++){t.v+=1/60;if(!m.down)n.v=v;step(n,still,[],t.v)}if(!m.down)continue;N++;dead+=m.dead?1:0;far=Math.max(far,Math.hypot(m.x-x,m.z-z))}T((v*3.6|0)+' km/sa çarpma '+(die?'öldürür':'öldürmez'),N>2&&(die?dead===N:dead===0),N+' kişi, ölen '+dead+', en uzak '+far.toFixed(1)+' m')}
}
if(!arg||arg==='ben'){
 // canım bitince ölürüm, param gitmez, hastanede uyanırım
 for(const how of ['bıçaksız kavga','mermi','jop']){const n=fresh(),t={v:base};n.x=-17;n.z=21.6;events.length=0;step(n,still,[],t.v);const H=S.world().hospital;let dead=-1,woke=-1,fall=null,max=0;n.life=6;
  if(how==='bıçaksız kavga'){act(n,'vur')}
  else {n.x=2;n.z=20;step(n,still,[],t.v);/* arabadan inen polis yeri bilerek iner */n.law.spot={x:n.x,z:n.z,dx:0,dz:0,at:S.beat};const c=S.wake(n,{k:'p',i:4,x:2,z:how==='jop'?18.8:12,a:Math.PI},'cop');n.law.h=n.law.sent=1;n.law.cars=[{id:2,x:0,z:6,a:0,men:[0,1],crew:0,st:'come',t:0,ax:'z',c:0,s:6,v:0,dir:1,off:2}];c.car=2;if(how==='mermi')n.pistol=true}
  for(let k=0;k<60*80;k++){t.v+=1/60;if(how==='jop'&&dead<0&&k%20===0)n.law.res=300;if(how==='jop'&&!fall)n.life=Math.min(n.life,6);if(how==='mermi'&&dead<0){n.pistol=true;look(n,n.x,n.z-20,4)}step(n,still,[],t.v);for(const e of events.splice(0)){if(e.k==='fall'&&e.me)fall=e;if(e.k==='woke')woke=k}if(n.dead&&dead<0)dead=k;if(n.f?.down)max=Math.max(max,n.f.down);if(woke>0&&k>woke+140)break;if(how==='jop'&&fall&&n.law.jail)break;if(k>60*78)break}
  if(how==='jop')T('joplanan bayılır, ölmez',fall&&!fall.dead&&dead<0&&!n.dead,'yerde '+max+' adım');
  else T(how+': ölür, hastanede uyanır',dead>0&&fall?.dead&&Math.abs(woke-dead-230)<3&&Math.hypot(n.x-H.x,n.z-H.z)<.1&&n.life===100&&n.cash===1000&&!n.dead&&!n.f.down&&!n.pistol&&!wanted(n)&&n.deaths===1,[woke-dead,Math.hypot(n.x-H.x,n.z-H.z).toFixed(2),!!n.dead,n.f.down,!!n.pistol,wanted(n),n.deaths,fall?.dead].join('|')+' ölüm '+(dead/60).toFixed(1)+' sn, uyanma +'+((woke-dead)/60).toFixed(1)+' sn, can '+n.life+', para '+n.cash)}
 {const H=S.world().hospital;T('hastanenin önü boş',!blocked(H.x,H.z,.5)&&!hitPost(H.x,H.z,.45))}
 // ölüyken hiçbir iş yapılmaz; kaydedilirse sağlam açılır
 {const n=fresh(),t={v:base};n.x=2;n.z=20;step(n,still,[],t.v);n.life=0;n.dead={t:3};n.f.down=n.f.dd=600;n.f.dead=true;n.fleet={1:{color:'#b32028',kit:false}};n.b=1;n.park={x:2.5,z:20.5,a:0};T('ölüyken binilmez',act(n,'ride')===''&&!n.ride);T('ölüyken vurulmaz, yürünmez',act(n,'vur')===''&&!n.f.mt);const z0=n.z;for(let k=0;k<30;k++)step(n,[0,1,1,0],[],t.v+=1/60);T('ölüyken yer değişmez',Math.abs(n.z-z0)<.01);const q=JSON.parse(JSON.stringify(n));T('kayıt geçerli',!!validSave(q));S.forget(q);T('kayıttan canlı açılır',!q.dead&&!(q.life<=0),q.life)}
 // hikâyenin kavgasında ölünmez
 {const n=fresh(),t={v:base};n.x=CREWS[0].x+2;n.z=CREWS[0].z+2;step(n,still,[],t.v);S.brawl(n,0,0);n.life=5;let d=0,f=0;for(let k=0;k<1500&&!f;k++){step(n,still,[],t.v+=1/60);if(n.dead)d=1;if(n.f.down)f=1}T('hikâye kavgasında bayılınır',f&&!d)}
}
if(!arg||arg==='in'){
 // giderken inme: her araç, birkaç hız
 const VS=[3,8,15,25,38.8];
 for(const b of Object.keys(VEHICLES).map(Number)){const car=b===2||b===8||b===12||b===16,out=[];let fail='';for(const v of VS){const n=fresh(),t={v:base};n.b=b;n.fleet={[b]:{color:'#b32028',kit:false}};n.x=0;n.z=120;n.a=0;n.ride=true;events.length=0;step(n,still,[],t.v);const top=Math.min(v,topSpeed?topSpeed(n):v);n.v=top;n.mob=[];const l0=n.life??100,m=act(n,'ride'),lost=l0-n.life;if(n.ride||m!==''){fail+=' '+v+':'+(m||'inmedi');continue}
   const x0=n.x,z0=n.z;let rest=-1,up=-1,far=0,ins=0,slid=0,sc=0;const p0={...n.park};for(let k=0;k<900;k++){n.food=100;step(n,still,[],t.v+=1/60);sc+=events.filter(e=>e.k==='scrape').length;events.length=0;if(blocked(n.x,n.z,.25)||!fin(n.x,n.z,n.park.x,n.park.z,n.park.a))ins++;if(rest<0&&!n.f.px&&!n.f.pz)rest=k;if(up<0&&!n.f.down)up=k;if(up>0&&!n.park.v)break}
   far=Math.hypot(n.x-x0,n.z-z0);slid=Math.hypot(n.park.x-p0.x,n.park.z-p0.z);out.push((top*3.6|0)+'km:'+far.toFixed(0)+'m/'+slid.toFixed(0)+'m/'+(up/60).toFixed(1)+'sn/-'+lost);
   if(ins)fail+=' duvar'+ins;if(lost>8||lost<1)fail+=' can'+lost;if(up<0||up<rest)fail+=' kalkmadı';if(n.dead||!n.life)fail+=' öldü';if(!car&&!n.park.tip)fail+=' dik';if(car&&n.park.tip)fail+=' arabayattı';if(n.rolls!==1)fail+=' sayılmadı';if(far<(v>10?6:.5))fail+=' kısa'+far.toFixed(1);if(!car&&v>10&&!sc)fail+=' sürtünmesiz';
   // sonra yeniden binilir
   n.x=n.park.x+Math.cos(n.park.a)*(car?1.6:.9);n.z=n.park.z+Math.sin(n.park.a)*(car?1.6:.9);step(n,still,[],t.v+=1/60);const r=act(n,'ride');if(!n.ride)fail+=' binilmedi('+r+')';else if(n.park?.tip)fail+=' yanyatık'}
  T('giderken in · '+VEHICLES[b].name,!fail,out.join(' ')+(fail?' SORUN'+fail:''))}
 {const n=fresh(),t={v:base};n.b=1;n.fleet={1:{color:'#b32028',kit:false}};n.x=0;n.z=120;n.ride=true;n.v=12;n.kp={on:true};step(n,still,[],t.v);n.v=12;const m=act(n,'ride');T('Kübra yanındayken atlanmaz',n.ride&&/Kübra/.test(m),m);delete n.kp;n.racing=true;n.v=12;const q=act(n,'ride');T('yarışta atlanmaz',n.ride&&/dur/.test(q),q)}
 {// duvara doğru
  let ins=0,N=0,dmg=0;for(let k=0;k<40;k++){const n=fresh(),t={v:base+k*3};n.b=1;n.fleet={1:{color:'#b32028',kit:false}};n.x=(k%5-2)*54+(k%3-1)*2.5;n.z=((k*7)%5-2)*54+(k%7)*3;n.a=k*.7;n.ride=true;step(n,still,[],t.v);if(blocked(n.x,n.z,.6))continue;n.v=10+k%28;act(n,'ride');if(n.ride)continue;N++;for(let j=0;j<400;j++){step(n,still,[],t.v+=1/60);if(blocked(n.x,n.z,.3)||blocked(n.park.x,n.park.z,.1))ins++}dmg=Math.max(dmg,100-n.life)}T('her yöne atlayışta duvara girilmez',N>20&&!ins,N+' atlayış, içeride '+ins)}
 {// sürücüsüz motor yolundakini devirir
  let hit=0,N=0;for(let i=0;i<WALKERS;i+=2){const n=fresh(),t={v:base+i*7};step(n,still,[],t.v);const [x,z,,,a]=walkerAt(i,t.v);if([1,3,6,9].some(q=>blocked(x,z+q,.6))||blocked(x+.6,z+9,.5)||blocked(x-.6,z+9,.5))continue;n.b=1;n.fleet={1:{color:'#b32028',kit:false}};n.x=x;n.z=z+9;n.a=0;n.ride=true;n.v=24;const m=S.wake(n,{k:'w',i,x,z,a},'watch');m.hit=60;act(n,'ride');if(n.ride)continue;N++;for(let k=0;k<60;k++)step(n,still,[],t.v+=1/60);if(m.down)hit++}T('sürücüsüz motor yolundakini devirir',N>2&&hit>=N*.6,hit+'/'+N)}
}
if(!arg||arg==='siper'){
 // duvarın, direğin, ağacın, arabanın arkasındaki vurulmaz. Beklenen: göz ile gövde arasında engel varsa mermi ona değmez
 let N=0,B=0;for(const L of [...R.LAMPS.map(q=>['direk',q[0],q[1]]),...R.TREES.map(q=>['ağaç',q[0],q[1]]),...R.PARKED.map(q=>['araba',q[0],q[1]])]){const [ne,x,z]=L;for(let k=0;k<8;k++){const a=k*Math.PI/4,g=ne==='araba'?3.2:1,n=fresh(),t={v:base};n.x=x-6*Math.sin(a);n.z=z+6*Math.cos(a);const px=x+g*Math.sin(a),pz=z-g*Math.cos(a);if(blocked(n.x,n.z,.4)||blocked(px,pz,.3)||hitPost(px,pz,.3))continue;let open=true;for(let q=.5;q<5;q+=.4)if(blocked(n.x+q*Math.sin(a),n.z-q*Math.cos(a),.05))open=false;if(!open)continue;step(n,still,[],t.v);n.x=x-6*Math.sin(a);n.z=z+6*Math.cos(a);const m=S.wake(n,{k:'w',i:3,x:px,z:pz,a:0},'calm');m.low=ne==='araba';n.pistol=true;look(n,px,pz,ne==='araba'?.8:1.2);n.a=a;/* ışın tam gövdenin ortasına */const q=aimAt(n,t.v);N++;if(q?.on===m){const e={x:n.x+.22*Math.cos(q.a),z:n.z+.22*Math.sin(q.a)};const u=X.castShot(e.x,e.z,1.44,q.x,q.z,q.y);if(u<1)B++}}}
 T('mermi engelin içinden geçmez',N>80&&B===0,B+'/'+N);
}
console.log(ok+' geçti, '+bad+' kaldı');process.exit(bad?1:0);
