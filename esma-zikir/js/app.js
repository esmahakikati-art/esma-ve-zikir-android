/* Esmâ ve Zikir: uygulama mantığı. Veriler: data.js (NAMES, PROGS, SOZLER), metinler: strings.js, vakitler: prayer.js. */
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const LS={get:(k,d)=>{try{const v=localStorage.getItem('pz_'+k);return v?JSON.parse(v):d}catch(e){return d}},set:(k,v)=>localStorage.setItem('pz_'+k,JSON.stringify(v))};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- dil ---------- */
function detectLang(){const l=(navigator.languages&&navigator.languages[0]||navigator.language||'tr').slice(0,2).toLowerCase();return LANGS.some(x=>x.k===l)?l:(l==='tr'?'tr':'en')}
let LANG=LS.get('lang',null)||detectLang();
const LOCALE=()=>({tr:'tr-TR',en:'en-GB',ar:'ar-u-nu-latn'}[LANG]||LANG);
function t(k,v){const e=STR[k];let s=e?(e[LANG]??e.en??e.tr):k;if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s}
const num=n=>Number(n).toLocaleString(LOCALE());
function applyLang(){const L=LANGS.find(x=>x.k===LANG);document.documentElement.lang=LANG;document.documentElement.dir=L&&L.rtl?'rtl':'ltr';
  $$('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));$$('[data-ih]').forEach(e=>e.innerHTML=t(e.dataset.ih));$$('[data-ip]').forEach(e=>e.placeholder=t(e.dataset.ip))}
function setLang(l){LANG=l;LS.set('lang',l);applyLang();renderAll();scheduleNotifs()}

/* ---------- tarih ---------- */
const pad=n=>String(n).padStart(2,'0');
const dkey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dayDiff=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const addDays=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return dkey(d)};
const fmtDate=k=>new Date(k+'T12:00').toLocaleDateString(LOCALE(),{day:'numeric',month:'long'});
const toast=m=>{const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(e._h);e._h=setTimeout(()=>e.classList.remove('on'),2200)};
function dayIdx(k=dkey(),n=99){const x=dayDiff('2026-12-05',k)%n;return x<0?x+n:x}

/* ---------- isimler ---------- */
/* Esma görselleri (sıra no → dosya). Görselde ad yazılı; olmayanlarda CSS madalyon çizilir. SQ: kare görseller. */
const IMGS={2:'er-rahman.webp',3:'er-rahim.webp',6:'es-selam.webp',14:'el-musavvir.webp',18:'er-rezzak.webp',31:'el-latif.webp',36:'es-sekur.webp',39:'el-hafiz.webp',43:'43.jpg',48:'el-vedud.webp'};
const SQ=[14];
const img=i=>IMGS[i+1]?'esma/'+IMGS[i+1]:null;
const imgCls=i=>SQ.includes(i+1)?' sq':'';
const nm=i=>LANG==='ar'?NAMES[i].arT[0]:NAMES[i][LANG==='en'?'en':'tr'][0];
const mn=i=>LANG==='ar'?NAMES[i].arT[1]:NAMES[i][LANG==='en'?'en':'tr'][1];
function yaName(i){if(i===0)return LANG==='ar'?'يَا اللّٰهُ':LANG==='en'?'Ya Allah':'Yâ Allah';
  if(LANG==='ar')return 'يَا '+NAMES[i].ar.replace(/^ال/,'').replace(/^(.)ّ/,'$1').replace(/^(.)([ً-ْ]*)ّ/,'$1$2');
  const s=NAMES[i][LANG==='en'?'en':'tr'][0].replace(/^(el|er|es|eş|ez|en|ed|et|al|ar|as|ash|az|an|ad|at|adh|dh)-/i,'');return (LANG==='en'?'Ya ':'Yâ ')+s.replace(/^./,c=>c.toLocaleUpperCase(LOCALE()))}
const bare=a=>a.replace(/[ً-ٰٟۖ-ۭ]/g,'');
function medal(i,cls=''){const L=bare(NAMES[i].ar).length,f=L<=6?.21:L<=9?.17:L<=13?.135:.105;const lt=LANG==='ar'?'':esc(nm(i).replace(/^./,c=>c.toLocaleUpperCase(LOCALE())));
  const Lr=LS.get('learn',{})[i];return `<div class="medal ${cls} ${Lr&&Lr.b>=5?'mx':''}" style="--f:${f*.86}"><span class="m-ar">${NAMES[i].ar}</span>${lt?`<span class="m-orn"></span><span class="m-lt">${lt}</span>`:''}</div>`}
function visual(i,el){const im=img(i);el.innerHTML=im?`<img class="vimg${imgCls(i)}" src="${im}" alt="${esc(nm(i))}">`:medal(i)}

/* ---------- diyalog ---------- */
function ask({title,msg='',input=null,ok=t('ok'),cancel=t('cancel'),type='number'}){return new Promise(res=>{
  const d=$('#dlg'),inp=$('#dlg-in');$('#dlg-t').textContent=title;$('#dlg-m').textContent=msg;$('#dlg-m').style.display=msg?'':'none';
  inp.type=type;inp.style.display=input===null?'none':'';if(input!==null)inp.value=input;$('#dlg-ok').textContent=ok;$('#dlg-no').textContent=cancel;
  const close=v=>{d.classList.remove('on');res(v)};
  $('#dlg-ok').onclick=()=>close(input===null?true:inp.value);$('#dlg-no').onclick=()=>close(input===null?false:null);
  d.onclick=e=>{if(e.target===d)close(input===null?false:null)};d.classList.add('on');if(input!==null)setTimeout(()=>{inp.focus();inp.select&&inp.select()},60)})}

/* ---------- gezinme ---------- */
let VIEW='today';
function show(v){VIEW=v;$$('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));$$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));window.scrollTo(0,0);
  if(v==='today')renderToday();if(v==='prog')renderProgList();if(v==='zikir')renderCounter();if(v==='times'){renderTimes();if(SEG==='qibla')qOpen()}else qStop()}
$$('nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));

/* ---------- istatistik ve seri ---------- */
function addStat(n){const s=LS.get('stats',{});const k=dkey();s[k]=Math.max(0,(s[k]||0)+n);LS.set('stats',s)}
const dayDone=(k,s,r)=>(s[k]||0)>=33||!!r[k];
const weekKey=k=>{const d=new Date(k+'T12:00'),w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return dkey(d)};
function inPause(k){const p=LS.get('pause',null);return p&&k>=p.from&&k<=p.to}
/* Suçlamayan seri: günde 1 tur (33 zikir ya da bir hedefin tamamlanması) yeter. Her hafta (pazartesi yenilenir)
   kaçırılan tek bir gün otomatik korunur. "Özel günler" aralığı seriyi bozmaz, sayılmaz da. */
function streakInfo(){const s=LS.get('stats',{}),r=LS.get('rounds',{}),used={};let c=0,k=dkey(),prot=null;
  if(!dayDone(k,s,r))k=addDays(k,-1);
  for(let i=0;i<4000;i++){if(dayDone(k,s,r)){c++;k=addDays(k,-1);continue}
    if(inPause(k)){k=addDays(k,-1);continue}
    const w=weekKey(k),prev=addDays(k,-1);
    if(!used[w]&&(dayDone(prev,s,r)||inPause(prev))){used[w]=1;if(!prot)prot=k;k=prev;continue}
    break}
  const best=Math.max(LS.get('best',0),c);if(best>LS.get('best',0))LS.set('best',best);
  return{streak:c,best,shieldUsed:!!used[weekKey(dkey())],protYesterday:prot===addDays(dkey(),-1)}}
function checkMilestone(){const {streak}=streakInfo(),M=[7,21,40,99],last=LS.get('mile',0);const m=M.filter(x=>x<=streak&&x>last).pop();if(m){LS.set('mile',m);setTimeout(()=>toast(t('mile',{n:num(m)})),600);if(m===7)maybeReview()}if(streak<last)LS.set('mile',M.filter(x=>x<=streak).pop()||0)}

/* Değerlendirme: Apple'ın kendi penceresi, ön filtre yok. 7 günlük seri ya da biten program sonrası, ömür boyu en fazla 3 kez, aralarında en az 60 gün. */
function maybeReview(){if(!window.NATIVE||!NATIVE.review)return;const r=LS.get('review',{n:0,last:null});if(r.n>=3||(r.last&&dayDiff(r.last,dkey())<60))return;
  LS.set('review',{n:r.n+1,last:dkey()});setTimeout(()=>{try{NATIVE.review()}catch(e){}},2500)}

/* ---------- dini günler ---------- */
const holyEnd=e=>addDays(e.d,(e.n||1)-1);
function holyNext(from=dkey()){return (window.HOLY||[]).filter(e=>holyEnd(e)>=from).sort((a,b)=>a.d<b.d?-1:1)[0]||null}
function holyOn(k){return (window.HOLY||[]).find(e=>e.d<=k&&k<=holyEnd(e))||null}
function holyWhen(e){const d=dayDiff(dkey(),e.d);if(d<=0)return t(e.k==='night'?'tonight':'today');if(d===1)return t(e.k==='night'?'tomorrowNight':'tomorrow');return t('inDays',{n:num(d)})}
function renderHoly(){const c=$('#holy-card');const e=holyNext(),fri=new Date().getDay()===5;
  if(!e&&!fri){c.style.display='none';return}c.style.display='';
  const d=e?dayDiff(dkey(),e.d):99,show=e&&d<=7?e:null;
  $('#holy-tag').textContent=show?t('holyTag'):fri?t('cardCumaTag'):t('holyNextTag');
  $('#holy-name').textContent=show||!fri?(e[LANG]||e.tr):t('cardCuma');
  $('#holy-when').textContent=show||!fri?`${fmtDate(e.d)} · ${holyWhen(e)}`+(e.x?` · ${e.x[LANG]||e.x.tr}`:''):'';
  $('#holy-share').style.display=show||fri?'':'none';
  $('#holy-share').onclick=()=>show?openCard('holy',{ev:show,date:fmtDate(show.d)}):openCard('cuma',{})}
function renderHolyList(){const td=dkey();$('#holy-list').innerHTML=(window.HOLY||[]).filter(e=>holyEnd(e)>=addDays(td,-1)).map(e=>`<div class="hrow ${e.d<=td&&td<=holyEnd(e)?'now':''}"><div><b>${esc(e[LANG]||e.tr)}</b>${e.x?`<small>${esc(e.x[LANG]||e.x.tr)}</small>`:''}</div><span>${esc(fmtDate(e.d))}${e.n>1?' – '+esc(fmtDate(holyEnd(e))):''}</span></div>`).join('');
  $('#holy-src').textContent=t('holySrc',{s:HOLY_SRC[LANG]||HOLY_SRC.tr});$('#holy-on').checked=LS.get('holy',true);$('#holy-notif').style.display=window.NATIVE?'':'none'}
$('#holy-all').onclick=()=>{renderHolyList();openSheetEl('#holy-sheet')};
$('#holy-on').onchange=async e=>{if(e.target.checked&&!await ensureNotifPerm()){e.target.checked=false;return}LS.set('holy',e.target.checked);scheduleNotifs()};
function seasonCard(){const td=dkey(),act=LS.get('progs',{});const p=PROGS.find(x=>x.season&&x.season[0]<=td&&td<=x.season[1]&&!act[x.id]);
  return p?`<button class="pitem block mt season" style="width:100%;margin-top:14px" data-pid="${p.id}"><span class="badge ok">${t('seasonNow')}</span><b>${esc(p[LANG].t)}</b><div class="d">${esc(p[LANG].d)}</div></button>`:''}

/* ---------- bugün ---------- */
function renderToday(){
  const h=new Date().getHours();$('#greet').textContent=t(h<5?'gNight':h<11?'gMorning':h<17?'gDay':h<21?'gEvening':'gNight');
  const i=dayIdx();$('#dn-no').textContent=t('nth',{n:num(i+1)});visual(i,$('#dn-vis'));$('#dn-tr').textContent=nm(i);$('#dn-mn').textContent=mn(i);
  $('#dn-go').onclick=()=>startZikir([{i,c:99}],null);$('#dn-share').onclick=()=>openCard('esma',{i});
  $('#st-today').textContent=num(LS.get('stats',{})[dkey()]||0);
  const si=streakInfo(),p=LS.get('pause',null);$('#st-streak').textContent=num(si.streak);
  $('#st-note').textContent=p&&dkey()<=p.to?t('paused',{d:fmtDate(p.to)}):si.protYesterday?t('shieldYesterday'):si.streak?t(si.shieldUsed?'shieldUsed':'shield'):si.best?t('bestStreak',{n:num(si.best)}):'';
  const act=LS.get('progs',{});const ids=Object.keys(act).filter(id=>PROGS.find(p=>p.id===id));
  $('#active-progs').innerHTML=ids.length?`<h2 class="mt" style="margin-top:20px">${t('myProgs')}</h2>`+ids.map(id=>{const p=PROGS.find(x=>x.id===id),f=progInfo(act[id]),L=p[LANG];return `<button class="pitem block mt" style="width:100%;margin-top:8px" data-pid="${id}"><b>${esc(L.t)}</b><div class="n">${esc(L.n.join(' · '))}</div>${progBadge(f)}<div class="pbar"><i style="width:${f.done/f.n*100}%"></i></div></button>`}).join(''):'';
  $('#active-progs').innerHTML=seasonCard()+$('#active-progs').innerHTML;
  $$('#active-progs [data-pid]').forEach(b=>b.onclick=()=>{show('prog');openProg(b.dataset.pid)});
  renderHoly();if(typeof renderUaCard==='function')renderUaCard();
  renderWeek();renderBackup();renderQuick();renderSoz();renderAyah();
}
function renderWeek(){const s=LS.get('stats',{}),days=[];
  for(let k=6;k>=0;k--){const d=new Date();d.setDate(d.getDate()-k);days.push([dkey(d),d.toLocaleDateString(LOCALE(),{weekday:'short'}),k===0])}
  const vals=days.map(([k])=>s[k]||0),mx=Math.max(33,...vals),tot=vals.reduce((a,b)=>a+b,0);
  $('#week').innerHTML=days.map(([k,g,tt],j)=>`<div class="b ${tt?'today':''}"><div class="bar ${vals[j]?'on':''}" style="height:${Math.max(4,vals[j]/mx*70)}px" title="${vals[j]}"></div><div class="d">${esc(g)}</div></div>`).join('');
  $('#wk-total').textContent=tot?t('weekTotal',{n:num(tot)}):t('weekNone')}
function renderQuick(){const s=cur();$('#q-z-name').textContent=label(s);$('#q-z-count').innerHTML=`${num(Z.count)}<small> / ${num(s.c)}</small>`;
  const nx=nextPrayer();if(nx){$('#q-p-name').textContent=t(nx.key);$('#q-p-time').innerHTML=`${PT.fmt(nx.at,LOC_.tz,LANG)}<small> · ${esc(untilTxt(nx.at))}</small>`}else{$('#q-p-name').textContent=t('qkSetLoc');$('#q-p-time').textContent='—'}}
$('#q-zikir').onclick=()=>show('zikir');$('#q-times').onclick=()=>show('times');
function renderSoz(){if(!SOZLER.length)return;const z=SOZLER[dayIdx(dkey(),SOZLER.length)];$('#soz-t').textContent=z[LANG]||z.tr;$('#soz-by').textContent='— '+(z.by[LANG]||z.by.tr);$('#soz-src').textContent=z.src.replace(/\s*—\s*«.*$/,'')}
function renderAyah(){const A=window.AYAT;const c=$('#ayah-card');if(!A||!A.length){c.style.display='none';return}c.style.display='';const a=A[dayIdx(dkey(),A.length)];
  $('#ayah-ar').textContent=a.ar;$('#ayah-tr').textContent=(a[LANG]||a.tr||'');$('#ayah-ref').textContent=a.ref[LANG]||a.ref.tr;$('#ayah-tf').textContent=(a.tafsir&&(a.tafsir[LANG]||a.tafsir.tr))||'';$('#ayah-tfwrap').style.display=a.tafsir?'':'none';$('#ayah-src').textContent=a.src||''}

/* ---------- yedekleme ---------- */
function dumpData(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('pz_'))o[k]=localStorage.getItem(k)}return o}
window.saveBackup=window.saveBackup||async function(json,name){const b=new Blob([json],{type:'application/json'});
  try{const f=new File([b],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Esmâ ve Zikir'});return true}}catch(e){if(e&&e.name==='AbortError')return false}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);return true};
function renderBackup(){const l=LS.get('lastBackup',null);$('#bk-last').textContent=l?t('lastBackup',{d:new Date(l+'T12:00').toLocaleDateString(LOCALE(),{day:'numeric',month:'long',year:'numeric'})}):''}
$('#bk-save').onclick=async()=>{const json=JSON.stringify({app:'esma-zikir',v:1,date:new Date().toISOString(),data:dumpData()});
  const ok=await window.saveBackup(json,'esma-zikir-backup-'+dkey()+'.json');if(ok!==false){LS.set('lastBackup',dkey());renderBackup();toast(t('backupReady'))}};
$('#bk-load').onclick=()=>$('#bk-file').click();
$('#bk-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let o;
  try{o=JSON.parse(await f.text());if(o.app!=='esma-zikir'||!o.data||typeof o.data!=='object')throw 0}catch(err){toast(t('backupBad'));return}
  if(!await ask({title:t('restoreQ'),msg:t('restoreM'),ok:t('load')}))return;
  Object.keys(dumpData()).forEach(k=>localStorage.removeItem(k));Object.entries(o.data).forEach(([k,v])=>{if(k.startsWith('pz_')&&typeof v==='string')localStorage.setItem(k,v)});
  if(window.onDataRestored)await window.onDataRestored();location.reload()};

/* ---------- zikirmatik ---------- */
const PRESETS=[
 {id:'serbest',t:{tr:'Serbest Zikir',en:'Free Dhikr',ar:'ذكر حر'},a:'',q:[{c:33}]},
 {id:'tesbihat',t:{tr:'Namaz tesbihatı',en:'After-prayer tasbih',ar:'تسبيح بعد الصلاة'},a:'33 × 3',q:[{s:'subhan',c:33},{s:'hamd',c:33},{s:'tekbir',c:33}]},
 {id:'subhan',t:{tr:'Sübhânallah',en:'SubhanAllah',ar:'سُبْحَانَ اللّٰهِ'},a:'سُبْحَانَ اللّٰهِ',q:[{s:'subhan',c:33}]},
 {id:'hamd',t:{tr:'Elhamdülillah',en:'Alhamdulillah',ar:'اَلْحَمْدُ لِلّٰهِ'},a:'اَلْحَمْدُ لِلّٰهِ',q:[{s:'hamd',c:33}]},
 {id:'tekbir',t:{tr:'Allâhu Ekber',en:'Allahu Akbar',ar:'اَللّٰهُ أَكْبَرُ'},a:'اَللّٰهُ أَكْبَرُ',q:[{s:'tekbir',c:33}]},
 {id:'tevhid',t:{tr:'Lâ ilâhe illallah',en:'La ilaha illallah',ar:'لَا إِلٰهَ إِلَّا اللّٰهُ'},a:'لَا إِلٰهَ إِلَّا اللّٰهُ',q:[{s:'tevhid',c:100}]},
 {id:'istigfar',t:{tr:'Estağfirullah',en:'Astaghfirullah',ar:'أَسْتَغْفِرُ اللّٰهَ'},a:'أَسْتَغْفِرُ اللّٰهَ',q:[{s:'istigfar',c:100}]},
 {id:'salavat',t:{tr:'Salavât',en:'Salawat',ar:'الصلاة على النبي'},a:'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ',q:[{s:'salavat',c:100}]},
 {id:'lahavle',t:{tr:'Lâ havle',en:'La hawla',ar:'لا حول ولا قوة'},a:'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ',q:[{s:'lahavle',c:100}]},
 {id:'bihamdihi',t:{tr:'Sübhânallahi ve bihamdihî',en:'SubhanAllahi wa bihamdihi',ar:'سبحان الله وبحمده'},a:'سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ',q:[{s:'bihamdihi',c:100}]},
 {id:'hasbunallah',t:{tr:'Hasbünallah',en:'Hasbunallah',ar:'حسبنا الله'},a:'حَسْبُنَا اللّٰهُ وَنِعْمَ الْوَكِيلُ',q:[{s:'hasbunallah',c:33}]},
 {id:'yunus',t:{tr:'Yûnus duası',en:'Prayer of Yunus',ar:'دعاء يونس'},a:'لَا إِلٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',q:[{s:'yunus',c:100}]},
 {id:'yanur',t:{tr:'Yâ Nûr',en:'Ya Nur',ar:'يا نور'},a:'يَا نُورُ',q:[{s:'yanur',c:33}]}];
const PS=id=>PRESETS.find(p=>p.id===id);
/* Kuyruk öğesi: {i} = esma, {p,j} = program adımı, {s} = hazır zikir, hiçbiri = serbest. Etiketler dile göre her seferinde üretilir. */
function label(q){if(q.i!=null)return yaName(q.i);if(q.p){const p=PROGS.find(x=>x.id===q.p);return p?p[LANG].s[q.j]:''}if(q.s){const p=PS(q.s);return p?p.t[LANG]:''}return q.t&&!q.legacy?q.t:t('free')}
function arOf(q){if(q.i!=null)return NAMES[q.i].ar;if(q.p){const p=PROGS.find(x=>x.id===q.p);return p?p.steps[q.j].ar:''}if(q.s){const p=PS(q.s);return p?p.a:''}return q.ar||''}
function loadZ(){const z=LS.get('zikir',null);if(!z||!Array.isArray(z.queue)||!z.queue.length)return{queue:[{c:33}],pos:0,count:0,prog:null,preset:'serbest'};
  z.queue=z.queue.map(q=>q.i!=null||q.p||q.s||!q.t?q:{...q,legacy:q.t==='Serbest Zikir'});if(z.pos>=z.queue.length)z.pos=0;return z}
let Z=loadZ(),vib=LS.get('vib',true);
const TARGETS=[33,99,100,500,1000];
const cur=()=>Z.queue[Z.pos];
const saveZ=()=>LS.set('zikir',Z);
function renderCounter(){
  const s=cur();$('#c-ar').textContent=arOf(s);$('#c-tr').textContent=label(s);
  const pn=Z.prog&&PROGS.find(p=>p.id===Z.prog);
  $('#c-step').textContent=Z.queue.length>1?t('step',{a:num(Z.pos+1),b:num(Z.queue.length)})+(pn?' · '+pn[LANG].t:''):(pn?pn[LANG].t:'');
  $('#c-count').textContent=num(Z.count);$('#c-of').textContent=t('target',{n:num(s.c)});
  $('#ring').style.strokeDashoffset=295.3*(1-Math.min(Z.count/s.c,1));
  $('#targets').innerHTML=TARGETS.map(x=>`<button class="chip ${x===s.c?'on':''}" data-t="${x}">${num(x)}</button>`).join('')+`<button class="chip ${TARGETS.includes(s.c)?'':'on'}" data-t="x">${TARGETS.includes(s.c)?t('custom'):num(s.c)}</button>`;
  $$('#targets .chip').forEach(c=>c.onclick=async()=>{let x=c.dataset.t;if(x==='x'){const v=await ask({title:t('customQ'),msg:t('customM'),input:s.c,ok:t('save')});if(v===null)return;x=parseInt(v,10)}else x=+x;if(x>0&&x<=100000){s.c=x;saveZ();renderCounter()}});
  $('#c-vib').textContent=t(vib?'vibOn':'vibOff');
  $('#c-total').textContent=t('cTotal',{a:num(LS.get('stats',{})[dkey()]||0),b:num(totalAll())});
  $('#presets').innerHTML=PRESETS.map(p=>`<button class="preset ${Z.preset===p.id&&!Z.prog?'on':''}" data-p="${p.id}"><div class="a">${p.a||'∞'}</div><div class="t">${esc(p.t[LANG])}</div></button>`).join('');
  $$('#presets .preset').forEach(b=>b.onclick=async()=>{const p=PS(b.dataset.p);
    if(Z.count>0&&Z.count<cur().c&&!await ask({title:t('switchQ'),msg:t('switchM',{a:num(Z.count),b:num(cur().c)}),ok:t('go')}))return;
    startZikir(p.q.map(x=>({...x})),null,p.id)});
  if(window.tsRender)tsRender();if(window.bzBar)bzBar();if(window.agacRender)agacRender();
}
function totalAll(){return Object.values(LS.get('stats',{})).reduce((a,b)=>a+b,0)}
function startZikir(queue,prog,preset=null){Z={queue,pos:0,count:0,prog,preset};saveZ();show('zikir')}
function tick(){
  const s=cur();{const tp=$('#tapzone .tap');tp.classList.remove('hit');void tp.offsetWidth;tp.classList.add('hit')}
  Z.count++;addStat(1);if(vib&&navigator.vibrate)navigator.vibrate(12);if(window.tsDurak)tsDurak();if(window.bzAdd)bzAdd(1);
  if(Z.count>=s.c&&(Z.count-s.c)%s.c===0){if(vib&&navigator.vibrate)navigator.vibrate([60,60,120]);
    const r=LS.get('rounds',{});r[dkey()]=1;LS.set('rounds',r);scheduleNotifs();
    const last=Z.pos===Z.queue.length-1;
    if(!last){$('#d-big').textContent=t('stepDone',{a:label(s)});const n=Z.queue[Z.pos+1];$('#d-text').textContent=t('nextStep',{a:label(n),b:num(n.c)});$('#d-next').textContent=t('goNext');$('#d-next').onclick=()=>{Z.pos++;Z.count=0;saveZ();renderCounter();$('#done').classList.remove('on')}}
    else{if(window.uaRoundDone)uaRoundDone();const res=Z.prog?markProgDay(Z.prog):null;$('#d-big').textContent=t(res==='finished'?'doneFinBig':'accept');$('#d-text').textContent=t(res==='finished'?'doneFinN':Z.prog?'doneProg':'doneFree');$('#d-next').textContent=t('cont');$('#d-next').onclick=()=>{$('#done').classList.remove('on');maybeAskReminder()}}
    $('#done').classList.add('on');checkMilestone()}
  saveZ();renderCounter();
}
$('#tapzone').addEventListener('pointerdown',e=>{e.preventDefault();tick()});
$('#c-undo').onclick=()=>{if(Z.count>0){Z.count--;addStat(-1);if(window.bzAdd)bzAdd(-1);saveZ();renderCounter()}};
$('#c-reset').onclick=async()=>{if(Z.count&&!await ask({title:t('resetQ'),msg:t('resetM'),ok:t('reset')}))return;Z.count=0;saveZ();renderCounter()};
$('#c-vib').onclick=()=>{vib=!vib;LS.set('vib',vib);renderCounter()};

/* ---------- esma listesi ---------- */
const norm=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ'’ʿ‘ً-ٰٟ]/g,'').replace(/ı/g,'i').replace(/[أإآ]/g,'ا');
const NIDX=NAMES.map(n=>norm([n.tr[0],n.tr[1],n.en[0],n.en[1],n.ar,n.arT[1]].join(' ')));
function renderList(q=$('#q').value){const nq=norm(q.trim());const items=NAMES.map((n,i)=>i).filter(i=>!nq||NIDX[i].includes(nq));
  $('#elist').innerHTML=items.map(i=>`<button class="eitem" data-i="${i}"><span class="no">${num(i+1)}</span><span><div class="t">${esc(nm(i))}</div><div class="m">${esc(mn(i))}</div></span>${img(i)?`<img src="${img(i)}" alt="" style="width:52px;height:52px;border-radius:${SQ.includes(i+1)?'12px':'50%'};border:1px solid var(--gold);object-fit:cover">`:medal(i,'sm')}</button>`).join('')||`<p class="sub">${t('noResult')}</p>`;
  $$('#elist .eitem').forEach(b=>b.onclick=()=>openSheet(+b.dataset.i))}
$('#q').oninput=()=>renderList();
function openSheet(i){visual(i,$('#s-vis'));$('#s-no').textContent=t('nth',{n:num(i+1)});$('#s-tr').textContent=nm(i);$('#s-mn').textContent=mn(i);
  $('#s-go').onclick=()=>{closeSheet();startZikir([{i,c:99}],null)};
  $('#s-share').onclick=()=>{closeSheet();setTimeout(()=>openCard('esma',{i}),250)};
  openSheetEl('#sheet')}
function openSheetEl(sel){$$('.sheet').forEach(s=>s.classList.toggle('on',s.matches(sel)));$('#scrim').classList.add('on')}
function closeSheet(){$$('.sheet').forEach(s=>s.classList.remove('on'));$('#scrim').classList.remove('on')}
$('#scrim').onclick=closeSheet;
window.shareText=window.shareText||function(text){const url=location.href.split('#')[0];if(navigator.share)navigator.share({text,url}).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(text+'\n'+url);toast(t('copied'))}};

/* ---------- programlar ---------- */
const PDAYS=21;
/* Mevsimlik programlar (js/dates.js): içerik gelmeden görünmez; tarih aralığında ana ekranda öne çıkar */
(window.SEASONAL||[]).forEach(x=>{if(x.prog&&!PROGS.find(p=>p.id===x.id))PROGS.unshift(Object.assign({},x.prog,{id:x.id,days:x.days,season:[x.from,x.to]}))});
const progState=id=>LS.get('progs',{})[id];
/* 21 günlük program kesintisiz ilerler; ücretsiz sürümde haftada 1 kaçırılan gün koruma hakkıyla korunur (seriyle aynı kural).
   Korunmayan bir boşlukta program durur ve bugünden yeniden başlatılabilir. Özel günler aralığı programı da bekletir. */
const pLen=st=>st&&st.n||PDAYS;
function progInfo(st){const td=dkey(),N=pLen(st),done=st.done.length,todayOk=st.done.includes(td),finished=done>=N,used={};let broken=false,prot=null;
  if(!finished)for(let k=st.start;k<td;k=addDays(k,1)){if(st.done.includes(k)||inPause(k))continue;const w=weekKey(k);if(!used[w]){used[w]=1;prot=k;continue}broken=true;break}
  return{day:Math.min(done+(todayOk?0:1),N),n:N,done,finished,expired:broken,todayOk,protYesterday:!broken&&prot===addDays(td,-1)}}
function progBadge(f){return f.finished?`<span class="badge ok">${t('bFin')}</span>`:f.expired?`<span class="badge warn">${t('bExp',{a:num(f.done),b:num(f.n)})}</span>`:`<span class="badge">${t('bDay',{a:num(f.day),b:t(f.todayOk?'todayOk':'todayWait')})}</span>`}
function renderProgList(){$('#p-detail').style.display='none';$('#p-list-wrap').style.display='block';const hist=LS.get('progHist',{});
  $('#plist').innerHTML=PROGS.map(p=>{const st=progState(p.id),f=st&&progInfo(st),h=hist[p.id]||0,L=p[LANG];return `<button class="pitem" data-pid="${p.id}"><b>${esc(L.t)}</b><div class="n">${esc(L.n.join(' · '))}</div><div class="d">${esc(L.d)}</div>${f?progBadge(f)+`<div class="pbar"><i style="width:${f.done/f.n*100}%"></i></div>`:''}${h?`<div class="prog">${t('finTimes',{n:num(h)})}</div>`:''}</button>`}).join('');
  $$('#plist .pitem').forEach(b=>b.onclick=()=>openProg(b.dataset.pid))}
function openProg(id){
  const p=PROGS.find(x=>x.id===id),L=p[LANG],st=progState(id),f=st&&progInfo(st);$('#p-list-wrap').style.display='none';const el=$('#p-detail');el.style.display='block';window.scrollTo(0,0);
  const counts=LS.get('pcounts',{})[id]||p.steps.map(s=>s.c);
  let days='';if(st){for(let k=0;k<f.n;k++){const ok=k<f.done,isT=!over&&k===f.done-(f.todayOk?1:0);days+=`<div class="day ${ok?'ok':''} ${isT?'today':''}">${num(k+1)}</div>`}}
  const over=f&&(f.finished||f.expired);
  const result=!over?'':f.finished
    ?`<div class="card mt result"><img src="semazen.jpg" alt="" style="width:76px;height:76px;border-radius:50%;margin:0 auto 8px;display:block"><div class="tag">${t('rFinTag')}</div><div class="big">${t('days21',{a:num(f.n),b:num(f.n)})}</div><p class="sub">${t('rFinTxt')}</p></div>`
    :`<div class="card mt result"><div class="tag">${t('rExpTag')}</div><div class="big">${t('days21',{a:num(f.done),b:num(f.n)})}</div><p class="sub">${t('rExpTxt',{n:num(f.done)})}</p></div>`;
  const note=f&&!over&&f.protYesterday?`<div class="note">${t('shieldYesterday')}</div>`:'';
  el.innerHTML=`<button class="back" id="pback"><span class="chev">‹</span> ${t('back')}</button><h1>${esc(L.t)}</h1><div class="sub" style="margin-top:6px">${esc(L.d)}</div>
   ${result}
   <div class="steps">${p.steps.map((s,k)=>`<div class="stepi"><div><div class="t">${esc(L.s[k])}</div><div class="ar">${s.ar}</div></div><input type="number" min="1" inputmode="numeric" value="${counts[k]}" data-k="${k}"></div>`).join('')}</div>
   <p class="sub">${t('countsHint')}</p>
   <button class="btn block mt" id="pstart">${t(over?'restart':st?(f.todayOk?'again':'startToday'):'start')}</button>
   ${note}
   ${st?`<div class="card mt"><div class="row between"><b class="serif" style="font-size:19px">${t('track',{b:num(f.n)})}</b><span class="sub">${num(f.done)}/${num(f.n)}</span></div><div class="days">${days}</div></div><button class="btn ghost block mt" id="pquit">${t(over?'close':'quit')}</button>`:''}`;
  $('#pback').onclick=renderProgList;
  $$('#p-detail input').forEach(inp=>inp.onchange=()=>{const all=LS.get('pcounts',{});const c=[...counts];c[+inp.dataset.k]=Math.max(1,parseInt(inp.value,10)||1);all[id]=c;LS.set('pcounts',all);counts.splice(0,counts.length,...c)});
  $('#pstart').onclick=()=>{const all=LS.get('progs',{});if(!all[id]||over){all[id]={start:dkey(),done:[],n:p.days||PDAYS};LS.set('progs',all)}startZikir(p.steps.map((s,k)=>({p:id,j:k,c:counts[k]})),id)};
  const q=$('#pquit');if(q)q.onclick=async()=>{if(!over&&!await ask({title:t('quitQ'),msg:t('quitM'),ok:t('quitOk')}))return;const all=LS.get('progs',{});delete all[id];LS.set('progs',all);over?renderProgList():openProg(id)};
}
function markProgDay(id){const all=LS.get('progs',{}),st=all[id];if(!st)return null;const f=progInfo(st);if(f.finished||f.expired)return null;
  if(!st.done.includes(dkey()))st.done.push(dkey());LS.set('progs',all);
  if(st.done.length>=pLen(st)){const h=LS.get('progHist',{});h[id]=(h[id]||0)+1;LS.set('progHist',h);maybeReview();return 'finished'}return 'day'}

/* ---------- konum ---------- */
let LOC_=LS.get('loc',null);  // {type:'gps'|'city', lat, lon, tz, c?, n?}
const devTz=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'}catch(e){return 'UTC'}};
window.getPosition=window.getPosition||function(){return new Promise((ok,no)=>{if(!navigator.geolocation)return no(new Error('none'));navigator.geolocation.getCurrentPosition(p=>ok({lat:p.coords.latitude,lon:p.coords.longitude}),no,{enableHighAccuracy:false,timeout:15000,maximumAge:600000})})};
function setLoc(l){LOC_=l;LS.set('loc',l);if(!LS.get('pmethod',null))LS.set('pmethod',PT.autoMethod(l.tz,l.c));QS.bearing=null;renderTimes();renderQuick();scheduleNotifs()}
async function useGps(){try{const p=await window.getPosition();setLoc({type:'gps',lat:+p.lat.toFixed(4),lon:+p.lon.toFixed(4),tz:devTz()});return true}catch(e){toast(t('locFail'));return false}}
const locName=()=>!LOC_?'':LOC_.type==='city'?(LOC_.n[LANG]||LOC_.n.en):t('myLoc');

/* ---------- namaz vakitleri ---------- */
let SEG='times';
const PKEYS=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
const method=()=>LS.get('pmethod',null)||PT.autoMethod(LOC_?LOC_.tz:devTz(),LOC_&&LOC_.c);
const madhab=()=>LS.get('madhab',null)||PT.defaultMadhab(method());
function timesFor(dayOffset=0){if(!LOC_)return null;const d=PT.dayInTz(new Date(),LOC_.tz);d.setDate(d.getDate()+dayOffset);return PT.compute(LOC_.lat,LOC_.lon,d,method(),madhab())}
function nextPrayer(){if(!LOC_)return null;const now=new Date();let n=PT.next(timesFor(0),now);if(!n){const tm=timesFor(1);n={key:'fajr',at:tm.fajr}}return n}
function untilTxt(at){const m=Math.max(0,Math.round((at-new Date())/60000)),h=Math.floor(m/60);return h?t('hm',{h:num(h),m:num(m%60)}):t('mOnly',{m:num(m)})}
function renderTimes(){
  $$('#seg button').forEach(b=>b.classList.toggle('on',b.dataset.s===SEG));$('#times-pane').style.display=SEG==='times'?'':'none';$('#qibla-pane').style.display=SEG==='qibla'?'':'none';
  $('#loc-name').textContent=LOC_?locName():t('noLoc');$('#t-empty').style.display=LOC_?'none':'';$('#t-body').style.display=LOC_?'':'none';
  $('#t-date').textContent=new Date().toLocaleDateString(LOCALE(),{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:LOC_?LOC_.tz:undefined});
  $('#m-sel').innerHTML=PT.METHODS.map(m=>`<option value="${m.key}" ${m.key===method()?'selected':''}>${esc(m.label[LANG]||m.label.en)}</option>`).join('');
  $('#h-sel').innerHTML=['shafi','hanafi'].map(k=>`<option value="${k}" ${k===madhab()?'selected':''}>${t(k)}</option>`).join('');
  if(!LOC_)return;
  const tm=timesFor(0),nx=nextPrayer();
  $('#t-next').textContent=t(nx.key);$('#t-next-at').textContent=PT.fmt(nx.at,LOC_.tz,LANG);$('#t-left').textContent=t('remain',{p:t(nx.key),t:untilTxt(nx.at)});
  $('#t-list').innerHTML=PKEYS.map(k=>`<div class="trow ${k===nx.key&&nx.at===tm[k]?'on':''}"><span>${t(k)}</span><b>${PT.fmt(tm[k],LOC_.tz,LANG)}</b></div>`).join('');
  $('#pn-row').style.display=window.NATIVE?'':'none';$('#pn-on').checked=!!LS.get('pnotif',false);
}
$$('#seg button').forEach(b=>b.onclick=()=>{SEG=b.dataset.s;renderTimes();if(SEG==='qibla')qOpen();else qStop()});
$('#m-sel').onchange=e=>{LS.set('pmethod',e.target.value);LS.set('madhab',null);renderTimes();scheduleNotifs()};
$('#h-sel').onchange=e=>{LS.set('madhab',e.target.value);renderTimes();scheduleNotifs()};
$('#loc-gps').onclick=$('#t-gps').onclick=async()=>{await useGps()};
$('#loc-city').onclick=$('#t-city').onclick=()=>{$('#city-q').value='';renderCities();openSheetEl('#city-sheet');setTimeout(()=>$('#city-q').focus(),250)};
const CIDX=PT.CITIES.map(c=>norm([c.n.tr,c.n.en,c.n.ar,c.c].join(' ')));
function renderCities(){const q=norm($('#city-q').value.trim());const list=PT.CITIES.map((c,i)=>i).filter(i=>!q||CIDX[i].includes(q)).slice(0,60);
  $('#city-list').innerHTML=list.map(i=>{const c=PT.CITIES[i];return `<button class="crow" data-c="${i}"><span>${esc(c.n[LANG]||c.n.en)}</span><small>${c.c}</small></button>`}).join('')||`<p class="sub">${t('noResult')}</p>`;
  $$('#city-list .crow').forEach(b=>b.onclick=()=>{const c=PT.CITIES[+b.dataset.c];LS.set('pmethod',null);LS.set('madhab',null);setLoc({type:'city',lat:c.lat,lon:c.lon,tz:c.tz,c:c.c,n:c.n});closeSheet()})}
$('#city-q').oninput=renderCities;
$('#pn-on').onchange=async e=>{if(e.target.checked&&!await ensureNotifPerm()){e.target.checked=false;return}LS.set('pnotif',e.target.checked);scheduleNotifs()};
setInterval(()=>{if(document.hidden)return;if(VIEW==='times'&&SEG==='times')renderTimes();if(VIEW==='today')renderQuick()},30000);

/* ---------- kıble ---------- */
const KAABA=[21.422487,39.826206],rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
function qBearing(lat,lon){const f1=rad(lat),f2=rad(KAABA[0]),dl=rad(KAABA[1]-lon);return (deg(Math.atan2(Math.sin(dl)*Math.cos(f2),Math.cos(f1)*Math.sin(f2)-Math.sin(f1)*Math.cos(f2)*Math.cos(dl)))+360)%360}
function qDistance(lat,lon){const f1=rad(lat),f2=rad(KAABA[0]),df=f2-f1,dl=rad(KAABA[1]-lon),a=Math.sin(df/2)**2+Math.cos(f1)*Math.cos(f2)*Math.sin(dl/2)**2;return 6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))}
const QS={bearing:null,heading:null,on:false,aligned:false,rot:0,handler:null};
const DIRS={tr:['K','D','G','B'],en:['N','E','S','W'],ar:['ش','ق','ج','غ']};
function drawDial(){let g='';for(let k=0;k<360;k+=5){const L=k%30===0?5:k%15===0?3.2:1.8,a=rad(k),r1=47,r2=47-L;g+=`<line x1="${50+r1*Math.sin(a)}" y1="${50-r1*Math.cos(a)}" x2="${50+r2*Math.sin(a)}" y2="${50-r2*Math.cos(a)}" stroke="${k%30===0?'rgba(235,203,134,.75)':'rgba(201,160,74,.35)'}" stroke-width="${k%30===0?.7:.4}"/>`}
  DIRS[LANG].forEach((d,j)=>{const a=rad(j*90);g+=`<text class="qlbl ${j?'':'n'}" x="${50+37*Math.sin(a)}" y="${50-37*Math.cos(a)+2.6}" text-anchor="middle">${d}</text>`});
  g+=`<g id="qkaaba" style="display:none"><circle cx="50" cy="9.5" r="5.4" fill="#0C271F" stroke="#EBCB86" stroke-width=".6"/><rect x="47.2" y="6.8" width="5.6" height="5.6" rx=".4" fill="#111"/><rect x="47.2" y="8" width="5.6" height=".9" fill="#C9A04A"/></g>`;
  $('#qsvg').innerHTML=g}
function qNote(m){const n=$('#q-note');n.textContent=m||'';n.style.display=m?'':'none'}
function qRender(){if(QS.bearing==null&&LOC_)qFromLoc();const b=QS.bearing;if(b==null)return;$('#q-bearing').textContent=num(Math.round(b))+'°';$('#qkaaba').style.display='';$('#qkaaba').setAttribute('transform',`rotate(${b} 50 50)`);
  if(QS.heading==null){$('#q-off').textContent=num(Math.round(b))+'°';$('#q-state').textContent=QS.on?t('qWaitC'):t('qFromN',{d:num(Math.round(b))});return}
  const d=((-QS.heading-QS.rot)%360+540)%360-180;QS.rot+=d;$('#qdial').style.transform=`rotate(${QS.rot}deg)`;
  const off=((b-QS.heading)%360+540)%360-180,al=Math.abs(off)<=4;$('#q-off').textContent=num(Math.abs(Math.round(off)))+'°';
  $('#q-state').textContent=al?t('qAligned'):off>0?t('qRight'):t('qLeft');
  $('#qibla').classList.toggle('aligned',al);if(al&&!QS.aligned&&vib&&navigator.vibrate)navigator.vibrate([40,40,80]);QS.aligned=al}
function qFromLoc(){if(!LOC_)return;QS.bearing=qBearing(LOC_.lat,LOC_.lon);$('#q-dist').textContent=t('km',{n:num(Math.round(qDistance(LOC_.lat,LOC_.lon)))})}
function qOrient(e){let h=null;if(typeof e.webkitCompassHeading==='number'&&!isNaN(e.webkitCompassHeading))h=e.webkitCompassHeading;else if(e.absolute&&e.alpha!=null)h=360-e.alpha;if(h==null)return;
  const so=(screen.orientation&&screen.orientation.angle)||window.orientation||0;QS.heading=(h+so+360)%360;qRender()}
async function qStart(){qNote('');$('#q-start').style.display='none';QS.on=true;
  if(!LOC_||LOC_.type==='gps'){const had=!!LOC_;const ok=await useGps();if(!ok){if(had)qNote(t('qOldLoc'));else{$('#q-state').textContent=t('qNeedLoc');qNote(t('qLocNote'));$('#q-start').style.display='';QS.on=false;return}}}
  qFromLoc();qRender();
  try{if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){const r=await DeviceOrientationEvent.requestPermission();if(r!=='granted')throw new Error('perm')}}catch(e){qNote(t('qMotion'));QS.on=false;qRender();return}
  QS.handler=qOrient;window.addEventListener('ondeviceorientationabsolute' in window?'deviceorientationabsolute':'deviceorientation',qOrient);
  setTimeout(()=>{if(QS.on&&QS.heading==null){QS.on=false;qNote(t('qNoCompass',{d:num(Math.round(QS.bearing))}));qRender()}},3000)}
