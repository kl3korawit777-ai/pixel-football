// โหมดฝึกซ้อม: ใช้ฟิสิกส์ AI การเล็ง และลูกกลางอากาศของ Match ทั้งหมด เปลี่ยนเฉพาะคนในสนาม การเริ่มบอลใหม่ และการนับแต้ม
// ทีมผู้เล่น = 0 บุกไปทาง x=105 เสมอ ไม่ยุ่งกับหน้าจอ จึงทดสอบแบบไม่มีเบราว์เซอร์ได้
const DRILL_SEC=60;
// คู่ซ้อมในด่านมีค่าพลังคงที่ แต้มและดาวจึงเทียบกันได้ไม่ว่าจะอยู่ทีมไหนหรือตั้งความยากเท่าไร
const DRILL_ST={pac:70,sho:72,pas:72,dri:68,def:66,phy:68,gk:66};
const TUT=['move','sprint','pass','thru','shoot','defend','air'],TUTSUB={pass:['tap','hold'],defend:['tackle','slide','second','call']};
class Train extends Match{
  constructor(o){
    super(Train.prep(o));
    this.mode=o.mode;this.drill=o.mode==='drill'?Train.drillFor(o.drill,o.ref):null;this.kind=this.drill||this.mode;
    this.pts=0;this.left=DRILL_SEC;this.tally={n:0,ok:0};this.marks=[];this.live=false;this.wait=0;this.age=0;this.nob=false;this.score=[0,0];
    this.free={mates:o.mates??3,foes:o.foes??3,keepers:o.keepers!==false};this.setp={type:'pen',dist:22,side:0,...o.setp};
    this.tut=this.mode==='tut'?{i:0,n:TUT.length,id:TUT[0]}:null;
    const me=this.me=this.ctrl,pl=this.pl;
    this.A=pl.filter(p=>p.t===0&&!p.gk&&p!==me).sort((a,c)=>c.slot[1]-a.slot[1]);while(this.A.length<10){const u=new Set(this.all.map(p=>p.ref)),q=this.bench[0].find(x=>!u.has(x)&&x.pos!=='GK')||genPlayer('CM',68);this.A.push(this.mk(q,0,['CM',.5,.5],5))} // เพื่อนคนที่ 10 มาจากม้านั่ง
    this.B=pl.filter(p=>p.t===1&&!p.gk).sort((a,c)=>a.slot[1]-c.slot[1]);
    this.KA=pl.find(p=>p.t===0&&p.gk&&p!==me)||null;this.KB=pl.find(p=>p.t===1&&p.gk);
    if(this.drill)this.boss=[null,null];if(this.drill)for(const p of pl)if(p!==me){p.tt=[];p.st={...DRILL_ST};p.ref={...p.ref,st:p.st}}
    this.ready=true;this.first1=true;this.setup();this.up=true; // ก่อนหน้านี้ไม่ส่งเหตุการณ์ เพราะหน้าจอยังไม่ได้รับตัวแปร m
  }
  // ด่านผู้รักษาประตูมีเฉพาะ GK ถ้าคนอื่นหลุดเข้ามาให้เป็นด่านรับแทน
  static drillFor(k,ref){return k==='gk'&&ref.pos!=='GK'?'def':k}
  static prep(o){
    const [A,B]=o.teams,ref=o.ref,gk=o.mode==='drill'&&Train.drillFor(o.drill,ref)==='gk';
    for(const T of[A,B]){T.players=T.players.filter(p=>p.id!==ref.id);if(!T.players.some(p=>p.pos==='GK'))T.players.push(genPlayer('GK',68));while(T.players.length<12)T.players.push(genPlayer('CM',68));autoXI(T)}
    A.players.push(ref);let i=0;
    if(!gk){if(ref.pos!=='GK'){autoXI(A,ref.id);i=A.xi.indexOf(ref.id)}if(!i)i=FORMS[A.form].findIndex(s=>s[0]==='ST')} // GK ในแบบฝึกอื่นเล่นเป็นกองหน้า
    autoXI(A,null,[ref.id]);A.xi[i]=ref.id;
    return{teams:[A,B],human:0,lock:ref.id,mins:Infinity,offside:false,diff:o.diff,on:o.on}}
  // ดักเหตุการณ์ของ Match ก่อนส่งต่อให้หน้าจอ
  set on(f){this._on=f;this._ev=(k,d)=>{if(k==='sentoff'||k==='half'||k==='full')return;if(this.ready)this.ev(k,d);if(this.up)this._on(k,d)}}
  get on(){return this._ev}
  get stars(){const s=Train.STARS[this.drill];return s?s.filter(v=>this.pts>=v).length:0}
  surge(){}
  ai(p){return this.drill?p.t?DIFF[1]:TEAMAI:this.mode==='tut'?p.t?DIFF[0]:TEAMAI:super.ai(p)}

