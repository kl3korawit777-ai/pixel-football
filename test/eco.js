// เศรษฐกิจในอาชีพ: กติกาเงิน เซฟเก่า และจำลองทั้งอาชีพ
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Car,Ucl,Eco,Cal,World,LANDS,LEAGUES,CUR,USE,GEAR,ASSETS,BIZ,LED,TOP,SELL,WEEKS,EVENTS,money,cash,wageOf,baseTeams,ovr,teamOvr,genPlayer,clone,EVENTS,valueOf,seeded');
const {Car,Eco}=X,mk=(o=62,land='TH',pos='ST')=>{const me=X.genPlayer(pos,o);me.num=9;me.age=17;const T=X.baseTeams();return Car.create(T,(land==='TH'?T[13]:X.World.base(land)[13]).id,me,null,land)};
const rich=(...a)=>{const C=mk(...a);C.m.money=1e9;return C};
if(!process.argv[2]){
// ค่าตัว: OVR สูงขึ้น อายุน้อย และสัญญายาว ทำให้แพงขึ้น ค่าคงที่ทุกครั้งที่ดู
{const v=(o,age,land='TH',y=3)=>{const p=X.genPlayer('ST',o,X.seeded(7),'v1');p.age=age;p.pot=90;return X.valueOf(p,land,y)};A(v(85,24)>v(75,24)&&v(75,24)>v(65,24));A(v(80,22)>v(80,31)&&v(80,31)>v(80,35));A(v(80,24,'TH',4)>v(80,24,'TH',1));A(v(80,24,'EN')>v(80,24,'TH'));A.equal(v(80,24),v(80,24));for(const l of X.LANDS)for(const a of[15,20,30,40])A(v(70,a,l)>0&&Number.isFinite(v(70,a,l)));const C=mk();A(Car.val(C)>0&&C.v0>0)}
// สกุลเงินครบทุกลีก และแสดงผลไม่พัง
for(const k of X.LANDS){A(X.CUR[k],k);for(const n of[0,99,11500,1.2e6,3e9,-500])A(!/NaN|undefined/.test(X.money(n,k)))}
A.equal(X.money(44000,'EN'),'£1,000');A.equal(X.money(-900,'SA'),'-SAR 100');A.equal(X.money(2.5e6,'TH'),'฿2.5 ล้าน');
// รายจ่ายประจำไม่ทำให้เงินลด และยอดบัญชีตรงกับเงินที่เปลี่ยน
for(const own of[0,1]){const C=mk();C.m.money=0;if(own)for(const a of X.ASSETS)C.m.own[a[0]]=1;for(const me of[null,{g:3,a:1}]){const b=C.m.money;Eco.match(C,{me});A(C.m.money>=b);A.equal(C.m.money-b,C.m.last.net)}A.equal(C.m.money,Object.values(C.m.led).reduce((a,b)=>a+b,0));for(const k in C.m.led)A(X.LED[k],k)}
A(Eco.taxRate(5000)===.1&&Eco.taxRate(1e7)<=.3+1e-9&&Eco.taxRate(60000)>.1);
// เงินไม่พอซื้อไม่ได้ ซื้อซ้ำไม่ได้ ซื้อแล้วขายทันทีขาดทุนเสมอ โบนัสได้ครั้งเดียว
{const C=mk();C.m.money=10;A(!Eco.buyAsset(C,'jet')&&!Eco.upgradeGear(C,'boots')&&!Eco.invest(C,'cafe')&&!Eco.give(C)&&!Eco.use(C,'trip'));A.equal(C.m.money,10);
 const D=rich();for(const a of X.ASSETS){const m0=D.m.money;D.m.fame=0;A(Eco.buyAsset(D,a[0]));A(D.m.fame>0);A(!Eco.buyAsset(D,a[0]));A(Eco.sell(D,a[0])>0);A(D.m.money<m0);A.equal(Eco.sell(D,a[0]),0);D.m.fame=0;Eco.buyAsset(D,a[0]);A.equal(D.m.fame,0,'โบนัสซ้ำ')}
 A.equal(D.m.shelf.length,3);for(const c of D.m.shelf){const m0=D.m.money;A(Eco.buyColl(D,c.id));A(!Eco.buyColl(D,c.id));A(Eco.sell(D,c.id)>0);A(D.m.money<m0)}A.equal(D.m.cols.length,0);
 const s0=JSON.stringify(D.m.shelf);D.season++;Eco.newSeason(D);A.notEqual(JSON.stringify(D.m.shelf),s0)}
// อัปเกรดและธุรกิจหยุดที่ระดับสูงสุด ผลดีขึ้นทุกระดับ
{const C=rich();for(const[g]of X.GEAR){let last=0;for(let i=0;i<X.TOP;i++){const c=Eco.gearPrice(C,g);A(c>last);last=c;A(Eco.gearText(g,i+1).length);A(Eco.upgradeGear(C,g))}A(!Eco.upgradeGear(C,g))}A(Eco.gear(C,'trainer','trainer')>1.3&&Eco.gear(C,'heal','physio')<.4);
 for(const b of X.BIZ){for(let i=0;i<X.TOP;i++)A(Eco.invest(C,b[0]));A(!Eco.invest(C,b[0]))}const r=Eco.yearEnd(C);A.equal(r.length,X.BIZ.length);C.m.money=0;for(let s=2;s<40;s++){C.season=s;Eco.yearEnd(C);A(C.m.money>=0)}}
// ของใช้: ไม่เกิน 2 ชิ้นต่อนัด และมีผลจริง
{const C=rich();C.m.energy=20;C.m.morale=20;A(Eco.use(C,'salt'));A.equal(C.m.energy,35);A(Eco.use(C,'trip'));A.equal(C.m.morale,45);A.equal(Eco.use(C,'massage'),'');C.week=2;A(Eco.use(C,'tutor'));A.equal(Eco.use(C,'doctor'),'');Car.injure(C,6);const t=C.m.injTo;A(Eco.use(C,'doctor'));A.equal(C.m.injTo,t-14);A(Eco.give(C)&&!Eco.give(C))}
// สลับลีกไปมาแล้วเงินในเซฟเท่าเดิม
{const C=rich();C.m.money=123456;for(const k of['EN','JP','TH']){const t=Car.league(C,k)[4],o={...Car.offer(C,t,k),wage:0};Car.move(C,o);A.equal(C.m.money,123456);A(X.cash(C,1e5).startsWith(X.CUR[k][0]))}}
// เซฟเก่า: แปลงครั้งเดียว เงินไม่หาย ของเดิมให้ผลเท่าเดิม
{const C=mk(88);for(const k of['eco','seed','own','got','biz','cols','led','shelf'])delete C.m[k];C.m.items={boots:1,trainer:1,physio:1,agent:1,home:1,car:1};C.m.money=5e6;C.m.wage=300000;C.offers=[{wage:400000}];const o=JSON.parse(JSON.stringify(C)),D=Car.upgrade(o);A.equal(D.m.money,5e6);A(D.m.wage<150000);A(D.offers[0].wage<200000);
 A.equal(JSON.stringify(D.m.items),'{"boots":3,"trainer":3,"physio":3,"agent":3}');A(D.m.own.home2&&D.m.own.car2&&D.m.got.car2);A.equal(D.m.shelf.length,3);A.equal(Eco.gear(D,'trainer','trainer'),1.25);A.equal(Eco.gear(D,'heal','physio'),.5);const s=JSON.stringify(D);A.equal(JSON.stringify(Car.upgrade(D)),s);Eco.sell(D,'car2');Car.upgrade(D);A(!D.m.own.car2)}
}
// ทั้งอาชีพ: ซื้อทุกอย่างที่ซื้อไหว แล้วดูว่าของหมดก่อนเลิกเล่นหรือไม่
const N=+process.argv[2]||3,res=[];
for(const[land,o]of[['TH',60],['EN',72],['SA',68]])for(let n=0;n<N;n++){const C=mk(o,land,['ST','CB','GK'][n%3]);let done=0,none=0,seas=0,gross=0;const bySeason=[];
 const all=()=>X.ASSETS.every(a=>C.m.own[a[0]])&&X.GEAR.every(g=>Eco.lv(C,g[0])>=X.TOP)&&X.BIZ.every(b=>Eco.bizLv(C,b[0])>=X.TOP);
 const spend=()=>{let k=0,go=1;while(go){go=0;for(const[g]of X.GEAR)if(Eco.upgradeGear(C,g))go=k=1;for(const a of X.ASSETS)if(Eco.buyAsset(C,a[0]))go=k=1;for(const b of X.BIZ)if(Eco.invest(C,b[0]))go=k=1}for(const c of C.m.shelf)if(Eco.buyColl(C,c.id))k=1;return k};
 for(let g=0,got=0;g<5000&&C.stage!=='retired';g++){A(C.m.money>=0,'เงินติดลบ');
  if(C.stage==='week'){while(C.acts>0){const r=Car.act(C,C.m.energy<55?'rest':'t_'+({ST:'sho',CB:'def',GK:'gk'})[Car.me(C).pos]);if(r===null||/ไม่ได้|เกินไป/.test(r)&&Car.act(C,'rest')===null)break}const t=Car.team(C),x=Car.next(C),role=Car.role(C);Car.finishWeek(C,Car.sim(C,Car.lineup(C,t,role!=='out'),x.opp,role));gross+=C.m.last.wage+C.m.last.perf;if(spend())got=1;if(!done&&all())done=Car.me(C).age}
  else if(C.stage==='ucl'){const r=X.Ucl.role(C);X.Ucl.finish(C,Car.sim(C,Car.lineup(C,Car.team(C),r!=='out'),X.Ucl.opp(C,X.Ucl.mine(C).o.id),r))}
  else if(C.stage==='event')Car.answer(C,0);else if(C.stage==='nat')Car.finishNat(C,Car.sim(C,Car.natTeam(C),Car.natOpp(C.nat,C),'start'));
  else if(C.stage==='offers'){const b=C.offers.slice().sort((a,b)=>b.wage-a.wage)[0];if(b.wage>C.m.wage)Car.move(C,b);C.offers=[];C.stage='week'}
  else{seas++;if(!got)none++;got=0;bySeason.push(C.m.wage);if(Car.mustSign(C)){const L=C.offers.concat(C.renew?[C.renew]:[]).sort((a,b)=>b.wage-a.wage)[0];L===C.renew?Car.renew(C,L):Car.move(C,L)}if(Car.me(C).age>=37)Car.retire(C);else Car.nextSeason(C)}}
 res.push({done,none,seas});console.log(land,Car.me(C).pos,'ค่าเหนื่อยแรก/สูงสุด',bySeason[0],Math.max(...bySeason),'รวม(ล้าน)',(gross/1e6).toFixed(1),'ซื้อครบตอนอายุ',done||'-','ฤดูกาลที่ไม่ได้ซื้อ',none+'/'+seas,'ของสะสม',C.m.cols.length)}
A(res.every(r=>!r.done||r.done>=30),'ซื้อของหมดเร็วเกินไป');A(res.every(r=>r.none<=2),'มีฤดูกาลที่ไม่มีของซื้อไหว');
console.log('PASS eco');
