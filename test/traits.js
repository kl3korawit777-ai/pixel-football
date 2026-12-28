// ทักษะประจำตัวและลูกโค้ง
const A=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Match,Car,Cal,News,TRAITS,TRAIT_K,TRAIT_MAX,traitsOf,traitOk,fixTraits,baseTeams,genPlayer,POS,World,LANDS,clone');
const T=X.baseTeams(),R=(a,b)=>a+Math.random()*(b-a),near=(a,b,e,m)=>A(Math.abs(a-b)<e,m+' '+a+' '+b);
// ---------- กฎ ----------
const all=T.concat(...X.LANDS.filter(k=>k!=='TH').map(k=>X.World.base(k))).flatMap(t=>t.players),cnt={};let none=0;
for(const p of all){const l=X.traitsOf(p);A(l.length<=2&&l.every(k=>X.traitOk(k,p.pos)));A.deepEqual([...l],[...X.traitsOf(X.clone(p))]);if(!l.length)none++;for(const k of l)cnt[k]=(cnt[k]||0)+1}
A(none/all.length>.6&&none/all.length<.85,'ส่วนใหญ่ไม่มี '+none/all.length);for(const k of X.TRAIT_K)A(cnt[k]>10,k);
A.deepEqual([...X.fixTraits(['curl','sup','curl','lead','wall','x','__proto__'],'CB')],['curl','lead']);A.deepEqual([...X.traitsOf({id:'me',pos:'ST'})],[]);A.deepEqual([...X.traitsOf({id:'a_1',pos:'ST',tr:[]})],[]);
// ---------- สนามทดลอง ----------
const mk=o=>{const ts=X.clone([T[4],T[5]]);ts.forEach(t=>t.players.forEach(p=>p.tr=[]));const m=new X.Match({teams:ts,mins:6,hurt:false,...o});for(let i=0;i<900&&m.phase!=='play';i++)m.step(1/60,null);A.equal(m.phase,'play');m.r.live=null;return m};
const clear=(m,p)=>{for(const q of m.pl)if(q!==p){q.x=m.dir[p.t]>0?5+q.i:100-q.i;q.y=q.t?3:65}},put=(m,p,x,y)=>{p.x=x;p.y=y;p.vx=p.vy=0;const b=m.b;b.owner=p;b.x=x;b.y=y;b.z=0};
// บอลโค้งลงจุดที่เล็งทุกเท้า ทุกฝั่ง และใช้ข้างเท้าถูกด้าน
let bent=0,most=0;const m0=mk();for(let n=0;n<600;n++){const m=m0,t=n%2,p=m.pl.find(q=>q.t===t&&!q.gk),d=m.dir[t];p.ref.foot=n%4<2?'L':'R';p.tt=n%3?['curl']:['triv'];p.ft={L:3,R:3};p.fx=d;p.fy=0;clear(m,p);const g=m.goalX(t);put(m,p,g-d*R(10,28),R(18,50));const ay=(n%8<4?-1:1)*R(.3,.95),r=m.shotPlan(p,R(.3,.9),ay);
  const right=(-Math.sign(ay))*d>0,inside=(m.footFor(p,Math.atan2(r.y-p.y,g-p.x))==='L')===right;A.equal(!!r.bend,inside===p.tt.includes('curl'));
  m.strike(p,r.y,r.z,r.v,undefined,r.bend);const b=m.b,x0=b.x,y0=b.y;let off=0,px=b.x,py=b.y,y=null;for(let i=0;i<200&&y===null;i++){px=b.x;py=b.y;m.phys(b,1/60);if((px-g)*(b.x-g)<=0)y=py+(b.y-py)*(g-px)/(b.x-px||1);else{const q=(b.x-x0)/(g-x0),ln=y0+(r.y-y0)*q;off=Math.abs(b.y-ln)>Math.abs(off)?b.y-ln:off}}
  near(y,r.y,.12,'ลงจุดเล็ง');if(r.bend){bent++;most=Math.max(most,Math.abs(off));near(off,-r.bend.s*r.bend.bow,.12,'ตรงกับเส้นเล็ง')}else near(off,0,.02,'ยิงตรง')}
