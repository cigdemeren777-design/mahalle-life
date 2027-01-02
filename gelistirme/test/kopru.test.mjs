// Köprü ve karşı yaka: yürüyerek, motorla ve arabayla geçiş, korkuluk, yokuş, trafik, nişan, polis, taksi.
// node test/kopru.test.mjs [gecis|trafik|polis|atis]
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {step,act,newPlayer,validSave,trafficAt,walkerAt,CARS,WALKERS,WALKS,delays,blocked,hitPost,events,wanted,BRIDGE,RAILS,elevation,outside,PLACES,POLICE,FAR_STOPS,FIRST_STOP,VEHICLES,CROSSINGS,LAPS,lightAt,topSpeed,fits,STATION,boxGap,CAR_BODY}=R;
const S=await import('../src/street.js'),N=await import('../src/senses.js'),M=await import('../src/map.js');
const only=process.argv[2];let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const still=[0,0,0,0],base=43200,PI=Math.PI;
const fresh=(o={})=>{R.forget(newPlayer());const n=newPlayer();n.cash=1000;n.food=100;return Object.assign(n,o)};
const rider=(b,o)=>fresh({b,ride:true,xp:3,fleet:{[b]:{color:'#b32028',kit:true}},...o});
/** Hep aynı çizgide tutan sürücü: x hedefi, kuzey-güney yönü */
const steer=(n,x,dir,vmax)=>{const want=Math.atan2(x-n.x,-(dir*16)),e=Math.atan2(Math.sin(want-n.a),Math.cos(want-n.a));return [Math.max(-1,Math.min(1,e*3)),n.v>vmax?-.3:1,0]};
const empty=()=>{for(let i=0;i<delays.c.length;i++)delays.c[i]=delays.c[i]};

