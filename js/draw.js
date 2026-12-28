// วาดสนามแบบกล้องข้าง: x ไปขวา, y คือความลึก, z คือความสูง
const XS=8,YS=3.6,ZS=13,MX=200,MT=66,MB=26;
const Draw={
  trim:144, // ขอบซ้ายขวาที่กล้องไม่โชว์ บนมือถือเป็น 0 เพื่อให้ประตูพ้นปุ่ม
  cam:{x:300,y:0},W:426,H:240,bg:null,key:'',balls:null,
  resize(cv){const w=cv.clientWidth||800,h=cv.clientHeight||450;if(w>=h){this.H=264;this.W=Math.min(680,Math.round(264*w/h))}else{this.W=250;this.H=Math.min(560,Math.round(250*h/w))}if(cv.width!==this.W||cv.height!==this.H){cv.width=this.W;cv.height=this.H}},
  mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},
  build(m){
    const w=PW*XS+MX*2,h=Math.round(PH*YS)+MT+MB,[c,g]=this.mk(w,h),r=seeded(7),N=this.V=m.venue||{pat:0,tone:0,stand:0,track:false,fill:.9,time:'day',wx:'clear'},[ca,cb]=GRASS[N.tone],ph=PH*YS;this.ww=w;this.wh=h;
    g.fillStyle=mix(cb,'#14502c',.35);g.fillRect(0,MT-10,w,h);this.turf(g,N.pat,ca,cb,ph);
    if(N.track){g.fillStyle='#b5573f';g.fillRect(0,MT-9,w,6);g.fillRect(0,MT+ph+8,w,MB);g.fillStyle='#e8c9b8';g.fillRect(0,MT-6,w,1);for(let y=12;y<MB;y+=6)g.fillRect(0,MT+ph+y,w,1)}
    if(N.wx==='snow'){g.fillStyle='rgba(240,246,255,.3)';g.fillRect(0,MT-10,w,h);for(let i=0;i<900;i++){g.fillStyle='rgba(250,252,255,.5)';g.fillRect(r()*w|0,MT+r()*(h-MT)|0,3+r()*9|0,2)}}
    if(N.wx==='rain')for(let i=0;i<70;i++){const x=r()*w|0,y=MT+6+r()*(ph-12)|0,l=8+r()*22|0;g.fillStyle='rgba(150,200,230,.22)';g.fillRect(x,y,l,3);g.fillRect(x+3,y-1,l-6,5)}
    for(let i=0;i<2600;i++){g.fillStyle=r()<.5?'rgba(255,255,255,.07)':'rgba(10,60,30,.13)';g.fillRect(r()*w|0,MT+r()*(h-MT)|0,2,1)}
    const X=x=>Math.round(MX+x*XS),Y=y=>Math.round(MT+y*YS);g.fillStyle='#eafbe6';
    const H=(x0,x1,y)=>g.fillRect(X(x0),Y(y),X(x1)-X(x0)+1,1),V=(x,y0,y1)=>g.fillRect(X(x),Y(y0),2,Y(y1)-Y(y0)+1);
    H(0,PW,0);H(0,PW,PH);V(0,0,PH);V(PW,0,PH);V(52.4,0,PH);
    for(const s of[0,1]){const f=x=>s?PW-x:x,b=(d,y0,y1)=>{H(Math.min(f(0),f(d)),Math.max(f(0),f(d)),y0);H(Math.min(f(0),f(d)),Math.max(f(0),f(d)),y1);V(f(d),y0,y1)};b(16.5,13.8,54.2);b(5.5,24.8,43.2);g.fillRect(X(f(11)),Y(34),3,2);
      for(let a=-.92;a<.92;a+=.02)g.fillRect(X(f(11+Math.cos(a)*9.15)),Y(34+Math.sin(a)*9.15),1,1)}
    for(let a=0;a<6.29;a+=.01)g.fillRect(X(52.5+Math.cos(a)*9.15),Y(34+Math.sin(a)*9.15),1,1);g.fillRect(X(52.5)-1,Y(34)-1,4,3);
    // ป้ายข้างสนาม
    const ads=['#ff4b3e','#fff6dd','#2a67d8','#ffd23c','#fff6dd','#e0479e'];for(let i=0;i<w/72;i++){const x=i*72;g.fillStyle=ads[i%6];g.fillRect(x,MT-21,72,12);g.fillStyle=i%6===1||i%6===3||i%6===4?'#1f1838':'#ffffff';const t=['PIXEL','GOAL','KICK','STAR','BOOT','FANS'][i%6];g.font='bold 9px monospace';g.textAlign='center';g.fillText(t,x+36,MT-12);g.fillStyle='rgba(20,10,40,.35)';g.fillRect(x,MT-9,72,2)}
    this.tint(g,N,0,0,w,h);this.bg=c;
    this.crowd=[0,1].map(f=>{const[q,k]=this.mk(w,46);const R=seeded(11);this.stand(k,N,m.kits[0],w);const cols=[m.kits[0].c1,m.kits[0].c2,m.kits[1].c1,m.kits[1].c2,'#ffffff','#ffd23c'];
      for(let row=N.stand===2?2:N.stand===1?1:0;row<6;row++){if(N.stand!==3){k.fillStyle=row%2?'#46346d':'#3f2f63';k.fillRect(0,row*8,w,8)}for(let x=2+row%2*3;x<w;x+=7){const a=R(),b=R(),d=R();if(a>N.fill||(N.stand===3&&x%112<9))continue;const y=row*8+(f&&d<.4?-1:0)+1,home=x<w/2?0:2;k.fillStyle=SKIN[Math.floor(b*8)];k.fillRect(x,y,3,3);k.fillStyle=a<.72?cols[home+(b<.6?0:1)]:cols[4+(b<.5?1:0)];k.fillRect(x-1,y+3,5,4);if(f&&d<.25){k.fillRect(x-2,y,1,3);k.fillRect(x+4,y,1,3)}}}this.standTop(k,N,w);this.tint(k,N,0,0,w,46);if(N.time==='night')this.lamps(k,w);return q});
  },
  // ลายตัดหญ้า: แถบตั้ง ตาราง แถบนอน เฉียง วงกลม
  turf(g,pat,a,b,ph){const W=PW*XS;g.fillStyle=b;g.fillRect(MX,MT,W,ph);g.fillStyle=a;
    if(pat===0)for(let i=1;i<14;i+=2)g.fillRect(MX+i*60,MT,60,ph);
    else if(pat===1)for(let i=0;i<14;i++)for(let j=0;j<6;j++){if((i+j)%2)g.fillRect(MX+i*60,Math.round(MT+j*ph/6),60,Math.ceil(ph/6))}
    else if(pat===2)for(let j=0;j<8;j+=2)g.fillRect(MX,Math.round(MT+j*ph/8),W,Math.ceil(ph/8));
    else if(pat===3)for(let y=0;y<ph;y+=2)for(let x=-ph;x<W;x+=96){const l=Math.max(0,x+y),n=Math.min(W,x+y+48)-l;if(n>0)g.fillRect(MX+l,MT+y,n,2)}
    else for(let y=0;y<ph;y+=2)for(let R=9;R>=0;R--){const q=R*50+50,d=(y-ph/2)*XS/YS,s=q*q-d*d;if(s<=0)continue;const l=Math.round(Math.sqrt(s)),x0=Math.max(0,W/2-l),n=Math.min(W,W/2+l)-x0;g.fillStyle=R%2?a:b;g.fillRect(MX+x0,MT+y,n,2)}},
  stand(k,V,kit,w){k.fillStyle='#3a2a5c';k.fillRect(0,0,w,46);
    if(V.stand===2){k.fillStyle=V.time==='night'?'#141a3c':V.time==='eve'?'#f0a36a':V.wx==='clear'||V.wx==='hot'?'#8fd3f0':'#aab6c6';k.fillRect(0,0,w,16);const r=seeded(5);for(let x=0;x<w;x+=11){const n=5+r()*8|0;k.fillStyle=x%2?'#2f7a48':'#276a3e';k.fillRect(x,16-n,12,n)}}
    if(V.stand===3)for(let y=0;y<48;y+=8){k.fillStyle=mix(kit.c1,'#1c1428',.25+y%16/60);k.fillRect(0,y,w,8);k.fillStyle=mix(kit.c1,'#1c1428',.55);k.fillRect(0,y+7,w,1)}},
  standTop(k,V,w){
    if(V.stand===1){k.fillStyle='#d5d2e6';k.fillRect(0,0,w,6);k.fillStyle='#8f88a6';k.fillRect(0,6,w,2);for(let x=30;x<w;x+=90){k.fillStyle='#b9b5d0';k.fillRect(x,6,3,40)}}
    if(V.stand===3)for(let x=0;x<w;x+=112){k.fillStyle='#d8d3c4';k.fillRect(x,0,8,46);k.fillStyle='#b5af9e';for(let y=3;y<46;y+=5)k.fillRect(x,y,8,1)}},
  lamps(k,w){for(let x=70;x<w;x+=230){k.fillStyle='rgba(255,250,214,.25)';k.fillRect(x-7,0,34,12);k.fillStyle='#fffbe0';for(let i=0;i<4;i++)k.fillRect(x+i*5,2,4,4)}},
  // สีบรรยากาศทาลงฉากหลังอย่างเดียว นักเตะและบอลจึงยังเด่น
  tint(g,V,x,y,w,h){for(const c of[{eve:'rgba(255,140,60,.13)',night:'rgba(14,16,60,.34)'}[V.time],{cloud:'rgba(60,70,90,.12)',rain:'rgba(30,45,80,.2)',hot:'rgba(255,214,90,.1)',fog:'rgba(200,210,220,.14)'}[V.wx]])if(c){g.fillStyle=c;g.fillRect(x,y,w,h)}},
  // ฝน หิมะ หมอก ที่เคลื่อนไหวหน้ากล้อง
  sky(g,W,H){
    const k=this.V&&this.V.wx,t=this.calm?0:performance.now()/1000;
    if(k==='rain'){g.fillStyle='rgba(200,225,255,.42)';for(let i=0;i<70;i++){const v=260+i%5*40,y=(i*53.7+t*v)%(H+20)-10,x=(i*97.3-t*v*.22%W+W*3-y*.1)%W;g.fillRect(x|0,y|0,1,5+i%3*2);g.fillRect((x|0)-1,(y|0)+5,1,3)}}
    else if(k==='snow'){g.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<60;i++){const s=1+i%2,y=(i*41.3+t*(16+i%4*7))%(H+6)-3,x=(i*71.9+Math.sin(t*.8+i)*9+W)%W;g.fillRect(x|0,y|0,s,s)}}
    else if(k==='fog'){for(let i=0;i<5;i++){const y=(i*.23*H)%H|0,x=Math.sin(t*.12+i*2)*60|0;g.fillStyle='rgba(225,232,238,.1)';g.fillRect(x-80,y,W+160,H*.3|0);g.fillRect(x-40,y+8,W+80,H*.2|0)}}},
  sx:x=>MX+x*XS,sy:y=>MT+y*YS,
  // ท่ากลางอากาศ หมุนรอบกลางลำตัว
  air(g,s,f,x,y,flip){g.save();g.translate(x,y-f.y-15);if(flip)g.scale(-1,1);if(f.r)g.rotate(f.r);g.drawImage(s,-12,-16);g.restore()},
  frame(p,kit){
    const sp=Math.hypot(p.vx,p.vy);let v=Math.abs(p.fx)>.42?'s':p.fy<0?'b':'f',pose='idle';
    if(p.act==='down')pose='slide';else if(p.act)pose=p.act;else if(sp>.7)pose='run'+(Math.floor(p.anim)%4);
    if(pose==='slide'||pose==='dive'||AIR[pose])v='s';if(pose==='cheer')v='f';
    if(p.act==='shake'){pose='c_shake';v='s'}else if(!p.act&&p.sad&&sp<=.7){pose='c_sad';v='f'}
    return this.sprite(p,kit,v,pose)},
  sprite(p,kit,v,pose){const k=v+pose+(p.cap?'c':'');return p.img[k]||(p.img[k]=bodySprite(lookOf(p.ref),kit,v,pose,p.gk,p.cap))},
  kitOf(m,p){if(!p.gk)return m.kits[p.t];const c=p.t?'#ff9d2e':'#c6f03c';return{c1:c,c2:'#1c1428',pat:'sleeves',short:'#1c1428',sock:c}},
  render(g,m,dt){
    const key=m.teams[0].name+m.teams[1].name+m.kits[0].c1+m.kits[1].c1+(m.venue?Object.values(m.venue).join():'');if(this.key!==key){this.key=key;this.build(m)}
    const W=this.W,H=this.H,b=m.b,C=this.cam,sc=m.scene,see=sc?{x:sc.cx,y:sc.cy}:m.hero&&m.phase==='dead'?m.hero:null;let fx=b.x+clamp(b.vx*.35,-7,7);if(m.lock&&m.ctrl)fx=fx*.72+m.ctrl.x*.28;if(see)fx=see.x;
    const tc=m.human>=0&&document.body.classList.contains('touch')&&W>H,tr=tc?0:this.trim,near=m.marks&&H>W&&b.x>70?Math.min(this.sx(b.x)-34,this.sx(PW)+30-W):0, // ฝึกซ้อมจอแนวตั้ง: เลื่อนให้เห็นประตูตอนจะยิง
      push=sc?0:tc?clamp((b.x-60)/26,0,1)*95-clamp((45-b.x)/26,0,1)*45:0,tx=clamp(Math.max(near,this.sx(fx)+push-W/2),tr,this.ww-W-tr),ty=H>=this.wh?-(H-this.wh)/2:clamp(this.sy(see?see.y:b.y)-H*(see&&!sc?.68:.6),0,this.wh-H),k=Math.min(1,dt*4);
    C.x+=(tx-C.x)*k;C.y+=(ty-C.y)*k;if(Math.abs(tx-C.x)>300){C.x=tx;C.y=ty}
    let ox=Math.round(C.x),oy=Math.round(C.y);if(m.shake>0){ox+=randi(-2,2);oy+=randi(-1,1)}
    g.imageSmoothingEnabled=false;g.fillStyle='#2b7f40';g.fillRect(0,0,W,H);if(-oy>0){g.fillStyle='#2a1f45';g.fillRect(0,0,W,-oy+4)}
    g.drawImage(this.bg,-ox,-oy);const hype=m.shake>0||(m.phase==='dead'&&m.r&&m.r.type==='kick');g.drawImage(this.crowd[Math.floor(m.t*(hype?7:1.6))%2],-ox,-oy);
    const X=x=>Math.round(this.sx(x)-ox),Y=y=>Math.round(this.sy(y)-oy);
    if(sc){const x=X(52.5),y=Y(0);g.fillStyle='#1c1428';g.fillRect(x-24,y-42,48,38);g.fillStyle='#3a2a5c';g.fillRect(x-24,y-42,48,4);g.fillStyle='#0d0914';g.fillRect(x-19,y-37,38,33)} // อุโมงค์
    this.goal(g,X,Y,0);
        const L=m.pl.map(p=>({y:p.y,p}));L.push({y:b.owner&&b.owner.fy<-.42?b.owner.y-.3:b.y+.05,b});const M=m.marks;if(M)this.markSort(L,M);L.sort((a,c)=>a.y-c.y);if(M)this.marksGround(g,X,Y,m,M);
    const aim=m.human>=0&&!sc?m.preview():null;if(aim)this.aimLine(g,X,Y,m,aim);
    for(const o of L){if(o.p){const p=o.p,x=X(p.x),y=Y(p.y);if(p.hide||x<-20||x>W+20)continue;
        g.fillStyle='rgba(12,40,24,.35)';g.fillRect(x-6,y-1,12,3);g.fillRect(x-4,y-2,8,5);
        if(!sc)this.face(g,x,y,p,p===m.ctrl?null:m.kits[p.t].c1);
        if(p.act==='cheer'){const c=cheerFx(p.cel||0,m.t-(p.celT||0));drawCheer(g,this.sprite(p,this.kitOf(m,p),c.v,c.pose),c,x,y,p.fx<0?-1:1);continue}
        if(p.burst>0&&Math.hypot(p.vx,p.vy)>4){g.fillStyle=skillLv(p.ref,'pac')>1?'#ffd23c':'#ffffff';for(let i=0;i<4;i++){const q=(m.t*9+i*.37)%1,l=5+i%2*4;g.fillRect(Math.round(x-p.fx*(11+q*9)-l/2),Math.round(y-6-i*6-p.fy*(6+q*6)),l,1)}}
        const af=AIR[p.act]?airFx(p.act,1-clamp(p.actT/AIR[p.act],0,1)):sc?null:m.airWind(p);if(af){this.air(g,this.sprite(p,this.kitOf(m,p),'s',af.pose),af,x,y,p.fx<0);continue}
        const s=this.frame(p,this.kitOf(m,p)),flat=s.width>s.height,flip=p.fx<0;g.save();g.translate(x,y);if(flip)g.scale(-1,1);if(p.act==='dive')g.drawImage(s,-17,-27);else if(flat)g.drawImage(s,-17,-17);else g.drawImage(s,-12,-31);g.restore()}
      else if(o.k)this.markUp(g,X,Y,m,o,aim);else if(b.z<50)this.ball(g,X(b.x),Y(b.y),b)}
    if(!sc)for(const p of m.pl)if(p.inj){const x=X(p.x),y=Y(p.y)-(p.act==='down'?22:p===m.ctrl?54:38);if(x<-8||x>W+8)continue;g.fillStyle='#1c1428';g.fillRect(x-4,y-2,9,5);g.fillRect(x-2,y-4,5,9);g.fillStyle=p.inj>1?'#ff4b3e':'#ffd23c';g.fillRect(x-3,y-1,7,3);g.fillRect(x-1,y-3,3,7)}
    this.goal(g,X,Y,1);if(aim&&aim.shot)this.aimGoal(g,X,Y,aim);
    const c=sc?null:m.ctrl;if(c){const x=X(c.x),y=Y(c.y)-46+Math.round(Math.sin(m.t*6));if(x>4&&x<W-4){g.fillStyle='#1c1428';g.fillRect(x-4,y-1,9,4);g.fillRect(x-2,y+3,5,2);g.fillStyle='#ff4b3e';g.fillRect(x-3,y,7,2);g.fillRect(x-2,y+2,5,1);g.fillRect(x-1,y+3,3,1);
        if(aim)this.bar(g,x,Math.max(Y(c.y)-39,6),aim)}
      else{const e=x<=4?6:W-7,yy=clamp(Y(c.y)-14,40,H-20);g.fillStyle='#ff4b3e';for(let i=0;i<5;i++)g.fillRect(x<=4?e-4+i:e+4-i,yy-i,1,i*2+1)}
      if(m.callT>0&&m.lock){g.fillStyle='#ffffff';g.fillRect(x+6,y-6,2,5);g.fillRect(x+6,y,2,2)}}
    if(m.sec){const x=X(m.sec.x),y=Y(m.sec.y)-38;if(x>4&&x<W-4){g.fillStyle='#1c1428';g.fillRect(x-4,y-5,9,9);g.fillStyle='#ffd23c';g.fillRect(x-1,y-4,3,4);g.fillRect(x-1,y+1,3,2)}} // เพื่อนที่เข้าบีบ
    if(M)this.markEdge(g,X,Y,m,M);this.sky(g,W,H);
    if(m.human>=0&&!sc)this.radar(g,m);if(m.fade>0){g.fillStyle='rgba(28,20,40,'+Math.min(1,m.fade*3)+')';g.fillRect(0,0,W,H)}
  },
  // หลอดแรงเตะบนหัวนักเตะที่บังคับ ขีดขาวคือแรงที่พอดี
  bar(g,x,y,a){const w=32,l=x-w/2;g.fillStyle='#1c1428';g.fillRect(l-1,y-1,w+2,7);g.fillStyle='#5a4f70';g.fillRect(l,y,w,5);g.fillStyle=this.powCol(a);g.fillRect(l,y,Math.max(1,Math.round(w*a.bar)),5);if(a.best!=null){g.fillStyle='#ffffff';g.fillRect(l+Math.round((w-2)*a.best),y-2,2,9)}},
  powCol(a){const v=a.bar;if(a.best!=null){const q=v-a.best;return Math.abs(q)<.12?'#9be15d':q>.3?'#ff4b3e':'#ffd23c'}return v>.85?'#ff4b3e':v>.5?'#ffd23c':'#9be15d'},
  // ทิศที่หัน: คนที่บังคับเป็นวงแหวนกับหัวลูกศร คนอื่นเป็นขีดเล็กสีทีม
  face(g,x,y,p,col){
    const L=Math.hypot(p.fx,p.fy)||1,ux=p.fx/L,uy=p.fy/L*.5,n=Math.hypot(ux,uy)||1,dx=ux/n,dy=uy/n;
    if(col){g.globalAlpha=.75;g.fillStyle=col;for(let i=0;i<4;i++)g.fillRect(Math.round(x+ux*9+dx*i)-1,Math.round(y+1+uy*9+dy*i),2,1);g.globalAlpha=1;return}
    g.fillStyle='#1c1428';for(let a=0;a<6.28;a+=.09)g.fillRect(Math.round(x+Math.cos(a)*11),Math.round(y+2+Math.sin(a)*5.5),1,1);
    g.fillStyle='#ffffff';for(let a=0;a<6.28;a+=.09)g.fillRect(Math.round(x+Math.cos(a)*11),Math.round(y+1+Math.sin(a)*5.5),1,1);
    const tri=(c,o,k)=>{g.fillStyle=c;for(let i=0;i<=k;i+=.5)for(let j=-(k-i)*.75;j<=(k-i)*.75;j+=.5)g.fillRect(Math.round(x+ux*13+dx*(i+o)-dy*j),Math.round(y+1+uy*13+dy*(i+o)+dx*j*.8),1,1)};
    tri('#1c1428',-1.5,9.5);tri('#ff4b3e',0,6.5)},
  dots(g,x0,y0,x1,y1,t,col,h=0,cx=0){const n=Math.max(1,Math.hypot(x1-x0,y1-y0)),o=(t*26)%9;for(let s=o;s<n;s+=9){const k=s/n,e=Math.min(1,(s+5)/n),mx=Math.ceil((e-k)*n);for(let i=0;i<mx;i++){const q=k+i/n,x=Math.round(x0+(x1-x0)*q+cx*4*q*(1-q)),y=Math.round(y0+(y1-y0)*q-h*4*q*(1-q));g.fillStyle='rgba(28,20,40,.55)';g.fillRect(x,y+1,2,2);g.fillStyle=col;g.fillRect(x,y,2,2)}}},
  // เส้นเล็งบนพื้น (ส่ง ทะลุ ยิง) พร้อมกรวยความคลาด
  aimLine(g,X,Y,m,a){
    const b=m.b,x0=X(b.x),y0=Y(b.y),col=this.powCol(a);
    if(a.shot){this.dots(g,x0,y0-Math.round(b.z*ZS),X(a.x),Y(a.y)-Math.round(a.z*ZS),m.t,col,(a.bend?a.bend.s*a.bend.bow*YS:0)+(a.arc||0)*ZS);return}
    // ความยาวเส้น = ระยะตามแรง ไล่ให้ลื่นตอนเปลี่ยนจากแรงอัตโนมัติเป็นแรงที่กดค้าง
    const q0=m.aim||m,D=q0.vD=q0.vD===undefined||m.charge>0?a.D:q0.vD+(a.D-q0.vD)*.4,E=r=>[X(b.x+Math.cos(a.a+r)*D),Y(b.y+Math.sin(a.a+r)*D)],[x1,y1]=E(0);
    if(a.sd){const s=a.sd*a.wide;g.fillStyle='rgba(255,255,255,.55)';for(const r of[-s,s]){const[ex,ey]=E(r);for(let q=.45;q<=1;q+=.05)g.fillRect(Math.round(x0+(ex-x0)*q),Math.round(y0+(ey-y0)*q),1,1)}}
    {const q=a.bend;if(q)this.dots(g,x0,y0,x1,y1,m.t,col,Math.cos(a.a)*q.bow*YS,Math.sin(a.a)*q.bow*XS);else this.dots(g,x0,y0,x1,y1,m.t,col,a.loft?Math.min(46,a.D*1.1):0)}
    const ring=(x,y,r,c)=>{g.fillStyle=c;for(let q=0;q<6.28;q+=.12)g.fillRect(Math.round(x+Math.cos(q)*r),Math.round(y+Math.sin(q)*r*.5),2,1)};
    ring(x1,y1,5,'#1c1428');ring(x1,y1,4,col);if(a.m){const p=a.m;ring(X(p.x),Y(p.y)+1,11,'#ffd23c');ring(X(p.x),Y(p.y)+1,12,'#ffd23c')}},
  aimGoal(g,X,Y,a){const x=X(a.x),y=Y(a.y)-Math.round(a.z*ZS),r=clamp(a.e*a.wide*YS,3,22),c=this.powCol(a);g.fillStyle='rgba(255,255,255,.7)';for(let q=0;q<6.28;q+=.15)g.fillRect(Math.round(x+Math.cos(q)*r*.6),Math.round(y+Math.sin(q)*r),1,1);g.fillStyle='#1c1428';g.fillRect(x-5,y-1,11,3);g.fillRect(x-1,y-5,3,11);g.fillStyle=c;g.fillRect(x-4,y,9,1);g.fillRect(x,y-4,1,9)},
  ball(g,x,y,b){g.fillStyle='rgba(12,40,24,.4)';g.fillRect(x-2,y,5,2);const z=Math.round(b.z*ZS),q=Math.floor(b.spin*1.6)%4;y-=z+4;g.fillStyle='#1c1428';g.fillRect(x-2,y-2,5,7);g.fillRect(x-3,y-1,7,5);g.fillStyle=this.V&&this.V.wx==='snow'?'#ff9d2e':'#ffffff';g.fillRect(x-2,y-1,5,5);g.fillStyle='#4a4460';const d=[[0,0],[1,1],[0,2],[-1,1]][q];g.fillRect(x+d[0],y+d[1],2,1);g.fillStyle='#cfcbe0';g.fillRect(x-2,y+3,5,1)},
  goal(g,X,Y,front){const z=Math.round(GZ*ZS);for(const s of[0,1]){const x=X(s?PW:0),d=s?1:-1,y1=Y(GY1),y2=Y(GY2),D=17*d;
      if(!front){g.fillStyle='rgba(255,255,255,.4)';const l=Math.min(x,x+D);for(let i=0;i<=17;i+=4){g.fillRect(x+i*d,y1-z+Math.round(i*.35),1,z-Math.round(i*.35));}for(let j=0;j<z;j+=4)g.fillRect(l,y1-j,17,1);for(let j=0;j<=y2-y1;j+=4)g.fillRect(x+D,y1-z+6+j,1,z-6);for(let j=0;j<z-6;j+=4)for(let i=0;i<=y2-y1;i++)if(i%2)g.fillRect(x+D,y1-j+i,1,1);g.fillStyle='#ffffff';g.fillRect(x-1,y1-z,3,z+1)}
      else{g.fillStyle='rgba(255,255,255,.22)';const l=Math.min(x,x+D);for(let j=0;j<z;j+=4)g.fillRect(l,y2-j,17,1);for(let i=0;i<=17;i+=4)g.fillRect(x+i*d,y2-z+Math.round(i*.35),1,z-Math.round(i*.35));g.fillStyle='#ffffff';for(let j=0;j<=y2-y1;j++)g.fillRect(x-1,y1-z+j,3,1);g.fillStyle='#d5d2e6';g.fillRect(x+1,y1-z,1,y2-y1);g.fillStyle='#ffffff';g.fillRect(x-1,y2-z,3,z+1);g.fillStyle='#b9b5d0';g.fillRect(x+1,y2-z,1,z+1)}}},
  // ---------- ของในโหมดฝึกซ้อม: กรวย ประตูกรวย เขต เป้า และไฟเพื่อน ----------
  // ของที่ตั้งบนพื้นต้องเรียงความลึกรวมกับนักเตะ
  markSort(L,M){for(const q of M){if(q.k==='cone')L.push({k:'cone',y:q.y,x:q.x});else if(q.k==='gate')for(const s of[-1,1])L.push({k:'cone',y:q.y+s*q.w/2,x:q.x,on:q.on});else if(q.k==='target')L.push({k:'target',y:q.y,q})}},
  oval(g,x,y,rx,ry,c){g.fillStyle=c;for(let q=0,n=Math.ceil(rx*6);q<n;q++){const a=q/n*6.2832;g.fillRect(Math.round(x+Math.cos(a)*rx),Math.round(y+Math.sin(a)*ry),2,1)}},
  // ตัวเลขพิกเซล 3x5
  digits(g,x,y,v,c){const B=[[7,5,5,5,7],[2,6,2,2,7],[7,1,7,4,7],[7,1,7,1,7],[5,5,7,1,1],[7,4,7,1,7],[7,4,7,5,7],[7,1,1,1,1],[7,5,7,5,7],[7,5,7,1,7]],s=String(v),w=s.length*4-1;x=Math.round(x-w/2);y=Math.round(y);g.fillStyle='#1c1428';g.fillRect(x-2,y-2,w+4,9);g.fillStyle=c;for(const ch of s){const r=B[+ch];if(r)r.forEach((n,j)=>{for(let i=0;i<3;i++)if(n>>(2-i)&1)g.fillRect(x+i,y+j,1,1)});x+=4}},
  marksGround(g,X,Y,m,M){
    const pul=Math.floor(m.t*3)%2;
    for(const q of M){
      if(q.k==='zone'){const x=X(q.x-q.w/2),y=Y(q.y-q.h/2),w=X(q.x+q.w/2)-x,h=Y(q.y+q.h/2)-y,c=q.on?'#ffd23c':'#ffffff',o=Math.floor(m.t*6)%8;g.globalAlpha=q.on?.3:.14;g.fillStyle=c;g.fillRect(x,y,w,h);g.globalAlpha=q.on?1:.6;
        for(let i=-o;i<w;i+=8){const a=Math.max(0,i),n=Math.min(w,i+5)-a;if(n>0){g.fillRect(x+a,y,n,2);g.fillRect(x+a,y+h-2,n,2)}}for(let i=-o;i<h;i+=8){const a=Math.max(0,i),n=Math.min(h,i+5)-a;if(n>0){g.fillRect(x,y+a,2,n);g.fillRect(x+w-2,y+a,2,n)}}g.globalAlpha=1}
      else if(q.k==='gate'){const x=X(q.x),y0=Y(q.y-q.w/2),y1=Y(q.y+q.w/2);g.fillStyle=q.on?'#ffd23c':'#ffffff';if(q.on){g.globalAlpha=.28;g.fillRect(x-5,y0,11,y1-y0)}g.globalAlpha=q.on?.9:.35;for(let y=y0+2;y<y1-1;y+=4)g.fillRect(x-1,y,q.on?3:2,2);g.globalAlpha=1}
      else if(q.k==='mate'&&q.p){const x=X(q.p.x),y=Y(q.p.y)+1,c=q.on?'#ffd23c':'#ffffff';g.globalAlpha=q.on?.45:.2;g.fillStyle=c;for(let j=-6;j<=6;j++){const w=Math.round(Math.sqrt(1-j*j/49)*14);g.fillRect(x-w,y+j,w*2+1,1)}g.globalAlpha=1;if(q.on){this.oval(g,x,y+1,14+pul*2,7+pul,'#1c1428');this.oval(g,x,y,14+pul*2,7+pul,c)}}}},
  // กรวยและเป้า วาดตามลำดับความลึก
  markUp(g,X,Y,m,o,aim){
    if(o.k==='cone'){const x=X(o.x),y=Y(o.y);g.fillStyle='rgba(12,40,24,.35)';g.fillRect(x-5,y,11,3);g.fillStyle='#1c1428';g.fillRect(x-5,y-2,11,3);g.fillRect(x-3,y-6,7,4);g.fillRect(x-2,y-10,5,4);g.fillStyle=o.on?'#ffd23c':'#ff7b1c';g.fillRect(x-4,y-2,9,2);g.fillRect(x-2,y-6,5,4);g.fillRect(x-1,y-9,3,3);g.fillStyle='#ffffff';g.fillRect(x-2,y-5,5,2);return}
    const q=o.q,x=X(q.x)+this.tx(q),y0=Y(q.y),y=y0-Math.round(q.z*ZS),r=this.tr(q),on=q.on!==false,c=on?q.pts>3?'#e08a00':'#ff4b3e':'#c9c3d8',hot=aim&&aim.shot&&Math.hypot(aim.y-q.y,aim.z-q.z)<q.r+.12;
    g.globalAlpha=on?.8:.4;g.fillStyle='#1c1428';for(let j=y+r;j<y0;j+=3)g.fillRect(x,j,1,2);g.fillRect(x-3,y0,7,1);
    g.globalAlpha=on?1:.55;const disc=(k,c)=>{g.fillStyle=c;for(let j=-k;j<=k;j++){const w=Math.round(Math.sqrt(1-j*j/((k+.4)*(k+.4)))*k*.7);g.fillRect(x-w,y+j,w*2+1,1)}};
    if(hot)disc(r+3+Math.floor(m.t*6)%2,'#9be15d');disc(r+1,'#1c1428');disc(r,c);disc(Math.round(r*.66),'#ffffff');disc(Math.max(1,Math.round(r*.33)),c);g.globalAlpha=1},
  tr:q=>clamp(Math.round(q.r*ZS),5,8), // รัศมีเป้าเป็นพิกเซล
  // มุมกล้องข้างทำให้เป้าฝั่งใกล้กับไกลซ้อนกัน จึงเลื่อนฝั่งใกล้มาหน้าประตู ฝั่งไกลไปทางตาข่าย
  tx:q=>(q.x>PW/2?1:-1)*(q.y>CYM?-7:8),
  // ป้ายเหนือหัว และลูกศรขอบจอเมื่อจุดหมายอยู่นอกภาพ
  markEdge(g,X,Y,m,M){
    const W=this.W,H=this.H,bob=Math.round(Math.sin(m.t*6)*1.5);
    for(const q of M){const p=q.k==='mate'?q.p:q;if(!p||q.k==='cone')continue;const x=X(p.x),y=Y(p.y)-(q.k==='target'?Math.round(q.z*ZS):0);
      if(x>8&&x<W-8){
        if(q.k==='target'&&q.pts!=null&&q.on!==false)this.digits(g,x+this.tx(q)+Math.sign(this.tx(q))*(this.tr(q)+4),y-2,q.pts,'#ffd23c');
        else if(q.k==='gate'&&q.n!=null)this.digits(g,x,Y(q.y-q.w/2)-21+(q.on?bob:0),q.n,q.on?'#ffd23c':'#d5d2e6');
        else if(q.k==='mate'&&q.on){const t=y-41+bob;g.fillStyle='#1c1428';g.fillRect(x-5,t-1,11,4);g.fillRect(x-3,t+3,7,3);g.fillStyle='#ffd23c';g.fillRect(x-4,t,9,2);g.fillRect(x-2,t+2,5,2);g.fillRect(x-1,t+4,3,1)}}
      else if(q.on){const l=x<=8,e=l?8:W-9,d=l?-1:1,yy=clamp(y,46,H-24);for(let i=0;i<8;i++){g.fillStyle='#1c1428';g.fillRect(e+d*(3-i),yy-i-1,1,i*2+3)}for(let i=0;i<6;i++){g.fillStyle='#ffd23c';g.fillRect(e+d*(2-i),yy-i,1,i*2+1)}}}},
  radar(g,m){const w=62,h=36,x=Math.round(this.W/2-w/2),y=this.H-h-5;g.fillStyle='rgba(28,20,40,.55)';g.fillRect(x-2,y-2,w+4,h+4);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+w/2,y,1,h);for(const p of m.pl){g.fillStyle=p===m.ctrl?'#ff4b3e':p.t?m.kits[1].c1:m.kits[0].c1;const s=p===m.ctrl?3:2;if(p!==m.ctrl&&colorDist(g.fillStyle,'#1c1428')<90)g.fillStyle='#9a93b8';g.fillRect(x+Math.round(p.x/PW*(w-2)),y+Math.round(p.y/PH*(h-2)),s,s)}g.fillStyle='#ffffff';g.fillRect(x+Math.round(m.b.x/PW*(w-2)),y+Math.round(m.b.y/PH*(h-2)),2,2)}
};
