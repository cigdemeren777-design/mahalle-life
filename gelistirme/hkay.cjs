// Haritada parmak: pencere mi kayıyor harita mı? node hkay.cjs dik|yatay [klasör]
const L=require('./lib.cjs');const dik=process.argv[2]!=='yatay',dir=process.argv[3]||'src';
(async()=>{const port=dik?9581:9582;L.serve(dir,port,"window.__z=()=>window.__atlas.mapZoom;");const b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,{x:2,z:-60,a:0,ride:true,b:10,fleet:{10:{}},cash:100},{settle:1500,ctx:{viewport:dik?{width:390,height:760}:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2},prefs:{level:0,skyV2:true,dayMode:0,weather:1,sound:false}});
const c=await p.context().newCDPSession(p),W=t=>p.waitForTimeout(t),D=(t,pts)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts.map(([x,y],id)=>({x,y,id}))});
await p.evaluate(()=>document.getElementById('mapBtn').click());await W(900);
const hal=()=>p.evaluate(()=>{const s=document.getElementById('sheet'),r=document.querySelector('.bigmap').getBoundingClientRect();return{kay:s.scrollTop,ic:s.scrollHeight,boy:s.clientHeight,hy:+r.y.toFixed(1),hb:+r.height.toFixed(1),zoom:+__z().toFixed(2)}});
console.log(dik?'DİK':'YATAY','ilk',JSON.stringify(await hal()));await p.screenshot({path:`kare44/hk_${dik?'d':'y'}0.png`});
const r=await p.evaluate(()=>{const r=document.querySelector('.bigmap').getBoundingClientRect();return[r.x,r.y,r.width,r.height]}),mx=r[0]+r[2]/2,my=Math.min(r[1]+r[3]/2,dik?600:330);
const sur=async(ad,f,n=12)=>{await D('touchStart',f(0));for(let i=1;i<=n;i++){await D('touchMove',f(i/n));await W(16)}await D('touchEnd',[]);await W(500);console.log(ad,JSON.stringify(await hal()))};
await sur('tek parmak yukarı',t=>[[mx,my+60-t*140]]);await sur('tek parmak aşağı',t=>[[mx,my-60+t*140]]);
await sur('iki parmak aç',t=>[[mx-20-t*60,my],[mx+20+t*60,my]]);await sur('iki parmak birlikte yukarı',t=>[[mx-60,my+60-t*140],[mx+60,my+60-t*140]]);await sur('iki parmak birlikte aşağı',t=>[[mx-60,my-60+t*140],[mx+60,my-60+t*140]]);
await p.screenshot({path:`kare44/hk_${dik?'d':'y'}1.png`});
// birinci parmak haritada, ikincisi haritanın dışında (yazının üstünde)
await sur('bir parmak haritada öbürü altındaki yazıda',t=>[[mx,my-t*80],[mx,Math.min(r[1]+r[3]+30,dik?745:380)+t*-60]]);
await sur('pencerenin yazısından yukarı',t=>[[mx,(dik?735:372)-t*200]]);await p.screenshot({path:`kare44/hk_${dik?'d':'y'}2.png`});
process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
