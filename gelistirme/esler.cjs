// node esler.cjs <temel|kopma|cakisma> : doğrudan bağlanan oda (web/peernet.js), yerel buluşma sunucusuyla
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const {PeerServer}=require('./npm/node_modules/peer');
const part=process.argv[2],i=['temel','kopma','cakisma'].indexOf(part),port=9300+i,pp=9310+i;const T=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+' '+x);
setTimeout(()=>{console.log('SÜRE DOLDU');process.exit(2)},100000);
(async()=>{PeerServer({port:pp,host:'127.0.0.1',path:'/',alive_timeout:60000});http.createServer((q,r)=>{const f='dogrudan'+q.url;if(q.url==='/'){r.setHeader('content-type','text/html');return r.end('<body>')}if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.setHeader('content-type','text/javascript');r.end(fs.readFileSync(f))}).listen(port);
const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});
const mk=async n=>{const c=await b.newContext(),p=await c.newPage();p.on('pageerror',e=>console.log(n,'PAGEERR',e.message));await p.goto('http://localhost:'+port+'/');await p.evaluate(([n,pp])=>{window.__peerOptions={host:'127.0.0.1',port:pp,path:'/',secure:false,config:{iceServers:[]}};window.n=n;window.gir=async(o,p={s:{ad:n}})=>{const m=await import('/peernet.js');const t=performance.now();try{window.r=await m.join(o)}catch(e){return 'HATA '+e.code}window.ev=[];r.onConnection(v=>ev.push(v),()=>ev.push('bitti'));await r.presence(p);return Math.round(performance.now()-t)};window.gor=()=>r.peers().filter(q=>!q.sameTab).map(q=>q.presence.s?.ad+(q.presence.s?.x??'')).sort().join()},[n,pp]);return p};
const wait=(p,v,t=25000)=>p.waitForFunction(v=>gor()===v,v,{timeout:t,polling:50}).then(()=>true,()=>false);const gor=p=>p.evaluate(()=>gor());
const [A,B,C]=await Promise.all(['A','B','C'].map(mk));
if(part==='temel'){const t=await A.evaluate(()=>gir('oda-x1'));T('oda kurulur',t<5000,t+' ms');const u=await B.evaluate(()=>gir('oda-x1'));T('kodla girilir',u<5000,u+' ms');await C.evaluate(()=>gir('oda-x1'));
 T('A herkesi görür',await wait(A,'B,C'));T('B herkesi görür',await wait(B,'A,C'));T('C herkesi görür',await wait(C,'A,B'));
 await B.evaluate(()=>r.presence({s:{ad:'B',x:7}}));T('durum konuktan konuğa gider',await wait(C,'A,B7',3000));
 T('değişmeyince liste aynı kalır',await A.evaluate(()=>r.peers()===r.peers()));
 const g=await A.evaluate(async()=>{const t0=performance.now();let k=0;const u=setInterval(()=>r.presence({s:{ad:'A',x:++k,dolgu:'q'.repeat(1000)}}),85);await new Promise(o=>setTimeout(o,4000));clearInterval(u);return k});T('hızlı akış yetişir',await wait(B,'A'+g+',C',1500),g+' ileti');
 const D=await mk('D');await D.evaluate(()=>gir('oda-baska'));T('başka oda karışmaz',(await gor(D))==='');
 await C.evaluate(()=>r.leave());T('çıkan hemen gider',await wait(A,'B7',3000));T('çıkan ötekinde de gider',await wait(B,'A'+g,3000));
 for(let k=0;k<6;k++){const E=await mk('E'+k);await E.evaluate(()=>gir('oda-x1'))}const F=await mk('F');T('9. kişiye oda dolu denir',(await F.evaluate(()=>gir('oda-x1')))==='HATA full')}
if(part==='kopma'){for(const p of [A,B,C])await p.evaluate(()=>gir('oda-y'));await wait(A,'B,C');await A.evaluate(()=>r.leave());T('evsahibi çıkınca kalanlar buluşur',await wait(B,'C')&&await wait(C,'B'),(await B.evaluate(()=>ev.join()))+' / '+(await C.evaluate(()=>ev.join())));
 await A.evaluate(()=>gir('oda-y'));T('eski evsahibi geri girer',await wait(A,'B,C')&&await wait(B,'A,C'));
 const D=await mk('D');await D.evaluate(()=>gir('oda-y'));await wait(D,'A,B,C');for(const p of [A,B,C])if(await p.evaluate(()=>window.__h??0))0;
 await B.close({runBeforeUnload:false});await C.close();T('sekme kapanınca kalanlar sürer',await wait(A,'D',30000)&&await wait(D,'A',30000))}
if(part==='cakisma'){const r=await Promise.all([A,B,C].map(p=>p.evaluate(()=>gir('oda-z'))));T('üçü aynı anda girer',await wait(A,'B,C')&&await wait(B,'A,C')&&await wait(C,'A,B'),r.join());
 // donmuş evsahibi: telefonu kilitlendi, hat sessiz kaldı
 const {PeerServer:_}={};const D=await mk('D'),E=await mk('E');await D.evaluate(()=>gir('oda-w'));await E.evaluate(()=>gir('oda-w'));await wait(E,'D');D.evaluate(()=>{const t=Date.now();while(Date.now()-t<32000);}).catch(()=>{});const C2=await mk('G');const t=Date.now();await new Promise(o=>setTimeout(o,14000));T('donan evsahibi düşer',(await gor(E))==='',await E.evaluate(()=>gor()+'|'+ev.join()));const gi=await C2.evaluate(()=>gir('oda-w'));T('yeni gelen kalanı bulur',await wait(E,'G',12000)&&await wait(C2,'E',5000),gi+' '+(await gor(E)));
 T('uyanan geri katılır',await wait(D,'E,G',40000)&&await wait(E,'D,G',15000),(await gor(D))+' '+(await D.evaluate(()=>ev.join())))}
await b.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)});
