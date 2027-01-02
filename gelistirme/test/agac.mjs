import './build.mjs';const R=await import('./rules.mjs?'+Date.now());
for(let z=-26;z<=-10;z+=.5){let r='';for(let x=2;x<=10;x+=.25)r+=R.hitPost(x,z,.05)?'#':R.blocked(x,z,.1)?'x':'.';console.log(z,r)}
