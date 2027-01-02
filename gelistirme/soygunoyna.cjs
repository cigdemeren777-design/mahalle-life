// Soygunu tarayıcıda düğmelerle baştan sona oynar. node soygunoyna.cjs market|banka|villa|alici|yakalan
const L=require('./lib.cjs');(async()=>{const what=process.argv[2]||'market',port=9100+Math.floor(Math.random()*700),s=L.serve(process.env.DIR||'src',port),b=await L.launch(),fs=require('fs');fs.mkdirSync('kare31',{recursive:true});
let ok=0,bad=0;const T=(n,v,x='')=>{v?ok++:bad++;console.log((v?'  ok ':'  HATA ')+n,x)};
const save={banka:{x:93.9,z:621,a:-1.57,tools:7,cash:900},market:{x:5,z:-48.6,a:0,tools:1,cash:400},villa:{x:-133.6,z:612,a:0,tools:7,cash:100},alici:{x:128.5,z:735,a:3.14,tools:7,goods:[1,0,2,0,0,0,0,0]},yakalan:{x:5,z:-48.6,a:0,tools:3,cash:500}}[what];
const p=await L.open(b,'http://localhost:'+port+'/',save,{settle:700,prefs:{level:1,skyV2:true,dayMode:what==='villa'||what==='alici'?1:0,weather:1,sound:true,style:14},ctx:{viewport:{width:+(process.env.W||844),height:+(process.env.H||390)},hasTouch:true,isMobile:true,deviceScaleFactor:1}});
const cek=(n)=>p.screenshot({path:'kare31/s-'+what+'-'+n+'.jpg',type:'jpeg',quality:86});
const bak=()=>p.evaluate(()=>{const v=(i)=>{const e=document.getElementById(i);return e.hidden?null:e.textContent};return{nav:v('nav'),i:v('interact'),e:v('extra'),m:v('mount'),toast:v('toast'),dial:!document.getElementById('dial').hidden,watch:!document.getElementById('watch').hidden&&document.getElementById('watch').className,rob:__me.rob&&{...__me.rob,says:undefined},x:+__me.x.toFixed(2),z:+__me.z.toFixed(2),cash:__me.cash,mask:__me.mask,law:__me.law?.h}});
const bekle=async(f,ms=9000)=>{const t=Date.now();while(Date.now()-t<ms){const v=await bak();if(f(v))return v;await p.waitForTimeout(80)}return bak()};
const git=(x,z,a)=>p.evaluate(([x,z,a])=>{__me.x=x;__me.z=z;if(a!=null){__me.a=a;__setCam(a,0)}},[x,z,a]);
const dokun=async(id)=>{const r=await p.locator('#'+id).boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)};
// iğne yeşile gelince basar
const pim=async(kac)=>{for(let k=0;k<kac;k++){await p.evaluate(()=>new Promise(r=>{const t0=performance.now(),d=document.getElementById('dial');const f=()=>{const l=(__me.rob||__me.join)?.lock;if(!l||performance.now()-t0>9000)return r();const u=Math.abs(((l.a-l.z+.5)%1+1)%1-.5);if(u<l.w*.6&&!(l.bad>0)){d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));return r()}requestAnimationFrame(f)};f()}));await p.waitForTimeout(160)}};
let v=await bekle(q=>q.e||q.i,5000);
if(what==='market'||what==='yakalan'){
 const d=await p.evaluate(()=>{const g=window.__kapi?.(0);return g});
 T('kapıda “Maskeli gir” çıkıyor',v.e==='Maskeli gir',JSON.stringify([v.nav,v.i,v.e,v.x,v.z]));await cek(0);
 if(!v.e){}
 await dokun('extra');v=await bekle(q=>q.rob&&q.x>20);T('maskeyle içeride',v.mask&&v.rob?.s===0,JSON.stringify([v.nav,v.i,v.m]));
 await p.waitForTimeout(1300);await cek(1);v=await bak();T('Sevim konuştu',/Sevim/.test(v.toast||''),v.toast);
 T('“Paket al” görünmüyor',v.i!=='Paket al'&&v.i!=='Çınar Market',v.i);
 await git(28.1,-27.86,0);v=await bekle(q=>q.i==='Soygunu başlat',3000);T('“Soygunu başlat”',v.i==='Soygunu başlat',v.i);await cek(2);
 await dokun('interact');v=await bekle(q=>q.rob?.st===1,3000);T('soygun başladı',v.rob?.st===1);
 await p.waitForTimeout(2600);await cek(3);v=await bak();T('kasa doluyor',v.rob?.take>20,JSON.stringify([v.nav,v.rob?.take]));
 if(what==='market'){v=await bekle(q=>q.rob&&q.rob.take>=q.rob.full,16000);T('kasa boşaldı',v.rob?.take>=v.rob?.full,v.nav);
  T('alarm çalmadı',!v.rob?.alarm,v.rob?.alarm);await dokun('mount');v=await bekle(q=>q.rob?.st===2||!q.rob,3000);T('dışarı çıktı',v.x<10,JSON.stringify([v.nav,v.z]));
  await p.evaluate(()=>{__me.z=-44});const c0=v.cash;v=await bekle(q=>!q.rob,6000);T('para geldi',v.cash>c0+300,JSON.stringify([c0,v.cash,v.toast]));T('maske çıktı',!v.mask);T('polis yok',!v.law,v.law)}
 else{v=await bekle(q=>q.rob?.alarm,45000);T('alarm çaldı',!!v.rob?.alarm,v.nav);await cek(4);T('polis yolda',v.law===1,v.law);
  await dokun('mount');v=await bekle(q=>q.rob?.st===2,3000);T('kaçış satırı',/polis|Saklan|saklan|Uzaklaş/.test(v.nav||''),v.nav);v=await bekle(q=>q.e==='Maskeyi çıkar',1500);T('“Maskeyi çıkar”',v.e==='Maskeyi çıkar',v.e);await cek(5);
  const c0=v.cash;await p.evaluate(()=>{__me.law.eta=1});v=await bekle(q=>/seni görüyor|Saklan/.test(q.nav||''),9000);console.log('   ',v.nav);
  await p.evaluate(()=>{__me.law.jail={t:0,fine:75};__me.law.h=0});v=await bekle(q=>!q.rob,4000);T('yakalanınca işin parası gitti',v.cash<=c0,JSON.stringify([c0,v.cash,v.toast]))}
}
if(what==='banka'){
 T('kapıda iki düğme',v.i==='Bankaya gir'&&v.e==='Maskeli gir',JSON.stringify([v.i,v.e]));
 await dokun('interact');v=await bekle(q=>q.x<91,4000);await p.waitForTimeout(900);T('maskesiz içeride',v.x<91&&!v.mask,JSON.stringify([v.nav,v.i,v.x]));await cek(0);
 for(const [i,[x,z]] of [[90+27.2-0,602+11],[90+18,602+19.6],[90+18.1,602+27]].entries())0;
 const yer=await p.evaluate(()=>window.__looks);
 for(let k=0;k<3;k++){await p.evaluate(k=>{const [x,z]=__heist.LOOKS[k];__me.x=x;__me.z=z},k);v=await bekle(q=>q.i==='İncele',2500);T('İncele '+(k+1),v.i==='İncele',v.i);await dokun('interact');v=await bekle(q=>/·|Kamera|Kasanın|Alarm/.test(q.toast||''),1500);await p.waitForTimeout(250);console.log('   ',(await bak()).toast)}
 T('keşif tamam',await p.evaluate(()=>__me.scout===7));
 await p.evaluate(()=>{const [x,z]=__heist.TELLER;__me.x=x;__me.z=z;__me.a=-1.57;__setCam(-1.57,0)});v=await bekle(q=>q.i==='Gişe',2500);T('“Gişe” düğmesi',v.i==='Gişe',v.i);await dokun('interact');await p.waitForTimeout(500);await cek(1);
 await p.evaluate(()=>[...document.querySelectorAll('#sheet button')].find(b=>b.textContent==='Hepsini yatır').click());await p.waitForTimeout(300);T('yatırıldı',await p.evaluate(()=>__me.bank>=900&&__me.cash<100),await p.evaluate(()=>[__me.bank,__me.cash]+''));
 await p.evaluate(()=>[...document.querySelectorAll('#sheet button')].find(b=>b.textContent==='Kapat').click());await p.waitForTimeout(200);
 await p.evaluate(()=>{const h=__heist.IN;__me.x=h[0];__me.z=h[1]});await p.waitForTimeout(300);await dokun('mount');v=await bekle(q=>q.x>92,3000);v=await bekle(q=>q.e==='Maskeli gir',2500);T('yine kapıda',v.e==='Maskeli gir',v.e);
 await dokun('extra');v=await bekle(q=>q.mask&&q.x<91,3000);T('maskeyle içeride',v.mask,v.nav);await p.waitForTimeout(1500);await cek(2);v=await bak();T('“Soygunu başlat”',v.i==='Soygunu başlat',v.i);
 await dokun('interact');v=await bekle(q=>q.rob?.st===1,2500);T('başladı',v.rob?.st===1,v.nav);await p.waitForTimeout(1800);await cek(3);
 await p.evaluate(()=>{const [x,z]=__heist.VAULT;__me.x=x;__me.z=z;__me.a=-1.57;__setCam(-1.57,0)});v=await bekle(q=>q.i==='Kasayı aç',2500);T('“Kasayı aç”',v.i==='Kasayı aç',v.i);
 await dokun('interact');v=await bekle(q=>q.dial,2500);T('kilit göstergesi',v.dial,v.nav);await p.waitForTimeout(350);await cek(4);
 await pim(4);v=await bekle(q=>q.rob?.open,6000);T('kasa açıldı',v.rob?.open,JSON.stringify([v.nav,v.rob?.pins]));await p.waitForTimeout(1900);await cek(5);
 v=await bekle(q=>q.rob?.take>=3000||q.rob?.alarm,30000);T('para doldu',v.rob?.take>=2990,JSON.stringify([v.nav,v.rob?.take,v.rob?.alarm]));
 await p.evaluate(()=>{const [x,z]=__heist.BACK;__me.x=x;__me.z=z});v=await bekle(q=>/Arka/.test(q.i||''),2500);T('arka kapı düğmesi',/Arka/.test(v.i||''),v.i);await dokun('interact');v=await bekle(q=>q.rob?.st===2||!q.rob,3000);await cek(6);T('arka sokakta',v.z<610,JSON.stringify([v.x,v.z,v.nav]));
 const c0=v.cash;v=await bekle(q=>!q.rob,60000);T('kazanç',v.cash>=c0+2900,JSON.stringify([c0,v.cash,v.toast]));
}
if(what==='villa'){
 v=await bekle(q=>q.e,3000);await p.evaluate(()=>{const d=__heist.GATE(2);__me.x=d[0];__me.z=d[1]});v=await bekle(q=>q.e==='Kilidi aç',3000);T('“Kilidi aç”',v.e==='Kilidi aç',JSON.stringify([v.i,v.e,v.nav]));await cek(0);
 await dokun('extra');v=await bekle(q=>q.dial,2500);T('kilit göstergesi',v.dial,v.nav);await p.waitForTimeout(300);await cek(1);
 await pim(2);v=await bekle(q=>q.rob?.st===1,5000);T('kapı açıldı',v.rob?.st===1,JSON.stringify([v.nav,v.x,v.z]));await p.waitForTimeout(1500);await cek(2);
 T('ses göstergesi',v.watch!==false,v.watch);
 const say=await p.evaluate(()=>{let n=0;for(let i=0;i<9;i++)n+=(__me.rob.items>>i)&1;return n});T('altı eşya',say===6,say);
 for(let k=0,al=0;k<9&&al<5;k++){const var1=await p.evaluate(k=>{if(!((__me.rob.items>>k)&1))return 0;const [x,z]=__heist.spotAt(2,k);window.__hedef=[x,z];return 1},k);if(!var1)continue;await p.evaluate(()=>{const [x,z]=window.__hedef;__me.x=x+(x<-135?.9:-.9)*0;__me.z=z});v=await bekle(q=>/al$/.test(q.i||''),2500);if(!al){await cek(3)}T('eşya düğmesi '+k,/al$/.test(v.i||''),v.i);await dokun('interact');await p.waitForTimeout(350);al++;await p.evaluate(()=>{if(__me.rob)__me.rob.noise=0})}
 v=await bak();T('çanta doldu',/5\/5/.test(v.nav||''),v.nav);
 await p.evaluate(()=>{__me.rob.noise=99.9});await p.evaluate(()=>{__me.rob.noise=101});v=await bekle(q=>q.rob?.awake,2500);T('ev sahibi uyandı',!!v.rob?.awake,v.nav);await p.waitForTimeout(3300);await p.evaluate(()=>{const [x,z]=__heist.homeAt(2,21.4,8.9);__me.x=x;__me.z=z;const a=1.57*(x<-135?-1:1);__me.a=a;__setCam(a,0)});await p.waitForTimeout(700);await cek(4);
 await p.evaluate(()=>{const h=__heist.HALLIN(2);__me.x=h[0];__me.z=h[1]});v=await bekle(q=>q.m==='Dışarı çık',2500);T('“Dışarı çık”',v.m==='Dışarı çık',v.m);await dokun('mount');v=await bekle(q=>q.rob?.st===2,3000);T('dışarıda',v.rob?.st===2,JSON.stringify([v.nav,v.law]));
 v=await bekle(q=>q.e==='Maskeyi çıkar',1500);await dokun('extra');await p.waitForTimeout(400);v=await bak();T('maske çıktı',!v.mask,v.toast);await cek(5);
}
if(what==='alici'){await p.evaluate(()=>{const b=__heist.BUYER;__me.x=b.x+1.8*Math.sin(b.a);__me.z=b.z-1.8*Math.cos(b.a);const a=b.a+Math.PI;__me.a=a;__setCam(a,0)});await p.waitForTimeout(1800);v=await bekle(q=>/Köstebek/.test(q.i||''),4000);T('düğme',/Köstebek/.test(v.i||''),v.i);await cek(0);
 await dokun('interact');await p.waitForTimeout(700);await cek(1);const say=()=>p.evaluate(()=>[...document.querySelectorAll('#sheet button')].map(b=>b.textContent).join(' | '));console.log('   ',await say());
 const c0=(await bak()).cash;await p.evaluate(()=>[...document.querySelectorAll('#sheet button')].find(b=>b.textContent==='Pazarlık et').click());await p.waitForTimeout(400);console.log('   ',await say(),'·',(await bak()).toast);
 await p.evaluate(()=>[...document.querySelectorAll('#sheet button')].find(b=>/^Hepsini sat/.test(b.textContent)).click());await p.waitForTimeout(500);v=await bak();T('satıldı',v.cash>c0+800,JSON.stringify([c0,v.cash,v.toast]));T('ekran kapandı',await p.evaluate(()=>document.getElementById('modal').hidden));}
console.log(ok+' ok, '+bad+' hata, sayfa hatası '+p.errors.length,p.errors.slice(0,3).join(' | '));await b.close();s.close();process.exit(bad||p.errors.length?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)})
