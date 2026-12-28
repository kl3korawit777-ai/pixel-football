// ซุปตาร์: นักเตะที่มีอยู่จริง 102 คน อยู่สโมสรตามโลกจริง ณ ธันวาคม 2026   node test/stars.js
// ค่าพลังเป็นของเกมนี้เอง ไล่ตามอันดับในแต่ละตำแหน่ง (คนแรก 93) ไม่ได้คัดลอกจากเกมอื่น
// รหัส|ชื่อ|ชื่อบนสนาม|ชาติ|เกิด วัน.เดือน.ปี|สูง|เท้า|จุดเด่น|ผิว ผม สีผม หนวด|ทักษะ|สโมสร (ลีก:ตัวย่อ)|x = เลิกเล่นทีมชาติ
const STAR_T={
ST:`kane|แฮร์รี เคน|เคน|EN|28.7.1993|188|R|p-9 s4 a11|1 3 3 1|fin long|DE:BAY
haaland|เออร์ลิง ฮาแลนด์|ฮาแลนด์|NO|21.7.2000|195|L|p4 s3 h6 a-6|0 12 4 0|fin fox|EN:MCI
mbappe|คีเลียน เอ็มบัปเป้|เอ็มบัปเป้|FR|20.12.1998|178|R|p9 d7 h-6|5 1 0 0|fin low|ES:RMA
dembele|อุสมาน เดมเบเล่|เดมเบเล่|FR|15.5.1997|178|L|p8 d10 a8 h-9|6 2 0 1|solo cls|FR:PSG
alvarez|ฮูเลียน อัลวาเรซ|อัลวาเรซ|AR|31.1.2000|170|R|d5 a7 h-2|1 2 1 0|low long|ES:ATM
isak|อเล็กซานเดอร์ อิซัค|อิซัค|SE|21.9.1999|192|R|p5 d6 h-4|5 2 0 1|cls fin|EN:LIV
lewy|โรเบิร์ต เลวานดอฟสกี้|เลวานดอฟสกี้|PL|21.8.1988|185|R|p-10 s4 h4|1 3 1 0|fin fox|US:CHI
lautaro|เลาตาโร่ มาร์ติเนซ|เลาตาโร่|AR|22.8.1997|174|R|h3 d2|1 2 0 1|fox fin|IT:INT
ekitike|อูโก้ เอกิติเก้|เอกิติเก้|FR|20.6.2002|190|R|p5 d6 h-4|5 8 0 0|low fin|EN:LIV
osimhen|วิคเตอร์ โอซิมเฮน|โอซิมเฮน|NG|29.12.1998|186|R|p7 h4 a-6|7 2 4 0|head fox|TR:GAL
ronaldo|คริสเตียโน โรนัลโด้|โรนัลโด้|PT|5.2.1985|187|R|p-7 s4 h3|2 9 0 0|head fin|SA:NAS|x`,
LW:`raphinha|ราฟินญ่า|ราฟินญ่า|BR|14.12.1996|176|L|p1 s4 a4|3 8 1 1|cre long|ES:BAR
kvara|ควิชา ควารัตสเคเลีย|ควารัตสเคเลีย|GE|12.2.2001|183|R|d4 h4|1 2 1 4|curl solo|FR:PSG
vini|วินิซิอุส จูเนียร์|วินิซิอุส|BR|12.7.2000|176|R|p6 d5 s-3|6 1 0 0|solo triv|ES:RMA
diaz|หลุยส์ ดิอาซ|ดิอาซ|CO|13.1.1997|178|R|p5 h2|5 8 0 0|solo fin|DE:BAY
semenyo|อองตวน เซเมนโย่|เซเมนโย่|GH|7.1.2000|185|R|h10 s3 a-4|6 1 0 1|long thr|EN:MCI
barcola|แบรดลีย์ บาร์โคล่า|บาร์โคล่า|FR|2.9.2002|182|R|p6 s-2|5 8 0 0|solo low|EN:LIV
nicow|นิโก้ วิลเลียมส์|นิโก้|ES|12.7.2002|181|R|p7 d3 s-4|6 10 0 0|solo curl|ES:ATH
leao|ราฟาเอล เลเอา|เลเอา|PT|10.6.1999|188|R|p6 h7 a-2|7 10 0 1|cls solo|TR:GAL
doku|เฌเรมี่ โดกู|โดกู|BE|27.5.2002|173|R|p6 d8 s-8|6 1 0 0|solo cre|EN:MCI
rashford|มาร์คัส แรชฟอร์ด|แรชฟอร์ด|EN|31.10.1997|185|R|p4 s5 h3|5 1 0 0|long low|EN:MUN`,
RW:`yamal|ลามีน ยามาล|ยามาล|ES|13.7.2007|180|L|d5 a7 h-6|4 2 4 0|cre curl|ES:BAR
saka|บูกาโย ซาก้า|ซาก้า|EN|5.9.2001|178|L|a4 h3 f5|6 2 0 1|curl cls|EN:ARS
salah|โมฮาเหม็ด ซาลาห์|ซาลาห์|EG|15.6.1992|175|L|s6 a4 p-2|3 8 0 4|fin curl|TR:TRZ
olise|ไมเคิล โอลิเซ่|โอลิเซ่|FR|12.12.2001|184|L|a7 p-4 s2|4 8 1 0|curl cre|DE:BAY
doue|เดซีเร ดูเอ้|ดูเอ้|FR|3.6.2005|181|R|d5 a2|5 8 0 0|cls solo|FR:PSG
rodrygo|โรดรีโก้|โรดรีโก้|BR|9.1.2001|174|R|d2 s2|5 1 0 0|low cls|ES:RMA
kudus|โมฮัมเหม็ด คูดุส|คูดุส|GH|2.8.2000|177|L|d5 h8 a-3|7 2 0 0|solo long|EN:TOT
messi|ลิโอเนล เมสซี่|เมสซี่|AR|24.6.1987|170|L|p-12 a14 d8 s6 h-8|1 3 2 4|cre cls|US:MIA|x
mbeumo|ไบรอัน เอ็มเบอโม่|เอ็มเบอโม่|CM|7.8.1999|171|L|p3 s4 h5|6 2 0 1|low fin|EN:MUN
inakiw|อินญากี้ วิลเลียมส์|อินญากี้|GH|15.6.1994|186|R|p9 h9 d-4|7 1 0 1|low thr|ES:ATH
neymar|เนย์มาร์|เนย์มาร์|BR|5.2.1992|175|R|p-8 a11 d9 h-8|3 9 3 1|cre curl|BR:SAN|x`,
AM:`bellingham|จู๊ด เบลลิงแฮม|เบลลิงแฮม|EN|29.6.2003|186|R|h12 f15 s2|4 2 0 0|cls fox|ES:RMA
musiala|จามาล มูเซียลา|มูเซียลา|DE|26.2.2003|184|R|d9 p3 a-3|4 2 0 0|solo cls|DE:BAY
palmer|โคล พาลเมอร์|พาลเมอร์|EN|6.5.2002|189|L|s6 a3|3 2 1 0|cls curl|EN:CHE
brunof|บรูโน แฟร์นันด์ส|บรูโน่|PT|8.9.1994|179|R|a7 s3 p-7 f12|1 2 0 1|cre long|EN:MUN
szobo|โดมินิค โซบอสซ์ไล|โซบอสซ์ไล|HU|25.10.2000|186|R|s4 h9 f12 d-4|1 3 1 0|long gold|EN:LIV
wirtz|ฟลอเรียน เวียร์ตซ์|เวียร์ตซ์|DE|3.5.2003|177|R|a5 d5|1 2 2 0|cre cls|EN:LIV
mctom|สกอตต์ แม็คโทมิเนย์|แม็คโทมิเนย์|SC|8.12.1996|193|R|h20 f22 s4 d-8 a-6|0 3 3 0|fox long|IT:NAP
rogers|มอร์แกน โรเจอร์ส|โรเจอร์ส|EN|26.7.2002|187|R|h12 p4 a-4|5 8 0 0|solo low|EN:CHE
eze|เอเบเรชี่ เอเซ่|เอเซ่|EN|29.6.1998|178|R|d5 s3|7 10 0 1|curl cls|EN:ARS
guler|อาร์ดา กูแลร์|กูแลร์|TR|25.2.2005|175|L|a6 s4 p-5 h-6|1 11 1 0|cre long|ES:RMA`,
CM:`pedri|เปดรี|เปดรี|ES|25.11.2002|174|R|a7 d7 h-8 s-4|1 2 1 0|cls gold|ES:BAR
rice|เดแคลน ไรซ์|ไรซ์|EN|14.1.1999|188|R|f15 h8 d-6|1 3 2 1|wall gold|EN:ARS
dejong|เฟรงกี้ เดอ ยอง|เดอ ยอง|NL|12.5.1997|180|R|a5 d6 f8 s-8|0 2 4 0|cls gold|ES:BAR
valverde|เฟเดริโก บัลเบร์เด้|บัลเบร์เด้|UY|22.7.1998|182|R|p13 h9 s4 f8|1 2 1 0|long wall|ES:RMA
bruno|บรูโน กิมาไรส์|กิมาไรส์|BR|16.11.1997|182|R|a4 f12 h5 p-6|3 2 0 4|gold cut|EN:ARS
fabian|ฟาเบียน รุยซ์|ฟาเบียน|ES|3.4.1996|189|L|a6 s4 p-9|1 2 1 1|long gold|FR:PSG
macca|อเล็กซิส แม็ค อัลลิสเตอร์|แม็ค อัลลิสเตอร์|AR|24.12.1998|176|R|a4 f10 p-4|1 2 3 1|cre cut|EN:LIV
barella|นิโคโล บาเรลล่า|บาเรลล่า|IT|7.2.1997|172|R|f12 p5 h2|1 2 1 1|cre cut|IT:INT
reijnders|ทิยานี่ ไรน์เดอร์ส|ไรน์เดอร์ส|NL|29.7.1998|185|R|p6 s6 d3|3 2 0 0|low cls|SA:QAD
cama|เอดูอาร์โด้ คามาวิงก้า|คามาวิงก้า|FR|10.11.2002|182|L|f16 p5 s-10|7 10 0 0|cut solo|ES:RMA`,
DM:`vitinha|วิตินญ่า|วิตินญ่า|PT|13.2.2000|172|R|a7 d10 f-7 h-9 s6|1 2 1 0|cls gold|FR:PSG
kimmich|โยชัว คิมมิช|คิมมิช|DE|8.2.1995|177|R|a8 h-3 p-3|0 2 3 0|gold cre|DE:BAY
jneves|ชูเอา เนเวส|เนเวส|PT|27.9.2004|174|R|p4 d4 h-5|1 2 1 0|cut cls|FR:PSG
caicedo|มอยเซส ไกเซโด้|ไกเซโด้|EC|2.11.2001|178|R|f4 h2 p4|6 1 0 0|cut wall|EN:CHE
graven|ไรอัน กราเฟนแบร์ก|กราเฟนแบร์ก|NL|16.5.2002|190|R|d6 p5 f-2|6 2 0 0|cls cut|EN:LIV
rodri|โรดรี้|โรดรี้|ES|22.6.1996|191|R|a5 h5 p-12 s3|1 3 1 0|gold wall|ES:BAR
tonali|ซานโดร โตนาลี่|โตนาลี่|IT|8.5.2000|181|R|p8 h2|1 6 1 1|cut long|EN:TOT
zubi|มาร์ติน ซูบิเมนดี้|ซูบิเมนดี้|ES|2.2.1999|181|R|a5 f2 p-3|1 2 1 1|cut gold|EN:ARS
tchou|ออเรเลียง ชูอาเมนี่|ชูอาเมนี่|FR|27.1.2000|187|R|h7 f3 d-3|6 1 0 1|wall long|ES:RMA
wharton|อดัม วอร์ตัน|วอร์ตัน|EN|6.2.2004|182|L|a9 p-5 h-4|0 2 2 0|gold cre|EN:CRY`,
LB:`nmendes|นูโน่ เมนเดส|เมนเดส|PT|19.6.2002|180|L|p6 d4 f2|6 2 0 0|solo cut|FR:PSG
balde|อเลฮานโดร บัลเด้|บัลเด้|ES|18.10.2003|175|L|p7 d4 a-3|7 10 0 0|solo|ES:BAR
davies|อัลฟอนโซ เดวีส์|เดวีส์|CA|2.11.2000|183|L|p9 d5 f-4|7 8 0 0|solo|DE:BAY
dimarco|เฟเดริโก ดิมาร์โก|ดิมาร์โก|IT|10.11.1997|175|L|a11 s18 p-5|1 2 1 1|cre long|IT:INT
grimaldo|อเล็กซ์ กริมัลโด้|กริมัลโด้|ES|20.9.1995|171|L|a10 s18 d4 h-8 f-4|1 2 1 1|cre curl|ES:ATM
calafiori|ริคคาร์โด้ คาลาฟิออรี่|คาลาฟิออรี่|IT|19.5.2002|188|L|h7 f3 p-5|1 6 1 1|wall thr|EN:ARS
kerkez|มิลอส เคอร์เคซ|เคอร์เคซ|HU|7.11.2003|180|L|p5 h3 a-2|1 2 3 0|cut thr|EN:LIV
carreras|อัลบาโร่ การ์เรราส|การ์เรราส|ES|23.3.2003|186|L|p3 f2|1 2 1 0|solo|ES:RMA
cucu|มาร์ค กูกูเรย่า|กูกูเรย่า|ES|22.7.1998|173|L|f5 h2 p-3|1 6 1 4|wall|ES:RMA
truffert|อาเดรียง ทรุฟแฟร์|ทรุฟแฟร์|FR|20.11.2001|176|L|p4 a2|1 2 1 0|cut|EN:BOU`,
RB:`hakimi|อัชราฟ ฮาคิมี|ฮาคิมี|MA|4.11.1998|181|R|p9 s16 d3 f-3|4 2 0 1|solo cre|FR:PSG
kounde|ฌูลส์ กุนเด้|กุนเด้|FR|12.11.1998|180|R|f6 h3 s-4|6 10 0 1|wall|ES:BAR
timber|เยอร์เรียน ทิมเบอร์|ทิมเบอร์|NL|17.6.2001|179|R|f5 h5|6 2 0 1|wall cut|EN:ARS
dumfries|เดนเซล ดุมฟรีส์|ดุมฟรีส์|NL|18.4.1996|188|R|p5 h11 s8 a-6 d-6|6 1 0 1|head|ES:RMA
taa|เทรนต์ อเล็กซานเดอร์-อาร์โนลด์|เทรนต์|EN|7.10.1998|175|R|a16 s18 p-6 f-7|4 2 0 1|cre|ES:RMA
munoz|ดาเนียล มูนญอซ|มูนญอซ|CO|25.5.1996|183|R|h7 p3 s6 a-4|4 2 0 1|cut thr|EN:NFO
carvajal|ดานี่ การ์บาฆาล|การ์บาฆาล|ES|11.1.1992|173|R|f4 p-6 a3|1 2 1 4|wall|ES:GET
reece|รีซ เจมส์|รีซ เจมส์|EN|8.12.1999|179|R|h6 a5 s12 p-3|5 1 0 1|cre wall|EN:CHE
livra|ติโน่ ลิฟราเมนโต้|ลิฟราเมนโต้|EN|12.11.2002|182|R|p7 d3|4 8 0 0|solo|EN:NEW
frimpong|เฌเรมี่ ฟริมปง|ฟริมปง|NL|10.12.2000|171|R|p13 d8 f-9 h-8 s8|7 1 0 0|solo|EN:LIV`,
CB:`gabriel|กาเบรียล มากัลเญส|กาเบรียล|BR|19.12.1997|190|L|h5 a-3|5 1 0 1|head wall|EN:ARS
saliba|วิลเลียม ซาลิบา|ซาลิบา|FR|24.3.2001|192|R|p6 a3 h-1|7 1 0 1|wall cls|EN:ARS
vvd|เฟอร์จิล ฟาน ไดจ์ค|ฟาน ไดจ์ค|NL|8.7.1991|195|R|h5 a4 p-4|4 7 0 4|head lead|EN:LIV
bastoni|อเลสซานโดร บาสโตนี|บาสโตนี|IT|13.4.1999|190|L|a11 d6 h-4|1 2 1 1|wall|IT:INT
rdias|รูเบน ดิอาส|ดิอาส|PT|14.5.1997|187|R|f3 a3 p-7|2 2 0 1|wall lead|EN:MCI
rudiger|อันโตนิโอ รูดิเกอร์|รูดิเกอร์|DE|3.3.1993|190|R|p6 h4 a-3|7 1 0 1|wall long|ES:RMA
gvardiol|ยอสโก้ กวาร์ดิโอล|กวาร์ดิโอล|HR|23.1.2002|185|L|d9 a5 p4 s15|1 2 1 1|wall head|EN:MCI
marqui|มาร์ควินญอส|มาร์ควินญอส|BR|14.5.1994|183|R|a7 p3 h-5|2 2 1 1|lead wall|FR:PSG
huijsen|ดีน ฮุยเซ่น|ฮุยเซ่น|ES|14.4.2005|197|R|a11 d5 h-4|1 2 2 0|wall|ES:RMA
pacho|วิลเลียน ปาโช่|ปาโช่|EC|16.10.2001|188|L|p7 f2|7 1 0 0|wall|FR:PSG`,
GK:`donna|จานลุยจิ ดอนนารุมม่า|ดอนนารุมม่า|IT|25.2.1999|196|R|h6 a-8|1 2 1 4|sup|EN:MCI
alisson|อลิสซอน เบ็คเกอร์|อลิสซอน|BR|2.10.1992|193|R|a7|1 2 1 4|sup lead|EN:LIV
raya|ดาบิด รายา|รายา|ES|15.9.1995|183|R|a10 h-4|1 2 0 1|sup|EN:ARS
courtois|ติโบต์ กูร์กตัวส์|กูร์กตัวส์|BE|11.5.1992|200|L|h4 p-6|0 2 3 1|sup|ES:RMA
joang|โฆอัน การ์เซีย|โฆอัน การ์เซีย|ES|4.5.2001|191|R|a4 p5|1 2 1 0|sup|ES:BAR
maignan|ไมค์ เมญอง|เมญอง|FR|3.7.1995|191|R|a8 p4|7 1 0 1|sup lead|IT:MIL
sommer|ยานน์ ซอมเมอร์|ซอมเมอร์|CH|17.12.1988|183|R|a8 h-5|0 2 3 1|sup|IT:INT|x
oblak|ยาน โอบลัค|โอบลัค|SI|7.1.1993|188|R|h3 a-4|1 2 1 1|sup lead|ES:ATM
svilar|มิเล สวิลาร์|สวิลาร์|RS|27.8.1999|189|R|p4 a3|1 2 1 1|sup|IT:ROM
neuer|มานูเอล นอยเออร์|นอยเออร์|DE|27.3.1986|193|R|a14 d10 p-4|0 3 4 1|lead sup|DE:BAY|x`};
const STAR_K={p:'pac',s:'sho',a:'pas',d:'dri',f:'def',h:'phy',g:'gk'};
const STARS=Object.entries(STAR_T).flatMap(([pos,x])=>x.split('\n').map((l,i)=>{const[k,name,sn,nat,bd,h,foot,tilt,lk,tr,at,x]=l.split('|'),b=bd.split('.').map(Number),L=lk.split(' ').map(Number),r=seeded(hash('st_'+k));
  return{id:'st_'+k,name,sn,nat,bd:[b[0],b[1]],age:2026-b[2]-(b[1]>8?1:0),h:+h,foot,pos,o:Math.round(93-Math.min(i,9)*.9),tilt:tilt.split(' ').map(t=>[STAR_K[t[0]],+t.slice(1)]),tr:tr.split(' '),x:x?1:0,at,
    look:{...randLook(r),skin:L[0],hair:L[1],hairC:L[2],beard:L[3],acc:0,sleeve:0,sock:0}}}));