  // ---------- วงรอบ ----------
  step(dt,inp){
    if(this.over){this.t+=dt;return}
    if(this.drill&&(this.left=Math.max(0,this.left-dt))<1e-6){this.left=0;this.over=true;this.charge=0;this.aim=null;this.on('whistle',{end:2});return}
    if(this.phase==='set')this.timer=Math.min(this.timer,5); // ไม่มีการเตะแทนเมื่อรอนาน
    super.step(dt,inp);this.tick(dt,inp)}
  tick(dt){
    for(const p of this.pl)p.sta=1; // ไม่เหนื่อยในสนามซ้อม
    if(!this.live){if((this.wait-=dt)<=0)this.setup();return}
    this.age+=dt;if(this.shT>0)this.shT+=dt;const b=this.b;this.slow=!b.owner&&Math.hypot(b.vx,b.vy)<.4&&b.z<.1?this.slow+dt:0;
    this['t_'+this.kind](dt)}
  // จบหนึ่งครั้ง แล้วเริ่มใหม่ในอีก d วินาที (dead = บอลตายแล้ว)
  done(d=.7,dead){this.live=false;this.wait=d;if(dead)this.kill()}
  kill(){this.phase='dead';this.timer=1e9;if(this.mode!=='set')this.r={type:'train',t:0,x:52.5,y:34}}
  pt(v,msg){this.pts=Math.max(0,this.pts+v);this.on('pt',{v,msg})}
  // จบหนึ่งครั้งพร้อมแต้ม
  end(v,msg,ok=v>0,d=.7,dead){if(!this.live)return;this.tally.n++;if(ok)this.tally.ok++;this.done(d,dead);this.pt(v,msg)}
  setup(){
    if(this.fin){this.over=true;return}
    const b=this.b;this.live=true;this.wait=this.age=this.shT=this.slow=0;this.phase='play';this.timer=0;this.taker=null;this.charge=0;this.aim=null;this.airT=0;this.callT=0;this.shBlock=!!(this.inp&&this.inp.shoot);
    Object.assign(b,{vx:0,vy:0,vz:0,z:0,owner:null,to:null,shot:null,off:null,from:null,assist:null,kid:b.kid+1});this.r=this.r||{type:'train'};this.r.live=null;
    this['s_'+this.kind]();this.predT=0;this.first1=false}
  restart(...a){if(!this.ready)return super.restart(...a);if(this.live)this.done(.8);this.kill()}
  autoSub(){}
  hurt(){return null} // สนามซ้อมไม่มีบาดเจ็บในสนาม
  runOut(){this.over=true}
  red(){}
  giveBall(){
    if(this.over||this.fin||this.nob&&this.drill)return;
    this.setup()}
  setOpt(o){
    if(this.mode==='free'){Object.assign(this.free,o);this.squad();const b=this.b,q=this.pl;if(!q.includes(b.to))b.to=null;if(b.owner&&!q.includes(b.owner))this.setup();this.predT=0}
    else if(this.mode==='set'){this.setp={...this.setp,...o};this.tally={n:0,ok:0};this.setup()}} // เปลี่ยนจุดเตะ = เริ่มนับใหม่
  skip(){if(this.mode!=='tut'||this.over)return;if(this.fin||this.tut.i>=TUT.length-1){this.over=true;return}this.toStep(this.tut.i+1);this.setup()}

