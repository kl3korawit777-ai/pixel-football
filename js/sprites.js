// ตัวละครพิกเซล วาดเป็นชั้นลงบัฟเฟอร์ แล้วใส่เส้นขอบ
const SKIN=['#ffe0c2','#f6c79b','#e5a873','#cf8d55','#b06f3d','#8a5230','#683c24','#472818'];
const HAIRC=['#17141a','#3b2417','#6a3f1f','#a8692c','#e6bd57','#f4ead0','#b8361f','#8d95a0','#2c6fd6','#e0479e','#2fa866'];
const EYEC=['#2a1a12','#6b4423','#2f6fb5','#3c8a4e','#737a86'];
const LOOKS={
 hair:['โล้น','สกินเฮด','สั้น','แสกข้าง','แอฟโฟร','โมฮอว์ก','ยาว','มัดจุก','หยิก','อันเดอร์คัต','เดรดล็อก','หน้าม้า','หางม้า','ตั้งหนาม'],
 eyes:['ปกติ','กลมโต','เรียว','ดุ','ง่วง'],brow:['บาง','หนา','เฉียง','มีรอยบาก'],mouth:['เฉย','ยิ้ม','ยิ้มกว้าง','มุ่งมั่น','เบ้'],
 beard:['ไม่มี','ตอหนวด','หนวด','เคราแพะ','เคราเต็ม'],sleeve:['แขนสั้น','แขนยาว'],sock:['ถุงเท้าสูง','ถุงเท้าสั้น'],
 acc:['ไม่มี','ผ้าคาดหัว','แว่นกีฬา','ต่างหู','ปลอกแขนสี','ถุงมือ'],pat:['plain','stripes','hoops','half','sash','sleeves']};
const PATN={plain:'สีพื้น',stripes:'ลายตั้ง',hoops:'ลายขวาง',half:'ครึ่งซีก',sash:'สะพายเฉียง',sleeves:'แขนตัดสี'};
const SWATCH=['#d92b2b','#ff7b1c','#ffd23c','#9be15d','#2f7d32','#18b28b','#4aa3df','#1f5fd0','#5a2ca0','#ff4f9a','#7d1128','#8a4b2a','#ffffff','#8d95a0','#161616'];
function randLook(r=Math.random){const n=k=>Math.floor(r()*k),s=SWATCH[n(15)];
  return{skin:n(8),hair:n(14),hairC:r()<.8?n(5):n(11),eyes:n(5),eyeC:n(5),brow:n(4),mouth:n(5),beard:r()<.55?0:n(5),sleeve:r()<.75?0:1,sock:r()<.8?0:1,acc:r()<.7?0:n(6),boot:SWATCH[n(15)],shirt:{c1:s,c2:SWATCH[n(15)],pat:LOOKS.pat[n(6)],short:SWATCH[n(15)],sock:s}}}
const lookCache=new Map();
function lookOf(p){if(p.look)return p.look;if(STAR[p.id])return STAR[p.id].look;let l=lookCache.get(p.id);if(!l){l=randLook(seeded(hash(p.id+'x')));lookCache.set(p.id,l)}return l}

