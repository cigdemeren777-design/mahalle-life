// node silah2.cjs <port> : tutuşa yandan, önden, arkadan bakar; polis nişanı
const L=require('./lib.cjs'),fs=require('fs');const o=fs.readFileSync;fs.readFileSync=function(f,...a){let s=o.call(fs,f,...a);if(String(f).endsWith('src/game.js')&&typeof s==='string'){const n=s.length;s=s.replace('        // Oyuncunun ekrandaki yeri:','        if(window.__dbg){const[ax,ay,az,bx,by,bz]=window.__dbg(L);r.position.set(ax,ay,az);r.lookAt(bx,by,bz);r.fov=30;r.updateProjectionMatrix()}\n        // Oyuncunun ekrandaki yeri:');if(s.length===n)throw Error('yama')}return s};
(async()=>{const port=+process.argv[2]||9935;L.serve('src',port,"window.__setCam=(y,p)=>{camYaw=y;camPitch=p};window.__fk=fightKey;window.__people=(r)=>people(me,worldTime,r);");const b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{x:2,z:-60,a:0,ride:false,xp:0,gun:+(process.argv[3]||0),arsenal:3},{settle:900,prefs:{level:2,sound:false},ctx:{viewport:{width:520,height:560}}});
await p.evaluate(()=>{document.getElementById('hud').style.opacity=0;__fk('silah',true);__fk('silah',true)});await p.waitForTimeout(900);
const views={yan:[2.6,1.45,0],on:[1.1,1.5,-2.6],arka:[.7,1.7,2.6],sol:[-2.6,1.45,-.4]};const fl=[];
for(const [n,v] of Object.entries(views)){await p.evaluate(v=>{window.__dbg=L=>[L.x+v[0],v[1],L.z+v[2],L.x,1.25,L.z-.2]},v);await p.evaluate(()=>__setCam(0,0));await p.waitForTimeout(500);await p.screenshot({path:`kare/tut_${n}.png`})}
await p.evaluate(()=>{window.__dbg=L=>[L.x+.5,1.5,L.z-1.9,L.x+.1,1.35,L.z-.3]});await p.waitForTimeout(400);await p.screenshot({path:'kare/tut_yakin.png'});
await p.evaluate(()=>{window.__dbg=L=>[L.x+2.6,1.45,L.z,L.x,1.25,L.z-.2];__fk('vur',true)});await p.waitForTimeout(250);await p.screenshot({path:'kare/tut_ates.png'});await p.waitForTimeout(2500);
await p.screenshot({path:'kare/tut_dol.png'});
await p.evaluate(()=>{__fk('vur',false);window.__dbg=null});console.log('hata',p.errors.length);await b.close();process.exit(0)})().catch(e=>{console.log('X',e);process.exit(1)});
