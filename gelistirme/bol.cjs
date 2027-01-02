// game.js'in en üst düzey parçaları ve aralarındaki bağlar
const path=process.argv[3]||'';const {parse}=require(path+'/espree'),{analyze}=require(path+'/eslint-scope');const fs=require('fs');const code=fs.readFileSync(process.argv[2],'utf8');
const ast=parse(code,{ecmaVersion:2024,sourceType:'module',range:true,loc:true}),sm=analyze(ast,{ecmaVersion:2024,sourceType:'module'}),mod=sm.globalScope.childScopes[0];
const info=new Map();for(const v of mod.variables){const d=v.defs[0];if(!d)continue;const kind=d.type==='ImportBinding'?'imp':d.type==='FunctionName'?'fn':d.type==='ClassName'?'cls':'var';const writes=v.references.filter(r=>r.isWrite()&&!r.init).length;info.set(v.name,{kind,writes,start:d.node.range[0],line:d.node.loc.start.line,stmt:null,deps:new Set(),users:new Set()})}
const stmts=ast.body.filter(n=>n.type!=='ImportDeclaration').map(n=>({n,line:n.loc.start.line,end:n.loc.end.line,names:[],deps:new Set(),writes:new Set()}));
const at=p=>stmts.find(s=>p>=s.n.range[0]&&p<s.n.range[1]);for(const[k,i]of info)if(i.kind!=='imp'){const s=at(i.start);i.stmt=s;s?.names.push(k)}
for(const v of mod.variables)for(const r of v.references){const s=at(r.identifier.range[0]);if(!s||!info.has(v.name))continue;s.deps.add(v.name);if(r.isWrite()&&!r.init)s.writes.add(v.name)}
module.exports={ast,code,info,stmts};
if(require.main===module){const mut=[...info].filter(([k,i])=>i.writes&&i.kind==='var').map(x=>x[0]);console.log('değişen',mut.length,mut.join(' ').slice(0,3000));
// sıra hâlinde büyük parçalar
for(const s of stmts)if(s.end-s.line>60)console.log(s.line+'-'+s.end,s.n.type,s.names.slice(0,4).join(),'| mutable:',[...s.deps].filter(d=>info.get(d).writes&&info.get(d).kind==='var').join(' ').slice(0,120))}
