// ถ้วยยุโรป: 20 ทีม สายครบ สกอร์รวมและจุดโทษถูก สิทธิ์ ย้ายทีม เจ็บ แบน เซฟเก่า และเล่นยาว 15 ฤดูกาล   node test/ucl.js [ฤดูกาล]
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','venue.js','career.js'],'Car,Ucl,UCLK,UCLR,UCLN,UCL_SEQ,Cal,World,Quest,Paper,NEWS_T,LANDS,EVENTS,LED,baseTeams,genPlayer,teamOvr,byId,clone');
const {Car,Ucl,UCLK,UCLR,UCL_SEQ,Cal}=X,T=X.baseTeams();
const mk=(land='EN',i=0,ov=62)=>{const me=X.genPlayer('ST',ov);me.age=18;me.num=9;me.name='ทดสอบ';const L=land==='TH'?T:X.World.base(land);return Car.create(land==='TH'?T:T,land==='TH'?L[i].id:land.toLowerCase()+i,me,null,land)};
const sum=a=>a.reduce((x,y)=>x+y,0);
// กติกาจุดโทษ
let long=0;for(let i=0;i<4000;i++){const[a,b]=Ucl.pens(),x=sum(a),y=sum(b);A(x!==y);A(a.length-b.length>=0&&a.length-b.length<=1);if(a.length>5){long++;A(a.length===b.length&&Math.abs(x-y)===1)}else{const la=5-a.length,lb=5-b.length;A(x>y+lb||y>x+la||(a.length===5&&b.length===5))}}A(long>200);
// ตรวจสายการแข่ง
function bracket(C){const u=C.ucl,ids=Object.keys(u.T);A.equal(ids.length,20);for(const l of UCLK)A.equal(ids.filter(i=>u.T[i].land===l).length,4,l);
  const n={po:4,r16:8,qf:4,sf:2,f:1};u.R.forEach((R,i)=>{A.equal(R.k,UCL_SEQ[i]);A.equal(R.t.length,n[R.k]);const L=R.t.flatMap(t=>[t.a,t.b]);A.equal(new Set(L).size,L.length,'ทีมซ้ำในรอบ');L.forEach(i=>A(u.T[i]));
    if(i){const P=u.R[i-1].t.map(t=>t.w);A(P.every(Boolean));P.forEach(w=>A(L.includes(w),'ผู้ชนะหาย'));if(R.k==='r16')u.by.forEach(w=>A(L.includes(w)));for(const t of R.t)if(R.k==='r16')A(!(P.includes(t.a)&&P.includes(t.b)))}
    for(const t of R.t)if(t.w){A.equal(t.g.length,UCLR[R.k].w.length);const s=Ucl.sum(t);if(s[0]!==s[1]){A(!t.p);A.equal(t.w,s[0]>s[1]?t.a:t.b)}else{A(t.p);A.equal(t.w,sum(t.p[0])>sum(t.p[1])?t.a:t.b)}}})}
