/* Zeytin ağacı görünümü (Nur 24/35: "...mübarek bir zeytin ağacından tutuşturulur; onun yağı, ateş
   dokunmasa bile neredeyse ışık verir"). Zikirmatiğin tam ekran hâli: her dokunuşta saksıya bir damla
   düşer, ağaç kurudan yeşile döner, turun son çeyreğinde kendiliğinden ışır.
   Sayının kaynağı yine Z.count ve tick(): istatistik, tur sonu ekranı, Birlikte Zikir aynen çalışır. */
'use strict';
const AG={on:false,last:null};
function agacP(){const s=cur(),c=Z.count;if(c<=0)return 0;const r=c%s.c;return c>=s.c&&r===0?1:r/s.c}
function agacRender(){
  if(!AG.on)return;const s=cur(),p=agacP(),e=1-Math.pow(1-p,1.6);
  $('#ag-ar').textContent=arOf(s);$('#ag-tr').textContent=label(s);
  $('#ag-n').textContent=num(Z.count);$('#ag-of').textContent='/'+num(s.c);
  $('#ag-step').textContent=$('#c-step').textContent;
  const y=$('#ag-yesil');y.style.opacity=e.toFixed(3);y.style.filter=`saturate(${.6+.4*p}) brightness(${.85+.15*p})`;
  $('#ag-hale').style.opacity=p<.75?0:((p-.75)/.25).toFixed(2);
  $('#agac').classList.toggle('tamam',p>=1);
  $('#ag-z').innerHTML=PRESETS.filter(x=>x.id!=='serbest'&&x.id!=='tesbihat').map(x=>`<button class="ag-c ${Z.preset===x.id&&!Z.prog?'on':''}" data-p="${x.id}">${esc(x.t[LANG])}</button>`).join('');
}
function agacEl(c,css){const d=document.createElement('div');d.className=c;if(css)Object.assign(d.style,css);$('#ag-sahne').appendChild(d);return d}
function agacDamla(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const d=agacEl('ag-damla');
  d.addEventListener('animationend',()=>{d.remove();const h=agacEl('ag-halka');h.addEventListener('animationend',()=>h.remove());
    for(let i=0;i<3;i++){const s=agacEl('ag-isil',{left:(22+Math.random()*56)+'%',top:(47+Math.random()*20)+'%',animationDelay:(i*.12)+'s'});s.addEventListener('animationend',()=>s.remove())}});
}
function agacAc(){AG.on=true;$('#agac').classList.add('on');agacRender();const b=$('#ag-z .on');if(b)b.scrollIntoView({inline:'center',block:'nearest'})}
function agacKapa(){AG.on=false;$('#agac').classList.remove('on')}
$('#c-agac').onclick=agacAc;$('#agac-close').onclick=agacKapa;
$('#ag-undo').onclick=()=>$('#c-undo').click();
$('#ag-z').addEventListener('click',e=>{const b=e.target.closest('.ag-c');if(!b)return;const pb=$(`#presets .preset[data-p="${b.dataset.p}"]`);if(pb)pb.click()});
$('#ag-tap').addEventListener('pointerdown',e=>{e.preventDefault();agacDamla();tick()});
window.agacRender=agacRender;
