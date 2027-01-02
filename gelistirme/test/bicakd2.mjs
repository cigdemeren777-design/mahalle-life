import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {act,step,newPlayer,walkerAt,events,stars,WALKERS,CREWS,blocked,hitPost,chat,validSave,KUBRA,ALLEY_PROPS}=R;
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const still=[0,0,0,0],base=43200;
const put=(n,i,t,gap=1.2)=>{const [x,z]=walkerAt(i,t);for(let k=0;k<16;k++){const a=k*Math.PI/8,nx=x-gap*Math.sin(a),nz=z+gap*Math.cos(a);if(!blocked(nx,nz)&&!hitPost(nx,nz,.42)){n.x=nx;n.z=nz;n.a=a;return true}}return false};
const cops=n=>n.mob.filter(a=>a.k==='z'||a.k==='p').length+(n.law?.cars?.length||0);
// 1. bir iki yumruk: kimse gelmez
{let came=0,star=0,N=0;for(let i=0;i<WALKERS;i++)for(const hits of [1,2]){R.forget(newPlayer());const n=newPlayer(),t={v:base+i*11};step(n,still,[],t.v);if(!put(n,i,t.v))continue;N++;for(let h=0;h<hits;h++){act(n,'vur');for(let k=0;k<40;k++){t.v+=1/60;step(n,still,[],t.v)}}
 let c=0,s=0;for(let k=0;k<60*50;k++){t.v+=1/60;n.life=100;step(n,still,[],t.v);if(cops(n))c=1;if(stars(n))s=1}came+=c;star+=s}
T('1–2 yumruk polisi getirmez',came===0,came+'/'+N+' olayda geldi, yıldız '+star)}
// 2. uzayan kavga: önce telefon sözü, en az 25 sn sonra tek zabıta
{const wait=[],firsts=[],nums=[];let said=0,N=0;for(let i=0;i<WALKERS;i+=2){R.forget(newPlayer());const n=newPlayer(),t={v:base+i*13};step(n,still,[],t.v);if(!put(n,i,t.v))continue;let st=-1,co=-1,most=0;for(let k=0;k<60*75;k++){t.v+=1/60;n.life=100;const foe=n.mob.find(a=>(a.k==='w')&&!a.down&&Math.hypot(a.x-n.x,a.z-n.z)<2.6);if(st<0&&k%36===0&&(foe||k<200))act(n,'vur');step(n,still,[],t.v);if(st<0&&stars(n))st=k;if(st>=0&&co<0&&cops(n)){co=k;firsts.push(n.mob.some(a=>a.k==='z')&&!n.law.cars.length?'z':'araba')}if(co>=0&&k<co+300)most=Math.max(most,cops(n));if([...n.mob].some(a=>a.k==='w'&&a.sayT>0&&R.lineText?.(a.say)?.includes('polis')))said=1}
 if(st>=0){N++;co>=0&&(wait.push((co-st)/60),nums.push(most))}}
wait.sort((a,b)=>a-b);T('polis en erken 20 sn sonra gelir',wait.length>3&&wait[0]>=20,wait.length+' olay, en erken '+wait[0]?.toFixed(1)+' ortanca '+wait[wait.length>>1]?.toFixed(1)+' sn');
T('ilk gelen çoğunlukla tek zabıta',firsts.filter(f=>f==='z').length>=firsts.length*.6,firsts.join(' ')+' · kişi '+nums.join(' '))}
// 3. bıçak
{const n=newPlayer(),t={v:base};put(n,9,t.v,2.2);step(n,still,[],t.v);act(n,'silah');step(n,still,[],t.v);T('düğme bıçağı çeker',n.knife===true);act(n,'silah');step(n,still,[],t.v);T('düğme yumruğa döner',!n.knife);}
{const st={};let n0=0;for(let i=0;i<WALKERS;i++){R.forget(newPlayer());const n=newPlayer(),t={v:base+i*5};step(n,still,[],t.v);if(!put(n,i,t.v,2.4))continue;act(n,'silah');let got='';for(let k=0;k<240;k++){t.v+=1/60;step(n,still,[],t.v);const a=n.mob.find(m=>m.k==='w'&&m.i===i);if(a)got=a.st}n0++;st[got||'ilgisiz']=(st[got||'ilgisiz']||0)+1}T('bıçağı gören yaya kaçar',(st.flee||0)+(st.back||0)>=n0*.5,JSON.stringify(st))}
{// aynı hedefe bıçak yumruktan ağır
const dmg=(knife)=>{let s=0;for(let i=0;i<8;i++){R.forget(newPlayer());const n=newPlayer(),t={v:base+i*5};step(n,still,[],t.v);if(!put(n,i,t.v,1.1))continue;if(knife)n.knife=true;act(n,'vur');for(let k=0;k<30;k++){t.v+=1/60;step(n,still,[],t.v)}const a=n.mob.find(m=>m.k==='w'&&m.i===i);s+=a?52-a.hp:0}return s/8};const a=dmg(false),b=dmg(true);T('bıçak daha çok can alır',b>a*1.5,a.toFixed(1)+' → '+b.toFixed(1))}
{// tayfa geri durur
for(const c of [0,3]){let far=0,cnt=0,down=0;R.forget(newPlayer());const n=newPlayer(),t={v:base};n.x=CREWS[c].x+3;n.z=CREWS[c].z+3.6;n.a=-.8;n.life=100;for(let k=0;k<5;k++)step(n,still,[],t.v);act(n,'silah');for(let k=0;k<20;k++){t.v+=1/60;step(n,still,[],t.v)}act(n,'vur');for(let k=0;k<900;k++){t.v+=1/60;n.law&&(n.law.h=0,n.law.eta=0);step(n,still,[],t.v);if(n.f?.down)down++;for(const a of n.mob)if(a.k==='c'&&a.st==='fight'&&!a.down&&k>200){cnt++;Math.hypot(a.x-n.x,a.z-n.z)>2&&far++}}T('tayfa bıçağa karşı mesafe korur · '+CREWS[c].name,cnt===0||far/cnt>.5,cnt?(100*far/cnt|0)+'%':'dağıldılar')}}
{// bıçakla polis daha erken
R.forget(newPlayer());const n=newPlayer(),t={v:base};step(n,still,[],t.v);put(n,9,t.v,1.2);n.knife=true;let st=-1,co=-1;for(let k=0;k<60*40&&co<0;k++){t.v+=1/60;n.life=100;if(k%50===0&&st<0)act(n,'vur');step(n,still,[],t.v);if(st<0&&stars(n))st=k;if(cops(n))co=k}T('bıçak polisi daha çabuk getirir',st>=0&&co>0&&(co-st)/60<21,'yıldız '+(st/60).toFixed(1)+' sn, geliş '+((co-st)/60).toFixed(1)+' sn sonra')}
{// araca binince ve kayıtta
const n=newPlayer(),t={v:base};n.knife=true;n.ride=true;step(n,still,[],t.v);T('araca binince bıçak kalkar',!n.knife);T('kayıt geçerli',!!validSave(JSON.parse(JSON.stringify(n))))}
// 4. ceza hep 75, parası azsa olduğu kadar
for(const [cash,left] of [[5000,4925],[75,0],[40,0]]){const n=newPlayer();n.cash=cash;n.x=2;n.z=20;const t={v:base};step(n,still,[],t.v);n.law.h=1.5;n.law.eta=30;let b=0;for(let k=0;k<60*40&&!b;k++){t.v+=1/60;step(n,still,[],t.v);if(events.some(e=>e.type==='bust'||e.type==='busted'||e.type==='arrest'))b=1;if(n.cash!==cash)b=1}T('ceza '+cash+' ₺ → '+left+' ₺',n.cash===left,n.cash)}
// 5. Kübra
{R.forget(newPlayer());const n=newPlayer();/* yoldan geçen biri selamı ya da yumruğu almasın: çevrenin boş olduğu an seçilir */let boş=base;for(;;boş+=2){let ok=true;for(let q=boş;q<boş+7;q+=.5)for(let i=0;i<R.WALKERS;i++){const [x,z]=R.walkerAt(i,q);if(Math.hypot(x-KUBRA.x,z-KUBRA.z)<6)ok=false}if(ok)break}const t={v:boş};n.x=KUBRA.x+1.5;n.z=KUBRA.z-2.2;for(let k=0;k<30;k++){t.v+=1/60;step(n,still,[],t.v)}T('Kübra yaklaşınca konuşur',chat.has('k0'));T('Kübra içinden geçilmez',hitPost(KUBRA.x,KUBRA.z,.2));console.log('AN',boş,R.people(n,t.v,5).map(p=>p.k+p.i+' '+Math.hypot(p.x-n.x,p.z-n.z).toFixed(1)+' '+(p.idle?'idle':p.st)),JSON.stringify(chat.get('k0')));console.log('cevap',act(n,'selam'));step(n,still,[],t.v);console.log(JSON.stringify([...chat]),n.mob.map(m=>m.k+m.i+m.st),JSON.stringify(n.law));T('Kübra selam alır',chat.get('k0')?.wave===true);const c0=stars(n);n.x=KUBRA.x+.9;n.z=KUBRA.z-.9;for(let i=0;i<6;i++){act(n,'vur');for(let k=0;k<30;k++){t.v+=1/60;step(n,still,[],t.v)}}T('Kübra ile kavga çıkmaz',!n.mob.some(m=>m.k==='k')&&stars(n)===c0)}
console.log(ok+' geçti, '+bad+' kaldı');
