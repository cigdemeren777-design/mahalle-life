// Telefon → Motorlarım → Satın al, gerçek dokunuşlarla: dik ve yatay, sürerken
const L=require('./lib.cjs');const yan=process.argv[2]==='yatay',port=yan?9432:9431;let bad=0;const T=(a,c,x='')=>{c||bad++;console.log((c?'PASS ':'FAIL ')+a+' '+x)};
(async()=>{L.serve(process.env.SRC||'src',port);const b=await L.launch();
for(const [w,h] of [yan?[844,390]:[390,844]]){const p=await L.open(b,`http://localhost:${port}/`,{x:0,z:60,a:0,ride:true,b:1,cash:30000},{settle:900,ctx:{viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2},prefs:{level:1,sound:false}});
 const btn=r=>p.locator('#sheet button').filter({hasText:r}).first(),tap=async r=>{await btn(r).scrollIntoViewIfNeeded();await btn(r).tap();await p.waitForTimeout(350)};
 await p.tap('#phone');await p.waitForTimeout(400);await tap(/^Motorlarım/);await p.screenshot({path:`kare44/gal_${w}_0.png`});await tap(/^Satın al$/);await p.screenshot({path:`kare44/gal_${w}_1.png`});
 T('satılanlar',await p.locator('#sheet .ridecard').count()===13,await p.locator('#sheet .ridecard').count());await tap(/Zifir/);await p.screenshot({path:`kare44/gal_${w}_2.png`});await tap(/^Satın al · 28000/);
 let q=await p.evaluate(()=>[!!__me.fleet[16],__me.cash,__me.b,__me.ride]);T('alındı, bindiğim motor duruyor',q.join()==='true,2000,1,true',q.join());T('garajda seçili',await btn(/^Zifir V6$/).getAttribute('aria-pressed')==='true');await p.screenshot({path:`kare44/gal_${w}_3.png`});
 await tap(/^Satın al$/);await tap(/Fırtına/);T('parası yetmeyen',await btn(/^Satın al · /).count()===0&&/17000 ₺ eksiğin/.test(await p.locator('#sheet').innerText()));
 await p.evaluate(()=>{__me.ride=false;__me.v=0});await tap(/^Garajım$/);await tap(/^Zifir V6$/);await tap(/Yanımda oluştur/);q=await p.evaluate(()=>[__me.b,!!__me.park]);T('yanımda oluştu',q.join()==='16,true',q.join());T('hata yok',!p.errors.length,p.errors.join().slice(0,200));}
process.exit(bad?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)});
