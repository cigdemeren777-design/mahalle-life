import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {act,step,newPlayer,validSave,VEHICLES,HANDLING,PARKED,boxGap,CAR_BODY,ALLEYS,SOLIDS,SPOTS,events}=R;
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const mk=(o)=>({...newPlayer(),xp:3,fleet:Object.fromEntries(VEHICLES.map((v,i)=>[i,{color:v.color,kit:false}])),...o});
// dönüş yarıçapı (meydan boş alan yerine çarpışmasız ölçüm: konumu her adım merkeze al)
for(let b=0;b<VEHICLES.length;b++){const f=[];for(const k of [15,30,50]){const n=mk({b,ride:true,x:0,z:27});let t=43200;n.v=k/3.6;let y=0;for(let i=0;i<30;i++){n.x=0;n.z=27;n.a=0;n.v=k/3.6;t+=1/60;step(n,[1,0,0],[],t);y=n.yaw}f.push((k/3.6/y).toFixed(1))}
 console.log('  ',VEHICLES[b].name,'yarıçap 15/30/50 km/sa:',f.join(' / '),'m');if(b===1)T('CG 30 km/sa dönüş 3-3,5 m',f[1]>2.9&&f[1]<3.6,f[1]),T('CG 50 km/sa dönüş 9-10,5 m',f[2]>8.5&&f[2]<10.6,f[2])}
// park etmiş arabaya temas mesafesi: yaya, motor, araba yandan ve arkadan
for(const [nm,b,ride,half] of [['yaya',1,false,.2],['CG',1,true,.38],['Efe',2,true,.86],['Ejder',8,true,.86],['Yıldırım',9,true,.38],['Zifir',16,true,.96]]){const [px,pz,pa]=PARKED.find(q=>q[2]===0&&q[3][0]==="#"&&q[0]<0);// a=0, arkadan (z+) yaklaş
 const n=mk({b,ride,x:px,z:pz+8,a:0});let t=43200;for(let k=0;k<400;k++){t+=1/60;step(n,ride?[0,.5,0]:[0,1,0,0],[],t);if(ride&&n.v===0&&k>30)break}
 const nose=ride?(b===16?2.21:b===2||b===8?2.06:.99):.24;const g=n.z-nose-(pz+2.08);T(nm+' arabanın arkasına değene kadar gider',g<.12&&g>-.12,'boşluk '+(g*100).toFixed(0)+' cm');
 const m=mk({b,ride,x:px-6,z:pz,a:0});let sx=null;// yandan paralel geçiş: hangi yanal mesafede çarpmadan geçer
 for(let off=2.4;off>.9;off-=.02){const q=mk({b,ride,x:px-off,z:pz+6,a:0});let u=43200,hit=false;for(let k=0;k<700&&q.z>pz-5;k++){u+=1/60;const x0=q.x;if(ride)q.v=Math.max(q.v,3);step(q,ride?[0,.5,0]:[0,1,0,0],[],u);if(Math.abs(q.x-(px-off))>.01){hit=true;break}}if(hit||q.z>pz-5)break;sx=off}
 const side=sx-.86-half;T(nm+' yanından geçerken boşluk',side<.16&&side>-.08,(side*100).toFixed(0)+' cm')}
// ara sokaktan her araçla geçilir
for(const [i,[ax,az,nm]] of ALLEYS.entries())for(const b of [1,2,7,8,9,16]){const n=mk({b,ride:true,x:ax-6,z:az+21.6,a:Math.PI/2});let t=43200;for(let k=0;k<1500&&n.x<ax+42;k++){t+=1/60;step(n,[0,n.v<8?.6:0,0],[],t);n.a=Math.PI/2}T(nm+' geçilir '+VEHICLES[b].name,n.x>ax+41,'x '+n.x.toFixed(1)+' hız '+n.v.toFixed(1))}
// rastgele sürüş: hiçbir araç duvara girmez, kayıt hep geçerli kalır, takılan geri çıkabilir
{let inside=0,invalid=0,jam=0,crash=0,N=0,thrown=0,rolls;const only=process.argv[2]?[+process.argv[2]]:VEHICLES.keys();for(const b of only)for(let r=0;r<5;r++){const n=mk({b,ride:true,x:2,z:20+r,a:r});let t=43200+r*99,s=0,g=1,last=[n.x,n.z],still=0;for(let k=0;k<60*90;k++){t+=1/60;if(k%40===0){s=Math.random()*2-1;g=still>2?(Math.floor(k/80)%2?-1:1):1}
 const v0=n.v;step(n,[s,g,0],[],t);events.length=0;n.hp=100;n.food=100;n.law&&(n.law.h=0,n.law.eta=0,n.law.cuff=0);if(v0>3&&n.v<=0)crash++;N++;
 const pay=n.ride?.3:.15;if(n.rolls!==rolls){thrown++;rolls=n.rolls}/* motordan fırlayan sürücü yaya kalır: duvara 24 cm yaklaşabilir *//* yaya Ada Motor'un açık garajına girebilir */if(!(!n.ride&&n.x>7.6&&n.x<13.8&&Math.abs(n.z-14.33)<2.4)&&SOLIDS.some(([a,c,d,e])=>n.x>a-pay&&n.x<d+pay&&n.z>c-pay&&n.z<e+pay))inside++;if(k%60===0){const c=JSON.parse(JSON.stringify(n));if(!validSave(c))invalid++;const d=Math.hypot(n.x-last[0],n.z-last[1]);still=d<.3?still+1:0;if(still>9){jam++;still=0}last=[n.x,n.z]}}}
 T('rastgele sürüşte duvara giren yok',!inside,inside+'/'+N);T('kayıt hep geçerli',!invalid,invalid);T('sıkışıp kalan yok',!jam,jam+' ('+crash+' sert çarpma, '+thrown+' fırlama)')}
console.log(ok+' geçti, '+bad+' kaldı');
