// เลเวล แต้มค่าพลัง เพดานเริ่มอาชีพ เหตุการณ์เสียเงิน และเลขเวอร์ชัน   node test/level.js
const A=require('assert'),fs=require('fs'),path=require('path'),X=require('./load')(['data.js','sprites.js','match.js','ai.js','coach.js','career.js'],'Car,Eco,EVENTS,LED,VERSION,OVR_CAR,LV_PT,baseTeams,ovr,genPlayer,cash');
const {Car,Eco}=X,mk=(o=62,pos='ST')=>{const me=X.genPlayer(pos,o);me.num=9;me.age=17;return Car.create(X.baseTeams(),'t14',me)};
// เลเวล: แต้มครบทุกเลเวล ไม่หายแม้ได้ XP ก้อนใหญ่
{const C=mk();A.deepEqual([C.m.lv,C.m.lx,C.m.pt],[1,0,0]);let sum=0,n=0;for(let i=0;i<400;i++){const v=i%50?7.3:900;sum+=v;Car.lvXp(C,v)}for(let l=1;l<C.m.lv;l++)n+=Car.lvNeed(l);A(Math.abs(n+C.m.lx-sum)<1e-6);A.equal(C.m.pt,(C.m.lv-1)*X.LV_PT);A(C.m.lx<Car.lvNeed(C.m.lv));A(Car.lvNeed(9)>Car.lvNeed(8))}
// ซ้อม แข่ง และภารกิจให้ XP เลเวล
{const C=mk(),x=()=>C.m.lx+C.m.lv*1e4;let a=x();Car.act(C,'t_pas');A(x()>a);a=x();const r=Car.drillStart(C,'sho');A(x()>a);a=x();Car.drillEnd(C,r.tok,3);A(x()>a);a=x();Car.drillEnd(C,r.tok,3);A.equal(x(),a,'รับซ้ำไม่ได้');a=x();Car.gain(C,{gf:1,ga:0,me:{g:1,a:0,mins:90,rate:8}});A(x()>a)}
// ใช้แต้ม: ราคา เพดาน และตำแหน่ง
for(const pos of['ST','GK','CB']){const C=mk(64,pos),p=Car.me(C);p.pot=80;C.m.pt=9999;let g=0,used=0;const ks=Object.keys(p.st);for(let go=1;go;){go=0;for(const k of ks){const c=Car.ptCost(p.st[k],k),b=p.st[k],pt=C.m.pt;if(Car.usePt(C,k)){go=1;A.equal(p.st[k],b+1);A.equal(C.m.pt,pt-c);used+=c}}A(g++<999)}A.equal(C.m.pt,9999-used);A(X.ovr(p)<=80&&X.ovr(p)>=79,pos+' '+X.ovr(p));for(const k of ks)A(p.st[k]<=99);if(pos!=='GK')A.equal(Car.usePt(C,'gk'),false);C.m.pt=0;A(!Car.usePt(C,ks[0]));A(!Car.usePt(C,'zz'))}
{const C=mk(),p=Car.me(C);p.pot=98;p.st.pac=74;C.m.pt=1;Car.takeFresh();A(Car.usePt(C,'pac'));A(/สปีดระเบิด สีเงิน/.test(Car.takeFresh().join()))}
// เซฟเก่าเริ่มที่เลเวล 1 ค่าพลังไม่เปลี่ยน
{const C=mk(80);for(const k of['lv','lx','pt'])delete C.m[k];const s=JSON.stringify(Car.me(C).st),D=Car.upgrade(JSON.parse(JSON.stringify(C)));A.deepEqual([D.m.lv,D.m.lx,D.m.pt],[1,0,0]);A.equal(JSON.stringify(Car.me(D).st),s);const t=JSON.stringify(D);A.equal(JSON.stringify(Car.upgrade(D)),t)}
// เหตุการณ์เสียเงิน
const bad=X.EVENTS.map((e,i)=>i).filter(i=>X.EVENTS[i][3]);A.equal(bad.length,8);A.equal(bad.filter(i=>X.EVENTS[i][3].must).length,4);
for(const i of bad)for(const a of[0,1])for(const money of[0,50,3000,1e5,8e7])for(let z=0;z<20;z++){const C=mk();C.m.money=money;const f=X.EVENTS[i][1+a][1],c=Car.evCost(C,f);A(c>=0&&c<=money);if(X.EVENTS[i][3].must&&money>=1e5)A(c>=money*.099&&c<=money*.301);C.ev=i;C.stage='event';const e=Car.answer(C,a);A(C.m.money>=0);A(!/NaN|undefined/.test(e.join?e[2]:''));if(c&&!f.back)A.equal(C.m.money,money-c);if(c)A.equal(C.m.led.bad,-c);for(const k in C.m.led)A(X.LED[k],k);A.equal(C.stage,'week')}
{const C=mk(),must=bad.filter(i=>X.EVENTS[i][3].must),own=k=>bad.find(i=>X.EVENTS[i][3].own===k);C.m.money=1e6;A(!Car.evOk(C,own('home'))&&!Car.evOk(C,own('car')));C.m.own={home1:1,car1:1};A(Car.evOk(C,own('home'))&&Car.evOk(C,own('car')));C.ev=must[1];Car.answer(C,0);for(const i of must)A(!Car.evOk(C,i),'ฤดูกาลละครั้ง');C.season++;A(must.every(i=>Car.evOk(C,i)));C.m.money=0;A(bad.every(i=>!Car.evOk(C,i)));for(let i=0;i<X.EVENTS.length;i++)if(!X.EVENTS[i][3])A(Car.evOk(C,i))}
// เลขเวอร์ชันตรงกันทุกไฟล์
{const h=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),v=[...h.matchAll(/"(?:css|js)\/[\w]+\.(?:css|js)(\?v=([\d.]+))?/g)];A(v.length>20);for(const m of v)A.equal(+m[2],X.VERSION,m[0])}
// ปุ่มอัปเดต: เวอร์ชันนี้อ่านเลขทศนิยมได้ และเวอร์ชัน 22 ลงไป (อ่านได้แต่เลขเต็ม) ต้องเห็นว่ามีของใหม่
{const h=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),src=fs.readFileSync(path.join(__dirname,'../js/main.js'),'utf8'),re=/m=\/(js.+?)\/\.exec/.exec(src)[1];A.equal(+new RegExp(re).exec(h)[1],X.VERSION);A(+/js\/main\.js\?v=(\d+)/.exec(h)[1]>22)}
console.log('PASS level');
