// สมดุลโหมดผู้จัดการ: โอกาสถูกปลด การเติบโตของนักเตะ และทีมที่ถูกปล่อยปละ   node test/mgrbal.js [จำนวน]
const{X,mk,step,run}=require('./mgr'),{Mgr,Car}=X,N=+process.argv[2]||20,out={};
const O=(k,v)=>(out[k]=out[k]||[]).push(v),avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
for(const df of[0,1,2,3]){Mgr.df=()=>df;for(let i=0;i<N;i++){const C=mk(['TH','EN','JP','BR'][i%4],i%20);C.as.tac=1;let s=0;const o0=new Map(Mgr.team(C).players.map(p=>[p.id,[X.ovr(p),p.age]]));while(C.stage!=='season'&&C.stage!=='jobs'){if(C.stage==='week')run(C);step(C)}O('ปลดปีแรก '+df,C.stage==='jobs'?1:0);O('อันดับ-เป้า '+df,Car.rank(C)-C.bd.tgt);O('รายได้/จ่าย '+df,C.sum?C.sum.inc/C.sum.exp:1);O('ค่าเหนื่อย/รายได้มาตรฐาน '+df,Mgr.bill(C)/Mgr.R(C));
  if(df===1&&C.sum)for(const p of Mgr.team(C).players){const q=o0.get(p.id);if(q)O('OVR เปลี่ยน อายุ '+(q[1]<=20?'<=20':q[1]<=24?'21-24':q[1]<=29?'25-29':'30+'),X.ovr(p)-q[0])}}}
// ปล่อยทีม: ส่งตัวสำรองลงทั้งฤดูกาล
Mgr.df=()=>1;for(let i=0;i<N;i++){const C=mk('TH',i%10);C.as.tr=0;while(C.stage!=='season'&&C.stage!=='jobs'){if(C.stage==='week'){const t=Mgr.team(C);t.xi=t.players.slice().sort((a,b)=>X.ovr(a)-X.ovr(b)).slice(0,11).map(p=>p.id)}step(C)}O('ปล่อยทีม ถูกปลด',C.stage==='jobs'?1:0)}
for(const k in out)console.log(k.padEnd(34),avg(out[k]).toFixed(2),'n='+out[k].length);
