// node giyim.cjs <çıktı.jpg> : kıyafetler Kübra'da ve birkaç tipte, önden ve arkadan
const L=require('./lib.cjs'),{execFileSync}=require('child_process');
const out=process.argv[2]||'kareler/giyim.jpg',port=9700+Math.floor(Math.random()*200),tips=(process.argv[3]||'15,14,0,3').split(',').map(Number);
(async()=>{const s=L.serve(process.env.DIR||'src',port),b=await L.launch(),files=[];let err=0;
 for(const [k,t] of tips.entries()){
  const wear=[[1,10,13,17,0],[5,12,14,18,0],[8,9,16,19,0],[3,11,15,17,0]][k%4];
  const p=await L.open(b,'http://localhost:'+port+'/',{x:20,z:100,a:0,goals:2**30-1,ate:1,dolap:2**25-1,wear},{ctx:{viewport:{width:480,height:520},deviceScaleFactor:1},settle:1500,prefs:{level:2,skyV2:true,dayMode:0,weather:1,sound:false,style:t}});
  await p.addStyleTag({content:'#hud,#chapter,#ping,#toast,#bubbles{visibility:hidden!important}'});
  for(const q of [Math.PI,Math.PI*1.35,.25]){await p.evaluate(q=>{__me.a=0;__setCam(q,.02)},q);await p.waitForTimeout(700);const f='kareler/_g'+files.length+'.jpg';await p.screenshot({path:f,type:'jpeg',quality:88,clip:{x:110,y:40,width:260,height:420}});files.push(f)}
  err+=p.errors.length;p.errors.length&&console.log(p.errors[0]);await p.context().close()}
 execFileSync('python3',['mont.py',out,'6','420',...files]);console.log('giyim',files.length,'sayfa hatası',err);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
