/* Paylaşım kartı: 1080×1920 (Instagram hikâyesi) PNG. Şablonlar: günün esması, Cuma, mübarek gün.
   Metin olarak yalnızca uygulamadaki kaynaklı özlü sözler ve esma anlamları kullanılır; kaynak kartın üzerinde yazılır. */
'use strict';
const CW=1080,CH=1920,GOLD='#D9B46A',GOLD2='#EBCB86',IVORY='#F4EAD2';
const loadImg=src=>new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=src});
function wrapLines(ctx,text,maxW){const words=String(text).split(/\s+/),lines=[];let cur='';
  for(const w of words){const tst=cur?cur+' '+w:w;if(ctx.measureText(tst).width>maxW&&cur){lines.push(cur);cur=w}else cur=tst}if(cur)lines.push(cur);return lines}
function fitText(ctx,text,font,size,maxW,maxLines,min=30){let s=size,lines;
  for(;s>=min;s-=2){ctx.font=font.replace('{s}',s);lines=wrapLines(ctx,text,maxW);if(lines.length<=maxLines)break}return{s,lines}}
function star8(ctx,x,y,r){ctx.beginPath();for(let k=0;k<16;k++){const a=Math.PI/8*k,rr=k%2?r*.62:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath()}
function cardBase(ctx){
  const g=ctx.createRadialGradient(CW/2,CH*.32,80,CW/2,CH*.45,CH*.75);g.addColorStop(0,'#1d4a33');g.addColorStop(.55,'#12301f');g.addColorStop(1,'#08150e');
  ctx.fillStyle=g;ctx.fillRect(0,0,CW,CH);
  ctx.save();ctx.globalAlpha=.07;ctx.strokeStyle=GOLD2;ctx.lineWidth=2;
  for(let y=-60;y<CH+120;y+=150)for(let x=(y/150%2?75:0)-60;x<CW+120;x+=150){star8(ctx,x,y,46);ctx.stroke()}ctx.restore();
  ctx.strokeStyle=GOLD;ctx.lineWidth=3;ctx.strokeRect(44,44,CW-88,CH-88);
  ctx.globalAlpha=.55;ctx.lineWidth=1.5;ctx.strokeRect(58,58,CW-116,CH-116);ctx.globalAlpha=1;
  [[44,44],[CW-44,44],[44,CH-44],[CW-44,CH-44]].forEach(([x,y])=>{ctx.fillStyle=GOLD;star8(ctx,x,y,16);ctx.fill()})}
function circleImg(ctx,im,cx,cy,r,square){ctx.save();ctx.beginPath();if(square){const R=r*.2;ctx.roundRect(cx-r,cy-r,r*2,r*2,R)}else ctx.arc(cx,cy,r,0,Math.PI*2);ctx.closePath();
  ctx.shadowColor='rgba(235,203,134,.35)';ctx.shadowBlur=60;ctx.fillStyle='#0c1d15';ctx.fill();ctx.shadowBlur=0;ctx.clip();
  const s=Math.max(r*2/im.width,r*2/im.height);ctx.drawImage(im,cx-im.width*s/2,cy-im.height*s/2,im.width*s,im.height*s);ctx.restore();
  ctx.beginPath();if(square)ctx.roundRect(cx-r,cy-r,r*2,r*2,r*.2);else ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle=GOLD;ctx.lineWidth=6;ctx.stroke()}
function medalCanvas(ctx,i,cx,cy,r,md){if(md){ctx.save();ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=50;ctx.shadowOffsetY=20;ctx.drawImage(md,cx-r*1.12,cy-r*1.12,r*2.24,r*2.24);ctx.restore();
    const ar=NAMES[i].ar;ctx.fillStyle='#4a2a0e';ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='rtl';let s=190;do{ctx.font=`700 ${s}px Amiri`;s-=6}while(ctx.measureText(ar).width>r*1.25&&s>50);ctx.fillText(ar,cx,cy-r*.04);ctx.direction='ltr';return}
  const g=ctx.createRadialGradient(cx-r*.3,cy-r*.35,r*.1,cx,cy,r);g.addColorStop(0,'#fbf1d6');g.addColorStop(.7,'#ecd6a4');g.addColorStop(1,'#c9a35c');
  ctx.save();ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=50;ctx.shadowOffsetY=20;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();ctx.restore();
  [[r,'#e3bf72',8],[r+10,'#6b4a1c',6],[r*.86,'rgba(107,74,28,.45)',2]].forEach(([rr,c,w])=>{ctx.beginPath();ctx.arc(cx,cy,rr,0,Math.PI*2);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()});
  const ar=NAMES[i].ar;ctx.fillStyle='#3d2a10';ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='rtl';
  let s=200;do{ctx.font=`700 ${s}px Amiri`;s-=6}while(ctx.measureText(ar).width>r*1.5&&s>60);ctx.fillText(ar,cx,cy-r*.08);ctx.direction='ltr'}

async function drawCard(kind,o={}){
  await Promise.all(['700 80px Amiri','600 60px Cinzel','600 60px "Cormorant Garamond"','italic 500 60px "Cormorant Garamond"','400 40px Jost'].map(f=>document.fonts&&document.fonts.load(f).catch(()=>0)));
  const c=document.createElement('canvas');c.width=CW;c.height=CH;const ctx=c.getContext('2d');cardBase(ctx);
  const rtl=LANG==='ar',serif=rtl?'Amiri':'"Cormorant Garamond"',sans=rtl?'Amiri':'Jost';ctx.direction=rtl?'rtl':'ltr';ctx.textAlign='center';ctx.textBaseline='alphabetic';
  const i=o.i!=null?o.i:dayIdx(),z=SOZLER.length?SOZLER[dayIdx(dkey(),SOZLER.length)]:null;
  // üst başlık
  const tag=o.tag?o.tag:kind==='esma'?t('dayName'):kind==='cuma'?t('cardCumaTag'):t('cardHolyTag');
  ctx.fillStyle=GOLD;ctx.font=rtl?'700 44px Amiri':'600 36px Cinzel';if(!rtl&&'letterSpacing' in ctx)ctx.letterSpacing='8px';
  ctx.fillText(rtl?tag:tag.toLocaleUpperCase(LOCALE()),CW/2,190);if('letterSpacing' in ctx)ctx.letterSpacing='0px';
  let y;
  if(kind==='esma'){
    const src=img(i),im=src&&await loadImg(src);
    if(im)circleImg(ctx,im,CW/2,600,330,SQ.includes(i+1));else{const md=await loadImg('img/madalyon.webp');medalCanvas(ctx,i,CW/2,600,310,md)}
    y=1060;if(!im||rtl){ctx.fillStyle=GOLD2;ctx.font=`600 ${rtl?96:92}px ${rtl?'Amiri':'"Cormorant Garamond"'}`;ctx.fillText(rtl?NAMES[i].ar:nm(i),CW/2,y);y+=40}
    else y-=40;
    ctx.fillStyle=IVORY;const m=fitText(ctx,mn(i),`italic 500 {s}px ${serif}`,58,820,3,40);ctx.font=`italic 500 ${m.s}px ${serif}`;
    m.lines.forEach(l=>{y+=m.s*1.25;ctx.fillText(l,CW/2,y)});y+=70;
  }else{
    const title=o.title||(kind==='cuma'?t('cardCuma'):t('cardHoly',{n:o.ev[LANG]||o.ev.tr}));
    const im=await loadImg(kind==='cuma'?'kapi.jpg':'semazen.jpg');if(im)circleImg(ctx,im,CW/2,560,280,false);
    ctx.fillStyle=GOLD2;const tt=fitText(ctx,title,`600 {s}px ${rtl?'Amiri':'"Cormorant Garamond"'}`,96,900,2,56);ctx.font=`600 ${tt.s}px ${rtl?'Amiri':'"Cormorant Garamond"'}`;
    y=930;tt.lines.forEach(l=>{y+=tt.s*1.15;ctx.fillText(l,CW/2,y)});
    if(o.date){ctx.fillStyle=GOLD;ctx.font=`400 38px ${sans}`;y+=80;ctx.fillText(o.date,CW/2,y)}
    if(o.note){ctx.fillStyle=IVORY;ctx.font=`italic 500 50px ${serif}`;y+=86;ctx.fillText(o.note,CW/2,y)}y+=90;
  }
  // söz bloğunu kalan alanda dikeyde ortala
  if(z){const q0=fitText(ctx,'“'+(z[LANG]||z.tr)+'”',`500 {s}px ${serif}`,60,840,Math.max(2,Math.floor((CH-390-y)/80)-2),34);
    const blk=60+q0.lines.length*q0.s*1.3+q0.s*1.1+44;y+=Math.max(0,(CH-390-y-blk)/2)}
  // ayraç
  ctx.strokeStyle=GOLD;ctx.globalAlpha=.7;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(CW/2-170,y);ctx.lineTo(CW/2-30,y);ctx.moveTo(CW/2+30,y);ctx.lineTo(CW/2+170,y);ctx.stroke();ctx.globalAlpha=1;
  ctx.fillStyle=GOLD;star8(ctx,CW/2,y,13);ctx.fill();y+=40;
  // özlü söz (kaynaklı)
  if(z){const room=CH-390-y;const txt=rtl?'«'+(z[LANG]||z.tr)+'»':'“'+(z[LANG]||z.tr)+'”';const q=fitText(ctx,txt,`500 {s}px ${serif}`,60,840,Math.max(2,Math.floor(room/80)-2),34);
    ctx.fillStyle=IVORY;ctx.font=`500 ${q.s}px ${serif}`;q.lines.forEach(l=>{y+=q.s*1.3;ctx.fillText(l,CW/2,y)});
    ctx.fillStyle=GOLD2;ctx.font=`400 ${Math.max(28,Math.round(q.s*.62))}px ${sans}`;y+=q.s*1.1;ctx.fillText('— '+(z.by[LANG]||z.by.tr),CW/2,y);
    ctx.globalAlpha=.7;ctx.font=`400 26px ${sans}`;y+=44;const srcTxt=z.src.replace(/\s*\/\s*sunnah\.com.*$/,'').replace(/\s*—\s*«.*$/,'');ctx.fillText(srcTxt,CW/2,y);ctx.globalAlpha=1}
  // imza: Pınar Özkan'ın fotoğrafı ve uygulama adı
  const av=await loadImg('avatar.jpg'),sy=CH-130;
  if(av){ctx.save();ctx.beginPath();ctx.arc(CW/2,sy-95,46,0,Math.PI*2);ctx.clip();ctx.drawImage(av,CW/2-46,sy-141,92,92);ctx.restore();
    ctx.beginPath();ctx.arc(CW/2,sy-95,46,0,Math.PI*2);ctx.strokeStyle=GOLD;ctx.lineWidth=3;ctx.stroke()}
  ctx.fillStyle=GOLD2;ctx.font=rtl?'700 40px Amiri':'600 30px Cinzel';if(!rtl&&'letterSpacing' in ctx)ctx.letterSpacing='4px';
  ctx.fillText(t('cardSig'),CW/2,sy);if('letterSpacing' in ctx)ctx.letterSpacing='0px';
  return c}

/* Önizleme sayfası: kart görünür, "Paylaş" sistemin paylaşım menüsünü açar */
let CARD=null;
async function openCard(kind,o={}){toast(t('cardMaking'));const c=await drawCard(kind,o);CARD={url:c.toDataURL('image/png'),name:`esma-zikir-${kind}-${dkey()}.png`,canvas:c};
  $('#card-img').src=CARD.url;openSheetEl('#card-sheet')}
$('#card-share').onclick=async()=>{if(!CARD)return;
  if(window.NATIVE&&NATIVE.shareImage){const ok=await NATIVE.shareImage(CARD.url.split(',')[1],CARD.name);if(ok===false)toast(t('cardFail'));return}
  const blob=await new Promise(r=>CARD.canvas.toBlob(r,'image/png'));const f=new File([blob],CARD.name,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return}
  const a=document.createElement('a');a.href=CARD.url;a.download=CARD.name;document.body.appendChild(a);a.click();a.remove();toast(t('cardSaved'))};
