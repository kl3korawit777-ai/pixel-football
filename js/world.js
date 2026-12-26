// ลีกต่างประเทศ: สโมสรสมมติตามเมืองจริง สร้างจาก seed คงที่เมื่อเรียกใช้
// lv: OVR ทีมแกร่งสุด/อ่อนสุดของดิวิชัน 1 และ 2, w: ตัวคูณค่าเหนื่อย, clubs: ชื่อ|ตัวย่อ|สีหลัก|สีรอง|ลาย (10 ทีมแรกอยู่ดิวิชัน 1)
const LEAGUES={
TH:{lv:[82,68,67,56],w:1},
JP:{lv:[83,71,69,58],w:1.5,
first:'ฮารุโตะ โซตะ ยูตะ เรน ไดจิ เคนตะ ทาคุมะ ริคุ โช คาซึกิ นาโอกิ เรียวตะ ชุน โคเฮ อัตสึกิ ฮายาโตะ',
last:'ทานิโมโตะ คาวาซากะ โมริตะ โอคาเบะ ฟูจิโนะ ฮาชิดะ อิเคกามิ ซากุราดะ นากาโนะ ยามาชิโระ มิตานิ โคบายากิ ทากาเสะ อุเอดะกาวะ คิตาโนะ ชิโอมิ',
clubs:`โตเกียว ไรจิน|TRJ|#2b2f8f|#ff5a4e|stripes
โอซาก้า ไทเกอร์ส|OSK|#f3b400|#1c1428|stripes
โยโกฮาม่า เบย์สตอร์ม|YKB|#1f5fd0|#ffffff|sash
นาโกย่า ชาจิโฮโกะ|NGY|#c4161c|#ffd23c|half
โกเบ ฮาร์เบอร์|KBH|#7d1128|#ffffff|plain
ซัปโปโร สโนว์วูล์ฟส์|SPW|#ffffff|#1f3f9e|hoops
ฟุกุโอกะ ฮอว์กอาย|FKO|#161616|#f3c300|sleeves
เกียวโต ชิโนบิ|KYS|#5a2ca0|#ffffff|plain
ฮิโรชิม่า เมเปิล|HRM|#e8451f|#ffffff|sleeves
เซนได เดทไนท์|SDN|#18b28b|#1c1428|half
นีงาตะ ไรซ์ฟิลด์|NGT|#9be15d|#14532d|hoops
คานาซาวะ โกลด์ลีฟ|KNZ|#d9a520|#7d1128|sash
นางาซากิ แลนเทิร์น|NSK|#ff7b1c|#ffffff|plain
คุมาโมโตะ แบล็กแบร์|KMB|#1b1b1b|#d92b2b|half
โอกินาว่า ชีซ่า|OKS|#d92b2b|#ffffff|sleeves
นารา เดียร์|NRD|#8a4b2a|#f7e7c1|plain
ชิซูโอกะ กรีนที|SZG|#2f7d32|#ffffff|stripes
นากาโนะ อัลไพน์|NNA|#4aa3df|#ffffff|hoops
โอคายาม่า โมโมทาโร่|OKM|#ff9fb8|#7d1128|sash
อาโอโมริ แอปเปิลส์|AOM|#c4281d|#9be15d|sleeves`},
EN:{lv:[90,78,76,66],w:3.2,
first:'แฮร์รี่ โอลิเวอร์ จอร์จ แจ็ค ทอมมี่ ลีโอ อาร์ชี่ เฟรดดี้ เจมี่ ลุค เอ็ดดี้ ไรลีย์ โคนอร์ เบน คัลลัม ดีแลน',
last:'แบรดเวลล์ ฮาร์ตฟอร์ด วิทมอร์ แอชดาวน์ คอลบริดจ์ เพนโรส เธิร์สตัน ฟอล์กเนอร์ มาร์โลว์ สแตนฟิลด์ เรดเฟิร์น ฮอลโลเวย์ ดันมอร์ เกรนเจอร์ เบ็คฟอร์ด วินสโลว์',
clubs:`ลอนดอน แคนนอนส์|LCN|#d92b2b|#ffffff|sleeves
แมนเชสเตอร์ มิลส์|MCM|#6ec1ff|#1c1428|plain
ลิเวอร์พูล ด็อกเกอร์ส|LPD|#a8121a|#ffd23c|plain
ลอนดอน บริดจ์|LBR|#1f3f9e|#ffffff|half
เบอร์มิงแฮม แอนวิล|BHA|#7d1128|#6ec1ff|sleeves
นิวคาสเซิล ไทน์ไซเดอร์ส|NCT|#161616|#ffffff|stripes
ลีดส์ โลคอส|LDL|#ffffff|#1f5fd0|sash
น็อตติงแฮม อาร์เชอร์ส|NTA|#2f7d32|#ffffff|plain
ไบรท์ตัน เพียร์|BRP|#1f5fd0|#ffd23c|hoops
เชฟฟิลด์ สตีล|SHS|#d92b2b|#3d3d46|stripes
บริสตอล เซเลอร์ส|BSS|#0fa3b8|#ffffff|hoops
พอร์ทสมัธ แองเคอร์|PMA|#073b4c|#f3c300|plain
นอริช คานารีวิงส์|NWW|#ffd23c|#2f7d32|sash
เลสเตอร์ เรดฟ็อกซ์|LRF|#e8451f|#ffffff|half
ดาร์บี้ แรมฮอร์น|DBR|#ffffff|#1c1428|sleeves
พลีมัธ โวเยจ|PLV|#14532d|#ffffff|stripes
ยอร์ก ไวท์โรส|YKW|#ffffff|#5a2ca0|plain
แบล็กพูล ไลท์ส|BPL|#f2801e|#ffffff|plain
อ็อกซ์ฟอร์ด สกอลาร์ส|OXS|#073b4c|#ffffff|half
คอร์นวอลล์ คลิฟส์|CWC|#1b1b1b|#d9a520|hoops`},
ES:{lv:[89,76,74,63],w:2.8,
first:'ปาโบล อัลบาโร่ ดานี่ มาร์กอส ฮาเวียร์ เซร์คิโอ อิบาน อาเดรียน รูเบน อูโก้ มิเกล กีเยร์โม โฆเซ่ ไอตอร์ นาโช่ อิเกร์',
last:'กาสเตยาโน่ โมราเลดา เบลัสโก้ ซัลดานญ่า อาร์ริบาส กัลเดรอน โอลิวาเรส เซอร์ราโน่ มอนโตย่า ปาลาซิออส เรเกน่า ฟูเอนเตส โรบเลโด้ กินตาน่า เฮเรเดีย บาญเญสต้า',
clubs:`มาดริด โคโรน่า|MDC|#ffffff|#5a2ca0|sleeves
บาร์เซโลน่า โมเสก|BCM|#8f1d3f|#1f5fd0|half
มาดริด ออสโซ่|MDO|#d92b2b|#1f3f9e|stripes
เซบีย่า ฟลาเมงโก้|SVF|#ffffff|#d92b2b|sash
บาเลนเซีย นารันฆ่า|VLN|#f2801e|#1c1428|plain
บิลเบา ฟอร์จ|BBF|#c4161c|#ffffff|stripes
มาลาก้า โซล|MLS|#4aa3df|#ffffff|hoops
ซาราโกซ่า เซียร์โซ่|ZGC|#1f3f9e|#ffffff|plain
กรานาด้า อัลคาซาร์|GNA|#7d1128|#ffffff|hoops
ซานเซบาสเตียน โอลาส|SSO|#1f5fd0|#ffffff|sash
บีโก้ มารีเนรอส|VGM|#6ec1ff|#c4161c|sleeves
กอร์โดบา ปาติโอส|CDP|#2f7d32|#ffffff|stripes
อลิกันเต้ คอสต้า|ALC|#18b28b|#ffffff|plain
มูร์เซีย เวอร์เดส|MRV|#9be15d|#14532d|half
กาดิซ ฟาโร่|CDF|#ffd23c|#1f3f9e|plain
โตเลโด้ เอสปาดาส|TLE|#3d3d46|#ffd23c|sash
ซาลามังก้า โดราดอส|SLD|#d9a520|#1c1428|hoops
ปัลมา อิสเลนญอส|PLI|#e23b6b|#1c1428|sleeves
บูร์โกส กาเตดรัล|BGC|#8a4b2a|#ffffff|plain
เตเนริเฟ่ วอลคาน|TNV|#1b1b1b|#e8451f|half`},
IT:{lv:[88,76,74,63],w:2.5,
first:'ลอเรนโซ่ มัตเตโอ อเลสซิโอ จานนี่ ดาวิเด้ ซิโมเน่ มาร์โก้ ริคคาร์โด้ เปาโล ฟาบิโอ นิโคโล่ ลูก้า เอมิลิโอ ซานโดร ติโต้ โดเมนิโก้',
last:'บาร์โตเลตติ กัสตาญญ่า โมเร็ตโต้ ริเนลลี่ ซาลเวียตี้ คอลเลโอเน่ มานชินี่โน่ เวรอนเนเซ่ กัลลิอาโน่ ปาเลร์มี่ เบลลันดี้ ตอร์เรตต้า ฟอนตาเนลลี่ มาริโนนี่ เซราฟินี่ ลอมบาร์เดลลี่',
clubs:`มิลาน ดูโอโม่|MLD|#c4161c|#161616|stripes
ตูริน ตอรินี่|TRT|#ffffff|#161616|hoops
โรม เลจิโอเน่|RML|#8f1d3f|#f2a01e|plain
มิลาน นาวิลี่|MLN|#1f5fd0|#161616|half
เนเปิลส์ เวซูวิโอ|NPV|#4aa3df|#ffffff|plain
ฟลอเรนซ์ จิลลี่|FRG|#5a2ca0|#ffffff|sleeves
เจนัว มารินาริ|GNM|#c4161c|#1f3f9e|half
โบโลญญ่า ตอร์รี่|BLT|#1f3f9e|#d92b2b|stripes
เวนิส กอนโดลา|VNG|#14532d|#f2801e|sash
เวโรน่า อารีน่า|VRA|#ffd23c|#1f3f9e|half
ปาแลร์โม่ โรซ่า|PLR|#ff9fb8|#1c1428|plain
บารี่ กัลเล็ตติ|BRG|#ffffff|#d92b2b|plain
ปาร์ม่า ดูคาลี่|PRD|#ffd23c|#1f5fd0|sash
คาตาเนีย เอตน่า|CTE|#e8451f|#073b4c|stripes
ปิซ่า เพนเดนเต้|PSP|#073b4c|#ffffff|sash
ตรีเอสเต้ โบร่า|TSB|#d92b2b|#ffffff|sleeves
คายารี่ นูราเก้|CGN|#7d1128|#073b4c|half
เปรูจา กริโฟเน่|PGG|#c4281d|#ffffff|plain
เลชเช่ บารอคโค่|LCB|#f3c300|#c4161c|stripes
มาเตร่า ซัสซี่|MTS|#8a4b2a|#f7e7c1|hoops`},
DE:{lv:[88,76,74,63],w:2.5,
first:'ลูคัส ยานนิค ฟินน์ มักซ์ ฟีลิกซ์ โยนัส นิคลาส ทิม ยูเลียน เลออน มอริตซ์ สเตฟาน โทเบียส เยนส์ ดาเนียล เอริค',
last:'บรันด์เนอร์ โฮลซ์มันน์ ไครเซอร์ เวสเตอร์แคมป์ ลินเดนเบิร์ก อาเดลมันน์ โรเซนไฮม์ สไตน์บัค วัลด์เนอร์ เฟลด์แคมป์ กรุนเบิร์ก ฮาเกดอร์น เอเบอร์ฮาร์ท ชไวเกอร์ นอยเฮาส์ ไรเคิล',
clubs:`มิวนิก อัลเพน|MNA|#c4161c|#ffffff|hoops
ดอร์ทมุนด์ โคห์เล่|DTK|#ffe14d|#1b1b1b|sleeves
เบอร์ลิน แบเรน|BLB|#1f5fd0|#ffffff|stripes
ฮัมบูร์ก ฮาเฟน|HHF|#ffffff|#1f3f9e|half
โคโลญจน์ โดม|KLD|#d92b2b|#ffffff|sash
แฟรงก์เฟิร์ต เติร์มเม่|FFT|#161616|#d92b2b|plain
ไลป์ซิก เลอเว่น|LPL|#ffffff|#e8451f|stripes
สตุ๊ตการ์ต โมโตเรน|STM|#ffffff|#c4161c|sash
เบรเมน มูซิคันเทน|BMM|#2f7d32|#ffffff|sleeves
ฮันโนเวอร์ รอสเซ่|HVR|#14532d|#1b1b1b|stripes
เดรสเดน เอลเบ้|DDE|#ffd23c|#7d1128|half
นูเรมเบิร์ก บวร์ก|NBB|#7d1128|#ffffff|plain
ไมนซ์ กูเทนเบิร์ก|MZG|#e23b3b|#3d3d46|half
คีล เฟอร์เด้|KIF|#1f3f9e|#ffffff|hoops
ไฟรบวร์ก วาลด์|FBW|#50632b|#ffffff|sash
รอสต็อก มูเว่น|RSM|#6ec1ff|#ffffff|sleeves
เอสเซ่น สตาห์ล|ESS|#3d3d46|#f3c300|plain
อาเค่น ไคเซอร์|ACK|#d9a520|#1b1b1b|half
ไฮเดลเบิร์ก ชลอส|HDS|#8a4b2a|#ffd23c|plain
คาสเซิล เฮอร์คูเลส|KSH|#5a2ca0|#ffd23c|hoops`},
FR:{lv:[87,74,72,61],w:2.2,
first:'ลูโด้ ธีโอ มาเธียส อองตวน จูเลียง บัปติสต์ กาเบรียล โนเอ แม็กซิม โรมัง คลีมองต์ ยานิส เอเตียน ฮูโก้ วาเลนแตง อแล็ง',
last:'ดูบัวซ์ แลมแบร์ต์ โมโรซ์ เฟรสเนล บัวส์แซ็ง การ์นิเย่ร์ รูสโซต์ เดลากูร์ แชร์บูร์ก มาร์ชองด์ โบมองต์ วิลเนิฟ ลาปอร์ เตซิเย่ร์ กอสแซ็ง ดีอารา',
clubs:`ปารีส ลูมิแยร์|PLM|#073b4c|#d92b2b|sash
มาร์กเซย มิสทรัล|MSM|#ffffff|#4aa3df|sleeves
ลียง ลีอองดอร์|LYO|#ffffff|#1f3f9e|half
ลีลล์ เบฟฟรัว|LLB|#c4161c|#073b4c|plain
นีซ อาซูร์|NCA|#161616|#e8451f|stripes
บอร์กโดซ์ วีโญบล์|BXV|#7d1128|#ffffff|sash
น็องต์ มาชีน|NTM|#ffd23c|#2f7d32|plain
สตราส์บูร์ก ซีกอญ|STC|#1f5fd0|#ffffff|plain
แรนส์ เบรอตง|RNB|#d92b2b|#161616|half
ตูลูส วิโอแลต|TLV|#5a2ca0|#ffffff|stripes
มงต์เปลลิเย่ร์ โซเลย|MPS|#1f3f9e|#f2801e|hoops
ดิฌง มูตาร์ด|DJM|#d9a520|#1c1428|plain
เกรอน็อบล์ ซิมส์|GNC|#4aa3df|#ffffff|sash
แร็งส์ ช็องปาญ|RMC|#f7e7c1|#c4161c|sleeves
แบรสต์ โอเซอ็อง|BRO|#0fa3b8|#ffffff|stripes
อาวีญง ปองต์|AVP|#e23b6b|#ffffff|plain
ลิมอฌ ปอร์เซอแลน|LMP|#ffffff|#1f5fd0|hoops
กาล่ส์ แฟรี่|CLF|#18b28b|#073b4c|half
รูอ็อง กลอช|RNG|#3d3d46|#ffffff|sleeves
บาสเตีย กอร์ซ|BTC|#1b1b1b|#6ec1ff|sash`},
US:{lv:[82,70,68,57],w:1.5,
first:'ไทเลอร์ แบรนดอน เจค็อบ ไคล์ เมสัน โลแกน อีธาน ออสติน โคดี้ ฮันเตอร์ ดิแอนเดร มาร์คัส เทรเวอร์ เชส แม็กซ์ ไอแซค',
last:'แม็คคอนเนลล์ เฮนดริกส์ วอล์กเกอร์ตัน คาสติลโล่ แบ็กซ์เตอร์ ฟรีแลนด์ ริดจ์เวย์ ฮอว์กินส์ตัน บรู๊คสโตน เดลกาโด้ แฮร์ริงตัน โคลแมนส์ พรินซ์ตัน วอชเบิร์น มอนโตร สเตอร์ลิง',
clubs:`นิวยอร์ก สกายไลน์|NYS|#1f3f9e|#f2801e|half
ลอสแอนเจลิส โบลด์สตาร์|LAB|#ffffff|#d9a520|sash
ไมอามี่ เวฟไรเดอร์ส|MIA|#ff8ac4|#1c1428|plain
ซีแอตเทิล เรนเมกเกอร์ส|SEA|#2f9e44|#1f5fd0|stripes
ชิคาโก วินดี้|CHW|#c4161c|#6ec1ff|hoops
แอตแลนตา พีชส์|ATP|#c4281d|#161616|stripes
บอสตัน ลอบสเตอร์|BOL|#d92b2b|#073b4c|plain
ฮูสตัน ร็อกเก็ตเมน|HOU|#f2801e|#ffffff|sleeves
เดนเวอร์ ไมล์ไฮ|DVM|#7d1128|#4aa3df|half
ออสติน แบทส์|AUB|#14532d|#1b1b1b|stripes
พอร์ตแลนด์ พายน์ส|PDP|#14532d|#ffd23c|hoops
ลาสเวกัส นีออน|LVN|#161616|#ff4f9a|sash
ฟีนิกซ์ แคคตัส|PHC|#5a2ca0|#ff7b1c|half
แนชวิลล์ สตริงส์|NSH|#ffd23c|#073b4c|plain
ดีทรอยต์ เกียร์ส|DTG|#1f5fd0|#c8ccd6|sleeves
นิวออร์ลีนส์ บราส|NOB|#d9a520|#14532d|sash
ซานดิเอโก เซิร์ฟ|SDS|#6ec1ff|#ffffff|hoops
ฮาวาย โวลเคโนส์|HWV|#e8451f|#1b1b1b|half
อลาสก้า ออโรร่า|AKA|#18b28b|#5a2ca0|sash
เมมฟิส ริเวอร์แคตส์|MRC|#3d3d46|#6ec1ff|plain`},
BR:{lv:[86,74,72,61],w:1.6,
first:'เจา กุสตาโว่ มาเตอุส ติอาโก้ เฟลิเป้ ไกโอ วินนี่ ดิโอโก้ เรนาน อิกอร์ แดนิโล ลูคัส เวสลี่ย์ อังเดร มูริโล่ ไรอัน',
last:'คาร์วัลญ่า โอลิเวร่า บาร์โบซ่า มอนเตโร่ เฟเรร่า โกเมสตา ปินเญโร่ อัลเมด้า ริเบโร่ นาสซิเมนโต้ เตเซร่า มาชาโด้ คาลดาส โรดริเกว ซานตาน่า วิเอร่า',
clubs:`ริโอ คาริโอก้า|RIO|#c4161c|#161616|hoops
เซาเปาโล กาฟเว่|SPG|#ffffff|#161616|stripes
ปอร์ตู อเลเกร กาอูโช่|PAG|#1f5fd0|#161616|stripes
เบโล โอรีซอนชี่ มินัส|BHM|#161616|#ffffff|half
ซัลวาดอร์ แอเช่|SVA|#1f5fd0|#d92b2b|half
เรซิเฟ่ เฟรโว่|RCF|#d92b2b|#1b1b1b|sash
ฟอร์ตาเลซ่า จังกาด้า|FTJ|#1f3f9e|#d92b2b|hoops
กูรีตีบา ปินเญโร่|CTP|#14532d|#ffffff|hoops
ซานโตส ไพรอา|SNP|#ffffff|#4aa3df|plain
บราซีเลีย พลานัลโต้|BSP|#ffd23c|#2f7d32|sash
มาเนาส์ อเมโซน่า|MAA|#2f7d32|#ffd23c|half
เบเล็ง ปาวูลู|BEP|#6ec1ff|#1c1428|stripes
โกยาเนีย เซอร์ราโด้|GOC|#50632b|#ffd23c|plain
นาตาล ดูนาส|NTD|#f3c300|#ffffff|sleeves
ฟลอเรียนอโปลิส อิลย่า|FLI|#0fa3b8|#ffffff|half
วิตอเรีย คาเฟ่|VTC|#8a4b2a|#ffffff|stripes
กัมปีนาส อานิล|CPA|#1f3f9e|#ffffff|sleeves
มาเซโอ โกโก้|MCC|#18b28b|#8a4b2a|sash
กุยาบ้า ปันตานัล|CUP|#ff7b1c|#14532d|plain
อิกวาซู ฟอลส์|IGF|#4aa3df|#2f7d32|hoops`},
SA:{lv:[84,71,69,57],w:3.5,
first:'ฟาฮัด ซาเล็ม นาสเซอร์ อับดุลลาห์ ยาเซอร์ ฟิราส ซาอุด มูฮันหมัด ฮัสซาน อาลี สุลตาน ไฟซาล อัมมาร์ มาเจ็ด บันดาร์ ราเยด',
last:'อัลฮาร์บี อัลกอห์ตานี อัลมุฏัยรี อัลซะฮ์รานี อัลฆอมดี อัลชะฮ์รี อัลอุตัยบี อัลดอสซารี อัลมาลิกี อัลอะห์มัดดี อัลรอชีดี อัลญุฮานี อัลบิชี อัลอะนาซี อัลซูบัยอี อัลยามี',
clubs:`ริยาด ฟอลคอนส์|RYF|#1f5fd0|#ffffff|half
เจดดาห์ คอรัล|JDC|#ffd23c|#161616|stripes
ริยาด แซนด์สตอร์ม|RYS|#f3c300|#1f3f9e|plain
เจดดาห์ เรดซี|JDR|#14532d|#ffffff|sash
ดัมมาม เพิร์ล|DMP|#2f9e44|#d92b2b|half
เมดินา ปาล์มส์|MDP|#073b4c|#d9a520|sleeves
ทาอิฟ โรเซส|TFR|#e23b6b|#ffffff|plain
อับฮา คลาวด์ส|ABC|#6ec1ff|#ffffff|hoops
อัลอูลา ร็อกส์|AUR|#8a4b2a|#ffd23c|half
ตาบุก น็อมาดส์|TBN|#d92b2b|#161616|sash
ฮาอิล แคเมลส์|HLC|#d9a520|#ffffff|sleeves
นัจญ์ราน ฟอร์ต|NJF|#7d1128|#f7e7c1|stripes
จีซาน แมงโก้|JZM|#f2801e|#2f7d32|sash
ยันบู พอร์ต|YBP|#0fa3b8|#073b4c|stripes
อัลโคบาร์ เกตส์|KBG|#ffffff|#18b28b|half
บุไรดา เดตส์|BRD|#50632b|#d9a520|hoops
โฮฟุฟ สปริงส์|HFS|#4aa3df|#ffd23c|sleeves
อัลบาฮา ฟอเรสต์|BHF|#2f7d32|#1b1b1b|plain
ซะกากา โอลีฟ|SKO|#9be15d|#50632b|sleeves
นีออม โฮไรซัน|NHZ|#5a2ca0|#6ec1ff|half`}};
const LANDS=Object.keys(LEAGUES);
const landName=c=>natRow(c)[1];
const World={
  cache:{},
  words(c){const L=LEAGUES[c];return L&&L.first?(L.w1??=[L.first.split(' '),L.last.split(' ')]):[FIRST,LAST]},
  name(c,r=Math.random){const[f,l]=this.words(c);return f[Math.floor(r()*f.length)]+' '+l[Math.floor(r()*l.length)]},
  // ใส่สัญชาติและชื่อตามลีก: 65% เป็นคนในประเทศ ที่เหลือมาจากชาติอื่น ลีกไทยคงแบบเดิม
  dress(p,land,r=Math.random){if(land==='TH')return p;p.nat=r()<.65?land:NATS[Math.floor(r()*NATS.length)][0];p.name=this.name(p.nat==='TH'||LEAGUES[p.nat]?p.nat:'',r);return p},
  coach(id,land){const c=genCoach(id);if(land!=='TH')c.name=this.name(land,seeded(hash('cn'+id)));return c},
  // ทีมต้นฉบับของลีกต่างประเทศ (ใช้ร่วมกัน ห้ามแก้ ต้อง clone ก่อน)
  base(land){
    if(this.cache[land])return this.cache[land];const L=LEAGUES[land],r=seeded(hash('league'+land)),n=seeded(hash('names'+land));
    return this.cache[land]=L.clubs.split('\n').map((s,i)=>{const d=i<10?0:2,k=i%10,id=land.toLowerCase()+i,t=genTeam(id,s.split('|'),i<10?1:2,L.lv[d]-(L.lv[d]-L.lv[d+1])*k/9,r);t.players.forEach(p=>this.dress(p,land,n));t.coach=this.coach(id,land);return t})},
  landOf(id){const m=/^([a-z]{2})\d+$/.exec(id||''),c=m&&m[1].toUpperCase();return c&&c!=='TH'&&LEAGUES[c]?c:null},
  team(id){const c=this.landOf(id);return c?this.base(c).find(t=>t.id===id):undefined}
};
