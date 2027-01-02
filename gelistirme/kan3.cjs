// node kan3.cjs <port> : ağır çekimde sıçrama ve ekran kenarı
const L=require('./lib.cjs'),fs=require('fs');const o=fs.readFileSync;fs.readFileSync=function(f,...a){let s=o.call(fs,f,...a);const t=String(f);if(t.endsWith('src/game.js')&&typeof s==='string'){const n=s.length;s=s.replace('        // Oyuncunun ekrandaki yeri:','        if(window.__dbg){const[ax,ay,az,bx,by,bz]=window.__dbg(L);r.position.set(ax,ay,az);r.lookAt(bx,by,bz);r.fov=30;r.updateProjectionMatrix()}\n        // Oyuncunun ekrandaki yeri:');if(s.length===n)throw Error('yama')}if(t.endsWith('src/streetview.js')){s=String(s).replace('function stepFx(dt) {','function stepFx(dt) {\n dt*=window.__slow||1;')}return s};
(async()=>{const port=+process.argv[2]||9939;L.serve('src',port,"window.__ev=events;window.__prefs=prefs;");const b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{x:0,z:-27,a:-1.57,ride:false,xp:0},{settle:900,prefs:{level:2,sound:false,weather:1},ctx:{viewport:{width:560,height:480}}});
await p.evaluate(()=>{window.__slow=.06;window.__dbg=L=>[L.x-1.1,1.6,L.z+3.2,L.x-1.1,1.15,L.z]});await p.waitForTimeout(400);
for(const [n,x] of [['yumruk',{p:.7}],['bicak',{p:.9,blade:true}],['mermi',{p:.9,shot:true}]]){
 await p.evaluate(x=>{const m=__me;__ev.push({k:'hit',x:m.x-1,z:m.z,y:1.4,dir:-1.57,...x})},x);
 await p.waitForTimeout(1500);await p.screenshot({path:`kare/k3_${n}.png`});await p.evaluate(()=>{window.__slow=20});await p.waitForTimeout(300);await p.evaluate(()=>{window.__slow=.06})}
await p.evaluate(()=>{document.getElementById('hurt').style.animationDuration='20s';const m=__me;__ev.push({k:'hurt',x:m.x,z:m.z,y:1.4,p:1,dir:1.57,wound:'mermi'})});await p.waitForTimeout(900);await p.screenshot({path:`kare/k3_ekran.png`});
console.log('hata',p.errors.length);await b.close();process.exit(0)})().catch(e=>{console.log('X',e);process.exit(1)});
