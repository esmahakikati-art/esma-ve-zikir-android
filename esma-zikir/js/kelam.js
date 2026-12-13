/* Kelam koçu: insanı bloke eden kelimeleri fark etmek ve yeniden çerçevelemek.
   Manevî çerçeve Pınar Hanım'ın anlattığı gibidir: "çok zor" diyen zorlukla, "keşke" diyen pişmanlıkla, "hep" diyen aynı
   döngüyle yaşar. Bilimsel çerçeve, kelimelerin sihirle sonuç yarattığını iddia etmez: kişinin kendine söylediği söz dikkati,
   duyguyu ve bir sonraki adımı etkiler. Kalıplar Bilişsel Davranışçı Terapi'deki düşünce hatalarına (Beck 1979; Burns 1980)
   ve bilişsel yeniden çerçeveleme araştırmalarına dayanır; "henüz" için Dweck (2006); kendini izleme/fark etme için Korotitsch
   ve Nelson-Gray (1999).
   Ücretsiz: cümle analizi ve önerilen yeni cümle, kelime sözlüğü, günün kelimesi ve "Fark ettim" sayacı, son 7 günün defteri.
   Premium (window.PREMIUM): 7 günden eski defter, haftalık bakış (en çok yakalanan kelimeler), her kalıba eşlik eden esmâ.
   KM_KALIP[].es (esmâ eşleşmeleri ve notları) TASLAKTIR, Pınar Hanım'ın onayından geçmeli.
   Veri yalnızca cihazda: pz_kelam = { fark:{'YYYY-MM-DD':{kalipId:sayı}}, defter:[{d:'YYYY-MM-DD',eski,yeni,k:[kalipId]}] }
   Şimdilik yalnızca Türkçe. */
'use strict';

/* Türkçe harfleri de kelime sayan sınırlar (JS'teki \b ş, ç, ğ... harflerini tanımaz) */
const KM_S='(?<!\\p{L})',KM_E='(?!\\p{L})';
const kmRx=s=>new RegExp(KM_S+'(?:'+s+')'+KM_E,'giu');
/* id, rx: yakalanan ifade, ad: ekranda, tur: psikolojideki adı, neden: neden bloke eder, yerine: önerilen söz,
   yap(eşleşme): cümle içinde otomatik dönüşüm (yoksa yalnızca öneri gösterilir), es: [esmâ sırası, not] (Premium) */
