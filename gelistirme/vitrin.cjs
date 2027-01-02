// motorları yan yana çizer: node vitrin.cjs <çıktı> <id,id..> [açı] [sürücü]
const L=require('./lib.cjs');(async()=>{const [out,ids,ang='1.2',rider='']=process.argv.slice(2);const port=8300+Math.floor(Math.random()*90);const s=L.serve('src',port),b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{x:-27,z:38,a:0},{settle:900,prefs:{level:2,dayMode:0}});
const u=await p.evaluate(({ids,ang,rider})=>{const {makeVehicle,makePerson,group,VEHICLES}=__mk,sc=__view.scene;const base=[-27,14];ids.forEach((t,i)=>{const g=group(sc);g.position.set(base[0]+(i-(ids.length-1)/2)*1.75,0.12,base[1]);g.rotation.y=+ang;const v=makeVehicle(g,t,VEHICLES[t].color,false,false);v.userData.roll(0,0,false,0);if(rider)makePerson(g,'#2a3a55',true,0,false,false,t===0)});
 __me.x=-27;__me.z=60;window.__T=0;document.getElementById('hud').style.display='none';document.getElementById('bubbles').style.display='none';
 const cam=__view.camera.clone();cam.fov=ids.length>3?40:30;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();cam.position.set(base[0],1.45,base[1]+(ids.length>3?7.2:ids.length>1?5.6:3.6));cam.lookAt(base[0],0.62,base[1]);cam.updateMatrixWorld();
 window.requestAnimationFrame=()=>0;const r=__view.renderer;r.render(sc,cam);return r.domElement.toDataURL('image/png')},{ids:ids.split(',').map(Number),ang,rider});
require('fs').writeFileSync(out,Buffer.from(u.split(',')[1],'base64'));console.log('err',p.errors.length);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)})
