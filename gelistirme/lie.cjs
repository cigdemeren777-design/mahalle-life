// Yan yatan motorun duruşu: ağırlık merkezinin en alçak olduğu açı ve gövdenin yere değmesi için gereken yükseklik.
const L=require('./lib.cjs');
(async()=>{const s=L.serve('src-tartim',9731),b=await L.launch();
const p=await L.open(b,'http://localhost:9731/',{x:0,z:50,a:0},{ctx:{viewport:{width:320,height:180},deviceScaleFactor:1},prefs:{level:0,sound:false,skyV2:true},settle:1200});
const r=await p.evaluate(()=>{const {makeVehicle,group,VEHICLES}=__mk,out=[];const V3=__view.camera.position.constructor;
for(const k of [0,1,3,4,5,6,7,9,10,11]){if(!VEHICLES[k])continue;const g=group(__view.scene);const m=makeVehicle(g,k,'#b32028',false,false);g.updateMatrixWorld(true);
const pts=[];const v=new V3();m.traverse(o=>{if(!o.geometry||!o.visible||o.isSprite||o.material.type==='ShaderMaterial'||o.material.transparent)return;const a=o.geometry.attributes.position;const n=o.isInstancedMesh?o.count:1;const im=o.matrixWorld.clone();for(let j=0;j<n;j++){if(o.isInstancedMesh){o.getMatrixAt(j,im);im.premultiply(o.matrixWorld)}else im.copy(o.matrixWorld);let mn=9;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(im);if(v.y<mn)mn=v.y;if(v.y>-0.05)pts.push([v.x,v.y])}if(mn<-0.05&&k<0)out.push('  alt '+mn.toFixed(2)+' '+o.type+' '+o.geometry.type+' n'+a.count+' inst'+!!o.isInstancedMesh+' vis '+o.visible+' '+(o.name||'')+' mat '+o.material.type+' op '+o.material.opacity)}});
const low=(t)=>{let m=9;const c=Math.cos(t),s=Math.sin(t);for(const [x,y] of pts){const q=y*c+x*s;if(q<m)m=q}return m};
const row=[k,VEHICLES[k].name,'en alt düz '+low(0).toFixed(3)];
for(const d of [1,-1]){let best=[9];for(let t=0.6;t<1.62;t+=0.01){const lift=-low(d*t);const h=0.46*Math.cos(t)+lift;if(h<best[0])best=[h,t,lift]}row.push((d>0?'sol':'sağ')+' '+best[1].toFixed(2)+' / '+best[2].toFixed(3))}
out.push(row.join('\t'));g.removeFromParent()}return out});
console.log(r.join('\n'));await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)});
