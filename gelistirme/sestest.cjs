// Motor seslerini çevrimdışı üretir: seviye, tizlik, ateşleme sıklığı, taşma; ses6/<ad>.wav
const L=require('./lib.cjs'),fs=require('fs');fs.mkdirSync('ses6',{recursive:true});
(async()=>{L.serve('src',9971);const b=await L.launch();const pg=await (await b.newContext()).newPage();await pg.goto('http://localhost:9971/enginesound.js');
const R=[[1,1400,9000],[5,1300,10500],[6,800,5600],[10,1400,13800],[13,1500,12500],[14,1600,14500],[15,1900,17000]];
if(process.argv[2])R.splice(0,99,...JSON.parse(process.argv[2]));for(const [t,idle,red] of R){const r=await pg.evaluate(async([t,idle,red])=>{const M=await import('/enginesound.js');const S=8.6,sr=44100,c=new OfflineAudioContext(1,S*sr,sr);const tick=M.makeBikeSound(c,c.destination);
// rölanti 1,2 sn · üç vites tam gaz · gaz kes · sabit devir
const st=x=>{if(x<1.2)return[idle,0,0];if(x<5.4){const g=Math.floor((x-1.2)/1.4),f=((x-1.2)%1.4)/1.4;return[red*((g?.62:.2)+(.98-(g?.62:.2))*f),1,g&&f<.09]}if(x<7)return[red*(.95-.6*(x-5.4)/1.6),0,0];return[red*.6,.5,0]};
for(let i=0;i<S*60-1;i++){const x=i/60;c.suspend(x+.0001).then(()=>{const[r,g,s]=st(x);tick(t,r,red,g,s,0,true);c.resume()})}
const d=(await c.startRendering()).getChannelData(0);const part=(a,z)=>{let s=0,p=0,n=0,zc=0;for(let i=a*sr|0;i<z*sr;i++){s+=d[i]**2;p=Math.max(p,Math.abs(d[i]));n++;if(d[i]*d[i-1]<0)zc++}return[+Math.sqrt(s/n).toFixed(3),+p.toFixed(2),Math.round(zc/(z-a)/2)]};
// çevrim sıklığı: sabit devirde özilinti
const a=7.4*sr|0,N=8000,want=120*sr/(red*.6);let best=0,at=0;for(let k=want*.9|0;k<want*1.1;k++){let s=0;for(let i=0;i<N;i++)s+=d[a+i]*d[a+i+k];if(s>best){best=s;at=k}}
return{idle:part(.4,1.1),gaz:part(1.3,5.3),kes:part(5.6,6.9),sabit:part(7.4,8.5),cevrim:+(at/want).toFixed(3),bozuk:d.some(v=>!isFinite(v)),d:Array.from(d,v=>Math.max(-32767,Math.min(32767,v*32767))|0)}},[t,idle,red]);
const pcm=Buffer.from(Int16Array.from(r.d).buffer);delete r.d;const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+pcm.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(44100,24);h.writeUInt32LE(88200,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);fs.writeFileSync(`ses6/${t}.wav`,Buffer.concat([h,pcm]));console.log(t,JSON.stringify(r))}
await b.close();process.exit(0)})().catch(e=>{console.log('X',e.message.slice(0,600));process.exit(1)});
