/* Üç Aylar Yolculuğu: Regaip Kandili (1 Recep 1448 = 10 Aralık 2026) ile Ramazan Bayramı arifesi (8 Mart 2027) arası 89 gün.
   Her gün bir kapı açılır: o günün esması (1. günden 89. güne sırayla), uygulamadaki kaynaklı özlü sözlerden biri ve küçük görevler.
   Görevler genel ibadet ve iyilik önerileridir; fazilet, sevap sayısı ya da vaat içermez. Tarihler js/dates.js'teki Diyanet takviminden.
   Veri yalnızca cihazda: pz_ua = { lvl:'h'|'t', d:{ 'YYYY-MM-DD':[0/1,0/1,0/1] } } */
'use strict';
const UA_START='2026-12-10',UA_DAYS=89,UA_END=addDays(UA_START,UA_DAYS-1),UA_SUMMARY=addDays(UA_START,UA_DAYS);
const uaN=(k=dkey())=>dayDiff(UA_START,k)+1;
const uaActive=(k=dkey())=>uaN(k)>=1&&uaN(k)<=UA_DAYS;
const uaShowCard=(k=dkey())=>uaN(k)>=0&&uaN(k)<=UA_DAYS+10;
const uaData=()=>LS.get('ua',{lvl:'t',d:{}});
/* Günlük iyilik görevleri, sırayla döner. s: zikirmatikte açılacak hazır zikir */
const UA_DEEDS=[{k:'uaD1'},{k:'uaD2',s:'istigfar'},{k:'uaD3',s:'salavat'},{k:'uaD4'},{k:'uaD5'},{k:'uaD6',s:'tesbihat'},{k:'uaD7'}];
function uaDay(n){const k=addDays(UA_START,n-1),i=(n-1)%NAMES.length,z=SOZLER.length?SOZLER[(n-1)%SOZLER.length]:null,lvl=uaData().lvl;
  const ev=(window.HOLY||[]).find(e=>e.d===k);
  const tasks=[{k:'uaZikir',c:lvl==='h'?11:33,i}];
  if(ev&&ev.k==='night')tasks.push({k:'uaNight',ev});else tasks.push(UA_DEEDS[(n-1)%UA_DEEDS.length]);
  if(lvl==='t')tasks.push({k:'uaSoz'});
  return{n,k,i,z,ev,tasks}}
function uaDone(k){return (uaData().d[k]||[]).filter(Boolean).length}
function uaMark(k,j,v){const D=uaData();const a=D.d[k]||[0,0,0];a[j]=v?1:0;D.d[k]=a;LS.set('ua',D);
  if(v){const day=uaDay(uaN(k));if(uaDone(k)>=day.tasks.length&&k===dkey()){if(navigator.vibrate&&vib)navigator.vibrate([30,40,60]);toast(t('uaDayDone'))}}}
function uaStats(){const D=uaData();let doors=0,tasks=0,full=0;
  for(let n=1;n<=UA_DAYS;n++){const k=addDays(UA_START,n-1),c=(D.d[k]||[]).filter(Boolean).length;if(c){doors++;tasks+=c;if(c>=uaDay(n).tasks.length)full++}}
  return{doors,tasks,full}}

/* ana ekran kartı */
function renderUaCard(){const c=$('#ua-card');if(!c)return;if(!uaShowCard()){c.style.display='none';return}c.style.display='';
  const n=uaN();
  if(n<1){$('#ua-c-t').textContent=t('uaSoon');$('#ua-c-s').textContent=t('uaSoonSub')}
  else if(n>UA_DAYS){const s=uaStats();$('#ua-c-t').textContent=t('uaSumTitle');$('#ua-c-s').textContent=t('uaSumLine',{a:num(s.doors),b:num(UA_DAYS)})}
  else{const d=uaDay(n),done=uaDone(d.k);$('#ua-c-t').textContent=t('uaDayN',{n:num(n),b:num(UA_DAYS)});
    $('#ua-c-s').textContent=done>=d.tasks.length?t('uaTodayDone'):t('uaTodayOpen',{a:num(done),b:num(d.tasks.length)})}
  $('#ua-c-bar').style.width=Math.min(100,Math.max(0,(Math.min(n,UA_DAYS))/UA_DAYS*100))+'%'}
$('#ua-card').onclick=()=>uaOpen();

