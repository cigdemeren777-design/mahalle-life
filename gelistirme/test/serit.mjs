// node test/serit.mjs : hızda şerit değiştirme: tam direksiyon bir yana, sonra öbür yana; 3,4 m yana geçip düzelme süresi
import {driveStep,engineAt,halt} from '../src/drive.js';
import './build.mjs';const R=await import('./rules.mjs?'+Date.now());
const tune={pull:1,top:1,hold:1,stop:1};
for(const b of [15,14,9,7,1,8,16,2]){let yaz=R.VEHICLES[b].name.padEnd(14);for(const kmh of [60,120,200,245]){if(kmh>R.VEHICLES[b].max*3.6*1.02)continue;let best=[99,0,0];
 for(let on=4;on<90;on++)for(let off=on-3;off<=on+12;off++){const n={b,v:kmh/3.6,a:0,x:0,z:0,gear:6};let side=0,tip=0;for(let k=0;k<200;k++){const s=k<on?1:k<on+off?-1:0;driveStep(n,s,.6,0,{car:R.VEHICLES[b],top:R.VEHICLES[b].max,tune});n.a+=(n.yaw||0)/60;const w=n.a-(n.slip||0);side+=Math.sin(w)*n.v/60;tip=Math.max(tip,Math.abs(n.lean||0));if(k>on+off&&side>=3.3&&Math.abs(n.a)<.03&&Math.abs(n.yaw||0)<.05){if(k/60<best[0])best=[k/60,side,tip];break}if(side>4.4)break}}
 yaz+=` | ${kmh} km/sa: ${best[0].toFixed(2)} sn ${(best[0]*kmh/3.6).toFixed(0)} m yatış ${(best[2]*57).toFixed(0)}°`}
 console.log(yaz)}
process.exit(0)
