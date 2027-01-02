// node cubuk.cjs sabit|oynak : çubuğun yeri ayara uyuyor mu, ayar menüden değişiyor mu
const L=require('./lib.cjs');const m=process.argv[2]||'sabit',port=8560+(m==='oynak');
(async()=>{const s=L.serve('src',port),b=await L.launch();let ok=0,bad=0;const T=(n,c,x='')=>{c?ok++:bad++;console.log((c?'PASS ':'FAIL ')+m+': '+n+(x!==''?' · '+x:''))};
const p=await L.open(b,`http://localhost:${port}/`,{x:30,z:0,a:0},{ctx:{viewport:{width:640,height:320},hasTouch:true,isMobile:true,deviceScaleFactor:1},prefs:{level:0,...(m==='oynak'?{floatPad:true}:{})},settle:600});const c=await p.context().newCDPSession(p);
const box=()=>p.evaluate(()=>{const r=document.getElementById('pad').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,r.width]});
const send=(t,x,y)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y,id:1}]});const wait=async f=>{for(let i=0;i<120;i++){const v=await p.evaluate(f);if(v)return v;await p.waitForTimeout(60)}return 0};
const [x0,y0,w]=await box();
// tabanın kenarına yakın dokun
const px=x0+(m==='oynak'?w*.75:w*.3),py=y0-w*(m==='oynak'?.6:.2);await send('touchStart',px,py);await p.waitForTimeout(250);const [x1,y1]=await box();const moved=Math.hypot(x1-x0,y1-y0);
await send('touchMove',px+30,py);await p.waitForTimeout(400);const [x2,y2]=await box();const moved2=Math.hypot(x2-x0,y2-y0);const v=await wait('__me.v>1.5?__me.v:0');T('yürür',v>1.5,(+v).toFixed(1));
if(m==='sabit')T('taban yerinden oynamaz',moved<1&&moved2<1,moved.toFixed(1)+' / '+moved2.toFixed(1)+' px');else T('taban parmağa gelir',moved>8,moved.toFixed(1)+' px');
await send('touchMove',px+170,py);await p.waitForTimeout(300);const back=m==='oynak'?px+100:x0-40;await send('touchMove',back,py);T(m==='oynak'?'uzağa kayan parmak geri gelince sola döner':'ortanın soluna geçince sola döner',await wait('Math.sin(__me.a-__cam())<-.8?1:0'));
await send('touchEnd');T('bırakınca durur',await wait('__me.v===0?1:0'));const [x3,y3]=await box();T('taban yerine döner',Math.hypot(x3-x0,y3-y0)<1);
if(m==='sabit'){await p.evaluate(()=>document.getElementById('pause').click());await p.waitForTimeout(400);const go=t=>p.evaluate(t=>{const q=[...document.querySelectorAll('button')].find(e=>e.offsetParent&&e.textContent.includes(t));q?.click();return q?.textContent||''},t);await go('Ayar');await p.waitForTimeout(400);const a=await go('Yürüme çubuğu');await p.waitForTimeout(300);const z=await p.evaluate(()=>[...document.querySelectorAll('button')].find(e=>e.textContent.includes('Yürüme çubuğu'))?.textContent||'');T('Ayarlardan değişir',a.includes('Sabit')&&z.includes('Oynak'),a+' → '+z);const st=await p.evaluate(()=>JSON.stringify(localStorage));T('ayar saklanır',st.includes('floatPad\\\\\\":true')||st.includes('floatPad'))}
console.log(ok+' geçti, '+bad+' kaldı · hata '+p.errors.length);await b.close();s.close()})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)})
