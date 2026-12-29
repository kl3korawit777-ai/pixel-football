// เครื่องยนต์การแข่ง หน่วยเป็นเมตร สนาม 105x68 ไม่ผูกกับการวาด จึงจำลองแบบไม่มีจอได้
const PW=105,PH=68,GY1=29.425,GY2=38.575,GZ=2.44,CYM=34;
// ประตูกว้าง 9.15 ม. (ของจริง 7.32) ให้ยิงเข้าง่ายขึ้น, AIMY = ระยะเล็งไกลสุดจากกลางประตู, FEST = เวลาฉลองประตู (วินาที)
const AIMY=4,FEST=5.5;
const TEAMAI={react:.34,acc:1,press:.9,spd:1,gk:0};
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)/.75;
// ผลของอากาศ เท่ากันทั้งสองทีม: roll = ความฝืดพื้น, err = ความคลาด, tire = ความเหนื่อย
const WXFX={clear:{roll:1,err:1,tire:1},rain:{roll:.8,err:1.05,tire:1},snow:{roll:1.25,err:1,tire:1},hot:{roll:1,err:1,tire:1.1}};
const AIR={header:.4,volley:.35,bicycle:.7}; // ระยะเวลาท่ากลางอากาศ
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const FKP=.62,FKE=.9; // ฟรีคิก: แรงที่พอดี และตัวคูณความคลาด
// คำสั่งข้างสนามของผู้จัดการ ปรับทับสไตล์ของทีม: f รับสไตล์ คืนสไตล์ที่ใช้จริง
const MENT={
 atk:{n:'บุก',f:s=>({...s,up:s.up+4,dn:s.dn+3,rn:s.rn*1.2,st:s.st*1.08,mk:s.mk-.15})},
 bal:null,
 def:{n:'ตั้งรับ',f:s=>({...s,up:s.up-5,dn:s.dn-5,dw:s.dw*.93,rn:s.rn*.75,mk:s.mk+.12})},
 press:{n:'เพรสสูง',f:s=>({...s,dn:s.dn+3,pr:s.pr*1.3,cp:s.cp+3,mk:s.mk-.08})}};
class Match{
  // o: {teams:[A,B], human:0|1|-1, lock:playerId, mins, offside, diff:()=>n, startMin, score, on:(type,data)=>{}}
  constructor(o){
    this.o=o;this.human=this.mine=o.human??-1;this.sg=0;this.star=null;this.lock=o.lock||null;this.mins=o.mins||6;this.on=o.on||(()=>{});this.diff=o.diff||(()=>1);
    this.score=o.score?o.score.slice():[0,0];this.clock=o.startMin||0;this.half=this.clock>=45?2:1;this.limit=this.half===1?45+rand(1,3):90+rand(1,4);
    this.dir=this.half===1?[1,-1]:[-1,1];this.t=0;this.log=[];this.poss=[1,1];this.over=false;this.subs=[0,0];this.stat=[{sh:0,on:0,co:0,fo:0},{sh:0,on:0,co:0,fo:0}];
    const [A,B]=o.teams;this.teams=[A,B];this.kits=[A.kit,colorDist(A.kit.c1,B.kit.c1)<130?B.away:B.kit];
    this.style=[A,B].map(styleOf);this.base=this.style.slice();this.revI=this.clock>=60?1:0;this.turnT=-99;this.useStyle();
    this.boss2=o.boss??-1;this.ment=['bal','bal'];this.wx=WXFX[o.wx]||WXFX.clear;this.pl=[];this.all=[];this.bench=[[],[]];
    this.teams.forEach((T,t)=>{FORMS[T.form].forEach((s,i)=>{const p=this.mk(byId(T,T.xi[i]),t,s,i);this.pl.push(p)});this.bench[t]=T.players.filter(p=>!T.xi.includes(p.id)&&!p.inj).slice(0,9)});
    this.b={x:52.5,y:34,z:0,vx:0,vy:0,vz:0,owner:null,last:null,lastT:0,kid:0,to:null,shot:null,off:null,spin:0,curl:null};
    this.pred=[];this.predT=0;this.ctrl=null;this.swT=0;this.callT=0;this.charge=0;this.aim=null;this.side=.5;this.airT=0;this.airAt=0;this.inp=null;this.sec=null;this.shake=0;
    this.ctrl=this.lock?this.pl.find(p=>p.ref.id===this.lock)||null:null;
    this.captains();this.surge();this.restart('kick',this.half===1?0:1,52.5,34,.1);
  }
  // กัปตัน = OVR สูงสุดในสนามของแต่ละทีม เลือกใหม่เมื่อคนเดิมออก
  captains(){this.cap=[0,1].map(t=>{const L=this.pl.filter(p=>p.t===t),old=this.cap&&this.cap[t];return old&&L.includes(old)?old:L.slice().sort((a,b)=>capCmp(a.ref,b.ref))[0]||null});for(const p of this.all)p.cap=this.cap.includes(p);
    this.boss=[0,1].map(t=>{const L=this.pl.filter(p=>p.t===t&&p.tt.includes('lead'));return L.find(p=>p.cap)||L[0]||null})}
  // ทุ่มไกล: ในแดนบนส่งตัวสูงเข้าเขตโทษ  thr = คนที่กำลังทุ่ม (จนกว่าบอลจะออกจากมือ)
  boxThrow(){const r=this.r,k=this.taker;return !!(r&&k&&r.type==='throw'&&k.tt.includes('thr')&&this.atk(r.t,r.x)>76)}
  passMax(p,n){return this.thr===p?this.tr(p,'thr',44,30):n}
  // แรงกดดันจากคู่แข่งที่ประชิด ทำให้เตะคลาดขึ้น เหนือชั้นแทบไม่กระทบ
  prs(p){return this.near(p)<2?this.tr(p,'cls',1.08,1.3):1}
  // ผลรวมของทักษะการยิง มีเพดาน: e ความคลาด, v ความแรง, z ความสูงเลียดหรือไม่
  shotTr(p,d){const box=d<19,fr=this.t-(p.rcv??-9)<.8;return{e:Math.max(.62,(box?this.tr(p,'fin',.76,1):1)*(d>=18?this.tr(p,'long',.72,1):1)*(box&&fr?this.tr(p,'fox',.8,1):1)),v:Math.min(1.08,(d>=18?this.tr(p,'long',1.06,1):1)*(d<24?this.tr(p,'low',1.03,1):1)),low:d<24&&p.tt.includes('low')}}
  // แรงของผู้นำในทีม t: 0 ไม่มี, 1 ปกติ เพิ่มเมื่อเป็นกัปตันหรือทีมตามหลัง หลายคนไม่ซ้อนกัน
  led(t){const l=this.boss[t];return l?(l.cap?1.4:1)*(this.score[t]<this.score[1-t]?1.5:1):0}
  // เลือกค่าตามทักษะประจำตัว
  tr(p,k,v,no=0){return p.tt.includes(k)?v:no}
  mk(ref,t,s,i){const st=ref.st,p={ref,ft:feetOf(ref),tt:traitsOf(ref),t,slot:s,i,gk:s[0]==='GK',st,x:52,y:34,vx:0,vy:0,fx:1,fy:0,sta:1,cd:0,tk:0,act:'',actT:0,think:rand(.3),tx:52,ty:34,spr:0,yel:0,red:false,roll:-1,hold:0,run:0,seed:rand(9),anim:0,burst:0,bcd:0,ck:-1,out:false,got:-1,inj:0,hurt:null,fall:0,s:{g:0,a:0,sh:0,on:0,pa:0,pc:0,tk:0,sv:0,in:this.clock,out:null,rate:6},img:{}};this.all.push(p);return p}
  // สไตล์ของแต่ละทีม และตัวคูณเวลาคิด/ความคลาดเมื่อโค้ชได้ใช้สไตล์ที่ถนัด
  useStyle(){this.sty=this.style.map((k,t)=>{const s=STYLES[k]||STYLES.bal;const q=this.ment&&MENT[this.ment[t]];return q?q.f(s):this.sg&&t!==this.mine?surgeSty(s,this.sg):s});this.cb=this.teams.map((T,t)=>1-coachFit(T,this.style[t])*.02)}
  setStyle(t,k){if(!STYLES[k]||this.style[t]===k)return false;this.style[t]=k;this.useStyle();return true}
  ai(p){const a=this.human<0||p.t===this.human?TEAMAI:DIFF[this.diff()];if(!this.sg||p.t===this.mine)return a;if(this.sgA!==a||this.sgK!==this.sg){this.sgA=a;this.sgK=this.sg;this.sgO=surgeAI(a,this.sg)}return this.sgO}
  // กันสกอร์เฟ้อ: ทีมผู้เล่นยิงครบ 3 ลูก คู่แข่งเข้มขึ้นทีละขั้น คนที่ยิงครบ 3 ลูกถูกตามประกบ
  surge(){if(this.mine<0)return;const n=this.score[this.mine],top=this.pl.filter(p=>p.t===this.mine&&p.s.g>=3).sort((a,b)=>b.s.g-a.s.g)[0]||null,k=n<3?0:Math.min(4,n-2)+(top?1:0);this.star=top;this.shadow=null;if(k===this.sg)return;const up=k>this.sg;this.sg=k;this.useStyle();if(up&&this.t>0)this.on('surge',{k,p:top})}
  // คนที่ตามประกบดาวยิง: ตัวกลางที่รับเก่งที่สุด
  shadowOf(){if(!this.star||!this.pl.includes(this.star))return null;if(!this.shadow||!this.pl.includes(this.shadow)){const L=this.pl.filter(p=>p.t!==this.mine&&!p.gk);this.shadow=L.sort((a,b)=>b.st.def+(b.slot[1]<.6?15:0)-a.st.def-(a.slot[1]<.6?15:0))[0]||null}return this.shadow}
  sk(p,k,v){return v[skillLv(p.ref,k)]}   // เลือกค่าตามระดับทักษะ [ไม่มี, เงิน, ทอง]
  // ตัวต่อตัว: มีคู่แข่งใกล้ตัวพอดีหนึ่งคน
  duel(p){let n=0;for(const q of this.pl)if(q.t!==p.t&&!q.gk&&Math.hypot(q.x-p.x,q.y-p.y)<5&&++n>1)return false;return n===1}
  mates(p){return this.pl.filter(q=>q.t===p.t&&q!==p&&q.inj!==2)}
  opps(p){return this.pl.filter(q=>q.t!==p.t)}
  gkOf(t){return this.pl.find(p=>p.t===t&&p.gk)}
  goalX(t){return this.dir[t]>0?PW:0}      // ประตูที่ทีม t บุก
  atk(t,x){return this.dir[t]>0?x:PW-x}    // แปลงเป็นระยะรุก 0..105
  cheer(p,sec){p.act='cheer';p.actT=sec;p.cel=pick(celOf(p.ref));p.celT=this.t}
  rate(p,v){p.s.rate=clamp(p.s.rate+v,3,10)}

