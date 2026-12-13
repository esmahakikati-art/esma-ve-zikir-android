/* Niyet defteri: her gün bir niyet, isteğe bağlı "eğer–o zaman" planı ve akşam muhasebesi.
   Manevî çerçeve: "Niyet; kalbe istikameti çizer." (Abdülkâdir Geylânî Hz.'ye nispet edilen, yaygın aktarılan söz;
   belirli bir eser ve sayfa künyesi bulunamadı, Pınar Hanım'ın kaynağıyla teyit edilmeli) ve
   "Ameller ancak niyetlere göredir." (Buhârî, Bed'ü'l-vahy 1; Müslim, İmâre 155).
   Bilimsel çerçeve (abartmadan): uygulama niyetleri / eğer–o zaman planları (Gollwitzer 1999; Gollwitzer ve Sheeran 2006
   meta-analizi, 94 çalışma), ifade edici yazma (Pennebaker ve Beall 1986), şükür günlüğü (Emmons ve McCullough 2003).
   Ücretsiz: bugünkü niyet, plan, akşam muhasebesi, son 7 günün kayıtları.
   Premium (window.PREMIUM, js/mizac.js): 7 günden eski kayıtlar ve haftalık bakış. Eski kayıtlar silinmez, yalnızca kilitli görünür.
   Veri yalnızca cihazda: pz_niyet = { 'YYYY-MM-DD': {n, neden, engel, eger, yap, durum:'evet'|'kismen'|'yarin', sukur} }
   Şimdilik yalnızca Türkçe (mizaç testi gibi). */
'use strict';

const NY_SOZ={t:'Niyet; kalbe istikameti çizer.',by:'Abdülkâdir Geylânî Hz.'};
const NY_HADIS={t:'Ameller ancak niyetlere göredir.',k:'Buhârî, Bed\'ü\'l-vahy 1; Müslim, İmâre 155'};
const NY_HAZIR=['Sabırlı olmaya','Sözlerimi güzel seçmeye','Bir kalbi sevindirmeye','Şükrederek yaşamaya','Ailemle gönülden vakit geçirmeye','Bedenime iyi bakmaya','Kimseyi kırmamaya','İşimi helal ve özenle yapmaya'];
const NY_DURUM={evet:'Niyetime sadık kaldım',kismen:'Kısmen',yarin:'Yarın yeniden'};
const NY_UCRETSIZ_GUN=7;

const nyPre=()=>!!(window.PREMIUM&&PREMIUM.aktif());
const nyAyar=()=>LANG==='tr';
const nyHepsi=()=>LS.get('niyet',{});
function nyKaydet(k,v){const o=nyHepsi();if(v)o[k]=v;else delete o[k];LS.set('niyet',o)}
/* art arda niyet edilen gün sayısı (bugün yazılmadıysa dünden geriye sayar) */
function nySeri(){const o=nyHepsi();let k=dkey();if(!o[k])k=addDays(k,-1);let n=0;while(o[k]&&o[k].n){n++;k=addDays(k,-1)}return n}
const NYS={duzenle:false};

function nyKart(){const on=nyAyar(),b=$('#ny-giris');if(!b)return;b.parentElement.style.display=on?'':'none';if(!on)return;
  const g=nyHepsi()[dkey()],s=nySeri();
  $('#ny-gs').textContent=g&&g.n?(g.durum?'Bugünün niyeti tamam':'Bugünkü niyetin yazıldı'):s?`${s} gündür niyet ediyorsun`:'Güne bir niyetle başla'}

function nyAc(){NYS.duzenle=false;$('#niyet').classList.add('on');nyCiz();$('#niyet').scrollTop=0}
function nyKapa(){$('#niyet').classList.remove('on');nyKart()}

