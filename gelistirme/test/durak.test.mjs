// Yeni yerlerdeki işler: muayene, su, taksi, yıkama, meyve, dolap, dans, dondurma; eski kaydın kurtarılması.
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {act,step,newPlayer,PLACES,STOPS,FIRST_STOP,blocked,hitPost,validSave,taxiFare,roomAt}=R;
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
const at=(k,o={})=>{const p=Object.assign(newPlayer(),{cash:500,food:40,life:50,hp:50},o);[p.x,p.z]=[STOPS[k].x,STOPS[k].z];return p};
let p=at(0),r=act(p,'heal',[]);T('hastane canı doldurur',p.life===100&&p.cash===485,r);r=act(p,'heal',[]);T('sağlama para almaz',p.cash===485,r);
p=at(1);r=act(p,'water',[]);T('cami suyu ücretsiz',p.food===48&&p.cash===500,r);
p=at(3,{ride:true,b:1});r=act(p,'wash',[]);T('benzinlikte yıkama',p.cash===490,r);p=at(3);T('yayayken yıkama olmaz',/Aracınla/.test(act(p,'wash',[])));
p=at(4);r=act(p,'fruit',[]);T('pazarda meyve',p.food===85&&p.cash===490,r);
p=at(5);r=act(p,'wheel',[]);T('dolap bileti',p.cash===480&&p.wheel===1,r);p=at(5,{cash:5});r=act(p,'wheel',[]);T('parasız dolap olmaz',p.cash===5&&!p.wheel,r);
p=at(8);r=act(p,'ice',[]);T('dondurma',p.cash===492,r);
p=at(6);r=act(p,'dance',[]);T('dans başlar',p.dance===true&&p.danced===1,r);step(p,[0,-1,0,0],[],100);T('yürüyünce dans biter',!p.dance);
p=at(0);T('uzaktan iş yapılmaz',!/meyve|Karpuz/.test(act(p,'fruit',[]))&&p.cash===500);
let fail=[];PLACES.forEach(([n,x,z],k)=>{const q=at(2);const c=taxiFare(q,k),m=act(q,'taxi'+k,[]);const d=Math.hypot(q.x-x,q.z-z);if(d>5||blocked(q.x,q.z,.4)||hitPost(q.x,q.z,.4)||q.cash!==500-c)fail.push(n+':'+m+' '+d.toFixed(1))});T('taksi her yere götürür',!fail.length,fail.join(' | ')||PLACES.length+' yer');
p=at(2,{job:4});r=act(p,'taxi0',[]);T('paketle taksi yok',p.cash===500,r);p=at(2,{cash:3});r=act(p,'taxi0',[]);T('parasız taksi yok',p.cash===3,r);p=at(2);p.law={h:2,cars:[]};r=act(p,'taxi0',[]);T('aranırken taksi yok',p.cash===500,r);
T('taksi ücreti makul',taxiFare(at(2),FIRST_STOP)<90,taxiFare(at(2),FIRST_STOP)+' ₺ hastane, '+taxiFare(at(2),0)+' ₺ kurye');
console.log(ok+' geçti, '+bad+' kaldı');process.exit(bad?1:0);