const KM_KALIP=[
 {id:'zor',rx:kmRx('(?:çok|aşırı|fazla|inanılmaz|o kadar|en)\\s+zor\\p{L}*|zor(?:dur|du|muş)?'),ad:'Çok zor',tur:'Büyütme (felaketleştirme)',
  neden:'Bir işi daha başlamadan dağ gibi gösterir. Zihin "zor" etiketini görünce kaçacak yer arar, sen de ilk adımı ertelersin.',
  yerine:'Zorlayıcı ama adım adım öğreniyorum.',yap:m=>/^(çok|aşırı|fazla|inanılmaz|o kadar|en)\s/i.test(m)||/^zor$/i.test(m)?'zorlayıcı ama adım adım öğreniyorum':null,
  es:[18,'Kapalı görünen kapının açılması için.']},
 {id:'yapamam',rx:kmRx('\\p{L}{2,}[ae]m[ae]m|(?:yap|ed|başar|becer|dayan|kalk|çık|bırak|vazgeç|affed|unut|bitir|toparlan|kurtul|sığ|katlan|güven|baş ed)[ae]m[ıi]yorum'),hayir:/^(iste|bekle|söyle|ara|dinle|izle|ekle|bağla|topla|anla|sakla|ağla)m/i,ad:'Yapamam',tur:'Sabit zihniyet, kendini etiketleme',
  neden:'"Yapamam" bir kapıyı kilitler; "henüz yapamıyorum" ise öğrenmeye açık bırakır. Beyin, kendine söylenen sınırı bir hüküm gibi alır.',
  yerine:'Henüz yapamıyorum, öğreniyorum.',yap:m=>{const w=m.toLocaleLowerCase('tr').replace(/([ae])m([ae])m$/i,(x,a)=>a==='a'?'amıyorum':'emiyorum');return 'henüz '+w},
  es:[53,'Gücünün yetmediğini düşündüğün yerde güç bulmak için.']},
 {id:'keske',rx:kmRx('keşke'),ad:'Keşke',tur:'Geçmişe takılma (ruminasyon)',
  neden:'Keşke, enerjini değiştiremeyeceğin geçmişte tutar. Yaşananı inkâr etmeden, dersini alıp yüzünü bugüne çevirmek gerekir.',
  yerine:'Bundan ne öğrendim? Bundan sonra … seçiyorum.',yap:null,
  es:[46,'Yaşananın içindeki hikmeti görebilmek için.']},
 {id:'hep',rx:kmRx('hep|her zaman|hiçbir zaman|asla|herkes|hiç kimse|kimse'),ad:'Hep, asla, herkes',tur:'Aşırı genelleme',
  neden:'Tek bir olayı bütün hayata yayar. "Hep böyle oluyor" diyen, aksini gösteren anları görmez olur ve aynı döngüyü taşır.',
  yerine:'Bu sefer böyle oldu. Bazen…',yap:m=>({'hep':'bu sefer','her zaman':'bazen','herkes':'bazı insanlar','hiç kimse':'bazı insanlar','kimse':'bazı insanlar'})[m.toLocaleLowerCase('tr')]||null,
  es:[94,'Döngünün kırılıp yeni ve güzel bir sayfa açılması için.']},
 {id:'zorunda',rx:kmRx('zorundayım|zorunda\\p{L}*|mecburum|mecbur\\p{L}*|\\p{L}{2,}m[ae]l[ıi]y[ıi]m'),ad:'Zorundayım, -malıyım',tur:'Zorunluluk cümleleri',
  neden:'Hayatı bir yük listesine çevirir, içten gelen isteği söndürür. Aynı işi "seçiyorum" diye yapmak hem yükü hafifletir hem sahiplenmeyi artırır.',
  yerine:'Seçiyorum, çünkü…',yap:m=>{const l=m.toLocaleLowerCase('tr');if(/^(zorundayım|mecburum)$/.test(l))return 'seçiyorum';const x=m.match(/^(\p{L}+)m([ae])l[ıi]y[ıi]m$/iu);return x?x[1]+'m'+(x[2]==='a'?'ak':'ek')+' istiyorum':null},
  es:[97,'Doğru seçimi görebilmek için.']},
 {id:'felaket',rx:kmRx('felaket\\p{L}*|berbat\\p{L}*|mahvoldum|mahvolduk|rezalet\\p{L}*|her şey bitti|bitti artık'),ad:'Berbat, felaket, mahvoldum',tur:'Felaketleştirme',
  neden:'Bir aksiliği bir yıkıma çevirir. Beden de buna göre alarm verir; kaygı artar, çözüm yolları görünmez olur.',
  yerine:'İstediğim gibi gitmedi, toparlanabilirim.',yap:m=>{const l=m.toLocaleLowerCase('tr');if(l.startsWith('mahvol'))return 'zor bir an yaşıyorum';if(l.includes('bitti'))return 'bu bölüm kapandı';if(l.startsWith('berbat'))return 'istediğim gibi değil';return 'zorlayıcı'},
  es:[9,'Kırılan yerlerin onarılması için.']},
 {id:'sanssiz',rx:kmRx('şanssız\\p{L}*|bahtsız\\p{L}*|benim kaderim bu|bana hiç\\s+\\p{L}+'),ad:'Şanssızım',tur:'Öğrenilmiş çaresizlik',
  neden:'Olanları kalıcı ve değişmez bir hüküm gibi okur. Kendini çaresiz hisseden insan denemeyi bırakır.',
  yerine:'Bu sefer istediğim olmadı. Bir sonraki adımım…',yap:m=>/^şanssız/i.test(m)?'bu sefer istediğim olmadı':null,
  es:[30,'Görmediğin incelikteki lütfu fark etmek için.']},
 {id:'yaolursa',rx:kmRx('ya\\s+(?!da(?!\\p{L}))[^.?!,]{0,40}?\\p{L}*[rz]s[ae]\\p{L}*'),ad:'Ya … olursa',tur:'Kaygı, geleceği felaket gibi okuma',
  neden:'Henüz olmamış bir şeyi şimdiden yaşatır. Zihin "ya olursa" sorusunu cevapsız bırakınca kaygı büyür.',
  yerine:'Eğer … olursa, şunu yapacağım: …',yap:null,
  es:[52,'Elinden geleni yapıp gerisini O\'na bırakmak için.']},
 {id:'imkansiz',rx:kmRx('imkânsız\\p{L}*|imkansız\\p{L}*|nasılsa olmaz|olmaz bu iş|hayatta olmaz'),ad:'İmkânsız',tur:'Sonuca atlama (falcılık)',
  neden:'Sonucu denemeden ilan eder. Kapıyı çalmadan kapalı olduğuna karar vermek gibidir.',
  yerine:'Henüz yolunu bulmadım.',yap:m=>/^imk[âa]ns[ıi]z$/i.test(m)?'henüz yolunu bulmadığım bir şey':/olmaz/i.test(m)?'henüz yolunu bulmadım':null,
  es:[68,'Her şeye gücü yetene dayanmak için.']},
 {id:'etiket',rx:kmRx('(?:aptal|beceriksiz|işe yaramaz|değersiz|yetersiz|salak|ezik)(?:ın|in|un|ün|yım|yim|ım|im|um|üm)?'),ad:'Beceriksizim, yetersizim',tur:'Kendini etiketleme',
  neden:'Bir hatayı kimliğe çevirir. "Hata yaptım" ile "ben beceriksizim" arasında dağlar kadar fark vardır.',
  yerine:'Bu konuda öğrenen biriyim.',yap:m=>/(yım|yim|ım|im|um|üm)$/i.test(m)?'bu konuda öğrenen biriyim':'bu konuda öğrenen biri',
  es:[47,'Kendine sevgi ve şefkatle bakabilmek için.']},
 {id:'bikti',rx:kmRx('bıktım|bezdim|usandım|tükendim'),ad:'Bıktım, tükendim',tur:'Duyguyu hükme çevirme',
  neden:'Yorgunluk gerçek ve önemlidir; ama "bıktım" bir son gibi kapanır. İhtiyacını adlandırmak bir sonraki adımı gösterir.',
  yerine:'Dinlenmeye ve desteğe ihtiyacım var.',yap:()=>'dinlenmeye ihtiyacım var',
  es:[5,'Yorgun kalbe esenlik ve huzur için.']},
 {id:'ama',rx:kmRx('ama|fakat'),ad:'Ama',tur:'Olumluyu geçersiz kılma',
  neden:'"İyi gidiyor ama…" dendiğinde zihin yalnızca "ama"dan sonrasını duyar. "Ve" ikisini birlikte tutar.',
  yerine:'… ve …',yap:()=>'ve',
  es:[35,'Az görünenin kıymetini görebilmek için.']}
];
const KM_UCRETSIZ_GUN=7;
const kmPre=()=>!!(window.PREMIUM&&PREMIUM.aktif());
const kmAyar=()=>LANG==='tr';
const kmVeri=()=>LS.get('kelam',{fark:{},defter:[]});
const kmK=id=>KM_KALIP.find(k=>k.id===id);
/* günün kelimesi: yalnızca otomatik dönüşümü olan kalıplar arasında, her gün bir sonraki */
const KM_GUNLUK=['zor','yapamam','hep','zorunda','felaket','imkansiz','etiket','bikti','ama','keske','yaolursa','sanssiz'];
const kmGunun=()=>kmK(KM_GUNLUK[dayIdx(dkey(),KM_GUNLUK.length)]);

