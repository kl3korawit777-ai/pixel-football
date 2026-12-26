// ข่าวรายวัน: ครบ 7 วัน ข้อเท็จจริงตรงกับผลแข่งและตาราง และไม่ทำให้เซฟโต   node test/news.js
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Car,Quest,News,NEWS_T,World,LANDS,baseTeams,genPlayer,teamOvr');
const {Car,Quest,News}=X;let n=0;const seen=new Set();
for(const land of['TH','EN','JP','BR']){const src=land==='TH'?X.baseTeams():X.World.base(land),C=Car.create(X.baseTeams(),src[12].id,{...X.genPlayer(land==='JP'?'GK':'ST',66),age:18,num:9,name:'ทดสอบ'},null,land);let last=null;Quest.follow(C,src[3].id);
 for(let g=0;g<900&&C.season<6;g++){
  const e=News.cur(C);A(e.d.length===7&&e.d.every(d=>d.length>0),'วันว่าง');A(C.daily.length<=4);for(const d of e.d)for(const[t,x]of d){n++;seen.add(t);A(X.NEWS_T[t],t);A(x.length>8&&!/undefined|NaN|null|\[object/.test(x),x)}
  if(C.stage==='week'){
   A.equal(News.key(e),C.season*100+C.week);const T=Car.table(C,Car.team(C).div),mon=e.d[0].map(x=>x[1]).join('|'),tue=e.d[1].map(x=>x[1]).join('|');
   if(last){A(mon.includes(last.gf+'-'+last.ga)&&mon.includes(last.opp),mon);A(tue.includes(T[0].t.name+' นำ')&&tue.includes(T[0].pts+' แต้ม'),tue);for(const[t,x]of e.d[1]){const m=/^(.+) (\d+)-(\d+) (.+)$/.exec(x);if(m)A(C.last.some(q=>Car.team(C,q[0]).name===m[1]&&q[2]===+m[2]&&q[3]===+m[3]&&Car.team(C,q[1]).name===m[4]),x)}}
   A(e.d[5][0][1].includes(Car.next(C).opp.name));A(News.fresh(C));News.read(C);A(!News.fresh(C));
   const o=Car.next(C).opp,r=Car.role(C),R=Car.sim(C,Car.lineup(C,Car.team(C),r!=='out'),o,r);last={gf:R.gf,ga:R.ga,opp:o.name};Car.finishWeek(C,R)}
  else if(C.stage==='event')Car.answer(C,0);else if(C.stage==='nat'){Car.finishNat(C,Car.sim(C,Car.natTeam(C),Car.natOpp(C.nat),'start'));A.equal(News.cur(C).d[6][0][0],'nat');A(News.fresh(C))}
  else if(C.stage==='offers'){if(C.offers[0]&&g%2){Car.move(C,C.offers[0]);A.equal(News.cur(C).d[3][0][0],'move')}Car.decline(C);C.stage='week';News.week(C);last=null}
  else if(C.stage==='season'){if(Car.mustSign(C)){if(C.renew)Car.renew(C,C.renew);else Car.move(C,C.offers[0])}const h=C.sum.champ,same=Car.land(C)===C.sum.land;Car.nextSeason(C);last=null;if(same)A(News.cur(C).d[0].some(x=>x[1].includes(h)))}}
 A(JSON.stringify(C.daily).length<24000,'ข่าวใหญ่ '+JSON.stringify(C.daily).length)}
for(const k of['match','lg','top','quest','move','pre','fan'])A(seen.has(k),k);console.log('PASS news',n,'ข่าว ชนิด',[...seen].join(' '));