if(!only||only==='gecis'){
 // yürüyerek
 {const n=fresh({x:112.4,z:160,a:PI});let t=base,k=0,most=0,out=0;for(;k<60*90&&n.z<600;k++){n.food=100;step(n,[0,1,1,1],[],t+=1/60);most=Math.max(most,elevation(n.x,n.z));if(outside(n.x,n.z)>0)out++}T('koşarak karşıya geçilir',n.z>=600&&!out,(k/60).toFixed(0)+' sn, en yüksek '+most.toFixed(1)+' m, x='+n.x.toFixed(1))}
 // geri dönüş, öbür kaldırım
 {const n=fresh({x:102.4,z:600,a:0});let t=base,k=0;for(;k<60*90&&n.z>160;k++){n.food=100;step(n,[0,1,1,0],[],t+=1/60)}T('koşarak geri dönülür',n.z<=160,(k/60).toFixed(0)+' sn')}
 // her araçla
 for(const b of VEHICLES.map((_,i)=>i)){const n=rider(b,{x:106.4,z:120,a:PI});let t=base+b*50,k=0,out=0,vUp=0,vDown=0,vTop=0,stuck=0;
  for(;k<60*120&&n.z<640;k++){const z0=n.z;step(n,steer(n,106.2,1,99),[],t+=1/60);events.length=0;const g=M.slopeAt(n.x,n.z,Math.sin(n.a),-Math.cos(n.a));if(g>.09)vUp=Math.max(vUp,n.v);if(g<-.09)vDown=Math.max(vDown,n.v);vTop=Math.max(vTop,n.v);if(outside(n.x,n.z)>-.2)out++;if(!n.ride)break;if(Math.abs(n.z-z0)<.004)stuck++}
  T('araç '+b+' köprüden geçer',n.z>=640&&!out&&n.ride,(k/60).toFixed(0)+' sn, tırmanış '+(vUp*3.6).toFixed(0)+', iniş '+(vDown*3.6).toFixed(0)+' km/s'+(stuck>60?', bekleme '+(stuck/60).toFixed(0)+' sn':''))}
 // korkuluğa sürmek
 for(const [b,a] of [[1,PI-.5],[1,PI+.7],[2,PI-.35],[4,PI-1.2],[2,PI+1.3]]){const n=rider(b,{x:108,z:300,a});let t=base+b*9,most=0;for(let k=0;k<60*8;k++){step(n,[0,1,0],[],t+=1/60);most=Math.max(most,Math.abs(n.x-108))}T('korkuluktan aşağı sürülmez (araç '+b+', '+(a-PI).toFixed(1)+')',most<6.56,'en çok '+most.toFixed(2)+' m')}
 {let most=0;for(let i=0;i<12;i++){const n=fresh({x:108,z:200+i*30,a:0});let t=base+i;for(let k=0;k<60*4;k++)step(n,[0,1,1,(i%2?.5:-.5)+i*.013],[],t+=1/60);most=Math.max(most,Math.abs(n.x-108))}T('korkuluktan aşağı yürünmez',most<6.56,most.toFixed(2)+' m')}
 // sahilden köprünün altına girilmez
 {let in2=0;for(const [x,s] of [[96,1],[120,-1]])for(const z of [178,184,190,195]){const n=fresh({x,z,a:s*PI/2});let t=base;for(let k=0;k<60*5;k++)step(n,[0,1,1,s*.5],[],t+=1/60);if(Math.abs(n.x-108)<BRIDGE.wall-.1)in2++}T('sahilden köprünün içine girilmez',!in2,in2)}
 // dururken kaymaz
 {const n=rider(1,{x:106,z:240,a:PI});let t=base;const z0=n.z;for(let k=0;k<300;k++)step(n,[0,0,0],[],t+=1/60);T('duran motor yokuşta kaymaz',Math.abs(n.z-z0)<.05,(n.z-z0).toFixed(3)+' m')}
 // orman yolu: motorla bir uçtan öbür uca
 {const n=rider(3,{x:-108,z:800,a:PI});let t=base,i=2,k=0,most=0,off=0;const P=M.TRAIL;for(;k<60*150&&i<P.length;k++){const [gx,gz]=P[Math.min(P.length-1,i+2)];if(Math.hypot(n.x-P[i][0],n.z-P[i][1])<3.2)i++;const want=Math.atan2(gx-n.x,n.z-gz),e=Math.atan2(Math.sin(want-n.a),Math.cos(want-n.a));step(n,[Math.max(-1,Math.min(1,e*2.6)),n.v>11?-.2:Math.abs(e)>.6?.2:1,0],[],t+=1/60);most=Math.max(most,elevation(n.x,n.z));let d=99;for(let j=Math.max(0,i-6);j<Math.min(P.length,i+6);j++)d=Math.min(d,Math.hypot(n.x-P[j][0],n.z-P[j][1]));off=Math.max(off,d)}T('orman yolu motorla geçilir',i>=P.length,(k/60).toFixed(0)+' sn, en yüksek '+most.toFixed(1)+' m, yoldan en çok '+off.toFixed(1)+' m, '+i+'/'+P.length)}
 // haritanın karşı ucu
 {let far=0;for(const [x,z,s] of [[0,820,1],[-150,820,1],[150,820,1]]){const n=fresh({x,z,a:PI});let t=base;for(let k=0;k<60*25;k++)step(n,[0,1,1,s],[],t+=1/60);far=Math.max(far,n.z)}T('ormanın güneyindeki sırt aşılır',far>930&&far<=1400,far.toFixed(1))}
 T('karşı yakadaki kayıt geçerli',validSave({...newPlayer(),x:-2,z:690})&&validSave({...newPlayer(),x:106,z:378})&&!validSave({...newPlayer(),x:40,z:378}));
 // taksi
 {const bad2=[];for(let k=0;k<PLACES.length;k++){if(k>=9&&k<FIRST_STOP)continue;const n=fresh({x:5.5,z:69,cash:9999});step(n,still,[],base);const m=act(n,'taxi'+k,[]);if(!/taksi/.test(m)||Math.hypot(n.x-PLACES[k][1],n.z-PLACES[k][2])>6||blocked(n.x,n.z,.42)||outside(n.x,n.z)>-.4)bad2.push(PLACES[k][0]+': '+m)}T('taksi her yere götürür',!bad2.length,bad2.join(' | '))}
}

