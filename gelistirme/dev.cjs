const L=require('./logic.cjs')('web/game.js');const {oc,nu,ic,eu,Fe}=L;const mk=o=>Object.assign(ic(),{cash:500},o);
for(const wait of [0,20,120]){const n=mk({x:27,z:27});console.log(oc(n,'job'),'far',n.far,'sn',n.total/60);n.x=2;n.z=6;for(let i=0;i<wait*60;i++)nu(n,[0,0,0],[],1);const F=Fe[n.job];n.x=F[1];n.z=F[2];console.log(' bekle',wait,'->',oc(n,'finish'),'kasa',n.cash,'gecerli',!!eu(JSON.parse(JSON.stringify(n))))}
let n=mk({x:27,z:-27,life:10});console.log(oc(n,'eat'),n.life,'|',oc(n,'eat'),n.cash);
n=mk({x:27,z:27});oc(n,'job');delete n.total;delete n.left;delete n.far;n.x=Fe[n.job][1];n.z=Fe[n.job][2];console.log('eski kayit:',oc(n,'finish'),n.cash);
// team bonus with a peer
n=mk({x:27,z:27});oc(n,'job');n.x=Fe[n.job][1];n.z=Fe[n.job][2];console.log('ekip:',oc(n,'finish',[{x:n.x,z:n.z,job:n.job,ride:false}]));
