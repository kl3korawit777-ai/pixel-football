// คัตซีน: เดินตัวละครบนสนามจริงโดยไม่แตะเวลา สกอร์ หรือผลการแข่ง ไม่ยุ่งกับหน้าจอ
// ucl = เปิดตัวนัดถ้วยยุโรป (ไฟดับ โลโก้ เดินคู่ เรียงแถว รายชื่อ), cup = ชูถ้วย
// ชนิด: bye = อำลาสนาม, in = เปิดสนาม, sub = ลงเป็นตัวสำรอง, move = เปิดตัวกับทีมใหม่, half = พักครึ่ง, end = จบนัด
const SCENES={
 in:[['out',4.4],['team0',2.4,1],['team1',2.4,1],['ready',1.5]],
 ucl:[['dark',2.2],['logo',2.4,1],['walkin',4.2],['line',3.2,1],['team0',1.9,1],['team1',1.9,1],['ready',1.5]],
 cup:[['gather',2.6],['lift',4.6,1]],
 sub:[['enter',3]],
 half:[['leave',2.4],['half',3.6,1],['back',1.6]],
 end:[['fest',4.6],['best',3.8,1]],

 bye:[['thanks',3.2],['farew',4,1],['walk',4.6]],
 move:[['bye',2.8,1],['trip',2.8,1],['show',4],['sign',3.4,1]]};
