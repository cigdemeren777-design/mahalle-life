const path=process.argv[3],{info,stmts,code}=require('./bol.cjs');
// çok parçalı bildirimlerin ad listesi + bölüm başlıkları
const cuts=process.argv[4].split(',').map(x=>x.split(':')).map(([n,l])=>[n,+l]);// ad:başlangıç satırı
const mod=s=>{let m=cuts[0][0];for(const[n,l]of cuts)if(s.line>=l)m=n;return m};
const home=new Map();for(const s of stmts)for(const n of s.names)home.set(n,mod(s));
for(const [m] of cuts){const need={},wr={};for(const s of stmts)if(mod(s)===m){for(const d of s.deps){const h=home.get(d);if(h&&h!==m)(need[h]??=new Set()).add(d)}for(const d of s.writes)if(home.get(d)!==m)(wr[home.get(d)]??=new Set()).add(d)}
const L=stmts.filter(s=>mod(s)===m);console.log('\n##',m,'satır',L.reduce((a,s)=>a+s.end-s.line+1,0));for(const k in need)console.log('  <-',k,need[k].size,[...need[k]].join(' ').slice(0,420));for(const k in wr)console.log('  YAZAR',k,[...wr[k]].join(' '))}
