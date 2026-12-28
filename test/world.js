// ลีกต่างประเทศ: ข้อมูลครบ และอาชีพข้ามประเทศไม่พังจนแขวนสตั๊ด   node test/world.js [ประเทศ...]
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Car,Ucl,World,LEAGUES,LANDS,NATS,baseTeams,bodyOf,ovr,teamOvr,genPlayer,genTeam,coachOf,captainOf,natRow,WEEKS,hash');
const {Car,World,LEAGUES,LANDS}=X,cp=o=>JSON.parse(JSON.stringify(o)),f=v=>v.toFixed(1);
// ---------- ข้อมูล ----------
A.equal(LANDS.length,11);const ids=new Set(),nm=new Set(),sh=new Set();
// นักเตะไทยเดิมต้องไม่เปลี่ยนแม้แต่ค่าเดียว (ค่าอ้างอิงจากก่อนเพิ่มลีก)
A.equal(X.hash(JSON.stringify(X.baseTeams().map(t=>({t,b:t.players.map(X.bodyOf)})))),1258620564);
for(const k of LANDS){A.equal(X.natRow(k)[0],k);const T=k==='TH'?X.baseTeams():World.base(k),L=LEAGUES[k].lv;A.equal(T.length,20);
  for(const d of[1,2])A.equal(T.filter(t=>t.div===d).length,10);let loc=0,all=0;
  for(const t of T){A(!ids.has(t.id)&&!nm.has(t.name)&&!sh.has(t.short),'ซ้ำ '+t.name+' '+t.short);ids.add(t.id);nm.add(t.name);sh.add(t.short);A.equal(t.short.length,3);A(/^#[0-9a-f]{6}$/.test(t.kit.c1)&&/^#[0-9a-f]{6}$/.test(t.kit.c2),t.name);A(['plain','half','hoops','stripes','sash','sleeves'].includes(t.kit.pat),t.name);
    A.equal(t.players.length,18);A.equal(new Set(t.xi).size,11);A(!t.xi.includes(null));const o=X.teamOvr(t),hi=t.div===1?L[0]:L[2],lo=t.div===1?L[1]:L[3];A(o>=lo-4&&o<=hi+5,t.name+' '+o);
    for(const p of t.players){all++;A(X.NATS.some(n=>n[0]===X.bodyOf(p).nat));A(p.name&&!p.name.includes('undefined'));if(X.bodyOf(p).nat===k)loc++}
    if(k!=='TH')A.equal(World.team(t.id),t)}
  if(k!=='TH'){A(loc/all>.55&&loc/all<.8,k+' '+loc/all);const c=JSON.stringify(T);World.cache={};A.equal(JSON.stringify(World.base(k)),c)}}
A.equal(World.team('t3'),undefined);A.equal(World.team('zz1'),undefined);
// ---------- อาชีพ ----------
const check=(C,w)=>{A.equal(C.teams.length,20,w);for(const d of[1,2])A.equal(Car.mates(C,d).length,10,w);A(Car.team(C),w);const me=C.teams.filter(t=>t.players.some(p=>p.id===C.meId));A(me.length===1&&me[0].id===C.club,w+' อยู่ผิดทีม');A(!(C.world||{})[Car.land(C)],w+' ลีกปัจจุบันซ้ำ');
  const s=new Set();for(const t of C.teams)for(const p of t.players){A(!s.has(p.id),w+' นักเตะซ้ำ');s.add(p.id)}for(const t of C.teams){A(t.players.length>=18,w);A(t.xi.every(i=>t.players.some(p=>p.id===i)),w)}};
const games=(C,n,w)=>{for(const t of C.teams)A.equal(C.tbl[t.id].p,n,w)};
function career(land,o,{want,agent,force,club}={}){
  const me={...X.genPlayer('ST',o),id:'x',num:9,age:17,nat:land},T=X.baseTeams(),src=land==='TH'?T:World.base(land),C=Car.create(T,(club||src[14]).id,me,null,land);if(agent)C.m.items.agent=1;const R={mv:0,off:0,far:0,st:0,wk:0,st1:0,wk1:0,kb:0,lands:new Set([land]),se:0};check(C,'เริ่ม');A.equal(Car.land(C),land);
  for(let g=0;g<4000&&C.stage!=='retired';g++){
    if(C.stage==='week'){let k=0;while(C.acts>0&&k++<5){const r=Car.act(C,C.m.energy<55?'rest':['t_sho','t_sho','t_pac','t_dri'][g%4]);if(r&&/ไม่ได้|เกินไป/.test(r))Car.act(C,'rest')}
      const role=Car.role(C),n=Car.next(C);R.wk++;if(role==='start')R.st++;if(C.season===1){R.wk1++;if(role==='start')R.st1++}Car.finishWeek(C,Car.sim(C,Car.lineup(C,Car.team(C),role!=='out'),n.opp,role));if(C.stage!=='season')games(C,C.week-1,'ตาราง')}
    else if(C.stage==='event')Car.answer(C,g%2);
    else if(C.stage==='ucl'){const r=X.Ucl.role(C);X.Ucl.finish(C,Car.sim(C,Car.lineup(C,Car.team(C),r!=='out'),X.Ucl.opp(C,X.Ucl.mine(C).o.id),r));check(C,'ถ้วยยุโรป')}
    else if(C.stage==='nat'){const a=Car.natTeam(C);A.equal(new Set(a.players.map(p=>p.id)).size,a.players.length);A(a.players.some(p=>p.id===C.meId));Car.finishNat(C,Car.sim(C,a,Car.natOpp(C.nat,C),'start'));check(C,'ทีมชาติ')}
    else if(C.stage==='offers'||C.stage==='season'){const S=C.stage==='season';if(S){R.se++;games(C,18,'จบฤดูกาล')}if(want)C.want=want;R.off+=C.offers.length;const far=C.offers.filter(x=>x.land&&x.land!==Car.land(C));R.far+=far.length;
      for(const x of C.offers){const t=Car.offTeam(C,x);A(t&&t.id===x.id&&x.wage>0);if(!Car.mustSign(C)&&!x.q)A(Car.fit(C,t))}
      let x=force?(C.offers=[Car.offer(C,(l=>l[R.mv*7%20])(Car.league(C,force[R.mv%force.length]).filter(t=>t.id!==C.club)),force[R.mv%force.length])])[0]:far[0]||(X.teamOvr(Car.offTeam(C,C.offers[0]||{id:C.club}))>X.teamOvr(Car.team(C))+2?C.offers[0]:null);
      if(x&&x.land===Car.land(C)&&force)x=C.offers[0];
      if(x){const old=Car.land(C),wk=C.week;Car.move(C,x);R.mv++;R.lands.add(Car.land(C));A.equal(C.club,x.id);A.equal(Car.land(C),x.land);if(x.land!==old){A(C.world[old].k&&C.world[old].teams.length===20);A(!C.world[old].teams.some(t=>t.players.some(p=>p.id===C.meId)));if(!S){A.equal(C.week,wk);games(C,wk-1,'ย้ายกลางฤดูกาล');A(!C.scorers[C.meId])}}check(C,'หลังย้าย')}
      else if(Car.mustSign(C)){if(C.renew)Car.renew(C,C.renew);else{Car.move(C,C.offers[0]);R.mv++}}
      R.kb=Math.max(R.kb,JSON.stringify(C).length/1024);
      if(S){A(!Car.mustSign(C));if(Car.me(C).age>=35)Car.retire(C);else{Car.nextSeason(C);check(C,'ฤดูกาลใหม่');for(const k in C.world)A(C.world[k].k,'เก็บลีกเกิน')}}else{Car.decline(C);C.stage='week'}}}
  A.equal(C.stage,'retired');A(C.hist.every(h=>LEAGUES[h.land]));R.C=C;return R}
const only=process.argv.slice(2),run=only.length?only:LANDS;
for(const k of run){const N=6;let s={st1:0,wk1:0,off:0,far:0,se:0,mv:0,kb:0,ov:0},L=0;for(let i=0;i<N;i++){const r=career(k,60);for(const q in s)if(q in r)s[q]=q==='kb'?Math.max(s.kb,r.kb):s[q]+r[q];s.ov+=Math.max(...r.C.hist.map(h=>h.ovr));L+=r.lands.size}
  const e=career(k,60,{want:k==='EN'?'ES':'EN',agent:1});console.log(k,'ตัวจริงปีแรก%',f(s.st1/s.wk1*100),'ข้อเสนอ/ฤดูกาล',f(s.off/s.se),'ต่างประเทศ',f(s.far/s.se),'ลีกที่เคยเล่น',f(L/N),'OVR สูงสุด',f(s.ov/N),'เซฟ KB',f(s.kb),'| ตั้งเป้า:',[...e.lands].join('>'))}
// บังคับย้ายไปทุกลีกและวนกลับ: เซฟใหญ่สุด, ทีมที่สร้างเองเริ่มต่างประเทศ
if(!only.length||only.includes('TH')){const r=career('TH',80,{force:['JP','EN','TH','ES','IT','DE','FR','US','BR','SA','TR','TH']});A(r.mv>=20);A.equal(Object.keys(r.C.world).length+1,11);A(r.kb*3<4600,'เซฟใหญ่เกิน '+r.kb);
  for(const k of LANDS){const T=k===Car.land(r.C)?r.C.teams:r.C.world[k].teams;for(const d of[1,2]){const o=T.filter(t=>t.div===d).reduce((s,t)=>s+X.teamOvr(t),0)/10,L=LEAGUES[k].lv,m=d===1?(L[0]+L[1])/2:(L[2]+L[3])/2;if(Math.abs(o-m)>7)console.log('  ระดับเลื่อน',k,d,f(o),'จาก',f(m))}}
  console.log('วนทุกลีก ย้าย',r.mv,'เซฟ KB',f(r.kb));
  const T=X.baseTeams(),u=X.genTeam('uptest1',['ทีมฉัน','NEW','#e23b3b','#ffffff','plain'],0,68,Math.random);T.push(u);const C=Car.create(T,u.id,{...X.genPlayer('ST',60),age:17},null,'IT');check(C,'ทีมของฉัน');A.equal(Car.team(C).div,2);A.equal(C.world.TH.teams.length,20);A(!C.world.TH.teams.some(t=>t.id===u.id));
  // เซฟเก่าก่อนมีลีกต่างประเทศ
  const O=cp(Car.create(X.baseTeams(),'t14',{...X.genPlayer('ST',75),age:20}));delete O.land;delete O.world;delete O.want;A.equal(Car.land(O),'TH');Car.finishWeek(O,{gf:1,ga:0});O.stage='week';Car.natTeam(O);const off=Car.offer(O,Car.team(O,'t3'));delete off.land;A.equal(Car.offTeam(O,off).id,'t3');Car.move(O,Car.offer(O,Car.league(O,'JP')[12],'JP'));check(O,'เซฟเก่าย้าย');A.equal(Car.land(O),'JP');
  // เป็นนักเตะที่มีอยู่ในลีกต่างประเทศ
  const p=World.base('BR')[2].players[9],E=Car.create(X.baseTeams(),'br2',null,p.id,'BR');check(E,'นักเตะเดิม');A.equal(Car.me(E).nat,p.nat);Car.move(E,Car.offer(E,Car.league(E,'TH')[3],'TH'));check(E,'นักเตะเดิมย้ายไปไทย');Car.move(E,Car.offer(E,Car.league(E,'BR')[3],'BR'));check(E,'กลับบราซิล')}
console.log('PASS world');