class Scene{
  // o.still = เครื่องที่ขอลดการเคลื่อนไหว เห็นเฉพาะช่วงที่มีแผ่นข้อมูล
  constructor(m,kind,o={}){
    this.m=m;this.kind=kind;this.o=o;this.i=-1;this.left=0;this.done=false;this.cx=52.5;this.cy=17;m.scene=this;
    this.steps=SCENES[kind].filter(s=>!o.still||s[2]);
    const b=m.b;b.owner=null;b.vx=b.vy=b.vz=b.z=0;b.x=52.5;b.y=34;m.sec=null;m.aim=null;m.hero=null;
    for(const p of m.pl){p.act='';p.actT=0;p.vx=p.vy=0;p.sad=p.hide=false;p.fest=null;p.wait=0;p.go=null}
    this.next()}
  get step(){return this.steps[this.i]?this.steps[this.i][0]:''}
  get card(){const s=this.steps[this.i];return s&&s[2]?s[0]:''}
  next(){if(++this.i>=this.steps.length)return this.end();this.left=this.steps[this.i][1];const f=this['e_'+this.step];if(f)f.call(this)}
  end(){if(this.done)return;this.done=true;const m=this.m;m.scene=null;m.fade=0;m.b.z=0;for(const p of m.pl){p.act='';p.actT=0;p.vx=p.vy=0;p.hide=p.sad=false;p.go=null;p.wait=0}}
  team(t){return this.m.pl.filter(p=>p.t===t).sort((a,b)=>(b.cap?1:0)-(a.cap?1:0)||a.i-b.i)}
  to(p,x,y,v,wait=0,then=null){p.go={x,y,v,then};p.wait=wait}
  fade(){this.m.fade=.35}
  // ผ่านไปแล้วกี่ส่วนของช่วงนี้ 0-1
  get at(){const s=this.steps[this.i];return s?1-Math.max(0,this.left)/s[1]:1}
  tick(dt){
    if(this.done)return true;const m=this.m;m.t+=dt;if(this.kind==='ucl')this.lights();if(m.fade>0)m.fade-=dt;if(m.shake>0)m.shake-=dt;
    for(const p of m.pl){
      if(p.wait>0){p.wait-=dt;p.vx=p.vy=0;continue}
      const g=p.go;if(!g){p.vx=p.vy=0;continue}p.hide=false;
      const dx=g.x-p.x,dy=g.y-p.y,L=Math.hypot(dx,dy);
      if(L<=g.v*dt+.05){p.x=g.x;p.y=g.y;p.vx=p.vy=0;p.fx=0;p.fy=1;p.go=null;if(g.then)g.then(p)}
      else{p.vx=dx/L*g.v;p.vy=dy/L*g.v;p.fx=dx/L;p.fy=dy/L;p.x+=p.vx*dt;p.y+=p.vy*dt;p.anim+=g.v*dt*1.5}}
    if((this.left-=dt)<=0)this.next();return this.done}
  // ---------- เปิดสนาม ----------
  e_out(){this.fade();for(const t of[0,1])this.team(t).forEach((p,k)=>{const s=t?1:-1;p.x=52.5+s*1.2;p.y=-1.8;p.hide=true;this.to(p,52.5+s*(1.6+k*1.35),21,8.5,.2+k*.13)})}
  e_team0(){if(this.kind==='ucl')this.stand();this.cx=47;this.cy=38}
  e_team1(){this.cx=58}
  e_ready(){this.cloth=this.plinth=false;this.m.b.z=0;this.cx=52.5;this.cy=34;for(const p of this.m.pl){this.m.place(p);this.to(p,p.tx,p.ty,9)}}
  // ---------- เปิดตัวนัดถ้วยยุโรป ----------
  lights(){const q=this.at,k=this.step;if(k==='dark'){this.lit=Math.floor(q*6);this.dim=.84-this.lit*.07}else if(k==='logo'){this.lit=5;this.dim=.4}else if(k==='walkin'){this.lit=5;this.dim=.4-q*.3}else if(k==='line'){this.lit=5;this.dim=.1;this.cx=43+q*19}else{this.lit=0;this.dim=0}}
  e_dark(){this.cy=20;this.lit=0;this.dim=.84;this.cloth=true;this.plinth=!!this.o.fin;this.hideAll()}
  e_logo(){this.cy=30;this.cloth=true;this.plinth=!!this.o.fin;this.hideAll()}
  spot(p,k){return[52.5+(p.t?1:-1)*(1.6+k*1.35),21]}
  // เดินเป็นคู่ออกจากอุโมงค์ แล้วแยกไปเรียงแถวหน้ากระดาน
  e_walkin(){this.fade();this.cy=19;for(const t of[0,1])this.team(t).forEach((p,k)=>{const s=t?1:-1,[x,y]=this.spot(p,k);p.x=52.5+s*1.2;p.y=-1.8;p.hide=true;this.to(p,52.5+s*1.2,12,9,.1+k*.25,q=>this.to(q,x,y,9.5))})}
  e_line(){if(this.o.still)this.stand();this.cy=24;this.cx=43}
  stand(){for(const t of[0,1])this.team(t).forEach((p,k)=>{[p.x,p.y]=this.spot(p,k);p.go=null;p.wait=0;p.hide=false;p.vx=p.vy=0;p.fx=0;p.fy=1})}
  // ---------- ชูถ้วย ----------
  get star(){const L=this.team(this.o.side||0);return this.m.star||L[0]}
  e_gather(){this.fade();this.cy=26;this.team(1-(this.o.side||0)).forEach(p=>p.hide=true);const me=this.star;this.team(this.o.side||0).filter(p=>p!==me).forEach((p,k)=>{const a=k/10*6.283;p.x=52.5+Math.cos(a)*15;p.y=26+Math.sin(a)*9;this.to(p,52.5+Math.cos(a)*(5+k%2*2),25+Math.sin(a)*4.4,8,k*.04,q=>this.m.cheer(q,99))});me.x=52.5;me.y=-1.8;me.hide=true;this.to(me,52.5,26,11,.1)}
  e_lift(){if(this.o.still)this.e_gather();const p=this.star;p.go=null;p.wait=0;p.hide=false;p.x=52.5;p.y=26;p.fx=0;p.fy=1;p.act='';this.cy=24;this.m.cheer(p,99);p.cel=0}
  e_enter(){this.fade();const m=this.m;for(const p of m.pl){m.place(p);p.x=p.tx;p.y=p.ty}const p=m.ctrl;if(!p)return;const x=p.tx,y=p.ty;p.x=52.5;p.y=-1.8;this.cx=(52.5+x)/2;this.cy=Math.max(17,y*.6);this.to(p,x,y,Math.max(6,Math.hypot(x-52.5,y+1.8)/2.5),.3)}
  // ---------- พักครึ่ง ----------
  e_leave(){const m=this.m,d=m.score[0]-m.score[1];for(const p of m.pl){p.sad=d?(p.t===0)===(d<0):false;const s=p.t?1:-1,D=Math.hypot(p.x-52.5,p.y+1.8);if(D>20){const k=20/D;p.x=52.5+(p.x-52.5)*k;p.y=-1.8+(p.y+1.8)*k}this.to(p,52.5+s*1.2,-1.8,8.5,(p.i%4)*.12,q=>q.hide=true)}this.fade()}
  e_half(){for(const p of this.m.pl){p.go=null;p.hide=true;p.sad=false}}
  e_back(){this.fade();this.cy=26;for(const t of[0,1])this.team(t).forEach((p,k)=>{const s=this.m.dir[t]>0?-1:1;p.x=52.5+s*1.2;p.y=-1.8;p.hide=true;this.m.place(p);this.to(p,p.tx,p.ty,11,k*.06)})}
  // ---------- ย้ายทีม: เพื่อนใหม่ยืนสองแถว ตัวเราเดินออกจากอุโมงค์แล้วโบกมือ ----------
  hideAll(){this.m.b.z=99;for(const p of this.m.pl){p.go=null;p.hide=true}}
  e_bye(){this.cy=20;this.hideAll()}
  e_trip(){this.cy=20;this.hideAll()}
  e_show(){this.fade();this.cy=19;const m=this.m,me=m.star;for(const p of m.pl)p.hide=true;this.team(0).filter(p=>p!==me).forEach((p,k)=>{const s=k%2?1:-1;p.hide=false;p.x=52.5+s*4.2;p.y=6+(k>>1)*4.6;p.fx=-s;p.fy=0;p.go=null});if(me){me.x=52.5;me.y=-1.8;if(this.o.still){me.y=17;me.hide=false;me.fx=0;me.fy=1}else this.to(me,52.5,17,7.5,.35,q=>m.cheer(q,99))}}
  e_sign(){this.cy=30;if(this.m.star&&this.m.star.hide)this.e_show()}
  // ---------- อำลาสนาม: เพื่อนล้อมส่ง แล้วเดินผ่านแถวเกียรติยศกลับเข้าอุโมงค์ ----------
  e_thanks(){this.fade();this.cy=26;const m=this.m,me=m.star;this.team(1).forEach(p=>p.hide=true);this.team(0).filter(p=>p!==me).forEach((p,k)=>{const a=k/10*6.283;p.hide=false;p.x=52.5+Math.cos(a)*14;p.y=27+Math.sin(a)*9;this.to(p,52.5+Math.cos(a)*6,27+Math.sin(a)*4.2,7,k*.05,q=>m.cheer(q,99))});if(me){me.hide=false;me.x=52.5;me.y=27;me.fx=0;me.fy=1;m.cheer(me,99)}}
  e_farew(){if(this.o.still)this.e_thanks()}
  e_walk(){this.fade();this.cy=19;const me=this.m.star;this.team(0).filter(p=>p!==me).forEach((p,k)=>{const s=k%2?1:-1;p.go=null;p.act='';p.fest=null;p.hide=false;p.x=52.5+s*4.2;p.y=4+(k>>1)*4.6;p.fx=-s;p.fy=0});if(me){me.act='';me.fest=null;me.x=52.5;me.y=26;this.to(me,52.5,-1.8,6.6,.2,q=>q.hide=true)}}
  // ---------- จบนัด ----------
  e_best(){this.cy=46}
  e_fest(){
    this.fade();this.cy=26;const m=this.m,d=m.score[0]-m.score[1],win=d>0?0:d<0?1:-1;
    for(const t of[0,1])this.team(t).forEach((p,k)=>{const s=t?1:-1;
      if(win<0){const cx=52.5+((k%4)-(k<8?1.5:1))*5.5,y=19+(k>>2)*6;p.x=cx+s*9;p.y=y;this.to(p,cx+s*.75,y,5,k*.05,q=>{q.fx=-s;q.fy=0;q.act='shake';q.actT=9})}
      else if(t===win){const a=k/11*6.283,r=k?3.2+(k%2)*2:0;p.x=52.5+Math.cos(a)*13;p.y=27+Math.sin(a)*9;this.to(p,52.5+Math.cos(a)*r*1.5,27+Math.sin(a)*r,8,k*.05,q=>m.cheer(q,99))}
      else{p.sad=true;p.x=52.5+(k%2?1:-1)*(12+k*.7);p.y=15+k*2.6;p.fx=0;p.fy=1}})}
}
