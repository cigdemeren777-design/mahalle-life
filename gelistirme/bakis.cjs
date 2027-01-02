// Kendi gözünden bakış: düğme, tuş, bütün araçlar, geçişler, yayan, kayıt. node bakis.cjs a|b|c
const L=require('./lib.cjs');const part=process.argv[2]||'a',port=9950+part.charCodeAt(0)-97;let bad=0;const T=(n,c,x='')=>{c||bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const inj="window.__g={get me(){return me},get view(){return view},get run(){return run},prefs,persist,cam(y,p){rideLook=y;camYaw=me.a+y;camPitch=p},C:controls,V:VEHICLES,isCar,stage,eyesOn,SUV,makeCockpit,mergeGeometries,skinOf};";
const cockpit=()=>{const g=__g;let c=null;g.view.scene.traverse(o=>{if(!c&&o.matrixAutoUpdate===false&&o.isGroup&&o.children.some(m=>m.material?.map?.isCanvasTexture||m.material?.isMeshStandardMaterial))c=o});return c};
(async()=>{L.serve(process.env.SRC||'src',port,inj+`window.__ck=${cockpit};`);const b=await L.launch();
const open=(s,goz,ctx)=>L.open(b,`http://localhost:${port}/`,s,{ctx:ctx||{viewport:{width:390,height:780},hasTouch:true,isMobile:true},prefs:{level:0,skyV2:true,weather:1,sound:false,goz:process.env.KAPALI?false:goz},settle:1500});
const st=p=>p.evaluate(()=>{const g=__g,c=__ck(),q=g.view.camera;return{on:!!c&&c.visible,y:q.position.y,d:Math.hypot(q.position.x-g.me.x,q.position.z-g.me.z),near:q.near,sp:document.getElementById('speed').hidden,fov:q.fov}});
if(part==='a'){
 const p=await open({x:0,z:-20,a:0,ride:true,b:1,fleet:{1:{}}},false);let s=await st(p);T('eski kayıtta bakış arkadan',!s.on&&s.d>3&&!s.sp,JSON.stringify(s));
 await p.locator('#goz').click();await p.waitForTimeout(700);s=await st(p);T('göz düğmesi kokpiti açar',s.on&&s.d<.8&&s.y>1.3&&s.y<1.8&&s.sp,JSON.stringify(s));
 await p.keyboard.press('KeyZ');await p.waitForTimeout(700);s=await st(p);T('Z tuşu geri döndürür',!s.on&&s.d>2&&!s.sp,JSON.stringify(s));
 const vis=await p.evaluate(()=>{let n=0;__g.view.scene.traverse(m=>m.isMesh&&m.layers.mask===8&&n++);return n});T('hiçbir parça gizli kalmaz',vis===0,vis);
 await p.locator('#goz').click();await p.waitForTimeout(400);await p.locator('#cam').click();await p.waitForTimeout(500);s=await st(p);T('kamera düğmesi de arkaya alır',!s.on);
 await p.locator('#goz').click();await p.waitForTimeout(300);
 T('tercih saklanır',await p.evaluate(()=>JSON.parse(localStorage.prefs).goz===true));
 await p.evaluate(()=>{__g.me.v=0});await p.locator('#mount').click();await p.waitForTimeout(1300);s=await st(p);T('inince yayan göz',!s.on&&s.d<.5&&s.y>1.4,JSON.stringify(s));
 const head=await p.evaluate(()=>{const v=__g.view;let n=0;v.scene.traverse(m=>m.isMesh&&m.layers.mask===8&&n++);return n});T('yalnız baş gizli',head>0&&head<12,head);
 await p.evaluate(()=>{__g.C.key.y=1;__g.C.refresh()});await p.waitForTimeout(700);s=await st(p);T('yürürken göz bedende',s.d<.6,JSON.stringify(s));await p.evaluate(()=>{__g.C.key.y=0;__g.C.refresh()});
 await p.evaluate(()=>{__g.me.dead={t:0}});await p.waitForTimeout(500);s=await st(p);T('ölünce kamera dışarıda',s.d>1);
 T('sayfa hatası yok',!p.errors.length,p.errors.join('|').slice(0,200));
}
if(part==='b'){
 const p=await open({x:0,z:-20,a:0,ride:true,b:1,food:100,fleet:Object.fromEntries([...Array(17).keys()].map(i=>[i,{}])),coat:3},true);const geo=[];
 for(const lap of [0,1,2,3])for(let i=0;i<17;i++){await p.evaluate(i=>{__g.me.b=i;__g.me.v=0;__g.me.x=0;__g.me.z=-20;__g.me.a=0},i);await p.waitForTimeout(lap?120:260);
  if(!lap){const r=await p.evaluate(()=>{const g=__g,c=__ck(),q=g.view.camera;q.updateMatrixWorld();c?.updateMatrixWorld(true);return{on:!!c?.visible,n:c?.children.length,d:Math.hypot(q.position.x-g.me.x,q.position.z-g.me.z),y:q.position.y}});r.on&&r.d<1&&r.y>.9&&r.y<1.8||T('araç '+i,false,JSON.stringify(r));}
  if(i===16)geo.push(await p.evaluate(()=>[__g.view.renderer.info.memory.geometries,__g.view.renderer.info.memory.textures]))}
 T('17 aracın hepsinde kokpit',!bad);console.log('bütün oyunun belleği',JSON.stringify(geo));
 const m=await p.evaluate(()=>{const g=__g,r=g.view.renderer,o=[];for(let k=0;k<34;k++){const b=k%17,c=g.makeCockpit(r,g.mergeGeometries,{b,car:g.isCar(b),paint:0xb32028,wear:{sleeve:0x111111,bare:0xd0a080,legs:0x181b22,band:0xe01f1c}});g.view.scene.add(c.root);c.root.position.copy(g.view.camera.position);c.root.traverse(q=>q.frustumCulled=false);c.root.updateMatrixWorld(true);r.render(g.view.scene,g.view.camera);const full=r.info.memory.geometries;c.dispose();o.push([r.info.memory.geometries,r.info.memory.textures,full])}return o});
 T('kokpit silinince bellek geri gelir',m[33][0]<=m[1][0]&&m[33][1]<=m[1][1]+1&&m[1][2]>m[1][0],JSON.stringify([m[0],m[1],m[16],m[33]]));T('sayfa hatası yok',!p.errors.length,p.errors.join('|').slice(0,200));
}
if(part==='c'){
 // el hareketleri: gaz, fren, dönüş, korna; duruşta sol el dizde
 const p=await open({x:0,z:60,a:0,ride:true,b:7,fleet:{7:{}}},true);const pose=()=>p.evaluate(()=>{const o=[];__ck().traverse(q=>o.push(+q.rotation.x.toFixed(2),+q.rotation.y.toFixed(2),+q.position.y.toFixed(2)));return o});
 const diff=(a,b)=>a.filter((v,i)=>Math.abs(v-b[i])>.03).length;await p.evaluate(()=>{__g.me.v=6;__g.C.key.gas=.3;__g.C.refresh()});await p.waitForTimeout(400);const a=await pose();
 await p.evaluate(()=>{__g.C.key.gas=0;__g.C.key.brake=1;__g.C.refresh()});await p.waitForTimeout(150);const f=await pose();T('frende parmaklar ve bilek oynar',diff(a,f)>3,diff(a,f));
 await p.evaluate(()=>{__g.C.key.brake=0;__g.C.key.gas=1;__g.C.key.x=1;__g.C.refresh()});await p.waitForTimeout(350);const t=await pose();T('dönüşte gidon döner',diff(f,t)>3,diff(f,t));
 await p.evaluate(()=>{for(const k in __g.C.key)__g.C.key[k]=0;__g.C.refresh();__g.me.v=0});await p.waitForTimeout(4300);const r=await pose();T('dururken sol el dinlenir',diff(t,r)>3,diff(t,r));await p.screenshot({path:'kare44/dinlen.png'});
 await p.evaluate(()=>{__g.cam(3.1,0)});await p.waitForTimeout(400);const back=await p.evaluate(()=>{let n=0;__g.view.scene.traverse(m=>m.isMesh&&m.layers.mask===8&&n++);return n});await p.screenshot({path:'kare44/arka.png'});console.log('arkaya bakınca gizli',back);
 // hikâye konuşmasında kamera filme geçer
 T('sayfa hatası yok',!p.errors.length,p.errors.join('|').slice(0,200));
}
console.log('bakis '+part+' '+(bad?'KALDI':'geçti'));process.exit(bad?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)});
