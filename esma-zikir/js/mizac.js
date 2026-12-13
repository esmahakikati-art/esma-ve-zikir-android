/* Mizaç testi: 8 soruda ateş, hava, su ya da toprak mizacı. Ücretsiz kısa sonuç (güçlü ve zorlanılan
   yanlar, 3 esmâ, 1 zikir) ve devamı için Pınar Hanım'la birebir görüşmeye yönlendirme.
   Fal ya da kader yorumu değildir; bir öz-farkındalık aracıdır. Şimdilik yalnızca Türkçe. */
'use strict';

/* Premium abonelik planları. Fiyatlar mağazadan gelince güncellenecek; o zamana kadar burada
   yazan gösterilir. id'ler Google Play'deki abonelik planlarıyla aynı olmalı. */
const MZ_PLAN=[{id:'yillik',ad:'Yıllık',fiyat:'— TL / yıl',not:'En avantajlı'},{id:'aylik',ad:'Aylık',fiyat:'— TL / ay'}];

const MZ_E=['ates','hava','su','toprak'];
const MZ_SORU=[
 {q:'Zor bir haber aldığında ilk ne yaparsın?',a:['Hemen harekete geçer, çözüm ararım.','Birini arar, konuşarak rahatlarım.','Önce içime kapanır, derinden hissederim.','Sakin kalır, adım adım plan yaparım.']},
 {q:'Seni yakından tanıyanlar nasıl tarif eder?',a:['Cesur ve kararlı.','Neşeli ve meraklı.','Şefkatli ve anlayışlı.','Güvenilir ve sağlam.']},
 {q:'Boş bir günün olsa içinden ne gelir?',a:['Yeni bir işe başlamak, bir hedefi bitirmek.','Yeni yerler, yeni insanlar, uzun sohbetler.','Sevdiklerimle sessiz ve derin bir gün.','Evimi düzenlemek, yemek yapmak, rutinim.']},
 {q:'Seni en çok ne yorar?',a:['Yavaşlık ve kararsızlık.','Tekdüzelik ve kısıtlanmak.','Kabalık ve duyarsızlık.','Belirsizlik ve ani değişiklikler.']},
 {q:'Kırıldığında ya da öfkelendiğinde…',a:['Hemen parlarım ama çabuk geçer.','Söylenirim, sonra konuyu değiştiririm.','Kırılırım, uzun süre içimde taşırım.','Belli etmem ama kolay da unutmam.']},
 {q:'Bir karar verirken en çok neye güvenirsin?',a:['Cesaretime ve içimdeki ateşe.','Fikirlere, farklı görüşlere.','Kalbime ve sezgime.','Deneyime ve somut verilere.']},
 {q:'Kalbin şu sıralar en çok neye ihtiyaç duyuyor?',a:['Sabra ve yumuşaklığa.','Odağa ve istikrara.','Güce ve iç huzura.','Ferahlığa ve açılmaya.']},
 {q:'Hangisi seni daha çok anlatıyor?',a:['Yanan bir kandil.','Esen bir rüzgâr.','Akan bir dere.','Kök salmış bir zeytin ağacı.']}
];
const MZ={
 ates:{ad:'Ateş',renk:'#E08A57',soz:'Işığınla yol açan',
  oz:'Enerjin odaya girdiğin anda hissedilir. Harekete geçirmek, başlatmak ve korumak senin doğanda var. Ateş ısıtır ve aydınlatır; dengesini kaybettiğinde ise önce sahibini yakar.',
  guc:['Cesaret ve hızlı karar verme','Başkalarını harekete geçiren bir enerji','Haksızlık karşısında dik durmak'],
  zor:['Sabırsızlık, sonucu hemen görmek istemek','Ani öfke ve sonra gelen pişmanlık','Dinlenmeyi bilmemek, tükenene kadar yanmak'],
  esma:[[32,'Parladığın anda yumuşaklık ve geniş bir göğüs için.'],[98,'Sonucu hemen görmek isteyen kalbine sabır için.'],[5,'İçindeki kıvılcımı esenliğe çevirmek için.']],
  zikir:['istigfar','Öfke ve aceleyle yorulan kalbi serinletir.'],
  dis:'güçlü ve her şeyin kontrolünde',ic:'sabırsız bir kıvılcım'},
 hava:{ad:'Hava',renk:'#9CC3DA',soz:'Ferahlık getiren rüzgâr',
  oz:'Zihnin hızlı, merakın sonsuz. İnsanları birbirine bağlar, en ağır ortamı bile hafifletirsin. Hava her yere ulaşır; ama bir yerde durmayı öğrenmezse dağılır.',
  guc:['İletişim ve insanları bir araya getirmek','Yaratıcı fikirler, yeniliğe açıklık','Zor anlarda bile hafiflik ve neşe'],
  zor:['Dağınıklık, işleri yarım bırakmak','Seçenekler arasında kararsız kalmak','Duyguları düşünceyle geçiştirmek'],
  esma:[[54,'Dağılan dikkatine sağlamlık ve süreklilik için.'],[97,'Seçenekler arasında kaldığında doğru yönü bulmak için.'],[46,'Çok düşünceyi hikmetle birleştirmek için.']],
  zikir:['tevhid','Dağınık düşünceleri tek bir merkezde toplar.'],
  dis:'rahat ve neşeli',ic:'durmadan dönen düşünceler'},
 su:{ad:'Su',renk:'#62AFC4',soz:'Derinden hisseden kalp',
  oz:'Başkalarının söylemediğini duyar, hissettirmediğini hissedersin. Şefkatin insanlara yuva olur. Su can verir; ama sınırı olmayan su, taşıdığı her şeyle birlikte bulanır.',
  guc:['Derin empati ve şefkat','Güçlü sezgi, insanları okuyabilmek','Sadakat ve gönül bağı kurmak'],
  zor:['Başkalarının yükünü kendi yükü gibi taşımak','Hayır diyememek, sınır koyamamak','Kırgınlıkları ve kaygıyı uzun süre içinde tutmak'],
  esma:[[30,'İnce kalbine lütufla dokunması için.'],[53,'Başkalarının yükünü taşırken güç bulmak için.'],[6,'Kaygı geldiğinde güven ve emniyet için.']],
  zikir:['hasbunallah','Taşıdığın yükü asıl Sahibine bırakmayı hatırlatır.'],
  dis:'yumuşak ve uyumlu',ic:'derin bir kırılganlık'},
 toprak:{ad:'Toprak',renk:'#C49A5E',soz:'Kök salan, emek veren',
  oz:'Sözünün eri, emeğinin sahibisin. İnsanlar zor gününde sana yaslanır. Toprak besler ve taşır; ama hiç sürülmezse sertleşir, yeni tohuma kapanır.',
  guc:['Sabır, emek ve süreklilik','Güvenilirlik, verdiği sözü tutmak','Düzen kurmak, ayakları yere basmak'],
  zor:['Değişime direnmek, bildiğinden şaşmamak','Geleceğe dair bitmeyen endişe','Kendine fazla yüklenmek, dinlenmeyi hak etmediğini düşünmek'],
  esma:[[18,'Takıldığın yerde kapıların açılması için.'],[21,'Daralan kalbine genişlik ve ferahlık için.'],[47,'Kendine yüklendiğinde sevgiyle yumuşamak için.']],
  zikir:['hamd','Endişeyi şükre çevirir, kalbi genişletir.'],
  dis:'sakin ve sağlam',ic:'bırakamadığı bir endişe'}
};
const MZ_ZIT={ates:'su',su:'ates',hava:'toprak',toprak:'hava'};
const MZ_IKON={ /* klasik element üçgenleri */
 ates:'<path d="M50 14 88 82H12z"/>',hava:'<path d="M50 14 88 82H12z"/><path d="M24 58h52"/>',
 su:'<path d="M50 86 12 18h76z"/>',toprak:'<path d="M50 86 12 18h76z"/><path d="M24 42h52"/>'};
