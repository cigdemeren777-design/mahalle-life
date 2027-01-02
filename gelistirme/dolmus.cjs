// node dolmus.cjs <port> <çıktı> <gündüz 0|gece 1> [araç sırası]: sokakta giden dolmuşun önünde, yanında ve arkasında durur
const L=require('./lib.cjs');const [port,ad,gun,ix='4']=process.argv.slice(2);
(async()=>{L.serve(process.env.SRC||'src',+port,"window.__M=()=>me;window.__P=(i)=>trafficAt(i,worldTime);window.__C=CARS;");const b=await L.launch();
const o={settle:700,prefs:{level:1,sound:false,soundV2:true,skyV2:true,dayMode:+gun,weather:1},ctx:{viewport:{width:640,height:360},deviceScaleFactor:1}};
const p=await L.open(b,`http://localhost:${port}/`,{x:54,z:-20,a:0,ride:false},o);const kare=[];
await p.addStyleTag({content:'#hud,#bubbles,#ping{visibility:hidden!important}'});
const no=isNaN(+ix)?await p.evaluate(t=>__C.findIndex(c=>c[3]===t),ix):+ix;const uz=(process.env.UZ||'10,3.4;3,5.2;-9.5,3.2;34,3').split(';').map(v=>v.split(',').map(Number));
// yanına ışınlan: ileri f, sağa s; yüzü araca dönük
for(const [f,s] of uz){await p.evaluate(([i,f,s])=>{const [x,z,,a]=__P(i);const v=[-Math.sin(a),-Math.cos(a)],r=[Math.cos(a),-Math.sin(a)];const m=__M();m.x=x+v[0]*f+r[0]*s;m.z=z+v[1]*f+r[1]*s;const k=Math.atan2(-(x-m.x),-(z-m.z));m.a=k;window.__k=k},[no,f,s]);await p.waitForTimeout(450);kare.push(await p.screenshot());}
if(process.env.GEC){kare.length=0;const [f,s]=uz[0];await p.evaluate(([i,f,s])=>{const [x,z,,a]=__P(i);const v=[-Math.sin(a),-Math.cos(a)],r=[Math.cos(a),-Math.sin(a)];const m=__M();m.x=x+v[0]*f+r[0]*s;m.z=z+v[1]*f+r[1]*s;m.a=Math.atan2(-(x-m.x),-(z-m.z))},[no,f,s]);for(let k=0;k<+process.env.GEC;k++){await p.waitForTimeout(60);kare.push(await p.screenshot())}}
console.log('hata',p.errors.length,p.errors[0]||'');
const q=await b.newPage({viewport:{width:1284,height:Math.ceil(kare.length/2)*364}});await q.setContent('<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(2,640px);gap:4px">'+kare.map(u=>`<img src="data:image/png;base64,${u.toString('base64')}">`).join(''));await q.waitForTimeout(200);await q.screenshot({path:`kare50/${ad}.png`});process.exit(0)})().catch(e=>{console.log('HATA',e.message.slice(0,500));process.exit(1)});