// เดินหนึ่งฤดูกาล คืนจำนวนนัดถ้วยที่ได้ลง
function season(C,o={}){let n=0,g=0;while(C.stage!=='season'){A(g++<400,'ค้าง '+C.stage);
    if(C.stage==='ucl'){const M=Ucl.mine(C),d=Ucl.date(C,M.k,M.leg),c0=C.stat.ap,money=C.m.money,tb=JSON.stringify(C.tbl),sc=JSON.stringify(C.scorers);A(d>=C.day&&d<Cal.match(C.season,C.week));A.equal(Cal.at(d).w,2);
      const b=Ucl.opp(C,M.o.id);A(Math.abs(X.teamOvr(b)-(C.teams.some(t=>t.id===b.id)?X.teamOvr(b):M.o.o))<=3,'ระดับคู่แข่ง '+X.teamOvr(b)+' '+M.o.o);A.equal(b.xi.length,11);
      const role=o.role||Ucl.role(C),a=Car.lineup(C,Car.team(C),role!=='out'),r=Car.sim(C,a,b,role);if(o.win){r.gf=3;r.ga=0;}Ucl.finish(C,r);n++;
      A.equal(C.stat.ap,c0);A.equal(JSON.stringify(C.tbl),tb);A.equal(JSON.stringify(C.scorers),sc);A.equal(C.stage,'week');A.equal(C.day,d+1);A(C.m.money>=money);A.equal(typeof r.u.done,'boolean');if(o.each)o.each(C,r);continue}
    if(C.stage==='nat'){Car.skipNat(C);continue}if(C.stage==='offers'){if(o.offers&&o.offers(C))continue;Car.decline(C);C.stage='week';continue}if(C.stage==='event'){Car.answer(C,0);continue}
    for(let i=0;i<2&&C.acts>0;i++)Car.act(C,'rest');const r=Car.role(C),x=Car.next(C);Car.finishWeek(C,Car.sim(C,Car.lineup(C,Car.team(C),r!=='out'),x.opp,r));bracket(C)}
  A(C.ucl.champ&&C.ucl.T[C.ucl.champ]);A.equal(C.ucl.R.length,5);bracket(C);return n}
// ฤดูกาลแรก: 4 ทีม OVR สูงสุดของแต่ละลีก
{const C=mk('EN',0);A(Ucl.inIt(C));const top=C.teams.filter(t=>t.div===1).sort((a,b)=>X.teamOvr(b)-X.teamOvr(a)).slice(0,4).map(t=>X.teamOvr(t));A.deepEqual(Object.values(C.ucl.T).filter(t=>t.land==='EN').map(t=>t.o).sort(),top.sort());
 // ชนะรวดถึงแชมป์
 const cap=season(C,{win:1}),direct=C.ucl.R[0].t.every(t=>t.a!==C.club&&t.b!==C.club);A.equal(cap,direct?7:8);A.equal(C.ucl.champ,C.club);A(C.trophies.some(t=>t.x.includes(X.UCLN)));A.equal(C.uh.w,1);A(C.uh.ap>0&&C.tot.ap===C.stat.ap+C.uh.ap);{const L=C.m.led,x=Object.entries(L).reduce((a,[k,v])=>a+(v>0&&k!=='ucl'?v:0),0);A(L.ucl>0&&L.ucl<x*.6,'รายได้แชมป์ '+L.ucl+'/'+x);console.log('ปีที่ได้แชมป์ รายได้ถ้วยเทียบรายรับอื่น',(L.ucl/x*100).toFixed(0)+'%')}
 // สิทธิ์ฤดูกาลถัดไปมาจากตารางจริง
 const ids=Array.from(C.uq.ids);A.equal(ids.length,4);Car.nextSeason(C);A.deepEqual(Object.values(C.ucl.T).filter(t=>t.land==='EN').map(t=>t.id).sort(),ids.sort());A.equal(C.ucl.champ,null)}
