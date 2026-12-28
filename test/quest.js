// เควสสโมสร เป้าหมายในสัญญา สถานะในทีม และการต่อรอง   node test/quest.js
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Car,Quest,Nego,QUESTS,STATUS,World,LANDS,LEAGUES,POS,Match,baseTeams,genPlayer,genTeam,teamOvr,ovr,Agent');
const {Car,Quest,Nego}=X,J=JSON.stringify,mk=(pos='ST',o=64,i=14)=>Car.create(X.baseTeams(),'t'+i,{...X.genPlayer(pos,o),age:18,num:9});
// ทุกสโมสร ทุกตำแหน่ง: 3 ข้อไม่ซ้ำ คงที่ และยากขึ้นตามระดับ
for(const pos of Object.keys(X.POS)){const C=mk(pos),mean=[[],[]];for(const k of X.LANDS)for(const t of Quest.base(k)){const q=Quest.list(C,t.id);A.equal(q.length,3);A.equal(new Set(q.map(x=>x.k)).size,3,t.name);A.equal(J(q),J(Quest.list(C,t.id)));A(q.filter(x=>x.k==='champ').length<=1);
    for(const x of q){A(X.QUESTS[x.k]&&x.n>0,x.k);A(!/#|undefined|NaN/.test(Quest.check(C,x).txt+Quest.check(C,x).now))}A.equal(Quest.done(C,t.id),0);mean[X.teamOvr(t)>76?1:0].push(q[0].n)}
  const a=l=>l.reduce((x,y)=>x+y,0)/l.length;A(a(mean[1])>a(mean[0]),pos+' ทีมใหญ่ต้องยากกว่า');const n=J(X.LANDS.flatMap(k=>Quest.base(k)).map(t=>Quest.list(C,t.id)));C.season++;A.notEqual(n,J(X.LANDS.flatMap(k=>Quest.base(k)).map(t=>Quest.list(C,t.id))))}
A.equal(Object.keys(mk().world).length,0,'ดูเควสแล้วต้องไม่สร้างลีกลงเซฟ');
// การนับ
{const C=mk('GK');C.stage='week';const b={g:1,a:1,mins:90,rate:8.6,sv:5,tk:2,pc:7,on:3,ag:1};Car.finishWeek(C,{gf:1,ga:0,me:{...b}});const s=C.stat;A.deepEqual([s.ap,s.g,s.a,s.cs,s.sv,s.tk,s.pc,s.on,s.ag,s.mvp,s.gd],[1,1,1,1,5,2,7,3,1,1,1]);
  const o=mk();for(const k of['sv','tk','pc','on','ag','gd'])delete o.stat[k];delete o.fol;delete o.base;delete o.m.st;delete o.m.bonus;delete o.daily;A.equal(Quest.state(o,'t3').length,3);Car.finishWeek(o,{gf:0,ga:0,me:{...b}});A.equal(o.stat.sv,5);A(o.daily.length>=1)}
// ลงเล่นจริง: สถิติต้องตรงกับในสนาม
{const T=X.baseTeams(),C=Car.create(T,'t3',null,T[3].players.find(p=>p.pos==='GK').id),m=new X.Match({teams:[Car.lineup(C,Car.team(C),true),T[1]],mins:3});m.runOut();const r=Car.fromMatch(C,m,0),e=m.all.find(p=>p.ref.id===C.meId&&p.t===0);A.equal(r.me.sv,e.s.sv);A.equal(r.me.pc,e.s.pc)}
// ผลของเป้าหมายในสัญญา: บังคับจำนวนข้อที่ทำได้
const force=(n,f)=>{const d=Quest.done;Quest.done=()=>n;try{return f()}finally{Quest.done=d}};
for(const[n,st,dw]of[[3,2,1.15],[2,1,1.05],[1,1,1],[0,0,1]]){const C=mk(),w=C.m.wage,m0=C.m.money,r=force(n,()=>Quest.settle(C));A.equal(C.m.st,st);A(Math.abs(C.m.wage-w*dw)<=100);A.equal(r.cash,n===3?C.m.wage*6:0);A.equal(C.m.money-m0,r.cash)}
{const C=mk();C.m.wage*=20;const w=C.m.wage;force(3,()=>Quest.settle(C));A.equal(C.m.wage,w,'ค่าเหนื่อยเกินเพดานต้องไม่ลด');C.joinS=C.season;A.equal(Quest.settle(C),null)}
// สถานะมีผลต่อการลงตัวจริง
{let up=0;for(let i=0;i<60;i++){const C=mk('ST',62+i%10),v=[0,1,2,3].map(s=>{C.m.st=s;return Car.role(C)==='start'?1:0});for(let k=1;k<4;k++)A(v[k]>=v[k-1]);if(v[3]>v[0])up++}A(up>5,'สถานะไม่มีผล '+up)}
// ติดตามครบ 3 ข้อได้ข้อเสนอแน่นอน ทั้งในและต่างประเทศ
for(let i=0;i<40;i++){const C=mk();A(Quest.follow(C,'t2')&&Quest.follow(C,'en4')&&Quest.follow(C,'br12'));A(!Quest.follow(C,'jp1')&&!Quest.follow(C,C.club));const o=force(3,()=>Car.makeOffers(C));for(const id of['t2','en4','br12']){const x=o.find(x=>x.id===id);A(x&&x.q===3);A.equal(Car.offTeam(C,x).id,id)}A.equal(new Set(o.map(x=>x.id)).size,o.length);
  const y=o.find(x=>x.id==='en4');Car.move(C,y);A.equal(C.club,'en4');A(!C.fol.includes('en4'));A.equal(C.m.st,y.st);A(!Quest.active(C));A.equal(J(Car.spell(C)),J({ap:0,g:0,a:0}));A(Quest.follow(C,'br12'));A.equal(C.fol.length,1)}
// ต่อรอง: ทุกผลลัพธ์ และไม่ติดค้างเมื่อเหลือทางเดียว
const R={ok:0,no:0,out:0,last:0};for(let i=0;i<4000;i++){const C=mk('ST',60+i%25),t=C.teams[i%20],o=Car.offer(C,t),d=Nego.draft(o);A.equal(Nego.cost(o,d),0);A.equal(Nego.chance(C,o,t,d),1);d.w=5*(i%7);if(!d.w)d.years=o.years%5+1;d.st=Math.min(3,d.st+i%2);if(d.w)d.years=1+i%5;d.bonus=4+2*(i%5);const sole=i%3===0,w0=o.wage;let x,n=0;
  while((d.w=Nego.canAsk(o,d.w)?d.w:0,x=Nego.propose(C,o,t,d,sole))&&n++<9){A(o.wage>=w0&&o.wage<=w0*1.3+100&&o.years>=1&&o.years<=5&&o.st>=0&&o.st<=3&&o.bonus>=4&&o.bonus<=12);A.equal(o.wage%100,0);if(x.ok){R.ok++;A.equal(o.st,d.st)}else if(x.out){R.out++;A(!sole)}else R.no++}
  A(o.neg.end&&n<=3);if(o.neg.end===1)R.last++}
for(const k in R)A(R[k]>50,k+' '+R[k]);
{const C=mk(),t=C.teams[3],o=Car.offer(C,t);let p=2;for(const w of[0,10,20,40,60]){const c=Nego.chance(C,o,t,{...Nego.draft(o),w});A(c<=p);p=c}}
// เอเยนต์: ขอได้เฉพาะ 5-30% ระดับสูงสำเร็จบ่อยกว่า และรวมทุกรอบไม่เกิน 30%
{for(const w of[1,3,35,60,-5]){const C=mk(),o=Car.offer(C,C.teams[3]);A.equal(Nego.propose(C,o,C.teams[3],{...Nego.draft(o),w}),null);A.equal(o.neg.r,3)}
 for(const w of[5,15,30]){let last=0;for(let l=0;l<=5;l++){const C=mk('ST',70);C.m.items.agent=l;const o={...Car.offer(C,C.teams[3]),q:0},c=Nego.chance(C,o,C.teams[3],{...Nego.draft(o),w});A(c>=last,'ระดับ '+l);last=c;A(X.Agent.of(C).name)}A(last>.05)}
 const o={wage:10000,years:2,st:1,bonus:6};A.equal(Nego.ask(o,30),13000);o.wage=12500;A.equal(Nego.ask(o,30),13000);A(!Nego.canAsk(o,10)&&!Nego.canAsk({wage:10000},7))}
console.log('ผลต่อรอง',J(R));console.log('PASS quest');
