// node test/izle.mjs <sahne> : bir sahneyi yazıyla izler (deneme betiği)
import * as R from './rules.mjs';
import { lineText } from '../src/talk.js';
import * as S from '../src/senses.js';
const {act,step,newPlayer,events,CREWS,people,stars,forget}=R; R.setDark(false);
const still=[0,0,0,0], sahne=process.argv[2]||'tayfa', t={v:43200};
const look=(n,x,z,y=1.2)=>{const a=Math.atan2(x-n.x,n.z-z),d=Math.hypot(x-n.x,z-n.z),r={x:n.x-3*Math.sin(a),z:n.z+3*Math.cos(a),y:1.9};const L=Math.hypot(d+3,y-1.9);r.dx=(x-r.x)/L;r.dz=(z-r.z)/L;r.dy=(y-1.9)/L;R.fightOf?0:0;(n.f??={}).ray=r};
const yaz=(n,k)=>{const s=(n.mob||[]).map(a=>`${a.k}${a.i}:${a.st}${a.tac?'/'+a.tac:''}${a.cover?'['+(a.at?'siperde':'koşuyor')+' '+a.cover.kind+(a.low?'↓':'')+(a.up?'↑':'')+']':''}${a.rush>0?'!ATILIYOR':''}${a.down?'(yerde)':''} d${Math.hypot(a.x-n.x,a.z-n.z).toFixed(1)}${a.pose?' '+a.pose:''}${beatOf(a)}`).join(' | ');console.log((k/60).toFixed(1)+'s ⭐'+stars(n)+(n.law?.h?` lost${n.law.lost|0}`:'')+' can'+(n.life|0)+' '+s)};
const beatOf=(a)=>{const e=ST.beat-a.mind.eye;return ' g'+(e>9999?'-':e)};
const ST=await import('../src/street.js');
const once=new WeakMap();const sozler=(n,k)=>{for(const a of n.mob||[]){if(a.sayT>(once.get(a)||0))console.log('      '+(k/60).toFixed(1)+'s '+a.k+a.i+': “'+lineText(a.say)+'”');once.set(a,a.sayT)}for(const [q,c] of R.chat)if(!c.gor){c.gor=1;console.log('      '+(k/60).toFixed(1)+'s ('+q+') “'+lineText(c.say)+'”')}};
const n=newPlayer(); forget(n); n.life=100;
const saniye=+process.argv[3]||25;
if(sahne==='tayfa'){ // tayfaya silah çek, bir el ateş et, bekle
 const c=CREWS[+process.argv[4]||0]; n.x=c.x+6;n.z=c.z+5; for(let k=0;k<30;k++)step(n,still,[],t.v+=1/60); act(n,'silah');act(n,'silah'); n.pistol=true;
 for(let k=0;k<saniye*60;k++){const p=people(n,t.v,30).filter(q=>q.k==='c'&&!q.down)[0]; if(p){look(n,p.x,p.z); n.a=ST.toward(n,p)} if(k===60||k===400||k===900){act(n,'vur');act(n,'vur0')} n.life=100; step(n,still,[],t.v+=1/60); sozler(n,k); if(k%60===0)yaz(n,k); events.length=0}}
if(sahne==='kose'){ // tayfaya vur, koşarak uzaklaş, köşeyi dön, saklan
 const c=CREWS[+process.argv[4]||0]; n.x=c.x+2.4;n.z=c.z+1; for(let k=0;k<30;k++)step(n,still,[],t.v+=1/60); const p=people(n,t.v,6).filter(q=>q.k==='c')[0]; n.x=p.x+1;n.z=p.z+.4;n.a=ST.toward(n,p); act(n,'vur');
 // yol: ara sokaktan çıkış, sonra köşe; hedefler sırayla
 const yol=(process.argv[5]||'').split(';').filter(Boolean).map(q=>q.split(',').map(Number)); let i=0;
 for(let k=0;k<saniye*60;k++){ if(k>90&&yol[i]){const g={x:yol[i][0],z:yol[i][1]},d=S.dist(n,g); if(d<.3)i++; else{const a=S.toward(n,g),v=9.4/60;const x=n.x+Math.min(v,d)*Math.sin(a),z=n.z-Math.min(v,d)*Math.cos(a); if(R.blocked(x,z,.3)&&!n.uy){n.uy=1;console.log('DUVAR',x,z)} n.x=x;n.z=z;n.a=a;n.v=9.4;} } const k0=[n.x,n.z,n.a]; n.life=100; step(n,still,[],t.v+=1/60); [n.x,n.z,n.a]=k0; n.v=yol[i]&&k>90?9.4:0; sozler(n,k); if(k%60===0){console.log('   oyuncu',n.x.toFixed(1),n.z.toFixed(1),i>=yol.length?'saklandı':'koşuyor');yaz(n,k)} events.length=0}}
if(sahne==='polis'){ // polise karşı silah
 n.x=+process.argv[4]||3;n.z=+process.argv[5]||-60;n.pistol=true;(n.law=null);n.law=undefined; step(n,still,[],t.v); n.law.h=1.6;n.law.eta=5;n.law.spot=null;
 for(let k=0;k<saniye*60;k++){const p=(n.mob||[]).filter(q=>q.k==='p'&&!q.down).sort((a,b)=>S.dist(a,n)-S.dist(b,n))[0]; if(p){look(n,p.x,p.z);n.a=ST.toward(n,p)} if(p&&k%200===0&&process.argv[6]){act(n,'vur');act(n,'vur0')} n.life=100; const oncu=n.life; step(n,still,[],t.v+=1/60); sozler(n,k); for(const e of events)if(e.k==='shot'&&!e.me)console.log('      '+(k/60).toFixed(1)+'s ATEŞ '+e.who+' → '+e.on+(n.life<oncu?' VURDU':'')); if(k%60===0)yaz(n,k); events.length=0}}
