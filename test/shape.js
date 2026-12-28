// เปลี่ยนรูปร่างในอาชีพ และปุ่มรีเซ็ตค่าพลัง
const assert=require('assert'),X=require('./load')(['data.js','sprites.js','match.js','ai.js'],'POS,STATS,GY1,GY2,AIMY,ovr,buildSt,shapeTo,resetSt,sameSt,genPlayer,clone,bodyOf,fitOvr,OVR_NEW');
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),K=Object.keys(X.POS);let moved=0;
for(let i=0;i<4000;i++){const p=X.genPlayer(K[i%10],ri(45,92));p.age=ri(16,40);const o={...p,...X.bodyOf(p),st:X.clone(p.st)},d=X.clone(o),keep=JSON.stringify(o);
  for(let j=0;j<4;j++){d.h=ri(155,205);d.w=ri(50,110);d.st=X.shapeTo(o,d);assert.equal(X.ovr(d),X.ovr(o),'OVR คงเดิม');for(const[k]of X.STATS)assert(d.st[k]>=5&&d.st[k]<=99&&Number.isInteger(d.st[k]));if(!X.sameSt(d.st,o.st))moved++}
  d.h=o.h;d.w=o.w;d.st=X.shapeTo(o,d);assert(X.sameSt(d.st,o.st),'ปรับกลับได้ค่าเดิม');assert.equal(JSON.stringify(o),keep,'ไม่แก้ค่าตั้งต้น');
  // รีเซ็ตนักเตะเดิม
  d.st.pac=5;d.st=X.resetSt(d,o);assert(X.sameSt(d.st,o.st));assert(d.st!==o.st);
  d.pos=K[ri(0,9)];d.st=X.resetSt(d,o);const v=Math.min(90,X.ovr(o));if(d.pos!==o.pos)assert.equal(X.ovr(d),v,'เปลี่ยนตำแหน่ง');assert(X.sameSt(d.st,X.resetSt(d,o)),'กดซ้ำได้ค่าเดิม');
  // รีเซ็ตนักเตะใหม่
  d.fresh=true;d.st=X.resetSt(d,o);assert.equal(X.ovr(d),X.OVR_NEW)}
assert(moved>15000);
{const p=X.genPlayer('CM',70);p.h=178;p.w=72;p.age=25;const d={...p,h:195,w:92,st:X.shapeTo(p,{...p,h:195,w:92})};assert(d.st.phy>p.st.phy&&d.st.pac<p.st.pac,'ตัวใหญ่แข็งแรงแต่ช้า')}
assert(Math.abs(X.GY2-X.GY1-7.32*1.25)<.01&&X.AIMY<(X.GY2-X.GY1)/2);console.log('shape ok')
