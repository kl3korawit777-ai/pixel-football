// อัตราส่งสำเร็จของคนที่ผู้เล่นบังคับ จากสถานการณ์จริงกลางนัด: node test/pass.js [จำนวนนัด] [โฟลเดอร์เกม]
// ทิศที่กดเพี้ยนแบบคน (sd 14 องศา) แตะ = แรงอัตโนมัติ, ค้าง = ปล่อยหลอดคลาดจากขีดพอดี sd 0.12
const n=+process.argv[2]||6,X=require((process.argv[3]||'..')+'/test/load')(['data.js','sprites.js','match.js','ai.js'],'Match,baseTeams,dist');
const T=X.baseTeams(),R=Math.random,g=()=>(R()+R()+R()-1.5)/.5,I=o=>({mx:0,my:0,sprint:false,shoot:false,pass:false,thru:false,passH:false,thruH:false,sw:false,...o});
const S={};for(const k of['tap','hold','thru','far','wild','loft'])for(const pas of[60,85])S[k+pas]={n:0,ok:0,to:0,foe:0,out:0};
for(let i=0;i<n;i++){const m=new X.Match({teams:JSON.parse(JSON.stringify([T[5],T[6]])),human:0,lock:'-',mins:6,diff:()=>1});let wait=1,c=0;
  while(!m.over){m.lock='-';m.ctrl=null;m.step(1/60,null);const p=m.b.owner;if(m.phase!=='play'||!p||p.t||p.gk||(wait-=1/60)>0||p.hold>0)continue;
    const kind=['tap','hold','thru','far','wild'][c%5],pas=c%10<5?60:85,s=S[kind+pas];const F=kind==='far'?m.mates(p).filter(x=>!x.gk&&X.dist(x,p)>22&&X.dist(x,p)<40&&m.passScore(p,x)).sort((x,y)=>m.passScore(p,y).v-m.passScore(p,x).v)[0]:0;if(kind==='far'&&!F){c++;continue}const q=F||m.bestPass(p).p,a=Math.atan2(q.y-p.y,q.x-p.x)+g()*.24,d={mx:Math.cos(a),my:Math.sin(a)},old=p.st;
    if(kind==='thru'&&q.slot[1]<.4)continue;c++;p.st={...old,pas};m.ctrl=p;m.lock=p.ref.id;p.got=-1;p.act='';let r=null;
    if(kind==='hold'||kind==='wild'){m.step(1/60,I({...d,pass:true,passH:true}));if(m.aim){const e=g()*(kind==='wild'?.24:.12);for(let k=0;k<75&&m.b.owner===p&&m.phase==='play';k++){m.step(1/60,I({...d,passH:true}));const v=m.preview();if(v&&v.bar>=Math.max(.03,Math.min(.99,v.best+e)))break}if(m.b.owner===p)m.step(1/60,I(d))}}
    else{m.step(1/60,I({...d,[kind==='thru'?'thru':'pass']:true}));for(let k=0;k<15&&m.aim&&m.b.owner===p&&m.phase==='play';k++)m.step(1/60,I(d))}
    if(m.b.from!==p||m.b.kind!=='pass'){p.st=old;wait=1;continue} // โดนแย่งก่อนปล่อย
    const to=m.b.to,L=m.b.vz>1?S['loft'+pas]:null;p.st=old;let k=0;while(!m.b.owner&&m.phase==='play'&&k++<400)m.step(1/60,I());
    const o=m.b.owner;s.n++;if(o&&o.t===0){s.ok++;if(o===to)s.to++}else if(o)s.foe++;else s.out++;if(L){L.n++;if(o&&o.t===0){L.ok++;if(o===to)L.to++}else if(o)L.foe++;else L.out++}wait=.25}}
let low=1;for(const k in S){const s=S[k],r=s.ok/s.n;if(k==='tap60'||k==='hold60')low=Math.min(low,r);console.log(k,'สำเร็จ',(r*100).toFixed(0)+'%','ถึงคนที่เล็ง',(s.to/s.n*100).toFixed(0)+'%','เสียบอล',(s.foe/s.n*100).toFixed(0)+'%','ออก',(s.out/s.n*100).toFixed(0)+'%','n',s.n)}
if(!process.argv[3]&&low<.75){console.log('ต่ำผิดปกติ (เป้าเฉลี่ย 85%)');process.exit(1)}
