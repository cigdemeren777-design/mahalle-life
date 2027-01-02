import * as R from './rules.mjs'; import * as S from '../src/senses.js'; import * as ST from '../src/street.js'; import * as A from '../src/tactics.js'; import {lineText} from '../src/talk.js';
const {act,step,newPlayer,events,forget}=R; const still=[0,0,0,0],base=43200; R.setDark(false);
const yeni=(x=0,z=0)=>{const n=newPlayer();forget(n);n.life=100;n.x=x;n.z=z;return n}; const adim=(n,t)=>{n.life=100;step(n,still,[],t.v+=1/60)};
const nisan=(n,x,z,y=1.2)=>{const d=Math.hypot(x-n.x,z-n.z)||1,a=Math.atan2(x-n.x,n.z-z),r={x:n.x-3*Math.sin(a),z:n.z+3*Math.cos(a),y:1.9},L=Math.hypot(d+3,y-1.9);r.dx=(x-r.x)/L;r.dz=(z-r.z)/L;r.dy=(y-1.9)/L;(n.f??={}).ray=r;n.a=a};
const son=new WeakMap();let say=0;
for(let r=0;r<+(process.argv[2]||16);r++){const n=yeni(2,-40),t={v:base+r*70};step(n,still,[],t.v);n.pistol=true;for(const j of [0,1])ST.wake(n,{k:'p',i:900+j,x:1+j*3,z:-52,a:Math.PI},'cop');n.law.h=2.6;n.law.sent=1;const iz={};
 for(let k=0;k<60*25;k++){adim(n,t);n.pistol=true;n.law.h=2.6;n.x=2;n.z=-40;nisan(n,2,-52);if(k%200===50){act(n,'vur');act(n,'vur0')}events.length=0;
  for(const a of n.mob){(iz[a.i]??=[]).push([k,a.st,a.pose,a.up?1:0,a.blank,a.lost?1:0,S.dist(a,n).toFixed(1),(S.toward(a,n)-a.a).toFixed(2),(a.look||0).toFixed(2),S.open(a,n,1.6,1.5)?1:0,a.cover?(a.at?'[':'>')+a.cover.kind:'-',a.down?'yerde':'',(a.hit||0)].join(' '));if(a.sayT>(son.get(a)||0)&&/Köşeyi döndü|Gözden kaybettim|çevreyi arayın/.test(lineText(a.say))){say++;if(say<4){console.log('##',r,(k/60).toFixed(1),a.k+a.i,lineText(a.say));console.log(iz[a.i].slice(-60).filter((_,i)=>i%4===3).join('\n'))}}son.set(a,a.sayT)}}}
console.log('toplam yanlış',say)
