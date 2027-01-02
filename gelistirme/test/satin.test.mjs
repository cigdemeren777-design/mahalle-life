import './build.mjs';
const {act,newPlayer,validSave,KEEPERS,PLACES,VEHICLES,step,roomAt}=await import('./rules.mjs?'+Date.now());let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+n+' · '+x)};
const K=PLACES[3];
for(const b of [8,9,16]){const p=VEHICLES[b].price;const mk=c=>({...newPlayer(),xp:3,cash:c,x:K[1],z:K[2],ride:false});
 let n=mk(p-1);T(VEHICLES[b].name+' parasız alınmaz',act(n,'buy'+b)==='Bakiye yetersiz'&&!n.fleet[b],n.cash);
 n=mk(p);const m=act(n,'buy'+b);T(VEHICLES[b].name+' alınır',n.fleet[b]&&n.b===b&&n.cash===0,m);T('kayıt geçerli',validSave(JSON.parse(JSON.stringify(n))));
 n.x=0;n.z=60;n.a=0;const q=act(n,'spawn'+b);T('yanında oluşur',!!n.park&&!!n.park.car===(b===8||b===16),q);n.x=n.park.x;n.z=n.park.z+0;const r=act(n,'ride');T('binilir',n.ride,r);const w=act(n,'ride');T('inilir',!n.ride&&n.park,w)
 n.b!==1&&act(n,'use1')}
// Motorlarım'dan sipariş: her yerde, sürerken de; bindiğin araca ve park ettiğine dokunmaz
VEHICLES.forEach((v,b)=>{const n={...newPlayer(),xp:3,cash:v.price,x:0,z:60,ride:true,v:20,b:1};delete n.fleet[b];const eski=JSON.stringify([n.b,n.v,n.ride,n.x,n.z,n.park]);
 if(!v.price)return T(v.name+' siparişle alınmaz',act(n,'siparis'+b)==='Bu araç satılmaz'&&!n.fleet[b]);
 n.cash--;T(v.name+' sipariş: parasız olmaz',act(n,'siparis'+b)==='Bakiye yetersiz'&&!n.fleet[b]&&n.cash===v.price-1);n.cash++;
 act(n,'siparis'+b);T(v.name+' sipariş edilir',n.fleet[b]?.color===v.color&&n.cash===0&&JSON.stringify([n.b,n.v,n.ride,n.x,n.z,n.park])===eski&&validSave(JSON.parse(JSON.stringify(n))));
 T(v.name+' ikinci kez alınmaz',act(n,'siparis'+b)==='Zaten garajında'&&n.cash===0);
 n.ride=false;n.v=0;act(n,'spawn'+b);T(v.name+' yanında oluşur',n.b===b&&!!n.park)});
for(const x of ['siparis','siparis-1','siparis99','siparisx','siparis1.5']){const n={...newPlayer(),cash:1e9};act(n,x);T('bozuk istek '+x,n.cash===1e9)}
console.log(ok+' geçti, '+bad+' kaldı');
