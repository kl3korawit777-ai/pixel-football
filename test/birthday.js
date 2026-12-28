// วันเกิด: อายุเพิ่มปีละครั้ง, เพดานรูปร่าง, เซฟเก่า และความเป็นผู้นำ
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','career.js'],'Car,Cal,ovr,baseTeams,genPlayer,bodyOf,bornOf,clone,monthDays,traitsOf,TRAITS'),{Car,Cal}=X;
const mk=(bd,age=17,o={})=>Car.create(X.baseTeams(),'t14',{...X.genPlayer('ST',64),h:176,w:70,age,num:9,name:'x',tr:[],bd,...o});
for(const bd of[[29,2],[1,7],[20,6],[31,12],[1,1],[14,8],[1,8],[15,9]]){const C=mk(bd);A.deepEqual([...X.bornOf(Car.me(C))],bd);let last=C.day,n=0,g=0;const a0=Car.me(C).age;
  while(C.season<6&&g++<900){if(C.stage==='retired')break;const p=Car.me(C),a=p.age;C.m.until=99;C.m.injTo=0;
    if(C.stage==='season')Car.nextSeason(C);else if(C.stage!=='week'){C.stage='week';C.nat=null}else if(C.acts)Car.act(C,'rest');else{const r=Car.role(C);Car.finishWeek(C,Car.sim(C,Car.lineup(C,Car.team(C),r!=='out'),Car.next(C).opp,r))}
    const q=Car.me(C);A(q.age-a<=1,'ปีละครั้ง');if(q.age>a){n++;A.equal(C.bd.a,q.age);A.equal(C.bd.seen,0)}A(C.bn>C.day);A(C.bn-C.day<=366)}
  const y0=Cal.from(1,1);let exp=0;for(let y=2026;y<2034;y++){const d=Cal.of(y,bd[1],bd[0]);if(d>y0&&d<=C.day)exp++}A.equal(n,exp,bd+' '+n+'/'+exp);A.equal(Car.me(C).age,a0+exp)}
// เพดานและ OVR
for(const[age,up]of[[17,3],[20,3],[21,0],[30,0]])for(let i=0;i<40;i++){const C=mk([1,1],age),p=Car.me(C),o=X.ovr(p),b=X.bodyOf(p);A.equal(Car.grow(C,200,90),false,'ไม่มีสิทธิ์');C.bd={a:age,seen:0};A(Car.grow(C,250,i%2?999:1));A.equal(p.h,b.h+up);A.equal(p.w,b.w+(i%2?5:-5));A.equal(X.ovr(p),o);A.equal(C.bd,null);A.equal(Car.grow(C,250,999),false,'ปีละครั้ง')}
// เซฟเก่าไม่มีวันเกิด
{const C=mk([1,1]),p=Car.me(C);delete p.bd;delete C.bn;p.tr=['lead'];C.tu=['lead'];C.tf=0;Car.upgrade(C);A(C.bn>C.day);A.deepEqual([...p.tr],[]);A.deepEqual([...C.tu],[]);A.equal(C.tf,1);const z=JSON.stringify(C);Car.upgrade(C);A.equal(JSON.stringify(C),z)}
{const C=mk([1,1],26),p=Car.me(C);p.tr=['lead'];C.tu=['lead'];Car.upgrade(C);A.deepEqual([...p.tr],['lead'])}
// ผู้นำ: อายุและความเชื่อใจ ปลดแล้วไม่หาย
{const C=mk([1,1],24),p=Car.me(C);C.m.trust=99;A(!Car.checkTraits(C).includes('lead'));A(/25/.test(Car.useTrait(C,'lead')));A.equal(C.tf,1);p.age=25;C.m.trust=69;A(!Car.checkTraits(C).includes('lead'));C.m.trust=70;A(Car.checkTraits(C).includes('lead'));C.m.trust=10;Car.upgrade(C);A(C.tu.includes('lead'))}
A.equal(mk([1,1],30,{tr:['lead']}).tu.length,0);A.equal(X.traitsOf({id:'c',pos:'ST',age:24,tr:['lead']}).length,0);A.equal(X.traitsOf({id:'c',pos:'ST',age:25,tr:['lead']}).length,1);
A(X.baseTeams().every(t=>t.players.every(p=>p.age>=25||!X.traitsOf(p).includes('lead'))));
console.log('PASS birthday');
