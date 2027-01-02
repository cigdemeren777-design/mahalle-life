// baskın, borç, bölge payı, uyku saati, tüm köşeler: ekrandaki yazılar
const L=require('./lib.cjs'),port=8351;
(async()=>{const s=L.serve(process.argv[2]||'src',port,'window.__wt=()=>worldTime;window.__goal=()=>goal;window.__sleep=sleepSheet;'),b=await L.launch();let bad=0;const T=(n,c,x='')=>{c||bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const p=await L.open(b,`http://localhost:${port}/`,{x:2,z:30,a:0,cash:500,taraf:1,baskin:5,goals:2**30-1,ate:1,ev:1,borc:{4:[40,30]}},{ctx:{viewport:{width:844,height:390}},prefs:{level:1,sound:false,style:14,skyV2:true,dayMode:2},settle:300});
const toast=()=>p.evaluate(()=>document.getElementById('toast').hidden?'':document.getElementById('toast').textContent);
const seen=new Set;for(let i=0;i<24;i++){seen.add(await toast());await p.waitForTimeout(150)}
const g=await p.evaluate(()=>[__goal(),__me.hedef]);T('baskın haberi ve yol',!!g[1]&&g[0]===9+g[1].id,JSON.stringify(g)+' '+[...seen].join(' | '));T('hedefte kalan süre',/\d:\d\d/.test(await p.evaluate(()=>document.getElementById('nav').textContent)),await p.evaluate(()=>document.getElementById('nav').textContent));
for(let i=0;i<20&&![...seen].some(t=>/Hasan/.test(t));i++){seen.add(await toast());await p.waitForTimeout(200)}T('borç hatırlatması',[...seen].some(t=>/Hasan/.test(t)),[...seen].filter(t=>/Hasan/.test(t)).join());
await p.screenshot({path:'kareler/olay-0.jpg',type:'jpeg'});
await p.evaluate(()=>{const h=__me.hedef;__events.push({k:'bolge',win:true,id:h.id,name:'y',pay:150})});await p.waitForTimeout(300);T('baskından sonra eski hedef',await p.evaluate(()=>__goal())===-1);
await p.waitForTimeout(300);for(const [n,e,re] of [['pay',{k:'bolge',dues:100},/100 ₺/],['yetişemedin',{k:'bolge',win:false,id:0,name:'Çınar tayfası',lost:true,late:true},/yetişemedin/],['olmadı',{k:'bolge',win:false,id:5,name:'Tekelciler'},/olmadı/],['müşteri gitti',{k:'taksi',lost:true,text:'Müşteri başka taksiye bindi'},/başka taksi/]]){await p.evaluate(e=>__events.push(e),e);await p.waitForTimeout(250);T(n,re.test(await toast()),await toast())}

await p.evaluate(()=>__events.push({k:'bolge',win:true,all:true,id:6,name:'x',pay:150}));await p.waitForTimeout(1200);T('bütün köşeler yazısı',/BÜTÜN MAHALLE/.test(await p.evaluate(()=>document.getElementById('chapter').textContent)));await p.screenshot({path:'kareler/olay-1.jpg',type:'jpeg'});
// uyku
await p.evaluate(()=>{delete __me.hedef;Object.assign(__me,{x:60.3,z:27,life:40});__mk.act('enter');__me.x=47+25;__me.z=13.2+6;__sleep()});await p.waitForTimeout(400);const t0=await p.evaluate(()=>__wt());await p.getByText(/Sabaha kadar uyu/).click();await p.waitForTimeout(2600);const t1=await p.evaluate(()=>[__wt(),__me.life]);
T('sabah 07.30 olur',Math.abs(t1[0]%1440-450)<8&&t1[0]>t0&&t1[1]===100,(t0%1440).toFixed(0)+' → '+(t1[0]%1440).toFixed(0)+' can '+t1[1]);
console.log('kaldı',bad,'sayfa hatası',p.errors.length,p.errors[0]||'');await b.close();s.close();process.exit(bad?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
