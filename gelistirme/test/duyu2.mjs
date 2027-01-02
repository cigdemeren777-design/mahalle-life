import * as R from './rules.mjs';
import * as S from '../src/senses.js';
for(const [a,b] of [[{x:25.024133036027592,z:-27.05424508799001},{x:14.390880613893673,z:-48.352344492900485}],[{x:-24.7251438444829,z:-27.456527321473303},{x:-40.787544451643754,z:2.1094022571224684}]]){
 const d=Math.hypot(a.x-b.x,a.z-b.z); let ilk=null,son=null; for(let s=.01;s<d;s+=.01){const x=a.x+(b.x-a.x)*s/d,z=a.z+(b.z-a.z)*s/d; for(const w of R.SOLIDS)if((w[4]??10)>2&&x>w[0]&&x<w[2]&&z>w[1]&&z<w[3]&&!(w[0]===8&&w[1]===8)){ilk??=[s,w];son=s}}
 console.log(d,ilk,son,S.cast(a.x,a.z,1.9,b.x,b.z,1.9),S.lastHit());
}
