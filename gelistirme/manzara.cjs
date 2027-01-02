// node manzara.cjs out.png "x,y,z,tx,ty,tz[,fov]" [night 0/1] ["x,z" oyuncu] -> serbest kamera
const L=require('./lib.cjs');(async()=>{const [out,cams,night='0',size='1100,560']=process.argv.slice(2);const port=9000+Math.floor(Math.random()*700);const s=L.serve(process.env.DIR||'src',port),b=await L.launch();const [w,h]=size.split(',').map(Number);
const list=cams.split(';').map(c=>c.split(',').map(Number));const c0=list[0];
const p=await L.open(b,'http://localhost:'+port+'/',{x:c0[7]??c0[3],z:c0[8]??c0[5]},{settle:900,prefs:{level:2,skyV2:true,dayMode:+night,weather:+(process.env.HAVA||1)},ctx:{viewport:{width:w,height:h}}});await p.waitForTimeout(+night?1500:500);
for(let i=0;i<list.length;i++){const c=list[i];
await p.evaluate(([c])=>{__me.x=c[7]??c[3];__me.z=c[8]??c[5];window.__Y=c[1];if(!window.__pin){window.__pin=1;Object.defineProperty(__view.camera.position,'y',{get:()=>window.__Y,set(){}})}document.getElementById('hud').style.display='none';document.getElementById('bubbles').style.display='none'},[c]);await p.waitForTimeout(1100);
const u=await p.evaluate(([c])=>{const r=__view.renderer,sc=__view.scene,cam=new __view.camera.constructor(50,1,.095,1200);cam.fov=c[6]||50;cam.clearViewOffset?.();cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();cam.position.set(c[0],c[1],c[2]);cam.lookAt(c[3],c[4],c[5]);cam.updateMatrixWorld();const sky=sc.children.find(q=>q.renderOrder===10);if(sky){sky.position.copy(cam.position);sky.updateMatrixWorld()}r.render(sc,cam);return r.domElement.toDataURL('image/jpeg',.9)},[c]);
require('fs').writeFileSync(out.replace('.','-'+i+'.'),Buffer.from(u.split(',')[1],'base64'))}
console.log(out,'hata',p.errors.length);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)})