const mzIkon=(e,s=64)=>`<svg class="mz-ik" viewBox="0 0 100 100" width="${s}" height="${s}" style="--c:${MZ[e].renk}">${MZ_IKON[e]}</svg>`;
const MZ_KILIT='<svg viewBox="0 0 24 24" class="mz-kl"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

const MZS={i:0,cev:[],sira:[]};
const mzAyar=()=>LANG==='tr';
function mzKart(){
  const r=LS.get('mizac',null),on=mzAyar();
  $$('.mz-giris').forEach(c=>{c.style.display=on?'':'none';if(!on)return;
    c.querySelector('.mz-gt').textContent=r?`Mizacın: ${MZ[r.e].ad}`:'Mizacını keşfet';
    c.querySelector('.mz-gs').textContent=r?'Sonucuna ve sana iyi gelecek esmâlara dön':'Ateş, hava, su, toprak: 8 soruda hangisi sende baskın?';
    c.querySelector('.mz-gi').innerHTML=mzIkon(r?r.e:'ates',38)});
}
function mzEkran(id){$$('#mizac .mz-ek').forEach(e=>e.style.display=e.id===id?'':'none');$('#mizac').scrollTop=0}
function mzAc(){const r=LS.get('mizac',null);$('#mizac').classList.add('on');if(r)mzSonuc(r);else mzEkran('mz-bas')}
function mzKapa(){$('#mizac').classList.remove('on')}
function mzBasla(){MZS.i=0;MZS.cev=[];MZS.sira=MZ_SORU.map(()=>[0,1,2,3].sort(()=>Math.random()-.5));mzEkran('mz-test');mzSoru()}
function mzSoru(){
  const i=MZS.i,s=MZ_SORU[i];
  $('#mz-no').textContent=`Soru ${i+1} / ${MZ_SORU.length}`;$('#mz-bar').style.width=(i/MZ_SORU.length*100)+'%';
  $('#mz-q').textContent=s.q;
  $('#mz-sec').innerHTML=MZS.sira[i].map(k=>`<button class="mz-s ${MZS.cev[i]===k?'on':''}" data-k="${k}">${esc(s.a[k])}</button>`).join('');
}
function mzSec(k){
  MZS.cev[MZS.i]=k;$$('#mz-sec .mz-s').forEach(b=>b.classList.toggle('on',+b.dataset.k===k));
  if(navigator.vibrate)try{navigator.vibrate(8)}catch(e){}
  setTimeout(()=>{if(MZS.i<MZ_SORU.length-1){MZS.i++;mzSoru()}else mzHesapla()},260);
}
function mzGeri(){if(MZS.i>0){MZS.i--;mzSoru()}else mzEkran('mz-bas')}
function mzHesapla(){
  const n=[0,0,0,0];MZS.cev.forEach(k=>n[k]++);
  const son=MZS.cev[MZS.cev.length-1];
  const sira=[0,1,2,3].sort((a,b)=>n[b]-n[a]||(b===son)-(a===son)||a-b);
  const r={e:MZ_E[sira[0]],e2:MZ_E[sira[1]],p:n.map(x=>Math.round(x/MZ_SORU.length*100)),d:dkey()};
  LS.set('mizac',r);mzEkran('mz-oku');$('#mz-bar').style.width='100%';
  setTimeout(()=>{mzSonuc(r);mzKart()},1700);
}
function mzMerak(r){ /* sonucun gerçek puanlarından üretilen yarım kalan cümle */
  const A=MZ[r.e],B=MZ[r.e2],pB=r.p[MZ_E.indexOf(r.e2)],g=pB>=38?'güçlü':pB>=25?'belirgin':'sessiz';
  if(!pB)return `Cevaplarının hepsi tek bir mizaçta toplandı. Bu sık görülmez: ${A.ad.toLowerCase()} sende hem en büyük gücün hem de en kolay dengesini kaybettiğin yer. Bu kadar baskın bir ${A.ad.toLowerCase()} mizacın asıl sınandığı an genellikle`;
  if(MZ_ZIT[r.e]===r.e2)return `Sonucunda dikkatimi çeken bir şey var: ${A.ad.toLowerCase()} mizacın baskın, ama arkasında ona zıt, ${g} bir ${B.ad.toLowerCase()} duruyor (%${pB}). Bu iki zıt mizaç bir arada olunca insan dışarıdan ${A.dis} görünür, içeride ise ${B.ic} taşır. Bu gerilimin düğümlendiği yer çoğu zaman`;
  return `${A.ad} mizacına ${g} bir ${B.ad.toLowerCase()} eşlik ediyor (%${pB}). Bu ikili sana nadir bir denge veriyor; ama aynı ikili, farkında olmadan seni en çok yoran döngüyü de besliyor. Bu döngü genellikle`;
}
function mzSonuc(r){
  const m=MZ[r.e],zp=PS(m.zikir[0]);
  $('#mz-sonuc').innerHTML=`
  <div class="mz-bas">${mzIkon(r.e,86)}<div class="tag">Mizacın</div><h1>${m.ad} Mizacı</h1><div class="mz-soz">${m.soz}</div></div>
  <div class="card mt mz-bars">${MZ_E.map((e,k)=>`<div class="mz-b"><span>${MZ[e].ad}</span><i><b style="width:${r.p[k]}%;background:${MZ[e].renk}"></b></i><small>%${r.p[k]}</small></div>`).join('')}</div>
  <p class="mz-oz">${m.oz}</p>
  <div class="card mt"><div class="tag">Güçlü yanların</div><ul class="mz-l ok">${m.guc.map(x=>`<li>${x}</li>`).join('')}</ul>
    <div class="tag" style="margin-top:14px">Zorlandığın yanlar</div><ul class="mz-l zr">${m.zor.map(x=>`<li>${x}</li>`).join('')}</ul></div>
  <div class="tag mt" style="margin-top:22px">Sana iyi gelecek esmâlar</div>
  ${m.esma.map(([i,w])=>`<div class="card mz-es"><div class="ar">${NAMES[i].ar}</div><div style="flex:1"><b>${esc(yaName(i))}</b><div class="sub">${esc(mn(i))}</div><div class="mz-w">${w}</div></div><button class="chip" data-es="${i}">33 ▸</button></div>`).join('')}
  <div class="card mz-es"><div class="ar uzun">${zp?zp.a:''}</div><div style="flex:1"><b>${zp?esc(zp.t.tr):''}</b><div class="mz-w">${m.zikir[1]}</div></div><button class="chip" data-zk="${m.zikir[0]}">${zp?zp.q[0].c:33} ▸</button></div>
  <div class="card mt mz-merak"><div class="tag">Sonucunda bir şey dikkatimi çekti</div>
    <p>${mzMerak(r)} <span class="mz-bulut">hayatının belli bir alanında, çoğu zaman en yakın ilişkilerinde kendini gösterir. Bunu fark etmediğinde aynı yorgunluk tekrar tekrar gelir; fark ettiğinde ise mizacın sana yük değil kanat olur. Bunun için sana özel bir esmâ düzeni ve günlük küçük bir pratik gerekir.</span></p>
    <div class="mz-kilit">${MZ_KILIT}<span>Devamını Pınar Hanım seninle birebir konuşuyor</span></div></div>
  <div class="card mt mz-prem"><img src="avatar.jpg" alt="Pınar Özkan" class="mz-av">
    <b class="serif">Daha fazlası için Pınar Hanım'la birebir</b>
    <div class="sub">Test sana yalnızca kapıyı gösterir. Birebir görüşmede mizacını birlikte okuyup sana özel yol haritanı hazırlıyor.</div>
    <ul class="mz-l kl">
      <li>İkincil mizacın (${MZ[r.e2].ad}) ve iki mizacının seni nasıl etkilediği</li>
      <li>Mizacının en çok zorlandığı anlar ve o anlar için zikir düzeni</li>
      <li>Sana özel 40 günlük esmâ programı</li>
      <li>İlişkilerde mizacın: seni yoran ve seni tamamlayan mizaçlar</li></ul>
    <button class="btn block mt" id="mz-cta" data-prem="1">Premium'u keşfet</button></div>
  <button class="linkbtn" id="mz-pay"><svg viewBox="0 0 24 24"><path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg><span>Sonucumu paylaş</span></button>
  <button class="linkbtn" id="mz-yeni" style="margin-top:4px">Testi yeniden çöz</button>
  <p class="foot">Bu test bir öz-farkındalık aracıdır; fal, kader yorumu ya da tıbbi bir değerlendirme değildir. Mizaç anlayışı klasik ahlât (dört unsur) geleneğinden ilham alır.</p>
  <div class="mz-yapis" id="mz-yapis"><button class="btn block" data-prem="1">Daha fazlası için Pınar Hanım'la</button></div>`;
  mzEkran('mz-sonuc');
  if(window.IntersectionObserver){if(MZS.io)MZS.io.disconnect();MZS.io=new IntersectionObserver(en=>{$('#mz-yapis').classList.toggle('gizli',en[0].isIntersecting)},{root:$('#mizac')});MZS.io.observe($('#mz-cta'))}
}
function mzPremium(){
  const r=LS.get('mizac',null),m=r&&MZ[r.e];MZS.plan=MZS.plan||MZ_PLAN[0].id;
  $('#mz-premium').innerHTML=`
  <button class="linkbtn" id="mz-pgeri" style="margin:4px 0 0"><span class="chev">‹</span><span>Sonucuma dön</span></button>
  <div class="mz-bas"><img src="avatar.jpg" alt="Pınar Özkan" class="mz-av"><div class="tag">Premium</div><h1>Pınar Hanım'la birebir yol</h1>
    <div class="mz-soz">${m?`${m.ad} mizacına özel, adım adım`:'Mizacına özel, adım adım'}</div></div>
  <div class="card mt"><ul class="mz-l ok">
    <li>Mizacının tam yorumu ve ikincil mizacın${r?` (${MZ[r.e2].ad})`:''}</li>
    <li>Zorlandığın anlar için Pınar Hanım'ın hazırladığı zikir düzenleri</li>
    <li>Sana özel 40 günlük esmâ programı, günlük hatırlatmalarla</li>
    <li>Pınar Hanım'ın sesiyle rehberli zikir ve niyet programları</li>
    <li>İlişkilerde mizacın: seni yoran ve seni tamamlayan mizaçlar</li></ul></div>
  <div class="mz-plan">${MZ_PLAN.map(p=>`<button class="mz-p ${MZS.plan===p.id?'on':''}" data-plan="${p.id}">${p.not?`<em>${p.not}</em>`:''}<b>${p.ad}</b><span>${p.fiyat}</span></button>`).join('')}</div>
  <button class="btn block mt" id="mz-al">Abone ol</button>
  <button class="linkbtn" id="mz-geriyukle" style="margin-top:8px">Satın alımlarımı geri yükle</button>
  <p class="foot">Ödeme Google Play hesabından alınır. Abonelik, iptal edilmediği sürece dönem sonunda kendiliğinden yenilenir; istediğin zaman Google Play › Abonelikler'den iptal edebilirsin.</p>`;
  mzEkran('mz-premium');
}
async function mzAl(){const N=window.NATIVE;
  if(!N||!N.abone){toast('Ödeme, uygulamanın Google Play sürümünde açılacak');return}
  try{if(await N.abone(MZS.plan)){LS.set('premium',true);toast('Hoş geldin, Premium açıldı');mzSonuc(LS.get('mizac',null))}}catch(e){toast('Ödeme tamamlanamadı, tekrar dener misin?')}}
