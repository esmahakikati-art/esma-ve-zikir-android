/* Tesbih: zikirmatiğin altında tane tane çekilen bir tesbih dizisi.
   Sayılan taneler sola, kalanlar sağa toplanır; ortadaki boşluk başparmağın yeri.
   33'lük tesbihte 11 ve 22'de durak, sonda imame. 100'lükte 33 ve 66'da durak.
   Görünüm yalnızca süs: sayının kaynağı yine Z.count. pz_bead = tesbih türü. */
'use strict';
const TS_SKINS=[
 {id:'kehribar',c:['#FFE3A3','#E0A23A','#8A4B12']},
 {id:'zumrut',c:['#9BE2BF','#2E8C64','#0A3D29']},
 {id:'sedef',c:['#FFFFFF','#EDE3CF','#A99878']},
 {id:'oltu',c:['#6B6B6B','#262626','#050505']}];
const TS={el:null,path:null,lut:null,L:0,beads:new Map(),last:null};
const TS_R=10.5,TS_SP=22.5,TS_GAP=46,TS_W=340,TS_H=112;
const tsSkin=()=>TS_SKINS.find(s=>s.id===LS.get('bead','kehribar'))||TS_SKINS[0];
/* bir turdaki tane sayısı ve durak aralığı */
function tsPer(target){if(target<=33)return target;if(target%33===0)return 33;if(target%100===0)return 100;return 33}
function tsKind(i,per){const k=(i%per)+1;if(k===per)return'imame';const st=per===100?33:(per%3===0?per/3:0);return st&&k%st===0?'durak':''}
function tsInit(){
  const host=$('#tesbih');if(!host||TS.el||!host.offsetParent)return;
  const d=`M8 14 C 70 126, 270 126, ${TS_W-8} 14`;
  host.innerHTML=`<svg viewBox="0 0 ${TS_W} ${TS_H}" aria-hidden="true"><defs>${TS_SKINS.map(s=>`<radialGradient id="tb-${s.id}" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="${s.c[0]}"/><stop offset=".55" stop-color="${s.c[1]}"/><stop offset="1" stop-color="${s.c[2]}"/></radialGradient>`).join('')}
    <linearGradient id="tb-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E2A8"/><stop offset=".5" stop-color="#C9A04A"/><stop offset="1" stop-color="#7E5C1C"/></linearGradient></defs>
    <path id="ts-cord" d="${d}" fill="none" stroke="rgba(217,180,106,.55)" stroke-width="1.4"/><g id="ts-beads"></g></svg><div class="ts-lbl" id="ts-lbl"></div>`;
  TS.el=$('#ts-beads');TS.path=$('#ts-cord');
  /* yay uzunluğu tablosu: s -> (x, y, açı) */
  const n=240,L=TS.path.getTotalLength(),lut=[];for(let k=0;k<=n;k++){const s=L*k/n,p=TS.path.getPointAtLength(s),q=TS.path.getPointAtLength(Math.min(L,s+1));lut.push([p.x,p.y,Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI])}
  TS.lut=lut;TS.L=L;
  host.addEventListener('pointerdown',e=>{e.preventDefault();tick()});
}
function tsAt(s){const L=TS.L;if(s<=0||s>=L){const k=s<=0?0:TS.lut.length-1;return[...TS.lut[k],0]}const f=s/L*(TS.lut.length-1),k=Math.floor(f),a=TS.lut[k],b=TS.lut[Math.min(k+1,TS.lut.length-1)],u=f-k;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,1]}
function tsBead(i,per){const g=document.createElementNS('http://www.w3.org/2000/svg','g'),kd=tsKind(i,per);g.setAttribute('class','tb '+kd);
  const f=kd==='imame'?'url(#tb-gold)':`url(#tb-${tsSkin().id})`;
  g.innerHTML=kd==='imame'?`<ellipse rx="8" ry="15" fill="${f}"/><ellipse rx="3.2" ry="6" cx="-2.4" cy="-5" fill="rgba(255,255,255,.35)"/>`
    :kd==='durak'?`<ellipse rx="6.5" ry="11.5" fill="url(#tb-gold)"/><ellipse rx="2" ry="4.5" cx="-1.8" cy="-4" fill="rgba(255,255,255,.4)"/>`
    :`<circle r="${TS_R}" fill="${f}"/><ellipse rx="3.6" ry="2.6" cx="-3.6" cy="-4" fill="rgba(255,255,255,.42)"/>`;
  return g}
function tsRender(){
  if(!TS.el)tsInit();if(!TS.el)return;
  const s=cur(),per=tsPer(s.c),cnt=Z.count,L=TS.L,mid=L/2,key=per+'|'+tsSkin().id;
  if(TS.key!==key){TS.beads.forEach(g=>g.remove());TS.beads.clear();TS.key=key;TS.last=null}
  const jump=TS.last==null||Math.abs(cnt-TS.last)>2;TS.el.classList.toggle('nojump',jump);
  const lo=cnt-Math.ceil(mid/TS_SP)-1,hi=cnt+Math.ceil(mid/TS_SP)+1;
  TS.beads.forEach((g,i)=>{if(i<lo||i>hi||i<0){g.remove();TS.beads.delete(i)}});
  for(let i=Math.max(0,lo);i<=hi;i++){let g=TS.beads.get(i);
    const d=i-cnt;/* d<0: çekilmiş tane, d>=0: sıradaki */
    const pos=d<0?mid-TS_GAP/2-(-d-1)*TS_SP:mid+TS_GAP/2+d*TS_SP;
    const [x,y,a,vis]=tsAt(pos);
    if(!g){g=tsBead(i,per);const [x0,y0,a0]=tsAt(d<0?pos-TS_SP:pos+TS_SP);g.style.transform=`translate(${x0}px,${y0}px) rotate(${a0}deg)`;g.style.opacity=0;TS.el.appendChild(g);void g.getBoundingClientRect()}
    g.style.transform=`translate(${x}px,${y}px) rotate(${a}deg)`;g.style.opacity=vis?(d===0?1:Math.max(.25,1-Math.abs(d+.5)*.06)):0;
    g.classList.toggle('next',d===0)}
  TS.last=cnt;
  const rounds=Math.ceil(s.c/per),r=Math.min(Math.floor(cnt/per)+1,Math.max(rounds,Math.floor(cnt/per)+1));
  $('#ts-lbl').textContent=s.c>per?t('tsRound',{a:num(Math.min(r,rounds)),b:num(rounds),n:num(per)}):'';
  $('#c-bead').textContent=t('bead_'+tsSkin().id);
}
/* durak tanesine gelince hafif çift titreşim */
function tsDurak(){const s=cur(),per=tsPer(s.c),i=Z.count-1;if(i<0||Z.count>=s.c&&(Z.count-s.c)%s.c===0)return;
  if(tsKind(i,per)&&vib&&navigator.vibrate)navigator.vibrate([22,40,22])}
$('#c-bead').onclick=()=>{const i=TS_SKINS.findIndex(s=>s.id===tsSkin().id);LS.set('bead',TS_SKINS[(i+1)%TS_SKINS.length].id);tsRender()};
window.tsRender=tsRender;window.tsDurak=tsDurak;
if(typeof VIEW!=='undefined'&&VIEW==='zikir')tsRender();