function nyCiz(){const k=dkey(),g=nyHepsi()[k],pre=nyPre();
  const form=!g||!g.n||NYS.duzenle;
  $('#ny-ic').innerHTML=`
  <div class="ny-soz"><div class="ny-tirnak">“</div><p>${esc(NY_SOZ.t)}</p><small>${esc(NY_SOZ.by)}</small>
    <div class="ny-hadis">«${esc(NY_HADIS.t)}» <span>${esc(NY_HADIS.k)}</span></div></div>
  ${form?nyForm(g||{}):nyBugun(g)}
  ${nyGecmis(pre)}
  ${pre?nyHafta():''}
  <button class="card mt nk-git" data-git="kelam"><span><b>Niyetini sözlerinle destekle</b><span class="sub">Kelam koçu: seni bloke eden kelimeleri fark et</span></span><span class="chev">›</span></button>
  <details class="card mt nk-bilim"><summary>Bilim ne diyor?</summary>
    <p><b>Eğer–o zaman planı.</b> Niyeti "Eğer şu olursa, şunu yapacağım" diye somut bir plana bağlamak, hedefe ulaşma ihtimalini belirgin biçimde artırıyor. 94 çalışmayı bir araya getiren bir analizde bu etki orta-büyük düzeyde bulundu.</p>
    <p><b>Yazmak.</b> Duygu ve düşünceleri birkaç dakika yazıya dökmek, zihni toparlamaya ve duyguyu düzenlemeye yardım ediyor. Etkisi kişiden kişiye değişse de kolay ve zararsız bir alışkanlık.</p>
    <p><b>Şükür.</b> Her gün şükrettiğin bir şeyi yazmak, dikkati hayatındaki iyiliklere çeviriyor; çalışmalarda iyi oluşla ilişkili bulundu.</p>
    <p class="nk-kay">Kaynaklar: Gollwitzer (1999), American Psychologist; Gollwitzer ve Sheeran (2006), Advances in Experimental Social Psychology; Pennebaker ve Beall (1986), Journal of Abnormal Psychology; Emmons ve McCullough (2003), Journal of Personality and Social Psychology. Bu defter bir tedavi değildir; zor bir dönemdeysen bir uzmana danışmaktan çekinme.</p>
  </details>
  <p class="foot">Yazdıkların yalnızca bu telefonda kalır, hiçbir yere gönderilmez.<br>Pınar Özkan</p>`;
}
function nyForm(g){return `
  <div class="card mt ny-form">
    <div class="tag">${esc(fmtDate(dkey()))} · Bugünkü niyetim</div>
    <textarea id="ny-n" rows="3" maxlength="400" placeholder="Bugün … niyet ediyorum.">${esc(g.n||'')}</textarea>
    <div class="ny-hz">${NY_HAZIR.map(h=>`<button class="chip" data-hz="${esc(h)}">${esc(h)}</button>`).join('')}</div>
    <label class="ny-l">Kalbimdeki sebep <span>(isteğe bağlı)</span><input id="ny-neden" maxlength="160" placeholder="Bunu kimin için, ne için istiyorum?" value="${esc(g.neden||'')}"></label>
    <label class="ny-l">Önüme çıkabilecek engel <span>(isteğe bağlı)</span><input id="ny-engel" maxlength="160" placeholder="Ör. yorgunken sabrım azalıyor" value="${esc(g.engel||'')}"></label>
    <div class="ny-l">Eğer–o zaman planım <span>(isteğe bağlı)</span>
      <div class="ny-plan"><em>Eğer</em><input id="ny-eger" maxlength="120" placeholder="sinirlendiğimi fark edersem" value="${esc(g.eger||'')}"></div>
      <div class="ny-plan"><em>o zaman</em><input id="ny-yap" maxlength="120" placeholder="üç nefes alıp bir istiğfar çekeceğim" value="${esc(g.yap||'')}"></div></div>
    <button class="btn block mt" id="ny-yaz">Niyetimi kalbime yaz</button>
    ${NYS.duzenle?'<button class="linkbtn" id="ny-vazgec">Vazgeç</button>':''}
  </div>`}
function nyBugun(g){return `
  <div class="card mt ny-bugun">
    <div class="tag">${esc(fmtDate(dkey()))} · Bugünkü niyetim</div>
    <p class="ny-metin">${esc(g.n)}</p>
    ${g.neden?`<div class="ny-alt"><span>Kalbimdeki sebep</span>${esc(g.neden)}</div>`:''}
    ${g.eger&&g.yap?`<div class="ny-alt"><span>Planım</span>Eğer ${esc(g.eger)}, o zaman ${esc(g.yap)}.</div>`:g.engel?`<div class="ny-alt"><span>Dikkat edeceğim engel</span>${esc(g.engel)}</div>`:''}
    <button class="linkbtn" id="ny-duzenle">Düzenle</button>
  </div>
  <div class="card mt ny-aksam">
    <div class="tag">Akşam muhasebesi</div>
    <b class="serif">Bugün niyetime ne kadar sadık kaldım?</b>
    <div class="ny-durum">${Object.entries(NY_DURUM).map(([d,a])=>`<button class="chip ${g.durum===d?'on':''}" data-durum="${d}">${a}</button>`).join('')}</div>
    <label class="ny-l">Bugün neye şükrediyorum?<input id="ny-sukur" maxlength="200" placeholder="Küçük ya da büyük, bir şey yaz" value="${esc(g.sukur||'')}"></label>
    <button class="btn ghost block mt" id="ny-sk">Şükrümü kaydet</button>
    ${g.durum==='yarin'?'<p class="sub ny-sef">Olsun. Niyet, düştüğün yerden yeniden kalkmaktır; yarın yeni bir sayfa.</p>':''}
  </div>`}
