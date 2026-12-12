/* Birlikte Zikir: bir niyet için ortak hedef (örn. "Annemin şifası niyetine 10.000 salavat").
   Biri başlatır, kodu/linki paylaşır; herkesin çektiği zikir tek bir toplamda birleşir.
   Hesap yok, isim yok: cihaz yalnızca rastgele bir kimlik (did) gönderir; kişi sayısı bununla sayılır.
   Sunucu: sunucu/birlikte-zikir (Cloudflare Worker + D1). Adres boşsa özellik görünmez.
   pz_bz = { did, list:[{code, key?}], pend:{code:n}, cache:{code:grup} } ; Z.bz = sayılan grubun kodu */
'use strict';
const BZ_API=(window.BZ_API_OVERRIDE||'').replace(/\/$/,'');   /* yayına alınca Worker adresi buraya: 'https://birlikte-zikir.<hesap>.workers.dev' */
const BZ_Z=['salavat','istigfar','tevhid','subhan','hamd','tekbir'];
const BZ_T=[1000,10000,100000];
const BZ_D=[7,40,0];
const bzOn=()=>!!BZ_API;
function bzData(){const d=LS.get('bz',null)||{};if(!d.did)d.did=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));d.list=d.list||[];d.pend=d.pend||{};d.cache=d.cache||{};return d}
const bzSave=d=>LS.set('bz',d);
const bzCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
const bzLink=c=>BZ_API+'/k/'+c;
async function bzReq(path,body){const r=await fetch(BZ_API+path,body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{});
  const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error||'http '+r.status);e.status=r.status;throw e}return j}
const bzZName=z=>{const p=PS(z);return p?p.t[LANG]:z};
const bzTotal=g=>g.total+(bzData().pend[g.code]||0);

