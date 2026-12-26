// โหมดเต็มจอ: Android/คอมใช้ Fullscreen API, iPhone ใช้เปิดจากไอคอนหน้าโฮม
const Scr={
  root:document.documentElement,
  el:()=>document.fullscreenElement||document.webkitFullscreenElement||null,
  can(){return !!(this.root.requestFullscreen||this.root.webkitRequestFullscreen)&&(document.fullscreenEnabled??document.webkitFullscreenEnabled??true)},
  // เปิดจากไอคอนหน้าโฮมอยู่แล้ว จึงไม่มีแถบเบราว์เซอร์
  app:()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches||(matchMedia('(display-mode:fullscreen)').matches&&!Scr.el()),
  ios:()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),
  label(){return this.el()?'ออกจากเต็มจอ':'เต็มจอ'},
  async toggle(){
    if(this.el()){try{await(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{}return true}
    if(!this.can())return false;
    try{await(this.root.requestFullscreen||this.root.webkitRequestFullscreen).call(this.root,{navigationUI:'hide'})}catch{return false}
    if(matchMedia('(pointer:coarse)').matches)try{await screen.orientation.lock('landscape')}catch{} // บางเครื่องไม่ให้ล็อก ผู้เล่นหมุนเองได้
    return true},
  help(){return this.ios()
    ?'<h2>เล่นเต็มจอบน iPhone</h2><div class="log"><p>1. เปิดหน้านี้ใน Safari แล้วกดปุ่มแชร์</p><p>2. เลือก "เพิ่มไปยังหน้าจอโฮม" ถ้ามีตัวเลือก "เปิดเป็นเว็บแอป" ให้เปิดไว้</p><p>3. เปิดเกมจากไอคอนบนหน้าโฮม เกมจะเป็นแนวนอนให้เอง</p></div><p class="mut">เซฟในไอคอนหน้าโฮมแยกจากเซฟใน Safari ถ้าเล่นไว้แล้ว ให้ส่งออกไฟล์เซฟในหน้าตั้งค่า แล้วนำเข้าในไอคอน</p>'
    :'<h2>เบราว์เซอร์นี้ไม่ให้เปิดเต็มจอ</h2><p>ลองเปิดเกมใน Chrome หรือเลือก "เพิ่มลงในหน้าจอหลัก" จากเมนูเบราว์เซอร์ แล้วเปิดจากไอคอน</p>'}
};
