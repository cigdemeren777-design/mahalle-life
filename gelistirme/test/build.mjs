// builds a node module holding only the rules (no graphics) from the shipped source
import fs from 'fs';
// SRC: hangi klasörün kuralları (varsayılan src)
const SRC=process.env.SRC||'src';
const s=fs.readFileSync(new URL('../'+SRC+'/game.js',import.meta.url),'utf8');
const body=s.slice(s.indexOf('var KEEPERS = ['),s.indexOf(s.includes('// --- Buraya kadarı kurallardır')?'// --- Buraya kadarı kurallardır':'function makeGun('));
// Grafiği olmayan dosyalar: game.js bunlardan ne alıyorsa kurallar da onu alır. story.js'ten yalnızca gövdede geçenler alınır.
const RULES=['drive','guns','makas','street','talk','cast','heist','map','places','far','country','halls','prayer','esnaf','closet','home','turf','cab','tune','seats','yeni','gorev','rakip','story'];
const imp=[...s.matchAll(/^import \{([^}]*)\} from "\.\/(\w+)\.js";/gm)].filter(m=>RULES.includes(m[2])).map(m=>{
  let ad=m[1].split(',').map(q=>q.trim()).filter(Boolean);
  if(m[2]==='story')ad=ad.filter(q=>q==='setTale'||new RegExp('\\b'+q+'\\b').test(body));
  return ad.length?'import { '+ad.join(', ')+' } from "../'+SRC+'/'+m[2]+'.js";\n':'';
}).join('');
// testlerin dışarı verdiği, ama oyunun artık almadığı isimler doğrudan dosyasından alınır
const EK={map:['WATERLINE','FAR_END','CITY','REST','TRAIL','COUNTRY','LOOKOUT'],country:['STRIP'],yeni:['LOTS']};
const ek=Object.entries(EK).map(([m,ad])=>{const y=ad.filter(q=>!new RegExp('\\b'+q+'\\b').test(imp+body));return y.length?'import { '+y.join(', ')+' } from "../'+SRC+'/'+m+'.js";\n':''}).join('');
// 0.49'a kadar silahlar da game.js'in içindeydi
const guns=s.includes('var GUNS')?s.slice(s.indexOf('var GUNS'),s.indexOf('function newRange')):'';
const out=new URL(SRC==='src'?'./rules.mjs':'./rules-'+SRC+'.mjs',import.meta.url),tmp=new URL('./rules.'+process.pid+'.tmp',import.meta.url);
fs.writeFileSync(tmp,imp+ek+'var room="",dark=true,nightNow=0;\n'+guns+body+'\n/** Özel yerlerin girişi ve baktığı yön: testler önlerinin açık olduğuna bakar. */\nconst GATES = SITES.map(({ at: [a, b], gate: [u, v, du, dv] }) => [a + u, b + v, du, dv]);\nexport {aimAt,putAway,act,step,newPlayer,validSave,trafficAt,walkerAt,lightAt,delays,CARS,WALKERS,CREWS,blocked,hitPost,STATION,PLACES,KEEPERS,movePlayer,chat,events,people,wanted,helpless,busy,crewBusy,forget,holdTraffic,roomAt,distTo,walkerGroup,ALLEYS,SOLIDS,PARKED,boxGap,CAR_BODY,VEHICLES,HANDLING,SPOTS,fits,squeezed,alleyAt,KUBRA,ALLEY_PROPS,TREES,BOARDS,LAMPS,GATES,BLOCKS,carBodies,shove,stepTraffic,STOPS,SITES,FIRST_STOP,taxiFare,nearStop,VAN_BODY,LAPS,topSpeed,FAR_BLOCKS,FAR_SITES,FAR_STOPS,BRIDGE,RAILS,elevation,outside,wall,SIGNALS,ACTS,POLICE,CROSSINGS,WALKS,houseAt,nearDoor,HALLS,FIRST_HALL,rescue,SHOPS,COUNTRY_STOPS,FIRST_COUNTRY,STRIP,COUNTRY_CARS};\nexport const setDark=v=>(dark=v);\nexport const setSky=v=>(skyMode=v);\n');
fs.renameSync(tmp,out);
