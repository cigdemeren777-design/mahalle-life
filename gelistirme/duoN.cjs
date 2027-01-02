// arkadaşla oyunda hikâyenin kişileri görünmez, satılık araba durur; tek kişiye dönünce hikâye sürer
const L=require('./lib.cjs'),fs=require('fs');const src=fs.readFileSync('duoH.cjs','utf8');
let s=src.replace("const port=8400","const port=8460").replace("{x:-4.6,z:10.2,a:-.75,xp:5,tale:{c:0,s:'paket',m:['murat1']}}","{x:4.4,z:71.5,a:1.5,xp:5,tale:{c:6,s:'nuri',t:7,p:63,m:['murat1','murat2','kubra1','kubra2'],o:{},f:{}}}").replace("L.serve('src',port)","L.serve('src',port,'window.__tv=()=>({f:taleFolk().map(p=>p.id),c:taleCars().map(p=>p.id),t:scene=__view.talkers().map(t=>t.key)});var scene;')");
const i=s.indexOf("await B.waitForTimeout(2200);"),j=s.indexOf("console.log('sayfa hatası'");
s=s.slice(0,i)+`await B.waitForTimeout(2200);
{const r=await B.evaluate(()=>({...__tv(),nav:nav.textContent,i:interact.hidden?'':interact.textContent}));T('odada Nuri ve Serkan yok',!r.t.includes('nuri')&&!r.t.includes('serkan')&&!/Nuri/.test(r.nav+r.i),JSON.stringify(r));T('satılık araba var, mavi araba yok',r.c.join()==='araba',r.c.join())}
{const r=await B.evaluate(async()=>{__me.x=1.4;__me.z=-17.6;__me.a=1.57;await new Promise(r=>setTimeout(r,900));const k=v=>dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code:'KeyD',key:'d',bubbles:true}));k(1);await new Promise(r=>setTimeout(r,1800));k(0);return{x:__me.x,z:__me.z,i:interact.textContent}});T('arabanın içinden geçilmez',r.x<3.6||Math.abs(r.z+17.6)>2.3,JSON.stringify(r))}
await B.screenshot({path:'shots/h3/duo.png'});
`+s.slice(j);
fs.writeFileSync('duoN.gen.cjs',s);require('./duoN.gen.cjs');
