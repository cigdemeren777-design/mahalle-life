const L=require('./logic.cjs')(process.argv[2]);const {oc,nu,ic,eu,qh}=L;
const mk=o=>Object.assign(ic(),{cash:5000},o);
let n=mk({x:5,z:-14});oc(n,'buy1');oc(n,'buy0');n.hp=20;console.log('1 Ada hp20 -> use1:',oc(n,'use1'),'hp=',n.hp);
n=mk({x:5,z:-14});oc(n,'buy1');n.hp=20;oc(n,'buy2');oc(n,'use1');console.log('1b CG hp20, buy car, back to CG hp=',n.hp,'(free repair if 100)');
n=mk({x:27,z:-27,food:100});console.log('2 eat full:',oc(n,'eat'));n.food=50;n.cash=5;console.log('2b eat poor:',oc(n,'eat'));
n=mk({x:5,z:16,fleet:{1:{color:'#b32028',kit:false}},cash:5});console.log('2c kit poor:',oc(n,'kit'),'| fix poor:',(n.hp=50,oc(n,'fix')),'| deposit poor:',oc(n,'deposit'),'| withdraw empty:',oc(n,'withdraw'),'| fix healthy:',(n.hp=100,n.cash=500,oc(n,'fix')));
n=mk({x:5,z:16,cash:500});console.log('2d kit no own vehicle:',oc(n,'kit'));
for(const b of [1,2]){n=mk({b,fleet:{1:{},2:{}},x:-2,z:0,a:0,ride:true});let t0=0,min=99,hit=0;
 // approach the oncoming car in its own lane
 n.x=qh(4,0)[0]; const zc=qh(4,0)[1];n.z=zc+40;n.a=0;n.v=0;
 for(let i=0;i<900;i++){const t=i/60;const hp=n.hp;nu(n,[0,1,0],[],t);if(n.hp<hp)hit++;const c=qh(4,t);min=Math.min(min,Math.hypot(n.x-c[0],n.z-c[1]))}
 console.log('3 drive through traffic b='+b,'closest distance to car centre',min.toFixed(2),'hits',hit)}
n=mk({b:2,fleet:{2:{}},x:2,z:-6,ride:true});console.log('4 exit car:',oc(n,'ride'),'park=',n.park);n.x=2;n.z=60;console.log('  60m away, board:',oc(n,'ride'),'ride=',n.ride);
n=mk({x:-20,z:18});for(let i=0;i<3;i++)nu(n,[0,0,0],[],0);n.street.people.forEach(p=>p.life=1);let k=0;while(!n.street?.done&&k++<9000){const p=n.street.people.find(p=>!p.down);n.x=p.x-1;n.z=p.z;n.life=100;oc(n,'tekme');nu(n,[0,0,0],[],0)}
console.log('5 fight:',n.street.msg);let f=0;while(n.street?.done){nu(n,[0,0,0],[],0);f++}nu(n,[0,0,0],[],0);console.log('  after',(f/60).toFixed(1),'s crew back standing:',n.street?.people.filter(p=>!p.down).length);
n=mk({x:27,z:-27,food:40,life:10});console.log('6 eat with life 10:',oc(n,'eat'),'life=',n.life);
n=mk({x:2,z:6});for(let i=0;i<60;i++)nu(n,[0,1,0],[],0);console.log('7 sanity walk',n.x.toFixed(1),n.z.toFixed(1),'valid save',!!eu(n));
// extra regressions
let c=mk({b:2,fleet:{2:{}},x:2,z:-6,ride:true});oc(c,'ride');console.log('8 save with parked car valid:',!!eu(JSON.parse(JSON.stringify(c))),'near board:',oc(c,'ride'));
n=mk({b:1,fleet:{1:{}},x:2,z:60,ride:true});console.log('9 bike park:',oc(n,'ride'),JSON.stringify(n.park),oc(n,'ride'));
n=mk({cash:0,x:27,z:27});let pay=[];for(let i=0;i<12;i++){const m=oc(n,'job');if(!n.job){console.log('job fail',m);break}const j=n.job,F=L.Fe[j];n.x=F[1];n.z=F[2];const c0=n.cash;oc(n,'finish');pay.push(j+':'+(n.cash-c0));n.x=27;n.z=27}console.log('10 jobs',pay.join(' '));
n=mk({b:2,fleet:{2:{}}});L.setOnline('ROOM');n.x=2;n.z=-6;n.ride=true;console.log('11 online car exit unchanged:',oc(n,'ride'),n.park);L.setOnline('');
let stuck=0;for(const b of [0,1,2])for(let k=0;k<20;k++){n=mk({b,fleet:{0:{},1:{},2:{}},x:2,z:-100+k*10,ride:true});if(L.qi(n.x,n.z,1.45))continue;for(let i=0;i<1200;i++)nu(n,[0,1,0],[],k*7+i/60);const od=n.od;for(let i=0;i<300;i++)nu(n,[0,-1,0],[],k*7+20+i/60);if(n.od-od<1)stuck++}console.log('12 stuck runs:',stuck,'of 60');
