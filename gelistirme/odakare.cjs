// Soygun yerlerinden kareler. node odakare.cjs çıktı.jpg "ad;ad…" [w,h]  (ad: aşağıdaki sahneler)
const L=require('./lib.cjs');
const S={
 banka:{gece:0,at:[90.3,621,-1.5708]},
 bankaguney:{gece:0,at:[86,620,-2.6]},
 bankaic:{gece:0,at:[74.5,612.5,2.6]},
 kasa:{gece:0,at:[74.2,620.6,-1.4]},
 soygun:{gece:0,at:[89,620,-1.5708],kod:()=>{Object.assign(__me,{tools:7,scout:7,mask:true,rob:{s:1,st:1,t:100,take:0,full:3000,goods:[],own:0,items:0,noise:0,pins:0,open:false,alarm:0,lim:3600,out:0,crew:{},lock:0}})}},
 acik:{gece:0,at:[72.6,621,-1.5708],kod:()=>{Object.assign(__me,{tools:7,scout:7,mask:true,rob:{s:1,st:1,t:100,take:900,full:3000,goods:[],own:0,items:0,noise:0,pins:4,sum:4,open:true,alarm:0,lim:3600,out:0,crew:{},lock:0}})}},
 alarm:{gece:0,at:[79.5,624.5,1.2],kod:()=>{Object.assign(__me,{tools:7,scout:7,mask:true,law:{h:1,eta:9999,seen:0,lost:0,age:0,cars:[],cuff:0},rob:{s:1,st:1,t:3700,take:2900,full:3000,goods:[],own:0,items:0,noise:0,pins:4,sum:4,open:true,alarm:1,lim:3600,out:0,crew:{},lock:0}})}},
};
// villa karesi: v<no>:<p>,<q>,<yön derece (villa ekseninde, 0 kuzey 90 içeri)>[:uyanik]
const V=[[-154,602,1],[-100,602,-1],[-154,656,1],[-100,656,-1]].flatMap(([a,b,s])=>[0,1].map(k=>({at:[a,b],s,v0:k?38-18.4:0})));
function villa(ad){const [no,yer,ek]=ad.slice(1).split(':'),[p,q,d]=yer.split(',').map(Number),y=V[+no];const u=y.s>0?38-p:p,a=(d*Math.PI/180)*(y.s>0?-1:1);
 return{gece:1,at:[y.at[0]+u,y.at[1]+y.v0+q,a],kod:([no,up])=>{Object.assign(__me,{tools:7,mask:true,rob:{s:2+no,st:1,t:50,take:0,full:0,goods:[],own:0,items:511,noise:10,pins:2,open:false,alarm:0,lim:0,out:0,crew:{},lock:0,awake:up?1:0}})},arg:[+no,ek==='uyanik']}}
(async()=>{const [out,list,size='900,430']=process.argv.slice(2),port=9000+Math.floor(Math.random()*700),s=L.serve(process.env.DIR||'src',port),b=await L.launch(),[w,h]=size.split(',').map(Number);
let i=0,pages={};
for(const ad of list.split(';')){const q=ad[0]==='v'?villa(ad):S[ad];if(!q){console.log('yok',ad);continue}
 const p=pages[q.gece]??=await L.open(b,'http://localhost:'+port+'/',{x:q.at[0],z:q.at[1],a:q.at[2]},{settle:900,prefs:{level:2,skyV2:true,dayMode:q.gece,weather:1,sound:false,style:+(process.env.TIP||14)},ctx:{viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:+(process.env.DPR||1)}});
 await p.evaluate(([at,pitch])=>{delete __me.rob;__me.mask=false;Object.assign(__me,{x:at[0],z:at[1],a:at[2],yaw:0,ride:false,v:0});},[q.at]);
 if(q.kod)await p.evaluate(q.kod,q.arg);await p.evaluate(()=>{__setCam&&__setCam(__me.a,0)}).catch(()=>{});
 await p.waitForTimeout(+(process.env.BEKLE||2600));await p.screenshot({path:out.replace('.','-'+i+'.'),type:'jpeg',quality:88});i++;
 console.log(ad,JSON.stringify(await p.evaluate(()=>({x:+__me.x.toFixed(1),z:+__me.z.toFixed(1),rob:__me.rob?.s,cagri:__view.renderer.info.render.calls,ucgen:__view.renderer.info.render.triangles}))),'hata',p.errors.length)}
await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)})
