// Vites'e karşı yarışan sürücüler: node rakipli.mjs <kaç kayıptan sonra>
import fs from 'fs';
const s=fs.readFileSync(new URL('./race.test.mjs',import.meta.url),'utf8'),a=s.indexOf('function bot('),b=s.indexOf('let ok=0');let f=s.slice(0,b);
f=f.replace("const {step,","const S=await import('../src/story.js');\nconst {step,").replace("n={...newPlayer(),","n={tale:{c:3,s:'yaris',t:0,k:[],m:[],o:{},a:{},p:7,f:{kayip:globalThis.KAYIP}},...newPlayer(),").replace("let t=t0,stuck=0","S.taleOf(n);S.raceReady(n);delete n.kp;let gaps=[];let t=t0,stuck=0")
 .replace("step(n,u,[],t);","step(n,u,[S.rivalOf()],t);").replace("if(s==='done')return{t:raceTime(r),hits,r,n}","if(s==='done')return{won:1,t:raceTime(r),gap:S.raceGap()};if(!r.count&&S.stepRace07(n,R.CARS.map((_,i)=>R.trafficAt(i,t))))return{won:0,t:raceTime(r),gap:S.raceGap()};S.taleEvents();if(tick%120===0)gaps.push(Math.round(S.raceGap()))")
 .replace("return{t:0,hits,","return{t:0,won:0,gap:0,hits,");
fs.writeFileSync(new URL('./rakipli.run.mjs',import.meta.url),f+`
for(const [nm,b,sk] of [['usta',1,{corner:13,brake:8}],['orta',1,{corner:9,brake:6}],['acemi',1,{corner:6,brake:4}],['Serçe orta',3,{corner:9,brake:6}],['Yıldırım orta',9,{corner:9,brake:6}]]){const o=[43200,43231,43262,43290,43411,50000].map(t=>bot(3,b,sk,t));console.log(globalThis.KAYIP+' kayıp ·',nm,'kazandı',o.filter(q=>q.won).length+'/6',o.map(q=>(q.won?'✓':'✗')+q.t.toFixed(0)+'sn '+Math.round(q.gap)+'m').join(' | '))}`);
globalThis.KAYIP=+process.argv[2]||0;await import('./rakipli.run.mjs');