A(bent>250&&bent<350,'bent '+bent);
// จุดโทษไม่โค้ง ตัดบอลแล้วความโค้งหาย
{const m=mk(),p=m.pl.find(q=>!q.gk);p.tt=['curl','triv'];put(m,p,m.goalX(p.t)-m.dir[p.t]*15,30);A(m.shotPlan(p,.6,.7).bend);m.r.live='pen';A(!m.shotPlan(p,.6,.7).bend);m.r.live=null;const r=m.shotPlan(p,.6,.7);m.strike(p,r.y,r.z,r.v,undefined,r.bend);A(m.b.curl);m.b.kid++;const v=m.b.vy;m.phys(m.b,1/60);A(!m.b.curl);A.equal(m.b.vy,v)}
// จ่ายทะลุโค้งอ้อมคนขวางแล้วถึงเป้า
{let n=0;for(let i=0;i<300;i++){const m=m0,p=m.pl.find(q=>q.t===0&&!q.gk),k=m.pl.find(q=>q.t===0&&!q.gk&&q!==p),e=m.pl.find(q=>q.t===1&&!q.gk);p.ref.foot=i%2?'L':'R';p.tt=['triv'];clear(m,p);put(m,p,50,34);const a=R(-1,1),D=R(12,22),g={x:50+Math.cos(a)*D,y:34+Math.sin(a)*D};k.x=g.x;k.y=g.y;p.ft={L:3,R:3};p.fx=1;p.fy=0;const s=-m.inFoot(p,m.footFor(p,a)),w=R(0,.4)*s;e.x=50+Math.cos(a)*D/2-Math.sin(a)*w;e.y=34+Math.sin(a)*D/2+Math.cos(a)*w;
  const v=5+D*.62+3,q=m.bendPass(p,g,D,v);if(!q)continue;n++;const b=m.b;m.kick(p,Math.cos(a+q.a)*v,Math.sin(a+q.a)*v,0,'x');b.curl={x:-Math.sin(a)*q.c,y:Math.cos(a)*q.c,t:q.t,kid:b.kid};let bd=9,ed=9;for(let j=0;j<240;j++){m.phys(b,1/60);bd=Math.min(bd,Math.hypot(b.x-g.x,b.y-g.y));ed=Math.min(ed,Math.hypot(b.x-e.x,b.y-e.y))}A(bd<.7,'ถึงเป้า '+bd);A(ed>.6,'อ้อมคน '+ed)}
 A(n>200,'จ่ายโค้ง '+n);const p=m0.pl.find(q=>!q.gk);p.tt=[];A(!m0.bendPass(p,{x:p.x+12,y:p.y},12,14))}
// ---------- ผลเทียบมีกับไม่มี ----------
const goals=(tt,gk,N=1400)=>{const m=mk();let g=0;for(let n=0;n<N;n++){m.dir=[1,-1];m.clock=10;const p=m.pl.find(q=>q.t===0&&!q.gk),k=m.gkOf(1);p.ref.foot='R';p.st={...p.st,sho:78};p.tt=tt;k.tt=gk;const park=()=>{for(const q of m.pl)if(q!==p&&q!==k){q.x=40;q.y=2+q.i*.1;q.vx=q.vy=0;q.act=''}};park();for(const q of[p,k]){q.act='';q.actT=q.vx=q.vy=q.cd=0}k.roll=k.rk=-1;m.phase='play';m.score=[0,0];const y=R(22,46);put(m,p,105-R(12,22),y);k.x=103.8;k.y=34+(y-34)*.12;m.r.live=null;
  m.shoot(p,R(.4,.8),m.bestSide(p,(Math.random()<.5?-1:1)*R(.35,.95)));for(let i=0;i<110&&m.phase==='play'&&m.b.shot;i++){m.step(1/60,null);park()}if(m.score[0])g++}return g/N};