/* ---- sayım: her dokunuş bekleyen sayıya eklenir, birkaç saniyede bir topluca gönderilir ---- */
let bzTimer=null,bzBusy=false;
window.bzAdd=function(n){if(!Z.bz||!bzOn())return;const d=bzData();d.pend[Z.bz]=(d.pend[Z.bz]||0)+n;bzSave(d);bzBar();clearTimeout(bzTimer);bzTimer=setTimeout(bzFlush,2500)};
async function bzFlush(){if(bzBusy||!bzOn())return;const d=bzData();const codes=Object.keys(d.pend).filter(c=>d.pend[c]);if(!codes.length)return;bzBusy=true;
  try{for(const c of codes){const n=d.pend[c];
      try{const g=await bzReq('/g/'+c+'/add',{did:d.did,n});const D=bzData();D.pend[c]=(D.pend[c]||0)-n;if(!D.pend[c])delete D.pend[c];D.cache[c]=g;bzSave(D)}
      catch(e){if(e.status===404||e.status===410){const D=bzData();delete D.pend[c];if(e.status===404)delete D.cache[c];bzSave(D)}else throw e}}}
  catch(e){/* çevrimdışı: bekleyen sayı cihazda kalır, sonra tekrar denenir */}
  finally{bzBusy=false;bzBar();if(VIEW==='zikir'&&Z.bz)bzCheckDone()}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')bzFlush();else bzRefreshCur()});
window.addEventListener('online',bzFlush);
async function bzFetch(c){const g=await bzReq('/g/'+c+'?did='+encodeURIComponent(bzData().did));const d=bzData();d.cache[c]=g;bzSave(d);return g}
async function bzRefreshCur(){if(!Z.bz||!bzOn())return;try{await bzFetch(Z.bz);bzBar()}catch(e){}}
setInterval(()=>{if(VIEW==='zikir'&&Z.bz&&document.visibilityState==='visible')bzRefreshCur()},20000);

/* zikirmatiğin üstündeki şerit */
function bzBar(){const b=$('#bz-bar');if(!b)return;const g=Z.bz&&bzData().cache[Z.bz];$('#bz-entry').style.display=bzOn()&&!Z.bz?'':'none';
  if(!g){b.style.display='none';return}b.style.display='';const tot=bzTotal(g);
  $('#bz-b-t').textContent=g.title||bzZName(g.z);$('#bz-b-n').textContent=t('bzOf',{a:num(tot),b:num(g.target)})+' · '+t('bzPeople',{n:num(g.people)});
  $('#bz-b-bar').style.width=Math.min(100,tot/g.target*100)+'%'}
let bzDoneShown=null;
function bzCheckDone(){const g=bzData().cache[Z.bz];if(g&&bzTotal(g)>=g.target&&bzDoneShown!==g.code){bzDoneShown=g.code;toast(t('bzReached'))}}
$('#bz-b-x').onclick=()=>{bzFlush();Z.bz=null;saveZ();renderCounter()};
$('#bz-b-open').onclick=()=>{const c=Z.bz;bzOpen();if(c)bzDetail(c)};
$('#bz-entry').onclick=()=>bzOpen();

/* ---- tam ekran ---- */
function bzOpen(){$('#bz').classList.add('on');bzList()}
$('#bz-close').onclick=()=>{$('#bz').classList.remove('on');renderCounter()};
function bzPane(id){['bz-home','bz-new','bz-det'].forEach(x=>$('#'+x).style.display=x===id?'':'none');$('#bz').scrollTop=0}
function bzCardHtml(g){const tot=bzTotal(g),done=tot>=g.target;return `<button class="card bzitem${done?' ok':''}" data-c="${g.code}"><span class="row between"><b>${esc(g.title||bzZName(g.z))}</b><small>${g.code}</small></span>
  <span class="sub">${esc(bzZName(g.z))} · ${t('bzPeople',{n:num(g.people)})}${g.closed?' · '+t('bzClosed'):''}</span><span class="pbar"><i style="width:${Math.min(100,tot/g.target*100)}%"></i></span><span class="sub">${done?t('bzReachedS'):t('bzOf',{a:num(tot),b:num(g.target)})}</span></button>`}
async function bzList(){bzPane('bz-home');const d=bzData(),el=$('#bz-list');
  const draw=()=>{const D=bzData();el.innerHTML=D.list.map(x=>D.cache[x.code]).filter(Boolean).map(bzCardHtml).join('')||`<p class="sub" style="text-align:center">${t('bzEmpty')}</p>`;
    $$('#bz-list .bzitem').forEach(b=>b.onclick=()=>bzDetail(b.dataset.c))};
  draw();await Promise.all(d.list.map(x=>bzFetch(x.code).catch(e=>{if(e.status===404){const D=bzData();D.list=D.list.filter(y=>y.code!==x.code);bzSave(D)}})));draw()}
$('#bz-join').onclick=async()=>{const v=await ask({title:t('bzJoinQ'),msg:t('bzJoinM'),input:'',ok:t('bzJoinOk'),type:'text'});if(v===null)return;const c=bzCode(v);if(c.length<5){toast(t('bzBadCode'));return}bzJoinCode(c)};
async function bzJoinCode(c){try{const g=await bzFetch(c);const d=bzData();if(!d.list.some(x=>x.code===c)){d.list.unshift({code:c});bzSave(d)}bzOpen();bzDetail(g.code)}
  catch(e){toast(e.status===404?t('bzNotFound'):t('bzNet'))}}
window.bzOpenCode=c=>{c=bzCode(c);if(c&&bzOn())bzJoinCode(c)};

/* yeni grup */
const BZN={z:'salavat',target:10000,days:7};
$('#bz-start').onclick=()=>{bzPane('bz-new');$('#bz-n-title').value='';bzNewRender()};
function bzNewRender(){
  $('#bz-n-z').innerHTML=BZ_Z.map(z=>`<button class="preset ${BZN.z===z?'on':''}" data-z="${z}"><div class="a">${PS(z).a}</div><div class="t">${esc(bzZName(z))}</div></button>`).join('');
  $('#bz-n-t').innerHTML=BZ_T.map(x=>`<button class="chip ${BZN.target===x?'on':''}" data-t="${x}">${num(x)}</button>`).join('')+`<button class="chip ${BZ_T.includes(BZN.target)?'':'on'}" data-t="x">${BZ_T.includes(BZN.target)?t('custom'):num(BZN.target)}</button>`;
  $('#bz-n-d').innerHTML=BZ_D.map(x=>`<button class="chip ${BZN.days===x?'on':''}" data-d="${x}">${x?t('bzDays',{n:num(x)}):t('bzNoEnd')}</button>`).join('');
  $$('#bz-n-z .preset').forEach(b=>b.onclick=()=>{BZN.z=b.dataset.z;bzNewRender()});
  $$('#bz-n-t .chip').forEach(b=>b.onclick=async()=>{let x=b.dataset.t;if(x==='x'){const v=await ask({title:t('customQ'),msg:t('bzTargetM'),input:BZN.target,ok:t('save')});if(v===null)return;x=parseInt(v,10)}else x=+x;if(x>=33&&x<=1000000)BZN.target=x;else toast(t('bzTargetM'));bzNewRender()});
  $$('#bz-n-d .chip').forEach(b=>b.onclick=()=>{BZN.days=+b.dataset.d;bzNewRender()})}
$('#bz-n-back').onclick=()=>bzList();
$('#bz-n-go').onclick=async()=>{const btn=$('#bz-n-go');if(btn.disabled)return;btn.disabled=true;
  try{const title=$('#bz-n-title').value.trim().slice(0,60);const d=bzData();
    const ends=BZN.days?addDays(dkey(),BZN.days):null;
    const r=await bzReq('/g',{z:BZN.z,target:BZN.target,title,ends,did:d.did,lang:LANG});
    const D=bzData();D.list.unshift({code:r.code,key:r.key});D.cache[r.code]=r.group;bzSave(D);bzDetail(r.code);bzInvite(r.code)}
  catch(e){toast(e.message==='rate'?t('bzRate'):t('bzNet'))}finally{btn.disabled=false}};

/* grup ayrıntısı */
async function bzDetail(c){bzPane('bz-det');const draw=()=>{const D=bzData(),g=D.cache[c];if(!g)return;const tot=bzTotal(g),done=tot>=g.target,mine=D.list.find(x=>x.code===c);
    $('#bz-d-title').textContent=g.title||bzZName(g.z);$('#bz-d-ar').textContent=PS(g.z)?PS(g.z).a:'';$('#bz-d-z').textContent=bzZName(g.z);
    $('#bz-d-tot').textContent=num(tot);$('#bz-d-of').textContent=t('bzTarget',{n:num(g.target)});$('#bz-d-bar').style.width=Math.min(100,tot/g.target*100)+'%';
    $('#bz-d-people').textContent=num(g.people);$('#bz-d-mine').textContent=num((g.mine||0)+(D.pend[c]||0));
    $('#bz-d-code').textContent=g.code;
    $('#bz-d-end').textContent=g.closed?t('bzClosed'):done?t('bzReachedS'):g.ends?t('bzEnds',{d:fmtDate(g.ends)}):'';
    $('#bz-d-go').style.display=g.closed?'none':'';$('#bz-d-close').style.display=mine&&mine.key&&!g.closed?'':'none';
    $('#bz-d-light').style.display=done?'':'none'};
  draw();try{await bzFetch(c);draw()}catch(e){if(!bzData().cache[c])toast(t('bzNet'))}
  $('#bz-d-go').onclick=()=>{const g=bzData().cache[c];$('#bz').classList.remove('on');startZikir([{s:g.z,c:33}],null,null);Z.bz=c;saveZ();renderCounter()};
  $('#bz-d-inv').onclick=()=>bzInvite(c);
  $('#bz-d-back').onclick=()=>bzList();
  $('#bz-d-rm').onclick=async()=>{if(!await ask({title:t('bzRmQ'),msg:t('bzRmM'),ok:t('bzRm')}))return;const D=bzData();D.list=D.list.filter(x=>x.code!==c);bzSave(D);if(Z.bz===c){Z.bz=null;saveZ()}bzList()};
  $('#bz-d-close').onclick=async()=>{if(!await ask({title:t('bzCloseQ'),msg:t('bzCloseM'),ok:t('bzCloseOk')}))return;const m=bzData().list.find(x=>x.code===c);
    try{const g=await bzReq('/g/'+c+'/close',{key:m.key});const D=bzData();D.cache[c]=g;bzSave(D);draw()}catch(e){toast(t('bzNet'))}}}
function bzInvite(c){const g=bzData().cache[c];if(!g)return;
  const txt=t('bzInvite',{title:g.title?'“'+g.title+'”\n':'',z:bzZName(g.z),n:num(g.target),code:g.code,link:bzLink(g.code)});
  if(window.NATIVE&&window.shareText)window.shareText(txt);else if(navigator.share)navigator.share({text:txt}).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(txt);toast(t('copied'))}}

/* PWA bağlantısı: ...?bz=KOD */
(()=>{const c=new URLSearchParams(location.search).get('bz');if(c&&bzOn())setTimeout(()=>bzOpenCode(c),400)})();
bzBar();setTimeout(bzFlush,1500);
