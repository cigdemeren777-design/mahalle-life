// Konuşma sınaması: balonda çıkan her söz, konuşanın kendi sesindeki kayıtla ve aynı satırla çalınıyor mu
// kullanım: node sesli.cjs <klasör> <kısım: selam|kavga|kubra|esnaf>
const L=require('./lib.cjs');const dir=process.argv[2]||'src',part=process.argv[3]||'selam';
(async()=>{const port=+process.env.PORT||{selam:9777,kavga:8332,kubra:8333,esnaf:8334,yol:8335,siper:8336,polis:8337}[part],s=L.serve(dir,port,'window.__sound=()=>sound;window.__audio=()=>audio;window.__time=()=>worldTime;window.__walkerAt=walkerAt;window.__act=(a)=>act(me,a,peers);window.__doAct=doAct;window.__places=PLACES;window.__crews=CREWS;window.__kubraAt=()=>kubraFor(me)||KUBRA;window.__prefs=prefs;window.__crime=(v)=>{me.law.h=1;me.law.eta=30};window.__fk=fightKey;window.__setCam=(y,p)=>{camYaw=y;camPitch=p};window.__quick=(i)=>playerSays("me",me.style,i);'),b=await L.launch();let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const url=`http://localhost:${port}/`,start={selam:{x:0,z:-60,a:0},kavga:{x:0,z:-60,a:0},kubra:{x:-6,z:6,a:0},esnaf:{x:27,z:31.6,a:0},yol:{x:27,z:33.5,a:0,cash:900},siper:{x:0,z:-60,a:0,arsenal:3},polis:{x:2,z:-40,a:0,arsenal:3}}[part];
const p=await L.open(b,url,start,{ctx:{viewport:{width:640,height:360}},prefs:{level:0,sound:true,soundV2:true},settle:600});
// çalınan her sözü yaz: kim, hangi ses, hangi satır, balondaki yazı
await p.evaluate(async()=>{const t=await import('./talk.js'),c=await import('./cast.js');window.__t=t;window.__c=c;window.__played=[];const v=__sound().voices,o=v.say;v.say=async e=>{const r=await o(e);__played.push({key:e.key,voice:e.voice,rate:e.rate,line:e.line,text:t.lineText(e.line),clip:!!t.clipOf(e.voice,e.line),ms:t.clipOf(e.voice,e.line)?.[2],ok:r});return r}});
const played=()=>p.evaluate(()=>__played.splice(0));
if(part==='selam'){
 const st=await p.evaluate(()=>({ctx:__audio().state,st:__sound().voices.stats()}));T('ses açık',st.ctx==='running',JSON.stringify(st));
 let all=[];for(let i=0;i<14;i++){await p.evaluate(i=>{const me=__me;let best=null,bd=1e9;for(let w=0;w<38;w++){const [x,z]=__walkerAt(w,__time());const d=Math.hypot(x-me.x,z-me.z);if(d<bd&&!(window.__done??=new Set).has(w)){bd=d;best=w}}__done.add(best);const [x,z,,,a]=__walkerAt(best,__time());me.x=x-Math.sin(a)*-2;me.z=z+Math.cos(a)*-2;me.a=0;__act('selam')},i);await p.waitForTimeout(1500);all.push(...await played())}
 console.log(all.map(e=>`${e.key} ${e.voice} "${e.text}" ${e.ok}`).join('\n'));T('selama sesli karşılık',all.filter(e=>e.ok).length>=8,all.filter(e=>e.ok).length+'/'+all.length);T('hepsinin kaydı var',all.every(e=>e.clip));T('farklı sesler',new Set(all.map(e=>e.voice)).size>=5,[...new Set(all.map(e=>e.voice))].join());
 T('ses kişiye ait',await p.evaluate(a=>a.every(e=>{const k=e.key[0]==='c'&&e.key.startsWith('car')?'car':e.key[0];return k==='car'||k==='o'||k==='m'||__c.voiceOf(k,+e.key.slice(1))[0]===e.voice}),all));
}
if(part==='kavga'){
 await p.evaluate(()=>{const c=__crews[0];__me.x=c.x;__me.z=c.z-2.2;__me.a=Math.PI});await p.waitForTimeout(500);let all=[],tags=0,same=0;
 for(let i=0;i<30;i++){await p.keyboard.press(i%3===2?'KeyL':'KeyJ');await p.waitForTimeout(330);all.push(...await played());const r=await p.evaluate(()=>{const el=[...document.querySelectorAll('.tag:not([hidden]) .say:not([hidden]) span')].map(e=>e.textContent);return {el,live:__sound().voices.stats().live,life:__me.life}});tags+=r.el.length;if(r.life<40)await p.evaluate(()=>__me.life=100)}
 console.log(all.slice(0,26).map(e=>`${e.key} ${e.voice} "${e.text}" ${e.ok}`).join('\n'));T('kavgada konuşurlar',all.filter(e=>e.ok).length>=6,all.filter(e=>e.ok).length+'/'+all.length);T('hepsinin kaydı var',all.every(e=>e.clip),all.filter(e=>!e.clip).map(e=>e.voice+':'+e.text).join('|'));T('balon da görünür',tags>5,tags);
 T('ses kişiye ait',await p.evaluate(a=>a.every(e=>e.key.startsWith('car')||['o','m'].includes(e.key[0])||__c.voiceOf(e.key[0],+e.key.slice(1))[0]===e.voice),all));
}
if(part==='kubra'){
 await p.evaluate(()=>{const k=__kubraAt();__me.x=k.x+1.1;__me.z=k.z+1.2;__me.a=0});await p.waitForTimeout(900);let all=[];for(let i=0;i<4;i++){await p.evaluate(()=>__act('selam'));await p.waitForTimeout(2600);all.push(...await played())}
 const k=all.filter(e=>e.key==='k0');console.log(all.map(e=>e.key+' '+e.voice+' '+e.text+' '+e.ok).join('\n'));console.log(k.map(e=>`${e.voice} "${e.text}" ${e.ok}`).join('\n'));T('Kübra kendi sesiyle konuşur',k.length>=2&&k.every(e=>e.voice==='kb'&&e.clip)&&k.some(e=>e.ok),k.length);
 await p.evaluate(()=>{__quick(0)});await p.waitForTimeout(900);const m=(await played()).filter(e=>e.key==='me');T('hızlı mesaj sesli ve balonlu',m.length===1&&m[0].voice==='bn'&&m[0].ok&&m[0].text==='Selam!',JSON.stringify(m));
}
if(part==='esnaf'){
 const K=[0,1,3,4,5,6,8];let all=[];for(const i of K){await p.evaluate(i=>{const me=__me,[,x,z]=__places[i];me.ride=false;me.x=x;me.z=z;__doAct('enter')},i);await p.waitForTimeout(1300);const e=(await played()).filter(q=>q.key==='s');const tx=await p.evaluate(()=>document.getElementById('toast').textContent);all.push([i,e[0]?.voice,e[0]?.text,e[0]?.ok,tx]);await p.evaluate(()=>__doAct('leave'));await p.waitForTimeout(250)}
 console.log(all.map(a=>a.join(' · ')).join('\n'));T('yedi dükkân sahibi de kendi sesiyle karşılar',all.every(([i,v,t,ok,tx])=>v==='s'+i&&ok&&tx.endsWith(t)));
 await p.evaluate(()=>{__prefs.mute=true;const me=__me;me.x=0;me.z=-60});await p.waitForTimeout(400);await p.evaluate(()=>{__act('selam');__quick(1)});await p.waitForTimeout(700);const q=await played();T('konuşma kapalıyken yalnız yazı çıkar',q.length===0&&await p.evaluate(()=>[...document.querySelectorAll('.tag:not([hidden]) .say:not([hidden]) span')].some(e=>e.textContent==='Buraya gel!')),q.length);
}
if(part==='yol'){
 const son=async()=>(await played()).filter(e=>e.key!=='car'),toast=()=>p.evaluate(()=>document.getElementById('toast').textContent);
 // taksici: paket varken almaz, varınca uğurlar
 await p.evaluate(()=>{__sound().voices.want(['t0','kb']);__me.job=2});await p.waitForTimeout(900);await p.evaluate(()=>__doAct('taxi5'));await p.waitForTimeout(700);let e=(await son()).filter(q=>q.key==='taksi'),t=await toast();T('taksici paketle almaz ve söyler',e.length===1&&e[0].voice==='t0'&&e[0].ok&&t==='Şoför: '+e[0].text,t);
 await p.evaluate(()=>{__me.job=0;__me.cash=900;__me.ride=false});await p.waitForTimeout(300);await p.evaluate(()=>__doAct('taxi5'));await p.waitForTimeout(700);e=(await son()).filter(q=>q.key==='taksi');t=await toast();T('taksici varınca uğurlar',e.length===1&&e[0].ok&&t.endsWith(e[0].text),t);
 // Kübra arkaya biner, konuşur, iner
 await p.evaluate(()=>{const k=__kubraAt();__me.x=k.x+3.2;__me.z=k.z+2.6;__me.a=0;__me.job=0;__me.b=1;__me.fleet[1]??={hp:100};__me.ride=true;__me.v=0});await p.waitForTimeout(900);await son();
 const r1=await p.evaluate(()=>{__doAct('kubra');return document.getElementById('toast').textContent});await p.waitForTimeout(900);e=(await son()).filter(q=>q.key==='k0');const bal=()=>p.evaluate(()=>[...document.querySelectorAll('.tag:not([hidden]) .say:not([hidden]) span')].map(q=>q.textContent));let b=await bal();T('Kübra binince konuşur',e.length===1&&e[0].voice==='kb'&&e[0].ok&&b.includes(e[0].text),r1+' | '+JSON.stringify(e.map(q=>q.text))+' balon '+JSON.stringify(b));
 await p.waitForTimeout(3300);await son();const r2=await p.evaluate(()=>{__doAct('kubra');return document.getElementById('toast').textContent});await p.waitForTimeout(900);e=(await son()).filter(q=>q.key==='k0');b=await bal();T('Kübra inince konuşur',e.length===1&&e[0].ok&&b.includes(e[0].text),r2+' | '+JSON.stringify(e.map(q=>q.text))+' balon '+JSON.stringify(b));
}
if(part==='siper'||part==='polis'){
 // ateş altındaki tayfa / polis: yeni sözler kendi sesleriyle, balondaki yazıyla aynı
 const idx=await p.evaluate(()=>{const r={};for(const g of ['haberTayfa','haberPolis','haberYaya'])for(let k=0;k<40;k++){const l=__t.lineOf(g,k);if(l>=0&&__t.lineText(l))r[l]=g}return r}).catch(e=>({hata:e.message}));
 if(part==='siper')await p.evaluate(()=>{const c=__crews[6],q=2.4;__me.x=c.x+8*Math.sin(q);__me.z=c.z-8*Math.cos(q)});await p.waitForTimeout(700);await p.evaluate(()=>{__fk('silah',true);__fk('silah',true)});if(part==='polis')await p.evaluate(()=>{__crime(2.4);__me.law.eta=30});await p.waitForTimeout(500);let all=[],bal=0,N=0;
 for(let i=0;i<34;i++){if(i%5===0){await p.evaluate(()=>__fk('vur',true));await p.waitForTimeout(90);await p.evaluate(()=>__fk('vur',false))}await p.evaluate(()=>{__me.life=100;for(const a of __me.mob)a.hp=120;const b=__me.mob.filter(a=>a.sayT>40).sort((a,b)=>Math.hypot(a.x-__me.x,a.z-__me.z)-Math.hypot(b.x-__me.x,b.z-__me.z))[0];b&&__setCam(Math.atan2(b.x-__me.x,__me.z-b.z),.05)});await p.waitForTimeout(620);const now=await played();all.push(...now);const el=await p.evaluate(()=>[...document.querySelectorAll('.tag:not([hidden]) .say:not([hidden]) span')].map(e=>e.textContent));bal+=el.length}
 const yeni=all.filter(e=>idx[e.line]);console.log(yeni.map(e=>`${e.key} ${e.voice} "${e.text}" ${e.ok}`).join('\n'));T('yeni sözler söylenir',yeni.length>=1&&yeni.every(e=>e.ok),yeni.filter(e=>e.ok).length+'/'+yeni.length+' ('+all.length+' sözün içinde)');T('hepsinin kaydı var',all.every(e=>e.clip),all.filter(e=>!e.clip).map(e=>e.voice+':'+e.text).join('|'));T('balon da görünür',bal>5,bal);
 T('ses kişiye ait',await p.evaluate(a=>a.every(e=>e.key.startsWith('car')||['o','m'].includes(e.key[0])||__c.voiceOf(e.key[0],+e.key.slice(1))[0]===e.voice),all));
}
const st=await p.evaluate(()=>__sound().voices.stats());T('hatasız',p.errors.length===0&&st.broken===0,JSON.stringify(st));
console.log(ok+' geçti, '+bad+' kaldı');await b.close();s.close();process.exit(bad?1:0)})().catch(e=>{console.log('ERR',e.message.slice(0,400));process.exit(1)})
