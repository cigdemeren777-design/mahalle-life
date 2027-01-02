import * as A from './rules-live-v028.mjs';
import * as B from './rules.mjs';
let c=0;
for(let z=10;z<30;z+=.1) for(let x=5;x<8;x+=.1){ const p=A.hitPost(x,z,.4),q=B.hitPost(x,z,.4,undefined,true); if(p!==q&&c++<8) console.log(x.toFixed(1),z.toFixed(1),p,q); }
console.log('fark',c);
for(const k of ['TREES','LAMPS','SOLIDS','PARKED','BOARDS']) console.log(k, JSON.stringify(A[k])===JSON.stringify(B[k]), A[k].length, B[k].length);
