const X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Car,Ucl,baseTeams,ovr,genPlayer,teamOvr,EVENTS,WEEKS');
const {Car}=X,O=+process.argv[2]||60; // OVR ตอนเริ่ม
const f=v=>v.toFixed(1);
for(const pos of['ST','CB','GK','LW']){
 const me=X.genPlayer(pos,O);me.num=9;me.age=17;const C=Car.create(X.baseTeams(),'t'+(11+Math.floor(Math.random()*8)),me);let moves=0,starts=0,wk=0;
 for(let g=0;g<5000&&C.stage!=='retired';g++){
  if(C.stage==='week'){while(C.acts>0){const r=Car.act(C,C.m.energy<55?'rest':pick(pos));if(r===null)break;if(/ไม่ได้|เกินไป/.test(r))Car.act(C,'rest')}
   const t=Car.team(C),n=Car.next(C),role=Car.role(C);wk++;if(role==='start')starts++;const a=Car.lineup(C,t,role!=='out');if(role!=='out'&&!a.xi.includes(C.meId))throw Error('not in xi');if(new Set(a.xi).size!==11)throw Error('dup');Car.finishWeek(C,Car.sim(C,a,n.opp,role))}
  else if(C.stage==='event')Car.answer(C,g%2);
  else if(C.stage==='ucl'){const r=X.Ucl.role(C);X.Ucl.finish(C,Car.sim(C,Car.lineup(C,Car.team(C),r!=='out'),X.Ucl.opp(C,X.Ucl.mine(C).o.id),r))}
  else if(C.stage==='nat'){const a=Car.natTeam(C);if(new Set(a.players.map(p=>p.id)).size!==a.players.length)throw Error('nat dup');Car.finishNat(C,Car.sim(C,a,Car.natOpp(C.nat,C),'start'))}
  else if(C.stage==='offers'){if(X.teamOvr(Car.offTeam(C,C.offers[0]))>X.teamOvr(Car.team(C))+3){Car.move(C,C.offers[0]);moves++}C.offers=[];C.stage='week'}
  else if(C.stage==='season'){const T=[1,2].map(d=>Car.mates(C,d).length);if(T[0]!==10||T[1]!==10)throw Error('div '+T);if(C.teams.some(t=>t.players.length<18))throw Error('squad');
   for(const d in C.tbl)if(C.tbl[d].p!==18)throw Error('games '+C.tbl[d].p);
   if(Car.mustSign(C)){if(C.renew)Car.renew(C,C.renew);else{Car.move(C,C.offers[0]);moves++}}if(Car.mustSign(C))throw Error('contract');
   if(Car.me(C).age>=37)Car.retire(C);else Car.nextSeason(C)}}
 console.log(pos,C.stage,'moves',moves,'start%',f(starts/wk*100),'KB',f(JSON.stringify(C).length/1024),'caps',C.caps.ap,'tot',JSON.stringify(C.tot),'money',C.m.money|0,Car.verdict(C));
 console.log(' ',C.hist.map(h=>h.age+':'+h.ovr+'/'+h.g+'g/#'+h.div+'.'+h.rank).join(' '));
 console.log('  lvl',[1,2].map(d=>f(Car.mates(C,d).reduce((s,t)=>s+X.teamOvr(t),0)/10)).join(' '));
}
function pick(pos){const k={ST:['sho','sho','pac','dri'],CB:['def','def','phy','pac'],GK:['gk'],LW:['dri','pac','sho','pas']}[pos];return't_'+k[Math.floor(Math.random()*k.length)]}
// เท้าถนัดล็อกหลังลงเล่นนัดแรก
{const me=X.genPlayer('ST',62);me.num=9;me.age=17;const C=Car.create(X.baseTeams(),'t13',me);if(Car.footLock(C))throw Error('ยังไม่ลงเล่นต้องแก้ได้');C.tot.ap=1;if(!Car.footLock(C))throw Error('ลงเล่นแล้วต้องล็อก')}
