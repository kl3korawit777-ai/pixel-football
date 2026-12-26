// แนวรับที่ 2: กดค้างแล้วเพื่อนเข้าบีบและแย่งได้มากขึ้น ปล่อยแล้วกลับ ไม่กลายเป็นยิง
const assert=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js'],'Match,baseTeams,dist');
const T=X.baseTeams(),I=o=>({mx:0,my:0,sprint:false,shoot:false,pass:false,thru:false,passH:false,thruH:false,sw:false,...o});
const mk=(i,lock)=>{const m=new X.Match({teams:JSON.parse(JSON.stringify([T[5],T[6]])),human:0,lock:lock?T[5].xi[1+i%10]:null,mins:6,diff:()=>1});for(let k=0;k<900&&m.phase!=='play';k++)m.step(1/60,I());return m};
// แบ่งเป็น 4 โปรเซสให้เสร็จเร็ว: จำนวนนัดเท่าเดิม
const part=(hold,from,to)=>{let win=0,near=0,n=0;
  for(let i=from;i<to;i++){const m=mk(i,i%2),o=m.pl.find(q=>q.t===1&&q.i===5+i%5);for(let k=0;k<120&&m.phase==='play';k++)m.step(1/60,I());if(m.phase!=='play')continue;m.b.shot=m.b.to=null;m.gain(o);m.b.x=o.x;m.b.y=o.y;n++;let d=99,s=null,sw=0,st=0,ow=null;
    for(let k=0;k<240&&m.phase==='play';k++){m.step(1/60,I({shoot:hold}));if(hold&&m.sec){if(s&&s!==m.sec&&s!==m.ctrl&&s.act!=='down')sw++;if(m.b.owner&&m.b.owner!==ow){ow=m.b.owner;sw--}if(!s)st=m.sec.sta;s=m.sec;assert(s.t===0&&!s.gk&&s!==m.ctrl)}if(!hold)assert(!m.sec);if(m.b.owner&&m.b.owner.t===0){win++;break}if(m.b.owner)for(const q of m.pl)if(q.t===0&&q!==m.ctrl&&!q.gk)d=Math.min(d,X.dist(q,m.b.owner));if(!isFinite(m.b.x))throw Error('nan')}
    assert(sw<=0,'switches '+sw);near+=Math.min(d,30);if(m.b.owner&&m.b.owner.t===0){assert(m.charge===0);const kid=m.b.kid,c=m.ctrl;m.step(1/60,I({shoot:hold}));assert(!m.sec,'released on possession');m.step(1/60,I());assert(m.b.kid===kid||m.b.owner!==c&&m.b.from!==c,'no accidental shot')}
    m.step(1/60,I());assert(!m.sec,'release')}
  return{win,near,n}};
const main=async()=>{const run=(h,a,b)=>new Promise((ok,no)=>require('child_process').execFile(process.execPath,[__filename,h?1:0,a,b],(e,o,x)=>e?no(Error(x)):ok(JSON.parse(o)))),res={};
  const A=await Promise.all([[0,0,600],[0,600,1200],[1,0,600],[1,600,1200]].map(a=>run(...a)));
  for(const hold of[false,true]){const[a,b]=A.slice(hold?2:0),win=a.win+b.win,near=a.near+b.near,n=a.n+b.n;res[hold]={win:win/n};console.log(hold?'กดค้าง':'ไม่กด',`ได้บอลใน 4 วิ ${(win/n*100).toFixed(0)}%`,'ใกล้สุดเฉลี่ย',(near/n).toFixed(1),'n',n)}
  assert(res.true.win>res.false.win+.02);
  const m=mk(0,true),p=m.ctrl,mate=m.pl.find(q=>q.t===0&&q!==p&&!q.gk);m.b.owner=mate;assert(!m.canSecond(p)&&m.canCall(p));console.log('second ok')};
const v=process.argv.slice(2).map(Number);if(v.length)console.log(JSON.stringify(part(!!v[0],v[1],v[2])));else main().catch(e=>{console.error(e);process.exit(1)});
