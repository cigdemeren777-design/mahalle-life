// hikâye açılışı: bölüm yazısı ile Murat'ın mesajı aynı anda görünmemeli
const L=require('./lib.cjs');(async()=>{const s=L.serve('src',9333),b=await L.launch();
const p=await L.open(b,'http://localhost:9333/',{x:2,z:20,a:0},{settle:0,prefs:{level:1,skyV2:true,dayMode:0,sound:false},ctx:{viewport:{width:640,height:340},deviceScaleFactor:2}});
let ust=0,yazi=0,mesaj=0;for(let i=0;i<110;i++){const q=await p.evaluate(()=>{const g=e=>{const n=document.getElementById(e);return !!n&&!n.hidden&&getComputedStyle(n).display!=='none'};return[g('chapter'),g('ping')]});q[0]&&yazi++;q[1]&&mesaj++;q[0]&&q[1]&&ust++;if(q[1]&&mesaj===3)await p.screenshot({path:'kare30/mesaj.png'});await p.waitForTimeout(130)}
console.log('bölüm yazısı',yazi,'mesaj',mesaj,'üst üste',ust,'hata',p.errors.length);await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)})
