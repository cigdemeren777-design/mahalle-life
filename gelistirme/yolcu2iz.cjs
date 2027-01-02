// iki oyuncu aynı odada: kavga, polis, selam, oyuncular arası yumruk, bozuk veri
const L=require('./lib.cjs');const part=process.argv[2]||'a';const port=8560+(part.charCodeAt(0)-97);
const rooms={},pages={};let sends=0,big=0;const push=n=>{for(const id in rooms[n])pages[id]?.evaluate(([n,s])=>window.__got?.(n,s),[n,rooms[n]]).catch(()=>{})};
const mock=id=>{let P=Object.freeze([]);window.__got=(n,s)=>{P=Object.freeze(Object.entries(s).map(([k,v])=>({peer:k,kind:'viewer',sameTab:k===id,isMe:k===id,by:null,guest:false,presence:v,updatedAt:Date.now()})))};
 window.claude={use:async()=>({join:async n=>{await window.__relay(id,n,{});let me={};return{name:n,peers:()=>P,presence:async p=>{Object.assign(me,p);await window.__relay(id,n,me)},onConnection:()=>()=>{},leave:async()=>{P=[];await window.__relay(id,n,null)}}}})}};
(async()=>{const s=L.serve('src',port),b=await L.launch();const U=`http://localhost:${port}/`;
const mk=async(id,name,save,coat)=>{const c=await b.newContext({viewport:{width:852,height:393},serviceWorkers:'block'});await c.exposeFunction('__relay',(i,n,d)=>{rooms[n]??={};if(d){rooms[n][i]=JSON.parse(JSON.stringify(d));sends++;big=Math.max(big,JSON.stringify(d).length)}else delete rooms[n][i];push(n)});
 await c.addInitScript(mock,id);await c.addInitScript(([s,n,k])=>{localStorage.online??=s;localStorage.prefs=JSON.stringify({name:n,coat:5,style:k,heroV1:true,skyV2:true,dayMode:0,helmet:false,level:1,fpsDefault60:true})},[JSON.stringify({...L.base,...save}),name,coat]);
 const p=await c.newPage();p.errors=0;pages[id]=p;p.on('pageerror',e=>{p.errors++;console.log(id,'PAGEERR',e.message.slice(0,200))});p.setDefaultTimeout(30000);await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('toast')?.hidden,null,{timeout:45000});return p};
const [A,B]=await Promise.all([mk('aaa','Ayse',{x:-5,z:12,a:0,ride:true,b:1,xp:3},14),mk('bbb','Veli',{x:-3,z:15,a:-.7},15)]);
await A.evaluate(()=>document.getElementById('online').click());await A.getByText('Yeni oda oluştur').click();await A.waitForFunction(()=>/Oda kodu/.test(document.getElementById('sheet').textContent));
const code=(await A.locator('#sheet input').inputValue()).split('#')[1];await A.keyboard.press('Escape');
await B.evaluate(c=>{location.hash=c;document.getElementById('online').click()},code);await B.waitForFunction(()=>document.querySelector('#sheet input')?.value.length>3);await B.getByText('Odaya katıl').click();await B.waitForFunction(()=>__peers.length===1);await A.waitForFunction(()=>__peers.length===1);
const T=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''));

