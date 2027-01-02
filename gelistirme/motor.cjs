// node motor.cjs <port> <araç> : park etmiş motora her yandan bakar
const L=require('./lib.cjs'),fs=require('fs');const o=fs.readFileSync;fs.readFileSync=function(f,...a){let s=o.call(fs,f,...a);if(String(f).endsWith('src/game.js')&&typeof s==='string')s=s.replace('        // Oyuncunun ekrandaki yeri:','        if(window.__dbg){const[ax,ay,az,bx,by,bz,fv]=window.__dbg;r.position.set(ax,ay,az);r.lookAt(bx,by,bz);r.fov=fv||34;r.updateProjectionMatrix()}\n        // Oyuncunun ekrandaki yeri:');return s};
(async()=>{const port=+process.argv[2]||9936,K=+(process.argv[3]||10);L.serve('src',port);const b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{x:4.4,z:-60,a:0,ride:false,xp:0,b:K,fleet:{[K]:{color:null,kit:false}},park:{x:5.9,z:-61,a:0}},{settle:900,prefs:{level:2,sound:false},ctx:{viewport:{width:640,height:560}}});
await p.evaluate(K=>{__me.fleet[K].color=__mk.VEHICLES[K].color;document.getElementById('hud').style.opacity=0},K);const X=5.9,Z=-61;
const v={ref:[X-1.35,2.05,Z+2.5,X-.25,.95,Z-.3,40],arka:[X,1.1,Z+3.2,X,.75,Z],yan:[X-3.2,.95,Z,X,.7,Z],on:[X-1.7,1.2,Z-2.6,X,.75,Z],sag:[X+1.6,1.3,Z+2.4,X,.75,Z],ust:[X-.6,3.2,Z+1.2,X,.7,Z]};
await p.waitForTimeout(600);for(const[n,q]of Object.entries(v)){await p.evaluate(q=>{window.__dbg=q},q);await p.waitForTimeout(350);await p.screenshot({path:`kare/mot${K}_${n}.png`})}
// üstünde
await p.evaluate(([X,Z])=>{__me.x=X-1;__me.z=Z;document.getElementById('mount').click()},[X,Z]);await p.waitForTimeout(700);await p.evaluate(()=>{window.__dbg=[__me.x-3.1,1.4,__me.z+1.2,__me.x,.95,__me.z]});await p.waitForTimeout(400);await p.screenshot({path:`kare/mot${K}_binili.png`});console.log(await p.evaluate(()=>[__me.ride,__me.b].join()));
console.log('hata',p.errors.length);await b.close();process.exit(0)})().catch(e=>{console.log('X',e);process.exit(1)});