  // ---------- ตัวช่วยจัดฉาก ----------
  put(p,x,y,job){if(p===this.me&&!this.first1&&Math.hypot(p.x-x,p.y-y)>6)this.fade=.22;Object.assign(p,{x,y,vx:0,vy:0,act:'',actT:0,cd:0,tk:0,hold:0,run:0,roll:-1,hands:false,think:.3,got:-1,job:job||null,tx:x,ty:y,sprint:false});return p}
  face(p,x,y){const L=Math.hypot(x-p.x,y-p.y)||1;p.fx=(x-p.x)/L;p.fy=(y-p.y)/L}
  use(...l){this.pl=[this.me,...l.filter(Boolean)]}
  hold(p,s=.5){const b=this.b;for(const q of this.pl)q.hands=false;Object.assign(b,{owner:p,x:p.x+p.fx*.75,y:p.y+p.fy*.75,z:0,vx:0,vy:0,vz:0,last:p,lastT:p.t,to:null,shot:null,from:null});p.hold=s;p.got=-1;if(p.act!=='')p.act='';this.poss_t=p.t}
  keep(k){this.home(k);this.put(k,k.tx,k.ty);this.face(k,this.b.x,this.b.y)}
  // โยนบอลให้ตกที่ (x,y) สูง h
  loft(p,x,y,h,to){const b=this.b,D=Math.hypot(x-b.x,y-b.y),T=.75+D*.027;b.z=.1;this.kick(p,(x-b.x)/T,(y-b.y)/T,(h-.1+4.9*T*T)/T,'pass',to)}
  home(p){if(p===this.me){p.tx=p.x;p.ty=p.y;return}super.home(p)}
  place(p){if(this.mode==='set'&&this.r&&this.r.type!=='train')return super.place(p);if(p.job){p.tx=p.x;p.ty=p.y}else this.home(p)}
  keeper(p,dt){
    if(p===this.me){p.tx=p.x;p.ty=p.y;return} // ผู้เล่นต้องขยับเอง ไม่มีตัวช่วยเดินให้
    if((this.drill||this.mode==='tut')&&!(this.b.shot&&this.b.shot.t!==p.t)){this.home(p);return} // ในด่านไม่วิ่งออกมาตัดบอล
    super.keeper(p,dt)}
  // หน้าที่ของคู่ซ้อม (job) ไม่มีหน้าที่ = AI ปกติ
  canSecond(p){return !this.drill&&!(this.mode==='tut'&&this.tut.sub!=='second')&&super.canSecond(p)}
  brain(p,dt){
    const j=p.job,b=this.b,me=this.me;if(!j||p===me||p===this.sec||(!b.owner&&b.to===p))return super.brain(p,dt);
    p.sprint=false;p.tx=p.x;p.ty=p.y;
    if(j.k==='hold'){if(b.owner!==p){p.tx=j.x+(j.r?Math.cos(this.t*.9+p.seed)*j.r:0);p.ty=j.y+(j.r?Math.sin(this.t*1.1+p.seed)*j.r:0);p.sprint=dist(p,{x:p.tx,y:p.ty})>4}}
    else if(j.k==='call'){if(b.owner===p){if(this.callT>0){this.callT=0;this.pass(p,me)}else this.face(p,me.x,me.y)}}
    else if(j.k==='guard'){ // กองหลังเฝ้าแถวของตัวเอง ถูกผ่านแล้วไม่ไล่ต่อ
      if(b.owner===p||!this.live)return;const D=dist(p,b);
      if(b.owner===me&&D<7.5&&me.x<p.x+1.2){p.tx=me.x+me.vx*.3+.5;p.ty=me.y+me.vy*.3;p.sprint=D>2.5;if(D<1.6&&p.tk<=0&&Math.random()<dt*3.2)this.tackle(p,Math.random()<.12)}
      else if(me.x<p.x){p.tx=j.x;p.ty=clamp(me.y,j.y-6,j.y+6)}}
    else if(j.k==='run'){ // คนเลี้ยงบอลหนี
      if(b.owner!==p){if(!b.owner&&this.live){p.tx=b.x;p.ty=b.y;p.sprint=true}return}
      const D=dist(p,me),ahead=me.x<p.x+.5;let dx=-1,dy=clamp((j.y-p.y)*.05,-.5,.5)+Math.sin(this.t*1.7+p.seed)*.35;if(D<6.5&&ahead){const s=Math.sign(p.y-me.y)||1;dy=p.y<9?1:p.y>59?-1:s*(1.15-D*.08)}
      p.tx=p.x+dx*4;p.ty=clamp(p.y+dy*4,4,64);p.sprint=D<4.5&&Math.sin(this.t*2.3+p.seed*3)>-.2}
    else if(j.k==='stroll'&&b.owner===p){const a=this.t*.5+p.seed;p.tx=p.x+Math.cos(a)*.35;p.ty=clamp(p.y+Math.sin(a)*.35,5,63)}}

  // ---------- จุดเชื่อมกับ Match ----------
  // ลูกโยน: ผู้เล่นขยับไปดักบอลตั้งแต่ระดับหัว ไม่รอให้ตกถึงพื้น
  reach(p){if(p===this.me&&this.b.kind==='pass'&&this.b.to===p&&(this.kind==='phy'||this.kind==='tut')){const s=this.maxV(p,true);for(const q of this.pred)if(q.z<2.1&&Math.hypot(q.x-p.x,q.y-p.y)<=s*q.t+.5)return q}return super.reach(p)}
  predict(){if(this.nob){this.pred=[];this.first=[null,null];for(const p of this.pl)p.it=null;this.lines();return}super.predict()}
  ball(dt){if(this.nob){const b=this.b;Object.assign(b,{x:this.me.x,y:this.me.y,z:99,vx:0,vy:0,vz:0,owner:null});return}super.ball(dt)} // ไม่มีบอล: ซ่อนไว้เหนือจอ กล้องยังตามผู้เล่นได้
  contact(){if(!this.nob)super.contact()}
  ev(k,d){if(this.live){const f=this['e_'+this.kind];if(f)f.call(this,k,d||{})}}
  gain(p,hands){super.gain(p,hands);if(this.live){const f=this['g_'+this.kind];if(f)f.call(this,p,hands)}}
  humanPass(p,inp,thru,pow,keep,up){this.hp={thru:!!thru,pow};super.humanPass(p,inp,thru,pow,keep,up)}
  doPass(p,r){const me=p===this.me;if(me)this.lp={m:r.m,a:r.a,x:p.x,y:p.y};super.doPass(p,r);if(me&&this.live&&this.mode==='tut')this.p_tut(r)}
  strike(p,...a){super.strike(p,...a);if(this.live){if(p===this.me)this.shT=.001;const s=this.b.shot;if(this.mode==='set'&&this.setp.type==='corner'&&p.t===0&&p!==this.me&&s.on)this.setOk('ยิงตรงกรอบ!')}}
  tackle(p,slide){
    if(p!==this.me)return super.tackle(p,slide);const n=p.s.tk,f=this.stat[0].fo,a=p.act;super.tackle(p,slide);if(!this.live)return;
    const win=p.s.tk>n,foul=this.stat[0].fo>f;
    if(this.kind==='def'){if(win)this.end(3,'แย่งได้!');else if(slide&&a!=='slide'&&p.act==='slide'&&!foul)this.pt(-1,'สไลด์พลาด')}
    else if(this.mode==='tut'&&this.tut.id==='defend'&&win){if((this.tut.sub==='slide')===!!slide&&(this.tut.sub==='tackle'||slide))this.stepOk();else{this.on('msg',this.tut.sub==='second'?'คราวนี้กดปุ่มแนวรับที่ 2 ค้าง':slide?'คราวนี้กดวิ่งค้างแล้วเข้าไปแย่ง':'คราวนี้ใช้ปุ่มสไลด์');this.done(.8)}}}
  // ฟาวล์ในสนามซ้อม: เป่าแล้วเริ่มใหม่ ไม่มีใบ
  foul(p,o){
    this.stat[p.t].fo++;o.act='down';o.actT=.9;const b=this.b;b.owner=null;b.vx=b.vy=0;this.on('whistle',{});if(!this.live){this.kill();return}
    if(this.kind==='def')return this.end(-2,'ฟาวล์',false,.8,true);if(this.kind==='dri')return this.end(1,'เรียกฟาวล์ได้',false,.8,true);
    this.on('msg','ฟาวล์');this.done(.9,true)}
  rules(){
    const b=this.b;if(this.phase!=='play'||this.nob)return;
    if(b.x<0||b.x>PW){if(b.y>GY1&&b.y<GY2&&b.z<GZ&&!(b.owner&&b.owner.hands))return this.goal(b.x<0?1:0)}else if(b.y>=0&&b.y<=PH)return;
    this.drop();if(!this.live)return this.kill();const f=this['o_'+this.kind];if(f)f.call(this);else this.end(0,'ออกสนาม',false,.7,true);if(this.live)this.done(.7,true)}
  goal(t){
    const b=this.b;this.drop();const s=b.shot,p=s&&s.t===t?s.p:b.last||this.me,own=p.t!==t;this.score[t]++;this.shake=.35;if(!own){p.s.g++;this.cheer(p,.85)}
    this.on('goal',{t,p,own,a:null});if(this.live){const f=this['n_'+this.kind];if(f)f.call(this,t,p);if(this.live)this.done(.9)}
    this.kill();if(this.mode!=='set')this.r.type='kick'}

