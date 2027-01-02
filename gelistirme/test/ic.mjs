import * as R from './rules.mjs';
for(const [x,z] of [[25,-14.3],[26.36,-14.12],[25.5,-24.6],[-28.67,-24.4]]){let s='';for(let dz=-8;dz<=8;dz+=1){for(let dx=-8;dx<=8;dx+=.5)s+=R.blocked(x+dx,z+dz,.4)?'#':'.';s+='\n'}console.log(x,z,'\n'+s)}
