// iki oyuncu aynı odada: kavga, polis, selam, oyuncular arası yumruk, bozuk veri
const L=require('./lib.cjs');const part=process.argv[2]||'a';const port=8400+(part.charCodeAt(0)-97);
const rooms={},pages={};let sends=0,big=0;const push=n=>{for(const id in rooms[n])pages[id]?.evaluate(([n,s])=>window.__got?.(n,s),[n,rooms[n]]).catch(()=>{})};
const mock=id=>{let P=Object.freeze([]);window.__got=(n,s)=>{P=Object.freeze(Object.entries(s).map(([k,v])=>({peer:k,kind:'viewer',sameTab:k===id,isMe:k===id,by:null,guest:false,presence:v,updatedAt:Date.now()})))};
 window.claude={use:async()=>({join:async n=>{await window.__relay(id,n,{});let me={};return{name:n,peers:()=>P,presence:async p=>{Object.assign(me,p);await window.__relay(id,n,me)},onConnection:()=>()=>{},leave:async()=>{P=[];await window.__relay(id,n,null)}}}})}};
(async()=>{const s=L.serve('src',port,"window.__setCam=(y,p)=>{camYaw=y;camPitch=p};window.__aim=()=>aimAt(me,worldTime,peers);"),b=await L.launch();const U=`http://localhost:${port}/`;
const mk=async(id,name,save,coat)=>{const c=await b.newContext({viewport:{width:640,height:340},serviceWorkers:'block'});await c.exposeFunction('__relay',(i,n,d)=>{rooms[n]??={};if(d){rooms[n][i]=JSON.parse(JSON.stringify(d));sends++;big=Math.max(big,JSON.stringify(d).length)}else delete rooms[n][i];push(n)});
 await c.addInitScript(mock,id);await c.addInitScript(([s,n,k])=>{localStorage.online??=s;localStorage.prefs=JSON.stringify({name:n,coat:5,style:k,heroV1:true,skyV2:true,dayMode:0,helmet:false,level:1,fpsDefault60:true})},[JSON.stringify({...L.base,...save}),name,coat]);
 const p=await c.newPage();p.errors=0;pages[id]=p;p.on('pageerror',e=>{p.errors++;console.log(id,'PAGEERR',e.message.slice(0,200))});p.setDefaultTimeout(30000);await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('toast')?.hidden,null,{timeout:45000});return p};
const [A,B]=await Promise.all([mk('aaa','Ayse',{x:3,z:-60,a:0,xp:3},14),mk('bbb','Veli',{x:3,z:-68,a:3.1},14)]);
await A.evaluate(()=>document.getElementById('online').click());await A.getByText('Yeni oda oluştur').click();await A.waitForFunction(()=>/Oda kodu/.test(document.getElementById('sheet').textContent));
const code=(await A.locator('#sheet input').inputValue()).split('#')[1];await A.keyboard.press('Escape');
await B.evaluate(c=>{location.hash=c;document.getElementById('online').click()},code);await B.waitForFunction(()=>document.querySelector('#sheet input')?.value.length>3);await B.getByText('Odaya katıl').click();await B.waitForFunction(()=>__peers.length===1);await A.waitForFunction(()=>__peers.length===1);
const T=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''));
for(const q of [A,B]){await q.evaluate(()=>{const c=document.querySelector('#close');c&&!document.getElementById('modal').hidden&&c.click()})}await A.waitForTimeout(500);console.log('pencere kapalı',await A.evaluate(()=>document.getElementById('modal').hidden));
await A.locator('#weapon').click();await A.waitForTimeout(250);await A.locator('#weapon').click();await A.waitForTimeout(900);
T('silah elimde',await A.evaluate(()=>!!__me.pistol));T('arkadaş silahı görür',await B.evaluate(()=>!!__peers[0].pistol));
let k='';for(let i=0;i<30&&k!=='pal';i++){k=await A.evaluate(()=>{const q=__peers[0],r=__me.f.ray;__setCam(Math.atan2(q.x-r.x,r.z-q.z),0);return __aim()?.kind});await A.waitForTimeout(120)}T('arkadaşa nişan',k==='pal',k);
const h0=await B.evaluate(()=>__me.life??100);const bx=await A.locator('[data-m=vur]').boundingBox();await A.mouse.move(bx.x+30,bx.y+30);await A.mouse.down();await A.waitForTimeout(140);await A.mouse.up();await B.waitForTimeout(900);
const h1=await B.evaluate(()=>[__me.life,!!__me.f?.down]);T('tek mermi bir kere işler',h1[0]<h0&&h1[0]>=h0-40,h0+' → '+h1);T('mermi izi/ses arkadaşa gider',await B.evaluate(()=>Array.isArray(__peers[0].sh)&&__peers[0].sh[0]>0));
await A.screenshot({path:'kare/duoS_a.png'});await B.screenshot({path:'kare/duoS_b.png'});
await A.locator('#weapon').click();await B.waitForTimeout(900);T('kaldırınca arkadaşta da kalkar',await B.evaluate(()=>!__peers[0].pistol));
console.log('sayfa hatası',A.errors+B.errors,'en büyük paket',big);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)})