const hex=h=>[parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)];
function mix(a,b,t){const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const dark=(c,t=.25)=>mix(c,'#1a1030',t),light=(c,t=.25)=>mix(c,'#ffffff',t);
class Buf{
  constructor(w,h){this.w=w;this.h=h;this.a=Array(w*h).fill(null)}
  p(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.a[y*this.w+x]=c}
  r(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(x+i,y+j,c)}
  outline(c='#1c1428'){const o=this.a.slice(),W=this.w;for(let y=0;y<this.h;y++)for(let x=0;x<W;x++){if(o[y*W+x])continue;if((x&&o[y*W+x-1])||(x<W-1&&o[y*W+x+1])||(y&&o[(y-1)*W+x])||(y<this.h-1&&o[(y+1)*W+x]))this.a[y*W+x]=c}return this}
  rot(){const b=new Buf(this.h,this.w);for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)b.a[(this.w-1-x)*this.h+y]=this.a[y*this.w+x];return b}
  canvas(){const c=document.createElement('canvas');c.width=this.w;c.height=this.h;const g=c.getContext('2d'),d=g.createImageData(this.w,this.h);this.a.forEach((v,i)=>{if(!v)return;const h=hex(v);d.data.set([h[0],h[1],h[2],255],i*4)});g.putImageData(d,0,0);return c}
}
// ผมใช้สัดส่วนของหัว จึงใช้ได้ทั้งภาพเล็กในสนามและภาพหน้าใหญ่
function drawHair(B,L,x,y,w,h,view){
  const c=HAIRC[L.hairC],d=dark(c,.3),l=light(c,.22),s=L.hair;if(!s)return;
  const f=(a,b,e,g,col=c)=>{const x0=Math.round(x+a*w),y0=Math.round(y+b*h),x1=Math.round(x+e*w),y1=Math.round(y+g*h);B.r(x0,y0,Math.max(1,x1-x0),Math.max(1,y1-y0),col)};
  const back=view==='b',side=view==='s';
  if(s===1){const k=mix(SKIN[L.skin],c,.62);f(.1,0,.9,.12,k);f(0,.1,1,.3,k);if(back)f(0,.1,1,.62,k);else if(side)f(0,.1,.3,.55,k);return}
  if(back&&s!==5){f(.1,-.08,.9,.1);f(0,.05,1,s===9?.45:.74);f(.1,.7,.9,.84,d)}
  const cap=(t=.26)=>{f(.1,-.1,.9,.06);f(0,.04,1,t);f(.2,-.04,.6,.05,l);if(side)f(0,.04,.32,.62);else if(!back){f(0,.04,.1,.5);f(.9,.04,1,.5)}};
  if(s===2)cap();
  else if(s===3){cap(.2);if(!back){f(.3,.18,1,.3);f(.3,0,.36,.2,d)}}
  else if(s===4){f(-.05,-.3,1.05,.12);f(-.2,-.15,1.2,.5*(back?1.6:1));f(.1,-.22,.5,-.08,l);if(!back)f(side?.25:.1,.26,side?1.05:.9,.52,SKIN[L.skin]);}
  else if(s===5){const k=mix(SKIN[L.skin],c,.4);f(0,.08,1,.24,k);if(back)f(0,.08,1,.6,k);if(side)f(-.05,-.28,.9,.1);else f(.35,-.32,.65,back?.8:.2);f(.4,-.3,.6,-.16,l)}
  else if(s===6){cap();f(-.1,.1,.12,1.1);if(!side)f(.88,.1,1.1,1.1);else f(-.1,.2,.36,1.1);if(back){f(-.1,.1,1.1,1.1);f(.3,.2,.4,1.05,d);f(.65,.2,.72,1.05,d)}f(-.1,.98,.1,1.1,d)}
  else if(s===7){cap(.2);f(side?0:.32,-.36,side?.36:.68,-.06);f(side?.08:.4,-.3,side?.2:.52,-.2,l)}
  else if(s===8){f(-.06,-.1,1.06,.24);for(let i=0;i<5;i++){f(-.04+i*.22,-.2,.1+i*.22,-.06,i%2?c:l);f(i*.22,.2,.1+i*.22,.32,i%2?d:c)}if(side)f(-.06,.1,.3,.62);else if(!back){f(-.08,.1,.08,.5);f(.92,.1,1.08,.5)}}
  else if(s===9){const k=mix(SKIN[L.skin],c,.5);if(!back){f(0,.14,.12,.46,k);if(side)f(0,.14,.32,.52,k);else f(.88,.14,1,.46,k)}f(.05,-.2,1,.2);f(.2,-.16,.8,-.04,l)}
  else if(s===10){cap(.2);const n=back?[0,.2,.4,.6,.8,.95]:side?[-.05,.12,.26]:[-.1,.04,.86,1];n.forEach((q,i)=>{f(q,.1,q+.1,1.05+(i%2)*.1,i%2?d:c)})}
  else if(s===11){cap(.3);if(!back)for(let i=0;i<5;i++)f(.06+i*.18,.26,.18+i*.18,.36+(i%2)*.06)}
  else if(s===12){cap(.22);if(side){f(-.3,.1,0,.3);f(-.4,.26,-.14,.85);f(-.36,.8,-.2,.95,d)}else if(back){f(.36,.2,.64,1.2,d);f(.44,.24,.54,1.1,l)}else f(1,.1,1.2,.5)}
  else if(s===13){cap(.18);for(let i=0;i<5;i++)f(.02+i*.2,-.28+(i%2)*.08,.14+i*.2,.04,i%2?d:c)}
}
function drawHead(B,L,x,y,w,h,view,big){
  const s=SKIN[L.skin],sd=dark(s,.2),ink=dark(HAIRC[L.hairC],.35),k=big?2:1;
  B.r(x+k,y,w-2*k,h,s);B.r(x,y+k,w,h-2*k,s);B.r(x+k,y+h-k,w-2*k,k,sd);
  if(view!=='b'){
    if(view==='s')B.r(x+Math.round(w*.18),y+Math.round(h*.5),k,2*k,sd);else{B.r(x-k,y+Math.round(h*.45),k,2*k,s);B.r(x+w,y+Math.round(h*.45),k,2*k,sd)}
    const o=view==='s'?Math.round(w*.18):0,ey=y+Math.round(h*.5),e1=x+Math.round(w*.2)+o,e2=x+Math.round(w*.62)+o,mx=x+Math.round(w*.4)+o,my=y+Math.round(h*.8),mc=dark(s,.55);
    if(L.beard===1)B.r(x+o/2+k,y+Math.round(h*.74),w-2*k-o/2,Math.round(h*.26),mix(s,ink,.28));
    if(L.beard===4){B.r(x+(o?k*2:0),y+Math.round(h*.66),w-(o?k*2:0),Math.round(h*.24),ink);B.r(x+k,y+Math.round(h*.88),w-2*k,Math.round(h*.18),ink)}
    if(L.beard===3)B.r(mx-k/2,my+k,Math.round(w*.26)+k,Math.round(h*.18)+k,ink);
    if(big){
      const ec=EYEC[L.eyeC],E=(q,m)=>{const t=L.eyes;B.r(q,ey,4,t===1?4:t===2||t===4?2:3,'#ffffff');B.r(q+(m?1:1),ey,2,t===1?4:t===2||t===4?2:3,ec);B.p(q+1,ey,'#ffffff');B.r(q,ey-1,4,1,dark(s,.6));if(t===3)B.r(m?q:q+3,ey,1,1,dark(s,.6));if(t===4)B.r(q,ey,4,1,sd);
        const by=ey-(t===1?4:3),b=L.brow;if(b===2){B.r(m?q:q+2,by+1,2,1,ink);B.r(m?q+2:q,by+(m?0:0),2,1,ink);if(m)B.r(q,by+1,2,1,ink)}else B.r(q,by,4,b===1?2:1,ink);if(b===3&&m)B.p(q+2,by,s)};
      E(e1,0);E(e2,1);B.r(mx+1,ey+3,2,2,sd);
      if(L.beard===2||L.beard===4)B.r(mx-1,my-2,6,1,ink);
      const m=L.mouth;if(m===0)B.r(mx,my,4,1,mc);if(m===1){B.r(mx,my,4,1,mc);B.p(mx-1,my-1,mc);B.p(mx+4,my-1,mc)}if(m===2){B.r(mx-1,my-1,6,1,mc);B.r(mx,my,4,1,'#ffffff');B.r(mx,my+1,4,1,mc)}if(m===3)B.r(mx-1,my,6,1,mc);if(m===4){B.r(mx,my-1,4,1,mc);B.p(mx-1,my,mc);B.p(mx+4,my,mc)}
    }else{
      const t=L.eyes,ec=dark(EYEC[L.eyeC],.35);[e1,e2].forEach((q,i)=>{B.r(q,ey-(t===1?1:0),1,t===2||t===4?1:2,ec);B.p(q+1,ey,'#ffffff');if(L.brow)B.r(q,ey-2,2,1,ink)});
      if(L.beard===2)B.r(mx-1,my-1,4,1,ink);B.r(mx,my,L.mouth===2?3:2,1,L.mouth===2?'#ffffff':mc);
    }
  }
  drawHair(B,L,x,y,w,h,view);
  if(L.acc===1)B.r(x,y+Math.round(h*.24),w,k,'#ff4b3e');
  if(L.acc===2&&view!=='b'){const o=view==='s'?Math.round(w*.18):0,ey=y+Math.round(h*.48);B.r(x+o,ey,w-o,1,'#1c1428');[.16,.58].forEach(q=>{const a=x+Math.round(w*q)+o,g=big?6:3;B.r(a,ey,g,1,'#1c1428');B.r(a,ey+(big?4:2),g,1,'#1c1428')})}
  if(L.acc===3&&view!=='b')B.r(view==='s'?x+Math.round(w*.18):x-k,y+Math.round(h*.68),k,k,'#ffe26a');
}
function shirtPix(K,i,j,w,h,arm){const p=K.pat;if(p==='sleeves')return arm?K.c2:K.c1;if(arm)return K.c1;if(p==='stripes')return Math.floor(i/(w/8))%4<2?K.c1:K.c2;if(p==='hoops')return Math.floor(j/(h/8))%4<2?K.c1:K.c2;if(p==='half')return i<w/2?K.c1:K.c2;if(p==='sash')return Math.abs(i/w-j/h)<.17?K.c2:K.c1;return K.c1}
// ---------- แอนิเมชันลูกกลางอากาศ ----------
// ท่า: [เท้าหน้า [x,y] จากสะโพก, เท้าหลัง [x,y], แขน, ย่อตัวกี่พิกเซล] ยืนตรง = [0,7] ภาพด้านข้าง
const AIRP={
a_crouch:[[3,4],[-3,4],'jump',3],a_arch:[[-5,5],[-7,3],'up',0],a_nod:[[5,5],[2,7],'jump',0],a_land:[[2,5],[-4,5],'jump',2],
v_wind:[[-8,3],[0,7],'jump',0],v_hit:[[10,1],[-2,7],'jump',0],v_follow:[[9,-3],[-2,7],'jump',0],v_back:[[4,6],[-1,7],'',0],
b_spring:[[-4,6],[4,4],'up',0],b_tuck:[[4,3],[9,1],'jump',0],b_kick:[[10,-1],[-2,7],'jump',0],b_scissor:[[1,7],[9,2],'jump',0],b_fall:[[4,6],[-3,6],'jump',0]};
// ภาพ ณ สัดส่วนเวลา u (0 = จังหวะบอลออก, 1 = จบท่า): ท่า, ยกตัว y, หมุน r (ลบ = เอนหลัง)
function airFx(act,u){
  const k=(L)=>{for(const[t,pose,y,r]of L)if(u<t)return{pose,y,r};const q=L[L.length-1];return{pose:q[1],y:q[2],r:q[3]}};
  if(act==='header')return k([[.14,'a_nod',11,.12],[.36,'a_nod',12,.42],[.56,'a_nod',8,.3],[.76,'a_land',3,.12],[1,'a_crouch',0,0]]);
  if(act==='volley')return k([[.3,'v_hit',3,-.3],[.62,'v_follow',4,-.42],[.84,'v_back',1,-.14],[1,'v_back',0,0]]);
  return k([[.2,'b_kick',19,-2.15],[.38,'b_scissor',18,-2.35],[.58,'b_scissor',14,-2],[.8,'b_fall',7,-1.75],[1,'b_fall',1,-1.57]])}
