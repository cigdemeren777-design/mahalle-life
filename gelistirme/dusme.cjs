// node dusme.cjs <dir> <port> <durum …> : zamanı elle yürütüp düşüşü kare kare çeker -> kare/dus-<durum>.png
const L=require('./lib.cjs'),{execFileSync}=require('child_process'),fs=require('fs');
const init=()=>{const q=[];let el=false,T=0,D=0;const raf=window.requestAnimationFrame.bind(window),pn=performance.now.bind(performance),dn=Date.now.bind(Date);
 window.requestAnimationFrame=(f)=>el?(q.push(f),q.length):raf((t)=>el?q.push(f):f(t));performance.now=()=>el?T:pn();Date.now=()=>el?D:dn();
 window.__el={ac:()=>{T=pn();D=dn();el=true},adim:(ms=1000/60)=>{T+=ms;D+=ms;for(const f of q.splice(0))f(T)},sıra:()=>q.length}};
const DURUM={ // [adım sayısı, kare aralığı, kamera, kurulum, her adım]
 yumruk:[150,6,'yan'],tekme:[150,6,'yan'],bicak:[150,6,'yan'],mermi:[150,6,'yan'],yavas:[200,8,'arac'],araba:[200,8,'arac'],
 'ben-yumruk':[330,12,'oyun'],'ben-mermi':[330,12,'oyun'],motor:[270,9,'oyun'],hizli:[330,11,'oyun'],arabadan:[270,9,'oyun'],'motor-yan':[270,9,'takip'],'hizli-yan':[330,11,'takip'],duvar:[200,8,'yan'],duvarbicak:[240,8,'yan']};
