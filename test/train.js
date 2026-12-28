// โหมดฝึกซ้อม: node test/train.js [ส่วน]  ส่วน = drills | score | stars | free | set | tut | career | long [รอบ]  (ไม่ใส่ = ทุกส่วน ยกเว้นตาราง stars)
const assert=require('assert');
const X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js','train.js'],'Match,Train,Car,baseTeams,genPlayer,clone,DIFF,byId,STATS');
const {Train,Car}=X,T=X.baseTeams(),DT=1/60,KS=['pac','sho','pas','dri','def','phy','gk'],R=Math.random,rnd=(a,b)=>a+R()*(b-a);
const I=o=>({mx:0,my:0,sprint:false,shoot:false,pass:false,thru:false,passH:false,thruH:false,sw:false,...o});
const mkRef=(pos,v)=>{const p=X.genPlayer(pos,60);p.id='u_me';p.num=9;if(v)for(const k in p.st)p.st[k]=k==='gk'&&pos!=='GK'?10:v;return p};
const ev=[];const mk=(o,ref=mkRef(o.drill==='gk'?'GK':'ST',70))=>{ev.length=0;let m=null;m=new Train({teams:X.clone([T[4],T[5]]),ref,diff:()=>1,on:(k,d)=>{assert(m,'ห้ามส่งเหตุการณ์ใน constructor');assert(k!=='sentoff'&&k!=='half'&&k!=='full',k);ev.push([k,d])},...o});return m};
const ok=m=>{for(const p of m.pl)if(!isFinite(p.x+p.y+p.vx+p.vy+p.fx+p.fy))throw Error('nan player '+m.kind);const b=m.b;if(!isFinite(b.x+b.y+b.z+b.vx+b.vy+b.vz))throw Error('nan ball '+m.kind);if(!m.pl.includes(m.me)||m.ctrl!==m.me)throw Error('lost user');
  for(const k of m.marks){if(k.p?!m.pl.includes(k.p):!isFinite(k.x+k.y))throw Error('mark '+k.k)}if(m.pts<0||m.pts!==Math.floor(m.pts))throw Error('pts')};
