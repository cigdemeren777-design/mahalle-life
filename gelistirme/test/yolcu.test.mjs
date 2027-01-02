import './build.mjs';
const {act,newPlayer,step,KUBRA,VEHICLES,validSave}=await import('./rules.mjs?'+Date.now());const {forget}=await import('../src/street.js');let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+' · '+x)};
const run=(n,i,s,P=[])=>{for(let k=0;k<s*60;k++)step(n,i,P,43200+(clk+=1/60))};let clk=0;const S=[0,0,0];
for(const b of [0,1,2,3,7,8,9]){const n={...newPlayer(),xp:3,style:14,b,ride:true,x:-5,z:12,a:0,fleet:Object.fromEntries(VEHICLES.map((v,i)=>[i,{color:v.color}]))};
 run(n,S,.2);const m=act(n,'kubra');T(VEHICLES[b].name+' biner',n.kp?.on,m);run(n,S,.2);const v0=n.v;n.v=4;T('giderken inmez',/dur/.test(act(n,'kubra'))&&n.kp.on);n.v=0;
 n.x=2;n.z=40;run(n,S,.1);const i=act(n,'ride');run(n,S,.2);T('ben inince iner',!n.ride&&Number.isFinite(n.kp?.x)&&Math.hypot(n.kp.x-n.x,n.kp.z-n.z)>.7,i+' '+JSON.stringify(n.kp));
 act(n,'ride');run(n,S,.2);T('ben binince o da biner',n.ride&&n.kp?.on);act(n,'kubra');run(n,S,.5);T('düğmeyle iner, kendiliğinden geri binmez',n.ride&&n.kp&&!n.kp.on);
 act(n,'kubra');T('yeniden çağrılır',n.kp.on);act(n,'kubra');n.x=0;n.z=-100;run(n,S,.1);T('uzaklaşınca parka döner',!n.kp);const c=JSON.parse(JSON.stringify({...n,kp:{on:true}}));forget(c);T('kayıt temiz',validSave(c)&&!c.kp)}
{const n={...newPlayer(),xp:3,style:14,ride:true,x:-5,z:12,a:0};run(n,S,.1,[{x:50,z:50,a:0,style:14,kp:{on:true}}]);act(n,'kubra');T('arkadaşın yanındaysa bana binmez',!n.kp)}
{const n={...newPlayer(),xp:3,style:15,ride:true,x:-5,z:12,a:0};run(n,S,.1);act(n,'kubra');T('Kübra olarak oynarken yok',!n.kp)}
console.log(ok+' geçti, '+bad+' kaldı');
