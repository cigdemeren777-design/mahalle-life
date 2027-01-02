// Büyük harita: pencere kaymaz, parmak haritayı oynatır; yakınlaştırma, kayma, dokununca yol. node harita.cjs dik|yatay
const L=require('./lib.cjs');const dik=process.argv[2]!=='yatay';let bad=0;const T=(a,c,x='')=>{c||bad++;console.log((c?'PASS ':'FAIL ')+a+' '+x)};
(async()=>{const port=dik?9521:9522;L.serve(process.env.SRC||'src',port,"window.__nav=()=>({goal,pin,routeOn,ad:aim().name,x:aim().x,z:aim().z});window.__line=()=>routeShown();window.__cizim=(window.__cizim||0);");const b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,{x:2,z:20,a:0,ride:true,b:10,fleet:{10:{}},cash:100},{settle:1500,ctx:{viewport:dik?{width:390,height:760}:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2},prefs:{level:0,skyV2:true,dayMode:0,weather:1,sound:false}});
const c=await p.context().newCDPSession(p),z=()=>p.evaluate(()=>__atlas.mapZoom),nav=()=>p.evaluate(()=>__nav()),D=(t,pts)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts.map(([x,y],id)=>({x,y,id}))}),W=t=>p.waitForTimeout(t);
const tus=k=>p.tap(`.mapframe button:nth-of-type(${k})`),foto=n=>p.screenshot({path:`kare45/harita_${dik?'dik':'yatay'}_${n}.png`});
await p.evaluate(()=>document.getElementById('mapBtn').click());await W(700);
// açık alan: başlık ile kart arası
const alan=await p.evaluate(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),m=q('.bigmap'),h=q('#sheet .head'),k=q('.mapcard');return{W:m.width,H:m.height,ust:h.bottom,alt:k.top,kart:[k.x,k.y,k.width,k.height],ekran:[innerWidth,innerHeight]}});
const mx=alan.W/2,my=dik?(alan.ust+alan.alt)/2:alan.H/2;
T('harita bütün ekranda',alan.W===alan.ekran[0]&&alan.H===alan.ekran[1],JSON.stringify(alan));await foto(1);
// pencere kaymaz: içi ekrandan uzun değil ve hiçbir dokunuş tarayıcıya bırakılmıyor
const kay=()=>p.evaluate(()=>{const s=document.getElementById('sheet');s.scrollTop=50;const r=[s.scrollTop,s.scrollHeight-s.clientHeight,scrollY,Math.round(document.querySelector('.bigmap').getBoundingClientRect().y)];s.scrollTop=0;return r});
T('pencerenin kayacak yeri yok',(await kay()).every(v=>v===0),JSON.stringify(await kay()));
await p.evaluate(()=>{window.__serbest=[];for(const t of ['touchstart','touchmove'])addEventListener(t,e=>{e.defaultPrevented||__serbest.push(t+':'+(e.target.className||e.target.tagName))},{passive:true})});
const g0=await nav(),z0=await z(),ayni=n=>n.goal!==-2&&n.x===g0.x&&n.z===g0.z; // hikâye hedefi kendiliğinden gelebilir, yeri aynı kalmalı
const sur=async(f,n=10,son=true)=>{await D('touchStart',f(0));for(let i=1;i<=n;i++){await D('touchMove',f(i/n));await W(12)}son&&await D('touchEnd',[])};
await sur(t=>[[mx-30-t*64,my],[mx+30+t*64,my]]);await W(350);const z1=await z();T('iki parmakla yakınlaşır',z1>z0*2.5,z0+' → '+z1.toFixed(2));T('yakınlaştırmak hedefi değiştirmez',ayni(await nav()));await foto(2);
await sur(t=>[[mx-60,my+50-t*100],[mx+60,my+50-t*100]]);await sur(t=>[[mx-60,my-50+t*100],[mx+60,my-50+t*100]]);
await sur(t=>[[mx-t*72,my+t*48]]);await W(900);T('sürüklemek hedefi değiştirmez',ayni(await nav()),JSON.stringify([g0,await nav()]));
// bir parmak haritada, öbürü kartın üstünde
await sur(t=>[[mx,my-t*60],[alan.kart[0]+40,alan.kart[1]+16-t*30]]);await sur(t=>[[alan.kart[0]+60,alan.kart[1]+16-t*120]]);await W(500);
T('hiçbir dokunuş pencereye gitmez',(await p.evaluate(()=>__serbest.length))===0,JSON.stringify(await p.evaluate(()=>__serbest.slice(0,4))));T('hareketlerden sonra pencere yerinde',(await kay()).every(v=>v===0));
await sur(t=>[[mx-94+t*74,my],[mx+94-t*74,my]]);await W(350);T('iki parmakla uzaklaşır',await z()<z1*.5,(await z()).toFixed(2));
// düğmeler
await tus(3);await W(500);const a=await z();await tus(1);await W(450);const a2=await z();T('+ yakınlaştırır',a2>a*1.5,a.toFixed(2)+' → '+a2.toFixed(2));await tus(2);await W(450);T('− uzaklaştırır',Math.abs(await z()-a)<.05);
// çift dokunuş yakınlaştırır, hedefi değiştirmez
await p.touchscreen.tap(mx+60,my-40);await W(60);await p.touchscreen.tap(mx+60,my-40);await W(700);T('çift dokunuş yakınlaştırır',await z()>a*1.8,(await z()).toFixed(2));T('çift dokunuş hedefi değiştirmez',ayni(await nav()));
await tus(2);await W(400);await tus(3);await W(500);while(await z()>1.8){await tus(2);await W(400)}await tus(3);await W(500);
// dokunulan yer: oyuncu açık alanın ortasında
const k=alan.W/372*await z(),sx=-84,sy=-62,yx=2+sx/k,yz=20+sy/k;await p.touchscreen.tap(mx+sx,my+sy);await W(800);const n=await nav();T('dokunulan yere işaret',n.goal>=0?true:n.goal===-2&&Math.hypot(n.x-yx,n.z-yz)<25,JSON.stringify(n)+' beklenen '+yx.toFixed()+','+yz.toFixed());T('yol açık',await p.evaluate(()=>__line()));
T('kartta adı ve uzaklığı',await p.evaluate(()=>/\d+ (m|km)$/.test(document.querySelector('.mapcard .to').textContent)),await p.evaluate(()=>document.querySelector('.mapcard .to').textContent));await foto(3);
// hızlı bırakınca biraz kayar: bırakma anı ile sonrası farklı görüntü
const ort=()=>p.evaluate(()=>{const c=document.querySelector('.bigmap');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i+=4099)h=(h*31+d[i])|0;return h});
await D('touchStart',[[mx,my+90]]);for(let i=1;i<=6;i++){await D('touchMove',[[mx,my+90-i*26]]);await W(10)}await D('touchEnd',[]);await W(30);const h1=await ort();await W(1500);const h2=await ort();await W(300);const h3=await ort();T('bırakınca yumuşakça kayıp durur',h1!==h2&&h2===h3,[h1,h2,h3].join());
for(let i=0;i<8;i++){await tus(2);await W(330)}await W(300);await foto(4);const zmin=await z();T('en uzakta bütün harita',zmin<1.01,zmin.toFixed(2));
await p.touchscreen.tap(mx-5,my+(dik?150:90));await W(900);const f=await nav();T('uzak yere de yol',f.goal!==n.goal||f.z!==n.z,JSON.stringify(f));await foto(5);
// harita açıkken arkadaki 3B görüntü seyrek çizilir
const say=()=>p.evaluate(()=>new Promise(r=>{let n=0;const o=__view.show;__view.show=function(){n++;return o.apply(this,arguments)};setTimeout(()=>{__view.show=o;r(n)},1500)}));const acik=await say();
await p.evaluate(()=>[...document.querySelectorAll('#sheet button')].find(b=>b.textContent==='Yola çık').click());await W(1200);const kapali=await say();T('harita açıkken arkası seyrek çizilir',acik<=5&&kapali>acik,acik+' / kapalıyken '+kapali);
T('oyunda dönüş yazısı',await p.evaluate(()=>__line()),await p.evaluate(()=>document.getElementById('turn').textContent+' | '+document.getElementById('nav').textContent));await foto(6);
T('hata yok',!p.errors.length,p.errors.slice(0,2).join());process.exit(bad?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