/* cümledeki kalıpları bul: [{k, i, n, m}] (çakışanlarda önce gelen kalır) */
function kmBul(s){const r=[];
  KM_KALIP.forEach(k=>{k.rx.lastIndex=0;let m;while((m=k.rx.exec(s))){if(!(k.hayir&&k.hayir.test(m[0])))r.push({k,i:m.index,n:m[0].length,m:m[0]});if(!m[0].length)k.rx.lastIndex++}});
  r.sort((a,b)=>a.i-b.i||b.n-a.n);const o=[];let son=-1;r.forEach(x=>{if(x.i>=son){o.push(x);son=x.i+x.n}});return o}
const kmBuyuk=(s,ilk)=>ilk?s.replace(/^\p{L}/u,c=>c.toLocaleUpperCase('tr')):s;
function kmIsaretle(s,L){let h='',p=0;L.forEach(x=>{h+=esc(s.slice(p,x.i))+`<mark>${esc(x.m)}</mark>`;p=x.i+x.n});return h+esc(s.slice(p))}
function kmDonustur(s,L){let o='',p=0;L.forEach(x=>{const y=x.k.yap&&x.k.yap(x.m);o+=s.slice(p,x.i)+(y?kmBuyuk(y,x.i===0||/[.!?]\s*$/.test(s.slice(0,x.i))):x.m);p=x.i+x.n});return o+s.slice(p)}

