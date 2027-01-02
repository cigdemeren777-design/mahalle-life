import './build.mjs';const R=await import('./rules.mjs?'+Date.now());
console.log(R.SOLIDS.length,JSON.stringify(R.SOLIDS.filter(s=>s[0]<50&&s[2]>-50&&s[1]<50&&s[3]>-50)));console.log('ALLEYS',JSON.stringify(R.ALLEYS),'PARKED',R.PARKED.length,'LAMPS',R.LAMPS.length,JSON.stringify(R.LAMPS.slice(0,3)));
