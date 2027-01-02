// node sokak.cjs out port "i,i,i" -> verilen yürüyenlerin yakın resmi
const L=require('./lib.cjs');(async()=>{const [out,port,ids]=process.argv.slice(2);const s=L.serve('src',+port),b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{x:-27,z:40},{settle:700,ctx:{viewport:{width:500,height:560},deviceScaleFactor:1},prefs:{level:2,skyV2:true,dayMode:0}});
for(const i of ids.split(',')){
 await p.evaluate(i=>{const w=__walker(+i);__me.x=w[0]-9*Math.sin(w[4]);__me.z=w[1]+9*Math.cos(w[4]);__me.a=w[4];},i).catch(e=>console.log(e.message.slice(0,200)));
 await p.waitForTimeout(900);
 const u=await p.evaluate(i=>{document.getElementById('hud').style.display='none';const w=__walker(+i),c=__view.camera,cam=c.clone();cam.fov=36;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();const a=w[4]-.45;cam.position.set(w[0]+3.9*Math.sin(a),1.35,w[1]-3.9*Math.cos(a));cam.lookAt(w[0],.98,w[1]);cam.updateMatrixWorld();const r=__view.renderer;r.render(__view.scene,cam);return r.domElement.toDataURL('image/jpeg',.9)},i);
 require('fs').writeFileSync(out+i+'.jpg',Buffer.from(u.split(',')[1],'base64'))}
console.log('hata',p.errors.length,p.errors.slice(0,2));await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)})