function qStop(){if(QS.handler){window.removeEventListener('deviceorientationabsolute',QS.handler);window.removeEventListener('deviceorientation',QS.handler);QS.handler=null}QS.on=false;QS.heading=null;QS.aligned=false;QS.rot=0;$('#qdial').style.transform='';$('#qibla').classList.remove('aligned')}
function qOpen(){drawDial();qFromLoc();qRender();$('#q-start').style.display='';$('#q-start').textContent=t(LOC_?'qStart':'qFind');if(!LOC_)$('#q-state').textContent=t('qWait')}
$('#q-start').onclick=qStart;

/* ---------- bildirimler (yalnızca telefon uygulamasında; window.NATIVE native.js'ten gelir) ---------- */
async function ensureNotifPerm(){if(!window.NATIVE)return false;let p=await NATIVE.notif.perm();if(p!=='granted')p=await NATIVE.notif.ask();if(p!=='granted'){toast(t('notifDenied'));return false}return true}
/* iOS en fazla 64 bekleyen bildirim tutar: 7 günlük esma + 10 günlük 5 vakit = 57. Her açılışta yenilenir. */
async function scheduleNotifs(){if(!window.NATIVE)return;try{
  /* Günde en fazla 1 kişisel bildirim: mübarek gün > arife > Cuma > günlük hatırlatma. Hatırlatma açıksa hepsi o saatte gelir. */
  const list=[],now=new Date(),rm=LS.get('remind',{on:false,time:'08:30'}),holy=LS.get('holy',true),rs=LS.get('rounds',{}),st=LS.get('stats',{});
  const RH=rm.time.split(':').map(Number),at=(k,hm)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+k,hm[0],hm[1],0);
  const act=Object.entries(LS.get('progs',{})).map(([id,v])=>({id,v,p:PROGS.find(x=>x.id===id)})).filter(x=>x.p&&!progInfo(x.v).finished&&!progInfo(x.v).expired)[0];
  for(let k=0;k<10;k++){const dk=dkey(at(k,[12,0])),i=dayIdx(dk);let n=null;
    /* zilHoly (gunler.js): her mübarek günün kendi Hatırlat zili; dokunulmamışsa genel anahtar geçerli */
    const zh=e=>window.zilHoly?zilHoly(e):holy;
    {const on=(window.HOLY||[]).find(e=>e.d===dk&&zh(e)),eve=(window.HOLY||[]).find(e=>e.d===addDays(dk,1)&&zh(e));
      if(on)n={title:on.k==='night'?t('nTonight',{n:on[LANG]||on.tr}):(on[LANG]||on.tr),body:t('nOnB'),hm:rm.on?RH:[8,0]};
      else if(eve)n={title:t(eve.k==='night'?'nEveNight':'nEve',{n:eve[LANG]||eve.tr}),body:t('nEveB'),hm:rm.on?RH:[20,0]};
      else if(holy&&at(k,[12,0]).getDay()===5)n={title:t('cardCuma'),body:t('nCumaB',{n:nm(i)}),hm:rm.on?RH:[8,0]};
      if(n)n.extra={go:'zikir',i}}
    if(!n&&rm.on){if(k===0&&dayDone(dk,st,rs))continue;
      if(act){const f=progInfo(act.v),cnt=(LS.get('pcounts',{})[act.id]||act.p.steps.map(x=>x.c)).reduce((a,b)=>a+b,0);
        n={title:t('notifProg',{p:act.p[LANG].n[0],n:num(Math.min(f.done+k+(f.todayOk?0:1),f.n))}),body:t('notifProgB',{c:num(cnt)}),hm:RH,extra:{go:'prog',p:act.id}}}
      else if(typeof uaActive==='function'&&uaActive(dk)){const un=uaN(dk),ui=(un-1)%NAMES.length;n={title:t('uaNotif',{n:num(un)}),body:t('uaNotifB',{n:nm(ui)}),hm:RH,extra:{go:'ua'}}}
      else n={title:t('notifEsma',{n:nm(i)}),body:t('notifEsmaB',{m:mn(i)}),hm:RH,extra:{go:'zikir',i}}}
    if(!n)continue;const when=at(k,n.hm);if(when<=now)continue;list.push({id:1000+k,title:n.title,body:n.body,at:when,extra:n.extra})}
  /* Zil açık nafile oruç günleri: önceki akşam, sahur ve iftar (gunler.js) */
  if(window.gunNotifs)gunNotifs(list,now);
  /* Vakit bildirimleri ayrı bir tercih; iOS 64 sınırı: toplam en fazla 60, yer kalmazsa en uzak günlerin vakitleri düşer */
  if(LS.get('pnotif',false)&&LOC_){for(let k=0;k<9;k++){const tm=timesFor(k);['fajr','dhuhr','asr','maghrib','isha'].forEach((p,j)=>{if(tm[p]>now&&list.length<60)list.push({id:2000+k*10+j,title:t('pNotifTitle',{p:t(p)}),body:t('pNotifBody',{c:locName(),t:PT.fmt(tm[p],LOC_.tz,LANG)}),at:tm[p],extra:{go:'times'}})})}}
  await NATIVE.notif.replace(list)}catch(e){console.warn(e)}}
