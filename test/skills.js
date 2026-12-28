// ตรวจทักษะและตรรกะปุ่ม
const assert=require('assert');
const X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Match,Car,baseTeams,skillLv,genPlayer');
const T=X.baseTeams(),P=v=>({pos:'ST',st:{pac:v,sho:v,pas:v,dri:v,def:v,phy:v,gk:v}});
assert.deepEqual([74,75,84,85].map(v=>X.skillLv(P(v),'pac')),[0,1,1,2]);assert.equal(X.skillLv(P(99),'gk'),0);
const I=o=>({mx:0,my:0,sprint:false,shoot:false,pass:false,thru:false,sw:false,...o});
const mk=()=>{const ts=JSON.parse(JSON.stringify([T[4],T[5]])),me=ts[0].xi[9];const m=new X.Match({teams:ts,human:0,lock:me,mins:14});for(let i=0;i<900&&m.phase!=='play';i++)m.step(1/60,I({}));
  const p=m.ctrl;assert.equal(m.phase,'play');m.taker=null;return{m,p,mate:m.pl.find(q=>q.t===0&&q!==p&&!q.gk),foe:m.pl.find(q=>q.t===1&&!q.gk)}};
const own=(m,o)=>{const b=m.b;b.owner=o;b.x=o.x;b.y=o.y;b.shot=b.to=b.off=null;o.hold=9;m.phase='play'};
// สปีดระเบิดเฉพาะตอนมีบอล: ระยะเวลา เวลาพัก และหยุดเมื่อเสียบอล
for(const[v,sec]of[[74,0],[75,3],[84,3],[85,5]]){const{m,p}=mk();p.st.pac=v;p.burst=0;p.bcd=0;let n=0,again=0;
  for(let i=0;i<60*11;i++){p.x=30;p.y=34;p.sta=1;p.act='';own(m,p);const on=i%30<25;m.step(1/60,I({mx:1,sprint:on}));if(p.burst>0){n++;if(i>60*6)again++}}
  assert(Math.abs(n/60-sec)<.1,v+' burst '+n/60);assert.equal(again,0)}
{const{m,p,foe}=mk();p.st.pac=90;p.burst=0;p.bcd=0;const go=o=>{p.x=30;p.y=34;p.sta=1;p.act='';own(m,o);m.step(1/60,I({mx:1,sprint:true}))};
 for(let i=0;i<120;i++){go(foe);assert(!(p.burst>0)&&!(p.bcd>0),'วิ่งไม่มีบอลต้องไม่เสียสกิล')}go(p);assert(p.burst>4,'ได้บอลระหว่างสปรินต์ต้องทำงาน');const v=m.maxV(p,true);go(foe);assert(p.burst<=0,'เสียบอลแล้วต้องหยุด');go(p);assert(p.burst<=0&&p.bcd>0);assert(v>m.maxV(p,true)*1.1)}
// ขอบอล
{const{m,p,mate,foe}=mk();own(m,foe);m.callT=0;assert(!m.canCall(p));m.step(1/60,I({shoot:true}));assert(m.callT<=0,'call while foe has ball');m.step(1/60,I({}));
 m.b.owner=null;m.b.x=5;m.b.y=5;assert(!m.canCall(p));m.step(1/60,I({shoot:true}));assert(m.callT<=0,'call on loose ball');m.step(1/60,I({}));
 own(m,mate);mate.think=9;assert(m.canCall(p));m.step(1/60,I({shoot:true}));assert(m.callT>2,'call works')}
// กดค้างก่อนได้บอล ไม่กลายเป็นยิง แต่กดใหม่ยิงได้
{const{m,p,foe}=mk();own(m,foe);p.act='';m.step(1/60,I({shoot:true}));own(m,p);p.got=-1;for(let i=0;i<10;i++){own(m,p);m.step(1/60,I({shoot:true}))}assert.equal(m.charge,0);const s=p.s.sh,k=m.b.kid;m.step(1/60,I({}));assert(m.b.owner===p&&m.b.kid===k&&p.s.sh===s,'no shot');
 for(let i=0;i<10;i++){own(m,p);m.step(1/60,I({shoot:true}))}assert(m.charge>.1);own(m,p);m.step(1/60,I({}));assert(m.b.owner!==p,'fresh press shoots')}
// กันส่งทันทีหลังแย่งได้
{const{m,p,foe}=mk();own(m,foe);p.x=foe.x;p.y=foe.y;p.act='';m.gain(p);p.hold=9;m.step(1/60,I({pass:true}));assert(m.b.owner===p,'guarded');for(let i=0;i<12;i++){own(m,p);m.step(1/60,I({}))}own(m,p);m.step(1/60,I({pass:true}));for(let i=0;i<12&&m.b.owner===p;i++){own(m,p);m.step(1/60,I({}))}assert(m.b.owner!==p,'pass after guard')}
// ปลดล็อกในอาชีพ
{const me=X.genPlayer('ST',60);me.age=17;const C=X.Car.create(X.baseTeams(),'t14',me),p=X.Car.me(C);p.st.pac=74;X.Car.xp(C,'pac',X.Car.need(74,'pac')+.1);assert.equal(p.st.pac,75);const f=X.Car.takeFresh();assert(f.length===1&&/สปีดระเบิด สีเงิน/.test(f[0]));assert(C.news.some(n=>n.x===f[0]))}
console.log('skills ok');
// กดวิ่งค้าง: ถึงตัวแล้วแย่งเอง ไม่ต้องกดปุ่มอื่น ปุ่มส่งไม่แย่ง และไม่แย่งจากด้านหลังในเขตโทษ
{const go=(o,box,back)=>{const{m,p,foe}=mk();let n=0,t0=m.tackle;m.tackle=function(q,s){if(q===p){n++;assert(!s)}};const d=m.dir[0],x=box?(d>0?10:95):50;for(let i=0;i<30;i++){foe.x=x;foe.y=34;foe.fx=1;foe.fy=0;foe.hold=0;foe.think=9;p.x=x+(back?-1:1);p.y=34;p.act='';p.tk=0;own(m,foe);foe.hold=0;m.step(1/60,I(o))}m.tackle=t0;return n};
 assert(go({sprint:true})>20);assert.equal(go({}),0);assert.equal(go({pass:true}),0);assert(go({sprint:true},1,0)>20);assert.equal(go({sprint:true},1,1),0);assert(go({sprint:true},0,1)>20)}
console.log('poke ok');
