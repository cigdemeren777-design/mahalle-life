// dışa verilip hiç içe alınmayan adlar, kullanılmayan nesne üyeleri
import fs from'fs';import * as A from'acorn';import * as W from'acorn-walk';
const F=fs.readdirSync('kod').filter(f=>f.endsWith('.js')),ex={},im={},ref={};
for(const f of F){const a=A.parse(fs.readFileSync('kod/'+f,'utf8'),{ecmaVersion:'latest',sourceType:'module'});
 for(const n of a.body){if(n.type==='ExportNamedDeclaration'){if(n.declaration){const d=n.declaration;(d.declarations?d.declarations.flatMap(q=>q.id.type==='Identifier'?[q.id.name]:q.id.properties.map(p=>p.value.name)):[d.id.name]).forEach(x=>(ex[f+':'+x]=1))}else n.specifiers.forEach(s=>ex[f+':'+s.exported.name]=1)}
 if(n.type==='ImportDeclaration')n.specifiers.forEach(s=>im[n.source.value.replace('./','')+':'+(s.imported?.name||'*')]=1)}
 }
console.log('kullanılmayan dışa vermeler:',Object.keys(ex).filter(k=>!im[k]).join(' '));
// nesne üyeleri: adı bütün kodda yalnız bir kez geçenler
const all=F.map(f=>fs.readFileSync('kod/'+f,'utf8')).join('\n')+fs.readFileSync('../src/index.html','utf8');const cnt={};for(const w of all.match(/[\p{L}_$][\p{L}\p{N}_$]*/gu))cnt[w]=(cnt[w]||0)+1;
for(const f of F){const s=fs.readFileSync('kod/'+f,'utf8'),a=A.parse(s,{ecmaVersion:'latest',sourceType:'module',locations:true});const o=[];
 W.simple(a,{Property(n){if(n.key.type==='Identifier'&&!n.computed&&cnt[n.key.name]===1)o.push(n.key.name+'@'+n.loc.start.line)},AssignmentExpression(n){if(n.left.type==='MemberExpression'&&!n.left.computed&&cnt[n.left.property.name]===1)o.push('.'+n.left.property.name+'@'+n.loc.start.line)}});
 if(o.length)console.log(f,o.join(' '))}