window.onNotificationTap=function(x){if(!x)return;if(x.go==='ua'&&typeof uaOpen==='function'){show('today');uaOpen();return}if(x.go==='zikir'&&x.i!=null){startZikir([{i:x.i,c:99}],null)}else if(x.go==='prog'&&x.p){const p=PROGS.find(q=>q.id===x.p);if(p){const c=LS.get('pcounts',{})[p.id]||p.steps.map(q=>q.c);startZikir(p.steps.map((q,k)=>({p:p.id,j:k,c:c[k]})),p.id)}}else if(x.go)show(x.go)};

/* İlk tur bittikten sonra uygulama içi saat seçimi; sistem izni ancak "Hatırlat"a basılınca istenir.
   "Şimdi değil" → 3 gün sonra yeniden, en fazla 3 kez. */
function maybeAskReminder(){if(!window.NATIVE)return;const rm=LS.get('remind',{on:false,time:'08:30'});if(rm.on)return;const a=LS.get('remindAsk',{n:0,last:null});
  if(a.n>=3||(a.last&&dayDiff(a.last,dkey())<3))return;askPick('07:00');openSheetEl('#ask-sheet')}
function askPick(v){$('#ask-time').value=v;$$('#ask-chips .chip').forEach(c=>c.classList.toggle('on',c.dataset.t===v));$('#ask-time').style.display=['07:00','13:00','20:00'].includes(v)?'none':''}
$$('#ask-chips .chip').forEach(c=>c.onclick=()=>askPick(c.dataset.t==='x'?($('#ask-time').value||'08:30'):c.dataset.t));
$('#ask-chips .chip[data-t=x]').onclick=()=>{$$('#ask-chips .chip').forEach(c=>c.classList.toggle('on',c.dataset.t==='x'));$('#ask-time').style.display='';$('#ask-time').focus()};
$('#ask-no').onclick=()=>{const a=LS.get('remindAsk',{n:0,last:null});LS.set('remindAsk',{n:a.n+1,last:dkey()});closeSheet()};
$('#ask-yes').onclick=async()=>{const a=LS.get('remindAsk',{n:0,last:null});LS.set('remindAsk',{n:a.n+1,last:dkey()});const time=$('#ask-time').value||'08:30';closeSheet();
  if(await ensureNotifPerm()){LS.set('remind',{on:true,time});await scheduleNotifs();toast(t('remindSet',{t:time}));renderSettings()}};