  // ---------- ด่านความเร็ว: วิ่งผ่านประตูกรวยตามลำดับ ทางไหนก็ได้ ----------
  s_pac(){this.nob=true;this.use();if(!this.gates){this.put(this.me,18,34);this.me.fx=1;this.me.fy=0;this.gd=1;this.gn=0;this.gates=[];for(let i=0;i<4;i++)this.gate()}this.ox=this.me.x;this.oy=this.me.y;this.mkGates()}
  gate(){const l=this.gates[this.gates.length-1]||{x:20,y:34};let x=l.x+this.gd*rand(10,14);if(x>94||x<11){this.gd*=-1;x=l.x+this.gd*rand(10,14)}const s=l.y>50?-1:l.y<18?1:Math.random()<.5?-1:1;this.gates.push({k:'gate',x,y:l.y+s*rand(3,8),w:3.4,on:false,n:++this.gn})}
  mkGates(){this.marks=this.gates.slice(0,3);this.marks.forEach((g,i)=>g.on=i===0)}
  t_pac(){
    const p=this.me,g=this.gates[0],a=this.ox-g.x,c=p.x-g.x;if(a!==c&&a*c<=0){const y=this.oy+(p.y-this.oy)*a/(a-c);if(Math.abs(y-g.y)<=g.w/2){this.gates.shift();this.gate();this.mkGates();this.tally.n++;this.tally.ok++;this.pt(1,'ผ่าน!')}}
    this.ox=p.x;this.oy=p.y}

  // ---------- ด่านยิง: เป้ามุมบน 5 มุมล่าง 3 เข้าที่อื่น 1 ----------
  s_sho(){
    const p=this.me,x=rand(82,91),y=rand(23,45);this.use(this.KB);this.put(p,x,y);this.face(p,PW,34);this.hold(p);this.keep(this.KB);
    this.marks=[{k:'zone',x:88,y:34,w:16,h:32,on:false}];for(const s of[-1,1])this.marks.push({k:'target',x:PW,y:34+s*3.4,z:.75,r:.75,pts:3,on:true},{k:'target',x:PW,y:34+s*3.4,z:1.85,r:.6,pts:5,on:true})}
  t_sho(){const b=this.b,p=this.me;
    if(this.shT){if(this.shT>2.2||(b.owner&&b.owner!==p))this.end(0,'พลาด')}
    else if(b.owner===p&&p.x>96)this.end(0,'ต้องยิงก่อนพ้นเขต');else if(this.age>8||this.slow>1||(b.owner&&b.owner!==p)||(!b.owner&&this.age>1&&b.from===p&&this.t-(this.lk||0)>1.6))this.end(0,'หมดเวลา ลองใหม่')}
  e_sho(k,d){if(k==='kick')this.lk=this.t;else if(k==='save')this.end(0,'โดนเซฟ');else if(k==='post')this.end(0,'ชนเสา')}
  o_sho(){this.end(0,'หลุดกรอบ',false,.7,true)}
  n_sho(t){if(t)return this.end(0,'พลาด',false,.8);if(!this.shT)return this.end(0,'ต้องยิงเข้าประตู',false,.8);
    const b=this.b,k=b.vx?(b.x-PW)/b.vx:0,y=b.y-b.vy*k,z=b.z-b.vz*k;let v=1;for(const m of this.marks)if(m.k==='target'&&Math.hypot(y-m.y,z-m.z)<m.r+.12)v=Math.max(v,m.pts);this.end(v,v===5?'เข้ามุมบน!':v===3?'เข้าเป้า!':'ประตู',true,.8)}

