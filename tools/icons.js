// สร้างไอคอนจากตัวละครในเกม: node tools/icons.js
const zlib=require('zlib'),fs=require('fs'),path=require('path');
const X=require('../test/load')(['data.js','sprites.js'],'Buf,SKIN,drawHead,shirtPix,dark,hex');
const L={skin:2,hair:13,hairC:0,eyes:0,eyeC:0,brow:1,mouth:2,beard:0,acc:0},K={c1:'#ff4b3e',c2:'#ffd23c',pat:'stripes'};
const B=new X.Buf(40,40);for(let j=0;j<11;j++){const e=j<2?4-j*2:0;for(let i=e;i<32-e;i++){let c=X.shirtPix(K,i-5,j,22,18,i<5||i>26);if(i>25)c=X.dark(c,.15);B.p(4+i,30+j,c)}}
B.r(16,26,8,5,X.dark(X.SKIN[2],.18));X.drawHead(B,L,11,8,18,20,'f',true);B.outline();
// พื้นเต็มขอบ และย่อตัวละครให้อยู่ในเขตปลอดภัยของไอคอน maskable
const px=(u,v)=>{const x=Math.floor((u-.5)/.8*40+20),y=Math.floor((v-.2)/.8*40);const c=x>=0&&x<40&&y>=0&&y<40?B.a[y*40+x]:null;return X.hex(c||(Math.floor(u*8)%2?'#3aa655':'#2f9150'))};
const crc=b=>{let c=~0;for(const v of b){c^=v;for(let k=0;k<8;k++)c=c>>>1^(c&1?0xEDB88320:0)}return ~c>>>0};
const chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc(b));return Buffer.concat([l,b,c])};
for(const n of[180,192,512]){const raw=Buffer.alloc(n*(n*3+1));for(let y=0;y<n;y++)for(let x=0;x<n;x++)raw.set(px((x+.5)/n,(y+.5)/n),y*(n*3+1)+1+x*3);
  const h=Buffer.alloc(13);h.writeUInt32BE(n,0);h.writeUInt32BE(n,4);h.set([8,2,0,0,0],8);
  fs.writeFileSync(path.join(__dirname,'../icons/icon-'+n+'.png'),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]))}
