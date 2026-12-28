// เวอร์ชัน 17: สกอร์ไม่เฟ้อ ลีกพัฒนาตามผู้เล่น แขวนสตั๊ด และดาวเท้า
const A=require('assert');
const X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Match,Car,baseTeams,ovr,teamOvr,genPlayer,clone,SQUAD,feetOf,okFoot,simScore,DIFF,TEAMAI,LANDS');const{Car}=X,T=X.baseTeams();
const avg=l=>l.reduce((a,b)=>a+b,0)/l.length;
// ---------- ขั้นความเข้ม ----------
{const m=new X.Match({teams:X.clone([T[4],T[5]]),human:0,lock:T[4].xi[9],mins:6,diff:()=>1}),foe=m.pl.find(p=>p.t===1),me=m.pl.find(p=>p.t===0),base=m.sty[1];const st=(n,g=0)=>{m.score=[n,0];m.ctrl.s.g=g;m.surge();return m.sg};
 for(const n of[0,1,2])A.equal(st(n),0);A.equal(m.ai(foe),X.DIFF[1]);A.deepEqual([3,4,5,6,9].map(n=>st(n)),[1,2,3,4,4]);A.equal(st(3,3),2);A(m.shadowOf()&&m.shadowOf().t===1);
 A(m.ai(foe).gk>X.DIFF[1].gk&&m.ai(foe).react<X.DIFF[1].react&&m.sty[1].dn<base.dn&&m.sty[1].mk>base.mk);A.equal(m.ai(me),X.TEAMAI,'ทีมเราไม่ได้บัฟ');m.score=[0,9];m.ctrl.s.g=0;m.surge();A.equal(m.sg,0,'คู่แข่งนำไม่เข้มขึ้น')}
{const n=20000;let h=0,s=0;for(let i=0;i<n;i++){const[a]=X.simScore(86,70);s+=a;if(a>4)h++}console.log('จำลองทีมเก่งกว่า 16: เฉลี่ย',(s/n).toFixed(2),'เกิน 4 ลูก',(h/n*100).toFixed(1)+'%');A(h/n<.1&&s/n>2)}
// ---------- ลีกไล่ตาม ----------
const mk=(pos,o,age=20)=>Car.create(X.baseTeams(),'t14',{...X.genPlayer(pos,o),age,num:9,name:'x'});
{const C=mk('ST',90),oth=()=>C.teams.filter(t=>t.id!==C.club),own=X.teamOvr(Car.team(C)),d1=()=>oth().filter(t=>t.div===1).map(X.teamOvr),d2=()=>oth().filter(t=>t.div===2).map(X.teamOvr);
 for(let k=0;k<14;k++){const b=oth().map(t=>[t.div,X.teamOvr(t)]);Car.chase(C,C.teams);const a=oth().map(X.teamOvr);b.forEach(([d,v],i)=>{A(a[i]>=v&&a[i]<=v+3,'ขึ้นไม่เกิน 3');b.forEach(([e,w],j)=>{if(d===e&&v>w)A(a[i]>=a[j],'อันดับกลับหัว')})})}
 const o=X.ovr(Car.me(C));console.log('ไล่ตาม OVR',o,'ดิวิชัน 1',avg(d1()).toFixed(1),'ดิวิชัน 2',avg(d2()).toFixed(1));A(Math.abs(avg(d1())-(o-4))<2&&Math.abs(avg(d2())-(o-10))<2);A.equal(X.teamOvr(Car.team(C)),own,'ทีมเราไม่ได้บัฟ');
 const w=mk('ST',55),v=w.teams.map(X.teamOvr);Car.chase(w,w.teams);A.deepEqual(w.teams.map(X.teamOvr),v,'ผู้เล่นยังไม่นำ ลีกไม่ขยับ')}
