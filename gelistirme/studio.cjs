// hareketleri tek tek, yandan ve yakından gösterir. node studio.cjs <p|c|z> ad:hareket@evre,...
const L=require('./lib.cjs');(async()=>{const who=process.argv[2],list=process.argv[3].split(','),port=8680+who.charCodeAt(0)%17,s=L.serve('src',port),b=await L.launch();
const p=await L.open(b,`http://localhost:${port}/`,who==='c'?{x:-17,z:21.4,a:0}:{x:2,z:-8,a:0},{ctx:{viewport:{width:360,height:400},deviceScaleFactor:1.5},prefs:{level:1,dayMode:0,skyV2:true,weather:1,sound:false,soundV2:true},settle:500});
await p.evaluate(()=>{document.querySelectorAll('body>*:not(canvas):not(script)').forEach(e=>{if(!e.querySelector('canvas#scene')&&e.id!=='scene')e.style.visibility='hidden'})});
await p.evaluate(async w=>{const {look}=await import('./look.js');Object.defineProperty(look.near,'value',{get:()=>0,set(){}});__me.cash=5000;if(w==='c'){__me.f.calm=0}else{__me.law.h=w==='z'?0.6:1.6;__me.law.eta=2;__me.law.res=4000}},who);
if(who==='c')await p.keyboard.press('KeyJ');
await p.waitForFunction(w=>__me.mob.filter(m=>m.k===w&&Math.hypot(m.x-__me.x,m.z-__me.z)<1.9).length>0,who,{timeout:26000});
await p.evaluate(w=>{const m=window.M=__me.mob.find(m=>m.k===w&&Math.hypot(m.x-__me.x,m.z-__me.z)<1.95);window.K=.3;window.V='jop';const X=m.x,Z=m.z,A=m.a;Object.defineProperties(m,{x:{get:()=>X,set(){}},z:{get:()=>Z,set(){}},a:{get:()=>A,set(){}},mt:{get:()=>60*(1-K),set(){}},md:{get:()=>60,set(){}},mv:{get:()=>V,set(){}},hit:{get:()=>0,set(){}},down:{get:()=>0,set(){}},st:{get:()=>w==='c'?'fight':'cop',set(){}}});
 __me.mob=[m];setInterval(()=>{__me.life=100;__me.law.res=4000;__me.law.cuff=0;__me.law.jail=0;for(const o of __me.mob)if(o!==m){o.x=m.x+30;}},15);
 const R=__view.renderer,o=R.render.bind(R);R.render=(S,c)=>{const s=1;c.position.set(X+Math.cos(A)*2.5-Math.sin(A)*-.9,1.55,Z+Math.sin(A)*2.5+Math.cos(A)*-.9);c.lookAt(X+Math.sin(A)*.35,1.02,Z-Math.cos(A)*.35);c.fov=46;c.updateProjectionMatrix();c.updateMatrixWorld();o(S,c)}},who);
for(const q of list){const [mv,k]=q.split('@');await p.evaluate(([v,k])=>{V=v;K=+k},[mv,k]);await p.waitForTimeout(700);await p.screenshot({path:`play/st-${who}-${mv}-${Math.round(k*100)}.png`})}
console.log(who,'hata',p.errors.length);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)})
