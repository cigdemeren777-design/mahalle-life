// node oyunkare.cjs out.jpg "x,z,a[,b(0 yaya)][,v][,yatik];…" [gece 0/1] [w,h] : oyunun kendi kamerasıyla ekran görüntüsü
const L=require('./lib.cjs');(async()=>{const [out,spots,night='0',size='900,430']=process.argv.slice(2);const port=9000+Math.floor(Math.random()*700),s=L.serve(process.env.DIR||'src',port),b=await L.launch(),[w,h]=size.split(',').map(Number);
const list=spots.split(';').map(c=>c.split(',').map(Number)),f=list[0];
const p=await L.open(b,'http://localhost:'+port+'/',{x:f[0],z:f[1],a:f[2]||0,ride:!!f[3],b:f[3]||1,fleet:{1:{color:'#b32028'},2:{color:'#2b9194'},[f[3]||1]:{color:'#b32028'},9:{color:'#d9a400'},4:{color:'#2b9194'}}},{settle:900,prefs:{level:2,skyV2:true,dayMode:+night,weather:+(process.env.HAVA||1),sound:false},ctx:{viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:+(process.env.DPR||1)}});
for(let i=0;i<list.length;i++){const c=list[i];
await p.evaluate(([c])=>{Object.assign(__me,{x:c[0],z:c[1],a:c[2]||0,yaw:0,ride:!!c[3],v:0});if(c[3])__me.b=c[3];if(c[5])__me.f={...(__me.f||{}),down:200}},[c]);
await p.waitForTimeout(c[5]?900:2300);if(process.env.KODE)await p.evaluate(process.env.KODE);if(process.env.KODE)await p.waitForTimeout(+(process.env.BEKLE||700));
await p.screenshot({path:out.replace('.','-'+i+'.'),type:'jpeg',quality:88})}
console.log(out,'hata',p.errors.length,JSON.stringify(await p.evaluate(()=>({x:__me.x,z:__me.z,y:__view.camera.position.y}))));await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)})