  // ---------- ด่านส่ง: ถึงคนที่ไฟขึ้น 2 ตรงแนวเป๊ะ 3 ----------
  s_pas(){
    const p=this.me,F=this.first1,M=this.A.slice(0,4),E=this.B.slice(0,3),C={x:46,y:34};this.use(...M,...E);if(F||Math.hypot(p.x-C.x,p.y-C.y)>7)this.put(p,C.x,C.y);if(F)this.face(p,PW,34);
    const an=[-.55,.55,2.35,-2.35];M.forEach((m,i)=>{const a=an[i]+rand(-.25,.25),d=rand(14,26),j={k:'hold',x:C.x+Math.cos(a)*d,y:C.y+Math.sin(a)*d};if(F)this.put(m,j.x,j.y,j);else m.job=j});
    E.forEach((m,i)=>{const a=[0,1.5,-1.5][i]+rand(-.55,.55),d=rand(8,12),j={k:'hold',x:C.x+Math.cos(a)*d,y:C.y+Math.sin(a)*d,r:1.6};if(F)this.put(m,j.x,j.y,j);else m.job=j});
    this.lit=pick(M.filter(m=>m!==this.lit));this.marks=[{k:'mate',p:this.lit,on:true}];p.act='';this.lp=null;this.hold(p,1)}
  t_pas(){const b=this.b;if(this.age>7||this.slow>.8||(!b.owner&&this.lp&&this.t-this.lk>3.5))this.end(0,'หมดเวลา ลองใหม่')}
  e_pas(k){if(k==='kick')this.lk=this.t}
  g_pas(p){if(p===this.me)return;if(p!==this.lit||!this.lp)return this.end(0,p.t?'โดนตัด':'ผิดคน');
    const l=this.lp,off=Math.abs((this.b.x-l.x)*Math.sin(l.a)-(this.b.y-l.y)*Math.cos(l.a));if(off<.8)this.end(3,'เป๊ะ!');else this.end(2,'ส่งถึง')}

  // ---------- ด่านเลี้ยง: ผ่านกองหลังคนละ 1 ถึงเขตได้อีก 3 ----------
  s_dri(){
    const p=this.me,E=this.B.slice(0,3);this.use(...E);this.put(p,56,rand(28,40));p.fx=1;p.fy=0;this.hold(p,.6);E.forEach((e,i)=>{const x=66+i*9,y=34+rand(-8,8);this.put(e,x,y,{k:'guard',x,y});this.face(e,p.x,p.y);e.beat=false});
    this.marks=[{k:'zone',x:92,y:34,w:6,h:34,on:true}];for(let x=54;x<=90;x+=6)this.marks.push({k:'cone',x,y:17},{k:'cone',x,y:51})}
  t_dri(){const p=this.me,b=this.b,o=b.owner;
    if(o===p){for(const e of this.pl)if(e.t&&!e.beat&&p.x>e.x+1){e.beat=true;this.pt(1,'ผ่าน!')}if(p.x>=89&&p.x<=95.5)return this.end(3,'ถึงเขตแล้ว!')}
    if(o&&o.t)return this.end(0,'เสียบอล');if(p.y<16.5||p.y>51.5||p.x<48)return this.end(0,'ออกนอกเขต');if(this.age>14||this.slow>1.5||(!o&&(b.x>98||b.y<14||b.y>54)))this.end(0,'หมดเวลา ลองใหม่')}

  // ---------- ด่านรับ: แย่งได้ 3 สไลด์พลาด -1 ฟาวล์ -2 ----------
  s_def(){
    const p=this.me,e=this.B[this.tally.n%this.B.length],y=rand(20,48);this.use(e);this.put(p,rand(50,54),clamp(y+rand(-7,7),14,54));this.put(e,70,y,{k:'run',y:rand(20,48)});e.fx=-1;e.fy=0;this.face(p,e.x,e.y);this.hold(e,.3);
    this.marks=[{k:'zone',x:34,y:34,w:5,h:56,on:true}]}
  t_def(){const o=this.b.owner;if(o&&o.t&&o.x<36.5)this.end(0,'หลุดไปได้');else if(this.age>12||this.slow>2)this.end(0,'หมดเวลา ลองใหม่')}
  g_def(p){if(p===this.me)this.end(3,'แย่งได้!')}

