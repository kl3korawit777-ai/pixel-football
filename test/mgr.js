// โหมดผู้จัดการ: จำลองหลายฤดูกาลหลายลีก ตรวจเงิน จำนวนคน ตลาด อะคาเดมี บอร์ด และเซฟ   node test/mgr.js [ฤดูกาล]
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Mgr,Car,Ucl,World,Cal,baseTeams,teamOvr,ovr,LANDS,FORMS,STYLE_KEYS,byId,M_MIN,M_MAX,WEEKS,M_LED,clone,Match,teamPower,simScore,hash,seeded');
const{Mgr,Car,Ucl}=X,N=+process.argv[2]||15,mk=(land,i,style='bal')=>{const T=X.baseTeams();return Mgr.create(T,land==='TH'?'t'+i:land.toLowerCase()+i,land,{name:'ผู้จัดการ ทดสอบ',look:null,style})};
const J=x=>JSON.stringify(x);
function sane(C,w){
  const t=Mgr.team(C),ids=C.teams.flatMap(t=>t.players.map(p=>p.id)).concat(C.free.map(p=>p.id),C.ac.kids.map(p=>p.id));A.equal(new Set(ids).size,ids.length,w+' นักเตะซ้ำ');
  for(const q of C.teams){A(q.players.length>=X.M_MIN&&q.players.length<=X.M_MAX,w+' '+q.name+' มี '+q.players.length);A.equal(new Set(q.xi).size,11,w);A(q.xi.every(i=>X.byId(q,i)),w+' ตัวจริงหาย');A(q.players.some(p=>p.pos==='GK'),w+' ไม่มีผู้รักษาประตู')}
  for(const p of t.players){const s=C.sq[p.id];A(s,w+' ไม่มีสัญญา');for(const k of['w','rel','en','u'])A(Number.isFinite(s[k]),w+k);A(s.rel>=0&&s.rel<=100&&s.en>=0&&s.en<=100);A(X.ovr(p)<=97)}A.equal(Object.keys(C.sq).length,t.players.length,w);
  for(const k of['bank','tb','wb'])A(Number.isFinite(C.fin[k])&&C.fin[k]>=0,w+' '+k+' '+C.fin[k]);A(C.fin.tb<=C.fin.bank+1,w);A(C.ac.kids.length<=10&&C.ac.kids.every(p=>p.age<20))}
// เล่นหนึ่งนัด (ลีกหรือถ้วย) แบบจำลอง
function step(C){if(C.stage==='ucl'){const M=Ucl.mine(C),l=Mgr.lineup(C);Mgr.finishUcl(C,Mgr.sim(C,l.t,Ucl.opp(C,M.o.id),M.fin?0:M.home?1:-1))}else{const n=Car.next(C),l=Mgr.lineup(C);Mgr.finish(C,Mgr.sim(C,l.t,n.opp,n.home?1:-1))}}
// ผู้จัดการธรรมดา: ต่อสัญญา ซื้อเมื่อมีเงิน ดึงเด็ก ขายคนที่ล้น
function run(C,o={}){
  const t=Mgr.team(C);for(const p of t.players.slice()){const s=C.sq[p.id];if(s&&s.u===C.season&&C.week<3&&t.players.length<=24&&!Mgr.startRenew(C,p.id)){let n=0;while(C.neg.st==='wage'&&n++<4){Mgr.setOff(C,'w',C.neg.want.w*1.01);Mgr.setOff(C,'r',C.neg.want.r);if(Mgr.offerDeal(C).length>4)break}}}
  C.neg=null;for(const p of C.ac.kids.slice())if(p.age>=17&&X.ovr(p)>=X.teamOvr(t)-9)Mgr.promote(C,p.id);
  for(const f of C.off.slice())if(t.players.length>19)Mgr.answer(C,f.id,'yes');
  if(Mgr.open(C)&&t.players.length<23){const o0=X.teamOvr(t),L=C.teams.filter(x=>x.id!==C.club).flatMap(x=>x.players.map(p=>[p,x])).filter(([p,x])=>p.age<29&&X.ovr(p)>o0&&!Mgr.buyErr(C,p.id)).sort((a,b)=>X.ovr(b[0])-X.ovr(a[0]));
    for(const[p]of L.slice(0,40)){const f=Mgr.find(C,p.id);if(Mgr.ask(C,f)>C.fin.tb)continue;if(Mgr.startBuy(C,p.id))continue;A.equal(Mgr.bid(C,C.neg.ask),'ok');let n=0;while(C.neg.st==='wage'&&n++<4){Mgr.setOff(C,'w',C.neg.want.w*1.01);Mgr.setOff(C,'r',C.neg.want.r);if(Mgr.offerDeal(C).length>4)break}if(C.neg.st==='done')o.buy=(o.buy||0)+1;C.neg=null;break}}
  C.neg=null}
