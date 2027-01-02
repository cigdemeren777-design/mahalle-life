// iki oyuncu aynı odada: kavga, polis, selam, oyuncular arası yumruk, bozuk veri
const L=require('./lib.cjs');const part=process.argv[2]||'a';const port=9785;
const rooms={},pages={};let sends=0,big=0;const push=n=>{for(const id in rooms[n])pages[id]?.evaluate(([n,s])=>window.__got?.(n,s),[n,rooms[n]]).catch(()=>{})};
const mock=id=>{let P=Object.freeze([]);window.__got=(n,s)=>{P=Object.freeze(Object.entries(s).map(([k,v])=>({peer:k,kind:'viewer',sameTab:k===id,isMe:k===id,by:null,guest:false,presence:v,updatedAt:Date.now()})))};
 window.claude={use:async()=>({join:async n=>{await window.__relay(id,n,{});let me={};return{name:n,peers:()=>P,presence:async p=>{Object.assign(me,p);await window.__relay(id,n,me)},onConnection:()=>()=>{},leave:async()=>{P=[];await window.__relay(id,n,null)}}}})}};
(async()=>{const s=L.serve('src',port),b=await L.launch();const U=`http://localhost:${port}/`;
const mk=async(id,name,save,coat)=>{const c=await b.newContext({viewport:{width:640,height:340},serviceWorkers:'block'});await c.exposeFunction('__relay',(i,n,d)=>{rooms[n]??={};if(d){rooms[n][i]=JSON.parse(JSON.stringify(d));sends++;big=Math.max(big,JSON.stringify(d).length)}else delete rooms[n][i];push(n)});
 await c.addInitScript(mock,id);await c.addInitScript(([s,n,k])=>{localStorage.online??=s;localStorage.prefs=JSON.stringify({name:n,coat:k,style:k,helmet:false,level:0,fpsDefault60:true,skyV2:true,dayMode:0,weather:1})},[JSON.stringify({...L.base,...save}),name,coat]);
 const p=await c.newPage();p.errors=0;pages[id]=p;p.on('pageerror',e=>{p.errors++;console.log(id,'PAGEERR',e.message.slice(0,200))});p.setDefaultTimeout(30000);await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('toast')?.hidden,null,{timeout:45000});return p};
const F=b=>({ride:true,b,xp:3,fleet:{[b]:{color:'#b32028'}}});const P0=[{x:-126,z:1351,a:1.57,cash:100,...F(9)},{x:-124,z:1355,a:1.57,cash:50,...F(1)}];
const [A,B]=await Promise.all([mk('aaa','Ali',P0[0],5),mk('bbb','Veli',P0[1],2)]);
await A.evaluate(()=>document.getElementById('online').click());await A.getByText('Yeni oda oluştur').click();await A.waitForFunction(()=>/Oda kodu/.test(document.getElementById('sheet').textContent));
const code=(await A.locator('#sheet input').inputValue()).split('#')[1];await A.keyboard.press('Escape');
await B.evaluate(c=>{location.hash=c;document.getElementById('online').click()},code);await B.waitForFunction(()=>document.querySelector('#sheet input')?.value.length>3);await B.getByText('Odaya katıl').click();await B.waitForFunction(()=>__peers.length===1);await A.waitForFunction(()=>__peers.length===1);
const T=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''));
const v=(p)=>p.evaluate(()=>{const t=i=>{const e=document.getElementById(i);return e.hidden?null:e.textContent};return{nav:t('nav'),i:t('interact'),e:t('extra'),m:t('mount'),toast:t('toast'),bar:!document.getElementById('watch').hidden,cash:__me.cash,join:__me.join,rob:__me.rob&&{st:__me.rob.st,take:__me.rob.take,pins:__me.rob.sum,open:__me.rob.open,alarm:__me.rob.alarm,hands:__me.rob.hands,left:__me.rob.left},mask:__me.mask,arkadas:__peers[0]&&{mask:__peers[0].mask,bag:__peers[0].bag,rob:__peers[0].rob,join:__peers[0].join,x:+__peers[0].x.toFixed(1)}}});
const bekle=async(p,f,ms=6000)=>{const t=Date.now();while(Date.now()-t<ms){const q=await v(p);if(f(q))return q;await p.waitForTimeout(90)}return v(p)};
const git=(p,x,z,a=0)=>p.evaluate(([x,z,a])=>{__me.x=x;__me.z=z;__me.a=a;__setCam(a,0)},[x,z,a]);
const pim=(p,n)=>p.evaluate(n=>new Promise(r=>{let k=0;const t0=performance.now(),d=document.getElementById('dial');const f=()=>{const l=(__me.rob||__me.join)?.lock;if(k>=n||performance.now()-t0>20000)return r(k);if(l){const u=Math.abs(((l.a-l.z+.5)%1+1)%1-.5);if(u<l.w*.55&&!(l.bad>0)){d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));k++}}requestAnimationFrame(f)};f()}),n);
const d=p=>p.evaluate(()=>[__me.drag&&{...__me.drag},__me.x,__me.cash,__me.dragBest]);
let a=await bekle(A,q=>q.i==='Drag yarışı');T('Ali’de drag düğmesi',a.i==='Drag yarışı',a.i);await A.locator('#interact').click();
let b2=await bekle(B,q=>/katıl/.test(q.i||''));T('Veli’de yarışa katıl',/Yarışa katıl · Ali/.test(b2.i||''),b2.i);await B.locator('#interact').click();
a=await bekle(A,q=>/Veli hazır/.test(q.nav||''));T('Ali Veli’yi görür',/Veli hazır/.test(a.nav||''),a.nav);b2=await v(B);T('Veli bekler',/Ali başlatacak/.test(b2.nav||''),b2.nav);await B.screenshot({path:'kare33/duoD1.png'});
await A.keyboard.down('KeyW');await B.keyboard.down('KeyW');await A.waitForTimeout(500);T('ışıktan önce kıpırdamaz',Math.abs((await d(A))[1]+130)<.05);
await A.locator('#interact').click();for(const p of [A,B]){await p.keyboard.up('KeyW');await p.keyboard.down('KeyW')}T('sarıda gaz basılıyken beklenir',(await A.evaluate(()=>__me.drag.st===1&&__me.x===-130)));await A.waitForFunction(()=>__me.drag?.st===2&&__me.x>-95,null,{timeout:20000});await B.screenshot({path:'kare33/duoD2.png'});
const son=p=>p.waitForFunction(()=>__me.drag?.told&&{...__me.drag},null,{timeout:40000}).then(q=>q.jsonValue());const [ra,rb]=await Promise.all([son(A),son(B)]);await A.waitForTimeout(300);a=await v(A);b2=await v(B);
T('hızlı motor kazanır',ra.rank===1&&rb.rank===2&&ra.of===2&&rb.of===2,JSON.stringify([ra.cs,rb.cs]));T('çevrim içi para sınırsız',a.cash>9e8&&b2.cash>9e8,a.cash+' '+b2.cash);T('sonuç yazar',/Kazandın/.test(a.toast||'')&&/Ali kazandı/.test(b2.toast||''),a.toast+' | '+b2.toast);
await A.keyboard.up('KeyW');await B.keyboard.up('KeyW');
console.log('en büyük paket',big,'bayt; sayfa hatası',A.errors+B.errors);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)})