/* ---------- ayarlar ---------- */
function renderSettings(){$('#lang-sel').innerHTML=LANGS.map(l=>`<button class="chip ${l.k===LANG?'on':''}" data-l="${l.k}">${l.n}</button>`).join('');
  $$('#lang-sel .chip').forEach(b=>b.onclick=()=>{setLang(b.dataset.l);renderSettings()});
  const rm=LS.get('remind',{on:false,time:'08:30'});$('#remind-wrap').style.display=window.NATIVE?'':'none';$('#remind-on').checked=rm.on;$('#remind-time').value=rm.time;
  const p=LS.get('pause',null),on=p&&dkey()<=p.to;$('#pause-btn').textContent=t(on?'pauseOff':'pauseOn');$('#pause-st').textContent=on?t('paused',{d:fmtDate(p.to)}):''}
$('#gear').onclick=()=>{renderSettings();openSheetEl('#set-sheet')};
async function saveRemind(){const rm={on:$('#remind-on').checked,time:$('#remind-time').value||'08:30'};if(rm.on&&!await ensureNotifPerm()){rm.on=false;$('#remind-on').checked=false}LS.set('remind',rm);await scheduleNotifs();if(rm.on)toast(t('remindSet',{t:rm.time}))}
$('#remind-on').onchange=saveRemind;$('#remind-time').onchange=saveRemind;
$('#pause-btn').onclick=async()=>{const p=LS.get('pause',null);if(p&&dkey()<=p.to){LS.set('pause',{from:p.from,to:addDays(dkey(),-1)});renderSettings();renderToday();return}
  const v=await ask({title:t('pauseQ'),msg:t('pauseM'),input:3,ok:t('pauseOn')});if(v===null)return;const n=Math.min(10,Math.max(1,parseInt(v,10)||1));
  LS.set('pause',{from:dkey(),to:addDays(dkey(),n-1)});renderSettings();renderToday()};