const STAR=Object.fromEntries(STARS.map(s=>[s.id,s]));
const isStar=p=>!!p&&!!STAR[p.id];
// ชื่อสั้นบนหัว: ซุปตาร์มีชื่อเฉพาะ คนอื่นใช้นามสกุล
const tagName=p=>isStar(p)&&p.name===STAR[p.id].name?STAR[p.id].sn:String(p.name||'').trim().split(/\s+/).slice(1).join(' ')||String(p.name||'');
const Stars={
  // สโมสรเริ่มต้น: ตัวย่อ -> รหัสทีม
  home(s){if(!Stars.H){Stars.H={};for(const x of STARS){const[l,c]=x.at.split(':'),i=LEAGUES[l].clubs.split('\n').findIndex(r=>r.split('|')[1]===c);Stars.H[x.id]=l.toLowerCase()+i}}return Stars.H[s.id]},
  // นักเตะเมื่อผ่านไป n ฤดูกาล ผลเหมือนเดิมทุกครั้ง
  make(s,n=0){
    const st={};STATS.forEach(([k],i)=>st[k]=s.o+PROFILE[s.pos][i]);s.tilt.forEach(([k,v])=>st[k]+=v);for(const k in st)st[k]=clamp(st[k],5,99);if(s.pos!=='GK')st.gk=clamp(st.gk,5,30);
    let o=s.o;const r=seeded(hash(s.id+'gr'));for(let i=0,a=s.age;i<n;i++){a++;const x=r();o+=a<=21?.6+x*1.2:a<=24?x*.9:a<=29?x*.8-.4:a<=32?-x*1.1:-.4-x*1.7}
    return{id:s.id,name:s.name,num:0,pos:s.pos,foot:s.foot,age:s.age+n,st:fitOvr(st,s.pos,clamp(Math.round(o),60,95)),nat:s.nat,h:s.h,w:Math.round(s.h-105+(s.pos==='GK'||s.pos==='CB'?4:0)),bd:s.bd.slice(),tr:s.tr.slice()}},
  // ใส่เข้าทีมแทนตัวประกอบ: ตำแหน่งเดียวกันที่อ่อนสุดก่อน แล้วค่อยตำแหน่งใกล้เคียงและตัวสำรอง
  put(t,p,keep){
    const free=t.players.filter(q=>!isStar(q)&&q.id!==keep),g=k=>k==='GK'?0:'CB LB RB'.includes(k)?1:k==='ST'||k[1]==='W'?3:2,gks=t.players.filter(q=>q.pos==='GK').length;
    const A=free.filter(q=>q.pos==='GK'?p.pos==='GK'||gks>2:p.pos!=='GK'||gks>1).map(q=>[q,(q.pos===p.pos?0:g(q.pos)===g(p.pos)?100:200)+ovr(q)]).sort((a,b)=>a[1]-b[1]),out=A.length?A[0][0]:null;
    if(out){p.num=out.num;t.players[t.players.indexOf(out)]=p}else if(t.players.length<26){const N=new Set(t.players.map(q=>q.num));let n=2;while(N.has(n))n++;p.num=n;t.players.push(p)}
    return out},
  // ลีกต้นฉบับ: ใส่ซุปตาร์ แล้วลดตัวประกอบให้ค่าเฉลี่ยทีมใกล้เดิม (ทีมที่มีซุปตาร์มากยังแกร่งกว่าได้เล็กน้อย)
  // ตัวประกอบทั้งโลกไม่เกิน 88 และในทีมที่มีซุปตาร์ต้องต่ำกว่าซุปตาร์คนเก่งสุดของทีม
  seat(teams){
    const low=p=>STATS.forEach(([k],j)=>{if(WEIGHT[p.pos][j])p.st[k]=clamp(p.st[k]-1,5,99)});
    for(const t of teams){const L=STARS.filter(s=>Stars.home(s)===t.id),o=teamOvr(t),cap=L.length?Math.min(88,Math.max(...L.map(s=>s.o))-3):88;for(const p of t.players)while(ovr(p)>cap)low(p);if(!L.length){autoXI(t);continue}L.forEach(s=>Stars.put(t,Stars.make(s)));autoXI(t);
    for(let i=0;i<14&&teamOvr(t)>o+1;i++){for(const p of t.players)if(!isStar(p)&&ovr(p)>62)low(p);autoXI(t)}}return teams},
  // ---------- ในเซฟ ----------
  // C.sx = {รหัส: ทีมปัจจุบัน หรือ 0 = เลิกเล่น} เก็บเฉพาะคนที่ไม่ได้อยู่ทีมเริ่มต้น, C.s0 = ฤดูกาลที่ผ่านไปก่อนซุปตาร์เข้าเซฟ
  at:(C,s)=>s.id in C.sx?C.sx[s.id]:Stars.home(s),
  set(C,id,to){if(Stars.home(STAR[id])===to)delete C.sx[id];else C.sx[id]=to},
  n:C=>Math.max(0,C.season-1-(C.s0||0)),
  // จัดลีกให้ตรงกับทะเบียน: เอาคนที่ย้ายออก ใส่คนที่ย้ายเข้า n = ฤดูกาลที่ผ่านมา, own = ทีมที่ห้ามแตะ
  sync(C,teams,land,n=Stars.n(C),own=null){
    const ids=new Map(teams.map(t=>[t.id,t]));
    for(const t of teams){if(t.id===own)continue;let ch=0;const o=t.xi.every(i=>byId(t,i))?teamOvr(t):Math.round(t.players.reduce((s,p)=>s+ovr(p),0)/t.players.length);for(const p of t.players.slice())if(isStar(p)&&(p.id===C.meId?t.id!==C.club:Stars.at(C,STAR[p.id])!==t.id)){const q=World.dress(genPlayer(p.pos,clamp(o-3,45,88)),land);q.num=p.num;t.players[t.players.indexOf(p)]=q;ch=1}if(ch)autoXI(t)}
    for(const s of STARS){const t=ids.get(Stars.at(C,s));if(!t||t.id===own||s.id===C.meId||byId(t,s.id))continue;const out=Stars.put(t,Stars.make(s,n),C.meId);autoXI(t,t.id===C.club&&byId(t,C.meId)?C.meId:undefined)}
    return teams},
  // จดว่าซุปตาร์ในลีกที่กำลังเล่นอยู่ทีมไหนจริง (โหมดผู้จัดการมีการซื้อขายตลอด)
  note(C){const seen=new Set((C.free||[]).map(p=>p.id)),own=new Set(C.teams.map(t=>t.id)),lost=[];for(const t of C.teams)for(const p of t.players)if(isStar(p)){seen.add(p.id);Stars.set(C,p.id,t.id)}
    for(const s of STARS)if(own.has(Stars.at(C,s))&&!seen.has(s.id)&&s.id!==C.meId)lost.push(s);for(const p of C.free||[])if(isStar(p))C.sx[p.id]='free';for(const s of STARS)if(Stars.at(C,s)==='free'&&!seen.has(s.id))lost.push(s);return lost},
  // ระดับทีมทั้งโลก: ลีกที่กำลังเล่นใช้ค่าจริง ที่เหลือใช้ต้นฉบับ
  clubs(C){return LANDS.filter(l=>l!=='TH').flatMap(l=>(l===C.land?C.teams:World.base(l)).filter(t=>t.div===1&&t.id!==(C.mgr?C.club:null)).map(t=>({id:t.id,n:t.name,l,o:teamOvr(t)})))},
  // เลือกทีมใหม่ที่ระดับเหมาะกับฝีเท้าและอายุ
  pick(C,s,p,L=Stars.clubs(C)){
    const o=ovr(p),now=Stars.at(C,s),old=p.age>=33,X=['SA','US','TR','BR'],cnt=id=>STARS.filter(q=>Stars.at(C,q)===id),A=L.filter(t=>{if(t.id===now)return false;const c=cnt(t.id);return c.length<13&&c.filter(q=>q.pos===s.pos).length<(s.pos==='GK'?1:2)&&(X.includes(t.l)?old||Math.random()<.12:t.l!=='JP'&&t.o>=o-(old?16:10))});
    if(!A.length)return null;const w=A.map(t=>(old&&X.includes(t.l)?2.2:1)*Math.exp((t.o-o)/9));let v=Math.random()*w.reduce((a,b)=>a+b,0),i=0;while(i<A.length-1&&(v-=w[i])>0)i++;return A[i]},
  // จบฤดูกาล: เลิกเล่นและย้ายทีม เรียกหลังนับอายุแล้ว n = ฤดูกาลที่ผ่านมารวมปีนี้ คืน {mv:[{s,from,to,l}], ret:[s]}
  market(C,n=Stars.n(C)+1){
    const lost=Stars.note(C),L=Stars.clubs(C),mv=[],ret=[],own=C.mgr?C.club:null,nm=id=>{const t=C.teams.find(x=>x.id===id)||World.team(id);return t?t.name:''};
    const go=(s,p)=>{const t=Stars.pick(C,s,p,L);if(!t)return false;const f=Stars.at(C,s);Stars.set(C,s.id,t.id);mv.push({s,o:ovr(p),from:nm(f),to:t.n,tid:t.id,l:t.l});return true},A=[];
    for(const s of STARS){const w=Stars.at(C,s);if(!w||s.id===C.meId||w===own||w==='free'&&!lost.includes(s))continue;const live=C.teams.map(t=>byId(t,s.id)).find(Boolean),p=live||Stars.make(s,n);
      if(Math.random()<Car.quitP(p)){C.sx[s.id]=0;ret.push(s);continue}if(lost.includes(s)){if(!go(s,p))Stars.set(C,s.id,Stars.home(s)===own?'free':Stars.home(s));continue}A.push([s,p])}
    const m=randi(8,15);for(let i=0;i<m&&A.length;i++){const[s,p]=A.splice(Math.floor(Math.random()*A.length),1)[0];go(s,p)}
    Stars.sync(C,C.teams,C.land||'TH',n,own);mv.sort((a,b)=>b.o-a.o);return{mv,ret}},
  // ผู้เล่นทีมชาติที่เป็นซุปตาร์ แทนคนสมมติในทีม
  nation(C,t,nat){for(const s of STARS)if(s.nat===nat&&!s.x&&s.id!==C.meId&&Stars.at(C,s)!==0){const l=C.teams.map(x=>byId(x,s.id)).find(Boolean),p=l?clone(l):Stars.make(s,Stars.n(C));Stars.put(t,p,C.meId)}return t},
  // ---------- เซฟเดิม ----------
  // เปลี่ยนชื่อและชุดของทีมที่ยังเป็นค่าเริ่มต้นเก่า
  rename(teams){
    if(!Stars.N){Stars.N={};for(const l in OLD_CLUB){const c=l==='TH'?CLUBS:LEAGUES[l].clubs.split('\n').map(x=>x.split('|'));OLD_CLUB[l].split(' ').forEach((h,i)=>{const[a,b]=h.split('.');Stars.N[l==='TH'?'t'+i:l.toLowerCase()+i]={a,b,c:c[i]}})}Stars.NN={};for(const k in Stars.N)Stars.NN[Stars.N[k].a]=Stars.N[k].c[0]}
    for(const t of teams||[]){const x=Stars.N[t.id];if(!x||hash(t.name).toString(36)!==x.a)continue;const[name,short,c1,c2,pat]=x.c,k=t.kit||{},same=hash([k.c1,k.c2,k.pat].join('|')).toString(36)===x.b;t.name=name;t.short=short;
      if(same){const f=genTeam(t.id,x.c,1,60,seeded(1));t.kit=f.kit;t.away=f.away}}return teams},
  newName(n){Stars.rename([]);return Stars.NN[hash(n).toString(36)]||n},
  // เติมซุปตาร์และชื่อสโมสรจริงครั้งเดียว ไม่แตะตัวผู้เล่นและทีมที่คุมอยู่
  upgrade(C){
    if(!C||C.sx||!Array.isArray(C.teams))return C;C.sx={};C.s0=C.season-(C.stage==='season'?0:1);const land=C.land||'TH';
    Stars.rename(C.teams);for(const k in C.world||{})if(C.world[k]&&C.world[k].teams)Stars.rename(C.world[k].teams);for(const h of C.hist||[])if(h.club)h.club=Stars.newName(h.club);for(const j of C.jobs||[])if(j.n)j.n=Stars.newName(j.n);for(const r of C.rp||[])if(r.tn)r.tn=Stars.newName(r.tn);for(const o of C.off||[])if(o.tn)o.tn=Stars.newName(o.tn);
    if(C.ucl&&C.ucl.T)for(const k in C.ucl.T){const t=C.ucl.T[k];for(const f of['name','n'])if(t[f])t[f]=Stars.newName(t[f])}
    const own=C.mgr?C.club:null;if(own)for(const s of STARS)if(Stars.home(s)===own){const t=Stars.pick(C,s,Stars.make(s));C.sx[s.id]=t?t.id:0}
    Stars.sync(C,C.teams,land,0,own);return C}
};
