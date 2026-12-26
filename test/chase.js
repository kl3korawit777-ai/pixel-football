// กดทิศเข้าหาคู่แข่งที่ครองบอลหรือบอลหลุด ตัวละครต้องเข้าใกล้จริง ไม่ไหลกลับตำแหน่ง
const X=require('./load')(['data.js','sprites.js','match.js','ai.js'],'Match,baseTeams,dist');
const T=X.baseTeams(),I=o=>({mx:0,my:0,sprint:false,shoot:false,pass:false,thru:false,sw:false,...o});let bad=0;
for(const kind of['owner','loose']){let ok=0,n=0,sum=0;
  for(let i=0;i<400;i++){const side=i%2,me=T[5].xi[1+i%10],m=new X.Match({teams:side?[T[6],T[5]]:[T[5],T[6]],human:side,lock:me,mins:6,diff:()=>i%4});
    while(m.phase!=='play')m.step(1/60,I());const p=m.ctrl,o=m.pl.find(q=>q.t!==side&&q.i===5+i%5),a=Math.random()*6.28,r=4+Math.random()*4.5;
    p.x=30+Math.random()*45;p.y=15+Math.random()*38;p.vx=p.vy=0;const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;
    Object.assign(m.b,{x,y,z:0,vx:0,vy:0,vz:0,owner:null,to:null,shot:null,off:null,from:null});
    for(const q of m.pl)if(q!==p&&q!==o&&X.dist(q,{x,y})<14){q.x=q.x<52?3:102;q.y=2+q.i*6}
    if(kind==='owner'){o.x=x;o.y=y;o.vx=o.vy=0;o.think=9;o.da=a;m.gain(o);o.think=9}else{o.x=3;o.y=3;m.predT=0}
    const tgt=kind==='owner'?o:m.b,d0=X.dist(p,tgt);let min=d0;
    for(let k=0;k<72&&m.phase==='play';k++){if(kind==='owner'?m.b.owner!==o:m.b.owner)break;if(kind==='owner'){o.x=x;o.y=y;o.vx=o.vy=0;o.think=9}const L=X.dist(p,tgt)||1;m.step(1/60,I({mx:(tgt.x-p.x)/L,my:(tgt.y-p.y)/L,sprint:true}));min=Math.min(min,X.dist(p,tgt));if(!isFinite(p.x+p.y))throw Error('nan')}
    n++;sum+=d0-min;if(min<1.6||m.b.owner===p)ok++}
  console.log(kind,`เข้าถึงใน 1.2 วิ ${ok}/${n} เข้าใกล้เฉลี่ย ${(sum/n).toFixed(1)} ม.`);if(ok<n*.75)bad++}
if(bad)process.exit(1);
