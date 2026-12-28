// สมองนักเตะ และคำสั่งของผู้เล่น
Object.assign(Match.prototype,{
  // ตำแหน่งตามแผน เลื่อนตามบอล
  home(p){
    const d=this.dir[p.t],b=this.b,ax=this.atk(p.t,b.x),have=(b.owner?b.owner.t:this.poss_t)===p.t,s=p.slot;
    if(p.gk){const gx=PW-this.goalX(p.t),dx=b.x-gx,dy=b.y-34,L=Math.hypot(dx,dy)||1,o=clamp(L*.09,1,ax>55?9:4.2);p.tx=gx+dx/L*o;p.ty=clamp(34+dy/L*o*1.35,28.4,39.6);return}
    const S=this.sty[p.t];let x=have?(ax-52)*.6+s[1]*82+13+S.up*(.4+s[1]*.6):(ax-52)*.55+s[1]*62+8+S.dn,y=(d>0?s[2]:1-s[2]);
    y=34+(y-.5)*(have?62*S.w:46*S.dw);y+=(b.y-34)*(have?.18:.38);
    x+=Math.sin(this.t*.55+p.seed*7)*(have?3.5:1);y+=Math.cos(this.t*.43+p.seed*5)*(have?3.5:1);
    x=clamp(x,have?14:7,101);if(have&&p.run<=0)x=Math.min(x,(this.offLine?this.offLine[p.t]:60)-.6);
    p.tx=d>0?x:PW-x;p.ty=clamp(y,2.5,PH-2.5);
  },
  brain(p,dt){
    const b=this.b,o=b.owner,d=this.dir[p.t],A=this.ai(p),S=this.sty[p.t],fresh=this.t-this.turnT;p.sprint=false;
    if(o===p)return this.carry(p,dt);
    if(p.gk)return this.keeper(p,dt);
    if(p===this.sec)return this.press2(p,dt);
    if(!o){
      if((this.first&&this.first[p.t]===p||b.help&&b.to===p)&&!(b.off&&b.off.includes(p))){const q=p.it||b;p.tx=clamp(q.x,.5,PW-.5);p.ty=clamp(q.y,.5,PH-.5);p.sprint=true;return}
      this.home(p);p.sprint=dist(p,{x:p.tx,y:p.ty})>9;
      // บอลที่ผู้เล่นส่งกำลังไปหาเพื่อน: คู่แข่งสองคนที่ใกล้สุดวิ่งไปดักฝั่งประตูรอ ไม่ตัดบอล แต่ไม่ปล่อยให้พลิกตัวง่าย
      if(b.help&&b.to&&b.to.t!==p.t&&b.to.it&&this.atk(b.to.t,b.to.it.x)>45){const q=b.to.it,D=dist(p,q);if(D<22&&this.pl.filter(z=>z.t===p.t&&!z.gk&&z!==p&&dist(z,q)<D).length<2){const gx=PW-this.goalX(p.t),L=Math.hypot(gx-q.x,34-q.y)||1;p.tx=q.x+(gx-q.x)/L*1.8;p.ty=q.y+(34-q.y)/L*1.8;p.sprint=true}}
      return}
    this.home(p);
    if(o.t===p.t){ // บุก: หาช่องและวิ่งตัดหลัง
      const ax=this.atk(p.t,p.x);
      if(p.run<=0&&p.slot[1]>.5&&this.atk(p.t,b.x)>38&&Math.random()<dt*.22*S.rn*(fresh<5?S.br:1)*this.tr(o,'cre',1.6,1))p.run=rand(1.2,2.2);
      if(p.run>0){p.tx=clamp(p.x+d*14,3,PW-3);p.ty=p.y+(34-p.y)*.35;p.sprint=true;if(ax<this.offLine[p.t]-2||ax>this.offLine[p.t]+.3&&p.run<1)p.tx=d>0?this.offLine[p.t]:PW-this.offLine[p.t]}
      else if(p.tt.includes('fox')&&this.atk(p.t,b.x)>78){const a=Math.min(98,this.offLine[p.t]-.6);p.tx+=((d>0?a:PW-a)-p.tx)*.6;p.ty+=(34+(b.y<34?3:-3)-p.ty)*.6} // จิ้งจอก: ยืนรอเสาไกลหน้าประตู
      p.sprint=p.sprint||dist(p,{x:p.tx,y:p.ty})>10;return}
    // รับ: คนใกล้สุดเข้ากดดัน คนถัดไปซ้อน ที่เหลือประกบ
    if(o.hands){p.sprint=false;return}
    if(this.star&&p.t!==this.mine&&o!==this.star&&this.shadowOf()===p&&this.atk(this.mine,this.star.x)>40){const s=this.star,gx=PW-this.goalX(p.t),L=Math.hypot(gx-s.x,34-s.y)||1;p.tx=s.x+s.vx*.3+(gx-s.x)/L*1.4;p.ty=s.y+s.vy*.3+(34-s.y)/L*1.4;p.sprint=dist(p,{x:p.tx,y:p.ty})>2;return}
    if((p.think-=dt)<=0){p.think=.2;const L=this.pl.filter(q=>q.t===p.t&&!q.gk&&q!==this.ctrl&&q!==this.sec).sort((a,c)=>this.pressD(a,o)-this.pressD(c,o));p.rank=L.indexOf(p)}
    const gx=PW-this.goalX(p.t),D=dist(p,b),deep=this.atk(p.t,b.x)<38;
    if(p.rank===0||(p.rank===1&&(deep&&D<9||fresh<S.cp&&D<16))){
      const back=p.rank===0?.6:3.2,L=Math.hypot(gx-o.x,34-o.y)||1;p.tx=o.x+o.vx*.25+(gx-o.x)/L*back;p.ty=o.y+o.vy*.25+(34-o.y)/L*back;p.sprint=D>1.4&&(deep||A.press*S.pr>.7||D<14||fresh<S.cp);
      if(D<1.6&&p.tk<=0&&Math.random()<dt*4.5*A.press*S.pr*(o===this.ctrl?.55:1)){const sl=Math.random()<.2&&!(this.inBox(p.t,o)&&Math.random()<.8);this.tackle(p,sl)}return}
    if(deep||this.atk(p.t,b.x)<60){let m=null,bd=11;for(const q of this.pl)if(q.t!==p.t&&q!==o&&!q.gk){const e=Math.hypot(q.x-p.tx,q.y-p.ty);if(e<bd){bd=e;m=q}}if(m){const w=(deep?.7:.4)+S.mk,L=Math.hypot(gx-m.x,34-m.y)||1;p.tx+=(m.x+(gx-m.x)/L*1.6-p.tx)*w;p.ty+=(m.y+(34-m.y)/L*1.6-p.ty)*w}}
    p.sprint=dist(p,{x:p.tx,y:p.ty})>7;
  },
  pressD(q,o){const gx=PW-this.goalX(q.t);return dist(q,o)+(Math.abs(q.x-gx)>Math.abs(o.x-gx)+2?5:0)},
  // จุดที่ผู้รักษาประตูออกไปตัดบอลได้ในเขตโทษ ใช้มือจึงเอื้อมได้สูงกว่าคนอื่น
  cutOut(p){const s=this.maxV(p,true);for(const q of this.pred)if(q.z<2.4&&this.inBox(p.t,q)&&Math.hypot(q.x-p.x,q.y-p.y)<=s*q.t+1)return q;return null},
  keeper(p,dt){
    const b=this.b,s=b.shot;this.home(p);
    // ตัดสินใจครั้งเดียวต่อจังหวะว่าจะออกมาหรือไม่ ค่ารักษาประตูสูงออกมาบ่อยกว่า
    if(p.ck!==b.kid){p.ck=b.kid;p.out=b.lastT!==p.t&&Math.random()<clamp(.08+p.st.gk*.006,.1,.68)*(b.help?.6:1)}
    if(s&&s.t!==p.t){const tt=(p.x-b.x)/(b.vx||.01);if(tt>0&&tt<1.6){if(p.rk!==b.kid){p.rk=b.kid;p.rt=clamp(.31-p.st.gk*.0025,.07,.28)}if((p.rt-=dt)<=0){p.tx=p.x;p.ty=clamp(b.y+b.vy*tt,28.5,39.5);p.sprint=true}else{p.tx=p.x;p.ty=p.y}return}}
    if(!b.owner&&this.first&&this.first[p.t]===p){const q=p.it;const op=this.first[1-p.t];if(this.inBox(p.t,q)&&(!op||q.t<op.it.t+.25)){p.tx=q.x;p.ty=q.y;p.sprint=true;return}}
    // ออกมาตัดลูกทะลุและลูกโยน ประเมินพลาดได้ คนเก่งพลาดน้อยกว่า
    if(!b.owner&&!s&&p.out){const q=this.cutOut(p),op=this.first[1-p.t];if(q&&(!op||q.t<op.it.t+.25-p.st.gk*.0015)){p.tx=q.x;p.ty=q.y;p.sprint=true;return}}
    const o=b.owner;
    // หลุดเดี่ยว: วิ่งออกมาปิดมุม แต่ไม่ออกนอกเขตโทษ
    if(o&&o.t!==p.t&&p.out&&!o.gk){const a=this.atk(p.t,o.x);if(a<22&&Math.abs(o.y-34)<17&&!this.pl.some(q=>q.t===p.t&&q!==p&&this.atk(p.t,q.x)<a&&dist(q,o)<6)){const x=Math.min(a,15.5);p.tx=this.dir[p.t]>0?x:PW-x;p.ty=clamp(34+(o.y-34)*x/a,15,53);p.sprint=true;if(dist(p,o)>1.7)return}}
    if(o&&o.t!==p.t&&this.inBox(p.t,o)){const D=dist(p,o);const cover=this.pl.some(q=>q.t===p.t&&q!==p&&dist(q,o)<2.5);if(D<11&&!cover){p.tx=o.x;p.ty=o.y;p.sprint=true;if(D<1.7&&p.tk<=0&&o.hold<=0){p.tk=.7;if(Math.random()<.3+p.st.gk*.0045){p.s.sv++;this.rate(p,.2);this.on('save',{p});this.gain(p,true);o.cd=.6}}}}
  },
  // ประเมินตัวเลือกการส่ง
  passScore(p,m,any){
    const d=dist(p,m);if(d<4||d>this.passMax(p,46)||(this.offLine&&this.o.offside!==false&&!any&&this.atk(p.t,m.x)>this.offLine[p.t]+.4))return null;
    const ux=(m.x-p.x)/d,uy=(m.y-p.y)/d;let safe=9,cover=9;
    for(const q of this.pl){if(q.t===p.t)continue;const rx=q.x-p.x,ry=q.y-p.y,along=rx*ux+ry*uy;if(along>1&&along<d+1){const off=Math.abs(rx*uy-ry*ux)-along*.09;if(off<safe)safe=off}const e=dist(q,m);if(e<cover)cover=e}
    const loft=d>30||(safe<1.2&&d>17),s=loft?Math.min(cover*.7,3.5)-1:Math.min(safe,4);
    const S=this.sty[p.t];let v=s*.55*S.sf+Math.min(cover,8)*.13+(this.atk(p.t,m.x)-this.atk(p.t,p.x))*.045*S.fw-d*.018*S.sh-(m.gk?1.4:0);
    if(this.callT>0&&m===this.ctrl)v+=3;else if(this.lock&&m===this.ctrl)v+=.6;return{p:m,v,loft,safe:s}},
  bestPass(p,any){let b=null;for(const m of this.mates(p)){const s=this.passScore(p,m,any);if(s&&(!b||s.v>b.v))b=s}if(!b){const m=this.mates(p).sort((a,c)=>dist(a,p)-dist(c,p))[0]||p;b={p:m,v:0,loft:false,safe:1}}return b},
  xg(p){const g=this.goalX(p.t),dx=Math.abs(g-p.x),dy=Math.abs(34-p.y),d=Math.hypot(dx,dy);if(d>31)return 0;const ang=dx/(d||1);let block=0;for(const q of this.pl)if(q.t!==p.t&&!q.gk){const a=Math.abs(q.x-p.x),w=Math.abs((q.y-p.y)-(34-p.y)*(a/(dx||1)));if(Math.sign(q.x-p.x)===this.dir[p.t]&&a<dx&&w<1.3)block++}return clamp(1.05-d/29,0,1)*ang*ang*(1-Math.min(.75,block*.32))},
  carry(p,dt){
    const d=this.dir[p.t],g=this.goalX(p.t),S=this.sty[p.t],quick=S.br>1&&this.t-this.turnT<5;p.think-=dt;
    if(p.gk){p.tx=p.x;p.ty=p.y;if(p.think<=0){const m=this.bestPass(p);this.pass(p,m.p,m.loft||m.safe<1.3)}return}
    if(p.think<=0){p.think=this.ai(p).react*this.cb[p.t]*S.tp*rand(.8,1.3);
      const pr=this.near(p),x=this.xg(p)*(Math.hypot(g-p.x,34-p.y)>18?this.tr(p,'long',1.5,1):1),ax=this.atk(p.t,p.x);
      if(x>.1&&Math.random()<x*S.st*(pr<3?1.15:.85)+(x>.55?.3:0))return this.shoot(p,clamp(.35+Math.abs(g-p.x)*.016+rand(-.1,.15),.2,.88),this.bestSide(p,(Math.random()<.5?-1:1)*rand(.35,.95)));
      const wide=Math.abs(p.y-34)>15&&ax>84;if(wide&&Math.random()<.55){const box=this.mates(p).filter(m=>!m.gk&&this.atk(p.t,m.x)>86&&Math.abs(m.y-34)<13);if(box.length)return this.pass(p,pick(box),Math.random()<.75)}
      const m=this.bestPass(p),call=this.callT>0&&m.p===this.ctrl;
      if(call&&m.safe>-.5){this.callT=0;return this.pass(p,m.p,m.loft)}
      if(ax<24&&pr<2.6&&m.v<1.1&&p.slot[1]<.3)return this.clear(p);
      const need=(p.tt.includes('solo')&&pr<5&&this.duel(p)?.5:0)+(pr<1.6?1.2:pr<4?2.3:3)+S.nd-(quick?.5:0);
      if(m.v>need-(ax<40?.3:0)){if(m.p.run>0&&this.atk(p.t,m.p.x)>ax&&dist(p,m.p)<30&&Math.random()<.7*S.th)return this.through(p,m.p);return this.pass(p,m.p,m.loft)}
      // เลือกทิศเลี้ยงที่โล่งที่สุด
      let ba=0,bv=-99;const goal=Math.atan2(34-p.y,g-p.x);for(let i=-4;i<=4;i++){const a=goal+i*.38,cx=p.x+Math.cos(a)*6,cy=p.y+Math.sin(a)*6;let v=-Math.abs(i)*.42;if(cy<2||cy>66||cx<1||cx>104)v-=5;for(const q of this.pl)if(q.t!==p.t){const e=Math.hypot(q.x-p.x-Math.cos(a)*3.5,q.y-p.y-Math.sin(a)*3.5);if(e<4.5)v-=(4.5-e)*.8}if(v>bv){bv=v;ba=a}}
      p.da=ba}
    const a=p.da??(d>0?0:Math.PI);p.tx=clamp(p.x+Math.cos(a)*8,1,PW-1);p.ty=clamp(p.y+Math.sin(a)*8,1.2,PH-1.2);p.sprint=this.near(p)>2.5||this.atk(p.t,p.x)>65;
  },
  // แนวรับที่ 2: กดปุ่มยิงค้างตอนทีมไม่มีบอล เพื่อนที่ใกล้สุดพุ่งเข้าบีบ (this.sec) จนกว่าจะปล่อย
  canSecond(p){const b=this.b,o=b.owner;return !!(p&&this.phase==='play'&&(o?o.t!==p.t&&!o.hands:!(b.to&&b.to.t===p.t)&&(b.lastT!==p.t||this.sec))&&this.pl.some(q=>q.t===p.t&&q!==p&&!q.gk))},
  second(inp){
    const p=this.ctrl,s=this.sec;if(!inp||!inp.shoot||!this.canSecond(p)){this.sec=null;return}
    const o=this.b.owner||this.b,keep=s&&s!==p&&!s.gk&&this.pl.includes(s)&&s.act!=='down',moved=this.b.owner&&this.secO!==this.b.owner; // เปลี่ยนคนเฉพาะเมื่อบอลย้ายไปหาคนใหม่ที่ไกลเกินไล่
    if(this.b.owner)this.secO=this.b.owner;if(keep&&!(moved&&dist(s,o)>8))return;
    const L=this.pl.filter(q=>q.t===p.t&&q!==p&&!q.gk&&q.act!=='down').sort((a,c)=>this.pressD(a,o)-this.pressD(c,o));this.sec=L[0]||null;if(this.sec&&!s)this.on('second',{p:this.sec})},
  press2(p,dt){
    const o=this.b.owner;p.sprint=true;p.sta=Math.max(0,p.sta-dt*.02); // เหนื่อยเร็วขึ้นเกือบสามเท่าของสปรินต์ปกติ
    if(!o){const q=p.it||this.b;p.tx=clamp(q.x,.5,PW-.5);p.ty=clamp(q.y,.5,PH-.5);return}
    const b=this.b,D=dist(p,b),k=Math.min(.9,D*.11);p.tx=clamp(b.x+o.vx*k,.5,PW-.5);p.ty=clamp(b.y+o.vy*k,.5,PH-.5); // วิ่งไปดักหน้าบอล ไม่ใช่ตามหลังคน
    if(D<1.65&&o.hold<=0&&p.tk<=0&&Math.random()<dt*14)this.tackle(p,Math.random()<.1&&!this.inBox(p.t,o))},
  // ขอบอลได้เฉพาะตอนเพื่อนร่วมทีมครองบอล
  canCall(p){const o=this.b.owner;return !!(p&&o&&o!==p&&o.t===p.t&&this.phase==='play')},
  hasBall(p){return !!p&&(this.b.owner===p||(this.phase==='set'&&this.taker===p))},
  // ---------- ผู้เล่นจริง ---------- คืน true เมื่อปุ่มทิศทางคุมการเคลื่อนที่, 'go' เมื่อตั้งจุดหมาย (tx,ty) ไว้แล้ว, false เมื่อให้ AI คุม
  control(p,dt,inp){
    const b=this.b,L=Math.hypot(inp.mx,inp.my),own=b.owner===p;this.callT-=dt;
    p.idle=L>.2||inp.pass||inp.shoot||inp.thru?0:(p.idle||0)+dt;
    if(this.phase!=='play'){this.charge=0;this.aim=null;return L>.2}
    if(own){
      if(L>.2&&Math.hypot(p.vx,p.vy)<1){p.fx=inp.mx/L;p.fy=inp.my/L}
      if(inp.shoot&&!this.shBlock&&!this.aim){this.addCharge(dt)}
      else if(this.charge>0){const c=this.charge;this.charge=0;this.humanShot(p,c,inp);return true}
      if(this.t-p.got<.15&&p.got>=0)return true; // เพิ่งแย่งได้ กันนิ้วที่กดแย่งกลายเป็นส่ง
      const a=this.holdPass(dt,inp);if(a){this.humanPass(p,inp,a.thru,a.pow,a.m,a.up);return true}
      if(p.gk&&p.hands&&p.idle>5){this.carry(p,9);return true}
      return true}
    this.charge=0;this.aim=null;if(inp.shoot)this.shBlock=true; // กดค้างก่อนได้บอล ต้องปล่อยแล้วกดใหม่จึงยิง
    const foe=b.owner&&b.owner.t!==p.t;
    if(foe){if(inp.thru)this.tackle(p,true);else if(inp.sprint&&this.canPoke(p,b.owner))this.tackle(p,false)}
    else if((inp.pass||this.shNew)&&this.canCall(p)){this.callT=2.2;this.on('call',{p})}
    if(p.gk&&L<=.2){this.keeper(p,dt);return false}
    // ตัวช่วย: ผู้รับบอลวิ่งเข้าหาจุดรับเอง และดึงทิศเข้าหาบอล/คนครองบอลเมื่อกดไปทางนั้น
    if(!b.owner&&b.to===p&&!(b.off&&b.off.includes(p))){this.brain(p,dt);return false}
    if(L>.2){const q=!b.owner?p.it:foe&&dist(p,b.owner)<9?{x:b.owner.x+b.owner.vx*.25,y:b.owner.y+b.owner.vy*.25}:null;
      if(q){const D=Math.hypot(q.x-p.x,q.y-p.y);if(D>.3&&((q.x-p.x)*inp.mx+(q.y-p.y)*inp.my)/D/L>.6){p.tx=q.x;p.ty=q.y;p.sprint=inp.sprint&&p.sta>.05;return'go'}}
      return true}
    if(!b.owner&&(b.to===p||(this.lock&&this.first&&this.first[p.t]===p&&p.idle>.4))){this.brain(p,dt);return false}
    if(this.lock&&p.idle>1.2){this.home(p);p.sprint=false;return false}
    return true},
  // กดวิ่งค้าง: เข้าระยะแล้วแย่งเอง ยกเว้นเข้าจากด้านหลังในเขตโทษตัวเอง
  canPoke(p,o){return p.tk<=0&&!p.act&&!o.hands&&o.hold<=0&&dist(p,this.b)<1.55&&!(this.inBox(p.t,o)&&(p.x-o.x)*o.fx+(p.y-o.y)*o.fy<-.3)},
  aimDir(p,inp){const L=Math.hypot(inp.mx,inp.my);return L>.2?[inp.mx/L,inp.my/L]:[p.fx,p.fy]},
  addCharge(dt){if(!this.charge)this.side=(Math.random()<.5?-1:1)*rand(.2,.6);this.charge=Math.min(1,this.charge+dt*1.25)}, // มุมยิงถูกเลือกตั้งแต่เริ่มกด
  // กดส่ง/ทะลุ: เส้นขึ้นทันที คืนค่าเมื่อปล่อย แตะสั้นได้ pow=null (แรงอัตโนมัติ) และรอให้เห็นเส้นครบ .15 วินาที
  holdPass(dt,inp){
    if(!this.aim){if(this.charge>0||!(inp.pass||inp.thru))return null;this.aim={thru:!!inp.thru,t:0,pow:null}}
    const a=this.aim;a.t+=dt;const held=!a.rel&&(a.thru?inp.thruH:inp.passH);if(!held)a.rel=1;if(held||a.t<.15){if(held&&a.t>=.18){const k=a.best!=null&&Math.abs((a.pow||0)-a.best)<PASS_BAND+.03?.4:1;a.pow=Math.min(1,(a.pow||0)+dt/.95*k)}const r=this.aimPass(this.ctrl,inp,a.thru,a.pow,a.m,a.up);if(!r.thru)a.up=r.m===a.m||a.up===undefined?!!r.loft:undefined;a.m=r.m;a.best=r.best;if(r.thru&&held)r.m.run=Math.max(r.m.run,.4);return null}
    this.aim=null;return a},
  aimPass(p,inp,thru,pow=null,keep,up){ // keep = เป้าที่เล็งอยู่ ให้แต้มเพิ่มเพื่อไม่ให้เส้นกระโดดไปมา
    const [ax,ay]=this.aimDir(p,inp);let b=null,bs=-9;
    for(const m of this.mates(p)){const d=dist(p,m);if(d<2||d>this.passMax(p,50))continue;const c=((m.x-p.x)*ax+(m.y-p.y)*ay)/d;if(c<.34)continue;const f=this.passScore(p,m,true),s=-Math.acos(Math.min(1,c))*2-d*.025+(f?clamp(f.safe,-1,4)*.16:-.3)-(m.gk?.8:0)+(thru&&m.slot[1]>.5?.3:0)-(this.offLine&&this.o.offside!==false&&this.phase==='play'&&this.atk(p.t,m.x)>this.offLine[p.t]+.3?.8:0)+(m===keep?.35:0);if(s>bs){bs=s;b=m}}
    if(!b){const v=pow===null?15:6+pow*20;return{m:null,a:Math.atan2(ay,ax),v,vz:0,D:Math.max(3,(v-6.5)/.64),best:null,sd:0}}
    if(thru&&!b.gk)return this.thruPlan(p,b,pow,.4);
    if(up!==undefined&&b===keep)return this.passHelp(p,b,up,pow); // กดค้างอยู่ ไม่สลับลูกเรียดกับลูกโด่งไปมา
    const s=this.passScore(p,b,true);return this.passHelp(p,b,this.r&&this.r.type==='corner'&&this.taker===p&&this.b.owner!==p?true:this.thr===p&&dist(p,b)>16?true:!!(s&&s.loft)||(dist(p,b)>11&&this.lane(p,b)<.8),pow)},
  humanPass(p,inp,thru,pow,keep,up){this.doPass(p,this.aimPass(p,inp,thru,pow,keep,up))},
  aimShot(p,inp,c){
    const d=Math.abs(this.goalX(p.t)-p.x),[ax,ay]=this.aimDir(p,inp);
    if(d<42&&(ax*this.dir[p.t]>-.35)){const L=Math.hypot(inp.mx,inp.my),pow=clamp(.32+c*.68,0,1),y=L>.2?clamp(ay*1.1,-.8,.8):this.side;return{...this.shotPlan(p,pow,y),pow,ay:y}}
    const v=11+c*13,vz=5+c*6;return{a:Math.atan2(ay,ax),v,vz,loft:true,D:v*vz/4.9,sd:0,best:null,m:null}},
  humanShot(p,c,inp){const r=this.aimShot(p,inp,c);if(r.shot)return this.shoot(p,r.pow,r.ay);this.kick(p,Math.cos(r.a)*r.v,Math.sin(r.a)*r.v,r.vz,'clear')},
  // สิ่งที่ต้องวาดระหว่างกดค้าง (null เมื่อไม่ได้เล็ง)
  preview(){
    const p=this.ctrl,I=this.inp;if(!I||!this.hasBall(p)||(this.phase!=='play'&&this.phase!=='set'))return null;let r=null,pow=0;
    if(this.charge>0){if(this.phase==='set'&&this.r.type==='throw')return null;pow=this.charge;r=this.aimShot(p,I,pow)}
    else if(this.aim){pow=this.aim.pow;r=this.aimPass(p,I,this.aim.thru,pow,this.aim.m,this.aim.up)}
    if(!r)return null;r.bar=pow===null?r.best??clamp((r.v-6)/20,.1,1):pow;r.auto=pow===null;r.foot=this.footFor(p,r.shot?Math.atan2(r.y-p.y,r.x-p.x):r.a);r.stars=p.ft[r.foot];r.wide=this.ai(p).acc*this.prs(p)*(r.shot?1:(1-.06*this.led(p.t))*FOOT_E[r.stars]);return r}
});
