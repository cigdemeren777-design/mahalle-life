// Sokakta söylenen her sözün, söyleyenin kendi sesinde kaydı var mı? Binlerce rastgele olay denenir.
// kullanım: SRC=<klasör> node sozler.test.mjs [saniye]
import './build.mjs';
const SRC=process.env.SRC||'src',R=await import(SRC==='src'?'./rules.mjs':'./rules-'+SRC+'.mjs');
const {clipOf,lineText,lineTone,TALK,lineOf,holdFor}=await import('../'+SRC+'/talk.js'),{voiceOf,heroVoice}=await import('../'+SRC+'/cast.js');
const {act,step,newPlayer,walkerAt,WALKERS,CREWS,KUBRA,chat,SPOTS,PLACES,forget}=R;
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const eksik=new Map(),gor=new Map(),kisa=new Map();let say=0,araba=0;const yanlis=[];
const bak=(kind,i,line)=>{if(line<0||line===undefined)return;const [v]=voiceOf(kind,i),k=v+' '+lineText(line);say++;gor.set(k,(gor.get(k)||0)+1);if(!clipOf(v,line))eksik.set(k,(eksik.get(k)||0)+1)};
let sd=+process.env.TOHUM||1;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff};
const son=Date.now()+(+process.argv[2]||20)*1000,moves=['vur','sol','sag','tekme','selam','selam','silah'];let tur=0,adim=0;const grup=new Set();
while(Date.now()<son){
 forget(newPlayer());const n=newPlayer();n.style=rnd()<.15?15:14;let t=43200+Math.floor(rnd()*4000);step(n,[0,0,0,0],[],t);tur++;
 const nerede=rnd();if(nerede<.5){const i=Math.floor(rnd()*WALKERS),[x,z]=walkerAt(i,t),a=rnd()*6.28;n.x=x-1.2*Math.sin(a);n.z=z+1.2*Math.cos(a);n.a=a}else if(nerede<.8){const c=CREWS[Math.floor(rnd()*CREWS.length)];n.x=c.x+1.5*Math.sin(rnd()*6);n.z=c.z+1.5*Math.cos(rnd()*6)}else if(nerede<.9){n.x=KUBRA.x+1.6;n.z=KUBRA.z+1.2}else{n.x=8+rnd()*4;n.z=20+rnd()*4;n.ride=rnd()<.6;}
 if(rnd()<.3)n.law.h=rnd()*3;const barış=rnd()<.25,oldu=new Map();
 for(let k=0;k<60*45;k++){t+=1/60;adim++;n.life=100;
  if(k%23===0){const m=barış?'selam':moves[Math.floor(rnd()*moves.length)];act(n,m);if(rnd()<.5&&n.mob?.length){const a=n.mob[Math.floor(rnd()*n.mob.length)],d=Math.atan2(a.x-n.x,-(a.z-n.z));n.a=d;if(Math.hypot(a.x-n.x,a.z-n.z)<9){n.x=a.x-1.1*Math.sin(d);n.z=a.z+1.1*Math.cos(d)}}}
  step(n,[rnd()<.2?1:0,0,rnd()<.1?1:0,0],[],t);
  for(const a of n.mob||[]){const s=a.sayT>0?a.say:-1,y='m'+a.k+a.i;if(s>=0&&oldu.get(y)!==s+':'+a.sayD){oldu.set(y,s+':'+a.sayD);bak(a.k,a.i,s);const g=holdFor(voiceOf(a.k,a.i)[0],s,0);if(a.sayD<g)kisa.set(lineText(s),a.sayD)}}
  for(const [key,c] of chat){const y='c'+key;if(c.t>0&&oldu.get(y)!==c.say){oldu.set(y,c.say);if(key.startsWith('car')){const i=+key.slice(3),v=R.CARS?.[i]?.kind||'';if(TALK.sofor[1].includes(lineText(c.say))||TALK.sofor2?.[1].includes(lineText(c.say)))araba++;else yanlis.push(key+lineText(c.say))}else bak(key[0],+key.slice(1),c.say)}if(!(c.t>0))oldu.delete(y)}
 }
}
T('söylenen her sözün kaydı var',eksik.size===0,say+' söz, '+gor.size+' farklı (ses+söz), '+tur+' olay; eksik: '+[...eksik].sort((a,b)=>b[1]-a[1]).slice(0,30).map(e=>e.join('×')).join(' | '));
T('sürücüler yalnız sürücü sözü söyler',yanlis.length===0,araba+' söz '+yanlis.slice(0,4));
T('balon ses bitmeden kapanmaz',kisa.size===0,[...kisa].slice(0,5).join(' | '));
// Hiç söylenmeyen kayıtlar (boşuna indirilir)
const kul=new Set([...gor.keys()]);const {CLIPS}=await import('../'+SRC+'/voicelist.js');let top=0,boş={};for(const [v,gs] of Object.entries(CLIPS))for(const [g,l] of Object.entries(gs))for(const i of Object.keys(l)){top++;if(!kul.has(v+' '+TALK[g][1][i]))(boş[g]??=[]).push(v+i)}
console.log('kayıt',top,'bu denemede hiç duyulmayan',Object.entries(boş).map(([g,l])=>g+':'+l.length).join(' '));
console.log(ok+' geçti, '+bad+' kaldı');
