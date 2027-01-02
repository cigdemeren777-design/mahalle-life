// loads only the pure rules of game.js (original or patched) for testing
const fs=require('fs'),vm=require('vm');
module.exports=f=>{const s=fs.readFileSync(f,'utf8');
const cut=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b));
const code='var Xe="";'+cut('var en=[[27,27','function iu(n,t){')+cut('function xc(n)','/**')+cut('Nr=[{name:"Efe 6"','function xc(n)').replace(/^/,'var ')
 +';({oc,nu,ic,eu,Fe,nn,Zi,rc,Ce,qh,$h,qi,setOnline(v){Xe=v}})';
return vm.runInNewContext(code,{Math,Number,Object,Map,console})}
