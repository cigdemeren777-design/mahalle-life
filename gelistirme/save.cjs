// eski kayıtlar açılıyor mu: sokak kavgası ortasında kalmış eski kayıt, bozuk kayıt, çevrim içi kayıt
const L=require('./lib.cjs');(async()=>{const s=L.serve('src',8295),b=await L.launch();const T=(n,c,x='')=>console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''));
const old={street:{id:0,people:[{x:-17,z:18,a:0,life:3,walk:true}],fight:true,chat:20,say:'x',t:3,timer:4,duration:9,move:'sol',hit:3},rep:[2,-1],calm:[30,0],life:55,tag:'zz',mob:[{k:'w',i:3}],law:{h:3,cars:[{}]},f:{down:900},atk:{to:'a',n:1,m:'sol'}};
const p=await L.open(b,'http://localhost:8295/',{...old,x:-17,z:21},{ctx:{viewport:{width:500,height:260}},prefs:{level:0,sound:false},settle:700});
const r=await p.evaluate(()=>({mob:__me.mob?.length,h:__me.law?.h,down:__me.f?.down,rep:__me.rep,life:__me.life,cash:__me.cash,sound:JSON.parse(localStorage.prefs).sound,tag:__me.tag,atk:__me.atk}));
T('eski kavga kaydı temiz açılır',r.mob===0&&!r.h&&!r.down&&r.cash===3000&&r.life>=55&&r.life<60&&!r.atk,JSON.stringify(r));T('ses bir kez açık gelir',r.sound===true);
await p.evaluate(()=>{__me.law.h=2;__me.law.eta=100;__me.cash=1234});await p.waitForTimeout(3400);await p.reload();await p.waitForFunction(()=>document.getElementById('toast')?.hidden,null,{timeout:45000});await p.evaluate(()=>document.getElementById('play').click());await p.waitForTimeout(700);const q=await p.evaluate(()=>({h:__me.law?.h,cash:__me.cash}));T('yenileyince aranma sıfırlanır, para kalır',!q.h&&q.cash===1234,JSON.stringify(q));
await p.evaluate(()=>{window.onpagehide=null;localStorage.setItem('save','{bozuk');});await p.close({runBeforeUnload:false});
console.log('hata',p.errors.length);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)})
