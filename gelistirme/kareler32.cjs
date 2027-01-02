// node kareler32.cjs <çıktı> <genişlik,yükseklik> <sahne…> : 4. parçadan tek tek resimler (DPR ile)
const L=require('./lib.cjs');
const [out,size,...scenes]=process.argv.slice(2),[w,h]=size.split(',').map(Number),port=9600+Math.floor(Math.random()*300);
(async()=>{
 const s=L.serve(process.env.DIR||'src',port),b=await L.launch();let n=0,err=0;
 const sp=(o)=>({ctx:{viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:+(process.env.DPR||1)},settle:1500,prefs:{level:+(process.env.LEVEL||2),skyV2:true,dayMode:0,weather:1,sound:false,...o}});
 const base={goals:2**30-1,ate:1,tale:{v:1}};
 const go=async(save,pr,code,wait=1500)=>{const p=await L.open(b,'http://localhost:'+port+'/',{...base,...save},sp(pr));await p.addStyleTag({content:'#chapter,#ping{display:none!important}'});if(code)await p.evaluate(code);await p.waitForTimeout(wait);await p.screenshot({path:out+'-'+scenes[n]+'.jpg',type:'jpeg',quality:88});err+=p.errors.length;if(p.errors.length)console.log(p.errors[0]);await p.context().close()};
 const put=(x,z,a,pitch=0.05,yaw=null)=>`Object.assign(__me,{x:${x},z:${z},a:${a}});__setCam(${yaw??a},${pitch})`;
 const fleet={1:{color:'#b32028'},4:{color:'#2b9194'},8:{color:'#c8202a'},9:{color:'#222'},5:{color:'#e0b020'}},home={ev:3,fleet,b:1,park:{x:-200,z:-20,a:0}},in0=(p,q,a)=>put(47+p,13.2+q,a);
 const S={
  harita:()=>go({x:20,z:12,taraf:1,ev:1},{},()=>document.getElementById('mapBtn').click()),
  garajdaire:()=>go({x:53,z:22,a:.8,...home,ev:1},{style:14},put(54.4,24.6,.12),4500),
  garajvilla:()=>go({x:-86,z:694,a:-1.1,...home},{style:14},put(-86.4,692.6,-1.0),4500),
  satilik:()=>go({x:58,z:20,a:2.4},{style:14},put(57.2,21.6,1.75),4500),
  satilikvilla:()=>go({x:-104,z:678,a:2.4},{style:14},put(-106.4,682.2,1.35),4500),
  yatak:()=>go({x:60.3,z:27,a:1.57,...home},{style:14},in0(25,6,1.57),3000),
  yatakicten:()=>go({x:60.3,z:27,a:1.57,...home},{style:14},in0(23.4,8.6,.5),3000),
  salon:()=>go({x:60.3,z:27,a:1.57,...home},{style:14},in0(19.5,13.8,1.57),3000),
 };
 for(;n<scenes.length;n++)await S[scenes[n]]();
 console.log('bitti',scenes.join(),'sayfa hatası',err);await b.close();s.close();
})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)});
