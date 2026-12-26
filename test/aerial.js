// ลูกกลางอากาศ
const assert=require('assert');
const X=require('./load')(['data.js','sprites.js','match.js','ai.js'],'Match,baseTeams');const T=X.baseTeams();
const I=o=>({mx:0,my:0,sprint:false,shoot:false,pass:false,thru:false,sw:false,...o});
const mk=st=>{const m=new X.Match({teams:JSON.parse(JSON.stringify([T[4],T[5]])),human:0,lock:T[4].xi[9],mins:14});for(let i=0;i<900&&m.phase!=='play';i++)m.step(1/60,I());const p=m.ctrl;m.taker=null;Object.assign(p.st,st);
  for(const q of m.pl)if(q!==p&&!q.gk){q.x=30;q.y=5+q.i*5}
  p.x=95;p.y=33;p.fx=1;p.fy=0;p.vx=p.vy=0;p.cd=0;p.act='';return{m,p}};
const lob=(m,p,z)=>{const b=m.b,T=.6;Object.assign(b,{owner:null,shot:null,off:null,to:null,from:m.pl.find(q=>q.t===0&&q!==p&&!q.gk),lastT:0,kind:'pass',x:p.x-1,y:p.y-9,z:1,kid:b.kid+1});b.vx=1/T;b.vy=9/T;b.vz=(z-1+4.9*T*T)/T;m.phase='play';m.predT=0};
const run=(z,press,st)=>{const{m,p}=mk(st);lob(m,p,z);let s=null;m.on=(k,d)=>{if(k==='aerial'&&d.p===p)s=d.s};let rdy=false;for(let i=0;i<60;i++){if(!s){p.x=95;p.y=33}m.step(1/60,I({shoot:press&&i>=28&&i<34}));if(m.airReady(p))rdy=true;for(const q of m.pl)assert(isFinite(q.x+q.y));assert(isFinite(m.b.x+m.b.y+m.b.z))}return{s,rdy,sh:p.s.sh}};
const tally=(z,st,n=250)=>{const c={header:0,volley:0,bicycle:0,none:0};for(let i=0;i<n;i++)c[run(z,true,st).s||'none']++;return c};
const lo={sho:60,dri:60,phy:60},hi={sho:90,dri:90,phy:90};
const a=tally(2.2,lo),b=tally(.8,lo),c=tally(1.7,lo),d=tally(1.7,hi);console.log(JSON.stringify({head:a,knee:b,lo:c,hi:d}));
assert(a.header>200);assert(b.volley>200&&!b.header);assert(c.bicycle/250<.09);assert(d.bicycle/250>.14&&d.bicycle/250<.36);
for(let i=0;i<150;i++){const r=run(1+i%10*.15,false,hi);assert(!r.s&&!r.sh,'no press no shot')}
assert(run(1.8,true,hi).rdy);
// อัตราประตูต่อท่า
// แอนิเมชัน: ทุกท่ามีหลายเฟรม ต่อเนื่อง และจบที่พื้น
{const F=require('./load')(['data.js','sprites.js','match.js','ai.js'],'airFx,windFx,AIRP');for(const k of['header','volley','bicycle']){const s=new Set();let y=null;for(let u=0;u<1;u+=.01){const f=F.airFx(k,u);if(!F.AIRP[f.pose]||!isFinite(f.r))throw Error(k);if(y!==null&&Math.abs(f.y-y)>8)throw Error('กระโดดเกิน '+k);y=f.y;s.add(f.pose+f.y)}if(s.size<4||y>1)throw Error('เฟรม '+k);for(const l of[.3,.12,.03])if(!F.AIRP[F.windFx(k,l).pose])throw Error('ง้าง '+k)}}
console.log('aerial ok');
