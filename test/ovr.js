// ตั้ง OVR อิสระ 40-90 ทุกตำแหน่ง และท่าดีใจ
const assert=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Match,Car,POS,STATS,WEIGHT,CHEERS,ovr,ovrAt,fitOvr,buildSt,shapeFx,celOf,randCel,okCel,cheerFx,baseTeams,genPlayer,clamp');
const cp=o=>JSON.parse(JSON.stringify(o)),R=(a,b)=>a+Math.random()*(b-a);
for(const pos in X.POS)for(let o=40;o<=90;o++){
  for(const[h,w,age]of[[178,72,17],[205,110,35],[155,50,16],[195,80,30]]){const st=X.buildSt({pos,h,w,age,nat:'TH'},o);assert.strictEqual(X.ovrAt({st},pos),o,pos+' '+o+' '+h);for(const k in st)assert(st[k]>=5&&st[k]<=99&&Number.isInteger(st[k]))}
  for(let i=0;i<8;i++){const st={};for(const[k]of X.STATS)st[k]=Math.round(R(5,99));const s0=JSON.stringify(st),f=X.fitOvr(st,pos,o);assert.strictEqual(X.ovrAt({st:f},pos),o,'สุ่ม '+pos+' '+o);assert.strictEqual(JSON.stringify(st),s0)}}
{const a=X.buildSt({pos:'ST',h:195,w:92,age:20},75),b=X.buildSt({pos:'ST',h:165,w:60,age:20},75);assert(a.phy>b.phy&&a.pac<b.pac)}
for(const pos of['ST','GK','CB']){const C=X.Car.create(X.baseTeams(),'t14',{...X.genPlayer(pos,60),age:18,st:X.buildSt({pos,h:178,w:72,age:18},90)}),p=X.Car.me(C);assert.strictEqual(X.ovr(p),90);assert(p.pot>=92&&p.pot<=98)}
// ท่าดีใจ
assert.strictEqual(X.CHEERS.length,10);
for(const t of X.baseTeams())for(const p of t.players){const c=X.celOf(p);assert(X.okCel(c));assert.deepStrictEqual(cp(c),cp(X.celOf(cp(p))))}
for(const bad of[null,[1,1,2],[1,2],[1,2,99],['1',2,3],{}])assert(X.okCel(X.celOf({id:'a',cel:bad})));
for(let k=0;k<10;k++)for(let t=0;t<9;t+=.03){const c=X.cheerFx(k,t);assert(c.pose&&'sfb'.includes(c.v));for(const v of[c.x,c.y,c.r])assert(v===undefined||(isFinite(v)&&Math.abs(v)<30))}
{const T=X.baseTeams(),seen=new Set();for(let i=0;i<120;i++){const ts=cp([T[5],T[6]]),m=new X.Match({teams:ts,mins:3});m.phase='play';const p=m.pl.find(q=>q.slot[0]==='ST');p.ref.cel=[2,5,8];m.b.last=p;m.b.shot={t:0,p};m.goal(0);assert.strictEqual(p.act,'cheer');assert([2,5,8].includes(p.cel));seen.add(p.cel);
  if(i<20){let joined=0;for(let k=0;k<150&&m.phase==='dead';k++){m.step(1/60,null);joined=Math.max(joined,m.pl.filter(q=>q!==p&&q.act==='cheer').length);assert(m.pl.every(q=>q.t===0||q.act!=='cheer'))}for(let k=0;k<140;k++)m.step(1/60,null);assert(p.act==="cheer","ยังฉลองอยู่ที่ 4.8 วินาที");for(let k=0;k<60&&m.phase==="dead";k++)m.step(1/60,null);assert(m.phase!=='dead');assert(!m.hero&&m.pl.every(q=>q.act!=='cheer'&&!q.fest));i<1&&console.log('เพื่อนร่วมฉลอง',joined)}}
 assert.strictEqual(seen.size,3);
 const m=new X.Match({teams:cp([T[5],T[6]]),mins:3});const d=m.pl.find(q=>q.t===1);m.b.last=d;m.b.shot=null;m.goal(0);assert(m.pl.every(q=>q.act!=='cheer'),'เข้าประตูตัวเองไม่ฉลอง')}
console.log('ovr ok');