const G0=goals([],[]),G1=goals(['curl','triv'],[]),G2=goals([],['sup']);console.log('ยิงเข้า ปกติ',G0.toFixed(3),'โค้ง',G1.toFixed(3),'เจอซุปเปอร์เซฟ',G2.toFixed(3));A(G1>G0*1.03&&G1<G0*1.8,'โค้งต้องดีขึ้นพอดี');A(G2<G0*.92&&G2>G0*.4,'ซุปเปอร์เซฟ');
// ปราการเหล็ก: บล็อกบอลแรง
const block=(tt,N=6000)=>{const m=mk();let h=0;const p=m.pl.find(q=>q.t===0&&!q.gk),e=m.pl.find(q=>q.t===1&&!q.gk),d=m.dir[0];e.tt=tt;for(let n=0;n<N;n++){clear(m,p);e.x=60;e.y=34+R(-1.6,1.6);e.act='';e.cd=0;e.roll=-1;put(m,p,60-d*.6,34);m.phase='play';m.kick(p,d*22,0,0,'shot');m.b.shot={p,t:0,on:true};m.b.x=60;const k=m.b.kid;m.contact();if(m.b.kid!==k)h++}return h/N};
const B0=block([]),B1=block(['wall']);console.log('บล็อก',B0.toFixed(3),B1.toFixed(3));A(B1>B0*1.25);
// ตัวตัดเกม: ตัดบอลส่งแรงได้บ่อยขึ้น แต่ไม่ช่วยบล็อกลูกยิง
{const cut=(tt,N=6000)=>{const m=mk();let h=0;const p=m.pl.find(q=>q.t===0&&!q.gk),e=m.pl.find(q=>q.t===1&&!q.gk),d=m.dir[0];e.tt=tt;for(let n=0;n<N;n++){clear(m,p);e.x=60;e.y=34+R(-1.6,1.6);e.act='';e.cd=0;e.roll=-1;put(m,p,60-d*.6,34);m.phase='play';m.kick(p,d*18,0,0,'pass');m.b.off=null;m.b.x=60;const k=m.b.kid;m.contact();if(m.b.kid!==k)h++}return h/N},a=cut([]),b=cut(['cut']);console.log('ตัดบอล',a.toFixed(3),b.toFixed(3));A(b>a*1.3&&b<a*2.6)}
// เลี้ยงเดี่ยว: ช่วยเฉพาะตัวต่อตัว เท้าชั่งทอง: บอลยาวคลาดน้อยลง บอลสั้นเท่าเดิม
{const m=mk();m.foul=()=>{};const p=m.pl.find(q=>q.t===0&&!q.gk),E=m.pl.filter(q=>q.t===1&&!q.gk),win=n=>{let w=0;for(let i=0;i<4000;i++){clear(m,p);put(m,p,50,34);p.hold=0;p.act='';E.slice(0,n).forEach((e,j)=>{e.x=51;e.y=34+j});const e=E[0];e.tk=0;e.act='';e.cd=0;m.phase='play';const k=e.s.tk;m.tackle(e,false);if(e.s.tk>k)w++}return w/4000};
 p.tt=[];const a1=win(1),a2=win(2);p.tt=['solo'];const b1=win(1),b2=win(2);console.log('ถูกแย่ง ตัวต่อตัว',a1.toFixed(2),b1.toFixed(2),'โดนรุม',a2.toFixed(2),b2.toFixed(2));A(b1<a1-.06);A(Math.abs(b2-a2)<.05);
 const k=m.pl.find(q=>q.t===0&&!q.gk&&q!==p),sd=(tt,D,l)=>{p.tt=tt;clear(m,p);put(m,p,30,34);k.x=30+D;k.y=34;k.vx=k.vy=0;return[m.passPlan(p,k,l).sd,m.passHelp(p,k,l,null).sd]};for(const i of[0,1]){A(sd(['gold'],30,true)[i]<sd([],30,true)[i]*.7);A.equal(sd(['gold'],10,false)[i],sd([],10,false)[i])}}
