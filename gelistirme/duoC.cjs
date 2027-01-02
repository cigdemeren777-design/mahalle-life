// iki oyuncu camide: Ali ve Kübra kılığındaki arkadaş birbirini namaz kılarken görür
const L=require('./lib.cjs');const port=8460;
const rooms={},pages={};let sends=0,big=0;const push=n=>{for(const id in rooms[n])pages[id]?.evaluate(([n,s])=>window.__got?.(n,s),[n,rooms[n]]).catch(()=>{})};
const mock=id=>{let P=Object.freeze([]);window.__got=(n,s)=>{P=Object.freeze(Object.entries(s).map(([k,v])=>({peer:k,kind:'viewer',sameTab:k===id,isMe:k===id,by:null,guest:false,presence:v,updatedAt:Date.now()})))};
 window.claude={use:async()=>({join:async n=>{await window.__relay(id,n,{});let me={};return{name:n,peers:()=>P,presence:async p=>{Object.assign(me,p);await window.__relay(id,n,me)},onConnection:()=>()=>{},leave:async()=>{P=[];await window.__relay(id,n,null)}}}})}};
(async()=>{const s=L.serve('src',port),b=await L.launch();const U=`http://localhost:${port}/`;
const mk=async(id,name,save,style)=>{const c=await b.newContext({viewport:{width:640,height:340},serviceWorkers:'block'});await c.exposeFunction('__relay',(i,n,d)=>{rooms[n]??={};if(d){rooms[n][i]=JSON.parse(JSON.stringify(d));sends++;big=Math.max(big,JSON.stringify(d).length)}else delete rooms[n][i];push(n)});
 await c.addInitScript(mock,id);await c.addInitScript(([s,n,k])=>{localStorage.online??=s;localStorage.prefs=JSON.stringify({name:n,coat:5,style:k,helmet:false,level:1,sound:false,skyV2:true,dayMode:0,fpsDefault60:true})},[JSON.stringify({...L.base,...save}),name,style]);
 const p=await c.newPage();p.errors=0;pages[id]=p;p.on('pageerror',e=>{p.errors++;console.log(id,'PAGEERR',e.message.slice(0,200))});p.setDefaultTimeout(40000);await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('toast')?.hidden,null,{timeout:45000});return p};
const [A,B]=await Promise.all([mk('aaa','Ali',{x:-74.3,z:81,a:-Math.PI/2},14),mk('bbb','Ayşe',{x:-73.6,z:81.9,a:-Math.PI/2},15)]);
await A.evaluate(()=>document.getElementById('online').click());await A.getByText('Yeni oda oluştur').click();await A.waitForFunction(()=>/Oda kodu/.test(document.getElementById('sheet').textContent));
const code=(await A.locator('#sheet input').inputValue()).split('#')[1];await A.keyboard.press('Escape');
await B.evaluate(c=>{location.hash=c;document.getElementById('online').click()},code);await B.waitForFunction(()=>document.querySelector('#sheet input')?.value.length>3);await B.getByText('Odaya katıl').click();await B.waitForFunction(()=>__peers.length===1);await A.waitForFunction(()=>__peers.length===1);
const T=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''));
for(const p of [A,B]){await p.waitForFunction(()=>/Camiye gir/.test(document.getElementById('interact').textContent));await p.evaluate(()=>document.getElementById('interact').click())}
await A.waitForFunction(()=>/Namaz kıl/.test(document.getElementById('interact').textContent));await B.waitForFunction(()=>/Namaz kıl/.test(document.getElementById('interact').textContent));
T('ikisi de içeride',await A.evaluate(()=>Math.hypot(__peers[0].x-__me.x,__peers[0].z-__me.z)<3&&__me.x<-77));
await A.evaluate(()=>document.getElementById('interact').click());await A.waitForTimeout(500);await B.evaluate(()=>document.getElementById('interact').click());
await A.waitForFunction(()=>__me.pr?.s===1);await B.waitForFunction(()=>__me.pr?.s===1);await A.waitForTimeout(6000);
const uyum=await B.waitForFunction(()=>__me.pr.t>5&&Math.abs(__me.pr.t-__peers[0].pr.t)<.6,null,{timeout:45000}).then(()=>true,()=>false);T('sonradan gelen birlikte kılar',uyum,(await B.evaluate(()=>[__me.pr.t,__peers[0].pr.t].map(q=>q.toFixed(1)))).join(' / '));
const a=await A.evaluate(()=>({me:__me.pr,peer:__peers[0].pr})),v=await B.evaluate(()=>({me:__me.pr,peer:__peers[0].pr}));
T('arkadaşın namazı gelir',a.peer?.s===1&&v.peer?.s===1,JSON.stringify([a.peer,v.me]));
const fark=await Promise.all([A.evaluate(()=>__me.pr.t),B.evaluate(()=>__peers[0].pr.t)]);T('arkadaş aynı anı görür',Math.abs(fark[0]-fark[1])<1.2,fark.map(q=>q.toFixed(1)).join(' / '));
// ikisi de secdeye getirilir: arkadaşın gövdesi eğilmiş çizilir
await A.evaluate(()=>{__me.pr.t=18});await A.waitForTimeout(1500);const bow=await B.evaluate(()=>{let m=0;__view.scene.traverse(o=>{if(o.userData.bow>m&&o.userData.rig&&o.visible)m=o.userData.bow});return m});T('arkadaşın eğilmesi görünür',bow>.8,bow.toFixed(2));
await A.screenshot({path:'kare21/duo-a.png'});await B.screenshot({path:'kare21/duo-b.png'});
await A.evaluate(()=>document.getElementById('interact').click());await A.waitForFunction(()=>!__me.pr);await B.waitForFunction(()=>!__peers[0].pr,null,{timeout:9000}).then(()=>T('bitirince arkadaşta da biter',true),()=>T('bitirince arkadaşta da biter',false));
T('öbürü kılmayı sürdürür',await B.evaluate(()=>__me.pr?.s===1));
await A.evaluate(()=>[...document.querySelectorAll('#acts button,#mount,#interact,button')].find(b=>/Dışarı çık/.test(b.textContent)&&!b.hidden).click());await A.waitForFunction(()=>__me.x>-76);T('çıkan kapının önündedir',true);
T('sayfa hatası yok',A.errors+B.errors===0,A.errors+B.errors);T('gönderilen veri küçük',big<16000,big+' harf');
await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)});
