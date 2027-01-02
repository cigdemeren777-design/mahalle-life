// Büyüyen harita: her durak yürünerek ulaşılabilir, tabelaların önü açık, duraklar geçerli.
import './build.mjs';
const R=await import('./rules.mjs?'+Date.now());const {blocked,hitPost,PLACES,STOPS,FAR_BLOCKS,FAR_SITES,FAR_STOPS,BRIDGE,elevation,outside,wall,POLICE,houseAt,SIGNALS,FIRST_STOP,BOARDS,TREES,LAMPS,SITES,PARKED,boxGap,ALLEYS,fits,KEEPERS,roomAt,validSave,newPlayer,BLOCKS,GATES}=R;
let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+(x!==''?' · '+x:''))};
// 0,5 m ızgarada yayılma
const S=.5,N=3300,o=400,seen=new Uint8Array(800*N),q=[];const put=(i,j)=>{if(i<0||j<0||i>=800||j>=N)return;const k=i*N+j;if(seen[k])return;const x=(i-o)*S,z=(j-o)*S;if(blocked(x,z,.42)||hitPost(x,z,.42))return;seen[k]=1;q.push(i,j)};
put(o+4,o+12);for(let h=0;h<q.length;h+=2){const i=q[h],j=q[h+1];put(i+1,j);put(i-1,j);put(i,j+1);put(i,j-1)}
const reach=(x,z,r)=>{for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const a=Math.round(x/S)+o+i,b=Math.round(z/S)+o+j;if(seen[a*N+b]&&Math.hypot((a-o)*S-x,(b-o)*S-z)<=r)return true}return false};
const no=PLACES.filter(([n,x,z])=>!reach(x,z,1.5)).map(p=>p[0]);T('her yer yürünerek ulaşılır',!no.length,no.join(', ')||PLACES.length+' yer, '+(q.length/2*S*S/1e4).toFixed(1)+' hektar yürünür alan');
STOPS.forEach((s,k)=>{if(PLACES[FIRST_STOP+k][0]!==s.name)bad++});T('durak sırası tutar',PLACES[FIRST_STOP][0]===STOPS[0].name&&PLACES[8][0]==='Kartal Silah');
// tabelanın önündeki 5 metrede ağaç ve direk yok (yana 3,2 m)
const poles=[...TREES.map(t=>[...t,'ağaç']),...LAMPS.filter(l=>!l[4]).map(l=>[l[0],l[1],'direk'])];
const cover=[];for(const [x,z,dx,dz] of [...BOARDS,...GATES])for(const [a,b,k] of poles){const f=(a-x)*dx+(b-z)*dz,s=Math.abs((a-x)*dz)+Math.abs((b-z)*dx);if(f>0&&f<5&&s<3.2)cover.push(k+' '+x+','+z)}T('tabelaların önünde ağaç ve direk yok',!cover.length,cover.slice(0,5).join(' | ')||BOARDS.length+GATES.length+' tabela');
const mouths=ALLEYS.flatMap(([a,b])=>[[a-3.6,b+19],[a+41.6,b+19]]).filter(([x,z])=>PARKED.some(([p,r,g])=>boxGap(x,z,p,r,g,[.86,2.08])[0]<2.6));T('geçit ağzında park etmiş araba yok',!mouths.length,JSON.stringify(mouths));
const over=[];PARKED.forEach(([x,z,a],i)=>{if([-1.6,0,1.6].some(k=>blocked(x+Math.sin(a)*k,z-Math.cos(a)*k,.3)))over.push('duvar '+x+','+z);PARKED.forEach(([p,r],j)=>j>i&&Math.hypot(p-x,r-z)<2&&over.push('üst üste '+x+','+z))});T('park etmiş arabalar duvara girmez',!over.length,over.join(' | ')||PARKED.length+' araba');
T('bina adası sayısı',BLOCKS.length===35-SITES.length,BLOCKS.length+' ada, '+SITES.length+' özel yer');
T('karşı yakada 24 ada',FAR_BLOCKS.length+FAR_SITES.length===24&&new Set([...FAR_BLOCKS,...FAR_SITES.map(s=>s.at)].map(b=>b[0]+','+b[1])).size===24);
T('karşı duraklar sırayla',FAR_STOPS.every((s,k)=>PLACES[POLICE+1+k][0]===s.name)&&PLACES[POLICE][0]==='Polis Merkezi');
const fTight=FAR_STOPS.filter(s=>![0,1.57,.78,2.36].some(a=>fits(s.x,s.z,a,1))).map(s=>s.name);T('karşı duraklara motorla yanaşılır',!fTight.length,fTight.join(', '));
T('eski kayıt yeri geçerli',validSave({...newPlayer(),x:-5,z:69}));
// motorla durakların önüne gidilir
const tight=STOPS.filter(s=>![0,1.57].some(a=>fits(s.x,s.z,a,1))).map(s=>s.name);T('duraklara motorla yanaşılır',!tight.length,tight.join(', '));
console.log(ok+' geçti, '+bad+' kaldı');
