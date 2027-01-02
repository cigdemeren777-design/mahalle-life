// node kan.cjs <port> [gece] : bıçak, silah, yaralının izi, yerde yatan; kan kapalıyken
const L=require('./lib.cjs'),fs=require('fs');const o=fs.readFileSync;fs.readFileSync=function(f,...a){let s=o.call(fs,f,...a);if(String(f).endsWith('src/game.js')&&typeof s==='string'){const n=s.length;s=s.replace('        // Oyuncunun ekrandaki yeri:','        if(window.__dbg){const[ax,ay,az,bx,by,bz]=window.__dbg(L);r.position.set(ax,ay,az);r.lookAt(bx,by,bz);r.fov=45;r.updateProjectionMatrix()}\n        // Oyuncunun ekrandaki yeri:');if(s.length===n)throw Error('yama')}return s};
const gece=process.argv[3]==='gece';
(async()=>{const port=+process.argv[2]||9936;L.serve('src',port,"window.__me=()=>me;window.__fk=fightKey;window.__people=(r)=>people(me,worldTime,r);window.__prefs=prefs;window.__view=()=>view;");const b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{x:0,z:-33.2,a:-1.57,ride:false,xp:0,gun:0,arsenal:3},{settle:900,prefs:{level:2,sound:false,dayMode:gece?1:0},ctx:{viewport:{width:640,height:520}}});
await p.evaluate(()=>{document.getElementById('hud').style.opacity=0});
const near=async(d)=>p.evaluate((d)=>{const m=__me();const q=__people(60).filter(a=>!a.down&&a.k==='w').sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z))[0];if(!q)return null;m.x=q.x+d;m.z=q.z;m.a=-Math.PI/2;window.__q=q.k+q.i;return q.k+q.i},d);
const eye=(f)=>p.evaluate(`window.__dbg=${f}`);
const g=gece?'g_':'';
await p.evaluate(()=>__fk('silah',true));console.log('kim',await near(1));
await eye('L=>[L.x-.2,2.3,L.z+4.2,L.x-.7,.8,L.z]');
for(let i=0;i<3;i++){await p.evaluate(()=>{const m=__me();const t=(m.mob||[]).find(a=>a.k+a.i===__q);if(t){m.x=t.x+.95;m.z=t.z;m.a=-Math.PI/2}__fk('vur',true)});await p.waitForTimeout(170);await p.screenshot({path:`kare/kan_${g}b${i}.png`});await p.evaluate(()=>__fk('vur',false));await p.waitForTimeout(420);}
await p.waitForTimeout(1500);await eye('L=>{const t=(__me().mob||[]).find(a=>a.k+a.i===__q)||L;return[t.x+.4,2.6,t.z+4.4,t.x,.3,t.z]}');await p.waitForTimeout(2500);await p.screenshot({path:`kare/kan_${g}iz.png`});
console.log(await p.evaluate(()=>{const v=__view().street||0;return JSON.stringify((__me().mob||[]).map(a=>[a.k+a.i,a.st,Math.round(a.hp),a.down]))}));
// silah
await p.evaluate(()=>{__me().mob=[];__me().law&&(__me().law.h=0);__me().life=100});await p.evaluate(()=>__fk('silah',true));console.log('kim',await near(4));
await eye('L=>[L.x-2,2.2,L.z+4.6,L.x-4,.9,L.z]');await p.waitForTimeout(500);
await p.evaluate(()=>__fk('vur',true));for(let i=0;i<4;i++){await p.waitForTimeout(130);await p.screenshot({path:`kare/kan_${g}s${i}.png`})}await p.evaluate(()=>__fk('vur',false));
await p.waitForTimeout(600);for(let i=0;i<5;i++){await p.evaluate(()=>{const m=__me();const t=(m.mob||[]).find(a=>a.k+a.i===__q);if(t&&!t.down){m.x=t.x+3;m.z=t.z;m.a=-Math.PI/2}__fk('vur',true)});await p.waitForTimeout(260);await p.evaluate(()=>__fk('vur',false));await p.waitForTimeout(260)}
await eye('L=>{const t=(__me().mob||[]).find(a=>a.k+a.i===__q)||L;return[t.x+.4,2.6,t.z+3.6,t.x,.2,t.z]}');await p.waitForTimeout(3500);await p.screenshot({path:`kare/kan_${g}yer.png`});
console.log(await p.evaluate(()=>JSON.stringify((__me().mob||[]).map(a=>[a.k+a.i,a.st,Math.round(a.hp),a.down]))));
console.log('hata',p.errors.length,p.errors.slice(0,3));await b.close();process.exit(0)})().catch(e=>{console.log('X',e);process.exit(1)});
