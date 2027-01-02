const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0],f='web/'+(u==='/'?'index.html':path.basename(u));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]});r.end(fs.readFileSync(f))}).listen(8105);
const rooms={},pages={};let sends=0,big=0;const push=n=>{for(const id in rooms[n])pages[id]?.evaluate(([n,s])=>window.__peers?.(n,s),[n,rooms[n]]).catch(()=>{})};
const mock=id=>{let P=Object.freeze([]),names=new Set;window.__peers=(n,s)=>{P=Object.freeze(Object.entries(s).map(([k,v])=>({peer:k,kind:'viewer',sameTab:k===id,isMe:k===id,by:null,guest:false,presence:v,updatedAt:Date.now()})))};
 window.claude={use:async()=>({join:async n=>{await window.__relay(id,n,{});let me={};return{name:n,peers:()=>P,presence:async p=>{Object.assign(me,p);await window.__relay(id,n,me)},onConnection:()=>()=>{},leave:async()=>{P=[];await window.__relay(id,n,null)}}}})}};
const base={version:1,x:2,z:6,a:0,v:0,ride:false,b:1,cash:3000,xp:3,fleet:{1:{color:'#b32028',kit:false},2:{color:'#2b9194',kit:false}},job:0,hp:100,food:100,od:0,bank:0};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const mk=async(id,name,save,coat)=>{const c=await b.newContext({viewport:{width:800,height:390}});await c.exposeFunction('__relay',(i,n,d)=>{rooms[n]??={};if(d){rooms[n][i]=d;sends++;big=Math.max(big,JSON.stringify(d).length)}else delete rooms[n][i];push(n)});
 await c.addInitScript(mock,id);await c.addInitScript(([s,n,k])=>{localStorage.online??=s;localStorage.prefs=JSON.stringify({name:n,coat:k,style:k,helmet:false})},[JSON.stringify({...base,...save}),name,coat]);
 const p=await c.newPage();pages[id]=p;p.on('pageerror',e=>console.log(id,'PAGEERR',e.message));p.setDefaultTimeout(30000);return p};
const A=await mk('aaa','Ali',{x:2,z:9},5),B=await mk('bbb','Veli',{x:2,z:4},2);const U='http://localhost:8105/';
const st=p=>p.evaluate(()=>({st:document.getElementById('status').textContent,toast:document.getElementById('toast').textContent,cash:document.getElementById('cash').textContent,nav:document.getElementById('nav').textContent}));
await A.goto(U);await A.waitForFunction(()=>document.getElementById('toast').hidden);await A.evaluate(()=>document.getElementById('online').click());await A.getByText('Yeni oda oluştur').click();await A.waitForFunction(()=>/Oda kodu/.test(document.getElementById('sheet').textContent));
const link=await A.locator('#sheet input').inputValue();console.log('davet',link);await A.keyboard.press('Escape');
await B.goto(U+link.slice(link.indexOf('#')));await B.waitForFunction(()=>document.querySelector('#sheet input')?.value.length>3);await B.getByText('Odaya katıl').click();await B.waitForFunction(()=>/2 çevrim/.test(document.getElementById('status').textContent));await A.waitForTimeout(2500);
console.log('A',await st(A),'B',await st(B));await A.screenshot({path:'play/coklu-a.png'});
const s0=sends,t0=Date.now();await B.keyboard.down('KeyD');await B.waitForTimeout(600);await B.keyboard.up('KeyD');await B.keyboard.press('KeyF');await B.waitForTimeout(1500);console.log('gonderim/sn',((sends-s0)*1e3/(Date.now()-t0)).toFixed(1),'en buyuk',big);await A.screenshot({path:'play/coklu-b.png'});
const rn=Object.keys(rooms)[0];console.log('B durumu A tarafina',JSON.stringify(rooms[rn].bbb.s).slice(0,160));
await B.evaluate(()=>{document.getElementById('pause').click()});await B.getByText('Ana menü').click();await A.waitForTimeout(800);console.log('B cikti ->',(await st(A)).st);
// hostile presence must not break the page
rooms[rn].zzz={s:{x:'<img>',z:null,b:99,style:1e9,name:{},park:[],street:{people:[1,2,3,4,null]}},d:['x']};push(rn);await A.waitForTimeout(1200);console.log('bozuk veri ->',(await st(A)).st);
await b.close();srv.close()})().catch(e=>{console.log(e.message.slice(0,500));process.exit(1)})
