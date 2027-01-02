// kullanilmayan.cjs [klasör]: her dosyada alınıp kullanılmayan isimler
const fs=require('fs'),d=process.argv[2]||'src';let all=0;
for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.js')&&!/^three|vendor/.test(f))){const s=fs.readFileSync(d+'/'+f,'utf8');
const re=/^import \{([^}]*)\} from "([^"]+)";/gm;let m;const body=s.replace(/^import [^;]*;/gm,'').replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
while(m=re.exec(s)){const un=m[1].split(',').map(q=>q.trim()).filter(Boolean).filter(q=>{const n=q.split(/\s+as\s+/).pop();return !new RegExp('(^|[^\\w$.]|\\.\\.\\.)'+n.replace('$','\\$')+'(?![\\w$])').test(body)});if(un.length){all++;console.log(f+' ← '+m[2]+': '+un.join(', '))}}}
console.log(all?all+' satır':'kullanılmayan yok');
