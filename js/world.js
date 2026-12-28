// ลีกต่างประเทศ: ชื่อสโมสรจริง สีชุดแบบง่าย ไม่ใช้ตราจริง ตัวประกอบสร้างจาก seed คงที่ ซุปตาร์อยู่ใน stars.js
// lv: OVR ทีมแกร่งสุด/อ่อนสุดของดิวิชัน 1 และ 2, w: ตัวคูณค่าเหนื่อย, clubs: ชื่อ|ตัวย่อ|สีหลัก|สีรอง|ลาย (10 ทีมแรกอยู่ดิวิชัน 1)
const LEAGUES={
TH:{lv:[82,68,67,56],w:1},
JP:{lv:[83,71,69,58],w:1.5,
first:'ฮารุโตะ โซตะ ยูตะ เรน ไดจิ เคนตะ ทาคุมะ ริคุ โช คาซึกิ นาโอกิ เรียวตะ ชุน โคเฮ อัตสึกิ ฮายาโตะ',
last:'ทานิโมโตะ คาวาซากะ โมริตะ โอคาเบะ ฟูจิโนะ ฮาชิดะ อิเคกามิ ซากุราดะ นากาโนะ ยามาชิโระ มิตานิ โคบายากิ ทากาเสะ อุเอดะกาวะ คิตาโนะ ชิโอมิ',
clubs:`เอฟซี โตเกียว|FCT|#1f3f9e|#d92b2b|half
กัมบะ โอซาก้า|GOS|#1f5fd0|#161616|stripes
โยโกฮามา เอฟ มารินอส|YFM|#1f5fd0|#ffffff|sleeves
นาโกย่า แกรมปัส|NGE|#d92b2b|#f2801e|plain
วิสเซล โกเบ|VKB|#7d1128|#ffffff|plain
คอนซาโดเล ซัปโปโร|CSP|#d92b2b|#161616|stripes
อวิสปา ฟุกุโอกะ|AVF|#073b4c|#c8ccd6|plain
เกียวโต ซังงะ|KYO|#5a2ca0|#ffffff|stripes
ซานเฟรซเซ ฮิโรชิมา|SFH|#5a2ca0|#7a2fa0|sleeves
คาชิม่า แอนท์เลอร์ส|KSM|#c4161c|#073b4c|sleeves
อัลบิเร็กซ์ นีงาตะ|ALB|#f2801e|#1f5fd0|sleeves
อุราวะ เรดส์|URW|#d92b2b|#161616|plain
วี วาเรน นางาซากิ|VVN|#1f5fd0|#f2801e|sash
คาวาซากิ ฟรอนตาเล|KWF|#4aa3df|#161616|half
เซเรโซ โอซาก้า|CZO|#e23b6b|#073b4c|plain
คาชิวะ เรย์โซล|KSW|#ffd23c|#161616|sleeves
ชิมิซุ เอสพัลส์|SMZ|#f2801e|#ffffff|plain
โตเกียว เวอร์ดี|TVD|#2f7d32|#ffffff|plain
ฟาเจียโน โอคายามา|FGO|#7d1128|#073b4c|plain
เวกัลตะ เซนได|VGS|#f3c300|#1f3f9e|sash`},
EN:{lv:[90,78,76,66],w:3.2,
first:'แฮร์รี่ โอลิเวอร์ จอร์จ แจ็ค ทอมมี่ ลีโอ อาร์ชี่ เฟรดดี้ เจมี่ ลุค เอ็ดดี้ ไรลีย์ โคนอร์ เบน คัลลัม ดีแลน',
last:'แบรดเวลล์ ฮาร์ตฟอร์ด วิทมอร์ แอชดาวน์ คอลบริดจ์ เพนโรส เธิร์สตัน ฟอล์กเนอร์ มาร์โลว์ สแตนฟิลด์ เรดเฟิร์น ฮอลโลเวย์ ดันมอร์ เกรนเจอร์ เบ็คฟอร์ด วินสโลว์',
clubs:`อาร์เซนอล|ARS|#d92b2b|#ffffff|sleeves
แมนเชสเตอร์ ซิตี้|MCI|#6ec1ff|#ffffff|plain
ลิเวอร์พูล|LIV|#c4161c|#ffffff|plain
เชลซี|CHE|#1f3f9e|#ffffff|plain
แมนเชสเตอร์ ยูไนเต็ด|MUN|#d92b2b|#161616|plain
นิวคาสเซิล ยูไนเต็ด|NEW|#161616|#ffffff|stripes
ท็อตแนม ฮอตสเปอร์|TOT|#ffffff|#073b4c|plain
น็อตติงแฮม ฟอเรสต์|NFO|#c4161c|#ffffff|plain
บอร์นมัธ|BOU|#d92b2b|#161616|stripes
คริสตัล พาเลซ|CRY|#1f5fd0|#d92b2b|half
แอสตัน วิลลา|AVL|#7d1128|#6ec1ff|sleeves
ไบรท์ตัน|BHA|#1f5fd0|#ffffff|stripes
เอฟเวอร์ตัน|EVE|#1f3f9e|#ffffff|sash
เลสเตอร์ ซิตี้|LEI|#1f5fd0|#f3c300|plain
เวสต์แฮม ยูไนเต็ด|WHU|#7d1128|#4aa3df|sleeves
ลีดส์ ยูไนเต็ด|LEE|#ffffff|#1f5fd0|plain
เบรนท์ฟอร์ด|BRE|#d92b2b|#ffffff|stripes
ฟูแลม|FUL|#ffffff|#161616|plain
ซันเดอร์แลนด์|SUN|#d92b2b|#ffffff|stripes
วูล์ฟแฮมป์ตัน|WOL|#f2a01e|#161616|plain`},
ES:{lv:[89,76,74,63],w:2.8,
first:'ปาโบล อัลบาโร่ ดานี่ มาร์กอส ฮาเวียร์ เซร์คิโอ อิบาน อาเดรียน รูเบน อูโก้ มิเกล กีเยร์โม โฆเซ่ ไอตอร์ นาโช่ อิเกร์',
last:'กาสเตยาโน่ โมราเลดา เบลัสโก้ ซัลดานญ่า อาร์ริบาส กัลเดรอน โอลิวาเรส เซอร์ราโน่ มอนโตย่า ปาลาซิออส เรเกน่า ฟูเอนเตส โรบเลโด้ กินตาน่า เฮเรเดีย บาญเญสต้า',
clubs:`เรอัล มาดริด|RMA|#ffffff|#d9a520|plain
บาร์เซโลนา|BAR|#8f1d3f|#1f3f9e|stripes
แอตเลติโก มาดริด|ATM|#d92b2b|#ffffff|stripes
เซบีย่า|SEV|#ffffff|#d92b2b|sash
บาเลนเซีย|VAL|#ffffff|#f2801e|sleeves
แอธเลติก บิลเบา|ATH|#d92b2b|#ffffff|stripes
เคตาเฟ่|GET|#1f3f9e|#ffffff|plain
บียาร์เรอัล|VIL|#ffe14d|#1f3f9e|plain
เรอัล เบติส|BET|#2f9e44|#ffffff|stripes
เรอัล โซเซียดาด|RSO|#1f5fd0|#ffffff|stripes
เซลตา บีโก้|CEL|#6ec1ff|#ffffff|plain
คิโรนา|GIR|#d92b2b|#ffffff|stripes
โอซาซูนา|OSA|#c4161c|#073b4c|plain
เอสปันญอล|ESP|#1f5fd0|#ffffff|stripes
ราโย บาเยกาโน|RAY|#ffffff|#d92b2b|sash
มายอร์กา|MLL|#c4161c|#161616|plain
อลาเบส|ALA|#1f5fd0|#ffffff|stripes
เลบันเต้|LEV|#7d1128|#1f3f9e|stripes
เอลเช่|ELC|#ffffff|#2f7d32|sash
เรอัล ซาราโกซา|ZAR|#ffffff|#1f3f9e|plain`},
IT:{lv:[88,76,74,63],w:2.5,
first:'ลอเรนโซ่ มัตเตโอ อเลสซิโอ จานนี่ ดาวิเด้ ซิโมเน่ มาร์โก้ ริคคาร์โด้ เปาโล ฟาบิโอ นิโคโล่ ลูก้า เอมิลิโอ ซานโดร ติโต้ โดเมนิโก้',
last:'บาร์โตเลตติ กัสตาญญ่า โมเร็ตโต้ ริเนลลี่ ซาลเวียตี้ คอลเลโอเน่ มานชินี่โน่ เวรอนเนเซ่ กัลลิอาโน่ ปาเลร์มี่ เบลลันดี้ ตอร์เรตต้า ฟอนตาเนลลี่ มาริโนนี่ เซราฟินี่ ลอมบาร์เดลลี่',
clubs:`เอซี มิลาน|MIL|#c4161c|#161616|stripes
ยูเวนตุส|JUV|#ffffff|#161616|stripes
โรมา|ROM|#8f1d3f|#f2a01e|plain
อินเตอร์ มิลาน|INT|#1f5fd0|#161616|stripes
นาโปลี|NAP|#4aa3df|#ffffff|plain
ฟิออเรนตินา|FIO|#5a2ca0|#ffffff|plain
เจนัว|GEN|#c4161c|#073b4c|half
โบโลญญา|BOL|#d92b2b|#1f3f9e|stripes
อตาลันตา|ATA|#1f5fd0|#161616|stripes
ลาซิโอ|LAZ|#6ec1ff|#ffffff|plain
โตริโน|TOR|#7d1128|#ffffff|plain
เวเนเซีย|VEN|#161616|#f2801e|sleeves
ปาร์มา|PAR|#ffffff|#161616|sash
โคโม|COM|#1f5fd0|#ffffff|plain
อูดิเนเซ่|UDI|#ffffff|#161616|half
ซาสซูโอโล|SAS|#2f7d32|#161616|stripes
เวโรนา|VER|#1f3f9e|#f3c300|plain
คายารี่|CAG|#c4161c|#1f3f9e|half
เครโมเนเซ่|CRE|#d92b2b|#c8ccd6|stripes
เลชเช่|LEC|#f3c300|#d92b2b|stripes`},
DE:{lv:[88,76,74,63],w:2.5,
first:'ลูคัส ยานนิค ฟินน์ มักซ์ ฟีลิกซ์ โยนัส นิคลาส ทิม ยูเลียน เลออน มอริตซ์ สเตฟาน โทเบียส เยนส์ ดาเนียล เอริค',
last:'บรันด์เนอร์ โฮลซ์มันน์ ไครเซอร์ เวสเตอร์แคมป์ ลินเดนเบิร์ก อาเดลมันน์ โรเซนไฮม์ สไตน์บัค วัลด์เนอร์ เฟลด์แคมป์ กรุนเบิร์ก ฮาเกดอร์น เอเบอร์ฮาร์ท ชไวเกอร์ นอยเฮาส์ ไรเคิล',
clubs:`บาเยิร์น มิวนิค|BAY|#d92b2b|#ffffff|plain
โบรุสเซีย ดอร์ทมุนด์|BVB|#ffe14d|#161616|sleeves
ยูเนียน เบอร์ลิน|FCU|#d92b2b|#ffffff|sleeves
ฮัมบูร์ก|HSV|#ffffff|#1f5fd0|plain
โคโลญจน์|KOE|#ffffff|#d92b2b|plain
ไอน์ทรัคท์ แฟรงก์เฟิร์ต|SGE|#161616|#d92b2b|stripes
แอร์เบ ไลป์ซิก|RBL|#ffffff|#d92b2b|sleeves
สตุ๊ตการ์ท|VFB|#ffffff|#d92b2b|hoops
แวร์เดอร์ เบรเมน|SVW|#2f7d32|#ffffff|plain
ไบเออร์ เลเวอร์คูเซน|B04|#d92b2b|#161616|half
โบรุสเซีย มึนเช่นกลัดบัค|BMG|#ffffff|#2f7d32|sleeves
โวล์ฟสบวร์ก|WOB|#9be15d|#14532d|plain
ไมนซ์ 05|M05|#d92b2b|#ffffff|plain
ฮอฟเฟนไฮม์|TSG|#1f5fd0|#ffffff|plain
ไฟรบวร์ก|SCF|#d92b2b|#161616|plain
เอาก์สบวร์ก|FCA|#ffffff|#2f7d32|sash
ซังค์ เพาลี|STP|#8a4b2a|#ffffff|plain
ไฮเดนไฮม์|FCH|#d92b2b|#1f3f9e|sleeves
แฮร์ธา เบอร์ลิน|BSC|#1f5fd0|#ffffff|stripes
ชาลเก้ 04|S04|#1f3f9e|#ffffff|plain`},
FR:{lv:[87,74,72,61],w:2.2,
first:'ลูโด้ ธีโอ มาเธียส อองตวน จูเลียง บัปติสต์ กาเบรียล โนเอ แม็กซิม โรมัง คลีมองต์ ยานิส เอเตียน ฮูโก้ วาเลนแตง อแล็ง',
last:'ดูบัวซ์ แลมแบร์ต์ โมโรซ์ เฟรสเนล บัวส์แซ็ง การ์นิเย่ร์ รูสโซต์ เดลากูร์ แชร์บูร์ก มาร์ชองด์ โบมองต์ วิลเนิฟ ลาปอร์ เตซิเย่ร์ กอสแซ็ง ดีอารา',
clubs:`ปารีส แซงต์ แชร์กแมง|PSG|#073b4c|#d92b2b|sash
โอลิมปิก มาร์กเซย|OMA|#ffffff|#4aa3df|plain
โอลิมปิก ลียง|OLY|#ffffff|#d92b2b|half
ลีลล์|LIL|#d92b2b|#073b4c|plain
นีซ|NIC|#d92b2b|#161616|stripes
โมนาโก|MON|#d92b2b|#ffffff|sash
น็องต์|NAN|#ffd23c|#2f7d32|plain
สตราส์บูร์ก|STR|#1f5fd0|#ffffff|plain
แรนส์|REN|#d92b2b|#161616|plain
ล็องส์|LEN|#d92b2b|#ffd23c|half
ตูลูส|TOU|#5a2ca0|#ffffff|plain
แบรสต์|BRT|#d92b2b|#ffffff|plain
แซงต์ เอเตียน|STE|#2f9e44|#ffffff|plain
แร็งส์|REI|#d92b2b|#ffffff|sleeves
โอแซร์|AUX|#ffffff|#1f5fd0|plain
เลอ อาฟร์|HAC|#4aa3df|#073b4c|half
อองเช่ร์|ANG|#161616|#ffffff|stripes
เม็ตซ์|MET|#7d1128|#ffffff|plain
ลอริยองต์|LOR|#f2801e|#161616|plain
ปารีส เอฟซี|PFC|#1f3f9e|#ffffff|hoops`},
US:{lv:[82,70,68,57],w:1.5,
first:'ไทเลอร์ แบรนดอน เจค็อบ ไคล์ เมสัน โลแกน อีธาน ออสติน โคดี้ ฮันเตอร์ ดิแอนเดร มาร์คัส เทรเวอร์ เชส แม็กซ์ ไอแซค',
last:'แม็คคอนเนลล์ เฮนดริกส์ วอล์กเกอร์ตัน คาสติลโล่ แบ็กซ์เตอร์ ฟรีแลนด์ ริดจ์เวย์ ฮอว์กินส์ตัน บรู๊คสโตน เดลกาโด้ แฮร์ริงตัน โคลแมนส์ พรินซ์ตัน วอชเบิร์น มอนโตร สเตอร์ลิง',
clubs:`นิวยอร์ก ซิตี้|NYC|#6ec1ff|#073b4c|plain
ลอสแอนเจลิส กาแล็กซี|LAG|#ffffff|#1f3f9e|sash
อินเตอร์ ไมอามี่|MIA|#ff9fb8|#161616|plain
ซีแอตเทิล ซาวน์เดอร์ส|SEA|#2f9e44|#1f5fd0|plain
ชิคาโก ไฟร์|CHI|#d92b2b|#073b4c|hoops
แอตแลนตา ยูไนเต็ด|ATU|#c4161c|#161616|stripes
นิว อิงแลนด์|NER|#1f3f9e|#d92b2b|plain
ฮูสตัน ไดนาโม|HDN|#f2801e|#161616|plain
โคโลราโด ราปิดส์|COL|#7d1128|#6ec1ff|plain
ออสติน เอฟซี|ATX|#2f9e44|#161616|stripes
พอร์ตแลนด์ ทิมเบอร์ส|POR|#14532d|#f3c300|plain
ลอสแอนเจลิส เอฟซี|LFC|#161616|#d9a520|plain
ซานดิเอโก เอฟซี|SDG|#6ec1ff|#161616|half
แนชวิลล์ เอสซี|NSH|#ffe14d|#1f3f9e|plain
โคลัมบัส ครูว์|CLB|#ffe14d|#161616|plain
ออร์แลนโด ซิตี้|ORL|#5a2ca0|#ffffff|plain
ฟิลาเดลเฟีย ยูเนียน|PHI|#073b4c|#d9a520|plain
ซินซินเนติ|CIN|#1f5fd0|#f2801e|half
ชาร์ลอตต์ เอฟซี|CLT|#4aa3df|#161616|plain
ดัลลัส เอฟซี|DAL|#d92b2b|#1f3f9e|hoops`},
BR:{lv:[86,74,72,61],w:1.6,
first:'เจา กุสตาโว่ มาเตอุส ติอาโก้ เฟลิเป้ ไกโอ วินนี่ ดิโอโก้ เรนาน อิกอร์ แดนิโล ลูคัส เวสลี่ย์ อังเดร มูริโล่ ไรอัน',
last:'คาร์วัลญ่า โอลิเวร่า บาร์โบซ่า มอนเตโร่ เฟเรร่า โกเมสตา ปินเญโร่ อัลเมด้า ริเบโร่ นาสซิเมนโต้ เตเซร่า มาชาโด้ คาลดาส โรดริเกว ซานตาน่า วิเอร่า',
clubs:`ฟลาเมงโก|FLA|#c4161c|#161616|hoops
เซาเปาโล|SAO|#ffffff|#d92b2b|hoops
เกรมิโอ|GRE|#4aa3df|#161616|stripes
แอตเลติโก มิเนโร|CAM|#161616|#ffffff|stripes
บาเอีย|BAH|#ffffff|#1f5fd0|sleeves
สปอร์ต เรซิเฟ่|SPT|#d92b2b|#161616|hoops
ฟอร์ตาเลซา|FOR|#1f3f9e|#d92b2b|stripes
พัลไมรัส|PAL|#14532d|#ffffff|plain
ซานโตส|SAN|#ffffff|#161616|plain
โครินเธียนส์|COR|#ffffff|#161616|sleeves
ฟลูมิเนนเซ|FLU|#7d1128|#2f7d32|stripes
โบตาโฟโก|BOT|#161616|#ffffff|stripes
ครูไซโร|CZR|#1f3f9e|#ffffff|plain
อินเตอร์นาซิอองนาล|ITN|#d92b2b|#ffffff|plain
วาสโก ดา กามา|VAS|#161616|#ffffff|sash
วิตอเรีย|VIT|#d92b2b|#161616|hoops
บรากันติโน|RBB|#ffffff|#d92b2b|plain
เซอารา|CEA|#161616|#ffffff|stripes
แอตเลติโก พาราเนนเซ|CAP|#d92b2b|#161616|stripes
โกริติบา|CFC|#ffffff|#2f7d32|hoops`},
SA:{lv:[84,71,69,57],w:3.5,
first:'ฟาฮัด ซาเล็ม นาสเซอร์ อับดุลลาห์ ยาเซอร์ ฟิราส ซาอุด มูฮันหมัด ฮัสซาน อาลี สุลตาน ไฟซาล อัมมาร์ มาเจ็ด บันดาร์ ราเยด',
last:'อัลฮาร์บี อัลกอห์ตานี อัลมุฏัยรี อัลซะฮ์รานี อัลฆอมดี อัลชะฮ์รี อัลอุตัยบี อัลดอสซารี อัลมาลิกี อัลอะห์มัดดี อัลรอชีดี อัลญุฮานี อัลบิชี อัลอะนาซี อัลซูบัยอี อัลยามี',
clubs:`อัล ฮิลาล|HIL|#1f5fd0|#ffffff|plain
อัล อิตติฮัด|ITT|#f3c300|#161616|stripes
อัล นาสเซอร์|NAS|#ffe14d|#1f3f9e|plain
อัล อาห์ลี|AHL|#2f7d32|#ffffff|plain
อัล ก็อดซิยะห์|QAD|#d92b2b|#f3c300|half
อัล ชาบับ|SHB|#ffffff|#161616|sash
อัล ทาวูน|TAA|#f3c300|#1f5fd0|half
อัล เอตติฟาก|ETT|#2f7d32|#d92b2b|half
อัล ฟาเตห์|FAT|#1f5fd0|#2f7d32|half
อัล ฟายฮา|FAY|#f2801e|#1f5fd0|plain
ดามัค|DMK|#d92b2b|#161616|half
อัล ริยาด|RIY|#d92b2b|#161616|stripes
อัล คาลีจ|KHJ|#ffe14d|#2f7d32|half
อัล โอโครูด|OKH|#ffe14d|#c4161c|plain
อัล คูลูด|KHO|#c4161c|#ffffff|sleeves
นีออม เอสซี|NEO|#1f3f9e|#6ec1ff|plain
อัล ฮาเซม|HAZ|#d92b2b|#1f3f9e|half
อัล เวห์ดา|WEH|#c4161c|#ffffff|stripes
อัล นาจมา|NJM|#2f7d32|#ffffff|hoops
อับฮา|ABH|#4aa3df|#ffffff|plain`},
TR:{lv:[85,72,70,58],w:1.9,
first:'เอ็มเร อาหมัด เมห์เม็ต บูรัค เจม คาน เซร์คาน โอคาน เคเรม อาร์ดา ยูซุฟ ฮาคาน โอซาน เอเฟ มูรัต โวลคาน',
last:'ยิลดีริม เดมีร์ คายา เซลิก ชาฮิน อัสลาน โคช เออซเติร์ก โปลัต กูเนส อัคซอย เทคิน เออร์โดกัน บูลุต คาราโกซ เซเนอร์',
clubs:`กาลาตาซาราย|GAL|#d92b2b|#f2a01e|half
เฟเนร์บาห์เช|FEN|#ffe14d|#073b4c|stripes
เบซิคตัส|BJK|#161616|#ffffff|stripes
แทร็บซอนสปอร์|TRZ|#7d1128|#4aa3df|stripes
บาซัคเซเฮียร์|IBF|#f2801e|#073b4c|plain
ซัมซุนสปอร์|SAM|#d92b2b|#ffffff|plain
เกิซเตเป|GOZ|#ffe14d|#d92b2b|half
อลันยาสปอร์|ALN|#f2801e|#2f7d32|half
กาซิอันเท็ป|GFK|#d92b2b|#161616|half
คอนยาสปอร์|KON|#2f7d32|#ffffff|plain
อันตัลยาสปอร์|ANT|#d92b2b|#ffffff|stripes
ริเซสปอร์|RIZ|#2f7d32|#1f5fd0|half
คาซิมปาซา|KAS|#1f3f9e|#ffffff|plain
ไคเซริสปอร์|KAY|#f3c300|#d92b2b|half
เกงเซอร์บีร์ลิกี|GEB|#d92b2b|#161616|half
โคคาเอลิสปอร์|KOC|#2f7d32|#161616|stripes
ฟาติห์ คารากุมรุก|FKG|#161616|#d92b2b|half
เอยุปสปอร์|EYP|#7a2fa0|#ffe14d|stripes
บูร์ซาสปอร์|BUR|#2f9e44|#ffffff|plain
ซิวาสสปอร์|SIV|#d92b2b|#ffffff|sleeves`}};
// แฮชของชื่อและชุดเริ่มต้นก่อนเวอร์ชัน 22 ใช้เปลี่ยนชื่อทีมในเซฟเดิมเฉพาะทีมที่ผู้เล่นไม่ได้แก้
const OLD_CLUB={TH:"n01skj.19x9934 1cqw82d.f1bd2r 7afif5.mh3jod 5d82t6.1xb5pwo 6jd6r8.6bppn7 1tlqcog.32ire9 qf0mbc.oz64id 13rhldg.1qniw7j gbxszw.7bc2b2 1819de0.1u35jmw 2mgfij.1lbckx8 hxig05.52xqy5 1erxxli.1ixlu65 dg55yp.18vebq2 1e35atf.qy10x2 1auzur8.118jcpe 16aurt7.1x4cplu xva4a2.12w2arx 1mcvys2.1jtw9w2 nl2meh.g5x0rg",
JP:"mfg36h.tu1p7q 1i7tllh.gmsih3 jtnkz5.2k34j2 1meg9oa.dh2j2s qw5vit.xkdh9s 7zsyp6.b6ltfs x9amtt.1nmkr2w 1fe59lg.1480tbr 5k8abk.1pszkgv s5nhw2.5lcrh8 3owu97.yk83pv 1jrjge9.42qgvq omun9x.13cq1k6 1sopb0w.8ziyog 1x1hvyl.1l7jlq5 1bc0l5t.jmvv3w bpt7zj.1jx7z13 1pc2e4y.1db6229 1pjko8t.1568v0c 9vw8by.1dz8t5q",
EN:"hdb3tj.1l7jlq5 pfjzxh.a8biu9 1nn9049.1y1nobz 1iqhlzb.1sz3lew xf0xhu.whvcew t817d0.dhdqf6 1wsxn17.1josvea bbhokt.56ylhd 1srny82.c1u6uo 2ksbol.nre2o 1xpta5r.iq0x50 c89ma5.g7jf6j 1lqadzv.dqufk8 1pn178d.q0mfyz 1ov7qvo.6egbqh 1kzr0u8.5pijxu 10sorgv.1yc3glj i2zkjd.9dy4jd 193sjy1.1vu1fev 1vq42tq.z4996o",
ES:"wa5qbx.1vm5it6 1ee0zc9.z08u9a 1hk4gds.1waup8e zxig8d.4cjyqv 9t4t2f.18b9qqa 146wp0n.1l7l27x md0t0l.1db6229 y5tjit.1cwdazn bqwly8.tfkaf jm80if.2k34j2 1amanhm.1io78kb 191ol1j.1jx7z13 1vd2gid.1go52so 18u11bp.tqh8gh gbcxh1.1smpbbj 1nel5da.250zag 1hwgg14.90gdxs qglbcs.11l0elv ci5w3v.ylosmz 1ixm37r.1a15gpq",
IT:"2l5itj.vn2a8m 16dz066.1k0vo53 sende2.11c7zm 2wz6vg.9o33ad 948el.18vebq2 i0wgmy.3k11yi 17pb1kw.m5apys 1p1x0hv.16bddk2 1jx0oq5.c825gp 17ujmdo.1nhtii4 18aoqdy.12iua5l 1uda3ig.1dciebc e13g51.16ad11y 14av3zj.i0la2h blsn5r.1j9vwml 1wtshh0.1l7jlq5 1maq7uq.ojtt6a 1ckk9m6.555q4f 1l7qkuw.1mu70wg yg4oh6.pr8837",
DE:"1b8sxfj.1opz95g 86d73k.1e1l51b 1ruagc6.32ire9 1rjyvzg.1eaw60g 13fxv6r.1pk3aov 1fqmz53.2g8ryf 14wsr3p.1eyhws 9o2i98.1vy7t3u 147ft5h.1lbckx8 arke6m.dh5ph1 ul0m5u.wau87d 1nm6h7i.xkdh9s 18xtz40.uxqk7b 198ild5.2fks0w yg67e8.1m0sj90 15q40jp.8uu4n jpb9lf.1dir9iw 4sn1q2.mpn9s0 14ws73c.1n1138j al9wtb.1cu32z8",
FR:"11tuwh1.1orh95c 1jgbcmk.3g0wkv 1ae3yvd.1eaw60g 1glvzb6.1eiiuue 41vgrk.fu0jon yayikn.18ty9zj 1qu1zc9.185j16t 1ag61tx.lvh1rf 1021ufo.1fb5py0 1w3ymz2.xr8wd 1gjqp2k.x55dq a7p3xe.1ngceb7 xsmgfc.oxwozl pv8jb0.19w6zj5 1ppgd0e.hytez1 15h99uu.8ykhb9 lnfzfc.103v750 k0zrqd.17rvvje t7rdcy.mfk1p8 1sukyyv.7l4wsk",
US:"zss17t.1g89juq 1pzb06s.mvk6j3 fequsk.wic9qk 1ig9bqr.1joo82b r8ob50.15jxyex b636wn.yg9r7y 1spx6x8.u6jgdl 125q3zg.747epw y6offp.g8wdli 1ewafgz.dh5ph1 1mqk7m.zrgopb 1phrzkw.7y2dq3 fu5zvd.19ah3kz kmgwgf.16tv232 137risl.j9rrx5 19qu7wi.190prb2 1batlfm.g2umbd 26ozqv.1fo1hz2 1ghzt7t.141mpqj upin5g.1jysi1g",
BR:"18gf03b.ab6yv7 1d78ge9.1baea2i zdxi7b.1fz1g6a 7cgyc6.xa122t mze82x.1f4sn5p 1ukbdah.1w6j836 18c250x.u9aqtb j1r0wh.1k0m5bj hsxaqs.ad71m2 1u192xq.dqufk8 dg367h.1oqu886 1mt10r9.13orhmf 1sc55kb.uev9f1 1txpccu.1i73ttz 1wczqy8.dx4np0 1fj4l7z.17y3p1d thfhz4.14rmg6m vzvtth.11gbw8v b1ln3y.16mwjn1 82lnoz.aezfxn",
SA:"1c9d8xn.1nzdjqo sjsps.11ou0wu nuj75n.711c9e 1hy3ynx.tjl4s7 z6327n.14l3ekv df5z2k.1gyggqk 1w6tx6u.8ykhb9 4tt3i5.g2umbd x2vdqn.w7zx7s 1qsyrsv.38vbhi 6ouq10.1mhc8qh 1ndh1dm.rckf1d 1xnyn77.1988nja ncaxw7.1eso314 1brjh8b.818o0h 1u1rx1t.1f1w2oh 12b1fzo.1cj4dmz dilwky.1brfv8u 1xnoxla.1mog6wg atmtec.1nv1ipf"};
const LANDS=Object.keys(LEAGUES);
const landName=c=>natRow(c)[1];
const World={
  cache:{},
  words(c){const L=LEAGUES[c];return L&&L.first?(L.w1??=[L.first.split(' '),L.last.split(' ')]):[FIRST,LAST]},
  name(c,r=Math.random){const[f,l]=this.words(c);return f[Math.floor(r()*f.length)]+' '+l[Math.floor(r()*l.length)]},
  // ใส่สัญชาติและชื่อตามลีก: 65% เป็นคนในประเทศ ที่เหลือมาจากชาติอื่น ลีกไทยคงแบบเดิม
  dress(p,land,r=Math.random){if(land==='TH')return p;p.nat=r()<.65?land:NATS[Math.floor(r()*NAT1)][0];p.name=this.name(p.nat==='TH'||LEAGUES[p.nat]?p.nat:'',r);return p},
  coach(id,land){const c=genCoach(id);if(land!=='TH')c.name=this.name(land,seeded(hash('cn'+id)));return c},
  // ทีมต้นฉบับของลีกต่างประเทศ (ใช้ร่วมกัน ห้ามแก้ ต้อง clone ก่อน)
  base(land){
    if(this.cache[land])return this.cache[land];const L=LEAGUES[land],r=seeded(hash('league'+land)),n=seeded(hash('names'+land));
    const B=L.clubs.split('\n').map((s,i)=>{const d=i<10?0:2,k=i%10,id=land.toLowerCase()+i,t=genTeam(id,s.split('|'),i<10?1:2,L.lv[d]-(L.lv[d]-L.lv[d+1])*k/9,r);t.players.forEach(p=>this.dress(p,land,n));t.coach=this.coach(id,land);return t});return this.cache[land]=Stars.seat(B)},
  landOf(id){const m=/^([a-z]{2})\d+$/.exec(id||''),c=m&&m[1].toUpperCase();return c&&c!=='TH'&&LEAGUES[c]?c:null},
  team(id){const c=this.landOf(id);return c?this.base(c).find(t=>t.id===id):undefined}
};
