// เส้นเล็งต้องตรงกับบอลที่เตะจริง
const assert=require('assert');
const X=require('./load')(['data.js','sprites.js','match.js','ai.js'],'Match,baseTeams');const T=X.baseTeams();
const I=o=>({mx:0,my:0,sprint:false,shoot:false,pass:false,thru:false,passH:false,thruH:false,sw:false,...o});
const mk=(x=60)=>{const m=new X.Match({teams:JSON.parse(JSON.stringify([T[4],T[5]])),human:0,lock:T[4].xi[9],mins:14});for(let i=0;i<900&&m.phase!=='play';i++)m.step(1/60,I());const p=m.ctrl;m.taker=null;m.err=()=>0;m.contact=()=>{};own(m,p,x);return{m,p}};
const own=(m,p,x)=>{const b=m.b;m.phase='play';b.owner=p;b.shot=b.to=b.off=null;p.hold=9;p.act='';p.got=-1;if(x!=null){p.x=x;p.y=34}b.x=p.x+.7;b.y=p.y;b.z=0};
const near=(a,b,e,s)=>assert(Math.abs(a-b)<e,`${s}: ${a} vs ${b}`),ang=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
// แตะสั้น = แรงอัตโนมัติ
for(const th of[0,1]){const{m,p}=mk();const I0=I({mx:-.9,my:.2,[th?'thru':'pass']:true});let r;m.step(1/60,I0);let n=1;const v=m.preview();assert(v&&v.auto&&v.D>0&&v.stars>=1,'line first');while(m.b.owner===p&&n<30){own(m,p);r=m.aimPass(p,I0,!!th,null,m.aim.m,m.aim.up);m.step(1/60,I({mx:-.9,my:.2}));n++}assert(n/60>=.14&&n/60<=.2,'tap delay '+n);near(Math.hypot(m.b.vx,m.b.vy),r.v,.7,'auto speed');assert(m.preview()===null)}
// กดค้าง: เส้นขึ้น แรงตามหลอด ทิศตรง
for(const th of[0,1])for(const n of[20,45,70]){const{m,p}=mk();const k=th?'thru':'pass',h=k+'H',d={mx:-.7,my:.7};m.step(1/60,I({...d,[k]:true,[h]:true}));for(let i=0;i<n;i++){own(m,p);m.step(1/60,I({...d,[h]:true}))}
  assert(m.b.owner===p,'held keeps ball');const v=m.preview();assert(v&&v.bar>0&&v.bar<=1);own(m,p);const q=m.aimPass(p,I(d),!!th,v.bar,v.m);m.step(1/60,I(d));assert(m.b.owner!==p,'release passes');near(Math.hypot(m.b.vx,m.b.vy),q.v,.7,'bar speed');assert(ang(Math.atan2(m.b.vy,m.b.vx),q.a+(q.bend?q.bend.a:0))<.06,'direction');
  if(!q.loft){const sx=m.b.x,sy=m.b.y;for(let i=0;i<60*9&&Math.hypot(m.b.x-sx,m.b.y-sy)<q.D-.5;i++)m.phys(m.b,1/60);assert(Math.hypot(m.b.x-sx,m.b.y-sy)>=q.D-.6,'reaches end '+q.D)}}
// กดปุ่มแล้วเส้นขึ้นทันที เสียบอลก่อนส่งยกเลิกการส่ง
{const{m,p}=mk();m.step(1/60,I({pass:true,passH:true}));for(let i=0;i<6;i++){own(m,p);m.step(1/60,I({passH:true}));assert(m.preview(),'line at once')}const f=m.pl.find(q=>q.t===1&&!q.gk),pa=p.s.pa;m.b.owner=f;for(let i=0;i<15;i++)m.step(1/60,I());assert(!m.aim&&p.s.pa===pa,'tap cancelled')}
// ยิง: จุดเล็งตรงกับจุดที่บอลข้ามเส้น ทั้งกดทิศและไม่กดทิศ
for(const d of[{},{mx:.5,my:-.86},{mx:.7,my:.7}])for(const n of[10,25,38]){const{m,p}=mk(86);p.fx=1;p.fy=0;for(let i=0;i<n;i++){own(m,p,86);m.step(1/60,I({...d,shoot:true}))}own(m,p,86);const v=m.preview();assert(v&&v.shot);p.vx=p.vy=0;m.humanShot(p,m.charge,I(d));const b=m.b;while(b.x<v.x&&b.vx>0)m.phys(b,1/240);near(b.y,v.y,.35,'shot y');near(b.z,v.z,.6,'shot z')}
// โดนแย่งแล้วยกเลิก
{const{m,p}=mk(),pa=p.s.pa;m.b.from=null;m.step(1/60,I({pass:true,passH:true}));for(let i=0;i<30;i++){own(m,p);m.step(1/60,I({passH:true}))}assert(m.preview());const f=m.pl.find(q=>q.t===1&&!q.gk);m.b.owner=f;m.step(1/60,I({passH:true}));assert(!m.aim&&!m.preview());m.step(1/60,I());assert(m.b.from!==p&&p.s.pa===pa,'no kick')}
// ลูกตั้งเตะ
{const{m,p}=mk();m.restart('fk',0,70,30,.01);for(let i=0;i<20&&m.phase!=='set';i++)m.step(1/60,I());m.taker=m.ctrl=p;m.timer=1;m.step(1/60,I({pass:true,passH:true}));for(let i=0;i<30;i++)m.step(1/60,I({passH:true}));assert(m.phase==='set'&&m.preview(),'set preview');m.step(1/60,I());assert(m.phase==='play'&&m.b.kind==='pass','set release')}
console.log('aim ok');