// ---------- 25 ฤดูกาล ----------
{const C=mk('CM',70,17);C.stage='season';let gone=0,ages={};const cnt=t=>JSON.stringify(t.players.filter(p=>p.id!=='me').map(p=>p.pos).sort()),sz=C.teams.map(cnt);
 for(let y=0;y<25;y++){const L=[],b=Car.lgAvg(C);Car.me(C).age++;Car.ageAll(C,L);const m=Car.lgAvg(C);Car.chase(C,C.teams);A(Car.lgAvg(C)-m<=3.01);C.season++;gone+=L.length;for(const g of L){A(g.age>=33&&g.age<=40);ages[g.age]=(ages[g.age]||0)+1}
  C.teams.forEach((t,i)=>{A.equal(cnt(t),sz[i],'ตำแหน่งครบ');A.equal(new Set(t.xi).size,11);for(const p of t.players)A(p.id==='me'||p.age<=39,'อายุ '+p.age)})}
 console.log('เลิกเล่น 25 ฤดูกาล',gone,JSON.stringify(ages),'อายุเฉลี่ย',avg(C.teams.flatMap(t=>t.players.map(p=>p.age))).toFixed(1),'เรา',Car.me(C).age,'OVR',X.ovr(Car.me(C)));A(Car.me(C).age===42&&Object.keys(ages).length>4)}
// ---------- ฤดูกาลอำลา ----------
const week=C=>{for(let g=0;g<200&&C.stage!=='season';g++){if(C.stage==='nat')Car.skipNat(C);else if(C.stage==='event'){C.ev=null;C.stage='week'}else if(C.stage==='offers'){Car.decline(C);C.stage='week'}else{const r=Car.role(C);Car.finishWeek(C,Car.sim(C,Car.lineup(C,Car.team(C),r!=='out'),Car.next(C).opp,r))}}};
{const y=mk('ST',75,22);A(!Car.sayBye(y),'ยังไม่ถึง 30');const C=mk('ST',80,33);A(Car.sayBye(C)&&C.bye===1);A(!Car.sayBye(C));A(C.nq.some(n=>/ประกาศแขวน/.test(n[1])));A(Car.unBye(C)&&!C.bye);A(!Car.unBye(C));week(C);A(!C.sum.last&&!C.farew);
 A(Array.isArray(C.sum.gone)&&C.sum.lg.length===2);A(Car.sayBye(C)&&C.bye===2);A(Car.canUnbye(C));if(Car.mustSign(C)){C.renew?Car.renew(C,C.renew):Car.move(C,C.offers[0])}Car.nextSeason(C);A.equal(C.bye,2);A(C.prev.lg&&C.prev.gone);week(C);A(C.sum.last&&C.farew&&C.farew.o);A(!Car.canUnbye(C)&&!Car.unBye(C));A(!Car.mustSign(C)&&!C.offers.length);
 const n=C.hist.length;Car.retire(C);A.equal(C.hist.length,n);const P=Car.path(C);A.equal(P.reduce((a,l)=>a+l.ap,0),C.tot.ap);
 const D=mk('ST',80,41);D.stage='week';Car.finishWeek(D,{gf:1,ga:0,me:{g:1,a:0,mins:90,rate:7}});Car.retire(D);A.equal(D.hist.length,1,'เลิกกลางฤดูกาลเก็บผลงาน');A.equal(D.hist[0].g,1)}
// เซฟเก่าเปิดได้
{const C=mk('ST',70);delete Car.me(C).ft;delete C.bye;Car.upgrade(C);A.deepEqual([Car.me(C).ft.L+Car.me(C).ft.R,Car.me(C).ft[Car.me(C).foot]],[4,3]);A(!Car.canUnbye(C))}
// ---------- ดาวเท้า ----------
{const C=mk('ST',70),p=Car.me(C);p.ft={L:1,R:3};A(!Car.useFt(C,'L'));C.m.pt=100;for(const c of[2,3,4,5]){const b=C.m.pt;A(Car.useFt(C,'L'));A.equal(b-C.m.pt,c)}A(!Car.useFt(C,'L')&&p.ft.L===5);for(const k of['x','__proto__','toString'])A(!Car.useFt(C,k));
 const all=T.flatMap(t=>t.players);for(const q of all){A(X.okFoot(X.feetOf(q)));A.deepEqual(X.feetOf(q),X.feetOf(q));A(X.feetOf(q)[q.foot]>=X.feetOf(q)[q.foot==='L'?'R':'L'])}
 const m=new X.Match({teams:X.clone([T[4],T[5]]),mins:6}),q=m.pl[9];q.fx=1;q.fy=0;q.ft={L:5,R:2};A.equal(m.footFor(q,0),'L');A.equal(m.footFor(q,1.2),'L');A.equal(m.footFor(q,-1.2),'R');
 q.x=88;q.y=34;q.ft={L:1,R:1};const a=m.shotPlan(q,.6,.5);q.ft={L:5,R:5};const b=m.shotPlan(q,.6,.5);A(b.v>a.v&&b.e<a.e)}
console.log('retire ok');
