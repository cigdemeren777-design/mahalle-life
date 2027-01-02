// node sohbet.cjs <dizin> <port> <parça> : 4. parçanın ekranlarını gerçek dokunuşla oynar, resim çeker
const L=require('./lib.cjs');
const [dir='src',port='9500',part='esnaf',size='844,390']=process.argv.slice(2),[w,h]=size.split(',').map(Number);
(async()=>{
 const s=L.serve(dir,+port),b=await L.launch(),errs=[];let ok=0,bad=0;
 const say=(n,c,x='')=>{c?ok++:bad++;console.log((c?'✓ ':'✗ ')+n+(x!==''?' · '+x:''))};
 const sp={ctx:{viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:+(process.env.DPR||1)},settle:1200,prefs:{level:2,skyV2:true,dayMode:+(process.env.GUN||0),weather:1,sound:false}};
 const N=(process.env.AD||'s')+'-'+part+(w<h?'-dik':'');let shots=0;
 const open=(save,more={})=>L.open(b,'http://localhost:'+port+'/',{goals:2**30-1,ate:1,...save},{...sp,...more,prefs:{...sp.prefs,...(more.prefs||{})}});
 const shot=async(p,wait=500)=>{await p.waitForTimeout(wait);await p.screenshot({path:'kareler/'+N+'-'+(shots++)+'.jpg',type:'jpeg',quality:86})};
 const tap=async(p,sel)=>{const q=p.locator(sel).first();await q.waitFor({state:'visible',timeout:9000});const r=await q.boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)};
 const ask=async(p,re)=>{const t=await p.locator('#stage .asks button').allTextContents(),k=t.findIndex(q=>re.test(q));if(k<0)throw Error('seçenek yok '+re+' : '+t.join(' | '));const r=await p.locator('#stage .asks button').nth(k).boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(260);return t};
 const btn=async(p,re)=>{const q=p.locator('#sheet button').filter({hasText:re}).first();await q.waitFor({state:'visible',timeout:9000});await q.scrollIntoViewIfNeeded();const r=await q.boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(250)};
 const text=(p,id)=>p.evaluate(i=>{const e=document.getElementById(i);return e&&!e.hidden&&e.offsetParent!==null||e?.id==='toast'&&!e.hidden?e.textContent:''},id);
 const me=(p,f)=>p.evaluate(f);
 const parts={
  // Dükkânda sohbet, veresiye, borç ödeme
  async esnaf(){
   const p=await open({x:-27,z:-81,cash:100,dost:{4:4},door:[-49,-57,0]});
   await p.waitForTimeout(500);
   say('fırında düğme',/Konuş|Paket al/.test(await text(p,'interact')),await text(p,'interact')+' / '+await text(p,'extra'));
   await tap(p,/Konuş/.test(await text(p,'interact'))?'#interact':'#extra');
   await p.waitForTimeout(700);
   say('sohbet açıldı',await me(p,()=>!document.getElementById('stage').hidden));
   await shot(p,700);
   let t=await ask(p,/simit/i);
   say('simit cevabı',/Çıtır simit|tok/.test(await p.locator('#stage .hint').textContent()),await p.locator('#stage .hint').textContent());
   await ask(p,/Sohbet edelim|İşler nasıl/);await shot(p,500);
   const q=await p.locator('#stage .asks button').allTextContents();
   say('soru geldi',q.length>=2,q.join(' | '));
   await ask(p,/susamlı|Taşırım|İşler/);
   say('dostluk arttı',await me(p,()=>__me.dost[4]>4),await me(p,()=>__me.dost[4]));
   await ask(p,/Veresiye/);
   say('defter açıldı',await me(p,()=>!!(__me.defter&16)),await p.locator('#stage .hint').textContent());
   await shot(p,300);
   await ask(p,/Görüşürüz/);
   say('sohbet kapandı',await me(p,()=>document.getElementById('stage').hidden));
   await me(p,()=>{__me.borc={4:[40,86400*2]}});
   await tap(p,'#phone');await btn(p,/Mahalle hayatı/);await shot(p,400);
   await btn(p,/Hasan · 40/);
   say('telefondan borç ödendi',await me(p,()=>!__me.borc?.[4]&&__me.cash<=60),await me(p,()=>__me.cash));
   await shot(p,400);return p;
  },
  // Köşedeki tayfa: selam, katılma
  async tayfa(){
   const p=await open({x:-14.2,z:20.6,a:-.6});
   await p.waitForTimeout(700);
   const ad=[await text(p,'interact'),await text(p,'extra')];say('tayfa düğmesi',ad.includes('Tayfayla konuş'),ad.join(' / '));
   await tap(p,ad[0]==='Tayfayla konuş'?'#interact':'#extra');await shot(p,900);
   await ask(p,/katılmak/);say('önce selam ister',/selam/i.test(await p.locator('#stage .hint').textContent()));
   await ask(p,/Selamün/);await ask(p,/katılmak/);
   say('taraf seçildi',await me(p,()=>__me.taraf===1),await p.locator('#stage .hint').textContent());await shot(p,400);
   await ask(p,/Eyvallah/);
   await me(p,()=>{Object.assign(__me,{x:-79.5+1.6,z:-29.4+1.9,a:0})});await p.waitForTimeout(900);
   const a2=[await text(p,'interact'),await text(p,'extra')];await tap(p,a2[0]==='Tayfayla konuş'?'#interact':'#extra');await shot(p,800);
   await ask(p,/almaya geldim/);await p.waitForTimeout(500);
   say('kavga başladı',await me(p,()=>!!__me.savas&&document.getElementById('stage').hidden),await text(p,'nav'));await shot(p,900);
   await me(p,()=>{for(const a of __me.mob)if(a.k==='c'){a.hp=0;a.down=900;a.st='fight'}});
   await p.waitForFunction(()=>!__me.savas,null,{timeout:20000}).catch(()=>{});
   say('köşe kazanıldı',await me(p,()=>__me.bolge?.[5]===1&&__me.kazanc===1),await text(p,'toast'));await shot(p,300);
   await tap(p,'#mapBtn');await shot(p,500);return p;
  },
  // Butik: gir, dene, al, renk al; gardırop
  async butik(){
   const p=await open({x:27,z:4.6,a:3.14,cash:900});
   await p.waitForTimeout(700);say('kapı düğmesi',/Butiğe gir/.test(await text(p,'interact')));
   await tap(p,'#interact');await p.waitForTimeout(900);
   say('içeride',await me(p,()=>__me.z>9),await text(p,'toast'));await shot(p,600);
   const c=[await text(p,'interact'),await text(p,'extra')];say('butik düğmeleri',c.join()==='Kıyafetler,Sohbet et',c.join(' / '));
   await tap(p,'#interact');await shot(p,800);
   await btn(p,/Kırmızı şapka/);await shot(p,600);
   say('denerken alınmadı',await me(p,()=>!__me.dolap),await p.locator('.said').textContent());
   await btn(p,/^Al · 40/);say('alındı ve takıldı',await me(p,()=>__me.dolap===2&&__me.wear[0]===2&&__me.cash===860),await p.locator('.said').textContent());
   await btn(p,/^Gözlük/);await btn(p,/Altın çerçeve/);await btn(p,/^Al · 90/);
   await btn(p,/^Sırt/);await btn(p,/Bağlama/);await btn(p,/^Al · 160/);await shot(p,500);
   await btn(p,/^Renk/);await btn(p,/^Mor/);await btn(p,/^Al · 80/);await shot(p,700);
   say('yeni renk giyildi',await me(p,()=>__me.coat===9&&JSON.parse(localStorage.prefs).coat===9));
   await btn(p,/×/);await p.waitForTimeout(400);
   say('pencere kapandı',await me(p,()=>document.getElementById('modal').hidden));await shot(p,500);
   await tap(p,'#extra');await shot(p,900);say('Nermin ile sohbet',/Nermin/.test(await p.locator('#stage .name').textContent()));
   await ask(p,/Görüşürüz/);await tap(p,'#mount');await shot(p,1500);return p;
  },
  // Ev: Ali'den al, gir, uyu, garaj
  async ev(){
   const p=await open({x:-27,z:81,cash:9000,door:[-5,69,0],dost:{6:4},fleet:{1:{color:'#b32028'},4:{color:'#2b9194'},8:{color:'#c8202a'}}},{prefs:{dayMode:2}});
   await p.waitForTimeout(500);await tap(p,/Konuş/.test(await text(p,'interact'))?'#interact':'#extra');await shot(p,700);
   await ask(p,/Satılık ev/);await shot(p,500);await ask(p,/Daire/);await ask(p,/Peşin/);
   say('daire alındı',await me(p,()=>__me.ev===1&&__me.cash===6000),await p.locator('#stage .hint').textContent());
   await ask(p,/Görüşürüz/);await me(p,()=>{Object.assign(__me,{x:60.3,z:27,a:1.57,ride:false});delete __me.door});await p.waitForTimeout(1500);
   say('kapı',/Evine gir/.test(await text(p,'interact')),await text(p,'interact'));await tap(p,'#interact');await shot(p,900);
   say('garaj düğmesi',/Garaj/.test(await text(p,'interact')),await text(p,'interact'));await tap(p,'#interact');await shot(p,600);
   await btn(p,/Ejder/);say('araç kapıda',await me(p,()=>__me.b===8&&!!__me.park&&__me.hp===100),await text(p,'toast'));
   const at=async(P,Q)=>me(p,`(()=>{__me.x=47+${P};__me.z=13.2+${Q}})()`);
   await at(24.4,4.4);await p.waitForTimeout(600);say('gardırop düğmesi',/Gardırop/.test(await text(p,'interact')),await text(p,'interact'));
   await tap(p,'#interact');await shot(p,800);await btn(p,/×/);
   await at(25,6);await p.waitForTimeout(600);say('yatak düğmesi',/Uyu/.test(await text(p,'interact')),await text(p,'interact'));
   const t0=await me(p,()=>Math.round((Date.now()/1000)%1440));await tap(p,'#interact');await shot(p,500);
   await btn(p,/Akşama kadar/);await p.waitForTimeout(1800);await shot(p,900);
   await at(27.6,13.6);await me(p,()=>{__me.food=30});await p.waitForTimeout(600);await tap(p,'#interact');await p.waitForTimeout(300);
   say('buzdolabı',await me(p,()=>__me.food>95),await text(p,'toast'));
   await tap(p,'#mount');await shot(p,2600);return p;
  },
  // Taksi: durak, vardiya, müşteri, adres, bitirme
  async taksi(){
   const p=await open({x:-6.9,z:40.6,a:1.57,cash:200});
   await p.waitForTimeout(700);await tap(p,'#interact');await shot(p,500);await btn(p,/Taksiye çık/);await p.waitForTimeout(1500);
   say('vardiya başladı',await me(p,()=>!!__me.taksi&&__me.b===12&&__me.ride),await text(p,'toast'));await shot(p,900);
   await p.waitForFunction(()=>__me.taksi?.st===1,null,{timeout:25000}).catch(()=>{});
   say('müşteri çağırdı',await me(p,()=>__me.taksi.st===1),await text(p,'nav'));
   // müşterinin önündeki şerit: at [x, z, yola bakan yön]; d kadar geride, trafiğin yönünde
   const near=(d)=>p.evaluate((d)=>{const [x,z,a]=__me.taksi.at,s=Math.sin(a),c=-Math.cos(a),h=a-Math.PI/2;Object.assign(__me,{x:x+3.6*s-d*Math.sin(h),z:z+3.6*c+d*Math.cos(h),a:h,v:0});__setCam(h,0)},d);
   await near(9);await shot(p,1100);
   await near(0);await shot(p,700);await shot(p,900);
   await p.waitForFunction(()=>__me.taksi?.st===3,null,{timeout:20000}).catch(()=>{});
   say('müşteri bindi',await me(p,()=>__me.taksi.st===3&&__me.fare>0),await text(p,'nav')+' · '+await text(p,'toast'));await shot(p,1500);
   say('vardiya müşteriyle bitmez',await me(p,()=>document.getElementById('interact').hidden));
   const cash=await me(p,()=>__me.cash);
   await me(p,()=>{const a=__aim();Object.assign(__me,{x:a.x+3,z:a.z+1,v:0})});
   await p.waitForFunction(()=>__me.taksi?.n>0,null,{timeout:9000}).catch(()=>{});
   const done=await me(p,()=>__me.taksi.n);
   say('adreste ücret alındı',done>0&&await me(p,()=>__me.cash)>cash,await text(p,'toast'));await shot(p,500);
   // durağa dönüp bitirir
   await me(p,()=>{Object.assign(__me,{x:-2.1,z:30,a:Math.PI,v:0})});await p.waitForTimeout(700);
   say('bitirme düğmesi',/Vardiyayı bitir/.test(await text(p,'interact')),await text(p,'interact'));await tap(p,'#interact');await p.waitForTimeout(1900);
   say('vardiya bitti, araba geri verildi',await me(p,()=>!__me.taksi&&!__me.ride&&__me.b!==12),await text(p,'toast'));await shot(p,600);
   return p;
  },
 };
 try{const p=await parts[part]();errs.push(...p.errors)}catch(e){bad++;console.log('✗ '+part+' durdu: '+e.message.slice(0,400))}
 console.log(part,'geçti',ok,'kaldı',bad,'sayfa hatası',errs.length,errs[0]||'');
 await b.close();s.close();process.exit(bad||errs.length?1:0);
})().catch(e=>{console.log('ERR',e.message.slice(0,500));process.exit(1)});
