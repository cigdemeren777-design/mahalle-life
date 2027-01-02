// iki oyuncu aynı odada: kavga, polis, selam, oyuncular arası yumruk, bozuk veri
const L=require('./lib.cjs');const part=process.argv[2]||'a';const port=8700+(part.charCodeAt(0)-97);
const rooms={},pages={};let sends=0,big=0;const push=n=>{for(const id in rooms[n])pages[id]?.evaluate(([n,s])=>window.__got?.(n,s),[n,rooms[n]]).catch(()=>{})};
const mock=id=>{let P=Object.freeze([]);window.__got=(n,s)=>{P=Object.freeze(Object.entries(s).map(([k,v])=>({peer:k,kind:'viewer',sameTab:k===id,isMe:k===id,by:null,guest:false,presence:v,updatedAt:Date.now()})))};
 window.claude={use:async()=>({join:async n=>{await window.__relay(id,n,{});let me={};return{name:n,peers:()=>P,presence:async p=>{Object.assign(me,p);await window.__relay(id,n,me)},onConnection:()=>()=>{},leave:async()=>{P=[];await window.__relay(id,n,null)}}}})}};
(async()=>{const s=L.serve('src',port),b=await L.launch();const U=`http://localhost:${port}/`;
const mk=async(id,name,save,coat)=>{const c=await b.newContext({viewport:{width:640,height:340},serviceWorkers:'block'});await c.exposeFunction('__relay',(i,n,d)=>{rooms[n]??={};if(d){rooms[n][i]=JSON.parse(JSON.stringify(d));sends++;big=Math.max(big,JSON.stringify(d).length)}else delete rooms[n][i];push(n)});
 await c.addInitScript(mock,id);await c.addInitScript(([s,n,k])=>{localStorage.online??=s;localStorage.prefs=JSON.stringify({name:n,coat:k,style:k,helmet:false,level:0,fpsDefault60:true,skyV2:true,dayMode:0,weather:1})},[JSON.stringify({...L.base,...save}),name,coat]);
 const p=await c.newPage();p.errors=0;pages[id]=p;p.on('pageerror',e=>{p.errors++;console.log(id,'PAGEERR',e.message.slice(0,200))});p.setDefaultTimeout(30000);await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('toast')?.hidden,null,{timeout:45000});return p};
const P0=part==='b'?[{x:93.9,z:621,a:-1.57,tools:7,scout:7,cash:100},{x:97,z:627,a:-1.57,tools:3,cash:50}]:[{x:5,z:-48.6,a:0,tools:3,cash:100},{x:3,z:-44,a:0,tools:1,cash:50}];
const [A,B]=await Promise.all([mk('aaa','Ali',P0[0],5),mk('bbb','Veli',P0[1],2)]);
await A.evaluate(()=>document.getElementById('online').click());await A.getByText('Yeni oda oluştur').click();await A.waitForFunction(()=>/Oda kodu/.test(document.getElementById('sheet').textContent));
const code=(await A.locator('#sheet input').inputValue()).split('#')[1];await A.keyboard.press('Escape');
await B.evaluate(c=>{location.hash=c;document.getElementById('online').click()},code);await B.waitForFunction(()=>document.querySelector('#sheet input')?.value.length>3);await B.getByText('Odaya katıl').click();await B.waitForFunction(()=>__peers.length===1);await A.waitForFunction(()=>__peers.length===1);
const T=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''));
const v=(p)=>p.evaluate(()=>{const t=i=>{const e=document.getElementById(i);return e.hidden?null:e.textContent};return{nav:t('nav'),i:t('interact'),e:t('extra'),m:t('mount'),toast:t('toast'),bar:!document.getElementById('watch').hidden,cash:__me.cash,join:__me.join,rob:__me.rob&&{st:__me.rob.st,take:__me.rob.take,pins:__me.rob.sum,open:__me.rob.open,alarm:__me.rob.alarm,hands:__me.rob.hands,left:__me.rob.left},mask:__me.mask,arkadas:__peers[0]&&{mask:__peers[0].mask,bag:__peers[0].bag,rob:__peers[0].rob,join:__peers[0].join,x:+__peers[0].x.toFixed(1)}}});
const bekle=async(p,f,ms=6000)=>{const t=Date.now();while(Date.now()-t<ms){const q=await v(p);if(f(q))return q;await p.waitForTimeout(90)}return v(p)};
const git=(p,x,z,a=0)=>p.evaluate(([x,z,a])=>{__me.x=x;__me.z=z;__me.a=a;__setCam(a,0)},[x,z,a]);
const pim=(p,n)=>p.evaluate(n=>new Promise(r=>{let k=0;const t0=performance.now(),d=document.getElementById('dial');const f=()=>{const l=(__me.rob||__me.join)?.lock;if(k>=n||performance.now()-t0>20000)return r(k);if(l){const u=Math.abs(((l.a-l.z+.5)%1+1)%1-.5);if(u<l.w*.55&&!(l.bad>0)){d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));k++}}requestAnimationFrame(f)};f()}),n);
let a=await bekle(A,q=>q.e==='Maskeli gir');T('Ali kapıda',a.e==='Maskeli gir',JSON.stringify([a.nav,a.i,a.e]));
await A.locator('#extra').click();a=await bekle(A,q=>q.rob);console.log('Ali',JSON.stringify([a.nav,a.rob,a.mask,a.toast]));let b2=await bekle(B,q=>q.e==='Soyguna katıl');T('Veli’de “Soyguna katıl”',b2.e==='Soyguna katıl',JSON.stringify([b2.nav,b2.e]));T('Ali maskeli ve çantalı görünür',b2.arkadas.mask&&b2.arkadas.bag,JSON.stringify(b2.arkadas));
if(!b2.e){console.log('Veli',JSON.stringify([b2,await B.evaluate(()=>[__me.x,__me.z])]),'Ali',JSON.stringify(await v(A)));process.exit(1)}await B.locator('#extra').click();b2=await bekle(B,q=>q.join);T('Veli katıldı, gözcü',b2.join&&/Gözcü/.test(b2.nav),b2.nav);
if(part==='m'){
 await git(A,28.1,-27.6);await bekle(A,q=>q.i==='Soygunu başlat');await A.locator('#interact').click();await A.waitForTimeout(1500);b2=await v(B);T('Veli kasanın dolduğunu görür',b2.arkadas.rob?.take>10,JSON.stringify(b2.arkadas.rob));
 await git(B,5,-48.6);b2=await bekle(B,q=>q.i==='İçeri gir');await B.locator('#interact').click();b2=await bekle(B,q=>/Kasacı/.test(q.nav||''));T('Veli içeride kasacı',/Kasacı/.test(b2.nav||''),b2.nav);await git(B,28.1,-27.6);
 a=await v(A);const t0=a.rob.take;await A.waitForTimeout(1000);a=await v(A);T('iki kişi iki kat hızlı',a.rob.take-t0>45||a.rob.take>=320,(a.rob.take-t0).toFixed(0)+' ₺/sn');await B.screenshot({path:'kare31/duo-m.png'});
 await bekle(A,q=>q.rob?.take>=320,9000);await A.locator('#mount').click();await B.locator('#mount').click();
}else{
 await git(B,93.9,621);b2=await bekle(B,q=>q.i==='Bankaya gir');T('kapı katılana açık',b2.i==='Bankaya gir',b2.i);await B.locator('#interact').click();b2=await bekle(B,q=>/Kasacı/.test(q.nav||''));T('Veli içeride kasacı',/Kasacı/.test(b2.nav||''),b2.nav);
 a=await bekle(A,q=>q.i==='Soygunu başlat');await A.locator('#interact').click();await bekle(A,q=>q.rob?.st===1);await git(A,72.5,621,-1.57);await git(B,72.9,621.6,-1.57);
 a=await bekle(A,q=>q.i==='Kasayı aç');await A.locator('#interact').click();b2=await bekle(B,q=>q.i==='Kasayı aç');T('Veli de kasayı açabilir',b2.i==='Kasayı aç',b2.i);await B.locator('#interact').click();
 await Promise.all([pim(A,2),pim(B,2)]);a=await bekle(A,q=>q.rob?.open,9000);T('dört pimi birlikte açtılar',a.rob?.open,JSON.stringify([a.rob.pins,(await v(B)).join]));
 await A.waitForTimeout(1500);await B.screenshot({path:'kare31/duo-b.png'});a=await bekle(A,q=>q.rob?.take>=3000,20000);T('para doldu',a.rob?.take>=2990,JSON.stringify([a.rob?.take,a.nav]));
 await git(A,88.4,621,1.57);await git(B,88.4,622,1.57);await bekle(A,q=>q.m);await A.locator('#mount').click();await bekle(B,q=>q.m);await B.locator('#mount').click();
}
a=await bekle(A,q=>!q.rob,12000);b2=await bekle(B,q=>!q.join,9000);await A.waitForTimeout(500);b2=await v(B);T('çevrim içi para sınırsız',a.cash>9e8&&b2.cash>9e8,JSON.stringify([a.cash-100,b2.cash-50,a.toast,b2.toast]));T('maskeler çıktı',!a.mask&&!b2.mask);
console.log('en büyük paket',big,'bayt; sayfa hatası',A.errors+B.errors);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)})
