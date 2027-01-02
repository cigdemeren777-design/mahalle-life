// her içe alınan ad gerçekten dışa veriliyor mu
import fs from'fs';import * as A from'acorn';const X={};const P=f=>A.parse(fs.readFileSync('../src/'+f,'utf8'),{ecmaVersion:'latest',sourceType:'module'});let bad=0;
for(const f of fs.readdirSync('../src').filter(f=>f.endsWith('.js')))X[f]=new Set(P(f).body.flatMap(n=>n.type!=='ExportNamedDeclaration'?[]:n.declaration?(n.declaration.declarations?n.declaration.declarations.flatMap(d=>d.id.type==='Identifier'?[d.id.name]:d.id.properties.map(p=>p.value.name)):[n.declaration.id.name]):n.specifiers.map(s=>s.exported.name)));
for(const f in X)for(const n of P(f).body)if(n.type==='ImportDeclaration')for(const s of n.specifiers)if(s.imported&&!X[n.source.value.replace('./','')].has(s.imported.name)){bad++;console.log(f,s.imported.name)}
console.log('eksik içe alma',bad)
