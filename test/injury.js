// บาดเจ็บ: node test/injury.js logic | freq [คู่] [นัด] | career
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js','train.js'],'Match,Train,Car,Cal,INJ,frail,injRoll,injLong,baseTeams,genPlayer,clone,WEEKS');
const T=X.baseTeams(),mode=process.argv[2]||'logic',mk=o=>new X.Match({teams:[X.clone(T[4]),X.clone(T[5])],mins:6,...o});
const same=m=>{const s=new Set(m.pl.map(p=>p.ref.id));A.equal(s.size,m.pl.length,'ผู้เล่นซ้ำ');for(const t of[0,1])A.equal(m.pl.filter(p=>p.t===t&&p.gk).length,1,'ต้องมีผู้รักษาประตูทีมละคน')};
const force=(p,h)=>{p.inj=h?2:1;p.hurt=X.injRoll('foul',h)};
if(mode==='logic'){
  // ทิศของปัจจัยเสี่ยง
  const rate=(c,k,f,o={})=>{const m=mk(o),p=m.pl.find(p=>p.slot[0]==='ST'&&p.t===0);p.st=p.ref.st={...p.st,phy:70};p.ref.age=25;if(o.me)m.o.lock=p.ref.id;f&&f(p);const i0=p.inj;let n=0;for(let i=0;i<40000;i++){p.inj=i0;m.log.length=0;if(m.hurt(p,c,k))n++}return n/40000};
  const b=rate('shot',1);A(rate('foul',1)>b*4);A(rate('shot',1,p=>p.st.phy=p.ref.st.phy=40)>b*1.1);A(rate('shot',1,p=>p.ref.age=37)>b*1.3);A(rate('shot',1,p=>p.inj=1)>b*1.4);A(rate('shot',1,null,{me:1,hurtK:3})>b*2.3);A(rate('shot',1,null,{me:1,hurtK:.5})<b*.7);A.equal(rate('foul',1,null,{hurt:false}),0);
  // จังหวะจริงส่งตัวคูณถูกทิศ
  const K=(sta,v,s)=>{const m=mk(),p=m.pl[9];let k;m.hurt=(q,c,x)=>{k=x;A.equal(c,'shot');A.equal(q,p)};p.sta=sta;m.phase='play';m.strike(p,34,1,v,s);return k};
  A(K(.3,22)>K(1,22));A(K(1,32)>K(1,22));A(K(1,22,'bicycle')>K(1,22,'volley'));
  const F=(sl,be)=>{const m=mk(),p=m.pl[2],o=m.pl.find(q=>q.t!==p.t&&q.slot[0]==='ST');let k;m.hurt=(q,c,x)=>{k=x;A.equal(c,'foul');A.equal(q,o)};m.foul(p,o,sl,be);return k};A(F(true,false)>F(false,false));A(F(false,true)>F(false,false));
  // เจ็บเบา: ช้าลง แต่อยู่ต่อ
  {const m=mk(),p=m.pl[5],v=m.maxV(p,true);force(p,false);A(Math.abs(m.maxV(p,true)/v-.88)<1e-9);m.phase='dead';m.timer=.3;m.treat();A(m.pl.includes(p))}
  // เปลี่ยนคนเจ็บหนัก
  const out=(f,g,o)=>{const m=mk(o),p=f(m);g&&g(m,p);force(p,true);m.restart('throw',p.t,30,0,.9);m.step(1/60,null);A(m.pl.includes(p)&&p.act==='down','นอนรอจนบอลใกล้เริ่มใหม่');for(let i=0;i<80;i++)m.step(1/60,null);A(!m.pl.includes(p));A(p.s.out!==null);same(m);A(m.cap.every(c=>m.pl.includes(c)));A(!m.taker||m.pl.includes(m.taker));return[m,p]};
  {const[m,p]=out(m=>m.pl.find(p=>p.gk&&p.t===0));A.equal(m.gkOf(0).ref.pos,'GK');A.equal(m.subs[0],1)}
  {const[m]=out(m=>m.pl.find(p=>p.gk&&p.t===0),m=>m.bench[0]=m.bench[0].filter(r=>r.pos!=='GK'));A.equal(m.pl.length,22)}
  {const[m]=out(m=>m.pl[6],m=>m.subs[0]=5);A.equal(m.pl.length,21)}
  {const[m]=out(m=>m.pl[6],m=>m.bench[0]=[]);A.equal(m.pl.length,21)}
  {const[m]=out(m=>m.pl.find(p=>p.gk&&p.t===0),m=>m.bench[0]=[]);A.equal(m.pl.length,21)}
  out(m=>m.cap[0]);out(m=>m.pl.filter(p=>p.t===0&&!p.gk).sort((a,b)=>a.x-b.x)[0]);
  {const[m,p]=out(m=>m.pl[9],null,{human:0});m.phase='play';m.step(1/60,{mx:0,my:0});A(m.ctrl&&m.ctrl!==p&&m.ctrl.inj!==2)}
  // เจ็บหนักตอนยิงเข้า ประตูต้องนับ แล้วเปลี่ยนตัวได้
  {const m=mk(),p=m.pl[9];m.phase='play';m.b.last=p;m.b.lastT=0;m.b.shot={p,t:0};force(p,true);p.fall=.8;m.goal(0);A.equal(p.s.g,1);for(let i=0;i<200;i++)m.step(1/60,null);A(!m.pl.includes(p));same(m)}
  // ล็อกตัวเรา: เจ็บหนักส่งเหตุการณ์ออกจากสนามครั้งเดียว แล้วจำลองต่อจนจบ
  {const id=T[4].xi[9];let so=0,m=mk({human:0,lock:id,on:(k,d)=>{if(k==='sentoff'&&d&&d.hurt)so++}});m.phase='play';const p=m.ctrl;for(let i=0;i<9999&&p.inj<2;i++)m.hurt(p,'foul',9);A.equal(so,1);A.equal(m.ctrl,null);m.runOut();A(m.over);A(!m.pl.includes(p));A(p.s.out<=90)}
  // สนามซ้อมไม่มีบาดเจ็บ
  A.equal(X.Train.prototype.hurt.call({},{},'foul',99),null);
  // ระยะพักมีทั้งหลายสัปดาห์และหลายเดือน
  for(const c of['foul','shot']){const L=[];for(let i=0;i<4000;i++)L.push(X.injRoll(c,true).w);A(Math.min(...L)===2);A(Math.max(...L)>=12);const q=L.filter(w=>w>=4).length/4000;console.log(c,'เฉลี่ย',(L.reduce((a,b)=>a+b)/4000).toFixed(1),'สัปดาห์ ตั้งแต่ 1 เดือน',(q*100).toFixed(0)+'%')}
  A.equal(X.injLong(3),'3 สัปดาห์');A.equal(X.injLong(8),'8 สัปดาห์ (ราว 2 เดือน)');console.log('PASS injury logic')}
