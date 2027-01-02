// Telefon serin kalsın: menüde, pencerede, dururken 30 kare; oynarken 60. Çözünürlük tavanı 1,5.
const L=require('./lib.cjs');const tel=process.argv[2]==='tel';let bad=0;const T=(a,c,x='')=>{c||bad++;console.log((c?'PASS ':'FAIL ')+a+' '+x)};
(async()=>{const port=tel?9461:9462;L.serve(process.env.SRC||'src',port,"window.__f=()=>fpsNow;window.__v=()=>view;");const b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,{x:2,z:-60,a:0,ride:true,b:10,fleet:{10:{color:'#5c6d8d'}},cash:100},{settle:500,ctx:tel?{viewport:{width:390,height:180},hasTouch:true,isMobile:true,deviceScaleFactor:3}:{viewport:{width:390,height:180},deviceScaleFactor:2},prefs:{level:3,skyV2:true,dayMode:0,weather:1,sound:false}});
const f=()=>p.evaluate(()=>__f()),don=()=>p.evaluate(()=>{for(const q of document.querySelectorAll('#story,.stage'))0});
const boyut=await p.evaluate(()=>__v().renderer.getPixelRatio());if(tel)T('çözünürlük tavanı',boyut<=1.5,boyut);
await p.waitForTimeout(3500);const dur=await f();T(tel?'dururken 30':'bilgisayarda hep 60',dur===(tel?30:60),dur);
await p.keyboard.down('w');await p.waitForTimeout(1500);const git=await f();T('sürerken 60',git===60,git+' hız '+(await p.evaluate(()=>__me.v)).toFixed(1));
await p.evaluate(()=>document.querySelector('[data-act="menu"],#menuBtn,#ayar')?.click());await p.evaluate(()=>{const m=document.querySelector('#modal');window.__h=m.hidden;m.hidden=false});await p.waitForTimeout(700);const pen=await f();T(tel?'pencerede 30':'pencerede 60',pen===(tel?30:60),pen);
await p.evaluate(()=>{document.querySelector('#modal').hidden=true});await p.keyboard.up('w');await p.waitForTimeout(400);T('pencere kapanınca 60',await f()===60);
T('hata yok',!p.errors.length,p.errors.slice(0,2).join());process.exit(bad?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
