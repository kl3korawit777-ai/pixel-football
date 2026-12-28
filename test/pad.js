// ขนาดและตำแหน่งปุ่มสัมผัส: ไม่ทับ ไม่ล้น มือถือเท่าเดิม แท็บเล็ตใหญ่ขึ้น
const A=require('assert'),fs=require('fs'),vm=require('vm');
const c=vm.createContext({console,View:{w:0,h:0},S:{main:{settings:{}}},clamp:(v,a,b)=>Math.max(a,Math.min(b,v))});vm.runInContext(fs.readFileSync(__dirname+'/../js/pad.js','utf8')+';this.Pad=Pad',c);const{Pad,View,S}=c;Pad.safe=()=>({l:0,r:0,t:0,b:0});
const at=(w,h,size)=>{View.w=w;View.h=h;S.main.settings.pad=size?{size}:undefined;const L=Pad.layout();for(const k in L){const q=L[k];A(q.x-q.z/2>=0&&q.x+q.z/2<=w&&q.y-q.z/2>=0&&q.y+q.z/2<=h,'ล้นจอ '+w+'x'+h+' '+k)}if(!size)A(!Pad.overlap(L),'ทับกัน '+w+'x'+h);return L};
for(const[w,h]of[[568,320],[667,375],[740,360],[844,390],[932,430]])A.equal(at(w,h)['b-sh'].z,76,'มือถือเท่าเดิม');
for(const[w,h]of[[1024,744],[1024,768],[1180,820],[1194,834],[1366,1024]]){const z=at(w,h)['b-sh'].z/76;A(z>=1.5&&z<=1.62,w+' '+z);A.equal(Pad.overlap(at(w,h,1.2)),false);A(at(w,h,1.2)['b-sh'].z>at(w,h)['b-sh'].z)}
for(const s of[.7,1,1.6])for(const[w,h]of[[740,360],[1024,768]])at(w,h,s);
console.log('pad ok');