// ท่าง้างก่อนโดนบอล left = วินาทีที่เหลือโดยประมาณ
const windFx=(kind,left)=>kind==='bicycle'?left>.16?{pose:'a_crouch',y:0,r:-.1}:left>.07?{pose:'b_spring',y:7,r:-.55}:{pose:'b_tuck',y:14,r:-1.35}:kind==='volley'?{pose:'v_wind',y:0,r:left>.1?.08:.18}:left>.14?{pose:'a_crouch',y:0,r:.05}:{pose:'a_arch',y:left>.06?6:10,r:-.24};
const SW=24,SH=34;
// ภาพเต็มตัว: view s=ข้าง f=หน้า b=หลัง ; pose idle run0-3 kick cheer throw slide dive
function bodySprite(L,K,view,pose,gk,cap){
  const air=AIRP[pose],am=pose.startsWith('c_')?pose.slice(2):air?air[2]:'',knee=am==='knee',B=new Buf(SW,SH),s=SKIN[L.skin],sd=dark(s,.2),run=pose.startsWith('run')?+pose[3]:-1,bob=run===1||run===3?-1:0,oy=3+bob+(knee?5:0)+(am==='sad'?1:0)+(air?air[3]:0),cx=7;
  let a=[0,0],b=[0,0];// ขยับขา (dx,ยก)
  if(view==='s'){if(run===0){a=[3,0];b=[-3,1]}if(run===1){a=[1,0];b=[-1,2]}if(run===2){a=[-3,1];b=[3,0]}if(run===3){a=[-1,2];b=[1,0]}if(pose==='kick'){a=[5,3];b=[-1,0]}}
  else{if(run===0)a=[0,2];if(run===2)b=[0,2];if(pose==='kick')a=[0,3]}
  const leg=(x,m,shade)=>{const y=oy+22-m[1];B.r(x+Math.round(m[0]/2),y,3,3,shade?sd:s);const sy=L.sock?y+4:y+2;B.r(x+m[0],y+2,3,3,shade?sd:s);B.r(x+m[0],sy,3,L.sock?1:3,shade?dark(K.sock,.2):K.sock);B.r(x+m[0],y+5,view==='s'?4:3,2,shade?dark(L.boot,.25):L.boot)};
  // ขาเหยียดเป็นเส้นจากสะโพกถึงเท้า ใช้กับท่ากลางอากาศ
  const limb=(x,f,shade)=>{const y=oy+20,D=c=>shade?dark(c,.22):c,n=8;for(let i=0;i<=n;i++){const u=i/n;B.r(x+f[0]*u-1,y+f[1]*u,3,3,D(u<.25?K.short:u<(L.sock?.75:.55)?s:K.sock))}B.r(x+f[0]-1+(f[0]>5?1:0),y+f[1]+(f[0]>5?0:1),3,3,D(L.boot))};
  if(am==='danceA')a=[0,2];if(am==='danceB')b=[0,2];if(am==='jump'||am==='punch'){a=[0,2];b=[0,1]}
  if(knee){for(const x of[cx+1,cx+6]){B.r(x,oy+22,3,2,s);B.r(x-(view==='s'?4:0),oy+23,view==='s'?5:3,1,K.sock)}}else if(air){limb(cx+4,air[1],1);limb(cx+5,air[0],0)}else{leg(cx+5,b,1);leg(cx+1,a,0)}
  B.r(cx+1,oy+19,8,3,K.short);B.r(cx+1,oy+21,8,1,dark(K.short,.18));if(pose==='kick'&&view==='s')B.r(cx+6,oy+20,4,3,K.short);
  const up=pose==='cheer'||pose==='throw',arm=(x,side)=>{const c=shirtPix(K,0,0,8,8,1),g=gk||L.acc===5;const sw=run<0?0:(run<2?1:-1)*side;
    const hi=up||am==='up'||am==='heart'||(am==='punch'&&side<0)||(am==='danceA'&&side<0)||(am==='danceB'&&side>0),wd=am==='wide'||knee||am==='jump';
    if(wd){const l=side>0;B.r(l?x-1:x,oy+12,3,2,c);B.r(l?x-5:x+3,oy+12,4,2,L.sleeve?c:s);B.r(l?x-6:x+7,oy+12,1,2,g?'#f2f2f2':s);return}
    if((am==='lip'&&side<0)||am==='cross'||(am==='shake'&&side<0)){B.r(x,oy+12,2,3,c);return}
    if(hi){B.r(x,oy+7,2,6,L.sleeve?c:s);B.r(x,oy+11,2,2,c);B.r(x,oy+5,2,2,g?'#f2f2f2':s);return}
    B.r(x+(view==='s'?sw:0),oy+12,2,3,c);B.r(x+(view==='s'?sw*2:0),oy+15,2,3,L.sleeve?c:s);B.r(x+(view==='s'?sw*2:0),oy+18,2,1,g?'#f2f2f2':s);
    if(L.acc===4&&side>0)B.r(x+(view==='s'?sw:0),oy+13,2,1,'#ffe26a');
    if(cap)B.r(x+(view==='s'?sw:0),oy+13,2,2,colorDist(K.c1,'#ffd23c')<120?'#1f3f9e':'#ffd23c')}; // ปลอกแขนกัปตัน
  arm(cx+9,-1);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){let c=shirtPix(K,i,j,8,8);if(i>5||j===7)c=dark(c,.14);B.p(cx+1+i,oy+12+j,c)}
  arm(cx-1,1);
  B.r(cx+4,oy+11,2,1,sd);
  if(view==='b')B.r(cx+4,oy+14,2,4,colorDist(K.c1,'#ffffff')<150?'#1c1428':'#ffffff');
  drawHead(B,L,cx,oy+1+(am==='sad'?4:0),10,10,view,false);
  // แขนที่อยู่หน้าลำตัว
  if(am==='lip'){B.r(cx+8,oy+12,2,2,s);B.r(cx+7,oy+10,2,2,s);B.r(cx+5,oy+8,1,3,s)}
  if(am==='cross'){B.r(cx,oy+14,10,1,sd);B.r(cx,oy+15,10,2,L.sleeve?dark(K.c1,.2):s);B.r(cx+2,oy+14,2,1,s);B.r(cx+7,oy+14,2,1,s)}
  if(am==='shake')B.r(cx+7,oy+14,6,2,L.sleeve?K.c1:s);
  B.outline();
  return(pose==='slide'||pose==='dive'?B.rot():B).canvas();
}
function portrait(L,K){
  const B=new Buf(40,40),s=SKIN[L.skin];
  for(let j=0;j<9;j++){const e=j<2?4-j*2:0;for(let i=e;i<32-e;i++){const arm=i<5||i>26;let c=shirtPix(K,i-5,j,22,18,arm);if(i>25)c=dark(c,.15);B.p(4+i,31+j,c)}}
  B.r(16,27,8,5,dark(s,.18));B.r(14,31,12,1,dark(K.c1,.3));
  drawHead(B,L,11,9,18,20,'f',true);B.outline();return B.canvas();
}
// ท่าดีใจ k ณ เวลา t วินาที: {pose, v มุมมอง, x,y เลื่อนเป็นพิกเซล, r หมุน, flip, heart}
function cheerFx(k,t){
  const hop=(T,h)=>Math.round(Math.abs(Math.sin(Math.PI*t/T))*h),f=n=>Math.floor(t*n);
  switch(k){
    case 1:return{pose:'c_knee',v:'s',x:Math.round((1-Math.exp(-t*3))*22),fwd:1};
    case 2:{const q=t%1.15,u=Math.min(1,q/.75);return u<1?{pose:'idle',v:'s',y:Math.round(Math.sin(Math.PI*u)*20),r:u*6.283}:{pose:'c_up',v:'f'}}
    case 3:return{pose:'c_wide',v:'f',x:Math.round(Math.sin(t*3.4)*13),y:f(7)%2,r:Math.cos(t*3.4)*.22};
    case 4:return{pose:t%.7<.55?'c_punch':'idle',v:'f',y:hop(.7,11)};
    case 5:{const q=t%1.3;if(q>.62)return{pose:'c_wide',v:'b'};const v=['s','b','s','f'][Math.floor(q/.155)%4];return{pose:'c_jump',v,flip:q>.31&&v==='s',y:Math.round(Math.sin(Math.PI*q/.62)*15)}}
    case 6:return{pose:f(4)%2?'c_danceA':'c_danceB',v:'f',x:f(4)%2?2:-2,y:f(8)%2};
    case 7:return{pose:'c_lip',v:'f'};
    case 8:return{pose:'c_heart',v:'f',y:f(3)%2,heart:1};
    case 9:return{pose:'c_cross',v:'f',y:f(2)%4===1?1:0};
    default:return{pose:f(4)%3?'c_up':'c_wide',v:'f',y:hop(.5,6)}}}
