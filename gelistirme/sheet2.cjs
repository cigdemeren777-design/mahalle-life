const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:1190}});
const im=f=>`<img src="data:image/png;base64,${fs.readFileSync('play/'+f+'.png','base64')}">`;
await p.setContent('<style>body{margin:0;background:#12191c;color:#fff;font:600 20px sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px}img{width:100%;display:block}</style>'+[['Süreli teslimat','sayac'],['Hızlı teslimat ödülü','teslim'],['Telefon','telefon'],['Görevler','gorevler'],['Arena ödülü','arena-odul'],['Arkadaştan hızlı mesaj','mesaj']].map(([t,f])=>`<div>${t}${im(f)}</div>`).join(''));
await p.waitForTimeout(500);await p.screenshot({path:'play/yenilikler.png'});await b.close()})()
