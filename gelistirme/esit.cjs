// Gizli dal atlaması görüntüyü değiştirmiyor mu: aynı karede tam hesap ile atlamalı hesap piksel piksel karşılaştırılır
const L=require('./lib.cjs');const port=+process.argv[2],set=process.argv[3];let bad=0;
const Y={a:[[0,-20,0,10],[30,-54,1.57,0],[-4,2700,3.14,10],[2,1000,3,10],[0,300,3.1,16]],b:[[2,6,0,0],[-81,-77,0,0],[60,700,1,10],[5,1425,3,1],[-46,2520,3.3,8]]}[set];
(async()=>{L.serve('src',port,"window.__v=()=>view;window.__O=Object3D;");const b=await L.launch();const p=await L.open(b,`http://localhost:${port}/`,{x:0,z:0,a:0,ride:true,b:10,fleet:{0:{},1:{},8:{},10:{},16:{}}},{settle:6000,ctx:{viewport:{width:480,height:270}},prefs:{level:2,skyV2:true,dayMode:set==='b'?1:0,weather:1,sound:false}});
for(const[x,z,a,v]of Y){await p.evaluate(q=>Object.assign(__me,{x:q[0],z:q[1],a:q[2],ride:q[3]>0,b:q[3]||10,v:0}),[x,z,a,v]);await p.waitForTimeout(4000);
const r=await p.evaluate(()=>{const V=__v(),R=V.renderer,s=V.scene,c=V.camera,gl=R.getContext();const oku=()=>{R.shadowMap.needsUpdate=true;R.render(s,c);const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,d=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);return d};
const hizli=s.updateMatrixWorld;const A=oku();const tam=__O.prototype.updateMatrixWorld;s.updateMatrixWorld=tam;const B=oku();s.updateMatrixWorld=hizli;const C=oku();let n=0,m=0,top=0;for(let i=0;i<A.length;i++){if(A[i]!==B[i])n++;if(A[i]!==C[i])m++;top+=A[i]}
let k=0;const t=N=>{const q=performance.now();for(let i=0;i<200;i++)N.call(s);return (performance.now()-q)/200};return{n,m,ort:(top/A.length).toFixed(0),tam:t(tam).toFixed(2),hizli:t(hizli).toFixed(2)}});
if(r.n||r.m)bad++;console.log(r.n||r.m?'FAIL':'PASS','aynı görüntü',x,z,JSON.stringify(r))}
if(p.errors.length){bad++;console.log('FAIL hata',p.errors.slice(0,2).join())}else console.log('PASS hata yok');process.exit(bad?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
