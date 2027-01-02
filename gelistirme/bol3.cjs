const {info,stmts}=require('./bol.cjs');const A=+process.argv[4],B=+process.argv[5];
const S=new Set(stmts.filter(s=>s.names.length&&!(s.line>=A&&s.line<B)&&s.n.type!=='ExpressionStatement'));const why=new Map();let ch=true;const home=new Map();for(const s of stmts)for(const n of s.names)home.set(n,s);
while(ch){ch=false;for(const s of [...S]){let r='';for(const d of s.deps){const h=home.get(d);if(h&&!S.has(h)){r='<-'+d;break}}if(!r)for(const t of stmts)if(!S.has(t)||0)for(const w of t.writes)if(s.names.includes(w)&&t!==s){r='yazılıyor '+w}
if(r){S.delete(s);why.set(s,r);ch=true}}}
const L=[...S];console.log('taşınabilir',L.length,'parça',L.reduce((a,s)=>a+s.end-s.line+1,0),'satır');
const big=L.filter(s=>s.end-s.line>25).map(s=>s.names[0]+':'+(s.end-s.line+1));console.log(big.join(' '));
console.log('kalan büyük:');for(const[s,r]of why)if(s.end-s.line>25)console.log(s.line,s.names.slice(0,2).join(),s.end-s.line+1,r);
// neden kalıyor: en çok engelleyen adlar
const c={};for(const[s,r]of why)c[r]=(c[r]||0)+s.end-s.line+1;console.log(Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,25).map(x=>x.join(' ')).join(' | '))
