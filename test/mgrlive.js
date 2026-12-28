// นัดที่ดูข้างสนามเทียบกับการจำลองผล และคำสั่งข้างสนาม   node test/mgrlive.js [นัด]
const A=require('assert'),{X,mk}=require('./mgr'),{Mgr,Car}=X,N=+process.argv[2]||16,r={ลุ้น:[0,0,0,0],จำลอง:[0,0,0,0]},add=(k,a,b)=>{const x=r[k];x[0]+=a;x[1]+=b;x[2]+=a>b?1:0;x[3]++};
for(let i=0;i<N;i++){const C=mk('TH',[3,8,13,18][i%4]),n=Car.next(C),l=Mgr.lineup(C),s=n.home?0:1,b=X.clone(n.opp),m=new X.Match({teams:s?[b,l.t]:[l.t,b],mins:3,boss:s,on(){}}),xi=l.t.xi.slice();
  const orders=['atk','def','press','bal'];let subbed=0,sw=0;while(!m.over){m.step(1/30,null);const q=Math.floor(m.clock/20);if(m.ment[s]!==orders[(q+i)%4])m.setMent(s,orders[(q+i)%4]);
    if(m.clock>30&&!sw){const L=m.pl.filter(p=>p.t===s&&!p.gk);const a=L[1],z=L[5],sa=a.slot;A(m.swapPos(a,z));A.equal(z.slot,sa);sw=1}
    if(m.half===2&&!m.talked){const x=m.teamTalk(s,['calm','push','praise','angry'][i%4]);A(x.length>5);A.equal(m.teamTalk(s,'calm'),'')}
    if(m.clock<59&&!m.all.some(p=>p.t===s&&p.inj===2))A.equal(m.subs[s],0,'ห้ามเปลี่ยนตัวเอง')}
  A(m.log.filter(x=>x.k==='sub'&&x.t===s).length<=m.all.filter(p=>p.t===s&&p.inj===2).length,'เปลี่ยนตัวเฉพาะคนเจ็บ');A.equal(m.style[s],m.base[s]);
  const R=Mgr.fromMatch(C,m,s);add('ลุ้น',R.gf,R.ga);A(R.pl.length>=11&&R.pl.every(p=>C.sq[p.id]&&Number.isFinite(p.rate)));Mgr.finish(C,R);A.equal(C.week,2);
  for(let j=0;j<40;j++){const q=Mgr.sim(C,l.t,b,n.home?1:-1);add('จำลอง',q.gf,q.ga)}}
for(const k in r)console.log(k,'ได้',(r[k][0]/r[k][3]).toFixed(2),'เสีย',(r[k][1]/r[k][3]).toFixed(2),'ชนะ',(r[k][2]/r[k][3]*100).toFixed(0)+'%','n='+r[k][3]);