if(!only||only==='trafik'){
 const n=fresh({x:5.5,z:69});let t=base,crash=0,red=0,off=0,foot=0,last=null;const lo=CARS.map(()=>1e9),hi=CARS.map(()=>-1e9),moved=CARS.map(()=>0),walked=Array(WALKERS).fill(0),wlast=[];let inside=0,cross=0,seen=new Set;
 const half=i=>CARS[i][0]==='z'?[.9,2.1]:[2.1,.9];const MIN=+process.env.DK||12;
 for(let k=0;k<60*60*MIN;k++){step(n,still,[],t+=1/60);n.food=100;events.length=0;if(k%8)continue;const c=CARS.map((_,i)=>[...trafficAt(i,t)]);
  const w=Array.from({length:WALKERS},(_,i)=>walkerAt(i,t));const L=lightAt(t);
  for(let i=0;i<c.length;i++){const s=CARS[i][0]==='z'?c[i][1]:c[i][0];lo[i]=Math.min(lo[i],s);hi[i]=Math.max(hi[i],s);if(outside(c[i][0],c[i][1])>-1||blocked(c[i][0],c[i][1],.6))off++;
   for(let j=i+1;j<c.length;j++){if(Math.abs(c[i][0]-c[j][0])>5||Math.abs(c[i][1]-c[j][1])>5)continue;const [a,b]=half(i),[p,q]=half(j);if(Math.abs(c[i][0]-c[j][0])<a+p&&Math.abs(c[i][1]-c[j][1])<b+q){crash++;seen.add(i+'-'+j+'@'+c[i].slice(0,2).map(v=>v.toFixed(0)))}}
   const [a,b]=half(i);for(const [x,z] of w)if(Math.abs(x-c[i][0])-a<.25&&Math.abs(z-c[i][1])-b<.25)foot++;
   if(last){const d=Math.hypot(c[i][0]-last[i][0],c[i][1]-last[i][1]);if(d<5)moved[i]+=d;const ax=CARS[i][0],u=(ax==='z'?c[i][1]:c[i][0])*c[i][2],pu=(ax==='z'?last[i][1]:last[i][0])*c[i][2];if(L[ax]===2&&last[i][2]===c[i][2])for(const r of CROSSINGS[i])if(pu<r*c[i][2]-8.6&&u>=r*c[i][2]-8.6)red++}}
  w.forEach(([x,z],i)=>{if(blocked(x,z,.1))inside++;if(wlast[i]){const d=Math.hypot(x-wlast[i][0],z-wlast[i][1]);if(d<4)walked[i]+=d}wlast[i]=[x,z]});last=c}
 T('araçlar çarpışmaz',!crash,crash+' '+[...seen].slice(0,6).join(' '));T('araç yayaya değmez',!foot,foot);T('kırmızıda geçilmez',!red,red);T('araçlar yolda kalır',!off,off);T('yayalar duvara girmez',!inside,inside);
 const over=CARS.map((c,i)=>i).filter(i=>CARS[i][4]===324);T('köprüden geçen araçlar',over.length===8&&over.filter(i=>lo[i]<100&&hi[i]>650||lo[i]<350&&hi[i]>400).length>=6,over.map(i=>lo[i].toFixed(0)+'…'+hi[i].toFixed(0)).join(' '));
 const slow=CARS.map((c,i)=>[i,moved[i]/MIN/60]).filter(q=>q[1]<2.2);T('hiçbir araç takılıp kalmaz',!slow.length,'en yavaş ort. '+Math.min(...moved.map(v=>v/MIN/60)).toFixed(1)+' m/sn'+slow.map(q=>' '+CARS[q[0]].join('/')+':'+q[1].toFixed(1)).join(','));
 const lazy=walked.map((v,i)=>[i,v/MIN/60]).filter(q=>q[1]<.3);T('hiçbir yaya takılıp kalmaz',!lazy.length,'en yavaş '+Math.min(...walked.map(v=>v/MIN/60)).toFixed(2)+' m/sn '+lazy.map(q=>q[0]+(q[0]>8?'('+WALKS[q[0]-9]+')':'')).join(' '));
}

if(!only||only==='atis'){
 const wake=(n,x,z,a=0)=>{const m=S.wake(n,{k:'w',i:0,x,z,a},'watch');Object.assign(m,{x,z,hp:52});return m};
 // eğimli yolda ileriye düz nişan: ışın yolun eğimini izler
 const aim=(n,m,h=1.2)=>{const e0=elevation(n.x,n.z)+1.6,x=n.x-2*Math.sin(n.a),z=n.z+2*Math.cos(n.a),ey=e0-elevation(n.x,n.z)+.3,ty=elevation(m.x,m.z)+h-elevation(n.x,n.z),L=Math.hypot(m.x-x,m.z-z);n.f.ray={x,y:ey,z,dx:(m.x-x)/L,dy:(ty-ey)/L,dz:(m.z-z)/L};return S.aimAt(n,base,[])};
 for(const [z,d,nm] of [[200,20,'çıkış'],[240,35,'yokuş'],[378,40,'tepe'],[500,30,'iniş']]){const n=fresh({x:112,z,a:PI,pistol:true});step(n,still,[],base);n.mob=[];const m=wake(n,112,z+d);const q=aim(n,m);T('köprüde ('+nm+') nişan alınan vurulur',q?.kind==='man'&&Math.abs(q.y-1.2)<.15,q?.kind+' '+q?.y?.toFixed(2))}
 {const n=fresh({x:112,z:378,a:PI,pistol:true});step(n,still,[],base);n.mob=[];n.f.ray={x:112,y:1.7,z:376,dx:0,dy:-.1,dz:.995};const q=S.aimAt(n,base,[]);T('köprüde yere sıkılan yolda kalır',q.kind==='ground'&&q.y<.1&&q.z>385&&q.z<400,q.kind+' z='+q.z.toFixed(1)+' y='+q.y.toFixed(2));
  n.f.ray={x:110,y:1.7,z:378,dx:.9,dy:-.436,dz:0};const w=S.aimAt(n,base,[]);T('denize sıkılan suya varır',w.kind==='ground'||w.kind==='wall',w.kind+' x='+w.x.toFixed(1)+' y='+w.y.toFixed(2));
  n.x=114.3;n.f.ray={x:112.3,y:2.2,z:378,dx:.97,dy:-.24,dz:0};const v=S.aimAt(n,base,[]);T('korkuluğun üstünden denize',v.kind!=='wall'&&v.x>150,v.kind+' x='+v.x.toFixed(1)+' y='+v.y.toFixed(2))}
 // sırtın ardı görünmez: ormanda tepenin iki yanı
 {let hid=0,seen=0;for(let k=0;k<400;k++){const x=-150+Math.random()*300,z=830+Math.random()*80,a=Math.random()*6.28,d=14+Math.random()*20,x2=x+d*Math.sin(a),z2=z-d*Math.cos(a);if(z2<820||z2>925||Math.abs(x2)>170)continue;let ridge=-9;for(let s=.1;s<.95;s+=.05){const l=elevation(x,z)*(1-s)+elevation(x2,z2)*s;ridge=Math.max(ridge,elevation(x+(x2-x)*s,z+(z2-z)*s)-l)}const t=N.cast(x,z,1.6,x2,z2,1.6);if(ridge>1.8&&t>=1)hid++;if(ridge<1.2&&t<1&&N.lastHit().kind==='yer')seen++}T('tepenin ardı görünmez, önü görünür',!hid&&!seen,hid+' '+seen)}
 // yaya ve duvar: düz sokakta sonuç aynı
 T('düz sokakta ışın değişmedi',N.cast(-5,20,1.5,-40,-20,1.5)<1&&N.cast(0,20,1.5,0,-40,1.5)>=1);
 T('korkuluk ardındaki deniz görünür, yolun altı görünmez',N.cast(114.2,378,1.6,160,378,1)>=1&&N.cast(92,190,1.2,124,190,1.2)<1);
 T('yokuşta yürünebilir',N.walkable({x:112,z:200},{x:112,z:230})&&!N.walkable({x:112,z:200},{x:118,z:200}));
}

