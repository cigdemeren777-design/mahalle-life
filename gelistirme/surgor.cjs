// node surgor.cjs <araç> [kapı] : aracı eski havaalanında gerçek tuşlarla sürer, kareleri tek sayfada birleştirir → kare50/a<araç>.png
const L=require('./lib.cjs'),{PNG}=(()=>{try{return require('pngjs')}catch{return{}}})();
const b0=+process.argv[2],port=+(process.argv[3]||9500+b0);
(async()=>{L.serve(process.env.SRC||'src',port,"window.__M=()=>me;window.__gear=()=>engineState(me);");const b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,{style:1,x:-120,z:1350,a:Math.PI/2,ride:true,b:b0,cash:100,fleet:{1:{color:'#17181c'},[b0]:{color:['#c8332c','#17181c','#2b9194','#3d6fb4','#e07b22','#2c56a8','#222226','#1d4fb0','#c31d22','#1b2a6b','#15171b','#b32028','#f5c21b','#e8641b','#c8141b','#1b8f4d','#0b0c0f'][b0],kit:false}}},{ctx:{viewport:{width:640,height:360},deviceScaleFactor:1},prefs:{level:1,skyV2:true,dayMode:0,weather:1,sound:false,noScore:false},settle:700});
await p.addStyleTag({content:'#pad,#left,#right,#gas,#brake,#toast,#mini,#goal,#cash,#chapter,#note,#horn,#lift,#mount,#mapbox,canvas#map,#top{display:none!important}'});const K=p.keyboard,kare=[],bilgi=[];
const al=async(ad)=>{const s=await p.evaluate(()=>{const m=__M(),f=(v)=>Math.round(v*573)/10;return{v:Math.round(m.v*3.6),yat:f(m.lean||0),kay:f(m.slip||0),kalk:f(m.lift||0),burun:f(m.pitch||0),tek:+(m.turn||0).toFixed(2),vites:__gear().gear,can:Math.round(m.hp),bin:m.ride}});const im=await p.screenshot({path:`kare50/f${b0}_${kare.length}.png`});kare.push(im.toString('base64'));bilgi.push(ad+' '+JSON.stringify(s).replace(/["{}]/g,''))};
const yer=(x,z,a,v=0)=>p.evaluate(([x,z,a,v])=>{const m=__M();Object.assign(m,{x,z,a,v,slip:0,lift:0,lean:0,yaw:0,tip:0,gear:1})},[x,z,a,v]);
const araba=[2,8,12,16].includes(b0);
await K.down('KeyW');await p.waitForTimeout(700);await al('kalkış');await p.waitForTimeout(1500);await al('hız');
await yer(-110,1350,Math.PI/2,50/3.6);await K.down('KeyD');await p.waitForTimeout(600);await al('sağ 50');await K.up('KeyD');
await yer(-110,1350,Math.PI/2,90/3.6);await K.down('KeyA');await p.waitForTimeout(650);await al('sol 90');await K.up('KeyA');
if(araba){await yer(-110,1350,Math.PI/2,70/3.6);await K.down('KeyD');await K.down('ShiftLeft');await p.waitForTimeout(700);await K.up('ShiftLeft');await al('el freni');await p.waitForTimeout(700);await al('gazla yan');await K.up('KeyD')}
else{await yer(-110,1350,Math.PI/2,40/3.6);await K.down('ShiftLeft');await p.waitForTimeout(1100);await al('ön kaldır');await K.up('ShiftLeft');await p.waitForTimeout(500);await al('indi')}
await K.up('KeyW');await yer(-110,1350,Math.PI/2,80/3.6);await K.down('Space');await p.waitForTimeout(350);await al('fren');await K.up('Space');
await p.screenshot({path:`kare50/a${b0}_son.png`});
const q=await b.newPage({viewport:{width:1290,height:3*244}});await q.setContent('<body style="margin:0;background:#111;display:grid;grid-template-columns:428px 428px 428px;gap:3px">'+kare.map((k,i)=>`<div style="position:relative;height:241px"><img style="width:428px" src="data:image/png;base64,${k}"><b style="position:absolute;left:3px;bottom:3px;font:10px sans-serif;color:#fff;background:#000c;padding:1px 3px">${bilgi[i]}</b></div>`).join(''));await q.waitForTimeout(150);await q.screenshot({path:`kare50/a${b0}.png`});
console.log(b0,bilgi.join(' | '),'hata',p.errors.length,p.errors.slice(0,2).join());process.exit(0)})().catch(e=>{console.log('HATA',e.message.slice(0,400));process.exit(1)});