function kmKart(){const on=kmAyar(),b=$('#km-giris');if(!b)return;b.parentElement.style.display=on?'':'none';if(!on)return;
  const f=kmVeri().fark[dkey()]||{},n=Object.values(f).reduce((a,b)=>a+b,0);
  $('#km-gs').textContent=n?`Bugün ${n} kez fark ettin`:`Bugünün kelimesi: "${kmGunun().ad}"`}

const KMS={metin:''};
function kmAc(){$('#kelam').classList.add('on');kmCiz();$('#kelam').scrollTop=0}
function kmKapa(){$('#kelam').classList.remove('on');kmKart()}

function kmCiz(){const pre=kmPre(),g=kmGunun(),f=kmVeri().fark[dkey()]||{};
  $('#km-ic').innerHTML=`
  <div class="km-bas"><img src="avatar.jpg" alt="Pınar Özkan" class="mz-av"><h1>Sözünü Seç</h1>
    <p class="sub">Pınar Hanım'ın sık sık anlattığı gibi: "Çok zor" diyen zorluklarla, "keşke" diyen pişmanlıklarla, "hep" diyen aynı döngülerle buluşur. Söz kalpten çıkar, kalbe döner. Burada seni bloke eden kelimeleri fark edip yerine yol açan sözler koyacağız.</p></div>
  <div class="card mt km-gun"><div class="tag">Günün kelimesi</div>
    <div class="km-gk"><s>${esc(g.ad)}</s><span class="chev">›</span><b>${esc(g.yerine)}</b></div>
    <div class="sub">Bugün bu kelimeyi ağzından çıkarken ya da aklından geçerken her yakaladığında dokun. Fark etmek, değişimin ilk adımıdır.</div>
    <button class="btn block mt" id="km-fark" data-k="${g.id}">Fark ettim · <span>${f[g.id]||0}</span></button></div>
  <div class="card mt"><div class="tag">Cümleni dönüştür</div>
    <textarea id="km-t" rows="3" maxlength="400" placeholder="Aklındaki cümleyi olduğu gibi yaz. Ör. Bu iş çok zor, hep aynı şeyler oluyor.">${esc(KMS.metin)}</textarea>
    <div id="km-sonuc"></div></div>
  ${kmDefter(pre)}
  ${pre?kmHafta():''}
  <div class="card mt"><b class="serif" style="font-size:19px">Kelime sözlüğü</b><div class="sub">Dokun, neden bloke ettiğini ve yerine ne diyebileceğini gör.</div>
    ${KM_KALIP.map(k=>`<details class="km-soz"><summary><s>${esc(k.ad)}</s><span>${esc(k.yerine)}</span></summary><div class="km-tur">${esc(k.tur)}</div><p>${esc(k.neden)}</p>${kmEsma(k,pre)}</details>`).join('')}</div>
  <button class="card mt nk-git" data-git="niyet"><span><b>Sözünü bir niyete bağla</b><span class="sub">Niyet defteri: güne doğru bir niyetle başla</span></span><span class="chev">›</span></button>
  <details class="card mt nk-bilim"><summary>Bilim ne diyor?</summary>
    <p><b>Kelimeler sihir değil, yön verir.</b> Bir kelime tek başına hayatını değiştirmez. Ama kendine sık söylediğin sözler neye dikkat ettiğini, nasıl hissettiğini ve bir sonraki adımda ne yaptığını etkiler. Davranış da zamanla hayatı şekillendirir.</p>
    <p><b>Düşünce hataları.</b> "Hep", "asla", "felaket", "zorundayım" gibi kalıplar, Bilişsel Davranışçı Terapi'de aşırı genelleme, felaketleştirme ve zorunluluk cümleleri diye tanımlanır. Bu düşünceleri fark edip daha dengeli bir cümleyle yeniden kurmak (bilişsel yeniden çerçeveleme), en çok araştırılmış yöntemlerden biridir.</p>
    <p><b>"Henüz" kelimesi.</b> "Yapamam" yerine "henüz yapamıyorum" demek, yeteneği sabit değil gelişebilir gören bakışı destekler.</p>
    <p><b>Fark etmek.</b> Bir alışkanlığı saymak ve kaydetmek, o alışkanlığın kendisini değiştirmeye başlar. "Fark ettim" sayacı bu yüzden var.</p>
    <p class="nk-kay">Kaynaklar: Beck (1979), Cognitive Therapy of Depression; Burns (1980), Feeling Good; Dweck (2006), Mindset; Korotitsch ve Nelson-Gray (1999), Psychological Assessment. Bu bölüm bir tedavi değildir; zor bir dönemdeysen bir uzmana danışmaktan çekinme.</p>
  </details>
  <p class="foot">Yazdıkların yalnızca bu telefonda kalır, hiçbir yere gönderilmez.<br>Pınar Özkan</p>`;
  kmAnaliz()}