const HEARTP=['0110110','1111111','1111111','0111110','0011100','0001000'];
function heartAt(g,x,y){for(const[c,d]of[['#1c1428',1],['#ff4b3e',0]])HEARTP.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='1'){g.fillStyle=c;g.fillRect(x-3+i-d,y+j-d,1+d*2,1+d*2)}}))}
// วาดตัวละครในท่าดีใจ จุดยืนอยู่ที่ (x,y)
function drawCheer(g,img,c,x,y,dir=1){
  g.save();g.translate(x+(c.x||0)*(c.fwd?dir:1),y-(c.y||0)-15);if(c.v==='s'&&dir<0)g.scale(-1,1);if(c.flip)g.scale(-1,1);if(c.r)g.rotate(c.r);g.drawImage(img,-12,-16);g.restore();
  if(c.heart)heartAt(g,x,y-40-(c.y||0))}
// ธงชาติแบบพิกเซล 18x12
const flagCache=new Map(),flagURL=code=>{let u=flagCache.get(code);if(!u)flagCache.set(code,u=flagCv(code).toDataURL());return u};
function flagCv(code){
  const B=new Buf(18,12),[k,l]=natRow(code)[5].split(':'),c=(l||'').split(',');
  if(k==='h')for(let y=0;y<12;y++)B.r(0,y,18,1,c[Math.floor(y*c.length/12)]);
  else if(k==='v')for(let x=0;x<18;x++)B.r(x,0,1,12,c[Math.floor(x*c.length/18)]);
  else if(k==='cross'){B.r(0,0,18,12,c[0]);B.r(8,0,2,12,c[1]);B.r(0,5,18,2,c[1])}
  else if(k==='bar'){B.r(0,0,18,12,c[0]);B.r(4,4,10,1,c[1]);B.r(6,3,6,1,c[1]);B.r(4,7,9,1,c[1]);B.r(4,8,1,1,c[1])}
  else if(k==='canton'){for(let y=0;y<12;y++)B.r(0,y,18,1,y%2?c[1]:c[0]);B.r(0,0,9,6,c[2]);B.r(3,2,3,2,c[3]);if(c[0]===c[1]){B.p(13,3,c[3]);B.p(15,5,c[3]);B.p(12,7,c[3]);B.p(14,9,c[3]);B.r(4,8,2,2,c[3])}}
  else if(k==='star'){B.r(0,0,18,12,c[0]);B.r(8,3,2,6,c[1]);B.r(6,5,6,1,c[1]);B.p(7,8,c[1]);B.p(10,8,c[1])}
  else if(k==='br'){B.r(0,0,18,12,'#2f9e44');for(let i=0;i<5;i++)B.r(8-i*1.5|0,1+i,2+i*3,1,'#ffd23c'),B.r(8-i*1.5|0,10-i,2+i*3,1,'#ffd23c');B.r(7,4,4,4,'#1f3f9e');B.r(7,5,4,1,'#ffffff')}
  else{B.r(0,0,18,12,'#ffffff');const f=k==='kr'?['#d92b2b','#1f3f9e']:[c[1],c[1]];if(k==='dot')B.r(0,0,18,12,c[0]);B.r(7,3,4,3,f[0]);B.r(6,4,6,2,f[0]);B.r(6,6,6,2,f[1]);B.r(7,8,4,1,f[1]);if(k==='kr')for(const[x,y]of[[2,2],[14,2],[2,8],[14,8]])B.r(x,y,2,2,'#1c1428')}
  return B.canvas()}