  // ---------- ด่านลูกกลางอากาศ: ประตู 3 ตรงกรอบแต่โดนเซฟ 1 ----------
  s_phy(){this.cross(true)}
  cross(foe){
    const p=this.me,s=Math.random()<.5?-1:1,k=this.A[0],e=foe?this.B[0]:null;this.use(k,this.KB,e);this.put(p,rand(92,96),34+rand(-4,4));this.face(p,PW,34);const x=rand(88,98),y=34+s*28;this.put(k,x,y,{k:'hold',x,y});this.face(k,p.x,p.y);this.hold(k);
    this.b.x=k.x;this.keep(this.KB);if(e){const ex=p.x+rand(1,2),ey=p.y-s*rand(2,2.8);this.put(e,ex,ey,{k:'hold',x:ex,y:ey})}
    this.air=null;this.crossT=rand(.45,.8);this.marks=[{k:'mate',p:k,on:true}]}
  goCross(){if(this.crossT&&this.age>this.crossT){this.crossT=0;const p=this.me;this.loft(this.A[0],p.x+rand(-1.2,1.2),p.y+rand(-1.2,1.2),rand(1,2.1),p)}}
  t_phy(){this.goCross();const b=this.b,o=b.owner;if(this.crossT)return;if(this.air){if(this.shT>2||!this.shT||(o&&o!==this.me))this.end(0,'หลุดกรอบ')}else if(o||this.slow>.5||this.age>5)this.end(0,'ไม่ทันจังหวะ')}
  e_phy(k,d){if(k==='aerial'&&d.p===this.me){this.air=d.s;this.on1=!!(this.b.shot&&this.b.shot.on)}else if(k==='save')this.end(this.air&&this.on1?1:0,this.air&&this.on1?'ตรงกรอบ':'โดนเซฟ');else if(k==='post')this.end(0,'ชนเสา')}
  o_phy(){this.end(0,this.air?'หลุดกรอบ':'ไม่ทันจังหวะ',false,.7,true)}
  n_phy(t){if(!t&&this.air)this.end(3,'ประตู!',true,.8);else this.end(0,'พลาด',false,.8)}

  // ---------- ด่านผู้รักษาประตู: รับเต็มตัว 3 ปัดปลายมือ 1 (ยืนเฉย ๆ จึงได้แต้มน้อย) ----------
  s_gk(){
    const p=this.me,E=this.B.slice(-3);this.use(...E);if(this.first1||p.x>5||Math.abs(p.y-34)>5)this.put(p,1.6,34);p.act='';p.fx=1;p.fy=0;
    E.forEach((e,i)=>{const x=rand(12,19),y=34+(i-1)*8+rand(-3,3);this.put(e,x,y,{k:'hold',x,y});this.face(e,0,34)});const e=this.sh=pick(E);this.hold(e);this.shAt=rand(.7,1.2);this.aimY=0;this.aimZ=rand(.2,2);this.marks=[{k:'mate',p:e,on:true}]}
  t_gk(){const e=this.sh,b=this.b,p=this.me;
    if(!this.shT){if(b.owner!==e)return this.end(0,'ลองใหม่');if(this.age>this.shAt-.35&&!this.aimY)for(let i=0;i<30;i++){const y=this.aimY=rand(30,38);if(Math.abs(y+(e.y-y)*p.x/e.x-p.y)>1.6)break} // เล็งให้ห่างจากตัวผู้รักษาประตู
      if(this.aimY)this.face(e,0,this.aimY);if(this.age>this.shAt){this.strike(e,this.aimY,this.aimZ,rand(20,26));this.shT=.001}return}
    if(this.shT>2.2||(b.owner&&b.owner.t))this.end(0,'พลาด')}
  e_gk(k,d){if(k==='save'&&d.p===this.me){const full=Math.abs(this.b.y-this.me.y)<1;this.end(full?3:1,full?'รับเต็มตัว!':'ปัดออกไป')}}
  g_gk(p){if(p===this.me&&this.shT)this.end(3,'รับเต็มตัว!')}
  o_gk(){this.end(0,'ออกไป',false,.7,true)}
  n_gk(){this.end(0,'เสียประตู',false,.8)}

  // ---------- สนามอิสระ ----------
  squad(){
    const f=this.free,was=new Set(this.first1?[]:this.pl);this.use(...this.A.slice(0,clamp(f.mates|0,0,10)),...this.B.slice(0,clamp(f.foes|0,0,10)),f.keepers?this.KA:null,f.keepers?this.KB:null);
    for(const p of this.pl)if(p!==this.me&&!was.has(p)){this.home(p);this.put(p,p.tx,p.ty)}}
  s_free(){const p=this.me;if(this.first1){this.put(p,50,34);p.fx=1;p.fy=0;this.b.x=50;this.b.y=34;this.poss_t=0;this.squad()}p.x=clamp(p.x,1.5,PW-1.5);p.y=clamp(p.y,1.5,PH-1.5);this.hold(p,.7);this.ht=0}
  t_free(dt){const o=this.b.owner;this.ht=o&&o.gk&&(o.t?!this.free.foes:true)?this.ht+dt:0;if(this.ht>(o&&o.t?.9:4)||this.slow>2.5||this.age>1e6)this.setup()}
  o_free(){this.done(.8,true)}
  n_free(){this.done(1.4)}

