// ข่าวรายวัน: มีทุกวันจนถึงวันนี้ ไม่มีของวันอนาคต ข้อเท็จจริงตรงกับผลแข่งและตาราง และไม่ทำให้เซฟโต   node test/news.js
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Cal,Car,Ucl,Quest,News,NEWS_T,PICS,World,LANDS,baseTeams,genPlayer,teamOvr');
const {Cal,Car,Quest,News}=X;let n=0,big=0,dup=0;const seen=new Set(),pics=new Set();
for(const land of['TH','EN','JP','BR']){const src=land==='TH'?X.baseTeams():X.World.base(land),C=Car.create(X.baseTeams(),src[12].id,{...X.genPlayer(land==='JP'?'GK':'ST',66),age:18,num:9,name:'ทดสอบ'},null,land);let last=null;Quest.follow(C,src[3].id);
 for(let g=0;g<900&&C.season<6;g++){
  if(C.stage==='week'){for(let i=0;i<g%3;i++)Car.act(C,['t_sho','rest','coach'][(g+i)%3]);
   const L=News.list(C),e=News.cur(C);A.equal(L[L.length-1].day,C.day,'ฉบับล่าสุดต้องเป็นวันนี้');A(L.every(x=>x.day<=C.day));A(C.daily.length<=4);A.equal(e.f+e.d.length-1,C.day);A(e.d.every(d=>d.length>=2&&d.length<=4),'วันว่าง');
   for(let i=1;i<L.length;i++)A(L[i].day>L[i-1].day);const heads=e.d.map(d=>d[0][1]);dup+=heads.length-new Set(heads).size;
   for(const x of L)for(const[t,h,b,p]of x.l){n++;seen.add(t);A(X.NEWS_T[t],t);const k=p.split('|')[0];pics.add(k);A(X.PICS[k],p);A(h.length>8&&!/undefined|NaN|null|\[object|  /.test(h+' '+b),h+' / '+b);A((b+h).length<330,h+b)}
   if(last){const T=Car.table(C,Car.team(C).div),sun=e.d[0].map(x=>x[1]+x[2]).join('|');A(sun.includes(last.gf+'-'+last.ga)&&sun.includes(last.opp),sun);
    for(const d of e.d)for(const[t,h]of d){const m=t==='lg'&&/^(.+) (\d+)-(\d+) (.+)$/.exec(h);if(m)A(C.last.some(q=>Car.team(C,q[0]).name===m[1]&&q[2]===+m[2]&&q[3]===+m[3]&&Car.team(C,q[1]).name===m[4]),h);if(/นำจ่าฝูง/.test(h))A(h.startsWith(T[0].t.name),h)}}
   A(News.fresh(C));News.read(C);A(!News.fresh(C));big=Math.max(big,JSON.stringify(C.daily).length);
   const o=Car.next(C).opp,r=Car.role(C),R=Car.sim(C,Car.lineup(C,Car.team(C),r!=='out'),o,r);last={gf:R.gf,ga:R.ga,opp:o.name};Car.finishWeek(C,R);const f=News.cur(C);if(C.stage==='week')A(C.daily[1].d[C.daily[1].d.length-1][0][1].includes(o.name),'วันแข่ง')}
  else if(C.stage==='ucl'){const r=X.Ucl.role(C);X.Ucl.finish(C,Car.sim(C,Car.lineup(C,Car.team(C),r!=='out'),X.Ucl.opp(C,X.Ucl.mine(C).o.id),r));A(News.list(C).pop().l.some(x=>x[0]==='ucl'))}
  else if(C.stage==='event')Car.answer(C,0);else if(C.stage==='nat'){Car.finishNat(C,Car.sim(C,Car.natTeam(C),Car.natOpp(C.nat,C),'start'));A(News.list(C).pop().l.some(x=>x[0]==='nat'));A(News.fresh(C))}
  else if(C.stage==='offers'){A.equal(C.day,Cal.jan(C.season));if(C.offers[0]&&g%2){News.read(C);Car.move(C,C.offers[0]);A.equal(News.list(C).pop().l[0][0],'move');A(News.fresh(C));last=null}Car.decline(C);C.stage='week'}
  else if(C.stage==='season'){if(Car.mustSign(C)){if(C.renew)Car.renew(C,C.renew);else Car.move(C,C.offers[0])}const h=C.sum.champ,same=Car.land(C)===C.sum.land;Car.nextSeason(C);last=null;if(same)A(News.cur(C).d[0].some(x=>x[1].includes(h)))}}}
A(big<60000,'ข่าวใหญ่ '+big);A(dup<n*.004,'พาดหัวใหญ่ซ้ำ '+dup);
for(const k of['match','lg','top','quest','move','pre','fan','rumor','world','mate','train','coach','body'])A(seen.has(k),k);console.log('PASS news',n,'ข่าว ใหญ่สุด',big,'ซ้ำ',dup,'ภาพ',[...pics].join(' '));
