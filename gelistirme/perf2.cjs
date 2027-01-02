// node perf2.cjs dir port x z a -> aynı karede parçaları kapatarak çizim süresi
const L=require('./lib.cjs');(async()=>{const [,,dir,port,x='0.5',z='-4',a='0']=process.argv;const s=L.serve(dir,+port),b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,{x:+x,z:+z,a:+a},{ctx:{viewport:{width:844,height:390},deviceScaleFactor:1},prefs:{level:1,sound:false,soundV2:true,skyV2:true},settle:2500});
console.log(dir,JSON.stringify(await p.evaluate(async()=>{const R=__view.renderer,S=__view.scene,C=__view.camera;window.requestAnimationFrame=()=>0;await new Promise(r=>setTimeout(r,300));
const gl=R.getContext(),px=new Uint8Array(4);const t=(n=8)=>{const v=[];for(let i=0;i<n;i++){const q=performance.now();R.render(S,C);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);v.push(performance.now()-q)}v.sort((a,b)=>a-b);return +v[n>>1].toFixed(0)};
const out={tum:t(12),calls:R.info.render.calls,tri:R.info.render.triangles};
const mats=new Map();S.traverse(m=>{if(m.isMesh&&m.material&&!Array.isArray(m.material)){const k=m.material.customProgramCacheKey?.()?.slice?.(0,12)+'|'+m.material.type+'|'+(m.material.transparent?'T':'')+(m.material.name||'');(mats.get(k)||mats.set(k,[]).get(k)).push(m)}});
// en üst düzey nesneleri tek tek kapat
const T0=Date.now();const r=[];for(const c of S.children){if(!c.visible||Date.now()-T0>32000)continue;c.visible=false;const v=t(4);c.visible=true;let tri=0,n=0;c.traverse(m=>{if(m.isMesh&&m.visible){n++;tri+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3*(m.count||1)}});r.push([out.tum-v,c.type,c.material?.type||'',c.material?.transparent?'T':'',n,Math.round(tri),c.position.x.toFixed(0)+','+c.position.z.toFixed(0)].join(' '))}
r.sort((a,b)=>parseInt(b)-parseInt(a));out.pahali=r.slice(0,9);return out}),null,1));await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,200));process.exit(1)})