// ทีมที่ไม่ได้สิทธิ์ และลีกนอกยุโรป: ไม่มีนัดถ้วย แต่สายเดินครบ
for(const[l,i]of[['EN',14],['TH',3],['JP',2]]){const C=mk(l,i);A(!Ucl.inIt(C));A.equal(season(C),0);A.equal(!!C.uq,l==='EN')}
// ตกรอบแล้วไม่มีนัดต่อ
{let ok=0;for(let k=0;k<12&&!ok;k++){const C=mk('ES',3);season(C,{each:(C,r)=>{if(r.u.done&&!r.u.adv){A(Ucl.out(C)&&!Ucl.mine(C));ok++}}})}A(ok)}
// บาดเจ็บและใบแดง: พักเฉพาะนัดถ้วย ไม่กระทบโทษแบนของลีก
{const C=mk('IT',0);let k=0;while(C.stage!=='ucl'){A(k++<200);if(C.stage==='nat')Car.skipNat(C);else if(C.stage==='event')Car.answer(C,0);else if(C.stage==='offers'){Car.decline(C);C.stage='week'}else{const x=Car.next(C);C.m.energy=90;Car.finishWeek(C,Car.sim(C,Car.lineup(C,Car.team(C),true),x.opp,'start'));C.m.injTo=0}}
 A.notEqual(Ucl.role(C),'out');const M=Ucl.mine(C);C.m.injTo=Ucl.date(C,M.k,M.leg)+3;A.equal(Ucl.role(C),'out');A(Ucl.why(C).length>5);C.m.injTo=0;C.m.ban=1;A.notEqual(Ucl.role(C),'out');
 const r=Car.sim(C,Car.lineup(C,Car.team(C),true),Ucl.opp(C,M.o.id),'start');r.red=true;r.gf=5;r.ga=0;r.me.inj=null;Ucl.finish(C,r);A.equal(C.m.ban,1);A.equal(C.ucl.ban,1)}
// ย้ายทีมกลางฤดูกาล: ไปทีมที่ยังอยู่ในถ้วยได้เล่นต่อ ไปทีมนอกถ้วยไม่ได้เล่น
for(const to of['in','out']){let hit=0;for(let k=0;k<25&&!hit;k++){const C=mk('EN',12,80);season(C,{offers:C=>{const u=C.ucl,al=Ucl.cur(C).t.flatMap(t=>[t.a,t.b]),id=to==='in'?al.find(i=>u.T[i].land!=='EN'):'de13',l=X.World.landOf(id);Car.move(C,{id,land:l,wage:5000,years:2,trust:60});C.stage='week';A.equal(!!Ucl.mine(C),to==='in');hit=to==='in'?1:2;return true}});if(hit)A.equal(C.uq.l,C.land)}A(hit,to)}
// เซฟเก่าไม่มีถ้วย: เล่นต่อได้และเริ่มมีฤดูกาลถัดไป
{const C=mk('FR',0);delete C.ucl;let g=0;while(C.stage!=='season'){A(g++<300);if(C.stage==='nat')Car.skipNat(C);else if(C.stage==='event')Car.answer(C,0);else if(C.stage==='offers'){Car.decline(C);C.stage='week'}else{A.notEqual(C.stage,'ucl');const x=Car.next(C);Car.finishWeek(C,Car.sim(C,Car.lineup(C,Car.team(C),true),x.opp,'start'))}}Car.nextSeason(C);A(Ucl.on(C))}
// ภาพข่าวและชนิดข่าว
A(X.NEWS_T.ucl&&X.LED.ucl);
// เล่นยาว: ไม่ค้าง เซฟไม่บวม และเงินจากถ้วยไม่ทำให้เฟ้อ
{const N=+process.argv[2]||15,C=mk('EN',1,70);let cup=0,all=0,games=0,t0=Date.now(),big=0;for(let s=0;s<N;s++){games+=season(C);const L=C.m.led||{};cup+=L.ucl||0;all+=Object.entries(L).reduce((a,[k,v])=>a+(v>0&&k!=='ucl'?v:0),0);big=Math.max(big,JSON.stringify(C.ucl).length);if(Car.mustSign(C)){if(C.renew)Car.renew(C,C.renew);else if(C.offers[0])Car.move(C,C.offers[0])}Car.nextSeason(C)}
 A(big<14000,'ข้อมูลถ้วย '+big);A(cup<all*.45,'รายได้ถ้วย '+cup+'/'+all);console.log('PASS ucl',N,'ฤดูกาล นัดถ้วย',games,'รายได้ถ้วยเทียบรายรับอื่น',(cup/all*100).toFixed(1)+'%','ข้อมูลถ้วย',(big/1024).toFixed(1)+'KB เซฟ',(JSON.stringify(C).length/1024).toFixed(0)+'KB',((Date.now()-t0)/N|0)+'ms/ฤดูกาล')}
