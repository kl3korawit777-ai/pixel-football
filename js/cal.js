// ปฏิทินจริง: ทุกวันเก็บเป็นเลขวันนับจาก 1 ม.ค. 1970 (UTC) จึงไม่เพี้ยนตามเขตเวลา
const MONTHS=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'],MONTHS_S=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
const DAYS=['จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์','อาทิตย์'],DAYS_S=['จ.','อ.','พ.','พฤ.','ศ.','ส.','อา.'];
// ช่วงห่างจากนัดก่อนหน้า (สัปดาห์): ปกติ 2, หลังนัด 6 และ 12 พักทีมชาติ 3, หลังนัด 9 พักฤดูหนาว 4
const GAPS=[0,2,2,2,2,2,3,2,2,4,2,2,3,2,2,2,2,2];
const Cal={
  of:(y,m,d)=>Math.round(Date.UTC(y,m-1,d)/864e5),
  at(n){const x=new Date(n*864e5);return{y:x.getUTCFullYear(),m:x.getUTCMonth()+1,d:x.getUTCDate(),w:(x.getUTCDay()+6)%7}}, // w: 0 = จันทร์
  long(n){const x=Cal.at(n);return x.d+' '+MONTHS[x.m-1]+' '+x.y},
  full:n=>'วัน'+DAYS[Cal.at(n).w]+'ที่ '+Cal.long(n),
  short(n){const x=Cal.at(n);return DAYS_S[x.w]+' '+x.d+' '+MONTHS_S[x.m-1]+' '+x.y},
  dm(n){const x=Cal.at(n);return x.d+' '+MONTHS_S[x.m-1]},
  // ฤดูกาลที่ 1 = 2026/27
  year:s=>2025+(+s||1),
  sName:s=>Cal.year(s)+'/'+String((Cal.year(s)+1)%100).padStart(2,'0'),
  end:s=>MONTHS[4]+' '+(Cal.year(s)+1), // สัญญาหมดเมื่อจบฤดูกาล
  // นัดแรก = วันเสาร์ที่ 12-18 สิงหาคม
  match(s,w){const a=Cal.of(Cal.year(s),8,12);let n=a+(12-Cal.at(a).w)%7;for(let i=1;i<w;i++)n+=GAPS[i]*7;return n},
  // วันแรกของช่วงก่อนนัด w: วันอาทิตย์หลังนัดที่แล้ว หรือสองสัปดาห์ก่อนเปิดฤดูกาล
  from:(s,w)=>w>1?Cal.match(s,w-1)+1:Cal.match(s,1)-14,
  nat:(s,w)=>Cal.from(s,w)+6, // วันแข่งทีมชาติ w = นัดลีกถัดไป
  cup:(s,w)=>Cal.match(s,w)+4, // ถ้วยยุโรป: วันพุธหลังนัดลีกที่ w
  jan:s=>Cal.of(Cal.year(s)+1,1,2),
  // นัดลีกที่อยู่หลังวัน a และก่อนวัน b รวมข้ามไปฤดูกาลหน้า
  between(s,a,b){let n=0;for(const q of[s,s+1])for(let w=1;w<=GAPS.length;w++){const d=Cal.match(q,w);if(d>a&&d<b)n++}return n},
  // ช่องของเดือน: เริ่มวันจันทร์ ช่องนอกเดือนเป็น null
  grid(y,m){const a=Cal.of(y,m,1),n=Cal.of(m===12?y+1:y,m===12?1:m+1,1)-a,L=Array(Cal.at(a).w).fill(null);for(let i=0;i<n;i++)L.push(a+i);while(L.length%7)L.push(null);return L}
};
