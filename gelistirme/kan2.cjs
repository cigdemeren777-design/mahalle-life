// node kan2.cjs <port> <gunduz|gece> : sabit yerde boş alanda vuruş anı, kare kare; çizim sayısı; kapalıyken yok
const L=require('./lib.cjs'),fs=require('fs');const o=fs.readFileSync;fs.readFileSync=function(f,...a){let s=o.call(fs,f,...a);if(String(f).endsWith('src/game.js')&&typeof s==='string'){const n=s.length;s=s.replace('        // Oyuncunun ekrandaki yeri:','        if(window.__dbg){const[ax,ay,az,bx,by,bz]=window.__dbg(L);r.position.set(ax,ay,az);r.lookAt(bx,by,bz);r.fov=36;r.updateProjectionMatrix()}\n        // Oyuncunun ekrandaki yeri:');if(s.length===n)throw Error('yama')}if(String(f).endsWith('src/game.js')&&typeof s!=='string')return s;return s};
const gece=process.argv[3]==='gece',g=gece?'g_':'';
(async()=>{const port=+process.argv[2]||9937;L.serve('src',port,"window.__ev=events;window.__prefs=prefs;");const b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{x:0,z:-27,a:-1.57,ride:false,xp:0},{settle:900,prefs:{level:2,sound:false,weather:1,dayMode:gece?1:0},ctx:{viewport:{width:560,height:480}}});
await p.evaluate(()=>{document.getElementById('hud').style.opacity=0;window.__dbg=L=>[L.x-.9,1.9,L.z+3.6,L.x-.9,.95,L.z]});await p.waitForTimeout(500);
for(const [n,x] of [['yumruk',{p:.7}],['bicak',{p:.9,blade:true}],['mermi',{p:.9,shot:true}]]){
 await p.evaluate(x=>{const m=__me;__ev.push({k:'hit',x:m.x-1,z:m.z,y:1.4,dir:-1.57,...x})},x);
 await p.waitForTimeout(70);await p.screenshot({path:`kare/k2_${g}${n}0.png`});await p.waitForTimeout(700);await p.screenshot({path:`kare/k2_${g}${n}1.png`});await p.evaluate(()=>{__prefs.noBlood=true});await p.waitForTimeout(250);await p.evaluate(()=>{__prefs.noBlood=false});await p.waitForTimeout(120)}
await p.evaluate(()=>{const m=__me;__ev.push({k:'hurt',x:m.x,z:m.z,y:1.4,p:1,dir:1.57,wound:'mermi'})});await p.waitForTimeout(120);await p.screenshot({path:`kare/k2_${g}ekran.png`});
console.log('hata',p.errors.length);await b.close();process.exit(0)})().catch(e=>{console.log('X',e);process.exit(1)});