if(require.main===module){
  // กติกา: ตลาดปิด อายุไม่ถึง แผนไม่ถูกทับ ผลความสัมพันธ์จำกัด และเตือนก่อนปลด
  {const C=mk('TH',4),t=Mgr.team(C),x=C.teams.find(q=>q.id!==C.club&&Math.abs(X.teamOvr(q)-X.teamOvr(t))<8),p=x.players.find(p=>Mgr.gapOk(C,p));A.equal(Mgr.buyErr(C,p.id),'');C.week=4;A(/ปิด/.test(Mgr.startBuy(C,p.id)));A.equal(C.neg,null);C.week=10;A.equal(Mgr.buyErr(C,p.id),'');C.week=11;A(/ปิด/.test(Mgr.buyErr(C,p.id)));C.week=1;
   const k=C.ac.kids[0];k.age=16;A(!Mgr.promote(C,k.id));A(!C.sq[k.id]);k.age=17;while(t.players.length>=X.M_MAX)Mgr.drop(C,t.players[t.players.length-1].id);A(Mgr.promote(C,k.id));
   Mgr.swap(C,t.xi[9],t.players.find(p=>!t.xi.includes(p.id)).id);Mgr.swap(C,t.xi[2],t.xi[8]);Mgr.setForm(C,'3-5-2' in X.FORMS?'3-5-2':Object.keys(X.FORMS)[1]);t.style='cnt';const s=J([t.form,t.style,t.xi]);C.bd.tr=90;let g=0;while(C.stage!=='season'&&g++<60){C.bd.tr=90;step(C);if(C.stage!=='season')A.equal(J([t.form,t.style,t.xi]),s,'แผนถูกทับ')}
   {const G=mk('TH',6),t=Mgr.team(G),L=t.players.filter(p=>p.pos==='GK');while(t.players.length<22)Mgr.add(G,Mgr.kid(G),3,1e6,3);t.players.filter(p=>p.pos==='GK'&&p!==L[0]).forEach(p=>Mgr.drop(G,p.id));while(t.players.length<20)Mgr.add(G,{...Mgr.kid(G),pos:'ST'},3,1e6,3);A(/ผู้รักษาประตู/.test(Mgr.release(G,L[0].id)),'ขายผู้รักษาประตูคนสุดท้าย')}
   // ย้ายลีกไปกลับ ปล่อยตัวและดึงคนข้ามลีก ต้องไม่มีนักเตะซ้ำ
   {const G=mk('TH',3);for(let i=0;i<14;i++){G.fin.bank=1e12;const t=Mgr.team(G),q=t.players[t.players.length-1];if(t.players.length<22)Mgr.add(G,Mgr.kid(G),G.season+2,1e6,3);if(q.pos!=='GK')Mgr.release(G,q.id);
     const l=G.land==='JP'?'EN':'JP',f=X.clone(Mgr.world(G,l)[i%20].players.slice(-1)[0]);Mgr.leave(G,f.id);Mgr.add(G,f,G.season+2,1e6,3);A(!Mgr.world(G,l).some(t=>X.byId(t,f.id)),'คนที่ซื้อแล้วยังอยู่ทีมเดิม');sane(G,'ก่อนย้ายลีก '+i);
     const to=['JP','TH','EN'][i%3];if(to===G.land)continue;const T=Mgr.world(G,to)[i%20];G.stage='jobs';G.jobs=[{id:T.id,land:to,n:T.name,div:T.div,o:70}];if(G.week>=16){G.week=1}Mgr.takeJob(G,0);sane(G,'หลังย้ายลีก '+i);G.stage='week'}}
   const D=mk('EN',5),o=r=>{for(const id in D.sq){D.sq[id].rel=r;D.sq[id].en=95}return X.teamOvr(Mgr.lineup(D).t)},b=o(55);A(Math.abs(o(100)-b)<=2.01&&Math.abs(o(0)-b)<=2.01);A(o(100)>o(0));
   const E=mk('TH',2);E.week=6;E.bd.tr=20;A(!Mgr.review(E));A.equal(E.bd.warn,3);E.bd.tr=15;A(!Mgr.review(E));A(!Mgr.review(E));A(Mgr.review(E));A.equal(E.stage,'jobs');A(E.jobs.length>=2&&E.jobs.every(j=>j.o<X.teamOvr(Mgr.team(E))))}
  let ss=0,sk=0,size=0,buys={buy:0};const rows=[];
  for(const[land,i]of[['TH',0],['TH',16],['EN',3],['JP',12],['ES',1],['SA',8]]){
    const C=mk(land,i);C.as.tac=1;C.as.sc=1;Mgr.hire(C,C.pool[0].id);const w0=C.fin.bank/Mgr.R(C);let g=0;
    while(C.hist.filter(h=>!h.end).length<N&&g++<900){const w=land+i+' ฤดูกาล '+C.season+' นัด '+C.week;sane(C,w);if(C.stage==='jobs'){sk++;A(C.jobs.length>=2,'งานหลังถูกปลด');A(C.jobs.every(j=>j.id!==C.club));A(Mgr.takeJob(C,0));continue}
      if(C.stage==='season'){ss++;size=Math.max(size,J(C).length);if(C.sum.must){A(C.jobs.length>=2);A(!Mgr.nextSeason(C));Mgr.takeJob(C,0)}else if(C.jobs.length&&C.season%3===0)Mgr.takeJob(C,0);else Mgr.nextSeason(C);continue}
      if(C.stage==='week')run(C,buys);step(C)}
    const f=C.fin.hist.slice(-1)[0];rows.push(`${land}${i} -> ${Mgr.team(C).name} ovr ${X.teamOvr(Mgr.team(C))} rep ${C.rep.toFixed(0)} bank/R ${w0.toFixed(2)}→${(C.fin.bank/Mgr.R(C)).toFixed(2)} inc/exp ${(f.inc/f.exp).toFixed(2)} ชื่อเสียง ${C.mg.rep.toFixed(0)} แชมป์ ${C.trophies.length} rank ${C.hist.map(h=>h.end?'x':h.div+'.'+h.rank).join(' ')}`);A(C.fin.bank/Mgr.R(C)<4,'เงินเฟ้อ '+rows.slice(-1));
    const S=J(Mgr.upgrade(JSON.parse(J(C))));A.equal(S,J(C),'เซฟไปกลับ')}
  rows.forEach(r=>console.log(r));console.log('ฤดูกาล',ss,'ถูกปลด',sk,'ซื้อ',buys.buy,'เซฟใหญ่สุด',(size/1024).toFixed(0),'KB');A(size<250*1024);
}
module.exports={X,mk,sane,step,run};