const portraitCache=new Map();
function portraitURL(p,kit){const L=lookOf(p),K=kit||L.shirt,k=JSON.stringify([L,K]);let u=portraitCache.get(k);if(!u){u=portrait(L,K).toDataURL();if(portraitCache.size>400)portraitCache.clear();portraitCache.set(k,u)}return u}
const bodyURL=(L,K,view='f',pose='idle',gk)=>bodySprite(L,K,view,pose,gk).toDataURL();
const badgeURL=t=>badgeCv(t).toDataURL();
function badgeCv(t){const B=new Buf(18,20),a=t.kit.c1,b=t.kit.c2===a?'#ffffff':t.kit.c2,n=t.badge||0;
  for(let y=0;y<18;y++){const w=n%3===1?(y<3||y>14?5+Math.min(y,17-y):8):n%3===2?Math.min(8,2+y*1.2,18-y+1):y<9?8:8-(y-9);for(let x=-w;x<w;x++){let c=x<0?a:dark(a,.14);if(Math.abs(x+.5)>w-2)c=b;B.p(9+x,1+y,c)}}
  const m=n%6;if(m===0){B.r(6,7,6,4,b);B.r(7,6,4,6,b);B.r(8,8,2,2,a)}else if(m===1){B.r(8,4,2,9,b);B.r(5,7,8,2,b)}else if(m===2){B.r(5,6,8,2,b);B.r(5,10,8,2,b)}else if(m===3){for(let i=0;i<5;i++)B.r(8-i,4+i,2+i*2,1,b);B.r(6,9,6,3,b)}else if(m===4){B.r(5,5,2,5,b);B.r(8,4,2,6,b);B.r(11,5,2,5,b);B.r(5,10,8,2,b)}else{for(let i=0;i<8;i++)B.r(5+i,12-i,2,2,b)}
  return B.outline().canvas()}
