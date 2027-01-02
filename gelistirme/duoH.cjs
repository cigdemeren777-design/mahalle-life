// iki oyuncu: kıyafet, taksi müşterisi, eve misafir, odada sohbet, bozuk veri
const L=require('./lib.cjs');const part=process.argv[2]||'a';const port=8470;
const rooms={},pages={};let sends=0,big=0;const push=n=>{for(const id in rooms[n])pages[id]?.evaluate(([n,s])=>window.__got?.(n,s),[n,rooms[n]]).catch(()=>{})};
const mock=id=>{let P=Object.freeze([]);window.__got=(n,s)=>{P=Object.freeze(Object.entries(s).map(([k,v])=>({peer:k,kind:'viewer',sameTab:k===id,isMe:k===id,by:null,guest:false,presence:v,updatedAt:Date.now()})))};
 window.claude={use:async()=>({join:async n=>{await window.__relay(id,n,{});let me={};return{name:n,peers:()=>P,presence:async p=>{Object.assign(me,p);await window.__relay(id,n,me)},onConnection:()=>()=>{},leave:async()=>{P=[];await window.__relay(id,n,null)}}}})}};
(async()=>{const s=L.serve('src',port),b=await L.launch();const U=`http://localhost:${port}/`;
const mk=async(id,name,save,coat)=>{const c=await b.newContext({viewport:{width:640,height:340},serviceWorkers:'block'});await c.exposeFunction('__relay',(i,n,d)=>{rooms[n]??={};if(d){rooms[n][i]=JSON.parse(JSON.stringify(d));sends++;big=Math.max(big,JSON.stringify(d).length)}else delete rooms[n][i];push(n)});
 await c.addInitScript(mock,id);await c.addInitScript(([s,n,k])=>{localStorage.online??=s;localStorage.prefs=JSON.stringify({name:n,coat:k,style:k,helmet:false,level:0,fpsDefault60:true})},[JSON.stringify({...L.base,...save}),name,coat]);
 const p=await c.newPage();p.errors=0;pages[id]=p;p.on('pageerror',e=>{p.errors++;console.log(id,'PAGEERR',e.message.slice(0,200))});p.setDefaultTimeout(30000);await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('toast')?.hidden,null,{timeout:45000});return p};
const pos=[{x:-6.9,z:40.6,a:0,cash:500,ev:1,dolap:2**25-1,wear:[2,10,13,19,0]},{x:-4,z:44,a:0,cash:500}];
const [A,B]=await Promise.all([mk('aaa','Ali',pos[0],5),mk('bbb','Veli',pos[1],2)]);
await A.evaluate(()=>document.getElementById('online').click());await A.getByText('Yeni oda oluştur').click();await A.waitForFunction(()=>/Oda kodu/.test(document.getElementById('sheet').textContent));
const code=(await A.locator('#sheet input').inputValue()).split('#')[1];await A.keyboard.press('Escape');
await B.evaluate(c=>{location.hash=c;document.getElementById('online').click()},code);await B.waitForFunction(()=>document.querySelector('#sheet input')?.value.length>3);await B.getByText('Odaya katıl').click();await B.waitForFunction(()=>__peers.length===1);await A.waitForFunction(()=>__peers.length===1);
const T=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''));
const wait=(p,f,x,t=15000)=>p.waitForFunction(f,x,{timeout:t}).then(()=>true,()=>false);
T('kıyafet arkadaşa gider',await wait(B,()=>__peers[0]?.wear?.[0]===2&&__peers[0].wear[3]===19),JSON.stringify(await B.evaluate(()=>__peers[0].wear)));
await B.waitForTimeout(800);await B.screenshot({path:'kareler/duoH-0.png'});
await A.evaluate(()=>__mk.act('taksiBasla'));
T('taksi arkadaşta görünür',await wait(B,()=>__peers[0].b===12&&__peers[0].ride));
await wait(A,()=>__me.taksi?.st===1,null,30000);
await A.evaluate(()=>{const [x,z,a]=__me.taksi.at,h=a-Math.PI/2;Object.assign(__me,{x:x+3.6*Math.sin(a),z:z-3.6*Math.cos(a),a:h,v:0})});
const on=await wait(A,()=>__me.taksi?.st===3,null,25000);const who=await A.evaluate(()=>[__me.fare,__me.taksi.who]);
T('müşteri biner',on,who.join());
T('müşteri arkadaşın ekranında da arabada',await wait(B,f=>__peers[0].fare===f,who[0]));
await B.evaluate(()=>{const q=__peers[0];Object.assign(__me,{x:q.x+3,z:q.z+4})});await B.waitForTimeout(1500);await B.screenshot({path:'kareler/duoH-1.png'});
await A.evaluate(()=>{const a=__aim();Object.assign(__me,{x:a.x+3,z:a.z+1,v:0})});await wait(A,()=>__me.taksi?.n>0);
T('inince arkadaşta da iner',await wait(B,()=>!__peers[0].fare));
await A.evaluate(()=>{Object.assign(__me,{x:-2.1,z:30,a:Math.PI,v:0})});await A.waitForTimeout(400);await A.evaluate(()=>__mk.act('taksiBitir'));T('vardiya biter',await wait(A,()=>!__me.taksi));
// arkadaş, ev sahibi içerideyken girer
for(const p of [A,B])await p.evaluate(()=>{Object.assign(__me,{x:60.3,z:27,a:1.57,ride:false,v:0})});await B.waitForTimeout(700);
T('misafirin düğmesi',true,await B.evaluate(()=>document.getElementById('interact').textContent));
const q=await A.locator('#interact');await q.click();T('sahibi girer',await wait(A,()=>__me.x>62));
await wait(B,()=>__peers[0].x>62);await B.waitForTimeout(400);await B.locator('#interact').click();T('misafir girer',await wait(B,()=>__me.x>62),await B.evaluate(()=>document.getElementById('toast').textContent));
await B.waitForTimeout(900);await B.screenshot({path:'kareler/duoH-2.png'});
// odadayken sohbet
await B.evaluate(()=>{delete __me.door;Object.assign(__me,{x:-14.2,z:20.6,a:-.6})});await B.waitForTimeout(900);const id=await B.evaluate(()=>document.getElementById('interact').textContent==='Tayfayla konuş'?'interact':'extra');await B.locator('#'+id).click();
T('odadayken tayfa sohbeti',await wait(B,()=>!document.getElementById('stage').hidden));await B.waitForTimeout(1200);T('sohbet kendiliğinden kapanmaz',await B.evaluate(()=>!!__stage.chatting));await B.keyboard.press('Escape');T('Escape kapatır',await wait(B,()=>!__stage.on));
// bozuk veri
const room=Object.keys(rooms)[0];for(const d of [{s:{x:1,z:1,wear:'<b>',coat:99,ev:77,fare:-4,b:12,ride:true}},{s:{x:1,z:1,wear:[99,-1,'x',null,{}],coat:'z',fare:1e9,style:15}},{s:{x:1,z:1,wear:{length:5},ev:{},fare:NaN,b:12,ride:true}}]){rooms[room].ccc=d;push(room);await A.waitForTimeout(700)}
const r=await A.evaluate(()=>{const p=__peers.find(q=>q.tag==='ccc');return p&&{w:p.wear,c:p.coat,e:p.ev,f:p.fare}});T('bozuk veri zarar vermez',!!r&&!A.errors&&!B.errors,JSON.stringify(r));
console.log('en büyük paket',big,'bayt; sayfa hatası',A.errors+B.errors);await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)})