function nyGecmis(pre){const o=nyHepsi(),bugun=dkey(),sinir=addDays(bugun,-(NY_UCRETSIZ_GUN-1));
  const L=Object.keys(o).filter(k=>k<bugun&&o[k]&&o[k].n).sort().reverse();if(!L.length)return'';
  const acik=pre?L:L.filter(k=>k>=sinir),kilitli=L.length-acik.length,s=nySeri();
  return `<div class="card mt"><div class="row between"><b class="serif" style="font-size:19px">Defterim</b><span class="sub">${s?s+' gün seri':''}</span></div>
    ${acik.map(k=>{const g=o[k];return `<div class="ny-sat"><div class="ny-tar">${esc(fmtDate(k))}${g.durum?` · <i class="d-${g.durum}">${esc(NY_DURUM[g.durum])}</i>`:''}</div><div>${esc(g.n)}</div>${g.sukur?`<div class="ny-sk">Şükür: ${esc(g.sukur)}</div>`:''}</div>`}).join('')}
    ${kilitli?`<button class="ny-kilit" data-prem="1"><svg viewBox="0 0 24 24" class="mz-kl"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>${kilitli} eski kayıt Premium'da seni bekliyor</button>`:''}
  </div>`}
function nyHafta(){const o=nyHepsi();let gun=0,puan=0,sayili=0;const sk=[];
  for(let i=0;i<7;i++){const k=addDays(dkey(),-i),g=o[k];if(!g||!g.n)continue;gun++;
    if(g.durum){sayili++;puan+=g.durum==='evet'?1:g.durum==='kismen'?.5:0}if(g.sukur)sk.push(g.sukur)}
  const oran=sayili?Math.round(puan/sayili*100):null;
  return `<div class="card mt mz-prem ny-hafta"><div class="tag">Premium · Haftalık bakış</div>
    <div class="ny-hs"><div><b>${gun}/7</b><span>gün niyet ettin</span></div><div><b>${oran==null?'—':'%'+oran}</b><span>niyetine sadakat</span></div></div>
    ${sk.length?`<div class="ny-alt" style="text-align:left"><span>Bu hafta şükrettiklerin</span>${sk.slice(0,5).map(esc).join(' · ')}</div>`:'<div class="sub">Akşam muhasebesini doldurdukça burada haftanın özeti belirir.</div>'}</div>`}

function nyYaz(){const n=$('#ny-n').value.trim();if(!n){toast('Önce niyetini yaz');$('#ny-n').focus();return}
  const k=dkey(),eski=nyHepsi()[k]||{};
  nyKaydet(k,{...eski,n,neden:$('#ny-neden').value.trim(),engel:$('#ny-engel').value.trim(),eger:$('#ny-eger').value.trim(),yap:$('#ny-yap').value.trim()});
  NYS.duzenle=false;toast('Niyetin kalbine yazıldı');nyCiz();nyKart()}

$('#niyet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='ny-kapa')return nyKapa();
  if(b.dataset.hz){const a=$('#ny-n');a.value=b.dataset.hz+' niyet ediyorum.';a.focus();return}
  if(b.id==='ny-yaz')return nyYaz();
  if(b.id==='ny-duzenle'){NYS.duzenle=true;return nyCiz()}
  if(b.id==='ny-vazgec'){NYS.duzenle=false;return nyCiz()}
  if(b.dataset.durum){const k=dkey(),g=nyHepsi()[k];if(!g)return;g.durum=g.durum===b.dataset.durum?undefined:b.dataset.durum;nyKaydet(k,g);nyCiz();nyKart();return}
  if(b.id==='ny-sk'){const k=dkey(),g=nyHepsi()[k];if(!g)return;g.sukur=$('#ny-sukur').value.trim();nyKaydet(k,g);toast(g.sukur?'Elhamdülillah, kaydedildi':'Kaydedildi');nyCiz();return}
  if(b.dataset.prem)return window.PREMIUM&&PREMIUM.ac();
  if(b.dataset.git==='kelam'){nyKapa();if(window.kmAc)kmAc();return}
});
$('#ny-giris').onclick=nyAc;
window.nyAc=nyAc;window.nyKart=nyKart;
nyKart();
if(window.PREMIUM){PREMIUM.fayda('Niyet ve kelam defterinin tüm geçmişi, haftalık bakış');PREMIUM.dinle(()=>{if($('#niyet').classList.contains('on'))nyCiz()})}
