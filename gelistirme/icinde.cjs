// Caminin içine dışarıdan giren parçalar: hangi çizim, kaç köşe, nerede
const L=require('./lib.cjs');(async()=>{const port=9000+Math.floor(Math.random()*900),s=L.serve('src',port),b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{x:-74.3,z:81,a:-Math.PI/2},{settle:2500,prefs:{level:2,skyV2:true,dayMode:0,weather:1,sound:false,style:14}});
await p.evaluate(()=>document.getElementById('interact').click());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{const out=[];const V=__view.camera.position.constructor,v=new V();const hall=__view.scene.children.find(g=>g.position.x===-100&&g.position.z===62);
__view.scene.traverseVisible(o=>{if(!o.isMesh||!o.geometry?.attributes?.position)return;let q=o;while(q){if(q===hall)return;q=q.parent}
 const pos=o.geometry.attributes.position,n=o.isInstancedMesh?o.count:1;let c=0,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];const m=o.matrixWorld.clone(),im=o.matrixWorld.clone();
 for(let i=0;i<n;i++){if(o.isInstancedMesh){o.getMatrixAt(i,im);m.multiplyMatrices(o.matrixWorld,im)}
  for(let k=0;k<pos.count;k++){v.fromBufferAttribute(pos,k).applyMatrix4(m);if(v.x>-95.3&&v.x<-76.7&&v.z>71.7&&v.z<90.3&&v.y>.17&&v.y<18){c++;[v.x,v.y,v.z].forEach((a,j)=>{lo[j]=Math.min(lo[j],a);hi[j]=Math.max(hi[j],a)})}}}
 if(c)out.push([c,o.type,o.isInstancedMesh?'x'+o.count:'',o.name,o.geometry.type,pos.count,o.material.type,o.material.color?.getHexString?.(),!!o.material.map,'part '+(o.parent===__view.scene?'sahne':o.parent?.type+o.parent?.children.length),lo.map(a=>a.toFixed(1)).join(','),hi.map(a=>a.toFixed(1)).join(',')].join(' '))});return out.join('\n')+'\ncalls '+__view.renderer.info.render.calls+' tri '+__view.renderer.info.render.triangles}));
await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)})