function kmEsma(k,pre){if(!k.es)return'';const [i,not]=k.es;
  return pre?`<div class="km-es"><div style="flex:1"><b>${esc(yaName(i))}</b><div class="mz-w">${esc(not)}</div></div><button class="chip" data-es="${i}">33 ▸</button></div>`
    :`<button class="km-es km-kl" data-prem="1"><svg viewBox="0 0 24 24" class="mz-kl"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span>Bu kelimeye eşlik eden esmâ Premium'da</span></button>`}
function kmAnaliz(){const s=KMS.metin=$('#km-t').value,o=$('#km-sonuc');if(!s.trim()){o.innerHTML='';return}
  const L=kmBul(s),pre=kmPre();
  if(!L.length){o.innerHTML=`<p class="km-temiz">Bu cümlede seni bloke eden bir kalıp görmedim. Güzel söylemişsin.</p>`;return}
  const yeni=kmDonustur(s,L),ids=[...new Set(L.map(x=>x.k.id))];
  o.innerHTML=`<div class="km-isa">${kmIsaretle(s,L)}</div>
    ${ids.map(id=>{const k=kmK(id);return `<div class="km-bul"><div class="row between"><b>${esc(k.ad)}</b><span class="km-tur">${esc(k.tur)}</span></div><p>${esc(k.neden)}</p><div class="km-yer">Yerine: <i>${esc(k.yerine)}</i></div>${kmEsma(k,pre)}</div>`}).join('')}
    <label class="ny-l">Yeni cümlen <span>(dilediğin gibi düzelt)</span><textarea id="km-y" rows="3" maxlength="400">${esc(yeni)}</textarea></label>
    <button class="btn block mt" id="km-kaydet">Kelam defterime ekle</button>`}
