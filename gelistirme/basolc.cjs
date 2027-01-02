// Baş, saç ve ayak ölçüleri: her tip için (gövde uzayında)
const L=require('./lib.cjs');(async()=>{const port=9000+Math.floor(Math.random()*900),s=L.serve('src',port),b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{},{settle:1500,prefs:{level:2,sound:false}});
console.log(await p.evaluate(()=>{const V=__view.camera.position.constructor,out=[];const G=__view.scene.constructor;
const kinds=[['ben',14,'',0],['kubra',15,'',0],...[0,2,4,1,3].map(i=>['npc'+i,i,'',0x5a544c]),...['w0','w1','w2','w3','w4','w5','w6','w7','w8','w9','w10','w11'].map(w=>[w,1,w,0])];
for(const [n,i,job,hair] of kinds){try{const g=__mk.group(__view.scene);const h=__mk.makePerson(g,0x333333,false,i,false,false,false,job,hair),r=h.userData.rig;
 const box=(m,f)=>{const lo=[9,9,9],hi=[-9,-9,-9];const pos=m.geometry.attributes.position,v=new V();for(let k=0;k<pos.count;k++){v.fromBufferAttribute(pos,k);if(!f(v))continue;[v.x,v.y,v.z].forEach((q,j)=>{lo[j]=Math.min(lo[j],q);hi[j]=Math.max(hi[j],q)})}return lo.map((q,j)=>q.toFixed(3)+'..'+hi[j].toFixed(3)).join(' ')};
 const heads=[];r.head.traverse(m=>m.isMesh&&heads.push(m));
 out.push(n+' head@'+r.head.position.toArray().map(q=>q.toFixed(3))+' sc '+r.head.scale.toArray().map(q=>q.toFixed(2))+' rot '+r.head.rotation.x.toFixed(2)+' parts '+heads.length+' | all '+heads.filter(m=>m.geometry.attributes.position).map(m=>box(m,()=>true)).join(' ; ')+' | ust '+box(heads[0],v=>v.y>.06)+' | chestScale '+r.chest.scale.toArray().map(q=>q.toFixed(2))+' sho '+r.shoulder.map(q=>q.toArray().map(x=>x.toFixed(3))).join('/')+' el '+r.elbows[1].position.toArray().map(q=>q.toFixed(3))+' kn '+r.knees[1].position.toArray().map(q=>q.toFixed(3)));
 g.removeFromParent()}catch(e){out.push(n+' ERR '+e.message)}}
return out.join('\n')}));await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)})
