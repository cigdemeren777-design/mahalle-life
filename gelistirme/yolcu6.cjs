// yolcu ayrıntıları: node yolcu6.cjs uc | dokun | ses | kopma   (her biri ayrı çalışır)
const L=require('./lib.cjs');const part=process.argv[2]||'uc',port=8490+['uc','dokun','ses','kopma','tipler'].indexOf(part);
const rooms={},pages={};const push=n=>{for(const id in rooms[n])pages[id]?.evaluate(([n,s])=>window.__got?.(n,s),[n,rooms[n]]).catch(()=>{})};
const mock=id=>{let P=Object.freeze([]);window.__got=(n,s)=>{P=Object.freeze(Object.entries(s).map(([k,v])=>({peer:k,kind:'viewer',sameTab:k===id,isMe:k===id,by:null,guest:false,presence:v,updatedAt:Date.now()})))};
 window.claude={use:async()=>({join:async n=>{await window.__relay(id,n,{});let me={};return{name:n,peers:()=>P,presence:async p=>{Object.assign(me,p);await window.__relay(id,n,me)},onConnection:()=>()=>{},leave:async()=>{P=[];await window.__relay(id,n,null)}}}})};
 // motor sesi: osilatörün perdesi ve ses yüksekliği yakalanır (zaman sabiti 0.032 yalnızca motorun ses düğmesinde)
 const w=OscillatorNode.prototype.setPeriodicWave,t=AudioParam.prototype.setTargetAtTime;OscillatorNode.prototype.setPeriodicWave=function(q){window.__motor=this.frequency;return w.call(this,q)};
 AudioParam.prototype.setTargetAtTime=function(v,a,c){if(this===window.__motor)window.__hz=v;if(c===0.032&&v)window.__ses=v;if(c===0.02&&v>.1)window.__hz=v*100;if(c===0.031||c===0.041)window.__ses=v;return t.call(this,v,a,c)}};
let muted=null; // sunucudan geçici düşürülen oyuncu
setTimeout(()=>{console.log('FAIL süre doldu');process.exit(2)},110000);
(async()=>{const s=L.serve('src',port),b=await L.launch();const U=`http://localhost:${port}/`;const T=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''));
const mk=async(id,name,save,style,touch)=>{const c=await b.newContext({viewport:{width:touch?844:640,height:touch?390:340},serviceWorkers:'block',...(touch?{hasTouch:true,isMobile:true}:{})});
 await c.exposeFunction('__relay',(i,n,d)=>{rooms[n]??={};if(d){const v=JSON.parse(JSON.stringify(d));if(i===muted?.id)muted.v=v;else rooms[n][i]=v}else delete rooms[n][i];push(n)});
 await c.addInitScript(mock,id);await c.addInitScript(([s,n,k])=>{localStorage.online??=s;localStorage.prefs=JSON.stringify({name:n,coat:5,style:k,heroV1:true,skyV2:true,dayMode:0,helmet:false,level:0,fpsDefault60:true,sound:true,soundV2:true})},[JSON.stringify({...L.base,...save}),name,style]);
 const p=await c.newPage();p.errors=0;pages[id]=p;p.on('pageerror',e=>{p.errors++;console.log(id,'SAYFA HATASI',e.message.slice(0,200))});p.setDefaultTimeout(30000);await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.getElementById('toast')?.hidden,null,{timeout:45000});return p};
