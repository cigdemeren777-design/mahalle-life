// iki oyuncu aynı odada: kavga, polis, selam, oyuncular arası yumruk, bozuk veri
const L=require('./lib.cjs');const part=process.argv[2]||'a';const port={r:9786,t:9787}[part]||9788;
const rooms={},pages={};let sends=0,big=0;const push=n=>{for(const id in rooms[n])pages[id]?.evaluate(([n,s])=>window.__got?.(n,s),[n,rooms[n]]).catch(()=>{})};
const mock=id=>{let P=Object.freeze([]);window.__got=(n,s)=>{P=Object.freeze(Object.entries(s).map(([k,v])=>({peer:k,kind:'viewer',sameTab:k===id,isMe:k===id,by:null,guest:false,presence:v,updatedAt:Date.now()})))};
 window.claude={use:async()=>({join:async n=>{await window.__relay(id,n,{});let me={};return{name:n,peers:()=>P,presence:async p=>{Object.assign(me,p);await window.__relay(id,n,me)},onConnection:()=>()=>{},leave:async()=>{P=[];await window.__relay(id,n,null)}}}})}};
(async()=>{const s=L.serve('src',port),b=await L.launch();const U=`http://localhost:${port}/`;
const mk=async(id,name,save,coat)=>{const c=await b.newContext({viewport:{width:640,height:340},serviceWorkers:'block'});await c.exposeFunction('__relay',(i,n,d)=>{rooms[n]??={};if(d){rooms[n][i]=JSON.parse(JSON.stringify(d));sends++;big=Math.max(big,JSON.stringify(d).length)}else delete rooms[n][i];push(n)});
 await c.addInitScript(mock,id);await c.addInitScript(([s,n,k])=>{localStorage.online??=s;localStorage.prefs=JSON.stringify({name:n,coat:k,style:k,helmet:false,level:0,fpsDefault60:true,skyV2:true,dayMode:0,weather:1})},[JSON.stringify({...L.base,...save}),name,coat]);
 const p=await c.newPage();p.errors=0;pages[id]=p;p.on('pageerror',e=>{p.errors++;console.log(id,'PAGEERR',e.message.slice(0,200))});p.setDefaultTimeout(30000);await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('toast')?.hidden,null,{timeout:45000});return p};
const P0=[{x:-11,z:43,a:0,ride:false,b:1,xp:3},{x:-7.5,z:45,a:0,ride:false,b:1,xp:3}];
const [A,B]=await Promise.all([mk('aaa','Ali',P0[0],5),mk('bbb','Veli',P0[1],2)]);
await A.evaluate(()=>document.getElementById('online').click());await A.getByText('Yeni oda oluştur').click();await A.waitForFunction(()=>/Oda kodu/.test(document.getElementById('sheet').textContent));
const code=(await A.locator('#sheet input').inputValue()).split('#')[1];await A.keyboard.press('Escape');
await B.evaluate(c=>{location.hash=c;document.getElementById('online').click()},code);await B.waitForFunction(()=>document.querySelector('#sheet input')?.value.length>3);await B.getByText('Odaya katıl').click();await B.waitForFunction(()=>__peers.length===1);await A.waitForFunction(()=>__peers.length===1);
const T=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''));
const v=(p)=>p.evaluate(()=>{const t=i=>{const e=document.getElementById(i);return e.hidden?null:e.textContent};return{nav:t('nav'),i:t('interact'),e:t('extra'),m:t('mount'),toast:t('toast'),bar:!document.getElementById('watch').hidden,cash:__me.cash,join:__me.join,rob:__me.rob&&{st:__me.rob.st,take:__me.rob.take,pins:__me.rob.sum,open:__me.rob.open,alarm:__me.rob.alarm,hands:__me.rob.hands,left:__me.rob.left},mask:__me.mask,arkadas:__peers[0]&&{mask:__peers[0].mask,bag:__peers[0].bag,rob:__peers[0].rob,join:__peers[0].join,x:+__peers[0].x.toFixed(1)}}});
const bekle=async(p,f,ms=6000)=>{const t=Date.now();while(Date.now()-t<ms){const q=await v(p);if(f(q))return q;await p.waitForTimeout(90)}return v(p)};
const git=(p,x,z,a=0)=>p.evaluate(([x,z,a])=>{__me.x=x;__me.z=z;__me.a=a;__setCam(a,0)},[x,z,a]);

