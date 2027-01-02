import * as R from './rules.mjs';
import * as S from '../src/senses.js';
import * as T from '../src/tactics.js';
import * as ST from '../src/street.js';
const {act,step,newPlayer,events}=R; R.setDark(false); const still=[0,0,0,0],t={v:43200}; const n=newPlayer();R.forget(n);n.x=3;n.z=-60;n.pistol=true;n.law=undefined;step(n,still,[],t.v);n.law.h=1.6;n.law.eta=5;n.law.spot=null;
let k2=0; for(let k=0;k<40*60&&k2<8;k++){n.life=100;step(n,still,[],t.v+=1/60);for(const e of events)if(e.k==='shot'&&!e.me&&e.on==='car'){k2++;const a=n.mob.find(q=>q.k+q.i===e.who);const d=S.dist(a,n),ux=((n.z-a.z)/d)*.24,uz=((a.x-n.x)/d)*.24;console.log((k/60).toFixed(1),e.who,'d',d.toFixed(2),'bare',T.exposed(a,n,false),'polis',a.x.toFixed(2),a.z.toFixed(2),'oyuncu',n.x,n.z,'araç',JSON.stringify(n.law.cars.map(c=>[c.x.toFixed(2),c.z.toFixed(2),c.a.toFixed(2)])));for(const [s,y] of [[0,1.62],[1,1.15],[-1,1.15]]){const c=S.cast(a.x,a.z,T.MUZZLE,n.x+ux*s,n.z+uz*s,y),h=S.lastHit();console.log('   ',s,y,c.toFixed(3),h&&[h.kind,h.x?.toFixed(2),h.z?.toFixed(2),h.h,h.id])}}events.length=0;n.pistol=true}