const uc=part==='uc',dk=part==='dokun';
const all=await Promise.all([mk('aaa','Ayse',{x:0,z:90,a:0,ride:true,b:1},14),mk('bbb','Veli',{x:1.7,z:90.4,a:-.7},uc?5:15,dk),...(uc?[mk('ccc','Can',{x:-1.7,z:90.4,a:.7},3)]:[])]),[A,B,C]=all;
await A.evaluate(()=>document.getElementById('online').click());await A.getByText('Yeni oda oluştur').click();await A.waitForFunction(()=>/Oda kodu/.test(document.getElementById('sheet').textContent));
const code=(await A.locator('#sheet input').inputValue()).split('#')[1],oda=()=>Object.keys(rooms)[0];await A.keyboard.press('Escape');
for(const p of all.slice(1)){await p.evaluate(c=>{location.hash=c;document.getElementById('online').click()},code);await p.waitForFunction(()=>document.querySelector('#sheet input')?.value.length>3);await p.getByText('Odaya katıl').click()}
await Promise.all(all.map(p=>p.waitForFunction(n=>__peers.length===n,all.length-1)));
const put=(p,o)=>p.evaluate(o=>{const m=__me;delete m.park;delete m.kp;delete m.seat;Object.assign(m,{v:0},o)},o);
await put(A,{ride:true,b:1,x:0,z:90,a:0});await put(B,{ride:false,x:1.7,z:90.4});C&&await put(C,{ride:false,x:-1.7,z:90.4});
const btn=p=>p.evaluate(()=>{const b=document.getElementById('interact');return b.hidden?'':b.textContent}),toast=p=>p.evaluate(()=>document.getElementById('toast').textContent);
const offer=p=>p.waitForFunction(()=>/bin · Ayse/.test(document.getElementById('interact').textContent)&&!document.getElementById('interact').hidden,null,{timeout:9000}).then(()=>true,()=>false);
const click=(p,id)=>p.evaluate(i=>document.getElementById(i).click(),id),seat=p=>p.evaluate(()=>__me.seat||''),until=(p,f,t=6000,a)=>p.waitForFunction(f,a,{timeout:t}).then(()=>true,()=>false);
const son=async()=>{T('sayfa hatası yok',!all.some(p=>p.errors));await b.close();process.exit(0)};
if(uc){
 T('ikisine de binme düğmesi çıkar',(await Promise.all([offer(B),offer(C)])).every(Boolean));
 await Promise.all([click(B,'interact'),click(C,'interact')]);await A.waitForTimeout(1800);
 const w=[await seat(B),await seat(C)];T('aynı anda binince yalnız biri kalır',w[0]==='aaa'&&w[1]==='',JSON.stringify(w)+' · '+await toast(C));
 T('öbürü yanda ayakta',await C.evaluate(()=>{const p=__peers.find(q=>q.ride);return Math.hypot(__me.x-p.x,__me.z-p.z)>.8}));
 T('dolu motora düğme çıkmaz',!/bin · /.test(await btn(C)),await btn(C));
 // üçüncü kişinin gözünden: yandan bakar
 await C.evaluate(()=>{Object.assign(__me,{x:-3.4,z:89.2,a:1.45})});await C.waitForTimeout(900);await C.evaluate(()=>{const e=new Event('x');});await C.screenshot({path:'kare/uc_can.png'});
 // yolcuya yumruk işlemez
 await C.evaluate(()=>Object.assign(__me,{x:-1.1,z:90.3,a:Math.PI/2}));await C.waitForTimeout(300);const l0=await B.evaluate(()=>__me.life);
 for(let k=0;k<4;k++){await C.evaluate(()=>{__me.a=Math.PI/2;(document.querySelector('[data-move="vur"]')||document.getElementById('vur'))?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:9}))});await C.waitForTimeout(420)}
 T('motordaki yolcuya yumruk işlemez',await B.evaluate(()=>__me.life)===l0&&!(await C.evaluate(()=>__me.atk)),'can '+l0+' · '+JSON.stringify(await C.evaluate(()=>__me.atk||null)));
 await click(B,'mount');T('sürücüye indiği yazılır',await until(A,()=>/Veli indi/.test(document.getElementById('toast').textContent)),await toast(A));
 // Kübra arkadaysa yer yok
 await A.evaluate(()=>{__me.kp={on:true}});await B.waitForTimeout(900);T('Kübra arkadayken düğme çıkmaz',!/bin · /.test(await btn(B))&&!/bin · /.test(await btn(C)),await btn(B));
 await A.evaluate(()=>{delete __me.kp});T('yer açılınca Can da binebilir',await offer(C));await click(C,'interact');await A.waitForTimeout(900);T('Can bindi',await seat(C)==='aaa'&&/Can arkana bindi/.test(await toast(A)),await toast(A));
 await son();
}
if(dk){
 const tap=async id=>{const r=await B.locator('#'+id).boundingBox();await B.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)};
 T('düğme çıkar',await offer(B));await tap('interact');T('parmakla dokununca biner',await until(B,()=>__me.seat==='aaa'));
 await A.waitForTimeout(500);T('sürücü görür',await A.evaluate(()=>__me.mate===true));
 // etrafa bakma: sürükle, bırak, motor giderken kamera orada kalsın
 await B.waitForTimeout(1500);const y0=await B.evaluate(()=>__view.yaw());const cdp=await B.context().newCDPSession(B),pt=(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y,id:1}]});
 await pt('touchStart',250,180);for(let k=1;k<=12;k++)await pt('touchMove',250+k*13,180);await pt('touchEnd');await B.waitForTimeout(700);const y1=await B.evaluate(()=>__view.yaw());
 const fark=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));T('yolcu etrafına bakabilir',fark(y1,y0)>.4,fark(y1,y0).toFixed(2));
 await A.keyboard.down('KeyW');await A.waitForTimeout(3000);const y2=await B.evaluate(()=>__view.yaw());T('kamera çevirdiği yerde kalır',fark(y2,y1)<.15,fark(y2,y1).toFixed(2));await B.screenshot({path:'kare/dokun_yan.png'});
 await A.keyboard.up('KeyW');await A.keyboard.down('Space');await until(A,()=>Math.abs(__me.v)<.1,9000);await A.keyboard.up('Space');await B.waitForTimeout(1100);await tap('mount');T('durunca parmakla iner',await until(B,()=>!__me.seat));
 const z=await B.evaluate(()=>[__me.x,__me.z]);await pt('touchStart',95,300);for(let k=1;k<=6;k++)await pt('touchMove',95,300-k*8);await B.waitForTimeout(1500);await pt('touchEnd');const z2=await B.evaluate(()=>[__me.x,__me.z]);T('indikten sonra çubukla yürür',Math.hypot(z[0]-z2[0],z[1]-z2[1])>1,Math.hypot(z[0]-z2[0],z[1]-z2[1]).toFixed(1)+' m');
 await son();
}
if(part==='ses'){
 const o=()=>B.evaluate(()=>[window.__hz||0,window.__ses||0].map(v=>+v.toFixed(3)));await B.waitForTimeout(600);const a0=await o();T('yürürken motor sesi yok',a0[1]===0,JSON.stringify(a0));
 await offer(B);await click(B,'interact');await B.waitForTimeout(1500);const a1=await o();T('binince motor duyulur',a1[1]>.02&&a1[0]>5,JSON.stringify(a1));
 await A.keyboard.down('KeyW');let top=0,shake=0;for(let k=0;k<9;k++){await B.waitForTimeout(400);const q=await o();top=Math.max(top,q[0])}T('gaz verince ses yükselir',top>a1[0]*1.5,a1[0]+' → '+top);
 T('yolcuda koşma efekti yok',await B.evaluate(()=>!document.getElementById('rush')&&__me.v===0));T('sokak yolcuyu araç hızında görür',await B.evaluate(()=>__me.seatV>5),await B.evaluate(()=>__me.seatV?.toFixed(1)));
 await A.keyboard.up('KeyW');await A.keyboard.down('Space');await until(A,()=>Math.abs(__me.v)<.1,9000);await A.keyboard.up('Space');await B.waitForTimeout(1000);await click(B,'mount');await B.waitForTimeout(700);const a2=await o();T('inince motor sesi susar',a2[1]===0,JSON.stringify(a2));
 // gözaltı: yolcu karakola gider, sürücü kalır
 await offer(B);await click(B,'interact');await until(B,()=>!!__me.seat);await B.evaluate(()=>{__me.law??={h:0,eta:0,lost:0,cuff:0,res:0,ko:0,cars:[],sent:0};__me.law.jail={t:0}});T('gözaltına alınan yolcu araçtan ayrılır',await until(B,()=>!__me.seat));
 await B.waitForTimeout(3800);const st=await B.evaluate(()=>[__me.x,__me.z,!!__me.law?.jail,__me.ride]);T('karakolun önünde kalkar',Math.hypot(st[0],st[1]-90)>8&&!st[3],JSON.stringify(st));T('sürücü motorunda kalır',await A.evaluate(()=>__me.ride&&!__me.law?.jail));
 await son();
}
if(part==='tipler'){
 await offer(B);await click(B,'interact');await until(A,()=>__me.mate===true);const n=await A.evaluate(()=>__mk.length||0);
 // her tip, kasklı ve kasksız
 const kotu=[];for(let k=0;k<16;k++)for(const h of [false,true]){const e=A.errors+B.errors;await B.evaluate(([k,h])=>{__me.style=k;__me.helmet=h;__me.coat=k%6},[k,h]);const ok=await until(A,([k,h])=>__peers[0]?.style===k&&__peers[0]?.helmet===h,3000,[k,h]);await A.waitForTimeout(170);if(!ok||A.errors+B.errors>e)kotu.push(k+(h?'k':''));if(!h&&[0,3,5,9,14].includes(k)){await A.waitForTimeout(250);await A.screenshot({path:'kare/tip'+k+'.png'})}}
 T('16 tip, kasklı ve kasksız arkada çizilir',!kotu.length,kotu.join(' ')||'32 görünüş');
 const kotu2=[],N=await A.evaluate(()=>Object.keys(__me.fleet||{}).length);await B.evaluate(()=>{__me.style=3;__me.helmet=false});
 for(let k=0;k<12;k++){const e=A.errors+B.errors;await A.evaluate(k=>{__me.b=k},k);const ok=await until(B,k=>__peers[0]?.b===k,3000,k);await A.waitForTimeout(350);if(!ok||A.errors+B.errors>e||!(await seat(B)))kotu2.push(k);if([0,4,8,11].includes(k))await A.screenshot({path:'kare/arac'+k+'.png'})}
 T('bütün araçlarda yolcu oturur',!kotu2.length,kotu2.join(' ')||'12 araç');
 await son();
}
if(part==='kopma'){
 await offer(B);await click(B,'interact');await until(A,()=>__me.mate===true);
 muted={id:'aaa',v:rooms[oda()].aaa};delete rooms[oda()].aaa;push(oda());await B.waitForTimeout(1300);T('bağlantı bir an kopunca inmez',await seat(B)==='aaa');rooms[oda()].aaa=muted.v;muted=null;push(oda());await B.waitForTimeout(900);T('bağlantı gelince yolculuk sürer',await seat(B)==='aaa'&&await B.evaluate(()=>__peers.length===1));
 // araç değişince yolcu yeni araçta
 await A.evaluate(()=>{__me.b=2});await B.waitForTimeout(1200);T('sürücü arabaya geçince yolcu arabada',await seat(B)==='aaa');await B.screenshot({path:'kare/kopma_araba.png'});await A.evaluate(()=>{__me.b=1});
 // yolcunun menüsü açıkken de taşınır
 await click(B,'pause').catch(()=>{});await B.waitForTimeout(300);const z0=await B.evaluate(()=>__me.z);await A.keyboard.down('KeyW');await A.waitForTimeout(2600);await A.keyboard.up('KeyW');const z1=await B.evaluate(()=>[__me.z,!document.getElementById('modal').hidden]);T('menü açıkken de araçla gider',z0-z1[0]>4,'menü açık '+z1[1]+' · '+(z0-z1[0]).toFixed(1)+' m');
 await A.keyboard.down('Space');await until(A,()=>Math.abs(__me.v)<.1,9000);await A.keyboard.up('Space');await B.keyboard.press('Escape');
 // kayıt: araçtayken kaydedilen oyun yolcu olarak açılmaz
 muted={id:'aaa',v:rooms[oda()].aaa};delete rooms[oda()].aaa;push(oda());T('sürücü çıkınca yolcu iner',await until(B,()=>!__me.seat,7000),await toast(B));
 T('yolda ayakta',await B.evaluate(()=>!__me.ride&&Number.isFinite(__me.x)&&__me.v===0));
 await son();
}
})().catch(e=>{console.log('FAIL HATA',e.message.slice(0,500));process.exit(1)});