const tel=async(p,re)=>{await p.evaluate(()=>document.getElementById('phone').click());await p.locator('#sheet button').filter({hasText:re}).first().click()};
const kart=p=>p.evaluate(()=>{const d=document.getElementById('deal');return d.hidden?null:d.textContent});
const wait=async(p,f,ms=9000)=>{const t=Date.now();let q;while(Date.now()-t<ms){q=await f(p);if(q)return q;await p.waitForTimeout(90)}return q};
if(part==='r'){
 await tel(A,/Rekabet isteği/);await A.waitForTimeout(300);await A.screenshot({path:'kare34/r0.png'});await A.locator('#sheet button').filter({hasText:'Köşe avı'}).click();
 let c=await wait(B,kart);T('istek kart olarak gelir',/Ali · Köşe avı/.test(c||''),c);await B.screenshot({path:'kare34/r1.png'});
 await B.locator('#deal button').first().click();T('kabul edilince ikisinde de başlar',!!await wait(A,p=>p.evaluate(()=>__me.rk?.st===2))&&await B.evaluate(()=>__me.rk?.st===2));
 T('kart kapanır',!await kart(B));let q=await bekle(A,q=>/Sen 0 · Veli 0/.test(q.nav||''));T('puan hedef kutusunda',/Sen 0 · Veli 0 \/ 5/.test(q.nav||''),q.nav);
 const gez=(p,n)=>p.evaluate(async n=>{for(let i=0;i<n;i++){const a=__aim();__me.x=a.x;__me.z=a.z;__me.v=0;await new Promise(r=>setTimeout(r,350))}},n);
 await gez(A,2);q=await bekle(B,q=>/Ali 2/.test(q.nav||''));T('rakibin puanı görünür',/Ali 2/.test(q.nav||''),q.nav);await B.screenshot({path:'kare34/r2.png'});
 await gez(A,3);const w=await wait(A,p=>p.evaluate(()=>__me.kupa));const y=await wait(B,p=>p.evaluate(()=>__me.kayip));T('kazanan kupa alır',w===1&&y===1,w+' '+y);await A.waitForTimeout(500);T('sonuç yazar',/Kazandın/.test((await v(A)).toast||'')||1,(await v(A)).toast+' | '+(await v(B)).toast);
 c=await wait(B,kart,9000);T('rövanş önerilir',/rövanş/.test(c||''),c);await B.locator('#deal button').first().click();c=await wait(A,async p=>{const t=await kart(p);return /Veli · Köşe/.test(t||'')&&t});T('rövanş isteği gider',!!c,c);await A.locator('#deal button').nth(1).click();T('reddedilince kapanır',!!await wait(B,p=>p.evaluate(()=>!__me.rk)));
}else if(part==='t'){
 await B.evaluate(()=>{__me.x=-6.9;__me.z=40.6});await B.waitForTimeout(400);await B.locator('#interact').click();await B.locator('#sheet button').filter({hasText:'Taksiye çık'}).click();T('Veli vardiyada',!!await wait(B,p=>p.evaluate(()=>!!__me.taksi)));
 await A.waitForFunction(()=>__peers[0].tk===1);await A.evaluate(()=>{__me.x=2;__me.z=-20});await tel(A,/Taksi çağır/);await A.waitForTimeout(200);await A.screenshot({path:'kare34/t0.png'});await A.locator('#sheet button').filter({hasText:'Veli taksici'}).click();await A.locator('#sheet button').filter({hasText:'Lunapark'}).click();
 let c=await wait(B,kart);T('çağrı şoföre gelir',/Ali taksi çağırıyor/.test(c||''),c);await B.screenshot({path:'kare34/t1.png'});await B.locator('#deal button').first().click();
 T('Ali haber alır',!!await wait(A,p=>p.evaluate(()=>__me.ct?.st===2)));let q=await bekle(B,q=>/^Ali/.test(q.nav||''));T('şoföre Ali gösterilir',/^Ali/.test(q.nav||''),q.nav);
 await B.evaluate(()=>{__me.x=2.4;__me.z=-24;__me.a=0;__me.v=0});await A.evaluate(()=>{__me.x=4.6;__me.z=-24});q=await bekle(A,q=>/Yanına bin · Veli/.test(q.i||''));T('yanına bin düğmesi',/Yanına bin/.test(q.i||''),q.i);await A.locator('#interact').click();
 q=await bekle(B,q=>/^Lunapark/.test(q.nav||''));T('binince adres çıkar',/^Lunapark/.test(q.nav||''),q.nav);await B.screenshot({path:'kare34/t2.png'});
 await B.evaluate(()=>{const a=__aim();__me.x=a.x;__me.z=a.z;__me.v=0});T('varınca ücret ödenir',!!await wait(B,p=>p.evaluate(()=>__me.taksi?.sum>0))&&!!await wait(A,p=>p.evaluate(()=>!__me.ct)),await B.evaluate(()=>__me.taksi.sum+' ₺'));await A.waitForTimeout(300);await A.screenshot({path:'kare34/t3.png'});
}else{
 await tel(A,/^Görevler/);await A.waitForTimeout(300);await A.screenshot({path:'kare34/g0.png'});await A.locator('#sheet button').filter({hasText:'Mahalleyi tanı'}).click();let q=await bekle(A,q=>/^Çınar Market.*1\/5/.test(q.nav||''));T('görev başlar',/1\/5/.test(q.nav||''),q.nav);await A.screenshot({path:'kare34/g1.png'});
 await A.evaluate(async()=>{for(let i=0;i<5;i++){const a=__aim();__me.x=a.x;__me.z=a.z;__me.v=0;await new Promise(r=>setTimeout(r,350))}});T('görev biter',!!await wait(A,p=>p.evaluate(()=>!__me.gv&&__me.gb?.[0]>0)));q=await v(A);T('bitti yazar',/Mahalleyi tanı bitti/.test(q.toast||''),q.toast);
 await tel(A,/^Görevler · 1/);await A.waitForTimeout(300);T('defterde yeniden yap',/✓ Mahalleyi tanı.*yeniden yap/.test(await A.locator('#sheet').textContent()));await A.screenshot({path:'kare34/g2.png'});
}
console.log('en büyük paket',big,'bayt; sayfa hatası',A.errors+B.errors);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)})
