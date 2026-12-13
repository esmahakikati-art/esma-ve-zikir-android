/* Özel günler: mübarek günler (js/dates.js HOLY) ve nafile oruç günleri.
   Ücretsiz: her günün yanında Hatırlat zili, nafile oruç günleri listesi, "Bu günü sevdiğine hatırlat" paylaşım kartı,
             zil açık oruç günlerinde sahur ve iftar bildirimi (konum seçiliyse vakitler prayer.js'ten).
   Premium (window.PREMIUM, js/mizac.js): oruç takibi (nafile/kaza, kaza borcu) ve Pınar Hanım'ın özel gün rehberi.
   Açıklamalarda sevap sayısı ya da vaat yazılmaz; yalnızca ne olduğu ve kaynağı yazılır (ucaylar.js ile aynı ilke).
   Veri yalnızca cihazda: pz_zil = { 'id@YYYY-MM-DD': true/false }, pz_oruc = { g:{'YYYY-MM-DD':'n'|'k'}, kaza:0 } */
'use strict';

/* Nafile oruç günleri. Tarihler, dates.js'teki Diyanet tarihlerinden çıkan hicrî ay başlarına göredir:
   1 Recep 1448 = 10.12.2026 (Miraç 27 Recep), 1 Şaban = 09.01.2027 (Berat 15 Şaban), 1 Ramazan = 08.02.2027,
   1 Şevval = 09.03.2027, 1 Zilhicce = 07.05.2027 (Arefe 9 Zilhicce), 1 Muharrem 1449 = 06.06.2027,
   1 Safer = 05.07.2027 ve 1 Rebiülevvel = 03.08.2027 (Mevlid 12 Rebiülevvel), 1 Recep 1449 = 29.11.2027.
   Zilkade 1448 ile Rebiülâhir, Cemâziyelevvel ve Cemâziyelâhir 1449'un başı Diyanet listesinden çıkmıyor; Diyanet'in
   hicrî takvimine bakmadan bu aylar için Eyyâm-ı Bîz eklemeyin. Zilhicce'nin 13'ü bayramın 4. günü olduğu için o ay yok.
   g: tür (ORUC_TUR), d: ilk gün, n: kaç gün, ay: hicrî ay adı, aralik: o aralıkta istenen gün tutulur (her gün değil) */
