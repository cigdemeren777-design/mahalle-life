#!/bin/bash
# site.sh [klasör]: oyunun claude.ai dışındaki kopyası: src + web → disari/
cd "$(dirname "$0")" && rm -rf disari && mkdir disari && cp -r ${1:-src}/. dogrudan/. disari/ && ls disari | wc -l && du -sh disari | cut -f1
python3 - <<'PY'
import hashlib,json,re,os
D='./disari/'
f=D+'index.html'
s=open(f,encoding='utf8').read(); a='<link rel="apple-touch-icon"'; assert s.count(a)==1
# paylaşılan bağlantının önizlemesi
s=s.replace(a,'''<meta name="description" content="Tarayıcıda oynanan 3D mahalle oyunu. Arkadaşına bağlantıyı gönder, aynı sokakta oynayın.">
<meta property="og:title" content="Mahalle Life"><meta property="og:description" content="Tarayıcıda oynanan 3D mahalle oyunu. Bağlantıyı aç, aynı sokakta oynayalım.">
<meta property="og:image" content="https://cigdemeren777-design.github.io/mahalle-life/icon.png">
'''+a)
# Her dosyanın adresine içeriğinin özeti eklenir: dosya değişince adresi de değişir, tarayıcı eski kopyayla yenisini karıştıramaz.
ek=lambda n: n+'?v='+hashlib.sha256(open(D+n,'rb').read()).hexdigest()[:10]
js=sorted(n for n in os.listdir(D) if n.endswith('.js') and n!='peerjs.min.js')
m='<script type="importmap">'+json.dumps({'imports':{'./'+n:'./'+ek(n) for n in js}},separators=(',',':'))+'</script>\n'
i=s.index('<script type="module"'); s=s[:i]+m+re.sub(r'(<script type="module" src=")(\w+\.js)"',lambda q:q[1]+ek(q[2])+'"',s[i:]); assert 'src="game.js"' not in s
for c in re.findall(r'<link rel="stylesheet" href="([\w.]+)">',s): s=s.replace('href="'+c+'"','href="'+ek(c)+'"')
open(f,'w',encoding='utf8').write(s)
PY