  // ---------- ลูกตั้งเตะ ----------
  // จุดโทษและฟรีคิก: สำเร็จเมื่อเป็นประตู (ฟรีคิกส่งให้เพื่อนยิงก็ได้ ภายใน 6 วินาที)
  // เตะมุม: สำเร็จเมื่อเป็นประตู หรือเพื่อนยิง/โหม่งตรงกรอบ ภายใน 7 วินาทีหลังเตะ โดยอีกฝ่ายยังไม่ได้ครองบอล
  s_set(){
    const s=this.setp,b=this.b,k=this.me,side=s.side||0;let x=94,y=34,L=[this.KB];
    if(s.type==='fk'){const a=side*.72,d=clamp(+s.dist||22,17,34);x=PW-Math.cos(a)*d;y=34+Math.sin(a)*d;L=[...this.A.slice(0,4),this.KB,...this.B.filter(p=>p.i>=5&&p.i<=8||p.slot[0]==='CB')]}
    else if(s.type==='corner'){x=PW-.4;y=side<0?.4:PH-.4;L=[...this.A.slice(0,6),this.KB,...this.B.slice(0,7)]}
    this.use(...L);this.phase='set';this.taker=k;this.poss_t=0;this.r={type:s.type,t:0,x,y,live:s.type==='corner'?'corner':null};Object.assign(b,{x,y});
    for(const p of this.pl)if(p!==k){this.place(p);this.put(p,p.tx,p.ty);this.face(p,x,y)}
    this.put(k,x-(s.type==='corner'?.2:.8),s.type==='corner'?y+(y<34?-.6:.6):y);this.face(k,PW,34);this.fade=.3;this.cnt=false;this.foeT=0;this.marks=[];this.on('set',{type:s.type,t:0,p:k})}
  setOk(msg){if(this.cnt)return;this.cnt=true;this.tally.n++;this.tally.ok++;this.on('pt',{v:1,msg})}
  setEnd(msg,d=.9,dead){if(!this.live)return;const c=this.cnt;this.done(d,dead);if(!c){this.cnt=true;this.tally.n++;this.on('pt',{v:0,msg})}}
  t_set(dt){
    if(this.phase==='set'){this.age=0;return}const ty=this.setp.type,o=this.b.owner;this.foeT=o&&o.t?this.foeT+dt:0;
    if(this.foeT>.3)this.setEnd(o.gk?'ผู้รักษาประตูรับได้':'โดนตัด');else if(this.age>(ty==='pen'?3:ty==='fk'?6:7)||this.slow>1.2||this.b.x<68)this.setEnd('พลาด')}
  e_set(k){if(this.phase!=='play')return;if(k==='save')this.setEnd('โดนเซฟ');else if(k==='post'&&this.setp.type!=='corner')this.setEnd('ชนเสา')}
  o_set(){this.setEnd('หลุดกรอบ',.9,true)}
  n_set(t){if(!t)this.setOk('เข้าประตู!');this.setEnd('พลาด',1)}

