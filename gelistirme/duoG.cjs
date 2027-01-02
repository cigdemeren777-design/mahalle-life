// iki oyuncu aynı odada: kavga, polis, selam, oyuncular arası yumruk, bozuk veri
const L=require('./lib.cjs');const part=process.argv[2]||'a';const port=8460+(part.charCodeAt(0)-97);
const rooms={},pages={};let sends=0,big=0;const push=n=>{for(const id in rooms[n])pages[id]?.evaluate(([n,s])=>window.__got?.(n,s),[n,rooms[n]]).catch(()=>{})};
const mock=id=>{let P=Object.freeze([]);window.__got=(n,s)=>{P=Object.freeze(Object.entries(s).map(([k,v])=>({peer:k,kind:'viewer',sameTab:k===id,isMe:k===id,by:null,guest:false,presence:v,updatedAt:Date.now()})))};
 window.claude={use:async()=>({join:async n=>{await window.__relay(id,n,{});let me={};return{name:n,peers:()=>P,presence:async p=>{Object.assign(me,p);await window.__relay(id,n,me)},onConnection:()=>()=>{},leave:async()=>{P=[];await window.__relay(id,n,null)}}}})}};
(async()=>{const s=L.serve('src',port,'window.__wx=wayX;'),b=await L.launch();const U=`http://localhost:${port}/`;
const mk=async(id,name,save,coat)=>{const c=await b.newContext({viewport:{width:640,height:340},serviceWorkers:'block'});await c.exposeFunction('__relay',(i,n,d)=>{rooms[n]??={};if(d){rooms[n][i]=JSON.parse(JSON.stringify(d));sends++;big=Math.max(big,JSON.stringify(d).length)}else delete rooms[n][i];push(n)});
 await c.addInitScript(mock,id);await c.addInitScript(([s,n,k])=>{localStorage.online??=s;localStorage.prefs=JSON.stringify({name:n,coat:5,style:k,heroV1:true,skyV2:true,dayMode:0,helmet:false,level:1,fpsDefault60:true})},[JSON.stringify({...L.base,...save}),name,coat]);
 const p=await c.newPage();p.errors=0;pages[id]=p;p.on('pageerror',e=>{p.errors++;console.log(id,'PAGEERR',e.message.slice(0,200))});p.setDefaultTimeout(30000);await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('toast')?.hidden,null,{timeout:45000});return p};
const F={ride:true,goz:1,fleet:{7:{},15:{}}};const [A,B]=await Promise.all([mk('aaa','Ali',{x:-10,z:2700,b:15,...F},0),mk('bbb','Veli',{x:-10,z:2700,b:7,...F},1)]);
await A.evaluate(()=>document.getElementById('online').click());await A.getByText('Yeni oda oluştur').click();await A.waitForFunction(()=>/Oda kodu/.test(document.getElementById('sheet').textContent));
const code=(await A.locator('#sheet input').inputValue()).split('#')[1];await A.keyboard.press('Escape');
await B.evaluate(c=>{location.hash=c;document.getElementById('online').click()},code);await B.waitForFunction(()=>document.querySelector('#sheet input')?.value.length>3);await B.getByText('Odaya katıl').click();await B.waitForFunction(()=>__peers.length===1);await A.waitForFunction(()=>__peers.length===1);
const T=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''));

await Promise.all([A,B].map(p=>p.evaluate(()=>document.getElementById('goz').click())));
const sur=(p,x,z)=>p.evaluate(([x,z])=>{const m=__me;m.x=x;m.z=z;m.a=3.28;m.ride=true;clearInterval(window.__s);window.__s=setInterval(()=>{const m=__me,W=__wx(m.z+20)-6.75+(x+51),w=Math.atan2(W-m.x,-20);let d=w-m.a;d-=2*Math.PI*Math.round(d/2/Math.PI);m.a+=d*.2;m.v=25},16)},[x,z]);
await Promise.all([sur(A,-52.2,2470),sur(B,-49.8,2468)]);
const yazi=(p,id)=>p.evaluate(i=>{const e=document.getElementById(i);return e.hidden?'':e.textContent},id);
const bek=async(f,ms=5000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return true;await A.waitForTimeout(60)}return false};
T('yan yana “ile yarış” düğmesi',await bek(async()=>/Veli ile yarış/.test(await yazi(A,'interact'))),await yazi(A,'interact'));await A.screenshot({path:'kare44/yan.png'});
await A.evaluate(()=>document.getElementById('interact').click());T('Veli’ye teklif gider',await bek(()=>B.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/Kabul|Var mısın|Yarış/i.test(b.textContent)&&b.offsetParent&&b.id!=='interact');return !!b})),await B.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.textContent.trim()).map(b=>b.textContent.trim().slice(0,30)).join('|')));await B.screenshot({path:'kare44/teklif.png'});
await B.evaluate(()=>[...document.querySelectorAll('button')].find(b=>/Kabul/i.test(b.textContent)&&b.offsetParent)?.click());
T('ikisi de yarışta',await bek(async()=>await A.evaluate(()=>__me.rk?.st===2)&&await B.evaluate(()=>__me.rk?.st===2)),JSON.stringify(await A.evaluate(()=>__me.rk)));
await A.waitForTimeout(2500);await A.screenshot({path:'kare44/yaris.png'});const y=await A.evaluate(()=>__me.yol);T('yol sayılır',y>10,y);
await A.evaluate(()=>{__me.yol+=1600});T('yarış biter, Ali kazanır',await bek(()=>A.evaluate(()=>!!__me.rk?.r||__me.rk?.st===4),9000),await yazi(A,'toast')+' | '+await yazi(B,'toast')+JSON.stringify(await A.evaluate(()=>__me.rk||null)));
console.log('sayfa hatası',A.errors+B.errors,'en büyük paket',big);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)})
