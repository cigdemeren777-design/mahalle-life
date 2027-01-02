// game.js'ten taşınabilen parçaları yeni dosyalara ayırır. node bol4.cjs (src/game.js yerinde değişir)
const fs=require('fs');const {info,stmts,code,ast}=require('./bol.cjs');const lines=code.split('\n');
const A=lines.findIndex(l=>l.startsWith('var KEEPERS = ['))+1,B=lines.findIndex(l=>l.startsWith('function makeGun('))+1;
const home=new Map();for(const s of stmts)for(const n of s.names)home.set(n,s);
const S=new Set(stmts.filter(s=>s.names.length&&!(s.line>=A&&s.line<B)&&s.n.type!=='ExpressionStatement'));let ch=true;
const kal=new Set(['ui']);const AL=/^(makeGun|makePistol|makeShooter|gunSound|makeGarage|lowBall|blob|makeCat|canvasTex|startRange)$|arrange|Arrang|[lL]ayout/;for(const s of[...S])if(s.line>=A&&!s.names.some(n=>AL.test(n)))S.delete(s);
while(ch){ch=false;for(const s of[...S]){let r=0;for(const d of s.deps){const h=home.get(d);if(h&&!S.has(h)){r=1;break}}if(!r)for(const t of stmts)if(!S.has(t)&&[...t.writes].some(w=>s.names.includes(w)))r=1;if(r){S.delete(s);ch=true}}}
const ORD=['guns','kit','people','rides','arena'],rank=new Map();
const GUN=['GUNS','newRange','reloadGun','shootGun','stepRange'];
for(const s of S){const n=s.names[0];rank.set(s,s.names.some(x=>GUN.includes(x))?0:n==='startRange'?4:/arrange|Layout|layout|^ui$/.test(s.names.join())?5:s.line<1100?1:s.line<1824?2:s.line<A?3:1)}
ch=true;while(ch){ch=false;for(const s of S)for(const d of s.deps){const h=home.get(d);if(h&&S.has(h)&&h!==s&&rank.get(h)>rank.get(s)&&!(rank.get(h)===5&&0)){rank.set(s,rank.get(h));ch=true}}
// yazılan değişken, yazanla aynı dosyada durur
for(const s of S)for(const w of s.writes){const h=home.get(w);if(h!==s&&rank.get(h)!==rank.get(s)){const m=Math.max(rank.get(h),rank.get(s));rank.set(h,m);rank.set(s,m);ch=true}}}
// ithal adların kaynağı
const src=new Map();for(const n of ast.body)if(n.type==='ImportDeclaration')for(const q of n.specifiers)src.set(q.local.name,[n.source.value,q.type==='ImportDefaultSpecifier'?'default':q.type==='ImportNamespaceSpecifier'?'*':q.imported.name]);
const start=new Map();{let p=0;for(const n of ast.body){const s=stmts.find(s=>s.n===n);if(s)start.set(s,p);p=n.range[1];}}
const HEAD=JSON.parse(fs.readFileSync('bol_baslik.json','utf8'));
const impLines=(names,self)=>{const g={};for(const n of names){const h=home.get(n);if(h){const m=S.has(h)?ORD[rank.get(h)]:'game';if(m===self)continue;(g['./'+m+'.js']??=[]).push(n)}else if(src.has(n)){const[f,im]=src.get(n);if(im==='*'){g['*'+f]=[n];continue}(g[f]??=[]).push(im===n?n:im+' as '+n)}}
return Object.entries(g).map(([f,a])=>f[0]==='*'?`import * as ${a[0]} from "${f.slice(1)}";`:`import { ${[...new Set(a)].join(', ')} } from "${f}";`).join('\n')};
const used=new Set();for(const s of stmts)for(const d of s.deps){const h=home.get(d);if(h&&S.has(h)){const a=ORD[rank.get(h)],b=S.has(s)?ORD[rank.get(s)]:'game';if(a!==b)used.add(d)}}
ORD.forEach((m,i)=>{const L=stmts.filter(s=>S.has(s)&&rank.get(s)===i);const need=new Set(L.flatMap(s=>[...s.deps]));const body=L.map(s=>code.slice(start.get(s),s.n.range[1]).replace(/^\s*\n/,'')).join('\n');const ex=L.flatMap(s=>s.names).filter(n=>used.has(n));
fs.writeFileSync('src/'+m+'.js',HEAD[m]+'\n'+impLines(need,m)+'\n\n'+body.trim()+'\n\nexport { '+ex.join(', ')+' };\n');console.log(m,L.length,'parça',L.reduce((a,s)=>a+s.end-s.line+1,0),'satır, dışa',ex.length)});
// game.js'te kalan
let out='',p=0;const rest=new Set();for(const s of stmts)if(!S.has(s))for(const d of s.deps)rest.add(d);
for(const n of ast.body){const s=stmts.find(s=>s.n===n);if(s&&S.has(s)){p=n.range[1];continue}if(n.type==='ImportDeclaration'){const keep=n.specifiers.filter(q=>rest.has(q.local.name));const c=code.slice(p,n.range[0]);if(n.specifiers.length&&!keep.length){p=n.range[1];if(/\/[/*]/.test(c))out+=c.trimEnd();continue}if(keep.length<n.specifiers.length){out+=c+'import { '+keep.map(q=>q.imported.name===q.local.name?q.local.name:q.imported.name+' as '+q.local.name).join(', ')+' } from "'+n.source.value+'";';p=n.range[1];continue}}
out+=code.slice(p,n.range[1]);p=n.range[1]}out+=code.slice(p);
const mine=impLines([...rest].filter(n=>home.has(n)&&S.has(home.get(n))),'game');const k=out.search(/^import /m);out=out.slice(0,k)+mine+'\n'+out.slice(k);fs.writeFileSync('src/game.js',out);if(process.env.LISTE)for(const s of S)if(s.line>=A&&rank.get(s)<4)console.log('  ',ORD[rank.get(s)],s.line,s.names.join());console.log('game.js',out.split('\n').length);