if(mode==='freq'){const[i,j]=(process.argv[3]||'4,5').split(',').map(Number),N=+process.argv[4]||40,s={foul:0,shot:0,light:0,heavy:0,sh:0,fo:0,g:0,st:0,ap:0};
  for(let n=0;n<N;n++){const m=mk({teams:[X.clone(T[i]),X.clone(T[j])]});const h=m.hurt;m.hurt=function(p,c,...a){const r=h.call(this,p,c,...a);if(r){s[c]++;s[r.h?'heavy':'light']++;if(p.slot[0]==='ST')s.st++}return r};m.runOut();A(m.over);same(m);for(const q of m.stat){s.sh+=q.sh;s.fo+=q.fo}s.g+=m.score[0]+m.score[1]}
  console.log(JSON.stringify({คู่:i+','+j,N,...s}))}
if(mode==='career'){
  for(const pos of['ST','CM','CB','GK']){let hurt=0,ap=0,miss=0,wk=0,mx=0,n=0;for(let c=0;c<14;c++){const p=X.genPlayer(pos,70);p.age=22;const C=X.Car.create(X.baseTeams(),T[4].id,p);
    for(let g=0;g<400&&C.season<4;g++){if(C.stage==='week'){const r=X.Car.role(C),w0=C.m.injTo;wk++;if(r==='out')miss++;const R=X.Car.sim(C,X.Car.lineup(C,X.Car.team(C),r!=='out'),X.Car.next(C).opp,r);if(R.me)ap++;if(R.me&&R.me.inj)hurt++;X.Car.finishWeek(C,R);A(C.m.injTo>=w0&&C.m.injTo<=Math.max(w0,C.day+16*7+1));mx=Math.max(mx,X.Car.hurt(C)?X.Car.missN(C):0)}
      else if(C.stage==='event')X.Car.answer(C,1);else if(C.stage==='nat')X.Car.skipNat(C);else if(C.stage==='offers')C.stage='week';else if(C.stage==='season'){n++;X.Car.nextSeason(C)}else break}}
    A(ap>200);console.log(pos,'เจ็บต่อนัด',(hurt/ap*100).toFixed(1)+'%','พักต่อฤดูกาล',(miss/wk*X.WEEKS).toFixed(1),'พักนานสุด',mx)}
  // ผลหลังนัด
  const C=X.Car.create(X.baseTeams(),T[4].id,X.genPlayer('ST',70)),me=(inj)=>({g:0,a:0,mins:90,rate:6.5,inj});
  let r={gf:0,ga:0,me:me({n:'กระดูกเท้าร้าว',h:true,w:8})};X.Car.gain(C,r);A.equal(C.m.injTo,C.day+57);A.equal(X.Car.role(C),'out');A(/กลับมาได้ \d+ \S+ 2026 พลาด \d นัด/.test(r.hurtText));A(/8 สัปดาห์ \(ราว 2 เดือน\)/.test(r.hurtText));A(/กระดูกเท้าร้าว/.test(X.Car.injName(C)));
  let w=0;for(let i=0;i<4000;i++){C.m.injTo=0;X.Car.gain(C,r={gf:0,ga:0,me:me({n:'ตะคริว',h:false,w:0})});if(X.Car.hurt(C))w++}A(w>1000&&w<1400);
  C.m.injTo=0;X.Car.gain(C,{gf:0,ga:0,me:me(null)});A(!X.Car.hurt(C));X.Car.gain(C,{gf:0,ga:0,red:true,me:me(null)});A.equal(C.m.ban,1);A(!X.Car.hurt(C));A.equal(X.Car.role(C),'out');
  delete C.m.injN;A.equal(X.Car.injName(C),'บาดเจ็บ');console.log('PASS injury career')}
