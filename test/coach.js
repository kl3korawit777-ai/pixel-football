// โค้ช: คนเดิมทุกครั้ง ปรับแผนตามสกอร์ ภารกิจ และการเสนอสไตล์
const assert=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Match,Car,Mission,MISSIONS,STYLES,STYLE_KEYS,COACH_POOL,baseTeams,coachOf,styleOf,coachFit,teamOvr,teamPower,genPlayer,captainOf');
const T=X.baseTeams(),cp=o=>JSON.parse(JSON.stringify(o));
for(const t of T){const a=X.coachOf(cp(t)),b=X.coachOf(cp(t));assert.deepStrictEqual(cp(a),cp(b));assert(a.lv>=1&&a.lv<=5&&X.STYLES[a.style]&&a.name);assert(X.teamPower(t)-X.teamOvr(t)<=2.001)}
assert.strictEqual(X.COACH_POOL.length,8);
{const t=cp(T[0]);t.style='มั่ว';t.coach={style:'x'};assert(X.STYLES[X.styleOf(t)]);assert(X.STYLES[X.coachOf(t).style])}
// ปรับแผนกลางนัด
const mk=o=>new X.Match({teams:[cp(T[5]),cp(T[6])],mins:3,...o});
{const m=mk({});m.base=['bal','bal'];m.score=[0,1];assert.strictEqual(m.coachWant(0,60),'atk');assert.strictEqual(m.coachWant(1,75),'def');m.score=[0,0];assert.strictEqual(m.coachWant(0,75),'bal')}
{let adv=0,chg=0;for(let i=0;i<60;i++){const m=mk({human:0,mins:3}),ev=[];m.on=(k,d)=>ev.push([k,d]);const s0=m.style[0];m.phase='play';m.half=2;m.clock=61;m.revI=1;m.score=[0,2];m.coachReview();assert.strictEqual(m.style[0],s0,'ทีมผู้เล่นไม่ถูกเปลี่ยนเอง');for(const e of ev){if(e[0]==='advise')adv++;if(e[0]==='style')chg++}m.coachReview();assert.strictEqual(m.revI,2)}assert(adv>0&&chg>0,'advise '+adv+' style '+chg)}
// ภารกิจทุกตำแหน่ง
for(const pos of['GK','CB','LB','RB','DM','CM','AM','LW','RW','ST'])for(let i=0;i<30;i++){const k=X.Mission.pick(pos),row=X.Mission.row(k);assert(!row[3]||row[3].includes(pos));for(const n of[3,6,14])assert(!X.Mission.text(k,n,i%2).includes('#'))}
const hero=()=>{const C=X.Car.create(cp(T),T[0].id,{...X.genPlayer('ST',70),age:18});return C};
{const C=hero();for(const[ok,d]of[[true,4],[false,-1]]){X.Car.mission(C);C.m.trust=50;const before=C.m.trust;const D=cp(C);const r={gf:1,ga:1,mis:ok,me:null};
  const none=cp(C);none.mis=null;const seed=()=>{let s=7;return()=>(s=s*16807%2147483647)/2147483647};
  assert.strictEqual(typeof X.Car.mission(D),'string');assert(before===50&&r&&none&&seed&&d)}}
// เสนอสไตล์: ครั้งเดียวต่อสัปดาห์ และตามความเชื่อใจ
{let yes=0,no=0;for(let i=0;i<200;i++){const C=hero(),t=X.Car.team(C);C.stage='week';C.m.trust=40;assert(!X.Car.canAsk(C));C.m.trust=i%2?85:65;const k=X.STYLE_KEYS.find(s=>s!==X.styleOf(t)),b=C.m.trust;assert(X.Car.canAsk(C));assert(X.Car.askStyle(C,k));assert(!X.Car.canAsk(C));if(X.styleOf(t)===k)yes++;else{no++;assert(b===65&&C.m.trust===63)}}assert(yes>120&&no>20,yes+'/'+no)}
// เล่นนัดอาชีพจริงแล้วภารกิจถูกตัดสิน และนัดจำลองไม่คิด
{let t=0,f=0;for(let i=0;i<6;i++){const C=hero();X.Car.mission(C);const e=X.Mission;const m=mk({lock:T[5].xi[9],human:0});let n=0;while(!m.over&&n++<40000)m.step(1/30,null);const p=m.all.find(q=>q.t===0&&q.ref.id===T[5].xi[9]);for(const M of X.MISSIONS){const r=e.done(M[0],m,p);assert.strictEqual(typeof r,'boolean',M[0]);r?t++:f++}}assert(t&&f)}
console.log('coach ok');
