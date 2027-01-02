// iki oyuncu aynı odada: kavga, polis, selam, oyuncular arası yumruk, bozuk veri
const L=require('./lib.cjs');const part=process.argv[2]||'a';const port=8400+(part.charCodeAt(0)-97);
const rooms={},pages={};let sends=0,big=0;const push=n=>{for(const id in rooms[n])pages[id]?.evaluate(([n,s])=>window.__got?.(n,s),[n,rooms[n]]).catch(()=>{})};
const mock=id=>{let P=Object.freeze([]);window.__got=(n,s)=>{P=Object.freeze(Object.entries(s).map(([k,v])=>({peer:k,kind:'viewer',sameTab:k===id,isMe:k===id,by:null,guest:false,presence:v,updatedAt:Date.now()})))};
 window.claude={use:async()=>({join:async n=>{await window.__relay(id,n,{});let me={};return{name:n,peers:()=>P,presence:async p=>{Object.assign(me,p);await window.__relay(id,n,me)},onConnection:()=>()=>{},leave:async()=>{P=[];await window.__relay(id,n,null)}}}})}};
(async()=>{const s=L.serve('src',port),b=await L.launch();const U=`http://localhost:${port}/`;
const mk=async(id,name,save,coat)=>{const c=await b.newContext({viewport:{width:640,height:340},serviceWorkers:'block'});await c.exposeFunction('__relay',(i,n,d)=>{rooms[n]??={};if(d){rooms[n][i]=JSON.parse(JSON.stringify(d));sends++;big=Math.max(big,JSON.stringify(d).length)}else delete rooms[n][i];push(n)});
 await c.addInitScript(mock,id);await c.addInitScript(([s,n,k])=>{localStorage.online??=s;localStorage.prefs=JSON.stringify({name:n,coat:5,style:k,heroV1:true,skyV2:true,dayMode:0,helmet:false,level:1,fpsDefault60:true})},[JSON.stringify({...L.base,...save}),name,coat]);
 const p=await c.newPage();p.errors=0;pages[id]=p;p.on('pageerror',e=>{p.errors++;console.log(id,'PAGEERR',e.message.slice(0,200))});p.setDefaultTimeout(30000);await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('toast')?.hidden,null,{timeout:45000});return p};
const [A,B]=await Promise.all([mk('aaa','Ayse',{x:-5,z:12,a:0,ride:true,b:1,xp:3},14),mk('bbb','Veli',{x:-3,z:15,a:-.7},14)]);
await A.evaluate(()=>document.getElementById('online').click());await A.getByText('Yeni oda oluştur').click();await A.waitForFunction(()=>/Oda kodu/.test(document.getElementById('sheet').textContent));
const code=(await A.locator('#sheet input').inputValue()).split('#')[1];await A.keyboard.press('Escape');
await B.evaluate(c=>{location.hash=c;document.getElementById('online').click()},code);await B.waitForFunction(()=>document.querySelector('#sheet input')?.value.length>3);await B.getByText('Odaya katıl').click();await B.waitForFunction(()=>__peers.length===1);await A.waitForFunction(()=>__peers.length===1);
const T=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''));
await A.evaluate(()=>{const m=__me;delete m.park;m.ride=true;m.x=-5;m.z=11.6;m.v=0});await A.waitForTimeout(500);await A.evaluate(()=>document.getElementById('interact').click());await B.waitForTimeout(1800);
T('arkadaş Kübra’yı arkamda görür',await B.evaluate(()=>__peers[0].ride&&__peers[0].kp?.on===true));T('arkadaşta binme düğmesi çıkmaz',await B.evaluate(()=>!!__me.kgone));await B.screenshot({path:'shots/h/dk3.png'});
await A.evaluate(()=>document.getElementById('mount').click());await B.waitForTimeout(1500);T('inince arkadaş ayakta görür',await B.evaluate(()=>Number.isFinite(__peers[0].kp?.x)));await B.screenshot({path:'shots/h/dk4.png'});
console.log('sayfa hatası',A.errors+B.errors,'en büyük paket',big);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)})