// ตัวโหม่ง: โหม่งเข้ากรอบมากขึ้น
{const on=tt=>{const m=mk(),p=m.pl.find(q=>q.t===0&&!q.gk);let n=0;for(let i=0;i<4000;i++){clear(m,p);put(m,p,m.goalX(0)-m.dir[0]*20,34+R(-5,5));m.b.owner=null;m.b.z=1.9;p.tt=tt;p.act='';m.aerial(p,{u:1});if(m.b.shot&&m.b.shot.on)n++}return n/4000},a=on([]),b=on(['head']);console.log('โหม่งเข้ากรอบ',a.toFixed(2),b.toFixed(2));A(b>a+.04)}
// ผู้นำ: แรงขึ้นเมื่อเป็นกัปตันหรือทีมตามหลัง ไม่ซ้อนกัน และหมดเมื่อออกจากสนาม
{const m=mk(),L=m.pl.filter(p=>p.t===0),c=L.find(p=>p.cap),o=L.filter(p=>!p.cap);A.equal(m.led(0),0);o[0].tt=['lead'];o[1].tt=['lead'];m.captains();m.score=[0,0];A.equal(m.led(0),1);m.score=[0,1];A.equal(m.led(0),1.5);c.tt=['lead'];m.captains();near(m.led(0),2.1,1e-9,'กัปตัน');A.equal(m.led(1),0);for(const p of[c,o[0],o[1]])m.leave(p);A.equal(m.led(0),0)}
// ---------- อาชีพ ----------
const mkC=(pos,tr)=>X.Car.create(X.baseTeams(),'t14',{...X.genPlayer(pos,66),age:18,num:9,name:'x',tr});
{let C=mkC('ST',['curl','triv','sup']),p=X.Car.me(C);A.deepEqual([...p.tr],['curl']);A.deepEqual([...C.tu],['curl']);A.equal(C.tf,0);A.equal(X.Car.useTrait(C,'triv'),'');A.equal(p.tr.length,1,'ยังไม่ปลด');
 C.tot.a=12;C.tot.ap=40;C.m.trust=69;A.deepEqual([...X.Car.checkTraits(C)],['triv','head','solo']);A.deepEqual([...p.tr],['curl','triv']);C.m.trust=70;A.deepEqual([...X.Car.checkTraits(C)],['lead']);A.equal(p.tr.length,2);A(/2 อย่าง/.test(X.Car.useTrait(C,'lead')));X.Car.useTrait(C,'curl');X.Car.useTrait(C,'lead');A.deepEqual([...p.tr],['triv','lead']);A.equal(X.Car.checkTraits(C).length,0);A(X.Car.takeFresh().length===4);
 C=mkC('ST',[]);p=X.Car.me(C);A.equal(C.tf,1);X.Car.useTrait(C,'sup');A.equal(C.tf,1);X.Car.useTrait(C,'triv');A.equal(C.tf,0);A.deepEqual([...p.tr],['triv']);X.Car.useTrait(C,'curl');A.equal(p.tr.length,1);
 // เซฟเก่า
 C=mkC('CB',[]);p=X.Car.me(C);delete C.tu;delete C.tf;delete p.tr;C.tot={ap:55,g:16,a:2};C.stat.tk=25;C.m.trust=50;X.Car.upgrade(C);A.deepEqual([...C.tu],['curl','wall','head']);A.equal(C.tot.tk,25);A.equal(C.tf,1);const z=JSON.stringify(C);X.Car.upgrade(C);A.equal(JSON.stringify(C),z,'แปลงครั้งเดียว');A.equal(X.Car.takeFresh().length,0)}
// เวลาที่ใช้ปลด (ฤดูกาล) จากการจำลอง
{const out={};for(const[pos,k]of[['ST','curl'],['LW','curl'],['AM','triv'],['CM','triv'],['CB','wall'],['DM','wall'],['GK','sup'],['CM','lead'],['CM','gold'],['DM','gold'],['DM','cut'],['CM','cut'],['CB','head'],['LW','solo']]){const S=[];for(let i=0;i<14;i++){const C=mkC(pos,[]);C.tf=0;let g=0;while(!C.tu.includes(k)&&C.season<7&&g++<400){if(C.stage==='season'){C.m.until=99;X.Car.nextSeason(C);continue}if(C.stage!=='week'){C.stage='week';C.nat=null;continue}C.m.injTo=0;C.m.trust=Math.max(C.m.trust,70);X.Car.act(C,'t_'+({ST:'sho',GK:'gk',CB:'def',DM:'def'}[pos]||'pas'));const r=X.Car.role(C);X.Car.finishWeek(C,X.Car.sim(C,X.Car.lineup(C,X.Car.team(C),r!=='out'),X.Car.next(C).opp,r))}S.push(C.season-1+Math.min(18,C.week)/18)}S.sort((a,b)=>a-b);out[pos+' '+k]=+S[7].toFixed(1)}console.log('ฤดูกาลที่ใช้ปลด',JSON.stringify(out));for(const k in out)A(out[k]>=.5&&out[k]<=2.6,k+' '+out[k])}
console.log('PASS traits โค้งมากสุด',most.toFixed(2),'ม. มีติดตัว',JSON.stringify(cnt),'ไม่มี',(none/all.length*100).toFixed(0)+'%');