/* yolculuk ekranı */
let UA_SEL=null;
function uaOpen(n){const N=uaN();UA_SEL=n||(N<1?1:N>UA_DAYS?null:N);$('#ua').classList.add('on');uaRender(true)}
function uaRender(anim){const N=uaN(),D=uaData();
  $('#ua-lvl').innerHTML=['h','t'].map(l=>`<button class="chip ${D.lvl===l?'on':''}" data-l="${l}">${t(l==='h'?'uaLvlH':'uaLvlT')}</button>`).join('');
  $$('#ua-lvl .chip').forEach(b=>b.onclick=()=>{const d=uaData();d.lvl=b.dataset.l;LS.set('ua',d);uaRender(false)});
  $('#ua-prog').textContent=N<1?t('uaSoonSub'):N>UA_DAYS?t('uaFinished'):t('uaDayN',{n:num(N),b:num(UA_DAYS)});
  $('#ua-bar').style.width=Math.min(100,Math.max(0,Math.min(N,UA_DAYS)/UA_DAYS*100))+'%';
  let g='';for(let n=1;n<=UA_DAYS;n++){const k=addDays(UA_START,n-1),c=(D.d[k]||[]).filter(Boolean).length,need=uaDay(n).tasks.length,ev=(window.HOLY||[]).find(e=>e.d===k);
    const st=n>N?'lock':c>=need?'full':c?'part':n===N?'today':'miss';
    g+=`<button class="uad ${st} ${n===N?'now':''} ${n===UA_SEL?'sel':''} ${ev?'ev':''}" data-n="${n}" ${n>N?'disabled':''} aria-label="${num(n)}"><span>${num(n)}</span></button>`}
  $('#ua-grid').innerHTML=g;const sel=$('#ua-grid .uad.sel')||$('#ua-grid .uad.now');if(sel)sel.scrollIntoView({inline:'center',block:'nearest'});$$('#ua-grid .uad').forEach(b=>b.onclick=()=>{UA_SEL=+b.dataset.n;uaRender(true)});
  if(N>UA_DAYS&&!UA_SEL){uaSummary();return}
  $('#ua-sum').style.display='none';$('#ua-day').style.display='';
  const d=uaDay(UA_SEL||1),done=D.d[d.k]||[];
  $('#ua-d-tag').textContent=t('uaDayN',{n:num(d.n),b:num(UA_DAYS)});$('#ua-d-date').textContent=fmtDate(d.k)+(d.ev?' · '+(d.ev[LANG]||d.ev.tr):'');
  visual(d.i,$('#ua-d-vis'));$('#ua-d-name').textContent=nm(d.i);$('#ua-d-mean').textContent=mn(d.i);
  if(d.z){$('#ua-d-soz').textContent=d.z[LANG]||d.z.tr;$('#ua-d-by').textContent='— '+(d.z.by[LANG]||d.z.by.tr)+' · '+d.z.src.replace(/\s*\/\s*sunnah\.com.*$/,'').replace(/\s*—\s*«.*$/,'')}
  $('#ua-tasks').innerHTML=d.tasks.map((x,j)=>{const txt=x.k==='uaZikir'?t('uaZikir',{n:nm(d.i),c:num(x.c)}):x.k==='uaNight'?t('uaNight',{n:x.ev[LANG]||x.ev.tr}):t(x.k);
    const act=x.k==='uaZikir'||x.s;return `<div class="uat ${done[j]?'on':''}"><label><input type="checkbox" data-j="${j}" ${done[j]?'checked':''}><span class="box"></span><span class="tx">${esc(txt)}</span></label>${act?`<button class="chip" data-go="${j}">${t('uaGo')}</button>`:''}</div>`}).join('');
  $$('#ua-tasks input').forEach(inp=>inp.onchange=()=>{uaMark(d.k,+inp.dataset.j,inp.checked);uaRender(false);renderUaCard()});
  $$('#ua-tasks [data-go]').forEach(b=>b.onclick=()=>{const x=d.tasks[+b.dataset.go];$('#ua').classList.remove('on');
    if(x.k==='uaZikir')startZikir([{i:d.i,c:x.c}],null);else{const p=PS(x.s);startZikir(p.q.map(q=>({...q})),null,p.id)}
    Z.ua={k:d.k,j:+b.dataset.go};saveZ()});
  const door=$('#ua-doors');if(anim&&!matchMedia('(prefers-reduced-motion: reduce)').matches){door.classList.remove('open');void door.offsetWidth;setTimeout(()=>door.classList.add('open'),120)}else door.classList.add('open');
  $('#ua-share').onclick=()=>openCard('esma',{i:d.i,tag:t('uaCardTag',{n:num(d.n)})})}
function uaSummary(){const s=uaStats();$('#ua-day').style.display='none';$('#ua-sum').style.display='';
  $('#ua-s-doors').textContent=num(s.doors);$('#ua-s-tasks').textContent=num(s.tasks);$('#ua-s-full').textContent=num(s.full);
  $('#ua-s-share').onclick=()=>openCard('holy',{ev:{tr:t('uaSumTitle'),en:t('uaSumTitle'),ar:t('uaSumTitle')},title:t('uaSumCard',{a:num(s.doors),b:num(UA_DAYS)})})}
$('#ua-close').onclick=()=>{$('#ua').classList.remove('on');renderUaCard()};
/* zikirmatikte görev zikri bitince görev kendiliğinden işaretlenir (app.js tick bunu çağırır) */
window.uaRoundDone=function(){if(Z&&Z.ua){uaMark(Z.ua.k,Z.ua.j,true);Z.ua=null;saveZ();renderUaCard()}};
renderUaCard();
