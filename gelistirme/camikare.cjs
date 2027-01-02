// node camikare.cjs out.jpg <duruş saniyeleri,…> [gece 0/1] [stil 14/15] [w,h] [kamera "x,y,z,tx,ty,tz[,fov];…"]
// Camide namaz kıldırır; her saniyede oyunun kendi görüntüsünü, kamera verilirse serbest kameradan görüntüyü çeker.
const L=require('./lib.cjs');(async()=>{const [out,secs='1',night='0',style='14',size='900,430',cams='']=process.argv.slice(2);const port=9000+Math.floor(Math.random()*700),s=L.serve(process.env.DIR||'src',port),b=await L.launch(),[w,h]=size.split(',').map(Number);
const p=await L.open(b,'http://localhost:'+port+'/',{x:-74.3,z:81,a:-Math.PI/2},{settle:+(process.env.SETTLE||2500),prefs:{level:2,skyV2:true,dayMode:+night,weather:1,sound:false,style:+style,coat:5},ctx:{viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:+(process.env.DPR||1)}});
const shot=async(n)=>{if(!cams)return p.screenshot({path:out.replace('.','-'+n+'.'),type:'jpeg',quality:88});
 let k=0;for(const c of cams.split(';').map(c=>c.split(',').map(Number))){const u=await p.evaluate(([c])=>{const r=__view.renderer,sc=__view.scene,cam=new __view.camera.constructor(c[6]||50,innerWidth/innerHeight,.05,300);cam.position.set(c[0]-100,c[1]+.12,c[2]+62);cam.lookAt(c[3]-100,c[4]+.12,c[5]+62);cam.updateMatrixWorld();r.render(sc,cam);return r.domElement.toDataURL('image/jpeg',.9)},[c]);require('fs').writeFileSync(out.replace('.','-'+n+'-'+(k++)+'.'),Buffer.from(u.split(',')[1],'base64'))}};
if(process.env.KAPI)await p.screenshot({path:out.replace('.','-kapi.'),type:'jpeg',quality:88});
console.log('dugme',await p.evaluate(()=>[document.getElementById('interact').hidden,document.getElementById('interact').textContent]));
await p.evaluate(()=>document.getElementById('interact').click());await p.waitForTimeout(1500);
console.log('iceri',await p.evaluate(()=>[__me.x,__me.z,document.getElementById('interact').textContent,document.getElementById('nav').textContent,document.getElementById('toast').textContent]));
if(process.env.GIRIS)await shot('giris');
if(secs!=='-'){await p.evaluate(()=>document.getElementById('interact').click());await p.waitForTimeout(300);
if(process.env.YURU)await p.waitForTimeout(3000),await shot('yuru');
await p.waitForFunction(()=>__me.pr?.s===1,null,{timeout:40000});
for(const t of secs.split(',').map(Number)){await p.evaluate(t=>{__me.pr.t=t},t);await p.waitForTimeout(900);console.log(t,await p.evaluate(()=>[document.getElementById('nav').textContent,__me.pr.t.toFixed(1)].join(' | ')));await shot(t)}}
console.log(out,'hata',p.errors.length);await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)})