window.ORUC=[
 {g:'bid',d:'2026-12-22',n:3,ay:{tr:'Recep',en:'Rajab',ar:'رجب'}},
 {g:'bid',d:'2027-01-21',n:3,ay:{tr:'Şaban',en:'Sha\'ban',ar:'شعبان'}},
 {g:'sevval',d:'2027-03-12',n:26,aralik:true},
 {g:'bid',d:'2027-03-21',n:3,ay:{tr:'Şevval',en:'Shawwal',ar:'شوال'}},
 {g:'arefe',d:'2027-05-15',n:1},
 {g:'asure',d:'2027-06-14',n:2},
 {g:'bid',d:'2027-06-18',n:3,ay:{tr:'Muharrem',en:'Muharram',ar:'محرم'}},
 {g:'bid',d:'2027-07-17',n:3,ay:{tr:'Safer',en:'Safar',ar:'صفر'}},
 {g:'bid',d:'2027-08-15',n:3,ay:{tr:'Rebiülevvel',en:'Rabi\' al-Awwal',ar:'ربيع الأول'}},
 {g:'bid',d:'2027-12-11',n:3,ay:{tr:'Recep',en:'Rajab',ar:'رجب'}}
];
const ORUC_TUR={
 bid:{tr:'Eyyâm-ı Bîz orucu',en:'The White Days fast',ar:'صيام الأيام البيض',
  x:{tr:'Hicrî ayın 13, 14 ve 15. günleri',en:'13th, 14th and 15th of the lunar month',ar:'الثالث عشر والرابع عشر والخامس عشر من الشهر الهجري'},
  a:{tr:'Ayın dolunaya yakın, en aydınlık üç gecesinin gündüzleri. Peygamber Efendimiz (s.a.v.) her ay üç gün oruç tutmak isteyene bu üç günü tavsiye etmiştir.',
     en:'The days of the three brightest nights of the month, around the full moon. The Prophet (peace be upon him) advised those who wish to fast three days a month to choose these days.',
     ar:'أيام الليالي الثلاث الأكثر إضاءة في الشهر حول البدر. أوصى النبي ﷺ من أراد صيام ثلاثة أيام من الشهر أن يصوم هذه الأيام.'},
  k:'Tirmizî, Savm 54; Nesâî, Sıyâm 84'},
 sevval:{tr:'Şevval\'de altı gün oruç',en:'Six days of Shawwal',ar:'ست من شوال',
  x:{tr:'Bayramdan sonra Şevval ayı içinde',en:'During Shawwal, after Eid',ar:'خلال شوال بعد العيد'},
  a:{tr:'Ramazan Bayramı\'ndan sonra Şevval ayı içinde tutulan altı gün oruç. Art arda ya da ayrı ayrı tutulabilir.',
     en:'Six days of fasting in Shawwal after Eid al-Fitr. They may be kept in a row or on separate days.',
     ar:'صيام ستة أيام من شوال بعد عيد الفطر، متتابعة أو متفرقة.'},
  k:'Müslim, Sıyâm 204'},
 arefe:{tr:'Arefe orucu',en:'Fast of the Day of Arafah',ar:'صيام يوم عرفة',
  x:{tr:'Kurban Bayramı\'ndan önceki gün (9 Zilhicce)',en:'The day before Eid al-Adha (9 Dhu al-Hijjah)',ar:'اليوم الذي يسبق عيد الأضحى (9 ذي الحجة)'},
  a:{tr:'Kurban Bayramı\'ndan önceki gün. Hacda olmayanların bu günü oruçla geçirmesi tavsiye edilmiştir.',
     en:'The day before Eid al-Adha. Those not on pilgrimage are encouraged to fast on this day.',
     ar:'اليوم الذي يسبق عيد الأضحى، ويُستحب صيامه لغير الحاج.'},
  k:'Müslim, Sıyâm 196'},
 asure:{tr:'Aşure orucu',en:'Fast of Ashura',ar:'صيام عاشوراء',
  x:{tr:'14-15 ya da 15-16 Haziran, iki gün',en:'14-15 or 15-16 June, two days',ar:'14-15 أو 15-16 يونيو، يومان'},
  a:{tr:'Muharrem\'in 10. günü olan Aşure, tek başına değil bir gün öncesi ya da sonrasıyla birlikte iki gün tutulur.',
     en:'Ashura, the 10th of Muharram, is kept together with the day before or the day after, as two days.',
     ar:'يوم عاشوراء، العاشر من محرم، يُصام مع يوم قبله أو بعده.'},
  k:'Müslim, Sıyâm 133-134'}
};
/* Pınar Hanım'ın özel gün rehberi (Premium). İçeriği Pınar Özkan verecek; null olanlar "hazırlanıyor" görünür.
   Anahtar: ORUC türü (bid, sevval, arefe, asure) ya da HOLY id'si (regaip, mirac, berat, kadir, mevlid, asure...).
   Biçim: {tr:{t:'Başlık',p:['Paragraf'],z:[{s:'istigfar',c:100}] ya da [{i:esmaSırası,c:33}]}, en:{...}, ar:{...}} */
window.REHBER={};

/* ---------- yardımcılar ---------- */
const gunKey=e=>(e.id||e.g)+'@'+e.d;
const gunAd=e=>e.g?(ORUC_TUR[e.g][LANG]||ORUC_TUR[e.g].tr)+(e.ay?' · '+(e.ay[LANG]||e.ay.tr):''):(e[LANG]||e.tr);
const gunAlt=e=>e.g?(ORUC_TUR[e.g].x[LANG]||ORUC_TUR[e.g].x.tr):e.x?(e.x[LANG]||e.x.tr):'';
const gunSon=e=>addDays(e.d,(e.n||1)-1);
const gunTarih=e=>(e.n||1)>1?fmtDate(e.d)+' – '+fmtDate(gunSon(e)):fmtDate(e.d);
const gunOruc=e=>!!e.g;
const gunPre=()=>!!(window.PREMIUM&&PREMIUM.aktif());
/* Zil: oruç günlerinde varsayılan kapalı; mübarek günlerde "Mübarek gün hatırlatmaları" anahtarı ne ise o */
function zilAcik(e){const z=LS.get('zil',{}),k=gunKey(e);return k in z?!!z[k]:gunOruc(e)?false:LS.get('holy',true)}
window.zilHoly=zilAcik;
function gunWhen(e){const d=dayDiff(dkey(),e.d);if(d<=0&&dkey()<=gunSon(e))return t(e.k==='night'?'tonight':'today');if(d===1)return t(e.k==='night'?'tomorrowNight':'tomorrow');return t('inDays',{n:num(d)})}
function gunHepsi(from=dkey()){return [...(window.HOLY||[]),...window.ORUC].filter(e=>gunSon(e)>=from).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)}
function gunBul(k){return [...(window.HOLY||[]),...window.ORUC].find(e=>gunKey(e)===k)}

