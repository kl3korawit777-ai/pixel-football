// วาดสนามแบบกล้องข้าง: x ไปขวา, y คือความลึก, z คือความสูง
const XS=8,YS=3.6,ZS=13,MX=200,MT=66,MB=26;
const lumOf=c=>(parseInt(c.slice(1,3),16)*.3+parseInt(c.slice(3,5),16)*.59+parseInt(c.slice(5,7),16)*.11)/255;
const Draw={
  trim:144, // ขอบซ้ายขวาที่กล้องไม่โชว์ บนมือถือเป็น 0 เพื่อให้ประตูพ้นปุ่ม
  cam:{x:300,y:0},W:426,H:240,bg:null,key:'',balls:null,
  resize(cv){const w=cv.clientWidth||800,h=cv.clientHeight||450;if(w>=h){this.H=264;this.W=Math.min(680,Math.round(264*w/h))}else{this.W=250;this.H=Math.min(560,Math.round(250*h/w))}if(cv.width!==this.W||cv.height!==this.H){cv.width=this.W;cv.height=this.H}},
  mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},
  build(m){
    const w=PW*XS+MX*2,h=Math.round(PH*YS)+MT+MB,[c,g]=this.mk(w,h),r=seeded(7),N=this.V=m.venue||{pat:0,tone:0,stand:0,track:false,fill:.9,time:'day',wx:'clear'},[ca,cb]=GRASS[N.tone],ph=PH*YS;this.ww=w;this.wh=h;
    g.fillStyle=mix(cb,'#14502c',.35);g.fillRect(0,MT-10,w,h);this.turf(g,N.pat,ca,cb,ph);
    const cl=lookOfCup(N.cup);if(N.cup){g.fillStyle=cl.base;g.fillRect(0,MT-10,w,7);g.fillRect(0,MT+ph+8,w,MB);g.fillRect(0,MT-10,MX-64,h);g.fillRect(w-MX+64,MT-10,MX,h);g.fillStyle=cl.line;g.fillRect(MX-64,MT-3,w-2*MX+128,1);g.fillRect(MX-64,MT+ph+7,w-2*MX+128,1);const q=seeded(3);for(let i=0;i<90;i++){const x=q()*w|0,y=MT+q()*(h-MT)|0;if(x<MX-70||x>w-MX+70||y>MT+ph+11)this.spark(g,x,y,i%4?1:2)}}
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
    const LK=N.cup?cl:LOOKV[N.land]||LOOKV.TH,ads=()=>{for(let i=0;i<w/72;i++){const x=i*72,a=LK.ad[i%4];g.fillStyle=a;g.fillRect(x,MT-21,72,12);g.fillStyle=lumOf(a)>.55?'#1f1838':'#ffffff';g.font='bold 9px monospace';g.textAlign='center';g.fillText(LK.tx[i%4],x+36,MT-12);if(N.cup){this.spark(g,x+7,MT-15,2);this.spark(g,x+64,MT-15,2);g.fillStyle=cl.line;g.fillRect(x,MT-21,72,1)}g.fillStyle='rgba(20,10,40,.35)';g.fillRect(x,MT-9,72,2)}};
    // ป้ายไฟของถ้วยยุโรปสว่างกว่าความมืดรอบสนาม
    if(!N.cup)ads();this.tint(g,N,0,0,w,h);if(N.cup)ads();this.bg=c;
    this.crowd=[0,1].map(f=>{const[q,k]=this.mk(w,46);const R=seeded(11);this.stand(k,N,N.cup?{c1:cl.kit}:m.kits[0],w);const cols=[m.kits[0].c1,m.kits[0].c2,m.kits[1].c1,m.kits[1].c2,'#ffffff',N.cup?cl.hot:'#ffd23c'];
      for(let row=N.stand===2?2:N.stand===1?1:0;row<6;row++){if(N.stand!==3){k.fillStyle=LK.st[row%2];k.fillRect(0,row*8,w,8)}for(let x=2+row%2*3;x<w;x+=7){const a=R(),b=R(),d=R();if(a>N.fill||(N.stand===3&&x%112<9))continue;const y=row*8+(f&&d<.4?-1:0)+1,home=x<w/2?0:2;k.fillStyle=SKIN[Math.floor(b*8)];k.fillRect(x,y,3,3);k.fillStyle=a<(N.cup?.6:.72)?cols[home+(b<.6?0:1)]:cols[4+(b<.5?1:0)];k.fillRect(x-1,y+3,5,4);if(f&&d<.25){k.fillRect(x-2,y,1,3);k.fillRect(x+4,y,1,3)}}}this.standTop(k,N,w);this.tint(k,N,0,0,w,46);if(N.time==='night')this.lamps(k,w,N.cup);return q});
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
  // ผืนผ้าวงกลมกลางสนามก่อนเริ่มนัดถ้วยยุโรป สะบัดเป็นคลื่น
  cloth(g,X,Y,t){const tk=(this.V||{}).cup,cl=lookOfCup(tk),cx=X(52.5),cy=Y(34),rx=74,ry=33;for(let y=-ry;y<=ry;y+=2){const w=Math.round(rx*Math.sqrt(1-y*y/ry/ry)),o=Math.round(Math.sin(t*3+y*.16)*2);g.fillStyle=(y+ry)%12<6?cl.ad[0]:cl.base;g.fillRect(cx-w+o,cy+y,w*2,2);g.fillStyle=cl.line;g.fillRect(cx-w+o,cy+y,3,2);g.fillRect(cx+w+o-3,cy+y,3,2)}
    for(let i=0;i<8;i++){const a=i/8*6.283+.39;this.spark(g,Math.round(cx+Math.cos(a)*54+Math.sin(t*3+i)),Math.round(cy+Math.sin(a)*23),3,'#ffffff')}cup(g,cx-9,cy-11,2,tk)},
  // ไฟน้ำเงิน ลำแสง และเศษกระดาษของคัตซีนถ้วยยุโรป
  cupFx(g,X,Y,W,H,m,sc){const tk=(m.venue||{}).cup,cl=lookOfCup(tk);
    if(sc.dim>0){g.fillStyle='rgba(4,8,34,'+sc.dim.toFixed(2)+')';g.fillRect(0,0,W,H)}
    if(sc.lit>0){g.save();g.globalCompositeOperation='lighter';const L=g.createLinearGradient(0,0,0,H*.86);L.addColorStop(0,'rgba('+cl.beam+',.3)');L.addColorStop(1,'rgba('+cl.beam+',0)');for(let i=0;i<5;i++){if(i>=sc.lit)break;const k=[2,1,3,0,4][i],x=W*(k+.5)/5,s=Math.sin(m.t*.7+k*1.7)*W*.09,b=H*.86;g.fillStyle=L;g.beginPath();g.moveTo(x-4,0);g.lineTo(x+4,0);g.lineTo(x+s+44,b);g.lineTo(x+s-44,b);g.fill();g.fillStyle='rgba(150,195,255,.5)';g.fillRect(x-9,0,18,5)}g.restore()}
    if(sc.kind==='cup'){const p=sc.star;if(p&&sc.step==='lift')cup(g,X(p.x)-13,Y(p.y)-66+Math.round(Math.sin(m.t*5)*2),3,tk);for(let i=0;i<70;i++){const y=(i*37.7+m.t*(34+i%5*9))%(H+8)-4,x=(i*71.3+Math.sin(m.t*2+i)*10+W)%W;g.fillStyle=['#ffd23c',cl.line,'#ffffff',cl.hot][i%4];g.fillRect(x|0,y|0,i%3?2:3,i%2?3:2)}}},
  // ประกายสี่แฉก ลายประจำถ้วยยุโรป
  spark(g,x,y,k,c='#cfe3ff'){g.fillStyle=c;g.fillRect(x-k,y,k*2+1,1);g.fillRect(x,y-k,1,k*2+1)},
  lamps(k,w,cup){for(let x=70;x<w;x+=230){k.fillStyle=cup?'rgba(90,160,255,.35)':'rgba(255,250,214,.25)';k.fillRect(x-7,0,34,12);k.fillStyle=cup?'#e2efff':'#fffbe0';for(let i=0;i<4;i++)k.fillRect(x+i*5,2,4,4)}},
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
  // ห้องแต่งตัว: ล็อกเกอร์กับเสื้อทีม ม้านั่ง กระดานแผน นักเตะ 11 คนและโค้ช
  roomBg(m,t,W,H,q){
    const K=m.kits[t],[c,g]=this.mk(W,H),wall=mix(K.c1,'#2b2145',.62),R=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},fl=q.fl,top=fl-78;
    R(0,0,W,fl,wall);R(0,0,W,top-8,mix(wall,'#1c1428',.35));R(0,top-9,W,2,K.c2);R(0,fl-5,W,5,'#1c1428');
    R(0,fl,W,H-fl,'#8d93a6');for(let y=0;fl+y*12<H;y++)for(let x=0;x*20<W+20;x++)R(x*20-(y%2)*10,fl+y*12,19,11,(x+y)%2?'#a3a9ba':'#99a0b2');
    for(let x=40;x<W;x+=110){R(x,8,46,4,'#fffbe0');R(x-4,12,54,3,'rgba(255,250,214,.28)')}
    for(let i=0;i<q.n;i++){const x=q.x0+(i+.5)*q.per,w=Math.min(q.per-3,32);R(x-w/2-1,top-1,w+2,75,'#1c1428');R(x-w/2,top,w,73,mix(K.c1,'#4a3c66',.5));R(x-w/2+2,top+9,w-4,52,'#241b38');R(x-w/2+2,top+3,w-4,4,K.c2);R(x-w/2+2,top+57,w-4,2,mix(K.c1,'#4a3c66',.5));R(x-3,top+61,6,3,'#e8e4f2');
      const s=Math.min(12,w-6);for(let j=0;j<13;j++)for(let k=-3;k<s+3;k++){const arm=k<0||k>=s;if(arm&&j>4)continue;R(x-s/2+k,top+15+j,1,1,shirtPix(K,clamp(k,0,s-1),j,s,13,arm))}R(x-2,top+15,4,1,'#241b38')}
    R(q.x0,fl+22,q.per*q.n,5,'#b9783f');R(q.x0,fl+27,q.per*q.n,2,'#7a4a24');for(let i=0;i<=q.n;i+=2)R(clamp(q.x0+i*q.per-2,q.x0,q.x0+q.per*q.n-4),fl+29,4,8,'#5a3a20');
    const bx=q.bx,by=fl-56;R(bx+6,by+44,3,42,'#5a3a20');R(bx+57,by+44,3,42,'#5a3a20');R(bx-2,by-2,70,50,'#1c1428');R(bx,by,66,46,'#2f8a48');R(bx+3,by+3,60,1,'#dff5e2');R(bx+3,by+42,60,1,'#dff5e2');R(bx+3,by+3,1,40,'#dff5e2');R(bx+62,by+3,1,40,'#dff5e2');R(bx+33,by+3,1,40,'#dff5e2');R(bx+29,by+19,9,1,'#dff5e2');R(bx+29,by+27,9,1,'#dff5e2');
    return c},
  room(g,m,sc,W,H){
    const t=sc.o.side||0,L=m.pl.filter(p=>p.t===t).sort((a,b)=>a.i-b.i),rows=(W-120)/11<22?2:1,n=rows===2?6:11,per=Math.min(44,(W-116)/n),fl=Math.round(W>=H?H*.41:H*.3),all=per*n+104,x0=Math.round(Math.max(6,(W-all)/2)),q={fl,n,per,x0,bx:Math.round(Math.min(W-74,x0+per*n+34))},key=[W,H,m.kits[t].c1,m.kits[t].c2,m.teams[t].id].join();
    if(this.rmK!==key){this.rmK=key;this.rm=this.roomBg(m,t,W,H,q)}g.imageSmoothingEnabled=false;g.drawImage(this.rm,0,0);
    const T=this.calm||sc.o.still?0:m.t,d=sc.step==='half'?m.score[t]-m.score[1-t]:0,half=sc.step==='half',sh=(x,y)=>{g.fillStyle='rgba(28,20,40,.3)';g.fillRect(x-7,y-1,14,3)};
    const S=FORMS[m.teams[t].form]||FORMS['4-3-3'];S.forEach((s,i)=>{const u=half?1:clamp(sc.at*2.4-i*.09,0,1),x=q.bx+6+s[1]*44*u+Math.round(Math.sin(T*1.6+i))*(i%3?0:1),y=fl-56+5+s[2]*34;g.fillStyle='#1c1428';g.fillRect(Math.round(x)-1,Math.round(y)-1,6,6);g.fillStyle=i?m.kits[t].c1:'#c6f03c';g.fillRect(Math.round(x),Math.round(y),4,4)});
    L.forEach((p,i)=>{const back=i<n,x=Math.round(x0+((back?i:i-n+.5)+.5)*per),kit=this.kitOf(m,p),up=d>0&&i%3===0,hop=up?Math.round(Math.abs(Math.sin(T*6+i))*5):0;let y=back?fl+38:fl+66;
      const s=this.sprite(p,kit,'f',up?'c_punch':d<0?'c_sad':'idle');sh(x,y);if(!back||up)g.drawImage(s,x-12,y-33-hop);else{const nod=!d&&Math.sin(T*2+i*1.7)>.8?1:0;g.drawImage(s,0,26,24,8,x-12,y-7,24,8);g.drawImage(s,0,0,24,24,x-12,y-29+nod,24,24)}});
    const c=coachOf(m.teams[t]),ck='co'+c.id,K={c1:'#2f2a4a',c2:'#ffffff',pat:'sleeves',short:'#1c1428',sock:'#1c1428'};if(this.coK!==ck){this.coK=ck;this.coI={}}const pose=Math.sin(T*2.6)>-.2?'c_shake':'idle',im=this.coI[pose]||(this.coI[pose]=bodySprite({...lookOf({id:c.id}),sleeve:1},{...K,c2:'#2f2a4a'},'s',pose)),cx=q.bx-10,cy=fl+48;sh(cx,cy);g.drawImage(im,cx-12,cy-32);
    this.names(m,0,0,true);if(m.fade>0){g.fillStyle='rgba(28,20,40,'+Math.min(1,m.fade*3)+')';g.fillRect(0,0,W,H)}},
  // ผู้ตัดสินที่สี่ชูป้าย แดง = ออก เขียว = เข้า
  fourth(g,X,Y,sc){const L=sc.o.list,s=L[Math.min(L.length-1,Math.floor(sc.at*L.length))],x=X(52.5-(L.length-1)*2.1-3.6),y=Y(1.3);this.off4=this.off4||bodySprite(randLook(seeded(12)),{c1:'#1c1428',c2:'#ffd23c',pat:'solid',short:'#1c1428',sock:'#1c1428'},'f','cheer');g.drawImage(this.off4,x-12,y-31);
    g.fillStyle='#1c1428';g.fillRect(x-19,y-49,38,20);g.fillStyle='#4a4660';g.fillRect(x-18,y-48,36,18);g.fillStyle='#160f22';g.fillRect(x-17,y-47,16,16);g.fillRect(x+1,y-47,16,16);g.font='bold 12px monospace';g.textAlign='center';g.fillStyle='#ff5a4a';g.fillText(String(+s.o.ref.num||0),x-9,y-35);g.fillStyle='#5dff7a';g.fillText(String(+s.i.ref.num||0),x+9,y-35)},
  render(g,m,dt){
    const key=m.teams[0].name+m.teams[1].name+m.kits[0].c1+m.kits[1].c1+(m.venue?Object.values(m.venue).join():'');if(this.key!==key){this.key=key;this.build(m)}
    const W=this.W,H=this.H,b=m.b,C=this.cam,sc=m.scene;if(sc&&sc.room)return this.room(g,m,sc,W,H);const see=sc?{x:sc.cx,y:sc.cy}:m.hero&&m.phase==='dead'?m.hero:null;let fx=b.x+clamp(b.vx*.35,-7,7);if(m.lock&&m.ctrl)fx=fx*.72+m.ctrl.x*.28;if(see)fx=see.x;
    const tc=m.human>=0&&document.body.classList.contains('touch')&&W>H,tr=tc?0:this.trim,near=m.marks&&H>W&&b.x>70?Math.min(this.sx(b.x)-34,this.sx(PW)+30-W):0, // ฝึกซ้อมจอแนวตั้ง: เลื่อนให้เห็นประตูตอนจะยิง
      push=sc?0:tc?clamp((b.x-60)/26,0,1)*95-clamp((45-b.x)/26,0,1)*45:0,tx=clamp(Math.max(near,this.sx(fx)+push-W/2),tr,this.ww-W-tr),ty=H>=this.wh?-(H-this.wh)/2:clamp(this.sy(see?see.y:b.y)-H*(see&&!sc?.68:.6),0,this.wh-H),k=Math.min(1,dt*4);
    C.x+=(tx-C.x)*k;C.y+=(ty-C.y)*k;if(Math.abs(tx-C.x)>300){C.x=tx;C.y=ty}
    let ox=Math.round(C.x),oy=Math.round(C.y);if(m.shake>0){ox+=randi(-2,2);oy+=randi(-1,1)}
    g.imageSmoothingEnabled=false;g.fillStyle='#2b7f40';g.fillRect(0,0,W,H);if(-oy>0){g.fillStyle='#2a1f45';g.fillRect(0,0,W,-oy+4)}
    g.drawImage(this.bg,-ox,-oy);const hype=m.shake>0||(m.phase==='dead'&&m.r&&m.r.type==='kick');g.drawImage(this.crowd[Math.floor(m.t*(hype?7:1.6))%2],-ox,-oy);
    const X=x=>Math.round(this.sx(x)-ox),Y=y=>Math.round(this.sy(y)-oy);
    if(sc){const x=X(52.5),y=Y(0);g.fillStyle='#1c1428';g.fillRect(x-24,y-42,48,38);g.fillStyle='#3a2a5c';g.fillRect(x-24,y-42,48,4);g.fillStyle='#0d0914';g.fillRect(x-19,y-37,38,33)} // อุโมงค์
    this.goal(g,X,Y,0);
    if(sc&&sc.cloth)this.cloth(g,X,Y,m.t);if(sc&&sc.plinth){const x=X(48.4),y=Y(9);g.fillStyle='rgba(12,20,40,.4)';g.fillRect(x-11,y-1,22,4);const cl=lookOfCup(m.venue.cup);g.fillStyle=cl.ad[2];g.fillRect(x-8,y-13,16,14);g.fillStyle=cl.line;g.fillRect(x-9,y-14,18,2);cup(g,x-9,y-34,2,m.venue.cup)}
        const L=(sc&&sc.extra?m.pl.concat(sc.extra):m.pl).map(p=>({y:p.y,p}));L.push({y:b.owner&&b.owner.fy<-.42?b.owner.y-.3:b.y+.05,b});const M=m.marks;if(M)this.markSort(L,M);L.sort((a,c)=>a.y-c.y);if(M)this.marksGround(g,X,Y,m,M);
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
    if(sc&&sc.kind==='swap')this.fourth(g,X,Y,sc);this.goal(g,X,Y,1);if(aim&&aim.shot)this.aimGoal(g,X,Y,aim);
    const c=sc?null:m.ctrl;if(c){const x=X(c.x),y=Y(c.y)-46+Math.round(Math.sin(m.t*6));if(x>4&&x<W-4){g.fillStyle='#1c1428';g.fillRect(x-4,y-1,9,4);g.fillRect(x-2,y+3,5,2);g.fillStyle='#ff4b3e';g.fillRect(x-3,y,7,2);g.fillRect(x-2,y+2,5,1);g.fillRect(x-1,y+3,3,1);
        if(aim)this.bar(g,x,Math.max(Y(c.y)-39,6),aim)}
      else{const e=x<=4?6:W-7,yy=clamp(Y(c.y)-14,40,H-20);g.fillStyle='#ff4b3e';for(let i=0;i<5;i++)g.fillRect(x<=4?e-4+i:e+4-i,yy-i,1,i*2+1)}
      if(m.callT>0&&m.lock){g.fillStyle='#ffffff';g.fillRect(x+6,y-6,2,5);g.fillRect(x+6,y,2,2)}}
    if(m.sec){const x=X(m.sec.x),y=Y(m.sec.y)-38;if(x>4&&x<W-4){g.fillStyle='#1c1428';g.fillRect(x-4,y-5,9,9);g.fillStyle='#ffd23c';g.fillRect(x-1,y-4,3,4);g.fillRect(x-1,y+1,3,2)}} // เพื่อนที่เข้าบีบ
    if(M)this.markEdge(g,X,Y,m,M);this.sky(g,W,H);if(sc&&(sc.kind==='ucl'||sc.kind==='cup'))this.cupFx(g,X,Y,W,H,m,sc);
    this.names(m,X,Y,sc||(typeof G!=='undefined'&&G&&G.kind==='demo'));
    if(m.human>=0&&!sc)this.radar(g,m);if(m.fade>0){g.fillStyle='rgba(28,20,40,'+Math.min(1,m.fade*3)+')';g.fillRect(0,0,W,H)}
  },
  // ชื่อบนหัว วาดบนชั้น #nm ความละเอียดเต็มจอ เพราะอักษรไทยบนจอพิกเซลเล็กเกินอ่าน
  // แต่ละคนวาดตัวอักษรครั้งเดียวแล้วใช้ภาพซ้ำ ชื่อที่ทับกันแสดงตามลำดับ: คนที่บังคับ คนครองบอล คนใกล้บอล
  tag(p,px,hot){const f=document.fonts?document.fonts.status:'',k=px+(hot?'h':'')+f;if(p.nm&&p.nm.k===k)return p.nm;const[c,g]=this.mk(1,1),t=tagName(p.ref).slice(0,18),F='600 '+px+'px "Chakra Petch",sans-serif',o=Math.max(2,Math.round(px*.26));g.font=F;const w=Math.ceil(g.measureText(t).width)+o*2+2,h=Math.ceil(px*1.75);c.width=w;c.height=h;
    g.font=F;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';g.lineWidth=o;g.strokeStyle='rgba(20,14,32,.88)';g.strokeText(t,w/2,h*.76);g.fillStyle=hot?'#ffe14d':'#ffffff';g.fillText(t,w/2,h*.76);return p.nm={k,c,w,h}},
  names(m,X,Y,off){
    const c=this.nc||(this.nc=document.getElementById('nm')),cv=document.getElementById('cv');if(!c||!cv)return;const mode=+S.main.settings.names||0;if(off||mode===2||m.over){if(this.nmOn){c.getContext('2d').clearRect(0,0,c.width,c.height);this.nmOn=false}return}
    const cw=cv.clientWidth||800,ch=cv.clientHeight||450,d=Math.min(2,window.devicePixelRatio||1),w=Math.round(cw*d),h=Math.round(ch*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    const g=c.getContext('2d'),k=w/this.W,q=h/this.H,px=Math.round(clamp(7.5+Math.min(cw,ch)*.0075,10,15)*d),b=m.b;g.clearRect(0,0,w,h);this.nmOn=true;
    const L=m.pl.filter(p=>!p.hide&&p.act!=='cheer').map(p=>({p,o:p===m.ctrl?-2:b.owner===p?-1:dist(p,b)})).filter(o=>!mode||o.o<13).sort((a,z)=>a.o-z.o),R=m.human>=0?[[this.W/2-33,this.H-43,this.W/2+33,this.H].map((v,i)=>v*(i%2?q:k))]:[]; // ไม่ทับแผนที่เล็ก
    for(const{p}of L){const x=X(p.x)*k,up=p.act==='down'||p.act==='slide'?20:p===m.ctrl?49:34;if(x<0||x>w)continue;const T=this.tag(p,px,p===m.ctrl),y=(Y(p.y)-up-(p===m.sec?11:0)-(p.inj?(p===m.ctrl?11:9):0))*q,r=[x-T.w/2,y-T.h*.8,x+T.w/2,y];
      if(p!==m.ctrl&&R.some(s=>r[0]<s[2]&&r[2]>s[0]&&r[1]<s[3]&&r[3]>s[1]))continue;R.push(r);g.drawImage(T.c,Math.round(r[0]),Math.round(y-T.h*.88))}},
  // หลอดแรงเตะบนหัวนักเตะที่บังคับ ขีดขาวคือแรงที่พอดี
  bar(g,x,y,a){const w=32,l=x-w/2;g.fillStyle='#1c1428';g.fillRect(l-1,y-1,w+2,7);g.fillStyle='#5a4f70';g.fillRect(l,y,w,5);g.fillStyle=this.powCol(a);g.fillRect(l,y,Math.max(1,Math.round(w*a.bar)),5);if(a.best!=null){const k=a.shot?0:PASS_BAND,q=l+Math.round((w-2)*Math.max(0,a.best-k)),r=l+Math.round((w-2)*Math.min(1,a.best+k))+2;g.fillStyle='#ffffff';if(k){g.fillRect(q,y-2,r-q,2);g.fillRect(q,y+5,r-q,2)}else g.fillRect(q,y-2,2,9)}},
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
