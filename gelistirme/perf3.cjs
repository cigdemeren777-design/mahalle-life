// node perf3.cjs dir port -> birkaç yerde bir karenin çizim süresi (ortanca)
const L=require('./lib.cjs');(async()=>{const [,,dir,port,yer='0.5,-4,0;-20,46,2;54,-27,1.6;-8,8,3']=process.argv;const s=L.serve(dir,+port),b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,{x:0.5,z:-4,a:0},{ctx:{viewport:{width:844,height:390},deviceScaleFactor:1},prefs:{level:1,sound:false,soundV2:true,skyV2:true},settle:1500});const o=[];
for(const y of yer.split(';')){const [x,z,a]=y.split(',').map(Number);await p.evaluate(([x,z,a])=>{__me.x=x;__me.z=z;__me.a=a},[x,z,a]);await p.waitForTimeout(1500);
o.push(await p.evaluate(()=>{const R=__view.renderer,S=__view.scene,C=__view.camera,gl=R.getContext(),px=new Uint8Array(4),v=[];for(let i=0;i<9;i++){const q=performance.now();R.render(S,C);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);v.push(performance.now()-q)}v.sort((a,b)=>a-b);return [Math.round(v[4]),R.info.render.calls,Math.round(R.info.render.triangles/1000)+'k'].join('/')}))}
console.log(dir,o.join('   '),'(ms/çağrı/üçgen)');await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,200));process.exit(1)})