  // ---------- บทสอน ----------
  toStep(i){this.tut={i,n:TUT.length,id:TUT[i]};const s=TUTSUB[TUT[i]];if(s)this.tut.sub=s[0]}
  // ทำสำเร็จหนึ่งอย่าง: ไปข้อย่อยถัดไป หรือขั้นถัดไป
  stepOk(d=1){
    if(!this.live)return;const T=this.tut,s=TUTSUB[T.id],k=s?s.indexOf(T.sub):0;this.done(d);
    if(s&&k<s.length-1){T.sub=s[k+1];this.on('msg','ดีมาก!');return}
    const e={i:T.i,id:T.id};if(T.i>=TUT.length-1){this.fin=true;this.wait=1.3}else this.toStep(T.i+1);this.on('step',e)}
  s_tut(){
    const p=this.me,T=this.tut,id=T.id;if(T.id==='pass'&&!T.sub)T.sub='tap';if(T.id==='defend'&&!T.sub)T.sub='tackle';this.nob=T.i<2;this.marks=[];this.lp=null;this.sp=0;
    if(this.nob){this.use();if(this.first1){this.put(p,42,34);p.fx=1;p.fy=0}const d=id==='move'?12:24,s=p.x>52?-1:1;this.marks=[{k:'zone',x:p.x+s*d,y:clamp(p.y+rand(-6,6),12,56),w:5,h:7,on:true}];return}
    if(id==='pass'||id==='thru'){const m=this.tm=this.A[0];this.use(m);if(p.x<30||p.x>60||p.y<20||p.y>48)this.put(p,45,34);const x=p.x+rand(11,14),y=clamp(p.y+rand(-6,6),14,54);this.put(m,x,y,{k:'hold',x,y});this.face(m,p.x,p.y);this.face(p,x,y);p.act='';this.hold(p,1);this.marks=[{k:'mate',p:m,on:true}]}
    else if(id==='shoot'){this.use(this.KB);this.put(p,88,rand(29,39));this.face(p,PW,34);this.hold(p);this.keep(this.KB)}
    else if(id==='defend'){
      if(p.x<30||p.x>75||p.y<16||p.y>52)this.put(p,52,34);p.act='';
      if(T.sub==='call'){const m=this.A[0];this.use(m);this.put(m,p.x+13,clamp(p.y+rand(-6,6),12,56),{k:'call'});this.face(m,p.x,p.y);this.hold(m);this.marks=[{k:'mate',p:m,on:true}]}
      else{const e=this.B[0],two=T.sub==='second',m=this.A[0];e.st={...e.st,dri:20,phy:40};this.use(e,two?m:null);this.put(e,p.x+(two?12:7),clamp(p.y+rand(-3,3),10,58),{k:'stroll'});if(two){const x=e.x+rand(3,6),y=clamp(e.y+rand(-8,8),8,60);this.put(m,x,y,{k:'hold',x,y});this.face(m,e.x,e.y)}this.face(e,p.x,p.y);this.hold(e,.3);this.marks=[{k:'mate',p:e,on:true}]}}
    else this.cross(false)}
  t_tut(dt){
    const p=this.me,b=this.b,o=b.owner,id=this.tut.id,z=this.marks[0];
    if(this.nob){if(p.sprint&&Math.hypot(p.vx,p.vy)>4)this.sp+=dt;if(Math.abs(p.x-z.x)<z.w/2&&Math.abs(p.y-z.y)<z.h/2){if(id==='move'||this.sp>.8)this.stepOk(.5);else{this.on('msg','กดปุ่มวิ่งเร็วค้างไว้ด้วย');this.setup()}}return}
    if(id==='air'){this.goCross();if(!this.crossT&&(b.owner||this.slow>.5||this.age>5))this.done(.5);return}
    // บอลหลุดหรือนิ่งนาน ตั้งฉากใหม่ จึงไม่มีทางค้าง
    if(o||b.kid!==this.kd){this.kd=b.kid;this.kt=0}else this.kt+=dt;if(this.slow>1.5||this.kt>4)return this.done(.3);
    if(id==='pass'||id==='thru'){if(o&&o!==p)this.done(.4)}
    else if(id==='shoot'){if(o&&o!==p)this.done(.5)}
    else if(this.tut.sub==='second'){this.sp=this.sec?this.sp+dt:0;if(this.sp>1.2||(this.sp>.3&&o&&o.t===0))this.stepOk(1);else if(o&&o.t===0)this.done(.5)}
    else if(this.tut.sub!=='call'){if(o===p)this.done(.5)}
    else if(o===p||Math.hypot(p.x-b.x,p.y-b.y)>45)this.done(.3)}
  p_tut(r){
    const T=this.tut,h=this.hp;if((T.id!=='pass'&&T.id!=='thru')||!h)return;if(!r.m)return this.on('msg','หันไปทางเพื่อนก่อน');
    if(T.id==='thru'){if(h.thru)this.stepOk(1.3);else this.on('msg','ใช้ปุ่มทะลุ')}
    else if(h.thru)this.on('msg','ใช้ปุ่มส่ง');else if((T.sub==='hold')===(h.pow!=null))this.stepOk(1.2);else this.on('msg',T.sub==='hold'?'กดปุ่มส่งค้างไว้ แล้วปล่อย':'แตะปุ่มส่งสั้น ๆ')}
  e_tut(k,d){const id=this.tut.id;if(id==='shoot'&&k==='shot'&&d.p===this.me)this.stepOk(1.3);else if(id==='air'&&k==='aerial'&&d.p===this.me)this.stepOk(1.3);else if(id==='defend'&&this.tut.sub==='call'&&k==='call')this.stepOk(1.6)}
  o_tut(){this.done(.5,true)}
  n_tut(){this.done(.9)}
}
Train.DRILLS=[
 {k:'pac',name:'วิ่งผ่านประตูกรวย',desc:'วิ่งผ่านประตูกรวยตามลำดับให้ได้มากที่สุด'},
 {k:'sho',name:'ยิงเข้าเป้า',desc:'ยิงเข้าเป้าในประตู มุมบน 5 แต้ม มุมล่าง 3 แต้ม'},
 {k:'pas',name:'ส่งให้ตรงจุด',desc:'ส่งหรือทะลุให้เพื่อนที่ไฟขึ้น ยิ่งตรงยิ่งได้แต้ม'},
 {k:'dri',name:'เลี้ยงหลบ',desc:'พาบอลผ่านกองหลังไปให้ถึงเขตเป้าหมาย'},
 {k:'def',name:'แย่งบอล',desc:'แย่งบอลจากคนเลี้ยง สไลด์พลาดหรือฟาวล์เสียแต้ม'},
 {k:'phy',name:'ลูกกลางอากาศ',desc:'บอลโยนเข้ามา กดยิงให้ตรงจังหวะ'},
 {k:'gk',name:'เซฟ',desc:'ขยับไปให้ตรงลูกยิง รับเต็มตัว 3 แต้ม ปัดออก 1 แต้ม'}];
// แต้มที่ได้ 1/2/3 ดาว วัดจากบอทใน test/train.js (node test/train.js stars)
Train.STARS={pac:[22,29,33],sho:[12,31,48],pas:[55,72,82],dri:[25,40,50],def:[5,20,36],phy:[7,17,23],gk:[14,26,33]};