async function zilDegis(e){const on=!zilAcik(e);if(on&&window.NATIVE&&!await ensureNotifPerm())return;
  const z=LS.get('zil',{});z[gunKey(e)]=on;LS.set('zil',z);scheduleNotifs();
  if(!window.NATIVE)toast(t('gZilWeb'));else toast(on?(gunOruc(e)&&!e.aralik?(LOC_?t('gZilOrucOn'):t('gZilNoLoc')):t('gZilOn')):t('gZilOff'));
  gunCiz()}
const ZIL_SVG='<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>';
const zilBtn=(e,cls='')=>`<button class="gzil ${cls} ${zilAcik(e)?'on':''}" data-zil="${esc(gunKey(e))}" aria-label="${esc(t('gZil'))}" aria-pressed="${zilAcik(e)}">${ZIL_SVG}</button>`;

/* ---------- ana ekran kartı (app.js renderHoly yerine) ---------- */
renderHoly=function(){const c=$('#holy-card');const e=gunHepsi()[0],fri=new Date().getDay()===5;
  if(!e&&!fri){c.style.display='none';return}c.style.display='';
  const d=e?dayDiff(dkey(),e.d):99,show=e&&d<=7?e:null;
  $('#holy-tag').textContent=show?t(gunOruc(show)?'gOrucTag':'holyTag'):fri?t('cardCumaTag'):t('holyNextTag');
  $('#holy-name').textContent=show||!fri?gunAd(e):t('cardCuma');
  const alt=e&&gunAlt(e);$('#holy-when').textContent=show||!fri?`${gunTarih(e)} · ${gunWhen(e)}`+(alt?` · ${alt}`:''):'';
  $('#holy-share').style.display=show||fri?'':'none';
  $('#holy-share').onclick=()=>show?gunPaylas(show):openCard('cuma',{});
  const z=$('#holy-zil');if(show||!fri){z.outerHTML=zilBtn(e).replace('class="gzil','id="holy-zil" class="gzil')}else z.style.display='none';
  $('#holy-name').onclick=()=>e&&(show||!fri)&&gunAc(gunKey(e))};

/* ---------- liste (app.js renderHolyList yerine) ---------- */
let G_SEKME='hepsi';
renderHolyList=function(){const td=dkey();
  $('#g-tab').innerHTML=['hepsi','oruc'].map(s=>`<button class="chip ${G_SEKME===s?'on':''}" data-s="${s}">${t(s==='hepsi'?'gTabAll':'gTabOruc')}</button>`).join('');
  $$('#g-tab .chip').forEach(b=>b.onclick=()=>{G_SEKME=b.dataset.s;renderHolyList()});
  const L=gunHepsi(addDays(td,-1)).filter(e=>G_SEKME==='hepsi'||gunOruc(e));
  $('#holy-list').innerHTML=L.map(e=>{const now=e.d<=td&&td<=gunSon(e),alt=gunAlt(e);
    return `<div class="hrow ${now?'now':''} ${gunOruc(e)?'or':''}"><button class="gsatir" data-ac="${esc(gunKey(e))}"><b>${esc(gunAd(e))}</b>${alt?`<small>${esc(alt)}</small>`:''}<span>${esc(gunTarih(e))}</span></button>${zilBtn(e)}</div>`}).join('');
  $('#holy-src').textContent=t('holySrc',{s:HOLY_SRC[LANG]||HOLY_SRC.tr})+(G_SEKME==='oruc'?' '+t('gOrucSrc'):'');
  $('#holy-on').checked=LS.get('holy',true);$('#holy-notif').style.display=window.NATIVE?'':'none';
  $('#g-takip-s').textContent=gunPre()?t('gTakipSub',{n:num(orucYil().top)}):t('gPremSub');
  $('#g-takip').classList.toggle('kilit',!gunPre())};