async function mzGeriYukle(){const N=window.NATIVE;
  if(!N||!N.geriYukle){toast('Geri yükleme, Google Play sürümünde çalışır');return}
  try{const ok=await N.geriYukle();LS.set('premium',!!ok);toast(ok?'Premium aboneliğin geri yüklendi':'Bu hesapta etkin abonelik bulunamadı')}catch(e){toast('Geri yüklenemedi')}}
function mzPaylas(){const r=LS.get('mizac',null);if(!r)return;const m=MZ[r.e];
  const txt=`Mizaç testinde ${m.ad} çıktım: "${m.soz}". Bana iyi gelecek esmâlar: ${m.esma.map(([i])=>nm(i)).join(', ')}. Sen hangisisin? Esmâ ve Zikir · Pınar Özkan`;
  if(window.shareText)window.shareText(txt);else if(navigator.share)navigator.share({text:txt}).catch(()=>{})}

$('#mizac').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='mz-kapa')return mzKapa();
  if(b.id==='mz-go'||b.id==='mz-yeni')return mzBasla();
  if(b.id==='mz-geri')return mzGeri();
  if(b.id==='mz-pay')return mzPaylas();
  if(b.dataset.prem)return mzPremium();
  if(b.id==='mz-pgeri')return mzSonuc(LS.get('mizac',null));
  if(b.dataset.plan){MZS.plan=b.dataset.plan;$$('.mz-p').forEach(x=>x.classList.toggle('on',x===b));return}
  if(b.id==='mz-al')return mzAl();
  if(b.id==='mz-geriyukle')return mzGeriYukle();
  if(b.classList.contains('mz-s'))return mzSec(+b.dataset.k);
  if(b.dataset.es!=null){mzKapa();startZikir([{i:+b.dataset.es,c:33}],null,null);return}
  if(b.dataset.zk){const p=PS(b.dataset.zk);if(p){mzKapa();startZikir(p.q.map(x=>({...x})),null,p.id)}}
});
$$('.mz-giris').forEach(c=>c.onclick=mzAc);
$('#mz-ikler').innerHTML=$('#mz-ikler2').innerHTML=MZ_E.map(e=>mzIkon(e,40)).join('');
mzKart();
window.mzKart=mzKart;
