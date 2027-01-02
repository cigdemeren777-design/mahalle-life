// oturma, modifiye, nitro denemesi: node modif.cjs <port>
const L=require('./lib.cjs');const port=+(process.argv[2]||8430);let ok=0,bad=0;const T=(a,c,x='')=>{c?ok++:(bad++,console.log('FAIL',a,x))};
(async()=>{L.serve(process.env.SRC||'src',port,"window.__M=()=>me;window.__act=(n)=>doAct(n);window.__inp=(g)=>{controls.key.gas=g;controls.refresh?.()};");const b=await L.launch();
const o=(d,prefs={})=>L.open(b,`http://localhost:${port}/`,d,{ctx:{viewport:{width:852,height:393},hasTouch:true,isMobile:true,deviceScaleFactor:1},prefs:{level:1,skyV2:true,dayMode:0,weather:1,sound:false,...prefs},settle:1800});
const isim=async()=>{
 const p=await o({x:-6,z:-16,a:0,ride:false,b:1,cash:5000});const txt=()=>p.evaluate(()=>['interact','extra'].map(i=>{const e=document.getElementById(i);return e.hidden?'':e.textContent}).join('|'));
 let s=await txt();T('Otur düğmesi',/Otur/.test(s),s);await p.evaluate(()=>[...document.querySelectorAll('#interact,#extra')].find(q=>!q.hidden&&q.textContent==='Otur')?.click());await p.waitForTimeout(700);
 T('oturdu',await p.evaluate(()=>__M().sit>0));T('Kalk yazar',/Kalk/.test(await txt()),await txt());await p.screenshot({path:'kare34/s1.png'});
 await p.keyboard.down('KeyW');await p.waitForTimeout(600);await p.keyboard.up('KeyW');T('yürüyünce kalkar',await p.evaluate(()=>!__M().sit));T('hata yok',!p.errors.length,p.errors.slice(0,2).join());await p.context().close()};
const usta=async()=>{
 const p=await o({x:-137,z:1331,a:0,ride:true,b:15,cash:9000,fleet:{1:{color:'#b32028'},15:{color:'#c8202a',kit:false}}},{dayMode:1});
 await p.evaluate(()=>document.getElementById('interact').click());await p.waitForTimeout(400);await p.screenshot({path:'kare34/s2.png'});
 T('mağaza adı',/Pist Modifiye/.test(await p.evaluate(()=>document.getElementById('sheet').textContent)));
 for(const a of ['takmo','takni','taktu','takeg','jant1','neon1'])await p.evaluate(a=>__act(a),a);await p.waitForTimeout(300);
 const f=await p.evaluate(()=>__M().fleet[15]);T('parçalar takıldı',f.kit&&f.ni===1&&f.tu===1&&f.eg===1&&f.ja===1&&f.ne===1,JSON.stringify(f));
 await p.evaluate(()=>{const s=document.getElementById('sheet');s.scrollTop=1e4});await p.waitForTimeout(200);await p.screenshot({path:'kare34/s3.png'});
 await p.keyboard.press('Escape');await p.evaluate(()=>{const m=__M();m.x=-120;m.z=1350;m.a=Math.PI/2});await p.keyboard.down('KeyW');await p.waitForTimeout(1500);
 const n=await p.evaluate(()=>{const e=document.getElementById('extra');return e.hidden?'':e.textContent});T('Nitro düğmesi',/NİTRO/.test(n),n);await p.evaluate(()=>document.getElementById('extra').click());await p.waitForTimeout(500);T('nitro yanıyor',await p.evaluate(()=>__M().nos>0));await p.screenshot({path:'kare34/s4.png'});await p.keyboard.up('KeyW');T('hata yok 2',!p.errors.length,p.errors.slice(0,2).join());await p.context().close()};
await Promise.all([isim(),usta()]);console.log(ok+' geçti, '+bad+' kaldı');process.exit(0)})().catch(e=>{console.log('HATA',e.message.slice(0,400));process.exit(1)});