  restart(type,t,x,y,delay=1.3){this.phase='dead';this.timer=delay;this.r={type,t,x,y};this.b.shot=null;this.b.off=null}
  setup(){
    const r=this.r,b=this.b,side=this.pl.filter(p=>p.t===r.t),out=side.filter(p=>!p.gk);let k;
    if(r.type==='gk')k=this.gkOf(r.t)||side[0];
    else if(r.type==='pen'||(r.type==='fk'&&this.atk(r.t,r.x)>70))k=out.slice().sort((a,c)=>c.st.sho+(c===this.ctrl?9:0)-a.st.sho-(a===this.ctrl?9:0))[0];
    else if(r.type==='kick')k=out.find(p=>p.slot[0]==='ST')||out[0];
    else k=out.slice().sort((a,c)=>dist(a,r)-dist(c,r))[0];
    if(!k)k=side[0];
    this.hero=null;for(const p of this.pl)p.fest=null;
    this.poss_t=r.t;{const L=r.type==='throw'&&this.atk(r.t,r.x)>76&&out.filter(p=>p.tt.includes('thr')&&p.inj!==2&&dist(p,r)<30).sort((a,c)=>dist(a,r)-dist(c,r))[0];if(L)k=L}
    this.phase='set';this.timer=0;this.taker=k;this.thr=r.type==='throw'?k:null;
    Object.assign(b,{x:r.x,y:r.y,z:0,vx:0,vy:0,vz:0,owner:null,to:null,shot:null,off:null,kid:b.kid+1});b.assist=null;b.from=null;
    const jump=r.type==='kick'||r.type==='corner'||r.type==='pen'||(r.type==='fk'&&this.atk(r.t,r.x)>70);
    if(jump){this.fade=.35;for(const p of this.pl){this.place(p);p.x=p.tx;p.y=p.ty;p.vx=p.vy=0;p.act=''}}
    const d=this.dir[r.t];k.x=r.x-(r.type==='throw'?0:d*.8);k.y=r.type==='throw'?(r.y<34?-.4:68.4):r.type==='corner'?r.y+(r.y<34?-.6:.6):r.y;k.fx=d;k.fy=0;k.vx=k.vy=0;k.act='';
    this.on('set',{type:r.type,t:r.t,p:k});
    if(this.human===r.t&&!this.lock)this.ctrl=k;
  }
  // ตำแหน่งยืนตอนลูกตั้งเตะ
  place(p){
    const r=this.r,d=this.dir[p.t],mine=p.t===r.t,g=this.goalX(r.t),gs=this.dir[r.t];
    this.home(p);
    if(r.type==='kick'){const a=Math.min(this.atk(p.t,p.tx),mine&&p.slot[0]==='ST'?50:46);p.tx=d>0?a:PW-a;if(!mine&&Math.hypot(p.tx-52.5,p.ty-34)<9.5)p.tx=52.5-d*10}
    if(p.gk)return;
    if(r.type==='pen'){const a=Math.min(this.atk(r.t,p.tx),85-(p.i%3)*1.5);p.tx=gs>0?a:PW-a;p.ty=14+p.i*3.6+(mine?1.5:0)}
    if(this.phase!=='set')return;if(this.spR!==r){this.spR=r;this.spots=this.calcSpots()}
    const s=this.spots&&this.spots.get(p);if(s){p.tx=clamp(s[0],.6,PW-.6);p.ty=clamp(s[1],1,PH-1)}
  }
  headP(p){return p.st.phy*.6+(bodyOf(p.ref).h-175)*1.2+this.tr(p,'head',12)}
  // จุดยืนลูกตั้งเตะตามสไตล์ของแต่ละทีม (SETP) คืน Map นักเตะ -> [x,y] และเก็บคนที่แผนนี้จะเตะไปหาไว้ใน this.play1
  calcSpots(){
    const r=this.r,fk=r.type==='fk',M=new Map();this.play1=null;if(r.type!=='throw'&&r.type!=='corner'&&!(fk&&this.atk(r.t,r.x)>70))return null;
    const g=this.goalX(r.t),gs=this.dir[r.t],sg=r.y<34?-1:1,at=SETP[this.style[r.t]],df=SETP[this.style[1-r.t]].df,P=(a,s)=>[g-gs*a,34+sg*s],nr=fk?Math.max(2,Math.abs(g-r.x)-11):99;
    let A=this.pl.filter(p=>p.t===r.t&&!p.gk&&p!==this.taker&&p.inj!==2),D=this.pl.filter(p=>p.t!==r.t&&!p.gk&&p.inj!==2);const take=(L,f)=>{const p=L.slice().sort((a,c)=>f(c)-f(a))[0];L.splice(L.indexOf(p),1);return p};
    if(r.type==='throw'&&this.boxThrow()){const box=[];for(const[a,s]of[[6,2.5],[8,-3],[11,1]])if(A.length>4){const p=take(A,q=>this.headP(q));box.push(p);M.set(p,P(a,s))}if(A.length)M.set(take(A,p=>-dist(p,r)),[r.x-gs*2,r.y+(r.y<34?7:-7)]);for(const p of box){if(!D.length)break;const q=M.get(p);M.set(take(D,d=>this.headP(d)),[q[0]+gs*1.1,q[1]+(34-q[1])*.06])}this.play1={box,far:[],short:null};return M}
    if(r.type==='throw'){const F={s:[[-2,5],[5,6],[2,11]],m:[[0,6],[9,6],[4,13]],l:[[2,6],[17,7],[22,14]]}[at.th];for(const[f,d]of F)if(A.length)M.set(take(A,p=>-dist(p,r)),[r.x+gs*f,r.y+(r.y<34?d:-d)]);return M}
    const ba=Math.abs(g-r.x),box=[],short=[],edge=[],n=Math.max(0,Math.min(at.at.length,A.length-1));
    for(const[a,s,k]of at.at.slice(0,n)){const p=take(A,k==='h'?q=>this.headP(q):k==='s'?q=>q.st.pas-Math.abs(q.slot[1]-.6)*20:q=>q.slot[1]*30+q.st.sho*.4);
      let q=P(a,s);if(fk)q=k==='s'?[r.x-gs*(short.length?5:0),r.y-sg*(short.length?9:6)]:k==='e'?P(Math.max(12,ba-3),(edge.length%2?-1:1)*(12+edge.length*2)):P(Math.min(a+3,nr),s*1.7+(s<0?-1.5:1.5));M.set(p,q);(k==='s'?short:k==='e'?edge:box).push({p,s,a:g-gs*q[0]});}
    // คนที่เหลือคุมหลัง กันโดนสวน
    const B=[[58,26],[58,42],[66,34],[52,34],[64,14],[64,54]];A.sort((a,c)=>a.slot[1]-c.slot[1]).forEach((p,i)=>{const[a,y]=B[i%B.length];M.set(p,[gs>0?a:PW-a,y])});
    this.play1={box:box.map(o=>o.p),far:box.filter(o=>o.s<-1).map(o=>o.p),short:short.length?short[0].p:null};
    // ฝ่ายรับ: ทิ้งไว้หน้า > กำแพง > บีบลูกสั้น > เสา > โซน > ประกบคนที่อันตรายที่สุด
    for(let i=0;i<df.up&&D.length>7;i++)M.set(take(D,p=>p.slot[1]*50+p.st.pac*.3),P(46+i*5,i?12:-4));
    if(fk){const L=Math.hypot(g-r.x,34-r.y)||1,wx=(g-r.x)/L,wy=(34-r.y)/L,w=L>31?Math.min(3,df.wall):df.wall;for(let i=0;i<w&&D.length>2;i++){const o=(i-(w-1)/2)*.95;M.set(take(D,p=>-Math.abs(p.slot[1]-.5)),[r.x+wx*9.2-wy*o,r.y+wy*9.2+wx*o])}}
    for(let i=0;i<df.pr&&D.length>4;i++)M.set(take(D,p=>p.st.pac),fk?[r.x+gs*8,r.y-sg*(8+i*5)]:P(8+i*5,23-i*2));
    if(!fk)for(let i=0;i<df.post&&D.length;i++)M.set(take(D,p=>-this.headP(p)),P(.8,i?-3.4:3.4));
    const Z=fk?[[10,0],[10,5],[10,-5],[13,2],[13,-8],[15,6]]:[[4,3.5],[4.5,-.5],[5,-5],[8.5,2.5],[9,-3],[12,5]];for(const[a,s]of Z.slice(0,df.zone))if(D.length)M.set(take(D,p=>this.headP(p)),P(Math.min(a,nr),s));
    const T=box.concat(edge,short).sort((a,c)=>a.a-c.a);for(const o of T){if(!D.length)break;const q=M.get(o.p);M.set(take(D,p=>this.headP(p)),[g-gs*Math.min(Math.abs(g-q[0])-1.1,nr),q[1]+(34-q[1])*.06])}
    D.forEach((p,i)=>M.set(p,P(Math.min(13+i*2,nr),3-i*6)));return M}
  step(dt,inp){
    this.t+=dt;if(this.over)return;
    if(inp){this.shNew=inp.shoot&&!this.shPrev;this.shPrev=inp.shoot;if(!inp.shoot)this.shBlock=false;this.inp=inp;if(this.airT>0)this.airT-=dt;if(this.shNew&&this.phase==='play'&&!this.b.owner){this.airT=.45;this.airAt=this.t;this.airU=Math.random()}}
    if(this.fade>0)this.fade-=dt;if(this.shake>0)this.shake-=dt;
    if((this.predT-=dt)<=0){this.predT=.1;this.predict()}
    if(this.phase==='play'){
      this.clock+=dt*90/(this.mins*60);if(this.b.owner)this.poss[this.b.owner.t]+=dt;
      if(this.clock>=this.limit&&!this.b.shot){this.phase='break';this.timer=1.6;this.on('whistle',{end:this.half});}
    }else if(this.phase==='dead'){if((this.timer-=dt)<=0)this.setup()}
    else if(this.phase==='set')this.setPiece(dt,inp);
    else if(this.phase==='break'){if((this.timer-=dt)<=0){
      if(this.half===1){this.half=2;this.clock=45;this.limit=90+rand(1,4);this.dir=[-1,1];for(const p of this.pl)p.sta=Math.min(1,p.sta+.15);this.restart('kick',1,52.5,34,.1);this.on('half')}
      else{this.over=true;this.finish();this.on('full')}return}}
    if(this.coachReview&&this.phase!=='break')this.coachReview();if(this.o.talk&&this.coachTalk)this.coachTalk();this.treat();this.autoSub();this.pickCtrl(dt,inp);this.second(inp);
    for(const p of this.pl)this.move(p,dt,inp);
    this.separate();this.ball(dt);
    if(this.phase==='play'){this.contact();this.rules()}
  }
  finish(){for(const p of this.all){if(p.s.out===null)p.s.out=90;const c=this.score[1-p.t],w=this.score[p.t]-c;if(p.slot[1]<.3&&c===0)this.rate(p,.7);this.rate(p,clamp(w,-3,3)*.12)}}
  runOut(){let n=0;const h=this.human,l=this.lock;this.human=-1;this.ctrl=null;this.lock=null;while(!this.over&&n++<200000)this.step(1/30,null);this.human=h;this.lock=l}
  setPiece(dt,inp){
    const r=this.r,k=this.taker,b=this.b,hum=this.ctrl===k&&inp;this.timer+=dt;b.x=r.x;b.y=r.y;b.vx=b.vy=b.vz=0;b.z=r.type==='throw'?1.9:0;k.vx=k.vy=0;k.act=r.type==='throw'?'throw':'';
    for(const p of this.pl){if(p===k)continue;const need=p.t===r.t?1.5:r.type==='throw'?3:9.15,D=dist(p,r);if(D<need&&r.type!=='kick'){const u=D||1;p.x+=(p.x-r.x)/u*dt*7;p.y+=(p.y-r.y)/u*dt*7}}
    const go=()=>{this.phase='play';this.fkp=r.type==='fk'?k:null;if(r.type==='pen')r.live='pen';k.act='kick';k.actT=.25;b.last=k;b.lastT=k.t};
    if(hum){if(inp.mx||inp.my){const L=Math.hypot(inp.mx,inp.my);k.fx=inp.mx/L;k.fy=inp.my/L}
      if(inp.shoot&&!this.aim)this.addCharge(dt);
      const sh=!inp.shoot&&this.charge>0;if(this.timer>.5&&sh&&r.type!=='throw'){go();const c=this.charge;this.charge=0;return this.humanShot(k,c,inp)}if(sh)this.charge=0;
      if(this.timer>.5&&r.type!=='pen'){const a=this.holdPass(dt,inp);if(a){go();return this.humanPass(k,inp,a.thru,a.pow,a.m,a.up)}}
      if(this.timer<8)return;this.aim=null;this.charge=0}
    else if(this.timer<(r.type==='pen'||r.type==='corner'||r.type==='fk'?1.6:r.type==='kick'?.9:this.boxThrow()?2.6:1.1))return;
    go();
    if(r.type==='pen')return this.shoot(k,rand(.35,.85),pick([-1,1])*rand(.45,.95));
    if(r.type==='fk'&&this.atk(r.t,r.x)>76&&Math.random()<.65)return this.shoot(k,FKP+gauss()*.05,this.bestSide(k,pick([-1,1])*rand(.45,.9)));
    if(r.type==='corner'||(r.type==='fk'&&this.atk(r.t,r.x)>70)){const s=SETP[this.style[r.t]],o=this.play1||{box:[],far:[]},ok=L=>L.filter(m=>this.pl.includes(m)),x=o.short&&this.pl.includes(o.short)?o.short:null;if(x&&Math.random()<s.sh)return this.pass(k,x,this.lane(k,x)<.8);const F=ok(o.far),B=ok(o.box);return this.pass(k,pick(F.length&&Math.random()<s.far?F:B.length?B:this.mates(k)),true)}
    if(r.type==='throw'&&this.boxThrow()&&this.play1&&Math.random()<.7){const B=this.play1.box.filter(m=>this.pl.includes(m)&&dist(k,m)<44);if(B.length)return this.pass(k,pick(B),true)}
    const m=this.bestPass(k,true);this.pass(k,m.p,m.loft||(r.type==='gk'&&Math.random()<.4));
  }
  pickCtrl(dt,inp){
    if(this.human<0||this.lock||!inp){if(!this.lock)this.ctrl=null;return}
    this.swT-=dt;const b=this.b;if(this.phase==='set'&&this.r.t===this.human)return;
    const mine=this.pl.filter(p=>p.t===this.human&&p.inj!==2);
    if(b.owner&&b.owner.t===this.human){this.ctrl=b.owner;return}
    if(b.to&&b.to.t===this.human&&!b.owner&&this.pl.includes(b.to)){this.ctrl=b.to;return}
    const near=mine.filter(p=>!p.gk).sort((a,c)=>dist(a,b)-dist(c,b));
    if(!this.ctrl||!mine.includes(this.ctrl)||this.ctrl.gk){this.ctrl=near[0];return}
    if(inp.sw){this.ctrl=near[0]===this.ctrl?near[1]:near[0];this.swT=1.5;return}
    if(this.swT<=0&&dist(this.ctrl,b)>13&&near.indexOf(this.ctrl)>1){this.ctrl=near[0];this.swT=1}
  }
  maxV(p,sprint){const s=(5.3+p.st.pac*.034)*(p.inj?.88:1)*(.84+.16*p.sta)*this.ai(p).spd*(this.b.owner===p&&!p.gk?.87+p.st.dri*.0008+this.sk(p,'dri',[0,.02,.035])+(p.tt.includes('solo')&&this.duel(p)?.05:0):1);return sprint?s*(p===this.sec?1.15:1)*(p.burst>0?this.sk(p,'pac',[1,1.12,1.18]):1):s*.72}
  move(p,dt,inp){
    p.cd-=dt;p.tk-=dt;p.hold-=dt;p.run-=dt;p.burst-=dt;p.bcd-=dt;if(p.actT>0){p.actT-=dt;if(p.actT<=0){if(p.act==='bicycle'){p.act='down';p.actT=.5}else p.act=''}}
    if(p.fall>0&&(p.fall-=dt)<=0&&(p.inj===2||(this.phase==='play'&&this.b.owner!==p&&p.act!=='cheer'))){if(this.b.owner===p)this.drop();p.act='down';p.actT=1.2}
    if(p.inj===2&&!(p.fall>0)&&this.phase!=='set'){p.act='down';p.actT=1}
    if(this.phase==='set'&&p===this.taker)return;
    let dx=0,dy=0,v=0;const hum=p===this.ctrl&&inp&&this.phase!=='break';let by=false;
    if(p.act==='slide'||p.act==='dive'||p.act==='down'||p.act==='bicycle'){p.vx*=1-2.2*dt;p.vy*=1-2.2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return}
    if(p.act==='cheer'&&this.phase==='dead'){v=0}
    else if(hum&&(by=this.control(p,dt,inp))===true){const L=Math.hypot(inp.mx,inp.my);if(L>.2){dx=inp.mx/L;dy=inp.my/L;p.sprint=inp.sprint&&p.sta>.05;v=this.maxV(p,p.sprint)*Math.min(1,L)}}
    else{
      if(this.phase==='dead'||this.phase==='set'){this.place(p);const f=p.fest;if(f&&this.phase==='dead'){p.tx=f.p.x+Math.cos(f.a)*4.4;p.ty=clamp(f.p.y+Math.sin(f.a)*5.5,.5,PH-.5);if(dist(p,{x:p.tx,y:p.ty})<.8&&this.timer>.6){p.fest=null;this.cheer(p,this.timer)}}p.sprint=dist(p,{x:p.tx,y:p.ty})>(f?2:8)}else if(by!=='go')this.brain(p,dt);
      const ex=p.tx-p.x,ey=p.ty-p.y,L=Math.hypot(ex,ey);if(L>.25){dx=ex/L;dy=ey/L;v=Math.min(this.maxV(p,p.sprint),L*4)}
    }
    if(!this.pl.includes(p))return;
    // สปีดระเบิด: ทำงานเมื่อสปรินต์ขณะครองบอล หยุดทันทีที่เสียบอล แล้วพัก 12 วินาที
    if(this.b.owner!==p)p.burst=0;else if(p.sprint&&v>0&&p.bcd<=0&&this.phase==='play'&&skillLv(p.ref,'pac')){p.burst=this.sk(p,'pac',[0,3,5]);p.bcd=p.burst+12;if(p===this.ctrl)this.on('burst',{p})}
    const acc=(p.sprint?13:17)*dt,tvx=dx*v-p.vx,tvy=dy*v-p.vy,tl=Math.hypot(tvx,tvy)||1,m=Math.min(tl,acc);p.vx+=tvx/tl*m;p.vy+=tvy/tl*m;
    p.x=clamp(p.x+p.vx*dt,-2.5,PW+2.5);p.y=clamp(p.y+p.vy*dt,-2,PH+2);
    const sp=Math.hypot(p.vx,p.vy);if(sp>.6){p.fx=p.vx/sp;p.fy=p.vy/sp}else if(!hum&&this.b.owner!==p){const q=this.b,L=dist(p,q)||1;p.fx=(q.x-p.x)/L;p.fy=(q.y-p.y)/L}
    p.anim+=sp*dt*1.5;
    const k=dt*90/(this.mins*60)/90;p.sta=clamp(p.sta-(p.sprint&&sp>4?k*(1.15-p.st.phy*.006)+dt*.012:k*.25)*(p.inj?1.35:1)*this.wx.tire*this.sk(p,'phy',[1,.8,.65])*(1-.05*this.led(p.t))+(sp<4?dt*.009:0),0,1-this.clock/90*(.45-p.st.phy*.003));
  }
  separate(){const a=this.pl;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j],dx=q.x-p.x,dy=q.y-p.y;if(Math.abs(dx)>.9||Math.abs(dy)>.9)continue;const d=Math.hypot(dx,dy)||.01;if(d<.9){const k=(.9-d)/2/d,w=clamp(.5+(p.st.phy-q.st.phy)*.006+this.sk(p,'phy',[0,0,.1])-this.sk(q,'phy',[0,0,.1])+this.tr(p,'wall',.12)-this.tr(q,'wall',.12),.1,.9);p.x-=dx*k*2*(1-w);p.y-=dy*k*2*(1-w);q.x+=dx*k*2*w;q.y+=dy*k*2*w}}}

  // ---------- บอล ----------
  // b.curl = แรงโค้ง {x,y,t,kid} หมดเมื่อครบเวลา กระดอนพื้น หรือมีคนโดนบอล (kid เปลี่ยน)
  phys(b,dt){
    const c=b.curl;let h=0;if(c){if(c.kid!==b.kid||c.t<=0)b.curl=null;else{h=Math.min(dt,c.t);c.t-=h;b.x+=c.x*h*(dt-h/2);b.y+=c.y*h*(dt-h/2)}}
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(h){b.vx+=c.x*h;b.vy+=c.y*h}
    if(b.z>0||b.vz>0)b.vz-=9.8*dt;
    if(b.z<=0){b.z=0;if(b.vz<-1.6){b.curl=null;b.vz*=-.48;b.vx*=.72;b.vy*=.72}else b.vz=0;const R=this.wx.roll,f=Math.exp(-.6*R*dt);b.vx*=f;b.vy*=f;const s=Math.hypot(b.vx,b.vy);if(s>0){const c=Math.max(0,s-.5*R*dt)/s;b.vx*=c;b.vy*=c}}
  }
  predict(){const b=this.b,c={x:b.x,y:b.y,z:b.z,vx:b.vx,vy:b.vy,vz:b.vz,kid:b.kid,curl:b.curl?{...b.curl}:null};this.pred=[{x:c.x,y:c.y,z:c.z,t:0}];if(!b.owner)for(let i=1;i<=34;i++){this.phys(c,.1);if(i%2===0)this.pred.push({x:c.x,y:c.y,z:c.z,t:i*.1})}
    // คนที่ถึงบอลได้เร็วที่สุดของแต่ละทีม
    this.first=[null,null];const best=[99,99];
    for(const p of this.pl){if(p.act==='down')continue;const it=this.reach(p);p.it=it;let t=it.t+(p===b.to?-.45:0);if(p.gk&&(!this.inBox(p.t,it)||it.t>1.6))t+=50;if(b.off&&b.off.includes(p))t+=60;if(t<best[p.t]){best[p.t]=t;this.first[p.t]=p}}
    this.lines()}
  reach(p){const s=this.maxV(p,true);for(const q of this.pred)if(q.z<1.5&&Math.hypot(q.x-p.x,q.y-p.y)<=s*q.t+.8)return q;const q=this.pred[this.pred.length-1];return{x:q.x,y:q.y,z:q.z,t:q.t+Math.hypot(q.x-p.x,q.y-p.y)/s}}
  lines(){this.offLine=[0,1].map(t=>{const a=this.pl.filter(p=>p.t!==t).map(p=>this.atk(t,p.x)).sort((x,y)=>y-x);return Math.max(a[1]??0,52.5,this.atk(t,this.b.x))})}
  inBox(t,q){const x=this.atk(t,q.x);return x<16.5&&q.y>13.8&&q.y<54.2}  // เขตโทษของทีม t เอง
  ball(dt){
    const b=this.b,o=b.owner;
    if(o){const s=Math.hypot(o.vx,o.vy),r=.75+s*.05;const hx=o.hands?.4:r;b.x+=(o.x+o.fx*hx-b.x)*Math.min(1,dt*18);b.y+=(o.y+o.fy*hx-b.y)*Math.min(1,dt*18);b.z=o.hands?1.1:0;b.vx=o.vx;b.vy=o.vy;b.vz=0;b.spin+=s*dt;if(o.gk&&o.hands&&!this.inBox(o.t,o)){o.x=this.dir[o.t]>0?16.3:PW-16.3}return}
    if(this.phase==='set')return;
    const px=b.x;this.phys(b,dt);b.spin+=Math.hypot(b.vx,b.vy)*dt;
    // เสาและคาน
    for(const gx of[0,PW])if((px-gx)*(b.x-gx)<=0&&px!==b.x&&this.phase==='play'){const post=Math.min(Math.abs(b.y-GY1),Math.abs(b.y-GY2))<.13&&b.z<GZ,bar=Math.abs(b.z-GZ)<.13&&b.y>GY1&&b.y<GY2;if(post||bar){b.x=px;b.vx*=-.55;b.vy+=rand(-3,3);if(bar)b.vz=-Math.abs(b.vz)*.5;b.shot=null;b.to=null;this.on('post')}}
    if(this.phase!=='play'&&b.x>-3&&b.x<PW+3){const inG=b.y>GY1-.5&&b.y<GY2+.5&&(b.x<0||b.x>PW);if(inG){b.x=clamp(b.x,-1.9,PW+1.9);b.vx*=.8;b.vy*=.8}}
    b.x=clamp(b.x,-6,PW+6);b.y=clamp(b.y,-5,PH+5);
  }
  kick(p,vx,vy,vz,kind,to){
    const b=this.b;b.owner=null;this.fkp=null;this.thr=null;p.hands=false;b.vx=vx;b.vy=vy;b.vz=vz;b.z=Math.max(b.z,vz>0?.1:0);b.kid++;b.curl=null;b.last=p;b.lastT=p.t;b.to=to||null;b.shot=null;b.from=p;b.kind=kind;b.help=false;p.cd=.45;if(p.act!=='slide'){p.act='kick';p.actT=.22}
    const L=Math.hypot(vx,vy)||1;p.fx=vx/L;p.fy=vy/L;b.off=null;
    if(this.o.offside!==false&&kind==='pass'&&!['throw','corner','gk'].includes(this.r&&this.r.live)){this.lines();const l=this.offLine[p.t];b.off=this.pl.filter(q=>q.t===p.t&&q!==p&&this.atk(p.t,q.x)>l+.5);if(!b.off.length)b.off=null}
    if(this.r)this.r.live=null;this.predT=0;this.on('kick',{v:L});
  }
  err(p,k){return gauss()*k*this.wx.err*this.ai(p).acc*this.cb[p.t]*this.prs(p)}
  near(p){let d=99;for(const q of this.pl)if(q.t!==p.t){const e=dist(p,q);if(e<d)d=e}return d}
  // แผนการเตะ: ทั้งเส้นเล็งและการเตะจริงใช้ตัวเลขชุดเดียวกัน pow=null คือแรงอัตโนมัติ, best คือแรงที่พอดี, sd คือความคลาด
  // ระยะที่คู่แข่งอยู่ห่างจากแนวส่งน้อยที่สุด
  lane(p,g){const d=dist(p,g)||1,ux=(g.x-p.x)/d,uy=(g.y-p.y)/d;let s=9;for(const q of this.pl)if(q.t!==p.t){const x=q.x-p.x,y=q.y-p.y,l=x*ux+y*uy;if(l>.8&&l<d-1)s=Math.min(s,Math.abs(x*uy-y*ux)-l*.06)}return s}
  // help = คนที่ผู้เล่นบังคับ: คลาดน้อยลง แรงถูกดึงเข้าหาค่าพอดี และเล็งไปจุดนัดพบ
  // ปล่อยในแถบพอดี (±PASS_BAND) ได้แรงที่พอดีเป๊ะ นอกแถบยังถูกดึงเข้าหามากน้อยตามระยะ
  assist(best,pow){if(pow===null)return null;const x=best-pow,y=(Math.abs(x)-PASS_BAND)/.6;return y<=0?best:y>=1?pow:pow+x*(1-y*y)}
  // เวลาที่บอลเรียดผ่านก่อนคู่แข่งคนที่ใกล้แนวที่สุด (วินาที) ติดลบ = โดนตัด
  slack(p,g,v){const d=dist(p,g)||1,ux=(g.x-p.x)/d,uy=(g.y-p.y)/d;let s=9;for(const q of this.pl)if(q.t!==p.t){const x=q.x+q.vx*.2-p.x,y=q.y+q.vy*.2-p.y,l=clamp(x*ux+y*uy,0,d);if(l<1.2)continue;s=Math.min(s,Math.max(0,Math.hypot(x-l*ux,y-l*uy)-1)/this.maxV(q,true)+.12-l/(v*.88))}return s}
  // ความคลาดของคนที่ผู้เล่นบังคับ: น้อยกว่า AI แต่ค่าส่งยังเห็นผลชัด (60 ราว 2.6 องศา, 85 ราว 0.6)
  passHelp(p,m,loft,pow){
    const D0=dist(p,m)||1,V=d=>Math.min(26,7.4+d*.67);let d=D0,x=m.x,y=m.y,t=0;
    for(let i=0;i<4;i++){if(loft)t=PASS_T(d);else{const v=V(d);t=0;for(let s=0,w=v;s<d&&t<3;t+=.05){s+=w*.05;w-=(w*.6+.5)*.05*this.wx.roll}}
      const k=loft?.5:.8;x=clamp(m.x+m.vx*t*k,1.5,PW-1.5);y=clamp(m.y+m.vy*t*k,1.5,PH-1.5);d=Math.hypot(x-p.x,y-p.y)||1}
    const r={m,loft:!!loft,a:Math.atan2(y-p.y,x-p.x),sd:Math.max(.03,(1-p.st.pas/100)*.8)*(loft?.12:.13)*this.sk(p,'pas',[1,.8,.6])*this.far(p,loft,D0),help:.4};
    if(loft){r.best=clamp((d-8)/42,0,1);r.D=pow===null?d:8+this.assist(r.best,pow)*42;const T=PASS_T(r.D);r.v=r.D/T;r.vz=4.9*T}
    else{r.best=clamp((V(d)-6)/20,0,1);const q=this.assist(r.best,pow);r.v=pow===null?V(d):6+q*20;r.D=pow===null?d:Math.max(3,(r.v-7.4)/.67);r.vz=0}
    return r}
  // เท้าชั่งทอง: บอลยาว ลูกโยน และลูกทะลุคลาดน้อยลง
  far(p,loft,d=0){return Math.max(.5,this.tr(p,'gold',loft||d>20?.6:1,1)*(loft&&(!d||this.atk(p.t,p.x)>62)?this.tr(p,'cre',.72,1):1)*(this.thr===p?this.tr(p,'thr',.7,1):1))}
  passPlan(p,m,loft,lead=.55,pow=null){
    let d=dist(p,m);const t=loft?.7+d*.028:d/15,tx=clamp(m.x+m.vx*t*lead,1.5,PW-1.5),ty=clamp(m.y+m.vy*t*lead,1.5,PH-1.5);d=Math.hypot(tx-p.x,ty-p.y)||1;
    const r={m,loft:!!loft,a:Math.atan2(ty-p.y,tx-p.x),sd:(1.12-p.st.pas/100)*(loft?.17:.14)*this.sk(p,'pas',[1,.8,.6])*this.far(p,loft,d)};
    if(loft){r.D=pow===null?d:8+pow*42;const T=.7+r.D*.028;r.v=r.D/T;r.vz=4.9*T;r.best=clamp((d-8)/42,0,1)}
    else{const auto=Math.min(26,6.5+d*.64);r.v=pow===null?auto:6+pow*20;r.D=pow===null?d:Math.max(3,(r.v-6.5)/.64);r.vz=0;r.best=clamp((auto-6)/20,0,1)}
    return r}
  thruPlan(p,m,pow=null,help=1){
    const d=this.dir[p.t],at=a=>({x:clamp(m.x+d*a,4,PW-4),y:clamp(m.y+(34-m.y)*.12,2,PH-2)});if(help<1)return this.thruHelp(p,m,pow,help,at);const g=at(clamp(6+m.st.pac*.07,6,13)),up=false;
    const D=dist(p,g),auto=Math.min(26,5+D*.62),v=pow===null?auto:6+pow*20;
    const bend=D>26||up?null:this.bendPass(p,g,D,v);
    return{m,thru:true,bend,loft:D>26||up,a:Math.atan2(g.y-p.y,g.x-p.x),v,vz:D>26||up?4:0,D:pow===null?D:Math.max(3,(v-5)/.62),best:clamp((auto-6)/20,0,1),sd:(1.12-p.st.pas/100)*.14*this.sk(p,'pas',[1,.8,.6])*this.far(p,1),help}}
  // ลูกทะลุของคนที่ผู้เล่นบังคับ: ลองทั้งเรียดและยกข้าม เลือกจุดที่เพื่อนไปถึงก่อนคู่แข่งและทางไม่ถูกตัด
  thruHelp(p,m,pow,help,at){
    let b=null;for(let a=1;a<=15;a+=2){const c=at(a),D=dist(p,c),tm=dist(m,c)/this.maxV(m,true);let to=9;for(const q of this.pl)if(q.t!==p.t)to=Math.min(to,(dist(q,c)-(q.gk?4:.8))/this.maxV(q,true));
      const lead=Math.min(to-tm-.15,.9)+a*.022,G=Math.min(25,6+D*.62),s=this.slack(p,c,G),v=lead+Math.min(0,s-.35)*3;if(!b||v>b.s)b={s:v,c,D,up:false,v:G};
      if(D>10){const T=PASS_T(D),w=Math.min(lead,(to-T)*1.2+.4)-Math.max(0,tm+.3-T)*2-.4;if(w>b.s)b={s:w,c,D,up:true,v:D/T}}}
    const g=b.c,D=b.D,up=b.up,best=clamp(up?(D-8)/42:(b.v-6)/20,0,1),q=this.assist(best,pow);let v=b.v,vz=0,L=D;
    if(up){if(pow!==null)L=8+q*42;const T=PASS_T(L);v=L/T;vz=4.9*T}else if(pow!==null&&q!==best){v=6+q*20;L=Math.max(3,(v-6)/.62)}
    return{m,thru:true,bend:up?null:this.bendPass(p,g,D,v),loft:up,a:Math.atan2(g.y-p.y,g.x-p.x),v,vz,D:L,best,sd:Math.max(.03,(1-p.st.pas/100)*.7)*(up?.12:.1)*this.sk(p,'pas',[1,.8,.6])*this.far(p,1),help}}
  doPass(p,r){const a=r.a+(r.sd?this.err(p,r.sd)*FOOT_E[p.ft[this.footFor(p,r.a)]]*(1-.06*this.led(p.t)):0)+(r.bend?r.bend.a:0),v=r.v*(r.loft&&!r.thru?1+this.err(p,.1)*(r.help||1)*this.far(p,1):1);p.s.pa++;if(r.thru)r.m.run=2;this.kick(p,Math.cos(a)*v,Math.sin(a)*v,r.vz,'pass',r.m);this.b.help=!!r.help&&r.help<1;this.b.free=this.b.help&&r.loft?this.t+r.vz/4.9+.35:0; // ลูกโด่ง: เพื่อนได้จังหวะพักบอลก่อนถ้าไปถึงจุดตก
   if(r.bend){const q=a-r.bend.a,c=r.bend.c;this.b.curl={x:-Math.sin(q)*c,y:Math.cos(q)*c,t:r.bend.t,kid:this.b.kid};this.on('trait',{p,k:'triv'})}}
  // ---------- ลูกโค้ง ----------
  // ทิศที่บอลโค้งไปเมื่อเตะด้วยเท้าด้านใน (+1 = ทางขวาของคนเตะ) ด้านนอกกลับกัน
  inFoot(p,f=p.ref.foot){return f==='L'?1:-1}
  // เท้าที่ใช้เตะไปมุม a: ตรงหน้าใช้ข้างที่ดีกว่า เตะเฉียงใช้ข้างในของเท้าฝั่งตรงข้าม
  footFor(p,a){const f=p.ft,best=f.L===f.R?(p.ref.foot==='L'?'L':'R'):f.L>f.R?'L':'R';let r=a-Math.atan2(p.fy,p.fx);r=Math.atan2(Math.sin(r),Math.cos(r));return Math.abs(r)<.5||Math.abs(r)>2.6?best:r>0?'L':'R'}

  pass(p,m,loft,lead,pow){this.doPass(p,this.passPlan(p,m,loft,lead,pow))}
  through(p,m,pow){this.doPass(p,this.thruPlan(p,m,pow))}
  // ยิงโค้งเข้าเสา: คืน {k ทักษะ, bow ระยะโค้งกลางทาง (เมตร, แกน y), s ทิศแรงโค้ง} หรือ null เมื่อมุมไม่เหมาะ
  shotBend(p,ty,d){
    const o=ty-CYM;if(Math.abs(o)<.7||d<9||d>38||(this.r&&(this.phase==='set'?this.r.type:this.r.live)==='pen'))return null;
    const s=-Math.sign(o),k=s*this.dir[p.t]===this.inFoot(p,this.footFor(p,Math.atan2(ty-p.y,this.goalX(p.t)-p.x)))?'curl':'triv';return p.tt.includes(k)?{k,s,bow:clamp(d*.034,.35,.95)}:null}
  // เสาที่เข้ากับทักษะของคนยิง (AI เลือกเสานี้บ่อยกว่า)
  bestSide(p,ay){if(!this.tr(p,'curl',1)&&!this.tr(p,'triv',1)||Math.random()>.6)return ay;const d=Math.hypot(this.goalX(p.t)-p.x,CYM-p.y);return this.shotBend(p,CYM+ay*AIMY,d)?ay:this.shotBend(p,CYM-ay*AIMY,d)?-ay:ay}
  // จ่ายทะลุด้วยไซด์ก้อย: ใช้เมื่อทางโค้งโล่งกว่าทางตรงจริง
  bendPass(p,g,D,v){
    if(!this.tr(p,'triv',1)||D<9||this.lane(p,g)>1.6)return null;const a=Math.atan2(g.y-p.y,g.x-p.x),s=-this.inFoot(p,this.footFor(p,a)),bow=clamp(D*.09,.9,2),ux=Math.cos(a),uy=Math.sin(a);
    let st=9,cv=9;for(const q of this.pl)if(q.t!==p.t){const x=q.x-p.x,y=q.y-p.y,l=x*ux+y*uy;if(l<.8||l>D-1)continue;const w=-x*uy+y*ux,k=l/D;st=Math.min(st,Math.abs(w)-l*.06);cv=Math.min(cv,Math.abs(w+s*bow*4*k*(1-k))-l*.06)}
    if(cv<st+.5)return null;
    // หามุมเริ่มต้นที่ทำให้บอลกลับมาเข้าเป้าพอดี โดยจำลองด้วยฟิสิกส์เดียวกับบอลจริง
    let t=0;for(let q=0,w=v;q<D&&t<3;t+=.05){q+=w*.05;w-=(w*.6+.5)*.05*this.wx.roll}const c=s*8*bow/(t*t),side=th=>{const b={x:0,y:0,z:0,vx:Math.cos(th)*v,vy:Math.sin(th)*v,vz:0,kid:0,curl:{x:0,y:c,t,kid:0}};for(let i=0;i<180&&b.x<D;i++)this.phys(b,1/60);return b.y};
    const y0=side(0),y1=side(-s*.2),th=clamp(-s*.2*y0/(y0-y1||1),-.5,.5);return{a:th,c,t,bow:s*bow}}
  // ฟรีคิกโดยตรง: โด่งข้ามกำแพงแล้วตกเข้ากรอบ แรงพอดี = FKP น้อยไปชนกำแพง มากไปข้ามคาน ใช้สูตรเดียวกันทั้งสองทีม
  isFk(p,d){return d>=15&&d<=37&&(this.fkp===p||(this.phase==='set'&&this.r.type==='fk'&&this.taker===p))}
  fkPlan(p,pow,ay,g,d,n){
    const y=34+ay*AIMY,b=this.b,D=Math.hypot(g-b.x,y-b.y),f=Math.min(.62,9.2/D),z=1.6+(pow-FKP)*4.4,T=Math.sqrt((2.8-1.6*f)/(4.9*f*(1-f)))*clamp(1+(pow-FKP)*.9,.7,1);
    return{shot:true,fk:true,bend:this.shotBend(p,y,d),x:g,y,z,v:D/T,d,best:(FKP-.32)/.68,arc:1.22*T*T,e:(1.3-p.st.sho/100)*(1+Math.max(0,d-19)*.07)*FKE*this.sk(p,'sho',[1,.9,.8])*FOOT_E[n]}}
  shotPlan(p,pow,ay){
    const g=this.goalX(p.t),d=Math.hypot(g-p.x,34-p.y),foot=this.footFor(p,Math.atan2(34+ay*AIMY-p.y,g-p.x)),n=p.ft[foot];if(this.isFk(p,d))return this.fkPlan(p,pow,ay,g,d,n);const q=this.shotTr(p,d),v=(16.5+pow*9+p.st.sho*.07)*this.sk(p,'sho',[1,1.05,1.1])*FOOT_V[n]*q.v;
    return{shot:true,bend:this.shotBend(p,34+ay*AIMY,d),x:g,y:34+ay*AIMY,z:Math.max(.1,(.25+pow*1.5)*(q.low?.3:1)+(pow>.85?(pow-.85)*8:0)),low:q.low,v,d,e:q.e*(1.08-p.st.sho/100)*(2.1+d*.32)*(1+Math.max(0,d-20)*.06)*(p===this.ctrl?.6:1)*this.sk(p,'sho',[1,.85,.7])*FOOT_E[n]}}
  shoot(p,pow,ay){const r=this.shotPlan(p,pow,ay);this.strike(p,r.y+this.err(p,r.e),Math.max(.1,r.z+this.err(p,r.e*.5)),r.v,undefined,r.bend,r.fk);if(r.low&&this.b.shot.z<.8)this.b.shot.low=1;this.on('shot',{p});if(r.bend)this.on('trait',{p,k:r.bend.k})}
  // ยิงไปยังจุด (ty,tz) บนเส้นประตู
  strike(p,ty,tz,v,style,bend,fk){
    const g=this.goalX(p.t),dx=g-p.x,dy=ty-p.y,L=Math.hypot(dx,dy)||1,T=L/v,A=bend?bend.s*8*bend.bow/(T*T):0;this.kick(p,dx/L*v,dy/L*v-A*T/2,Math.min(11,(tz-this.b.z+4.9*T*T)/T),'shot');if(A)this.b.curl={x:0,y:A,t:T,kid:this.b.kid};
    this.b.shot={p,t:p.t,d:L,z:tz,style,fk,bend:bend?bend.k:null,on:ty>GY1&&ty<GY2&&tz<GZ};p.s.sh++;this.stat[p.t].sh++;if(this.b.shot.on){p.s.on++;this.stat[p.t].on++;this.rate(p,.12)}
    this.hurt(p,'shot',(1+(1-p.sta)*1.2)*(style==='bicycle'?2.2:v>27?1.4:1))}
  // ---------- ลูกกลางอากาศ ----------
  bikeP(p){const v=(p.st.sho+p.st.dri)/2;return clamp(.03+(v-60)*.0073,.01,.32)*(p.fx*this.dir[p.t]<-.2?1.6:1)}
  // สุ่มท่าตามค่าพลังจากท่าที่ทำได้จริงที่ความสูง z
  // u: ค่าสุ่มที่ทอยไว้ตั้งแต่กดปุ่ม ให้ภาพง้างตัวตรงกับท่าที่จะออก
  airStyle(p,z,u=Math.random()){
    if(z>=.9&&z<=2.3&&u<this.bikeP(p))return'bicycle';
    if(z>1.45)return'header';if(z<1.2)return'volley';return Math.random()*(p.st.phy+p.st.sho)<p.st.phy?'header':'volley'}
  // บอลลอยจะเข้าระยะเล่นกลางอากาศของ p ภายในครู่เดียวหรือไม่
  airReady(p){const b=this.b;return !!p&&this.phase==='play'&&!b.owner&&!(p.gk&&this.inBox(p.t,p))&&!(b.shot&&b.shot.t===p.t)&&p.cd<=0&&this.pred.some(q=>q.t<=.8&&q.z>.45&&q.z<2.9&&Math.hypot(q.x-p.x,q.y-p.y)<1.6+q.t*4)}
  // ภาพง้างตัวก่อนเล่นลูกกลางอากาศ (ใช้วาดอย่างเดียว ไม่เปลี่ยนการเล่น)
  airWind(p){
    const b=this.b;if(b.owner||this.phase!=='play'||p.gk||p.cd>0||(p.act&&p.act!=='kick')||b.z<.4||b.z>3.4)return null;const me=p===this.ctrl&&this.human>=0;if(me?!(this.airT>0):b.to!==p||Math.hypot(this.goalX(p.t)-p.x,34-p.y)>15||b.z<1.1)return null;
    const rx=b.x-p.x,ry=b.y-p.y,vx=b.vx-p.vx,vy=b.vy-p.vy,V=vx*vx+vy*vy;if(V<4)return null;const t=-(rx*vx+ry*vy)/V;if(t<0||t>.3||Math.hypot(rx+vx*t,ry+vy*t)>1.7)return null;
    const z=b.z+b.vz*t-4.9*t*t,near=Math.hypot(this.goalX(p.t)-p.x,34-p.y)<25;return windFx(me&&near&&z>=.9&&z<=2.3&&this.airU<this.bikeP(p)?'bicycle':z<1.2?'volley':'header',t)}
  touchFrom(p){const b=this.b,mate=b.from&&b.from.t===p.t&&b.from!==p;if(mate&&b.kind==='pass'){b.from.s.pc++;b.assist={f:b.from,to:p}}else if(!mate)b.assist=null}
  aerial(p,o={}){
    const b=this.b,g=this.goalX(p.t),dg=Math.hypot(g-p.x,34-p.y),d=this.dir[p.t],I=o.inp,L=I?Math.hypot(I.mx,I.my):0,near=dg<25&&!(L>.2&&I.mx*d/L<-.35);let s=this.airStyle(p,b.z,o.u);if(!near&&s==='bicycle')s=b.z>1.3?'header':'volley';
    this.touchFrom(p);const S=p.st;
    if(near){
      const top=s==='header'&&p.tt.includes('head'),hs=S.phy*.6+S.sho*.4,far=.55+dg/28,q=(dg<14?Math.max(.8,this.tr(p,'fox',.84,1)*this.tr(p,'fin',.94,1)):1)*(o.q||1)*(s==='header'?top?.72:1:this.sk(p,'sho',[1,.85,.7]));
      const v=s==='header'?13+hs*.06+(top?1.5:0):s==='volley'?16+S.sho*.09:18+S.sho*.09,e=(s==='header'?(1.75-hs/100)*1.5:s==='volley'?(1.4-S.sho/100)*2.6:(1.55-(S.sho+S.dri)/200)*2.9)*far*q;
      const ay=L>.2?clamp(I.my/L*1.1,-.85,.85):(Math.random()<.5?-1:1)*rand(.2,.9);
      this.strike(p,34+ay*AIMY+this.err(p,e),Math.max(.1,rand(.3,1.7)+this.err(p,e*.45)),v,s)}
    else{const[ax,ay]=L>.2?[I.mx/L,I.my/L]:[p.fx,p.fy];let m=null,bs=.6;for(const k of this.mates(p)){const D=dist(p,k);if(D<3||D>24)continue;const c=((k.x-p.x)*ax+(k.y-p.y)*ay)/D-D*.006;if(c>bs){bs=c;m=k}}
      if(m){const D=dist(p,m),v=Math.min(17,7+D*.5),a=Math.atan2(m.y-p.y,m.x-p.x)+this.err(p,.09);p.s.pa++;this.kick(p,Math.cos(a)*v,Math.sin(a)*v,1.5,'pass',m)}else{const v=s==='volley'?17:12;this.kick(p,ax*v,ay*v,s==='volley'?5:3,'clear')}}
    p.act=s;p.actT=AIR[s];if(s==='bicycle'){p.fx=-d;p.fy=0;p.cd=1.2}else if(near){p.fx=d;p.fy=0}
    this.on('aerial',{p,s,near});return s}
  clear(p){const d=this.dir[p.t],a=rand(-.5,.5)+(p.y<34?-.2:.2),v=rand(15,19);this.kick(p,Math.cos(a)*v*d,Math.sin(a)*v,rand(8,10.5),'clear')}
  gain(p,hands){
    const b=this.b,f=b.from;if(b.off&&b.off.includes(p)){this.on('msg','ล้ำหน้า');b.off=null;this.on('whistle',{});return this.restart('fk',1-p.t,clamp(p.x,1,104),clamp(p.y,1,67))}
    if(f&&f!==p&&b.kind==='pass'){if(f.t===p.t){f.s.pc++;this.rate(f,.025);b.assist={f,to:p}}else{this.rate(f,-.03);this.rate(p,.08);b.assist=null}}else if(f&&f.t!==p.t)b.assist=null;
    p.got=(b.owner||b.last||p).t!==p.t?this.t:-1;
    b.owner=p;b.last=p;b.lastT=p.t;b.to=null;b.shot=null;b.off=null;b.from=null;p.hands=!!hands;p.hold=this.tr(p,'cls',.36,.22);p.rcv=this.t;p.think=hands?1.1:this.ai(p).react*this.cb[p.t]*this.sty[p.t].tp*rand(.5,1.1);if(this.poss_t!==p.t)this.turnT=this.t;this.poss_t=p.t;b.kid++;this.predT=0;
  }
  contact(){
    const b=this.b;if(b.owner)return;const sp=Math.hypot(b.vx,b.vy);
    // เซฟ
    for(const g of this.pl){if(!g.gk||g.act==='down')continue;const s=b.shot;if(!s||s.t===g.t||g.roll===b.kid)continue;const own=PW-this.goalX(g.t);
      if((own-b.x)*b.vx<=0)continue;const tt=(g.x-b.x)/b.vx;if(tt>.045||tt<-.05)continue;g.roll=b.kid;
      const hz=s.fk?s.z:b.z,D=Math.hypot(b.y-g.y,Math.max(0,hz-1.3)),R=1.5+g.st.gk*.019+this.tr(g,'sup',.3);if(D>R||hz>(s.fk?GZ+.12:3))continue; // ฟรีคิกตกโค้ง จึงวัดที่ความสูงตรงเส้นประตู
      const pr=clamp(.9+clamp((s.d-20)*.015,0,.15)-(b.curl?.04:0)-(D/R)**2*.72-(s.low?.025:0)-(s.fk?.14+(s.p.st.sho-70)*.006+(s.d<25?Math.max(0,s.d-20):Math.max(-5,30-s.d))*.018:(sp-20)*.018)+(g.st.gk-70)*.006+this.ai(g).gk+this.sk(g,'gk',[0,.04,.08]),.05,.97);g.act='dive';g.actT=.7;g.vx=0;g.vy=Math.sign(b.y-g.y)*Math.min(5,D*3);
      const hit=Math.random()<pr,sup=!hit&&s.on&&Math.random()<this.tr(g,'sup',.22);
      if(hit||sup){if(s.on){g.s.sv++;this.rate(g,.35)}this.on('save',{p:g,sup});if(!sup&&sp<23&&D<1.5){g.act='';return this.gain(g,true)}if(Math.random()<.5){const sd=b.y<g.y?-1:1,dir=Math.sign(b.vx),v=rand(5,8),T=Math.abs(own-b.x)/v+.02;b.vx=dir*v;b.vy=(34+sd*rand(5.5,7.9)-b.y)/T;b.vz=rand(1,3)}else{b.vx*=-rand(.15,.4);b.vy=(b.y<34?-1:1)*rand(4,10);b.vz=rand(1,4)}b.shot=null;b.last=g;b.lastT=g.t;b.to=null;b.from=null;b.kid++;b.off=null;g.cd=.6;this.predT=0;return}
      this.rate(g,-.05)}
    // ผู้เล่นกดยิงระหว่างบอลลอย: เล่นตอนบอลใกล้ตัวที่สุด
    const c=this.ctrl;let wait=null;if(this.airT>0&&c&&c.cd<=0&&(!c.act||c.act==='kick')&&b.z>.45&&b.z<2.9&&!(b.shot&&b.shot.t===c.t)&&!(c.gk&&this.inBox(c.t,c))){
      const D=Math.hypot(c.x-b.x,c.y-b.y),N=Math.hypot(c.x-b.x-b.vx*.05,c.y-b.y-b.vy*.05);
      if(D<1.7&&D>=.7&&N<D)wait=c; // รอให้บอลเข้าใกล้กว่านี้ ยังไม่พักบอล
      else if(D<1.7){if(b.off&&b.off.includes(c))return this.gain(c);
        const q=Math.min(.45,this.t-this.airAt)/.45;this.airT=0;let win=true;for(const f of this.pl)if(f.t!==c.t&&!f.act&&Math.hypot(f.x-b.x,f.y-b.y)<1.4&&Math.random()<clamp(.25+(f.st.phy-c.st.phy)*.006+(f.gk?.2:0)+this.tr(f,'wall',.15)-this.tr(c,'wall',.12)+this.tr(f,'head',.15)-this.tr(c,'head',.15),.05,.65))win=false;
        if(win){this.aerial(c,{inp:this.inp,u:this.airU,q:.7+.5*q});return}}}
    let best=null,bd=9;
    for(const p of this.pl){if(p.gk&&b.shot&&b.shot.t!==p.t&&sp>9)continue; // ลูกยิงต้องผ่านการสุ่มเซฟด้านบนเท่านั้น
      if(p===wait||p.cd>0||p.act==='bicycle'||p.act==='slide'||p.act==='down'||p.act==='dive')continue;const d=Math.hypot(p.x-b.x,p.y-b.y);if(b.help&&b.from&&b.from.t!==p.t&&(b.z>(b.vz>0?.5:1.2)||this.t<b.free&&b.to&&dist(b.to,b)<3.2))continue;const hands=p.gk&&this.inBox(p.t,p);const wl=this.tr(p,'wall',1),ct=this.tr(p,'cut',1)&&b.kind==='pass'&&!b.shot,R=hands?1.5:(b.help&&p===b.to?1.7:1.05)+((wl||ct)&&b.lastT!==p.t&&sp>8?.3:0),Z=hands?2.6:2.35;if(d>R||b.z>Z||(p.roll===b.kid&&sp>3))continue;const e=d-p.st.phy*.004-(wl&&b.z>1?.35:0)-(b.z>1?this.tr(p,'head',.45):0)-rand(.3)-(b.help&&p===b.to?b.z>.3?1.3:.9:0)-(!b.from&&!b.shot&&this.atk(p.t,p.x)>86?this.tr(p,'fox',.5):0);if(e<bd){bd=e;best=p}}
    if(!best)return;const p=best,hands=p.gk&&this.inBox(p.t,p)&&!(b.lastT===p.t&&b.from&&b.kind==='pass');p.roll=b.kid;
    const mate=b.from&&b.from.t===p.t;
    if(b.shot&&b.shot.t===p.t&&p!==b.shot.p)return;
    const me=p===this.ctrl&&this.human>=0; // คนที่ผู้เล่นบังคับ ไม่ยิงกลางอากาศเองถ้าไม่กด
    if(!me&&!hands&&b.z>.5&&b.z<=1.15&&!(b.off&&b.off.includes(p))&&Math.hypot(this.goalX(p.t)-p.x,34-p.y)<15&&Math.random()<.2){this.aerial(p);return}
    if(b.z>1.15&&!hands){ // บอลระดับหัว
      if(b.off&&b.off.includes(p))return this.gain(p);
      if(!me&&Math.hypot(this.goalX(p.t)-p.x,34-p.y)<15){this.aerial(p);return}
      if(b.help&&p===b.to&&b.z<2.2)return this.gain(p); // รับลูกโด่งที่ผู้เล่นส่งมา พักบอลลงเท้าได้เลย
      this.touchFrom(p);
      if(!me&&this.atk(p.t,p.x)<25){const d=this.dir[p.t];this.kick(p,d*rand(8,13),rand(-6,6),rand(2,5),'clear');return}
      b.vx=p.vx*.6+this.dir[p.t]*2;b.vy=p.vy*.6;b.vz=-1;b.z=1.1;b.last=p;b.lastT=p.t;b.kid++;b.to=p;return}
    if(!hands&&sp>11&&!(mate&&p===b.to)){ // บอลแรง อาจแค่สะกิดโดน
      const c=mate?.75:(.2+p.st.def*.005)*(b.shot?.75:b.help?.6:1)*(this.ai(p).spd)+this.tr(p,'wall',.15)+(b.shot?0:this.tr(p,'cut',.15));if(Math.random()>c)return;
      if(b.shot||(!mate&&Math.random()<.4)){const k=rand(.2,.45);b.vx=b.vx*k*(Math.random()<.6?-1:1);b.vy=b.vy*k+rand(-5,5);b.vz=rand(0,3);b.last=p;b.lastT=p.t;b.kid++;b.to=null;b.shot=null;b.off=null;b.from=null;this.predT=0;this.rate(p,.06);return}}
    if(mate&&!(b.help&&p===b.to)&&!this.tr(p,'cls',1)&&Math.random()>.9+p.st.dri*.001&&sp>9){b.vx*=.35;b.vy=b.vy*.35+rand(-2,2);b.kid++;p.cd=.25;b.last=p;return}
    this.gain(p,hands&&!mate);
  }
  tackle(p,slide){
    const o=this.b.owner;if(p.tk>0||p.act)return;const A=this.ai(p);p.tk=slide?1.5:.75;
    if(slide){p.act='slide';p.actT=.75;const v=Math.max(6.5,Math.hypot(p.vx,p.vy)+1.5);p.vx=p.fx*v;p.vy=p.fy*v}
    if(!o||o.t===p.t||o.hands||o.hold>0)return;const D=dist(p,this.b);if(D>(slide?2.7:1.6)+this.sk(p,'def',[0,0,.25]))return;
    const behind=(p.x-o.x)*o.fx+(p.y-o.y)*o.fy<-.3;
    const win=clamp((slide?.52:.4)+(p.st.def-o.st.dri)/130+(p.st.phy-o.st.phy)/420-(behind?.12:0)+(A.press-.9)*.07-(o===this.ctrl?.08:0)+(p===this.sec?.36:p===this.ctrl?.1:0)+this.sk(p,'def',[0,.06,.12])-this.sk(o,'dri',[0,.06,.12])+this.tr(p,'wall',.05)+this.tr(p,'cut',.07)-(o.tt.includes('solo')&&this.duel(o)?.1:0)+.015*this.led(p.t),.08,.88);
    if(Math.random()<win){p.s.tk++;this.rate(p,.13);this.rate(o,-.05);this.on('tackle');if(slide||Math.random()<.45){this.kick(p,p.fx*rand(4,9)+rand(-3,3),p.fy*rand(4,9)+rand(-3,3),0,'loose');this.b.from=null;o.cd=.5}else{this.gain(p);o.cd=.5}return}
    if(Math.random()<((slide?.28:.05)+(behind?.13:0))*this.sk(p,'def',[1,.75,.6]))this.foul(p,o,slide,behind);
  }
  foul(p,o,slide,behind){
    this.stat[p.t].fo++;this.rate(p,-.2);o.act='down';o.actT=1.1;this.b.owner=null;this.b.vx=this.b.vy=0;this.on('whistle',{});
    const pen=this.inBox(p.t,o),last=this.atk(o.t,o.x)>70&&!this.pl.some(q=>q.t===p.t&&q!==p&&!q.gk&&this.atk(o.t,q.x)>this.atk(o.t,o.x)-1);
    let msg=pen?'จุดโทษ!':'ฟาวล์';const r=Math.random();
    if(slide&&(last&&r<.5||r<.025)){this.red(p);msg+=' ใบแดง!'}else if(r<(slide?.34:.1)+(behind?.12:0)){p.yel++;this.log.push({m:Math.floor(this.clock),t:p.t,k:p.yel>1?'red':'yel',n:p.ref.name});if(p.yel>1){this.red(p,true);msg+=' เหลืองที่สอง ไล่ออก!'}else{this.rate(p,-.3);msg+=' ใบเหลือง'}}
    if(!this.hurt(o,'foul',(slide?1.35:.8)*(behind?1.3:1),msg))this.on('msg',msg);
    if(pen){const g=this.goalX(o.t);this.restart('pen',o.t,g-this.dir[o.t]*11,34,1.7)}else this.restart('fk',o.t,clamp(o.x,1,104),clamp(o.y,1,67),1.4);
  }
  // ---------- บาดเจ็บ ----------
  // c = foul (คนถูกทำฟาวล์) หรือ shot (คนยิง), k = ตัวคูณของจังหวะนั้น คืนค่าอาการถ้าเจ็บ
  hurt(p,c,k=1,msg){
    if(this.o.hurt===false||p.inj===2||!this.pl.includes(p))return null;
    if(Math.random()>=INJ[c].p*k*frail(p.ref)*(p.inj?1.8:1)*(this.o.lock&&p.ref.id===this.o.lock?this.o.hurtK||1:1))return null;
    const h=p.hurt=injRoll(c,!!p.inj||Math.random()<INJ[c].hv);p.inj=h.h?2:1;this.log.push({m:Math.floor(this.clock),t:p.t,k:'inj',n:p.ref.name,i:h.n,h2:h.h});
    if(c==='foul'){p.act='down';p.actT=1.6}else p.fall=.8; // คนยิงล้มหลังจบท่ายิง
    if(h.h){if(this.b.to===p)this.b.to=null;this.predT=0}
    this.on('hurt',{p,h,msg});
    if(h.h&&this.lock&&this.ctrl===p){this.ctrl=null;this.charge=0;this.aim=null;this.on('sentoff',{hurt:1})}
    return h}
  // บอลตายแล้วเปลี่ยนคนเจ็บหนักออก ถ้าเปลี่ยนไม่ได้ทีมเล่นต่อเท่าที่เหลือ
  treat(){
    if(this.phase!=='dead'&&this.phase!=='break'||this.timer>.5)return;
    for(const p of this.pl.filter(q=>q.inj===2)){
      const v=r=>p.gk?r.st.gk:ovrAt(r,p.slot[0])+(r.pos===p.slot[0]?3:0),r=this.bench[p.t].filter(r=>r.id!==this.lock&&(p.gk||r.pos!=='GK')).sort((a,c)=>v(c)-v(a))[0];
      if(r&&this.sub(p.t,p,r))this.on('sub',{t:p.t,n:r.name,o:p.ref.name});
      else{p.s.out=this.clock;this.leave(p);if(this.ctrl===p)this.ctrl=null}}}
  red(p,two){p.red=true;p.s.out=this.clock;this.rate(p,-1.5);if(!two)this.log.push({m:Math.floor(this.clock),t:p.t,k:'red',n:p.ref.name});this.leave(p);
    if(this.ctrl===p){this.ctrl=null;if(this.lock)this.on('sentoff')}}
  leave(p){this.pl=this.pl.filter(q=>q!==p);this.captains();
    if(p.gk){const n=this.pl.filter(q=>q.t===p.t).sort((a,c)=>c.st.gk-a.st.gk)[0];if(n){n.gk=true;n.slot=['GK',0,.5];n.img={}}}}
  rules(){
    const b=this.b,t=b.lastT;if(this.phase!=='play')return;
    if(b.x<0||b.x>PW){
      const at=this.goalX(0)===(b.x<0?0:PW)?0:1;// ทีมที่บุกประตูฝั่งนี้
      if(b.y>GY1&&b.y<GY2&&b.z<GZ&&!(b.owner&&b.owner.hands))return this.goal(at);
      this.drop();
      if(t===at){this.on('msg','เตะจากประตู');this.restart('gk',1-at,this.dir[1-at]>0?5.5:PW-5.5,b.y<34?30:38)}
      else{this.stat[at].co++;this.on('msg','เตะมุม');this.restart('corner',at,b.x<0?.4:PW-.4,b.y<34?.4:PH-.4)}
      this.r.live=this.r.type;
    }else if(b.y<0||b.y>PH){this.drop();this.on('msg','ทุ่ม');this.restart('throw',1-t,clamp(b.x,1,PW-1),b.y<0?0:PH,.9);this.r.live='throw'}
  }
  drop(){const o=this.b.owner;if(o){this.b.vx=o.vx;this.b.vy=o.vy;this.b.owner=null;o.hands=false;o.cd=.5}}
  goal(t){
    const b=this.b;this.drop();const sh=b.shot;let p=sh&&sh.t===t?sh.p:b.last,own=p.t!==t;this.score[t]++;this.shake=.5;
    let a=null;if(!own){p.s.g++;if(sh&&AIR[sh.style])p.s.ag=(p.s.ag||0)+1;this.rate(p,1.05);if(b.assist&&b.assist.to===p&&b.assist.f.t===t&&b.assist.f!==p){a=b.assist.f;a.s.a++;this.rate(a,.65)}}else this.rate(p,-.9);
    this.pl.filter(q=>q.t!==t&&q.slot[1]<.3).forEach(q=>this.rate(q,-.13));
    this.log.push({m:Math.min(90,Math.floor(this.clock)+1),t,k:own?'own':'goal',n:p.ref.name,a:a&&a.ref.name,h:!own&&sh&&sh.t===t?sh.style||sh.bend||undefined:undefined});
    if(!own){this.cheer(p,FEST-.05);this.hero=p;this.mates(p).filter(q=>!q.gk).sort((x,y)=>dist(p,x)-dist(p,y)).slice(0,5).forEach((q,i)=>q.fest={p,a:[.3,2.84,-.6,3.74,4.71][i]})}
    this.surge();this.on('goal',{t,p,own,a,bend:!own&&sh&&sh.t===t?sh.bend:null});this.restart('kick',1-t,52.5,34,FEST);this.phase='dead';
  }
  sub(t,outP,ref){const i=this.pl.indexOf(outP);if(i<0||this.subs[t]>=5)return false;outP.s.out=this.clock;const n=this.mk(ref,t,outP.slot,outP.i);n.x=outP.x;n.y=outP.y;n.gk=outP.gk;this.pl[i]=n;if(this.b.owner===outP)this.b.owner=n;if(this.taker===outP)this.taker=n;if(this.ctrl===outP)this.ctrl=n;if(this.b.to===outP)this.b.to=null;this.subs[t]++;this.bench[t]=this.bench[t].filter(p=>p!==ref);this.log.push({m:Math.floor(this.clock),t,k:'sub',n:ref.name,a:outP.ref.name});(this.swaps=this.swaps||[]).push({t,o:outP,i:n});this.predT=0;this.captains();return true}
  autoSub(){if(this.phase!=='dead'||this.clock<58)return;for(const t of[0,1]){if(t===this.human&&!this.lock||t===this.boss2&&!this.auto)continue;if(this.subs[t]>=Math.min(3,Math.floor((this.clock-50)/9)))continue;
    const out=this.pl.filter(p=>p.t===t&&!p.gk&&p.ref.id!==this.lock&&p.s.in===(this.o.startMin||0)).sort((a,c)=>c.inj-a.inj||a.sta-c.sta)[0];if(!out)continue;
    const r=this.bench[t].filter(p=>p.pos!=='GK'&&p.id!==this.lock).sort((a,c)=>ovrAt(c,out.slot[0])-ovrAt(a,out.slot[0]))[0];if(r&&this.sub(t,out,r))this.on('sub',{t,n:r.name,o:out.ref.name})}}
}