// บอทกดปุ่มเหมือนคน: q=ฝีมือ 0..1 มีเวลาตัดสินใจ และเล็งคลาดตามฝีมือ
const bot=(m,q)=>{
  const s={hold:0,th:0,plan:null,wait:0,k:-1,dir:[0,0]},lag=.34-.2*q,see=.9-.7*q,mis=(1-q)*.5;let next=0;const out=I();
  return()=>{
    out.pass=out.thru=false;const p=m.me,b=m.b,own=b.owner===p,kind=m.kind;
    if(!m.live){Object.assign(out,I());s.hold=0;s.age=0;next=0;s.th=m.t+see;return out}
    const go=(x,y,sp=true,e=mis*.35)=>{const a=Math.atan2(y-p.y,x-p.x)+rnd(-e,e);if(Math.hypot(x-p.x,y-p.y)<.25){out.mx=out.my=0}else{out.mx=Math.cos(a);out.my=Math.sin(a)}out.sprint=sp};
    if(s.hold>0){out.shoot=--s.hold>0;return out}
    if(m.t<next&&kind!=='phy')return out;next=m.t+(kind==='pac'?.06+.25*(1-q):.05+.1*(1-q));
    if(kind==='pac'){const g=m.gates[0],h=m.gates[1],near=Math.abs(p.x-g.x)<1.2;const sd=Math.sign(p.x-g.x)||1,y=Math.max(g.y-1.1,Math.min(g.y+1.1,h.y));const e=mis*.9;near||Math.abs(p.y-y)<1.3?go(g.x-sd*2,y,true,e):go(g.x+sd*.6,y,true,e)}
    else if(kind==='sho'){if(own){if(m.t<s.th){go(105,34,false);return out}const up=p.y>34?-1:1,sd=R()<.75?up:-up;out.mx=.63;out.my=sd*(.78+rnd(-mis,mis)*.6);out.sprint=false;s.hold=Math.round(60*(R()<.3?.68:.12)+rnd(-14,14)*(1-q))+3;out.shoot=true}else{out.mx=out.my=0}}
    else if(kind==='pas'){if(own){const a=m.lit,D=Math.hypot(a.x-p.x,a.y-p.y);go(a.x,a.y,false,mis*.6);const l=m.pl.some(e=>{if(!e.t)return false;const u=((e.x-p.x)*(a.x-p.x)+(e.y-p.y)*(a.y-p.y))/D;return u>0&&u<D&&Math.abs((e.x-p.x)*(a.y-p.y)-(e.y-p.y)*(a.x-p.x))/D<1.6});if(m.t<s.th)return out;if(l&&R()<q&&m.age<3)return out;R()<.1?out.thru=true:out.pass=true}else out.mx=out.my=0}
    else if(kind==='dri'){if(!own){go(b.x,b.y);return out}let bv=-99,ba=0;for(let k=-5;k<=5;k++){const a=k*.3;let v=-Math.abs(k)*.3;const y=p.y+Math.sin(a)*5;if(y<19||y>49)v-=6;for(const e of m.pl)if(e.t&&e.x>p.x-1)for(const r of[2,4,6]){const d=Math.hypot(e.x+e.vx*r/12-p.x-Math.cos(a)*r,e.y+e.vy*r/12-p.y-Math.sin(a)*r);if(d<3.4)v-=(3.4-d)*(.5+.7*q)}v+=rnd(-mis,mis);if(v>bv){bv=v;ba=a}}out.mx=Math.cos(ba);out.my=Math.sin(ba);out.sprint=true}
    else if(kind==='def'){const o=b.owner;if(!o||own){go(b.x,b.y);return out}const D=Math.hypot(b.x-p.x,b.y-p.y);D>6?go(o.x-3,o.y+o.vy*.3,true):go(b.x+o.vx*.15,b.y+o.vy*.15,true);if(D<1.45+.1*q&&p.tk<=0){if(R()<.12)out.thru=true;else out.sprint=true}else if(R()<(1-q)*.03)out.thru=true}
    else if(kind==='phy'){out.mx=.75;out.my=(R()<.5?-1:1)*.6;if(!b.owner&&!m.air&&b.kind==='pass'&&b.vy&&s.k!==b.kid){if(s.ck!==b.kid){s.ck=b.kid;s.tm=.2+rnd(-1,1)*(.04+.4*(1-q))}const t=(p.y-b.y)/b.vy;if(t>0&&t<=s.tm){s.k=b.kid;s.hold=5;out.shoot=true}}}
    else if(kind==='gk'){let y=34,x=1.8;if(b.shot){if(!s.sa||s.sk!==b.kid){s.sk=b.kid;s.sa=m.t+lag;s.e=rnd(-1,1)*mis*2}if(m.t>s.sa)y=b.y+b.vy*(p.x-b.x)/b.vx+s.e;else y=p.y}else{const e=b.owner;if(e)y=34+(e.y-34)*.12+(q>.7?e.fy*1.5:0)}Math.abs(y-p.y)<.35&&Math.abs(p.x-x)<1?(out.mx=out.my=0):go(x,y,true,0)}
    return out}};
const play=(k,v,q,pos)=>{const m=mk({mode:'drill',drill:k},mkRef(pos||(k==='gk'?'GK':'ST'),v)),f=bot(m,q);let n=0,dead=0,sum=0,sc=0,seen=0;
  while(!m.over){if(++n>3700)throw Error('no end '+k);const l=m.live;m.step(DT,f?f():I());ok(m);if(!m.live&&!m.over){dead+=DT;if(dead>1.01)throw Error('gap '+k+' '+dead)}else dead=0;if(k!=='pac'&&m.live&&m.age>16)throw Error('stuck '+k);
    for(;seen<ev.length;seen++)if(ev[seen][0]==='pt'){const d=ev[seen][1];assert(Number.isInteger(d.v)&&typeof d.msg==='string');sum=Math.max(0,sum+d.v)}}
  assert(n>=3599&&n<=3602,k+' steps '+n);assert.equal(m.left,0);assert.equal(sum,m.pts,k+' pts');assert(m.tally.ok<=m.tally.n);return m};
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,qt=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*p)];

