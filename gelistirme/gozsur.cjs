// node gozsur.cjs <araç> : kendi gözünden sürüş: düz, viraj, yanlama/ön kaldırma, fren → kare50/g<araç>.png
const L=require('./lib.cjs');const b0=+process.argv[2],port=9600+b0;
(async()=>{L.serve(process.env.SRC||'src',port,"window.__M=()=>me;");const b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,{style:1,x:-120,z:1350,a:Math.PI/2,ride:true,b:b0,cash:100,fleet:{1:{color:'#17181c'},[b0]:{color:'#c31d22',kit:false}}},{ctx:{viewport:{width:640,height:330},deviceScaleFactor:1},prefs:{level:1,skyV2:true,dayMode:0,weather:1,sound:false,goz:true,noScore:true},settle:900});
await p.addStyleTag({content:'#hud>*,#pad,#left,#right,#gas,#brake,#toast,#lift,#mount,#actions{visibility:hidden!important}'});
const K=p.keyboard,kare=[],ad=[];const al=async(q)=>{kare.push((await p.screenshot()).toString('base64'));ad.push(q+' '+await p.evaluate(()=>{const m=__M();return Math.round(m.v*3.6)+' km/sa yat '+Math.round((m.lean||0)*57)+' kay '+Math.round((m.slip||0)*57)}))};
const yer=(v)=>p.evaluate((v)=>Object.assign(__M(),{x:-115,z:1343,a:Math.PI/2,v,slip:0,lift:0,lean:0,yaw:0,tip:0,gear:1}),v);
await K.down('KeyW');await p.waitForTimeout(900);await al('düz');await yer(14);await K.down('KeyD');await p.waitForTimeout(550);await al('sağ');await K.up('KeyD');await yer(18);
if([2,8,12,16].includes(b0)){await K.down('KeyD');await K.down('ShiftLeft');await p.waitForTimeout(600);await al('yanlama');await K.up('ShiftLeft');await K.up('KeyD')}else{await K.down('ShiftLeft');await p.waitForTimeout(900);await al('ön kaldır');await K.up('ShiftLeft')}
await K.up('KeyW');await yer(30);await K.down('Space');await p.waitForTimeout(350);await al('fren');await K.up('Space');
const q=await b.newPage({viewport:{width:1284,height:664}});await q.setContent('<body style="margin:0;background:#111;display:grid;grid-template-columns:640px 640px;gap:4px">'+kare.map((k,i)=>`<div style="position:relative;height:330px"><img src="data:image/png;base64,${k}"><b style="position:absolute;left:4px;bottom:4px;font:12px sans-serif;color:#fff;background:#000c;padding:1px 4px">${ad[i]}</b></div>`).join(''));await q.waitForTimeout(150);await q.screenshot({path:`kare50/g${b0}.png`});
console.log(b0,ad.join(' | '),'hata',p.errors.length);process.exit(0)})().catch(e=>{console.log('HATA',e.message.slice(0,400));process.exit(1)});
