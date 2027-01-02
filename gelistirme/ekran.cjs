// node ekran.cjs <klasör> <port> → telefon boyunda ekranlar: oyun, rozet, öldün/yakalandın, yardım, karakter seçimi, dükkân
const L=require('./lib.cjs');const [,,dir='src',port='8731']=process.argv;
const extra=`window.__sheet=(k)=>({yardim:()=>helpSheet(),kisi:()=>characterSheet(),ayar:()=>settingsSheet(),harita:()=>mapSheet(),motor:()=>motorsSheet(),menu:()=>refreshMenu()}[k]());window.__kapat=()=>closeSheet();window.__ol=(d)=>{const n=me;n.life=0;n.dead={t:0};n.f.dead=true;n.f.down=600;darkText(d?'YAKALANDIN':'ÖLDÜN',d?'Ceza 75 ₺ · Karakoldan bırakılıyorsun':'Hastaneye kaldırılıyorsun',d?'':'olum')};`;
(async()=>{const s=L.serve(dir,+port,extra),b=await L.launch();const out=[];
for(const [ad,vp] of [['dik',{width:390,height:844}],['yatay',{width:844,height:390}]]){
 const p=await L.open(b,`http://localhost:${port}/`,{x:2,z:30,a:0,ride:false,b:1,cash:1240},{ctx:{viewport:vp,deviceScaleFactor:1,hasTouch:true,isMobile:true},prefs:{level:2,sound:false,skyV2:true,dayMode:0},settle:2500});
 const cek=async n=>{const f=`kare/ek_${ad}_${n}.png`;await p.screenshot({path:f});out.push(f)};
 await cek('oyun');
 await p.evaluate(()=>{__me.law.h=2;__me.law.eta=600;__me.pistol=true;__me.gun=1;__me.ammo=30});await p.waitForTimeout(600);await cek('rozet');
 await p.evaluate(()=>{__me.law.h=0;__me.law.eta=0;__me.pistol=false});
 for(const k of ['yardim','harita']){const e=await p.evaluate(k=>{try{__sheet(k);return ''}catch(e){return e.message}},k);if(e)console.log(k,e);await p.waitForTimeout(700);await cek(k);await p.evaluate(()=>{try{__kapat()}catch{}});await p.waitForTimeout(200)}
 await p.evaluate(()=>__ol());await p.waitForTimeout(1700);await cek('yerde');await p.waitForFunction(()=>__me.dead?.t>165,null,{timeout:15000});await cek('oldun');await p.waitForFunction(()=>!__me.dead,null,{timeout:20000});await p.waitForTimeout(600);await cek('hastane');
 console.log(ad,'hata',p.errors);await p.context().close()}
console.log(out.join(' '));await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)});
