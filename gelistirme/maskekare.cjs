// Maskeli oyuncunun önden, yandan, arkadan yakın görüntüsü: node maskekare.cjs çıktı.jpg "14,15,0,2"
const L=require('./lib.cjs');(async()=>{const [out,tips]=process.argv.slice(2),port=9000+Math.floor(Math.random()*700),s=L.serve(process.env.DIR||'src',port),b=await L.launch();
const p=await L.open(b,'http://localhost:'+port+'/',{x:86,z:621,a:-1.57},{settle:900,prefs:{level:2,skyV2:true,dayMode:0,weather:1,sound:false},ctx:{viewport:{width:620,height:560},deviceScaleFactor:1}});let i=0;
await p.evaluate(()=>{const st=document.createElement('style');st.textContent='#hud,#toast{display:none!important}';document.head.append(st);
 // kamera başa yaklaşır
 const cam=__view.camera,V=cam.position.constructor;window.__yakin=null;const r=__view.renderer,old=r.render.bind(r);r.render=(sc,c)=>{if(c===cam&&window.__yakin!=null){const [aci,uz,yuk,bak=yuk-.05]=window.__yakin,a=__me.a+aci;c.position.set(__me.x+uz*Math.sin(a),yuk,__me.z-uz*Math.cos(a));c.lookAt(__me.x,bak,__me.z);c.updateMatrixWorld()}return old(sc,c)}});
for(const t of tips.split(',')){await p.evaluate(t=>{Object.assign(__me,{style:+t,tools:7,mask:true,rob:{s:1,st:1,t:100,take:0,full:3000,goods:[],own:0,items:0,noise:0,pins:0,open:false,alarm:0,lim:3600,out:0,crew:{},lock:0}})},t);await p.waitForTimeout(700);
 for(const a of (process.env.TEPE?[[.6,.62,2.15,1.68],[2.6,.62,2.1,1.68],[4.2,.62,2.1,1.68]]:[[0,1.15,1.62],[.9,1.15,1.62],[3,1.15,1.62]])){await p.evaluate(a=>{window.__yakin=a},a);await p.waitForTimeout(350);await p.screenshot({path:out.replace('.','-'+(i++)+'.'),type:'jpeg',quality:88})}}
console.log('kare',i,'hata',p.errors.length);await b.close();s.close();process.exit(0)})().catch(e=>{console.log('ERR',e.message.slice(0,900));process.exit(1)})
