// บอทกดปุ่มแทนคน: ตรวจว่าไม่พัง ไม่ค้าง และความยากมีผลกลางนัด
const X=require('./load')(['data.js','sprites.js','match.js','ai.js'],'Match,baseTeams,DIFF');
const [mode,diff,n]=[process.argv[2],+process.argv[3],+process.argv[4]||8];const T=X.baseTeams();const R=Math.random;
let gf=0,ga=0,g=0,sh=0,pa=0,pc=0,tk=0,w=0,red=0,maxSet=0,rate=0;
for(let i=0;i<n;i++){const side=i%2,ts=side?[T[6],T[5]]:[T[5],T[6]];let D=diff;const me=T[5].xi[[9,10,3,0][i%4]];
 const m=new X.Match({teams:ts,human:side,lock:mode==='lock'?me:null,mins:4,diff:()=>D,on:(k)=>{if(k==='sentoff'){red++;m.runOut()}}});
 const I={mx:0,my:0,sprint:false,shoot:false,pass:false,thru:false,sw:false};let hold=0,set=0,steps=0;
 while(!m.over){if(++steps>60*60*12)throw Error('stuck '+m.phase);I.pass=I.thru=I.sw=false;const p=m.ctrl;
  if(steps%12===0&&p){const b=m.b,own=b.owner===p,gx=m.goalX(p.t);let tx=own?gx:b.x,ty=own?34:b.y;const L=Math.hypot(tx-p.x,ty-p.y)||1;I.mx=(tx-p.x)/L;I.my=(ty-p.y)/L;I.sprint=p.sta>.4;const dg=Math.abs(gx-p.x);
   if(own&&!hold){const dirTo=(x,y)=>{const l=Math.hypot(x-p.x,y-p.y)||1;I.mx=(x-p.x)/l;I.my=(y-p.y)/l};const q=m.bestPass(p),pr=m.near(p);
     if(m.xg(p)>.22){hold=18;I.mx=m.dir[p.t]*.6;I.my=R()<.5?-.8:.8}
     else if(q.v>(pr<1.8?1:pr<4?2.2:3)){dirTo(q.p.x,q.p.y);R()<.8?I.pass=true:I.thru=true}
     else{let bv=-99;const G=Math.atan2(34-p.y,gx-p.x);for(let k=-4;k<=4;k++){const a=G+k*.38,x=p.x+Math.cos(a)*6,y=p.y+Math.sin(a)*6;let v=-Math.abs(k)*.42;if(y<2||y>66||x<1||x>104)v-=5;for(const e of m.pl)if(e.t!==p.t){const d=Math.hypot(e.x-p.x-Math.cos(a)*3.5,e.y-p.y-Math.sin(a)*3.5);if(d<4.5)v-=(4.5-d)*.8}if(v>bv){bv=v;I.mx=Math.cos(a);I.my=Math.sin(a)}}}}
   else if(b.owner&&b.owner.t!==p.t&&Math.hypot(b.x-p.x,b.y-p.y)<1.7){if(R()<.15)I.thru=true;I.sprint=true}else if(b.owner&&b.owner!==p&&R()<.1)I.pass=true;if(m.phase==='set'&&R()<.4)I.pass=true;if(R()<.01)I.sw=true}
  I.shoot=hold>0;if(hold>0)hold--;
  const ph=m.phase;m.step(1/60,I);if(m.phase==='set'){set+=1/60;maxSet=Math.max(maxSet,set)}else set=0;
  for(const q of m.pl)if(!isFinite(q.x+q.y))throw Error('nan');if(!isFinite(m.b.x+m.b.z))throw Error('nan ball');
  if(D!==diff&&m.ai(m.pl.find(q=>q.t!==side))!==X.DIFF[D])throw Error('diff')}
 gf+=m.score[side];ga+=m.score[1-side];w+=m.score[side]>m.score[1-side];const e=m.all.filter(q=>q.t===side&&(mode!=='lock'||q.ref.id===me));for(const q of e){g+=q.s.g;sh+=q.s.sh;pa+=q.s.pa;pc+=q.s.pc;tk+=q.s.tk}rate+=e[0].s.rate}
console.log(mode,X.DIFF[diff].name,JSON.stringify({gf:gf/n,ga:ga/n,win:w/n,g:g/n,sh:sh/n,pa:pa/n,pc:pc/n,tk:tk/n,red,maxSet:+maxSet.toFixed(1),rate:+(rate/n).toFixed(2)}));