const araba=part!=='a',hangi={a:1,b:2,c:16}[part];setTimeout(()=>{console.log('SÜRE');process.exit(2)},150000);
await A.evaluate(c=>{const m=__me;delete m.park;delete m.kp;m.ride=true;m.b=c;m.fleet[c]??={color:c===16?'#0b0c0f':'#2b9194',kit:false};m.x=0;m.z=90;m.a=0;m.v=0},hangi);
await B.evaluate(()=>{const m=__me;delete m.park;m.ride=false;m.x=1.7;m.z=90.5});
const txt=()=>B.locator('#interact').innerText();await B.waitForFunction(()=>/bin · Ayse/.test(document.getElementById('interact').textContent),null,{timeout:9000}).catch(()=>{});
T('binme düğmesi çıkar',/bin · Ayse/.test(await txt()),await txt());await B.screenshot({path:'kare/yolcu_'+part+'0.png'});
await B.evaluate(()=>document.getElementById('interact').click());await A.waitForFunction(()=>__me.mate===true,null,{timeout:6000}).catch(()=>{});
T('sürücü yolcuyu bilir',await A.evaluate(()=>__me.mate===true));T('sürücüye yazı',/Veli/.test(await A.locator('#toast').innerText()),await A.locator('#toast').innerText());
await A.waitForTimeout(1200);await A.screenshot({path:'kare/yolcu_'+part+'1.png'});await B.screenshot({path:'kare/yolcu_'+part+'2.png'});
T('yürüme tuşları gizli',!(await B.locator('#pad').isVisible())&&!(await B.locator('#run').isVisible())&&await B.locator('#mount').innerText()==='İn');
const z0=await B.evaluate(()=>__me.z);await A.keyboard.down('KeyW');await A.waitForTimeout(3500);
await B.screenshot({path:'kare/yolcu_'+part+'3.png'});
await A.waitForTimeout(500);const f=await Promise.all([A,B].map(p=>p.evaluate(()=>[__me.x,__me.z,__me.v])));T('yolcu birlikte gider',z0-f[1][1]>8&&Math.hypot(f[0][0]-f[1][0],f[0][1]-f[1][1])<3+.6*f[0][2],JSON.stringify(f));
await A.keyboard.up('KeyW');await A.keyboard.down('Space');await A.waitForFunction(()=>Math.abs(__me.v)<.1,null,{timeout:9000}).catch(()=>{});await A.keyboard.up('Space');for(let i=0;i<14;i++){const q=await Promise.all([A,B].map(p=>p.evaluate(()=>[+__me.z.toFixed(2),+(__me.v||0).toFixed(2)])));console.log('iz',i*300,JSON.stringify(q));await A.waitForTimeout(300)}process.exit(0);
const g=await Promise.all([A,B].map(p=>p.evaluate(()=>[__me.x,__me.z,__me.life])));T('durunca aynı yerde',Math.hypot(g[0][0]-g[1][0],g[0][1]-g[1][1])<.3,JSON.stringify(g));
await B.evaluate(()=>document.getElementById('mount').click());await A.waitForTimeout(700);const h=await Promise.all([A,B].map(p=>p.evaluate(()=>[__me.x,__me.z])));const d=Math.hypot(h[0][0]-h[1][0],h[0][1]-h[1][1]);T('yanına iner',d>.7&&d<3&&await B.evaluate(()=>!__me.seat)&&await A.evaluate(()=>!__me.mate),d.toFixed(2));
await B.waitForFunction(()=>/bin · Ayse/.test(document.getElementById('interact').textContent),null,{timeout:5000}).catch(()=>{});await B.evaluate(()=>document.getElementById('interact').click());await A.waitForFunction(()=>__me.mate===true,null,{timeout:5000}).catch(()=>{});
await A.evaluate(()=>document.getElementById('mount').click());await A.waitForTimeout(1500);T('sürücü inince yolcu da iner',await B.evaluate(()=>!__me.seat)&&await A.evaluate(()=>!__me.ride));await B.screenshot({path:'kare/yolcu_'+part+'4.png'});
// giderken "İn": yolcu düşer, yuvarlanır, canı çok az gider; sürücü yoluna devam eder
await A.evaluate(()=>{const m=__me;m.ride=true;delete m.park;m.x=0;m.z=100;m.a=0;m.v=0});await B.evaluate(()=>{const m=__me;m.ride=false;delete m.park;m.x=1.7;m.z=100.5;m.life=100});
await B.waitForFunction(()=>/bin · Ayse/.test(document.getElementById('interact').textContent),null,{timeout:7000}).catch(()=>{});await B.evaluate(()=>document.getElementById('interact').click());await A.waitForFunction(()=>__me.mate===true,null,{timeout:6000}).catch(()=>{});
await A.keyboard.down('KeyW');await A.waitForFunction(()=>Math.abs(__me.v)>7,null,{timeout:15000}).catch(()=>{});await B.waitForTimeout(400);const q0=await B.evaluate(()=>[__me.x,__me.z,__me.life]);await B.evaluate(()=>{window.__az=1e9;const f=()=>{__az=Math.min(__az,__me.life);requestAnimationFrame(f)};f();document.getElementById('mount').click()});await B.waitForTimeout(350);await B.screenshot({path:'kare/yolcu_'+part+'5.png'});
const q1=await B.evaluate(()=>[!!__me.seat,__me.f?.down||0]);await B.waitForTimeout(3500);const q2=await B.evaluate(()=>[__me.x,__me.z,__az,__me.dead||0]);await A.keyboard.up('KeyW');
T('giderken inen düşer',!q1[0]&&q1[1]>0,JSON.stringify(q1));T('yuvarlanır, canı çok az gider',Math.hypot(q2[0]-q0[0],q2[1]-q0[1])>3&&q0[2]-q2[2]>0&&q0[2]-q2[2]<=12&&!q2[3],JSON.stringify([q0,q2]));T('sürücü yoluna devam eder',await A.evaluate(()=>__me.ride&&!__me.mate));
T('sayfa hatası yok',!(A.errors+B.errors));await b.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)})
