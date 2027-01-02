// Her oyuncu tipinin başının ölçüsü (başın kendi ekseninde): maske buna göre kesilir
const L=require('./lib.cjs');(async()=>{const port=9000+Math.floor(Math.random()*900),s=L.serve('src',port),b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{x:0,z:2,a:0},{settle:1500,prefs:{level:1,skyV2:true,dayMode:0,weather:1,sound:false}});
const out=[];for(const st of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]){await p.evaluate(s=>{__me.style=s;__me.ride=false},st);await p.waitForTimeout(500);
out.push(await p.evaluate(st=>{let H=null;__view.scene.traverse(o=>{if(o.userData?.rig&&o.userData.act&&!H){let q=o;while(q&&q.parent!==__view.scene)q=q.parent;if(q&&Math.hypot(q.position.x-__me.x,q.position.z-__me.z)<.4)H=o}});if(!H)return st+' yok';
const {head,chest}=H.userData.rig;const V=__view.camera.position.constructor;head.updateWorldMatrix(true,true);chest.updateWorldMatrix(true,true);const inv=head.matrixWorld.clone().invert(),v=new V();const R=[];
const box=(m,cut)=>{const m4=inv.clone().multiply(m.matrixWorld),a=m.geometry.attributes.position,lo=[9,9,9],hi=[-9,-9,-9];let n=0;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m4);if(cut&&v.y<cut)continue;n++;[v.x,v.y,v.z].forEach((c,j)=>{lo[j]=Math.min(lo[j],c);hi[j]=Math.max(hi[j],c)})}return n+' '+lo.map(c=>c.toFixed(3))+' / '+hi.map(c=>c.toFixed(3))};
head.traverse(m=>m.isMesh&&!m.userData.noShadow&&m.visible&&R.push((m===head?'BAS ':'')+(m.name||m.parent.name||'?')+' '+box(m)));
chest.children.forEach(m=>m.isMesh&&m!==head&&R.push('govde '+box(m,-0.13)));H.userData.rig.fine&&H.userData.rig.fine.traverse(m=>m.isMesh&&R.push('ince '+box(m)));
return 'tip '+st+' olcek '+[head.scale.x,head.scale.y,head.scale.z].map(c=>c.toFixed(2))+' yer '+head.position.toArray().map(c=>c.toFixed(3))+' cocuk '+head.children.map(c=>c.name||c.type)+'\n   '+R.join('\n   ')},st))}
console.log(out.join('\n'),'\nhata',p.errors.length);await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)})
