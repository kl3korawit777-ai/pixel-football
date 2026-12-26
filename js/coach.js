// โค้ช: ปรับแผนกลางนัด รายชื่อให้จ้าง และภารกิจในโหมดอาชีพ ไม่ยุ่งกับหน้าจอ
const COACH_POOL=[3,4,5,2,3,4,5,3].map((lv,i)=>({...genCoach('pool'+i,lv),style:STYLE_KEYS[1+i%5]}));
const REVIEW=[45,60,75];
Object.assign(Match.prototype,{
  // แผนที่โค้ชอยากใช้ตามสกอร์และเวลา
  coachWant(t,min){const d=this.score[t]-this.score[1-t],base=this.base[t];if(d<=-2||(d<0&&min>=60))return'atk';if(d>=1&&min>=75)return'def';if(d>=2&&min>=60)return'cnt';return base},
  // ทบทวนตอนพักครึ่ง นาที 60 และ 75 ทีมที่ผู้เล่นคุมเองได้แค่คำแนะนำ
  coachReview(){
    const min=REVIEW[this.revI];if(min===undefined||this.clock<min||(min===45&&this.half<2))return;this.revI++;
    for(const t of[0,1]){const c=coachOf(this.teams[t]);if(Math.random()>.5+c.lv*.1)continue;const k=this.coachWant(t,min);if(k===this.style[t])continue;
      if(t===this.human&&!this.lock)this.on('advise',{t,k,c});else{this.setStyle(t,k);this.on('style',{t,k,c})}}}
});
// ภารกิจ: [คีย์, ข้อความ, จำนวนฐานต่อนัด 6 นาที (0 = ไม่นับจำนวน), ตำแหน่งที่ใช้, ค่าพลังที่ได้ XP, วัดผล]
const MISSIONS=[
 ['pass','ส่งบอลสำเร็จ # ครั้ง',10,['CB','LB','RB','DM','CM','AM','LW','RW'],'pas',e=>e.s.pc],
 ['tackle','แย่งบอลสำเร็จ # ครั้ง',2,['CB','LB','RB','DM','CM'],'def',e=>e.s.tk],
 ['shot','ยิงเข้ากรอบ # ครั้ง',2,['ST','LW','RW','AM'],'sho',e=>e.s.on],
 ['goal','ยิงหรือส่งให้เพื่อนยิงประตู',0,['ST','LW','RW','AM','CM'],'dri',e=>e.s.g+e.s.a>0],
 ['clean','ทีมไม่เสียประตู',0,['GK','CB','LB','RB','DM'],'phy',(e,m)=>!m.score[1-e.t]],
 ['save','เซฟ # ครั้ง',2,['GK'],'gk',e=>e.s.sv],
 ['form','ทำคะแนนฟอร์มให้ถึง 6.8',0,null,'phy',e=>e.s.rate>=6.8],
 ['win','พาทีมชนะ',0,null,'pac',(e,m)=>m.score[e.t]>m.score[1-e.t]]];
const Mission={
  row:k=>MISSIONS.find(x=>x[0]===k),
  pick:pos=>pick(MISSIONS.filter(x=>!x[3]||x[3].includes(pos)))[0],
  // จำนวนที่ต้องทำ ปรับตามเวลานัดและครึ่งหนึ่งถ้าลงเป็นตัวสำรอง
  need(k,mins,late){const b=Mission.row(k)[2];return b?Math.max(1,Math.round(b*clamp(mins/6,.5,2)*(late?.5:1))):0},
  text(k,mins,late){return Mission.row(k)[1].replace('#',Mission.need(k,mins,late))},
  done(k,m,e){if(!e)return false;const v=Mission.row(k)[5](e,m),n=Mission.need(k,m.mins,m.o.startMin>0);return n?v>=n:!!v}
};