const PART={
  // ทุกด่าน ทุกตำแหน่ง จบตามเวลา ไม่ค้าง แต้มตรงกับที่แจ้ง
  drills(){
    for(const pos of['GK','CB','LB','DM','AM','RW','ST'])for(const k of KS){const m=play(k,rnd(35,95),rnd(0,1),pos);if(k==='gk')assert.equal(m.drill,pos==='GK'?'gk':'def');assert.equal(m.me.gk,m.drill==='gk')}
    // ไม่กดอะไรเลย หรือกดมั่ว ก็ต้องจบและไม่ได้ดาว/ไม่พัง
    const idle=[];for(const k of KS)for(const wild of[0,1])for(let i=0;i<3;i++){const m=mk({mode:'drill',drill:k});let n=0,g=I();while(!m.over&&++n<3700){if(wild&&n%8===0)g=I({mx:rnd(-1,1),my:rnd(-1,1),sprint:R()<.5,shoot:R()<.4,pass:R()<.2,thru:R()<.2,passH:R()<.4,thruH:R()<.4});m.step(DT,g);g.pass=g.thru=false;ok(m);if(!n%600)m.giveBall()}assert(m.over,k);if(!wild)k==='gk'?idle.push(m.pts):assert.equal(m.stars,0,'idle '+k+' '+m.pts)}
    assert(mean(idle)<Train.STARS.gk[0]*.85,'ยืนเฉย gk '+idle);
    // giveBall ระหว่างด่านไม่ให้แต้มและไม่พัง
    for(const k of KS){const m=mk({mode:'drill',drill:k});for(let i=0;i<300;i++){if(i%20===0)m.giveBall();m.step(DT,I())}assert(m.pts===0||k==='gk');ok(m)}
    // หมดเวลาแล้วนิ่ง
    {const m=play('sho',70,.5),p=m.pts;for(let i=0;i<120;i++)m.step(DT,I({shoot:true}));assert(m.over&&m.pts===p)}},
  // ค่า 85 ได้แต้มเฉลี่ยมากกว่าค่า 60 เมื่อฝีมือเท่ากัน และดาวเป็นไปตามเกณฑ์
  score(){const row={};for(const k of KS){const f=(v,n)=>mean(Array.from({length:n},(_,i)=>play(k,v,i%2?.4:.9).pts));let a=f(60,10),b=f(85,10);if(b<=a){a=f(60,60);b=f(85,60)}row[k]=a.toFixed(1)+' -> '+b.toFixed(1);assert(b>a,k+' 85 ต้องมากกว่า 60: '+row[k])}console.log('60 -> 85',JSON.stringify(row))},
  stars(){this.table(60)},
  table(N){const rows={};for(const k of KS){const g=(v,q)=>Array.from({length:N},()=>{const m=play(k,v,q);return m.pts}),a=g(60,.4),b=g(85,.4),c=g(85,.9),d=g(60,.9),st=a=>mean(a.map(v=>Train.STARS[k].filter(x=>v>=x).length));
      rows[k]={'60 p10-p90':qt(a,.1)+'-'+qt(a,.9),'60 พอใช้':mean(a).toFixed(1),'p25-p75':qt(a,.25)+'-'+qt(a,.75),'85 พอใช้':mean(b).toFixed(1),'60 เก่ง':mean(d).toFixed(1),'85 เก่ง':mean(c).toFixed(1),' p25-p75':qt(c,.1)+'/'+qt(c,.25)+'/'+qt(c,.5)+'/'+qt(c,.75),เกณฑ์:Train.STARS[k].join('/'),'ดาว60':st(a).toFixed(2),'ดาว85เก่ง':st(c).toFixed(2)};
      this.fails=this.fails||[];if(mean(b)<=mean(a))this.fails.push(k+' 85<=60');const s1=st(a),s3=st(c);if(s1<.6||s1>1.6)this.fails.push(k+' ดาว60 '+s1);if(s3<1.9)this.fails.push(k+' ดาว85 '+s3)}
    console.table(rows);assert.deepEqual(this.fails,[])},
  // สนามอิสระ
  free(){
    for(const pos of['ST','GK','CB'])for(const[a,b,k]of[[0,0,true],[0,0,false],[3,3,true],[10,10,true],[0,10,true],[10,0,false],[1,1,true]]){const m=mk({mode:'free',mates:a,foes:b,keepers:k},mkRef(pos,70));let g=I(),far=0,loose=0;
      assert.equal(m.pl.length,1+a+b+(k?2:0));
      for(let n=0;n<60*20;n++){if(n%10===0)g=I({mx:rnd(-1,1),my:rnd(-1,1),sprint:R()<.6,shoot:R()<.3,pass:R()<.15,thru:R()<.15,passH:R()<.3,thruH:R()<.3});m.step(DT,g);g.pass=g.thru=false;ok(m);assert(!m.over&&m.me.sta===1&&!m.pl.some(p=>p.red||p.yel));
        far=m.phase==='dead'?far+DT:0;assert(far<2,'dead '+far);loose=m.slow;assert(loose<3)}
      // บอลออก: กลับมาที่เท้าเอง
      m.b.owner=null;m.b.x=50;m.b.y=-1;m.phase='play';m.live=true;let c=0;while(m.b.owner!==m.me&&c++<120)m.step(DT,I());assert(c<70,'ball back '+c);
      // ประตู
      Object.assign(m.b,{owner:null,x:105.2,y:34,z:.5,vx:9,vy:0,last:m.me,lastT:0});m.step(DT,I());assert(ev.some(e=>e[0]==='goal'));c=0;while(m.b.owner!==m.me&&c++<150)m.step(DT,I());assert(c<100,'after goal');
      // บอลตาย
      for(const p of m.pl)if(p!==m.me){p.x=5;p.y=5;p.act='down';p.actT=9}Object.assign(m.b,{owner:null,x:90,y:60,z:0,vx:0,vy:0});c=0;while(m.b.owner!==m.me&&c++<400)m.step(DT,I());assert(c<200,'dead ball '+c);
      m.b.owner=m.pl[1]||null;m.giveBall();assert(m.b.owner===m.me&&m.phase==='play');
      m.setOpt({mates:5,foes:2,keepers:true});assert.equal(m.pl.length,10);ok(m);for(let i=0;i<300;i++){m.step(DT,I({mx:1}));ok(m)}m.setOpt({mates:0,foes:0,keepers:false});for(let i=0;i<300;i++){m.step(DT,I({mx:1}));ok(m)}assert.equal(m.pl.length,1)}},
  // ลูกตั้งเตะ
  set(){
    const L=[{type:'pen'}];for(const dist of[18,22,26,30])for(const side of[-1,0,1])L.push({type:'fk',dist,side});L.push({type:'corner',side:-1},{type:'corner',side:1});const res={};
    for(const s of L)for(const pos of['ST','GK']){const m=mk({mode:'set',setp:s},mkRef(pos,80));let g=I(),hold=0,n=0,wait=0,kicks=0,was='set',pr=0;assert.equal(m.phase,'set');
      if(s.type==='fk'){assert(Math.abs(Math.hypot(105-m.b.x,34-m.b.y)-s.dist)<.01);assert(Math.sign(Math.round(m.b.y-34))===s.side)}if(s.type==='corner')assert(m.b.y<34===s.side<0);
      for(let i=0;i<9*60;i++)m.step(DT,I());assert.equal(m.phase,'set','ไม่เตะเอง');
      while(m.tally.n<5){if(++n>60*200)throw Error('set stuck '+JSON.stringify(s)+m.phase);
        if(m.phase==='set'){assert(m.taker===m.me&&m.hasBall(m.me));if(wait++>40){if(s.type==='corner'){if(!hold){g=I({mx:-.3,my:m.b.y<34?.95:-.95,pass:true,passH:true});hold=1}else{g.pass=false;if(++hold>35)g.passH=false;if(m.preview())pr++}}else{if(!hold)g=I({mx:.6,my:(R()<.5?-1:1)*.7,shoot:true});if(++hold>25)g.shoot=false;if(m.preview())pr++}}}
        else{wait=hold=0;g=I()}
        m.step(DT,g);if(was==='set'&&m.phase==='play')kicks++;was=m.phase;ok(m)}
      assert(pr>0,'preview');assert(kicks>=m.tally.n);const pts=ev.filter(e=>e[0]==='pt');assert.equal(pts.length,m.tally.n);assert.equal(pts.filter(e=>e[1].v>0).length,m.tally.ok);const a=res[s.type]=res[s.type]||[0,0];a[0]+=m.tally.ok;a[1]+=m.tally.n;
      m.setOpt({type:'corner',side:1});assert(m.phase==='set'&&m.tally.n===0&&m.r.type==='corner');m.setOpt({type:'fk',dist:26,side:0});assert(Math.abs(m.b.x-79)<.01);m.giveBall();assert.equal(m.phase,'set')}
    console.log('set ok/n',JSON.stringify(res));assert(res.pen[0]>0&&res.fk[0]+res.corner[0]>0)},
  // บทสอน: ผ่านครบ 7 ขั้นด้วยปุ่มจริง
  tut(){
    const ids=['move','sprint','pass','thru','shoot','defend','air'];let worst=0;
    for(let r=0;r<60;r++){const m=mk({mode:'tut'},mkRef(['ST','GK','CB'][r%3],[25,60,95][r%3]));let n=0,h=0,g=I(),was='';
      while(!m.over){if(++n>60*150)throw Error('tut stuck '+JSON.stringify(m.tut));const p=m.me,b=m.b,U=m.tut,own=b.owner===p,key=U.id+U.sub;if(key!==was){was=key;h=0;g=I()}g.pass=g.thru=false;
        const to=(x,y,l=1)=>{const L=Math.hypot(x-p.x,y-p.y)||1;g.mx=(x-p.x)/L*l;g.my=(y-p.y)/L*l};
        if(!m.live){g=I();h=0}
        else if(U.id==='move'){to(m.marks[0].x,m.marks[0].y)}else if(U.id==='sprint'){to(m.marks[0].x,m.marks[0].y);g.sprint=r%2===0||n>900}
        else if(U.id==='pass'||U.id==='thru'){to(m.tm.x,m.tm.y,.5);if(own&&m.age>.4){const k=U.id,hd=U.sub==='hold'||(k==='thru'&&r%2);if(!h){g[k]=true;g[k+'H']=hd;h=1}else if(++h>30){g[k+'H']=false;if(h>40)h=0}}}
        else if(U.id==='shoot'){to(105,34,.5);if(own&&m.age>.3){h++;g.shoot=h<20;if(h>30)h=0}}
        else if(U.sub==='second'){g=I({shoot:m.age>.3})}
        else if(U.sub==='call'){g=I();if(m.age>.3&&h++%30===0)R()<.5?g.pass=true:g.shoot=true}
        else if(U.id==='defend'){const o=b.owner||b;to(o.x,o.y);if(Math.hypot(b.x-p.x,b.y-p.y)<1.4&&p.tk<=0)g.sprint=U.sub!=='slide',U.sub==='slide'&&(g.thru=true)}
        else{g.mx=.7;g.my=.3;const t=(p.y-b.y)/b.vy;g.shoot=!b.owner&&b.kind==='pass'&&t>.05&&t<.22}
        m.step(DT,g);ok(m)}
      worst=Math.max(worst,n/60);assert.deepEqual(ev.filter(e=>e[0]==='step').map(e=>e[1].id),ids)}
    // ไม่ทำอะไร หรือกดมั่ว ไม่ผ่านเองและไม่ค้าง แล้วข้ามได้
    const m=mk({mode:'tut'});for(let s=0;s<7;s++){assert.equal(m.tut.i,s);assert.equal(m.tut.id,ids[s]);for(let i=0;i<60*20;i++){m.step(DT,I());ok(m)}assert.equal(m.tut.i,s,'ผ่านเอง '+ids[s]);m.skip()}assert(m.over&&!ev.some(e=>e[0]==='step'));
    for(let r=0;r<12;r++){const m=mk({mode:'tut'});let g=I(),gap=0;for(let n=0;n<60*60&&!m.over;n++){if(n%10===0)g=I({mx:rnd(-1,1),my:rnd(-1,1),sprint:R()<.5,shoot:R()<.3,pass:R()<.2,thru:R()<.2,passH:R()<.3,thruH:R()<.3});m.step(DT,g);g.pass=g.thru=false;ok(m);gap=m.live?0:gap+DT;assert(gap<2);if(n%600===599)m.skip()}}
    console.log('tut worst',worst.toFixed(0)+'s')},
  // XP ตามดาว
  career(){
    const make=pos=>{const C=Car.create(X.baseTeams(),'t14',{...X.genPlayer(pos||'ST',60),age:17});C.m.energy=90;const p=Car.me(C);p.st.sho=60;p.pot=99;return C},Mth=[.6,1,1.25,1.5];
    // XP รวมที่ได้ = แต้มที่ขึ้นแล้ว + ที่ค้าง
    const total=(C,k,from)=>{let s=C.m.xp[k]||0;for(let v=from;v<Car.me(C).st[k];v++)s+=Car.need(v,k);return s};
    for(let n=0;n<50;n++)for(let s=0;s<4;s++){const C=make();C.m.morale=rnd(0,100);C.m.energy=rnd(10,100);if(n%2)C.m.items.boots=1;if(n%3)C.m.items.trainer=1;C.m.xp.sho=rnd(0,10);const x0=C.m.xp.sho,D=X.clone(C),e=C.m.energy,t=C.m.trust,a=C.acts;Car.takeFresh();
      Car.act(D,'t_sho');const full=total(D,'sho',60)-x0;const r=Car.drillStart(C,'sho');assert(r.tok&&typeof r.msg==='string');assert.equal(r.tok.k,'sho');assert(Math.abs(r.tok.g-full)<1e-9);assert(Math.abs(total(C,'sho',60)-x0-full*.6)<1e-9,'ออกกลางคัน = 60%');
      assert.equal(C.acts,a-1);assert.equal(C.acts,D.acts);assert.equal(C.m.energy,D.m.energy);assert(Math.abs(C.m.energy-Math.max(0,e-15))<1e-9);assert.equal(C.m.trust,D.m.trust);assert(C.m.trust>=t);
      const c=X.clone(C),msg=Car.drillEnd(C,r.tok,s);assert(msg.length>3);assert(Math.abs(total(C,'sho',60)-x0-full*Mth[s])<1e-9,'ดาว '+s);assert.equal(C.acts,c.acts);assert.equal(C.m.energy,c.m.energy);assert.equal(C.m.injTo,c.m.injTo);assert.equal(C.m.trust,c.m.trust);
      const z=JSON.stringify(C);Car.drillEnd(C,r.tok,3);assert.equal(JSON.stringify(C),z,'รับซ้ำไม่ได้')}
    const no=(f,re)=>{const C=make();f(C);const z=JSON.stringify(C),r=Car.drillStart(C,'sho');assert(re.test(r.err),r.err);assert(!r.tok);assert.equal(JSON.stringify(C),z)};
    no(C=>C.m.injTo=C.day+20,/บาดเจ็บ/);no(C=>C.m.energy=9,/เหนื่อย/);no(C=>C.acts=0,/ไม่มีกิจกรรม/);no(C=>C.stage='event',/ไม่มีกิจกรรม/);
    {const C=make();assert(Car.drillStart(C,'gk').err)}{const C=make('GK');assert(Car.drillStart(C,'gk').tok)}{const C=make();C.m.injTo=C.day+20;assert.equal(Car.act(C,'t_sho'),'ยังบาดเจ็บ ซ้อมหนักไม่ได้');assert.equal(C.acts,2)}
    // โอกาสเจ็บเท่ากับซ้อมอัตโนมัติ
    {let a=0,b=0;const N=12000,C=make(),z=C.m;for(let i=0;i<N;i++){z.energy=30;z.injTo=0;C.acts=2;z.xp={};C.news=[];Car.drillStart(C,'pas');if(z.injTo)a++;z.energy=30;z.injTo=0;C.acts=2;z.xp={};Car.act(C,'t_pas');if(z.injTo)b++}assert(Math.abs(a-b)/N<.02&&a/N>.09&&a/N<.15,a/N+' '+b/N)}
    // ปลดล็อกทักษะ ไม่ว่าจะเกิดตอนเริ่มหรือตอนจบ ต้องอยู่ในข้อความตอนจบ
    for(const left of[.1,8]){const C=make(),p=Car.me(C);p.st.sho=74;C.m.xp.sho=Car.need(74,'sho')-left;Car.takeFresh();const r=Car.drillStart(C,'sho'),m=Car.drillEnd(C,r.tok,3);assert.equal(p.st.sho,75);assert(/เท้าสังหาร สีเงิน/.test(m),m);assert.equal(Car.takeFresh().length,0)}
    // ใช้ทีมอาชีพจริงกับ Train
    {const C=make(),t=X.clone(Car.team(C)),m=mk({mode:'drill',drill:'sho',teams:[t,X.clone(C.teams.find(x=>x.id!==C.club))]},X.byId(t,C.meId));assert.equal(m.me.ref.id,C.meId);for(let i=0;i<600;i++){m.step(DT,I());ok(m)}}},
  // เล่นซ้ำมาก ๆ เพื่อหาข้อผิดพลาดที่เกิดน้อย
  long(){for(let i=0;i<(+process.argv[3]||4);i++)for(const k of KS)play(k,rnd(30,99),rnd(0,1),k==='gk'?'GK':['ST','GK','CB','LW'][i%4])}
};
const w=process.argv[2],L=w?[w]:['drills','score','free','set','tut','career','long'];
for(const k of L){const t=Date.now();PART[k]();console.log('train',k,'ok',((Date.now()-t)/1000).toFixed(1)+'s')}
