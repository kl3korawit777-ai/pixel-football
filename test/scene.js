// คัตซีน: จบเองตามเวลา ข้ามได้ทุกจังหวะ ไม่แตะสกอร์หรือเวลา และเกมเล่นต่อได้ถูกต้อง
const assert=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','scene.js'],'Match,Scene,SCENES,baseTeams');
const T=X.baseTeams(),cp=o=>JSON.parse(JSON.stringify(o)),D={in:0,sub:0,half:0,end:0,move:0};
const mk=o=>new X.Match({teams:cp([T[5],T[6]]),mins:3,human:0,...o});
const snap=m=>JSON.stringify([m.score,m.clock,m.half,m.dir,m.stat,m.poss,m.log,m.phase,m.r,m.subs,m.pl.map(p=>[p.ref.id,p.sta,p.s])]);
const play=(m,kind,skip,still)=>{const s0=snap(m),s=new X.Scene(m,kind,{still});let n=0;assert(m.scene===s||s.done);
  while(!s.done){if(n/60>=skip){s.end();break}s.tick(1/60);if(++n>60*16)throw Error('ค้าง '+kind);for(const p of m.pl)assert(isFinite(p.x)&&isFinite(p.y)&&p.x>-4&&p.x<109&&p.y>-4&&p.y<72,kind+' หลุดสนาม '+p.x+','+p.y)}
  assert.strictEqual(snap(m),s0,kind+' แก้ข้อมูลนัด');assert(!m.scene&&m.pl.every(p=>!p.act&&!p.hide&&!p.sad&&!p.go));s.end();return n/60};
const toPlay=m=>{let n=0;while(m.phase!=='play'&&n++<900)m.step(1/60,null);assert.strictEqual(m.phase,'play');for(const p of m.pl)assert(p.x>=-2.5&&p.x<=107.5)};
for(const skip of[99,0,.1,1,3,5,7,9]){
  {const m=mk();play(m,'in',skip);toPlay(m)}
  {const me=T[5].xi[9],m=mk({lock:me,startMin:60,score:[1,0]});play(m,'sub',skip);toPlay(m);assert(m.clock>=60)}
  for(const sc of[[2,0],[0,1],[1,1]]){const m=mk();let halves=0;m.on=k=>{if(k==='half')halves++};let n=0;while(m.half===1&&n++<40000)m.step(1/30,null);m.score=sc.slice();assert.strictEqual(halves,1);play(m,'half',skip);assert.strictEqual(m.dir[0],-1);assert.strictEqual(m.r.t,1);toPlay(m);for(let i=0;i<300;i++)m.step(1/30,null);assert.strictEqual(halves,1);
    m.runOut();m.score=sc.slice();const w=sc[0]===sc[1]?-1:sc[0]>sc[1]?0:1,s=new X.Scene(m,'end',{});let c=[0,0],sh=0,q=0;while(!s.done&&q++<60*4.4){s.tick(1/60)}for(const p of m.pl){if(p.act==='cheer')c[p.t]++;if(p.act==='shake')sh++}if(w<0)assert(sh>=20,'จับมือ '+sh);else assert(c[w]>=9&&!c[1-w],'ฉลอง '+c);s.end();play(m,'end',skip)}}
for(const k in D){const m=mk(k==='sub'?{lock:T[5].xi[9],startMin:60}:{});if(k==='move')m.star=m.pl[9];D[k]=+play(m,k,99).toFixed(1)}
{const m=mk(),t=play(m,'in',99,true);assert(t<5.2);assert.strictEqual(play(mk({lock:T[5].xi[9]}),'sub',99,true),0)}
// ย้ายทีม: ตัวเราเดินออกมาถึงกลางแถวและฉลอง ฝั่งตรงข้ามไม่อยู่ในภาพ
for(const still of[false,true]){const m=mk();m.star=m.pl.find(p=>p.t===0&&p.i===9);const s=new X.Scene(m,'move',{still});let n=0;while(s.step!=='sign'&&n++<900){if(s.card)assert(m.pl.every(p=>p.hide));s.tick(1/60)}s.tick(1/60);assert(Math.abs(m.star.y-17)<.2&&!m.star.hide);assert(still||m.star.act==='cheer');assert(m.pl.filter(p=>!p.hide).length===11&&m.pl.every(p=>p.t===0||p.hide));s.end()}
console.log('วินาทีต่อฉาก',JSON.stringify(D));console.log('scene ok');