function kmDefter(pre){const D=kmVeri().defter;if(!D.length)return'';const sinir=addDays(dkey(),-(KM_UCRETSIZ_GUN-1));
  const acik=pre?D:D.filter(x=>x.d>=sinir),kilitli=D.length-acik.length;
  return `<div class="card mt"><b class="serif" style="font-size:19px">Kelam defterim</b>
    ${acik.slice(0,pre?60:20).map(x=>`<div class="km-def"><div class="ny-tar">${esc(fmtDate(x.d))}</div><s>${esc(x.eski)}</s><b>${esc(x.yeni)}</b></div>`).join('')}
    ${kilitli?`<button class="ny-kilit" data-prem="1"><svg viewBox="0 0 24 24" class="mz-kl"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>${kilitli} eski dönüşüm Premium'da seni bekliyor</button>`:''}</div>`}
function kmHafta(){const F=kmVeri().fark,top={};
  for(let i=0;i<7;i++){const f=F[addDays(dkey(),-i)]||{};for(const k in f)top[k]=(top[k]||0)+f[k]}
  const L=Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,4),max=L.length?L[0][1]:1,tum=Object.values(top).reduce((a,b)=>a+b,0);
  return `<div class="card mt mz-prem km-hafta"><div class="tag">Premium · Haftalık bakış</div>
    ${L.length?`<b class="serif">Bu hafta ${tum} kez fark ettin</b>${L.map(([k,n])=>`<div class="mz-b"><span>${esc(kmK(k).ad.split(',')[0])}</span><i><b style="width:${n/max*100}%;background:var(--foil)"></b></i><small>${n}</small></div>`).join('')}
      <div class="sub">En sık yakaladığın kelime: "${esc(kmK(L[0][0]).ad)}". Bu hafta onun yerine "${esc(kmK(L[0][0]).yerine)}" demeyi dene.</div>`
    :'<div class="sub">Kelime yakaladıkça ve cümle dönüştürdükçe burada haftanın özeti belirir.</div>'}</div>`}
function kmFark(ids){const v=kmVeri(),k=dkey();v.fark[k]=v.fark[k]||{};ids.forEach(id=>v.fark[k][id]=(v.fark[k][id]||0)+1);LS.set('kelam',v)}
function kmKaydet(){const s=$('#km-t').value.trim(),y=$('#km-y').value.trim();if(!s||!y)return;
  const ids=[...new Set(kmBul(s).map(x=>x.k.id))],v=kmVeri();
  v.defter.unshift({d:dkey(),eski:s,yeni:y,k:ids});if(v.defter.length>500)v.defter.length=500;LS.set('kelam',v);kmFark(ids);
  KMS.metin='';toast('Yeni sözün defterine yazıldı');kmCiz()}

$('#kelam').addEventListener('input',e=>{if(e.target.id==='km-t')kmAnaliz()});
$('#kelam').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='km-kapa')return kmKapa();
  if(b.id==='km-fark'){kmFark([b.dataset.k]);const f=kmVeri().fark[dkey()]||{};b.querySelector('span').textContent=f[b.dataset.k]||0;if(navigator.vibrate)navigator.vibrate(15);return}
  if(b.id==='km-kaydet')return kmKaydet();
  if(b.dataset.prem)return window.PREMIUM&&PREMIUM.ac();
  if(b.dataset.es!=null){kmKapa();startZikir([{i:+b.dataset.es,c:33}],null,null);return}
  if(b.dataset.git==='niyet'){kmKapa();if(window.nyAc)nyAc();return}
});
$('#km-giris').onclick=kmAc;
window.kmAc=kmAc;window.kmKart=kmKart;
kmKart();
if(window.PREMIUM){PREMIUM.fayda('Kelam koçunda her kelimeye eşlik eden esmâ');PREMIUM.dinle(()=>{if($('#kelam').classList.contains('on'))kmCiz()})}