/* ---------- gün ayrıntısı ---------- */
let G_ACIK=null;
function gunAc(k){const e=gunBul(k);if(!e)return;G_ACIK=k;gunDetay(e);openSheetEl('#gun-sheet')}
function gunDetay(e){const o=gunOruc(e),T=o?ORUC_TUR[e.g]:null;
  $('#gd-tag').textContent=t(o?'gOrucTag':e.k==='night'?'gGeceTag':'holyTag');
  $('#gd-ad').textContent=gunAd(e);
  const alt=gunAlt(e);$('#gd-tarih').textContent=gunTarih(e)+' · '+gunWhen(e)+(alt&&!o?' · '+alt:'');
  $('#gd-acik').textContent=o?(T.a[LANG]||T.a.tr):'';$('#gd-acik').style.display=o?'':'none';
  $('#gd-kay').textContent=o?t('gKaynak',{k:T.k}):'';$('#gd-kay').style.display=o?'':'none';
  const z=zilAcik(e);$('#gd-zil').innerHTML=ZIL_SVG+`<span>${t(z?'gZilAcik':'gZil')}</span>`;$('#gd-zil').classList.toggle('on',z);
  $('#gd-zil-s').textContent=!window.NATIVE?t('gZilWeb'):o&&!e.aralik?(LOC_?t('gZilOrucSub'):t('gZilNoLoc')):t('gZilSub');
  $('#gd-zil').onclick=()=>zilDegis(e);
  $('#gd-pay').onclick=()=>gunPaylas(e);
  /* Premium: rehber ve (oruç günlerinde) takip */
  const pre=gunPre(),rk=(e.g||e.id);
  $('#gd-reh').classList.toggle('kilit',!pre);$('#gd-reh-s').textContent=pre?(REHBER[rk]?t('gRehAc'):t('gRehYakin')):t('gPremSub');
  $('#gd-reh').onclick=()=>{if(!gunPre())return PREMIUM&&PREMIUM.ac();if(!REHBER[rk]){toast(t('gRehYakin'));return}rehberAc(rk,e)};
  const ort=o&&!e.aralik&&e.d<=dkey()&&dkey()<=gunSon(e);$('#gd-tut').style.display=o?'':'none';
  $('#gd-tut').classList.toggle('kilit',!pre);
  const bug=LS.get('oruc',{g:{}}).g[dkey()];$('#gd-tut-t').textContent=t(bug?'gTuttum':ort?'gBugunTut':'gTakip');
  $('#gd-tut-s').textContent=pre?t('gTakipSub',{n:num(orucYil().top)}):t('gPremSub');
  $('#gd-tut').onclick=()=>{if(!gunPre())return PREMIUM&&PREMIUM.ac();if(ort&&!bug){orucIsaretle(dkey(),'n');gunDetay(e)}else takipAc()};
  $('#gd-geri').onclick=()=>{renderHolyList();openSheetEl('#holy-sheet')}}
function gunCiz(){if($('#holy-sheet').classList.contains('on'))renderHolyList();if($('#gun-sheet').classList.contains('on')&&G_ACIK){const e=gunBul(G_ACIK);if(e)gunDetay(e)}renderHoly()}

/* ---------- "Bu günü sevdiğine hatırlat" paylaşım kartı ---------- */
function gunPaylas(e){const o=gunOruc(e);
  openCard('holy',{ev:e,tag:t('gPayTag'),title:o?gunAd(e):t('cardHoly',{n:gunAd(e)}),date:gunTarih(e),note:t(o?'gPayNotO':'gPayNotH')})}

/* ---------- Pınar Hanım'ın rehberi (Premium) ---------- */
function rehberAc(rk,e){const R=REHBER[rk],r=R[LANG]||R.tr;
  $('#rh-ad').textContent=r.t||gunAd(e);$('#rh-p').innerHTML=(r.p||[]).map(p=>`<p>${esc(p)}</p>`).join('');
  $('#rh-z').style.display=r.z&&r.z.length?'':'none';$('#rh-z').onclick=()=>{closeSheet();startZikir(r.z.map(q=>({...q})),null,null)};
  openSheetEl('#rehber-sheet')}

