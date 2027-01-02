// node kur.cjs <klasör> <port> → her modelin kurulma süresi (ms) ve boyutu
const L=require('./lib.cjs');const [,,dir='src',port='9721']=process.argv;
(async()=>{const s=L.serve(dir,+port),b=await L.launch();const p=await L.open(b,`http://localhost:${port}/`,{x:0,z:50,a:0,ride:false,b:1},{ctx:{viewport:{width:320,height:180},deviceScaleFactor:1},prefs:{level:0,sound:false,skyV2:true},settle:1500});
const r=await p.evaluate(()=>{const {makePerson,makeVehicle,group}=__mk,out=[];const R=__view.renderer;R.render=()=>{};const kap={add(){}};const boy=g=>{let t=0,b=0,n=0;g.traverse(o=>{if(o.geometry){n++;const q=o.geometry;t+=(q.index?q.index.count:q.attributes.position.count)/3;for(const k in q.attributes)b+=q.attributes[k].array.byteLength;if(q.index)b+=q.index.array.byteLength}});return [n,Math.round(t),Math.round(b/1024)]};
const olc=(ad,f)=>{const ms=[];let g;for(let i=0;i<4;i++){const a=performance.now();g=f(i);ms.push(performance.now()-a)}ms.sort((a,b)=>a-b);const [n,t,k]=boy(g);out.push([ad,ms[1].toFixed(1)+' ms (ilk en çok '+ms[3].toFixed(0)+')',n+' parça',t+' üçgen',k+' KB'].join('\t'))};
const S=__view.scene;const g0=()=>group(S);
for(const i of [0,1,2,3,4,5])olc('sokak tipi '+i,()=>makePerson(g0(),0x446688,false,i,false,true));
olc('tayfa 6',()=>makePerson(g0(),0x446688,false,6));olc('polis',()=>makePerson(g0(),0x16203c,false,3,false,false,false,'polis'));olc('zabita',()=>makePerson(g0(),0x16203c,false,3,false,false,false,'zabita'));
for(const i of [0,2,4])olc('kadın w'+i,()=>makePerson(g0(),0xffffff,false,1,false,false,false,'w'+i));
olc('ben 14',()=>makePerson(g0(),'#18213b',false,14));olc('ben sürücü',()=>makePerson(g0(),'#18213b',true,14,true));olc('Kübra',()=>makePerson(g0(),'#221c22',false,15));
for(const k of [0,1,2,3,5,8,9,'van'])olc('araç '+k,()=>makeVehicle(g0(),k,'#b32028',true,false));
return out});console.log(r.join('\n'));await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)});