/* ---------- tanıtım (ilk açılış) ---------- */
/* Niyet -> esma eşleşmesi Pınar Özkan tarafından onaylandı (9 Aralık 2026). p: o ismi içeren program. */
const INTENTS=[{k:'in1',n:'السَّلَامُ',p:'korku'},{k:'in2',n:'اللَّطِيفُ',p:'sikinti'},{k:'in3',n:'الرَّزَّاقُ',p:'rizik'},{k:'in4',n:'الْحَفِيظُ',p:'korku'},{k:'in5',n:'الشَّكُورُ',p:'sukur'},{k:'in6',n:'الصَّبُورُ',p:'sabir'}];
function nameIdxOf(ar){const b=bare(ar);return NAMES.findIndex(n=>bare(n.ar)===b)}
function obShow(step,intent){const o=$('#onb');$('#ob-back').style.visibility=step?'visible':'hidden';if(step===0){$('#ob-lang').innerHTML=LANGS.map(l=>`<button class="chip ${l.k===LANG?'on':''}" data-l="${l.k}">${l.n}</button>`).join('');$$('#ob-lang .chip').forEach(b=>b.onclick=()=>{setLang(b.dataset.l);obShow(0)})}o.classList.add('on');$$('#onb .ob').forEach((e,j)=>e.classList.toggle('on',j===step));$$('#onb .dots i').forEach((e,j)=>e.classList.toggle('on',j===step));
  if(step===1){$('#ob-intents').innerHTML=INTENTS.map(x=>`<button class="intent" data-p="${x.p}">${t(x.k)}</button>`).join('');$$('#ob-intents .intent').forEach((b,j)=>b.onclick=()=>obShow(2,INTENTS[j]))}
  if(step===2){const p=PROGS.find(x=>x.id===(intent?intent.p:'sikinti')),i=nameIdxOf(intent?intent.n:p.steps[0].ar);visual(i>=0?i:dayIdx(),$('#ob-vis'));$('#ob-name').textContent=i>=0?yaName(i):p[LANG].s[0];$('#ob-mean').textContent=i>=0?mn(i):'';$('#ob-prog').textContent=p[LANG].t;$('#ob-why').textContent=intent?t('obWhy',{n:t(intent.k)}):t('obRecTxt');if(intent)LS.set('intent',intent.k);
    $('#ob-join').onclick=()=>{obEnd();const all=LS.get('progs',{});if(!all[p.id]){all[p.id]={start:dkey(),done:[],n:p.days||PDAYS};LS.set('progs',all)}show('prog');openProg(p.id)};
    $('#ob-just').onclick=()=>{obEnd();show('today')}}}