/* ---------- oruç takibi (Premium) ---------- */
const orucVeri=()=>{const o=LS.get('oruc',{g:{},kaza:0});o.g=o.g||{};o.kaza=o.kaza||0;return o};
function orucIsaretle(k,tur){const o=orucVeri();const once=o.g[k];
  if(once==='k')o.kaza++;
  if(tur){o.g[k]=tur;if(tur==='k'&&o.kaza>0)o.kaza--}else delete o.g[k];
  LS.set('oruc',o);if(tur){if(navigator.vibrate&&typeof vib!=='undefined'&&vib)navigator.vibrate([30,40,60]);toast(t(tur==='k'?'gKazaOk':'gNafileOk'))}}
function orucYil(){const o=orucVeri(),y=String(new Date().getFullYear());let n=0,k=0;
  for(const d in o.g)if(d.startsWith(y)){if(o.g[d]==='k')k++;else n++}return{n,k,top:n+k,kaza:o.kaza}}
let T_GUN=null;
function takipAc(){T_GUN=dkey();takipCiz();openSheetEl('#oruc-sheet')}
function takipCiz(){const o=orucVeri(),s=orucYil();
  $('#ot-n').textContent=num(s.n);$('#ot-k').textContent=num(s.k);$('#ot-b').textContent=num(o.kaza);
  /* son 35 gün takvimi */
  let g='';const td=dkey();for(let i=34;i>=0;i--){const k=addDays(td,-i),v=o.g[k];
    g+=`<button class="otg ${v==='n'?'n':v==='k'?'k':''} ${k===T_GUN?'sel':''} ${k===td?'bug':''}" data-k="${k}"><span>${new Date(k+'T12:00').getDate()}</span></button>`}
  $('#ot-grid').innerHTML=g;$$('#ot-grid .otg').forEach(b=>b.onclick=()=>{T_GUN=b.dataset.k;takipCiz()});
  const v=o.g[T_GUN];$('#ot-sec').textContent=fmtDate(T_GUN)+(T_GUN===td?' · '+t('today'):'');
  $$('#ot-tur .chip').forEach(b=>{b.classList.toggle('on',(b.dataset.t||'')===(v||''));b.onclick=()=>{orucIsaretle(T_GUN,b.dataset.t||null);takipCiz()}});
  const sonraki=window.ORUC.filter(e=>!e.aralik&&e.d>td)[0];$('#ot-sonraki').textContent=sonraki?t('gSonraki',{n:gunAd(sonraki),d:gunTarih(sonraki)}):''}
$('#ot-eksi').onclick=()=>{const o=orucVeri();o.kaza=Math.max(0,o.kaza-1);LS.set('oruc',o);takipCiz()};
$('#ot-arti').onclick=()=>{const o=orucVeri();o.kaza++;LS.set('oruc',o);takipCiz()};
$('#ot-borc').onclick=async()=>{const v=await ask({title:t('gKazaQ'),msg:t('gKazaM'),input:orucVeri().kaza,ok:t('ok')});if(v===null)return;
  const o=orucVeri();o.kaza=Math.max(0,Math.min(9999,parseInt(v,10)||0));LS.set('oruc',o);takipCiz()};
$('#g-takip').onclick=()=>{if(!gunPre())return PREMIUM&&PREMIUM.ac();takipAc()};

/* ---------- bildirimler: app.js scheduleNotifs() bunu çağırır ---------- */
/* Zil açık oruç günleri: bir önceki akşam 21.00'de hatırlatma; konum seçiliyse her gün sahurdan 45 dk önce ve iftarda.
   Aralık türü (Şevval) için yalnızca başlamadan önceki akşam. Mübarek günler app.js'teki döngüde (zilHoly) kalır. */
window.gunNotifs=function(list,now){const td=dkey(),son=addDays(td,10);let id=3000;
  for(const e of window.ORUC){if(!zilAcik(e)||e.d>son||gunSon(e)<td)continue;
    const ad=gunAd(e),onceki=addDays(e.d,-1),off=dayDiff(td,onceki);
    if(off>=0){const at=new Date(onceki+'T21:00');if(at>now)list.push({id:id++,title:t('nOrucEve',{n:ad}),body:t(e.aralik?'nOrucEveR':'nOrucEveB'),at,extra:{go:'gun',k:gunKey(e)}})}
    if(e.aralik||!LOC_)continue;
    for(let j=0;j<(e.n||1);j++){const k=addDays(e.d,j),o=dayDiff(td,k);if(o<0||o>9)continue;const tm=timesFor(o);if(!tm)continue;
      const sahur=new Date(tm.fajr.getTime()-45*60000);
      if(sahur>now)list.push({id:id++,title:t('nSahur'),body:t('nSahurB',{n:ad,t:PT.fmt(tm.fajr,LOC_.tz,LANG)}),at:sahur,extra:{go:'gun',k:gunKey(e)}});
      if(tm.maghrib>now)list.push({id:id++,title:t('nIftar'),body:t('nIftarB',{n:ad}),at:tm.maghrib,extra:{go:'gun',k:gunKey(e)}})}}};
