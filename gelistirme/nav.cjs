// navigasyon denemesi: node nav.cjs <port>
const L=require('./lib.cjs');const port=+(process.argv[2]||8420);let ok=0,bad=0;const T=(a,c,x='')=>{c?ok++:(bad++,console.log('FAIL',a,x))};
(async()=>{L.serve(process.env.SRC||'src',port,"window.__nav=()=>({goal,pin,follow,routeOn,shown:routeShown(),path:guide.path,turn:!ui('turn').hidden,aim:aim()});window.__setPeers=p=>{peers=p};window.__me2=()=>me;");const b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,{x:0,z:40,a:0,ride:false,b:1},{ctx:{viewport:{width:852,height:393},hasTouch:true,isMobile:true,deviceScaleFactor:1},prefs:{level:0,skyV2:true,dayMode:0,weather:1,sound:false},settle:1800});
let s=await p.evaluate(()=>__nav());T('hedefin çizgisi kendiliğinden',!s.routeOn&&s.shown&&s.path?.length>1,JSON.stringify(s).slice(0,200));
await p.evaluate(()=>document.getElementById('nav').click());await p.waitForTimeout(300);await p.screenshot({path:'kare34/n1.png'});
await p.evaluate(()=>[...document.querySelectorAll('#sheet button')].find(q=>/Haritadan/.test(q.textContent)).click());await p.waitForTimeout(500);
const tap=async(x,z)=>{await p.evaluate(([x,z])=>{const c=document.querySelector('.bigmap'),r=c.getBoundingClientRect(),W=372,H=c.height/2.1;c.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+(x+186)/W*r.width,clientY:r.top+(z+180)/H*r.height}))},[x,z]);await p.waitForTimeout(500)};
await tap(-108,-30);s=await p.evaluate(()=>__nav());T('dokunulan yere işaret',s.goal===-2&&Math.hypot(s.pin.x+108,s.pin.z+30)<2&&s.routeOn,JSON.stringify(s.pin));
await p.screenshot({path:'kare34/n2.png'});
await tap(-130,150);s=await p.evaluate(()=>__nav());T('ikinci işaret',Math.hypot(s.pin.x+130,s.pin.z-150)<16,JSON.stringify(s.pin));
await tap(-108,-30);
await p.evaluate(()=>[...document.querySelectorAll('#sheet button')].find(q=>/Yola çık/.test(q.textContent)).click());await p.waitForTimeout(500);
s=await p.evaluate(()=>__nav());T('çizgi açık',!!s.path&&s.path.length>2);await p.screenshot({path:'kare34/n3.png'});
// başka yola sap: rota oyuncudan başlasın ve arkada parça kalmasın
const iz=[];for(const [x,z] of [[10,54],[25,54],[40,54],[54,60],[54,80]]){await p.evaluate(([x,z])=>{const m=__me2();m.x=x;m.z=z;m.a=Math.PI/2;m.v=0},[x,z]);await p.waitForTimeout(900);s=await p.evaluate(()=>__nav());const q=s.path;let len=0,ters=0;for(let i=1;i<q.length;i++)len+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);iz.push([x,z,q.length,Math.round(len),q.slice(0,3).map(v=>v.map(Math.round)).join('|')])}
const R=await import('./src/route.js');for(const [x,z,,len] of iz){const best=R.roadLength(x,z,-108,-30);T('sapınca en kısa yol '+x+','+z,len<best+45,len+' / '+best.toFixed(0))}
// arkadaş
await p.evaluate(()=>{const m=__me2();m.x=0;m.z=40;const f=()=>{window.__f=window.__f||{x:60,z:-54};__f.x+=.0};f();});
const arka=await p.evaluate(async()=>{const base={id:'k1',tag:'k1',name:'Ege',x:54,z:-100,a:0,v:0,b:1,ride:false,coat:0,style:0,color:'#b32028',fleet:{},mob:[],law:{res:0,cars:[]},hits:[],f:null,gear:1,seen:performance.now()};__setPeers([base]);window.__p=base;return true});
await p.waitForTimeout(300);await p.evaluate(()=>document.getElementById('nav').click());await p.waitForTimeout(400);const ad=await p.evaluate(()=>[...document.querySelectorAll('#sheet button')].map(q=>q.textContent).slice(0,6));T('arkadaş listede',ad.some(q=>/^Ege/.test(q)),ad.join('|'));await p.screenshot({path:'kare34/n4.png'});
await p.evaluate(()=>[...document.querySelectorAll('#sheet button')].find(q=>/^Ege/.test(q.textContent))?.click());await p.waitForTimeout(500);s=await p.evaluate(()=>__nav());const e1=s.path?.at(-1);await p.evaluate(()=>{__p.x=100;__p.z=0});await p.waitForTimeout(1100);s=await p.evaluate(()=>__nav());T('canlı konum',s.goal===-3&&s.aim.name==='Ege'&&Math.hypot(s.path.at(-1)[0]-100,s.path.at(-1)[1])<3&&Math.hypot(e1[0]-54,e1[1]+100)<3,JSON.stringify([e1,s.path?.at(-1)]));await p.screenshot({path:'kare34/n5.png'});
await p.evaluate(()=>__setPeers([]));await p.waitForTimeout(400);s=await p.evaluate(()=>__nav());T('arkadaş çıkınca kapanır',!s.routeOn&&s.goal>=-1);
// varınca kapanır
await p.evaluate(()=>{document.getElementById('nav').click()});await p.waitForTimeout(200);await p.evaluate(()=>[...document.querySelectorAll('#sheet button')].find(q=>/^Usta Garaj/.test(q.textContent)).click());await p.evaluate(()=>{const m=__me2();m.x=4;m.z=18});await p.waitForTimeout(500);s=await p.evaluate(()=>__nav());T('varınca kapanır',!s.routeOn&&!s.shown,JSON.stringify(s.aim));
T('hata yok',!p.errors.length,p.errors.slice(0,2).join());console.log(ok+' geçti, '+bad+' kaldı');process.exit(0)})().catch(e=>{console.log('X',e.message.slice(0,500));process.exit(1)});
