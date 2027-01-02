// yer görüntüsü: node bak3.cjs <çıktı> <x,y,z,tx,ty,tz;...>
const L=require('./lib.cjs');(async()=>{const [out,list]=process.argv.slice(2);const port=8980;const s=L.serve('src',port),b=await L.launch();
const f=list.split(';').map(q=>q.split(',').map(Number));
const p=await L.open(b,'http://localhost:'+port+'/',{x:f[0][3],z:f[0][5]+3,a:0},{settle:900,prefs:{level:2,dayMode:0,skyV2:true},ctx:{viewport:{width:800,height:450}}});
for(let i=0;i<f.length;i++){const u=await p.evaluate(async([x,y,z,a,b,c])=>{const lk=(await import('./look.js')).look;const cam=__view.camera.clone();cam.fov=55;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.updateMatrixWorld();window.requestAnimationFrame=()=>0;lk.view.value.set(-9999,-9999,1,1);const r=__view.renderer;r.render(__view.scene,cam);return r.domElement.toDataURL('image/png')},f[i]);require('fs').writeFileSync(out.replace('.png',i+'.png'),Buffer.from(u.split(',')[1],'base64'))}
console.log('hata',p.errors.length);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)})