(async()=>{const [dir,port,...durumlar]=process.argv.slice(2);const s=L.serve(dir,+port),b=await L.launch();
for(const d0 of durumlar){const [durum,kisi='7']=d0.split(':');const [N,ara,kamera]=DURUM[durum];
 const save={x:2,z:20,a:0,cash:5000,life:100,food:100,style:+(process.env.STIL||14)};
 const p=await L.open(b,'http://localhost:'+port+'/',save,{init,settle:700,prefs:{level:1,skyV2:true,dayMode:0,blood:true,style:+(process.env.STIL||14)},ctx:{viewport:{width:480,height:300}}});
 const kareler=await p.evaluate(async([durum,N,ara,kamera,kisi])=>{
  const S=await import('./street.js');const me=__me,v=__view,out=[],log=[];
  const R=v.renderer,ciz=R.render.bind(R);let goster=false;R.render=(...a)=>{if(goster)ciz(...a)};
  const kam=(x,y,z,tx,ty,tz,fov=46)=>{const c=v.camera.clone();c.fov=fov;c.clearViewOffset?.();c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();c.position.set(x,y,z);c.lookAt(tx,ty,tz);c.updateMatrixWorld();return c};
  __el.ac();await new Promise(r=>setTimeout(r,250));const adim=(n=1)=>{for(let i=0;i<n;i++)__el.adim()};
  const [k,i]=/^[a-z]/.test(kisi)?[kisi[0],+kisi.slice(1)]:['w',+kisi];
  let m=null,T=null;me.a=0;me.v=0;me.mob&&(me.mob.length=0);
  const isin=(x,z,y)=>{const a=Math.atan2(x-me.x,me.z-z),rx=me.x-2.3*Math.sin(a),rz=me.z+2.3*Math.cos(a),h=Math.hypot(x-rx,z-rz);me.f.ray={x:rx,y:1.72,z:rz,dx:Math.sin(a),dy:(y-1.72)/h,dz:-Math.cos(a)};me.a=a};
  if(kamera==='yan'||kamera==='arac'){
   const uz={yumruk:1,tekme:1,bicak:1,mermi:5,araba:7,yavas:4,duvar:1,duvarbicak:1}[durum];let X=2,Z=18;
   if(durum.startsWith('duvar')){X=5.6;Z=-75}
   me.x=X;me.z=Z+uz;if(durum.startsWith('duvar')){me.x=X-1;me.z=Z;me.a=Math.PI/2}
   m=S.wake(me,{k,i,x:X,z:Z,a:me.a+Math.PI},'watch');m.hit=m.hd=200;m.hp=durum==='yavas'||durum==='araba'?52:1;
   adim(3);
   if(durum==='mermi'){me.pistol=true;adim(20)}if(durum==='bicak'||durum==='duvarbicak'){me.knife=true;adim(20)}
   if(durum==='araba'||durum==='yavas'){me.b=1;me.ride=true;me.v=durum==='araba'?16:7}
   if(durum==='mermi'){m.hit=1;isin(m.x,m.z,1.25);__mk.act('vur');__mk.act('vur0')}
   else if(!me.ride){m.hit=1;__mk.act(durum==='tekme'?'tekme':'vur')}
  } else if(durum.startsWith('ben')){
   me.x=2;me.z=20;m=S.wake(me,durum==='ben-mermi'?{k:'p',i:4,x:2,z:12,a:Math.PI}:{k:'c',i:3,x:2,z:18.9,a:Math.PI},durum==='ben-mermi'?'cop':'fight');me.life=2;if(durum==='ben-mermi'){me.law.h=me.law.sent=1;me.law.cars=[{id:2,x:0,z:4,a:0,men:[0,1],crew:0,st:'come',t:0,ax:'z',c:0,s:4,v:0,dir:1,off:2}];m.car=2;me.pistol=true}
   for(let q=0;q<900&&!me.dead;q++){if(durum==='ben-mermi')me.pistol=true;me.life=Math.min(me.life,2);adim()}
  } else {const car=durum==='arabadan';me.b=car?2:1;me.x=1.5;me.z=70;me.a=0;me.ride=true;adim(5);me.v=durum.startsWith('hizli')?36:car?20:15;adim(2);log.push('in: '+__mk.act('ride'))}
  T={x:m?m.x:me.x,z:m?m.z:me.z};const K0={x:T.x,z:T.z};
  for(let q=0;q<=N;q++){
   const kare=q%ara===0;
   if(kare&&kamera==='oyun')goster=true;
   adim();
   if(kare){if(kamera!=='oyun'){goster=false;const h=kamera==='takip'?me:m;const c=kamera==='yan'?kam(K0.x+(durum.startsWith('duvar')?-1.2:4.4),1.5,K0.z+(durum.startsWith('duvar')?4.6:.6),K0.x+(durum.startsWith('duvar')?.2:0),.7,K0.z-(durum.startsWith('duvar')?0:.8),42):kamera==='arac'?kam(K0.x+7.5,2.2,K0.z-5,K0.x,.6,K0.z-5,60):kam(h.x+4.6,1.7,h.z+1.6,h.x,.5,h.z,44);ciz(v.scene,c)}
    out.push(R.domElement.toDataURL('image/jpeg',.85));goster=false}
   if(q%30===0)log.push([q,(m||me).x.toFixed(1),(m||me).z.toFixed(1),(m?m.down:me.f?.down)|0,me.life|0].join(','));
   if(me.ride&&(durum==='araba'||durum==='yavas')&&m.down)me.v*=.9;
  }
  return {out,log};
 },[durum,N,ara,kamera,kisi]);
 const ad='kare/dus-'+durum+(kisi!=='7'?'-'+kisi:'')+(process.env.STIL?'-s'+process.env.STIL:'');fs.mkdirSync('kare/_d',{recursive:true});const fl=kareler.out.map((u,i)=>{const f='kare/_d/'+durum+kisi+(process.env.STIL?'s'+process.env.STIL:'')+'_'+String(i).padStart(3,'0')+'.jpg';fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));return f});
 execFileSync('python3',['mont.py',ad+'.png','6','200',...fl]);console.log(ad+'.png',kareler.log.join(' | '),'hata',p.errors.length);await p.context().close();
}
await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)})