const _tap=window.onNotificationTap;
window.onNotificationTap=function(x){if(x&&x.go==='gun'){show('today');if(x.k)gunAc(x.k);return}return _tap&&_tap(x)};

/* ---------- olaylar ---------- */
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-zil],[data-ac]');if(!b)return;
  if(b.dataset.zil){ev.stopPropagation();const e=gunBul(b.dataset.zil);if(e)zilDegis(e)}else gunAc(b.dataset.ac)});

/* ---------- metinler ---------- */
Object.assign(STR,{
 holyAll:{tr:'Özel günler',en:'Special days',ar:'الأيام المباركة'},
 holyTitle:{tr:'Özel günler',en:'Special days',ar:'الأيام المباركة'},
 gOrucTag:{tr:'Nafile oruç',en:'Voluntary fast',ar:'صيام تطوع'},
 gGeceTag:{tr:'Mübarek gece',en:'Blessed night',ar:'ليلة مباركة'},
 gTabAll:{tr:'Tüm özel günler',en:'All special days',ar:'كل الأيام المباركة'},
 gTabOruc:{tr:'Nafile oruçlar',en:'Voluntary fasts',ar:'صيام التطوع'},
 gOrucSrc:{tr:'Oruç günleri, Diyanet takvimindeki hicrî ay başlarına göre hesaplanmıştır.',en:'Fasting days are based on the lunar month starts in the Diyanet calendar.',ar:'أيام الصيام محسوبة من بدايات الأشهر الهجرية في تقويم ديانت.'},
 gZil:{tr:'Hatırlat',en:'Remind me',ar:'ذكّرني'},
 gZilAcik:{tr:'Hatırlatma açık',en:'Reminder on',ar:'التذكير مفعّل'},
 gZilOn:{tr:'Bir gün önce ve o gün hatırlatacağım',en:'I\'ll remind you the day before and on the day',ar:'سأذكّرك قبلها بيوم وفي يومها'},
 gZilOff:{tr:'Hatırlatma kapatıldı',en:'Reminder off',ar:'تم إيقاف التذكير'},
 gZilOrucOn:{tr:'Önceki akşam, sahurda ve iftarda hatırlatacağım',en:'I\'ll remind you the evening before, at suhur and at iftar',ar:'سأذكّرك في الليلة السابقة وعند السحور والإفطار'},
 gZilNoLoc:{tr:'Önceki akşam hatırlatacağım. Sahur ve iftar için Vakitler\'den konumunu seç.',en:'I\'ll remind you the evening before. For suhur and iftar, set your location in Times.',ar:'سأذكّرك في الليلة السابقة. للسحور والإفطار اختر موقعك من المواقيت.'},
 gZilSub:{tr:'Bir gün önce ve o gün bildirim',en:'A notification the day before and on the day',ar:'إشعار قبلها بيوم وفي يومها'},
 gZilOrucSub:{tr:'Önceki akşam, sahurdan 45 dk önce ve iftar vaktinde',en:'The evening before, 45 min before suhur ends and at iftar',ar:'في الليلة السابقة، وقبل الإمساك بـ45 دقيقة، وعند الإفطار'},
 gZilWeb:{tr:'Bildirimler telefon uygulamasında çalışır',en:'Notifications work in the phone app',ar:'الإشعارات تعمل في تطبيق الهاتف'},
 gKaynak:{tr:'Kaynak: {k}',en:'Source: {k}',ar:'المصدر: {k}'},
 gPay:{tr:'Sevdiğine hatırlat',en:'Remind a loved one',ar:'ذكّر من تحب'},
 gPayTag:{tr:'Sevdiğine hatırlat',en:'A reminder for you',ar:'تذكير لك'},
 gPayNotO:{tr:'Birlikte tutalım mı?',en:'Shall we fast together?',ar:'هل نصوم معًا؟'},
 gPayNotH:{tr:'Bu günü birlikte ihya edelim',en:'Let us honour this day together',ar:'لنُحيِ هذا اليوم معًا'},
 gReh:{tr:'Pınar Hanım\'ın rehberi',en:'Pınar Özkan\'s guide',ar:'دليل بينار أوزكان'},
 gRehAc:{tr:'Bu gün için hazırladığı okuma ve zikirler',en:'Her readings and dhikr for this day',ar:'قراءاتها وأذكارها لهذا اليوم'},
 gRehYakin:{tr:'Bu günün rehberi hazırlanıyor',en:'This day\'s guide is being prepared',ar:'دليل هذا اليوم قيد الإعداد'},
 gPremSub:{tr:'Premium ile açılır',en:'Unlocks with Premium',ar:'متاح مع الاشتراك المميز'},
 gTakip:{tr:'Oruç takibim',en:'My fasting log',ar:'سجل صيامي'},
 gTakipSub:{tr:'Bu yıl {n} gün oruç',en:'{n} days of fasting this year',ar:'{n} يوم صيام هذا العام'},
 gBugunTut:{tr:'Bugün oruçluyum',en:'I\'m fasting today',ar:'أنا صائم اليوم'},
 gTuttum:{tr:'Bugün oruçlusun · Takibim',en:'Fasting today · My log',ar:'صائم اليوم · سجلي'},
 gNafile:{tr:'Nafile',en:'Voluntary',ar:'تطوع'},
 gKaza:{tr:'Kaza',en:'Make-up',ar:'قضاء'},
 gYok:{tr:'Tutmadım',en:'Not fasted',ar:'لم أصم'},
 gNafileOk:{tr:'Allah kabul etsin',en:'May Allah accept it',ar:'تقبّل الله'},
 gKazaOk:{tr:'Allah kabul etsin, kaza borcundan düşüldü',en:'May Allah accept it; taken off your make-up count',ar:'تقبّل الله، خُصم من أيام القضاء'},
 gBuYil:{tr:'Bu yıl',en:'This year',ar:'هذا العام'},
 gKazaBorc:{tr:'Kalan kaza',en:'Make-up left',ar:'المتبقي من القضاء'},
 gKazaQ:{tr:'Kaç gün kaza orucun var?',en:'How many make-up fasts do you owe?',ar:'كم يومًا عليك من القضاء؟'},
 gKazaM:{tr:'Yalnızca bu cihazda saklanır.',en:'Stored only on this device.',ar:'يُحفظ على هذا الجهاز فقط.'},
 gSonraki:{tr:'Sıradaki: {n}, {d}',en:'Next: {n}, {d}',ar:'التالي: {n}، {d}'},
 gPremF1:{tr:'Oruç takibi: nafile ve kaza oruçların, kalan kaza hesabı',en:'Fasting log: voluntary and make-up fasts, make-up count',ar:'سجل الصيام: التطوع والقضاء وحساب المتبقي'},
 gPremF2:{tr:'Pınar Hanım\'ın özel gün rehberi: her mübarek gün ve oruç günü için okuma ve zikir',en:'Pınar Özkan\'s special day guide: readings and dhikr for each blessed day',ar:'دليل بينار أوزكان للأيام المباركة: قراءات وأذكار لكل يوم'},
 nOrucEve:{tr:'Yarın {n}',en:'Tomorrow: {n}',ar:'غدًا: {n}'},
 nOrucEveB:{tr:'Niyet etmeyi ve sahura kalkmayı unutma.',en:'Remember your intention and suhur.',ar:'لا تنسَ النية والسحور.'},
 nOrucEveR:{tr:'Bayramdan sonra Şevval ayı boyunca istediğin altı gün.',en:'Any six days during Shawwal after Eid.',ar:'أي ستة أيام من شوال بعد العيد.'},
 nSahur:{tr:'Sahur vakti',en:'Time for suhur',ar:'وقت السحور'},
 nSahurB:{tr:'{n} · İmsak {t}',en:'{n} · Fajr at {t}',ar:'{n} · الإمساك {t}'},
 nIftar:{tr:'İftar vakti',en:'Time for iftar',ar:'وقت الإفطار'},
 nIftarB:{tr:'{n} · Allah kabul etsin',en:'{n} · May Allah accept it',ar:'{n} · تقبّل الله'}
});
if(window.PREMIUM){PREMIUM.fayda(t('gPremF1'));PREMIUM.fayda(t('gPremF2'));PREMIUM.dinle(()=>gunCiz())}
applyLang();renderHoly();
