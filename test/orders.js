// คำสั่งโค้ช คำชม และการเปลี่ยนตัวออก   node test/orders.js
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Match,Car,ORDERS,ORDER_MAX,baseTeams,genPlayer,clone,Mission');
const T=X.baseTeams(),I=o=>({mx:0,my:0,sprint:false,shoot:false,pass:false,thru:false,passH:false,thruH:false,sw:false,...o});
const mk=(o={},i=9)=>{const ev=[],m=new X.Match({teams:X.clone([T[4],T[5]]),human:0,lock:o.lock===null?null:T[4].xi[i],mins:6,hurt:false,talk:true,diff:()=>1,...o,on:(k,d)=>ev.push([k,d])});m.ev=ev;for(let k=0;k<900&&m.phase!=='play';k++)m.step(1/60,I());return m};
const says=m=>m.ev.filter(e=>e[0]==='coach').map(e=>e[1]);
// คำสั่งเกิดเอง ไม่เกิน 3 ข้อ ไม่ซ้ำ และมีชื่อโค้ชทีมเรา
for(const lock of[undefined,null])for(let r=0;r<4;r++){const m=mk(lock===null?{lock:null}:{},[2,5,9,0][r]);let n=0;while(!m.over&&n++<60*800){const p=m.ctrl;if(lock!==null&&!p)break;m.step(1/60,I({mx:p?Math.sign(m.b.x-p.x):0,my:p?Math.sign(m.b.y-p.y):0,sprint:n%90<50}))}
  A(m.ords.length<=X.ORDER_MAX);A.equal(new Set(m.ords.map(o=>o.k)).size,m.ords.length);if(m.over)A(m.ords.length&&m.ords.every(o=>o.ok!==null),'ทุกข้อต้องมีผล '+JSON.stringify(m.ords));for(const s of says(m)){A.equal(s.t,0);A(s.c.name&&s.x&&!/undefined|#/.test(s.x))}}
// ผลของแต่ละข้อ
const set=(m,k,n=1)=>{m.ords=m.ords||[];m.ord={k,n,end:m.clock+15,s:0,f:m.score[0],a:m.score[1],v:0,ok:null};m.ords.push(m.ord);m.was=m.mySum();if(m.orderRow(k)[5])m.ord.s=m.was[m.orderRow(k)[5]];return m.ord};
for(const[k,s]of[['pass','pc'],['shot','sh']]){const m=mk();m.step(1/60,I());const o=set(m,k,2);m.ctrl.s[s]=(m.ctrl.s[s]||0)+1;m.coachTalk();A.equal(o.v,1);A.equal(o.ok,null);m.ctrl.s[s]++;m.coachTalk();A.equal(o.ok,true);A(!m.ord);const o2=set(m,k,2);m.clock=o2.end;m.coachTalk();A.equal(o2.ok,false)}
{const m=mk();m.step(1/60,I());let o=set(m,'goal',0);m.score[0]++;m.coachTalk();A.equal(o.ok,true);o=set(m,'hold',0);m.score[1]++;m.coachTalk();A.equal(o.ok,false);o=set(m,'hold',0);m.clock=o.end;m.coachTalk();A.equal(o.ok,true)}
// กดดัน: นับคนครองบอลละครั้งเมื่อเข้าใกล้ 4.5 เมตร
{const m=mk();m.step(1/60,I());const o=set(m,'press',2),e=m.pl.find(q=>q.t===1&&!q.gk),near=(d,k)=>{m.b.owner=e;m.b.kid=k;m.ctrl.x=50;m.ctrl.y=34;e.x=50+d;e.y=34;m.phase='play';m.coachTalk()};near(6,901);A.equal(o.v,0);near(2,901);near(2,901);A.equal(o.v,1);near(2,902);A.equal(o.ok,true)}
// ปิดไว้ = เงียบ และไม่มีคำสั่งตอนไม่มีคนเล่น
{const m=mk({talk:false});for(let i=0;i<3000;i++)m.step(1/60,I());A(!m.ords&&!says(m).length)}
// เปลี่ยนตัวออก: เตือนก่อน ให้เวลา 10 นาที แล้วเปลี่ยนตอนบอลตาย
const tired=(o,i,fix)=>{const m=mk(o,i),p=m.ctrl;m.half=2;m.limit=93;m.clock=61;m.step(1/60,I());p.s.rate=5;m.ords=[];m.ordT=99;m.coachTalk();const warned=m.subW;if(fix)p.s.rate=7;m.clock=m.subW+11||75;m.phase='dead';m.hero=null;m.timer=5;m.coachTalk();return{m,p,warned}};
{const{m,p,warned}=tired({});A(warned>60);A(!m.pl.includes(p)&&!m.ctrl);A(m.ev.some(e=>e[0]==='sentoff'&&e[1].sub));A(p.s.out>70&&m.pl.length===22);let n=0;m.runOut();A(m.over);const me=X.Car.fromMatch({meId:p.ref.id,mis:null},m,0).me;A(me&&me.mins>=70&&me.mins<=75,'นาที '+me.mins)}
{const{m,p}=tired({},9,true);A(m.pl.includes(p)&&m.subW===0,'ฟอร์มดีขึ้นไม่โดนเปลี่ยน')}
{const{m,p,warned}=tired({},0);A(!warned&&m.pl.includes(p),'ผู้รักษาประตู')}
{const m=mk(),p=m.ctrl;p.s.rate=5.5;p.sta=1;m.o.trust=50;A.equal(m.subWhy(p),'form');m.o.trust=100;A.equal(m.subWhy(p),'');p.s.rate=7;p.sta=.2;m.o.trust=40;A.equal(m.subWhy(p),'sta');m.bench[0]=[];m.clock=65;m.subW=0;m.subs[0]=5;m.subMe();A.equal(m.subW,0)}
// รางวัลในอาชีพ
{const me=X.genPlayer('ST',62);me.age=17;me.num=9;const C=X.Car.create(X.baseTeams(),'t14',me),r=ord=>({gf:1,ga:1,ord,me:{g:0,a:0,mins:90,rate:6.3}});let D=X.clone(C),E=X.clone(C);X.Car.gain(D,r(null));const q=r({ok:2,no:1});X.Car.gain(E,q);A(Math.abs(E.m.trust-D.m.trust-2.5)<1e-9);A(E.m.lx-D.m.lx===8);A(/2 จาก 3/.test(q.ordText));E=X.clone(C);const z=r({ok:0,no:3});X.Car.gain(E,z);A(Math.abs(E.m.trust-D.m.trust+1.5)<1e-9)}
console.log('PASS orders');