if(!only||only==='polis'){
 const call=(n,eta=10)=>{n.law.h=1;n.law.eta=eta;n.law.lost=n.law.age=n.law.sent=0};
 for(const [x,z,nm] of [[2,690,'karşı çarşı'],[-108,640,'villalar'],[-60,760,'sokak'],[135,700,'sanayi'],[106,240,'köprü başı'],[112.5,378,'köprü ortası'],[104,540,'köprü sonu'],[60,598,'karşı kıyı']]){
  events.length=0;const n=fresh({x,z}),t={v:base};if(blocked(n.x,n.z,.42)||hitPost(n.x,n.z,.42)){T('yer boş '+nm,false);continue}step(n,still,[],t.v);call(n);let car=-1,off=-1,bust=-1,road=0,in2=0,first=0;for(let k=0;k<60*70&&bust<0;k++){t.v+=1/60;n.life=100;step(n,still,[],t.v);const c=n.law?.cars?.[0];if(c){if(car<0)((car=k),(first=Math.hypot(c.x-n.x,c.z-n.z)));const on=Math.min(...M.ROADS.map(r=>Math.abs(c.x-r)),...M.crossRoads(c.z).map(r=>Math.abs(c.z-r)));if(on>4.4||outside(c.x,c.z)>-.9)road++}const p=n.mob.filter(a=>a.k==='p');if(p.length===2&&off<0)off=k;for(const q of p)if(outside(q.x,q.z)>0||blocked(q.x,q.z,.1))in2++;if(events.some(e=>e.k==='busted'))bust=k;events.length=0}
  T('polis '+nm,car>0&&off>car&&bust>off&&!road&&!in2,'araba '+(car/60).toFixed(0)+' ('+first.toFixed(0)+' m), memur '+(off/60).toFixed(0)+', yakalama '+(bust/60).toFixed(0)+' sn'+(road||in2?' yol dışı '+road+' duvar '+in2:''))}
 // karşıya kaçanın peşinden köprüden geçer
 {const n=rider(1,{x:105.6,z:90,a:PI}),t={v:base};step(n,still,[],t.v);call(n,5);let crossed=0,off=0;for(let k=0;k<60*90;k++){t.v+=1/60;n.law.lost=0;n.law.cuff=0;n.food=100;const go=n.z<700?steer(n,106.2,1,17):[0,-1,0];step(n,go,[],t.v);if(n.law.spot)Object.assign(n.law.spot,{x:n.x,z:n.z,at:S.beat});events.length=0;const c=n.law.cars[0];if(c){if(c.z>600)crossed=k;if(outside(c.x,c.z)>-.9)off++}if(!n.ride)break}T('ekip köprüden peşinden gelir',crossed>0&&!off,(crossed/60).toFixed(0)+' sn, yol dışı '+off+', z='+n.z.toFixed(0))}
}
console.log(ok+' geçti, '+bad+' kaldı');