function obEnd(){LS.set('onb',1);$('#onb').classList.remove('on')}
$('#ob-go').onclick=()=>obShow(1);$('#ob-back').onclick=()=>{const k=$$('#onb .ob').findIndex(e=>e.classList.contains('on'));if(k>0)obShow(k-1)};$('#ob-skip').onclick=()=>obShow(2,null);

/* ---------- PWA kurulumu ---------- */
let deferred=null;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;if(!standalone)$('#install-card').classList.add('on')});
if(!standalone&&/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.Capacitor){$('#install-card').classList.add('on');$('#install-text').dataset.i='installIos';$('#install-btn').style.display='none'}
$('#install-btn').onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;$('#install-card').classList.remove('on')}};

/* ---------- başlat ---------- */
function renderAll(){if(typeof gRenderHome==='function')gRenderHome();renderToday();renderCounter();renderList();drawDial();if(VIEW==='prog'){$('#p-detail').style.display==='block'?0:renderProgList()}renderTimes();if(window.mzKart)mzKart();if(window.nyKart)nyKart();if(window.kmKart)kmKart()}
window.appNativeReady=function(){renderTimes();renderSettings();scheduleNotifs()};
applyLang();renderAll();
if(!LS.get('onb',0)&&!Object.keys(LS.get('stats',{})).length)obShow(0);else LS.set('onb',1);
