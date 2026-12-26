// สัญชาติ รูปร่าง อายุ และกัปตัน
const assert=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Match,Car,NATS,bodyOf,bodyFx,ageFx,agePts,baseTeams,captainOf,capCmp,byId,ovr,genPlayer,genTeam');
const cp=o=>JSON.parse(JSON.stringify(o)),T=X.baseTeams();
assert(Object.values(X.bodyFx(178,72)).every(v=>v===0));
let worst=0;for(let h=155;h<=205;h++)for(let w=50;w<=110;w++){const f=X.bodyFx(h,w);for(const k in f)assert(Math.abs(f[k])<=6);worst=Math.max(worst,Math.abs(f.pac+f.dri+f.phy))}
console.log('ผลรวมรูปร่างห่างศูนย์มากสุด',worst);
assert(X.bodyFx(195,86).phy>0&&X.bodyFx(195,86).pac<0&&X.bodyFx(162,60).pac>0&&X.bodyFx(178,90).phy>0&&X.bodyFx(178,60).pac>0);
assert(X.agePts(28)>=X.agePts(24)&&X.agePts(28)>=X.agePts(33)&&X.agePts(17)===1&&X.ageFx(35).pac<0&&!X.ageFx(30).pac);
assert.strictEqual(new Set(X.NATS.map(n=>n[0])).size,20);
for(const t of T)for(const p of t.players){const o=X.ovr(p),st=JSON.stringify(p.st),b=X.bodyOf(p);assert.deepStrictEqual(cp(b),cp(X.bodyOf(cp(p))));assert(b.h>=155&&b.h<=205&&b.w>=50&&b.w<=110);assert(X.ovr(p)===o&&JSON.stringify(p.st)===st)}
assert.deepStrictEqual(cp(X.bodyOf({id:'z',pos:'ST',nat:'<x>',h:999,w:-5})).nat,'TH');
// กัปตัน
for(const t of T){const c=X.captainOf(t);assert(t.xi.every(i=>X.ovr(X.byId(t,i))<=X.ovr(c)))}
{const m=new X.Match({teams:[cp(T[5]),cp(T[6])],mins:3,human:-1}),chk=()=>{for(const t of[0,1]){const L=m.pl.filter(p=>p.t===t);assert(L.includes(m.cap[t]));assert.strictEqual(m.all.filter(p=>p.t===t&&p.cap).length,1)}};
  chk();const a=m.cap[0];assert.strictEqual(a.ref.id,X.captainOf(T[5]).id);m.pl=m.pl.filter(p=>p!==a);m.captains();chk();assert(m.cap[0]!==a);const L=m.pl.filter(p=>p.t===0);assert(L.every(p=>X.ovr(p.ref)<=X.ovr(m.cap[0].ref)))}
// อาชีพจนแขวนสตั๊ดหลายอายุและหลายชาติ
for(const[age,nat]of[[16,'BR'],[21,'TH'],[25,'JP'],[30,'EN'],[35,'KR']]){const p={...X.genPlayer('ST',72),age,nat,h:180,w:74},C=X.Car.create(cp(T),T[3].id,p),me=X.Car.me(C);
  assert(me.age===age&&me.nat===nat&&me.h===180);if(age<=18)assert(me.pot>=90);if(age>=30)assert(me.pot<=X.ovr(me)+3);
  assert(X.Car.natName(C).includes(X.NATS.find(n=>n[0]===nat)[1]));const N=X.Car.natTeam(C);assert(N.players.some(q=>q.id===C.meId)&&N.xi.includes(C.meId));
  let caps=0;C.capAt=[];const t=X.Car.team(C);X.Car.checkCap(C);me.st=Object.fromEntries(Object.keys(me.st).map(k=>[k,97]));C.m.trust=90;const tr=C.m.fame;assert(X.Car.checkCap(C)||C.capAt.length===1);const n=C.m.fame;assert(!X.Car.checkCap(C)&&C.m.fame===n&&n>=tr&&!caps&&t)}
console.log('body ok');
