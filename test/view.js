// หมุนจอ: พิกัดนิ้วและกรอบต้องตรงกับภาพที่หมุนตามเข็ม 90 องศา
const V=require('./load')(['view.js'],'View').View,A=require('assert');let n=0;
const near=(a,b)=>{n++;A(Math.abs(a-b)<1e-9,a+' '+b)};
for(const[W,H,coarse,rot]of[[390,780,1,1],[360,740,1,1],[740,360,1,0],[1280,760,0,0],[500,900,0,0],[600,600,1,0]]){
  V.set(W,H,coarse);A.equal(V.rot,!!rot);near(V.w,rot?H:W);near(V.h,rot?W:H);
  // จุดในเกม -> จอจริง แบบเดียวกับ CSS translateX(W) rotate(90deg)
  const fwd=(x,y)=>rot?[W-y,x]:[x,y];
  for(const[x,y]of[[0,0],[V.w,0],[0,V.h],[V.w,V.h],[123,45]]){const p=V.pt(...fwd(x,y));near(p[0],x);near(p[1],y)}
  // กรอบ
  const[a,b]=[fwd(20,30),fwd(120,70)],r={left:Math.min(a[0],b[0]),right:Math.max(a[0],b[0]),top:Math.min(a[1],b[1]),bottom:Math.max(a[1],b[1])};r.width=r.right-r.left;r.height=r.bottom-r.top;
  const o=V.box(r);near(o.left,20);near(o.top,30);near(o.right,120);near(o.bottom,70);near(o.width,100);near(o.height,40)}
// iPhone เปิดจากหน้าโฮม: ใช้ความสูงจอจริง ส่วน Safari ปกติ แป้นพิมพ์ และจอแบ่งครึ่งใช้ค่าเดิม
A.equal(V.full(390,797,390,844,true),844);A.equal(V.full(390,797,390,844,false),797);A.equal(V.full(844,390,390,844,true),390);A.equal(V.full(390,500,390,844,true),500);A.equal(V.full(320,797,390,844,true),797);A.equal(V.full(844,369,390,844,true),390);
// ลากนิ้วขึ้นในเกม = ลากไปทางขวาของจอจริงที่ถือแนวตั้ง
V.set(390,780,1);const p=V.xy({clientX:100,clientY:300}),q=V.xy({clientX:140,clientY:300});A(q.y<p.y&&q.x===p.x);
// รอยบาก: ด้านในเกมต้องมาจากด้านของจอจริงที่ถูกหมุนไป
const css=require('fs').readFileSync(__dirname+'/../css/style.css','utf8').match(/^\.rot\{.*$/m)[0];
for(const[k,s]of[['st','right'],['sl','top'],['sr','bottom'],['sb','left']])A(css.includes(`--${k}:env(safe-area-inset-${s}`),k);
console.log('PASS view',n);
