// real multi-touch through the browser's own input pipeline
const L=require('./lib.cjs');const dir=process.argv[2]||'src';
(async()=>{const s=L.serve(dir,8210),b=await L.launch();let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const ctx={viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1};
async function start(save){const p=await L.open(b,'http://localhost:8210/',{x:30,z:0,a:0,...save},{ctx});const c=await p.context().newCDPSession(p);
 const f=new Map();const send=(type)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:[...f].map(([id,[x,y]])=>({x,y,id}))});
 p.t={down:async(id,x,y)=>{f.set(id,[x,y]);await send('touchStart')},move:async(id,x,y,n=6)=>{const[a,z]=f.get(id);for(let i=1;i<=n;i++){f.set(id,[a+(x-a)*i/n,z+(y-z)*i/n]);await send('touchMove')}},up:async id=>{f.delete(id);await send(f.size?'touchMove':'touchEnd')},upReal:async id=>{const [x,y]=f.get(id);f.delete(id);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:f.size?[{x,y,id}]:[]})},cancel:async()=>{f.clear();await c.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})}};
 p.pos=()=>p.evaluate(()=>new Promise(r=>setTimeout(()=>r(JSON.parse(localStorage.getItem('save'))),3200)));return p}
const pad=p=>p.evaluate(()=>{const r=document.getElementById('pad').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,r.width]});
const at=(p,id)=>p.evaluate(i=>{const r=document.getElementById(i).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},id);
// expose live state
const live=p=>p.evaluate(()=>window.__me?({x:__me.x,z:__me.z,a:__me.a,v:__me.v,turn:__me.turn}):null);
const which=process.argv[3];
if(!which||which==='1'){let p=await start({});if(!await live(p)){console.log('no live hook');}
 let [x,y]=await pad(p);await p.t.down(1,x,y);await p.t.move(1,x+42,y);await p.waitForTimeout(700);let a=await live(p);
 // turn the camera with the second finger while still pushing the stick
 await p.t.down(2,600,150);await p.t.move(2,800,150,10);await p.waitForTimeout(300);let c=await live(p);
 T('kamera dönünce yürüyüş yönü de döner',Math.abs(Math.atan2(Math.sin(c.a-a.a),Math.cos(c.a-a.a)))>.5,((c.a-a.a)*57.3).toFixed(0)+'°');
 await p.t.upReal(2);await p.t.upReal(1);await p.waitForTimeout(300);let d=await live(p);T('parmaklar kalkınca durur',d.v===0,d.v);
 await p.context().close()}
if(!which||which==='2'){let p=await start({x:0,z:66,ride:true,b:1});
 let r=await at(p,'right'),l=await at(p,'left'),g=await at(p,'gas');
 await p.t.down(1,...g);await p.waitForTimeout(450);await p.t.upReal(1);await p.t.down(2,...r);await p.waitForTimeout(220);let a=await live(p);await p.t.move(2,...l,4);await p.waitForTimeout(260);let c=await live(p);
 T('sağdan sola kayınca sola döner',c.turn<-.05&&c.v>.5,'önce '+a.turn?.toFixed(2)+' sonra '+c.turn?.toFixed(2)+' hız '+c.v.toFixed(1));
 await p.t.upReal(2);await p.waitForTimeout(200);
 await p.t.down(2,...r);await p.t.down(3,...l);await p.waitForTimeout(120);await p.t.upReal(3);await p.waitForTimeout(260);let d=await live(p);T('sol bırakılınca basılı sağ çalışır',d.turn>.05,'dönüş '+d.turn?.toFixed(2)+' hız '+d.v.toFixed(1));
 await p.context().close()}
if(!which||which==='3'){let p=await start({});let [x,y]=await pad(p);
 // the browser swallows a pointerup: the stick must not stay pushed
 await p.t.down(1,x,y);await p.t.move(1,x+42,y);await p.waitForTimeout(200);
 await p.evaluate(()=>{for(const n of['pointerup','pointercancel','lostpointercapture'])window.addEventListener(n,window.__eat=e=>{e.stopImmediatePropagation()},{capture:true})});
 await p.t.upReal(1);await p.waitForTimeout(300);let a=await live(p);T('kaçan parmak kaldırma olayında durur',a.v===0,a.v);
 await p.evaluate(()=>{for(const n of['pointerup','pointercancel','lostpointercapture'])window.removeEventListener(n,window.__eat,{capture:true})});
 await p.t.down(5,x,y);await p.t.move(5,x,y-42);await p.waitForTimeout(400);let c=await live(p);const cam=await p.evaluate(()=>__cam());T('sonraki dokunuş çubuğu yeniden alır',c.v>1&&Math.cos(c.a-cam)>.9,'v '+c.v+' kamera farkı '+((c.a-cam)*57.3).toFixed(0)+'°');await p.t.upReal(5);
 // thumb drifts far right, then comes back a little: must turn left at once
 await p.t.down(6,x,y);await p.t.move(6,x+190,y,12);await p.waitForTimeout(150);let e=await live(p);await p.t.move(6,x+125,y,8);await p.waitForTimeout(250);let f=await live(p);T('uzağa kayan parmak geri gelince hemen sola döner',Math.sin(f.a)<-.4,'sağ '+Math.sin(e.a).toFixed(2)+' sonra '+Math.sin(f.a).toFixed(2));await p.t.upReal(6);
 await p.context().close()}
if(!which||which==='4'){let p=await start({});
 const z=()=>p.evaluate(()=>visualViewport.scale);
 for(const [n,x,y]of[['sahne',520,200],['harita',60,60],['boş alan',420,60]]){for(let i=0;i<2;i++){await p.t.down(1,x,y);await p.waitForTimeout(40);await p.t.upReal(1);await p.waitForTimeout(70)}await p.waitForTimeout(450);T('çift dokunma yakınlaştırmaz: '+n,await z()===1,await z());if(!await p.evaluate(()=>document.getElementById('modal').hidden))await p.evaluate(()=>document.querySelector('#sheet .round').click())}
 // a second finger must be able to press a normal button while the stick is held
 let [x,y]=await pad(p);await p.t.down(1,x,y);await p.t.move(1,x,y+30);let m=await at(p,'phone');await p.t.down(2,...m);await p.waitForTimeout(60);await p.t.upReal(2);await p.waitForTimeout(200);T('çubuk basılıyken telefon tuşu açılır',await p.evaluate(()=>!document.getElementById('modal').hidden));
 await p.t.cancel();await p.context().close()}
console.log(ok+' geçti, '+bad+' kaldı');await b.close();s.close()})().catch(e=>{console.log(e.stack);process.exit(1)})
