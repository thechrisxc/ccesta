import {cityFor,detectLocale,saveLocale,initTheme,getActiveTheme,searchAirports,initIabBanner,clearI18nPending,syncUrlLang,watchLocaleSync} from './locale.mjs?v=10';
import {route,clock} from './route.mjs?v=3';
import {readTrack,distance,convertTrack} from './track.mjs?v=4';

const en={
 eyebrow:'MULTI-FLIGHT RECAP',heading:'Flight Recap',
 intro:'Turn one trip or a year of flights into one transparent sticker.',
 single:'Single flight',recap:'Flight recap',globe:'Globe video',group:'Travel tools',
 title:'Title (optional)',months:'Months covered (optional)',
 hint:'Leave the title blank to hide it. Enter a month count to show your monthly average.',
 sampleHint:'Showing example: Taipei ↔ Bangkok & Osaka (4 flights, redrawn from flight records).',
 draftRestored:'Restored your saved draft from this browser.',
 add:'+ Add flight',addReturn:'+ Return flight',sample:'Load example',clear:'Clear flights',
 dockPreview:'↑ Preview',dockSave:'Save sticker ↓',clearInput:'Clear input',
 iabNotice:'Using an in-app browser? If saving or downloading doesn’t start, tap the menu and open in Safari or Chrome.',
 dismissNotice:'Dismiss notice',
 estimate:'Flights without an imported track use airport-to-airport estimates. Your draft saves automatically in this browser.',
 preview:'Live preview',dark:'Dark',light:'Light',grid:'Grid',
 bgHelp:'Background won’t appear in your PNG. Tap preview to zoom.',
 saveTitle:'Save your sticker',panel:'Add a translucent black backing',
 share:'Share / Save to Photos',save:'Download recap PNG',downloadPng:'Download PNG',openPng:'Open PNG image',
 retry:'Download again',spec:'1080 × 1920 · 9:16 · Made on your device',
 one:'Download this flight',leg:'Flight',from:'Departure',to:'Arrival',
 time:'Flight time (optional)',h:'h',m:'m',s:'s',
 swap:'Swap airports',remove:'Remove flight',moveUp:'Move up',moveDown:'Move down',more:'Track file & single export',
 trackBadge:'Track',sampleBadge:'Demo',
 trackHelp:'GPX or KML (max 8 MB), not screenshots. Files stay on your device.',
 pickFile:'Import GPX / KML',delTrack:'Remove track',
 trackWaiting:'Choose both airports before importing.',reading:'Reading track…',
 trackEstimate:'Using an airport-to-airport estimate.',
 sampleTrack:'Using the example track. Replace it with your own file anytime.',
 fileOk:'Imported track is in use.',
 fileBad:'Could not import. Check airport order and file format (max 8 MB).',
 trackRetained:'Could not import the new track. Your existing track is still in use.',
 example:'e.g. 2026 FLIGHT RECAP',search:'City, airport or code',
 km:'Flight distance',singleKm:'Distance',speed:'Avg. speed',avg:'Avg. per month',duration:'Flight time',num:'Flights',
 empty:'Choose a departure and arrival airport to preview.',
 miss:'Select departure and arrival airports from the search results.',
 dup:'Departure and arrival must be different airports.',
 badTime:'Enter whole numbers: 0–999 h, 0–59 m, 0–59 s.',
 badMonth:'Enter a whole number from 1 to 120, or leave months blank.',
 partialTime:(a,b)=>`Flight time entered for ${a} of ${b} flights. Fill all flights to show total time on the sticker.`,
 loading:'Loading airports…',error:'Could not load airports. Reload to try again.',
 blank:'Sticker preview. No flights selected yet.',
 noMatch:'No matching airport. Try a city or IATA code.',
 saved:'Your PNG is ready. If it didn’t download, open the image or try again below.',
 exportError:'Could not create the PNG. Try again.',
 exampleConfirm:'Load the example and replace the current flight list?',
 clearConfirm:'Remove all flights and imported tracks and start over?',
 keep:'Keep my flights',pngTitle:'Your PNG image',
 pngHelp:'On a phone, press and hold the image. On a computer, right-click to save it.',
 close:'Close',footer:'More tutorials, free travel guides, and photography tips.',
 visit:'Visit my website',credit:'Airport data: OurAirports'
};
const zh={
 eyebrow:'多段航班回顧',heading:'多段飛行回顧',
 intro:'把一趟旅程或一整年的航班，做成一張透明貼紙。',
 single:'單段航班',recap:'航班回顧',globe:'地球影片',group:'旅行工具',
 title:'標題（選填）',months:'涵蓋幾個月（選填）',
 hint:'想留白就不填標題；填寫月數會改顯示每月平均里程。',
 sampleHint:'目前顯示範例：台北往返曼谷與大阪（共 4 段，航跡依飛行紀錄重繪）。',
 draftRestored:'已自動還原你上次在這個瀏覽器編輯的草稿。',
 add:'＋ 新增航段',addReturn:'＋ 加回程',sample:'載入範例',clear:'清空航段',
 dockPreview:'↑ 看預覽',dockSave:'儲存貼紙 ↓',clearInput:'清除輸入',
 iabNotice:'正在用 App 內建瀏覽器？若無法直接下載或存圖，請點右上角選單改用 Safari 或 Chrome 開啟。',
 dismissNotice:'關閉提示',
 estimate:'未匯入航跡的航段以兩座機場間距離估算；航段草稿會自動暫存在此瀏覽器。',
 preview:'預覽',dark:'深色',light:'淺色',grid:'透明格',
 bgHelp:'底色不會存進圖片，點擊預覽可放大檢視。',
 saveTitle:'儲存貼紙',panel:'加上半透明黑底',
 share:'分享／存到照片',save:'下載總覽 PNG',downloadPng:'下載 PNG',openPng:'開啟 PNG 圖片',
 retry:'沒下載？再試一次',spec:'1080 × 1920 · 9:16 · 不用上傳',
 one:'下載本段貼紙',leg:'航段',from:'出發',to:'抵達',
 time:'飛行時間（選填）',h:'時',m:'分',s:'秒',
 swap:'交換出發與抵達',remove:'刪除此航段',moveUp:'上移',moveDown:'下移',more:'匯入航跡／單段下載',
 trackBadge:'航跡',sampleBadge:'範例',
 trackHelp:'支援 GPX 或 KML（限 8 MB），不支援截圖，檔案不會上傳。',
 pickFile:'匯入 GPX／KML',delTrack:'移除航跡',
 trackWaiting:'先選好出發和抵達機場即可匯入。',reading:'正在讀取航跡…',
 trackEstimate:'目前以機場間距離估算。',
 sampleTrack:'使用範例航跡，可隨時換成自己的檔案。',
 fileOk:'已使用匯入的航跡。',
 fileBad:'無法匯入，請檢查機場順序或檔案格式（限 8 MB）。',
 trackRetained:'無法匯入新航跡，原本的航跡仍保留。',
 example:'例如：2026 FLIGHT RECAP',search:'城市、機場或代碼',
 km:'總飛行距離',singleKm:'飛行距離',speed:'平均速度',avg:'每月平均',duration:'總飛行時間',num:'航段數',
 empty:'選好出發與抵達機場，就能預覽。',
 miss:'請從搜尋結果選擇出發和抵達機場。',
 dup:'出發和抵達不能是同一座機場。',
 badTime:'請填整數：0–999 時、0–59 分、0–59 秒。',
 badMonth:'月數請輸入 1 到 120 的整數，或留空。',
 partialTime:(a,b)=>`已填 ${a}/${b} 段飛行時間，全部填齊後會在貼紙上顯示總時間。`,
 loading:'正在載入機場資料…',error:'機場資料載入失敗，請重新整理。',
 blank:'貼紙預覽，尚未選擇航段。',
 noMatch:'找不到機場，試試城市名或機場代碼。',
 saved:'PNG 已準備好。沒看到下載的話，可以開啟圖片或再試一次。',
 exportError:'無法產生 PNG，請再試一次。',
 exampleConfirm:'載入範例會取代目前的航段，要繼續嗎？',
 clearConfirm:'清空目前的航段與匯入的航跡，重新開始？',
 keep:'保留我的航段',pngTitle:'你的 PNG 圖片',
 pngHelp:'手機可長按圖片儲存；電腦可按右鍵儲存。',
 close:'關閉',footer:'我的其他教學、免費旅遊指南和拍照技巧都在這裡。',
 visit:'逛逛我的網站',credit:'機場資料：OurAirports'
};

const DRAFT_KEY='ccesta-recap-draft-v1';
const $=id=>document.getElementById(id);
const isTouch=matchMedia('(pointer: coarse), (max-width: 760px)');
let lang=detectLocale(),tracks=[],air=[],map=new Map(),ready=false,assetFailed=false,exporting=false;
let savedUrl=null,savedBlob=null,savedName='',notice='',draftBanner='',isSample=false;
let count=0,exportVersion=0,exportInputs=[],saveTimer=0;
const t=k=>(lang==='en'?en:zh)[k];
const fmt=v=>Math.round(v).toLocaleString('en');
const airportName=a=>a[0]+' · '+cityFor(a,lang);
const canvas=$('canvas'),logo=new Image();
const create=(tag,attrs={},str)=>{const el=document.createElement(tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(str!=null)el.textContent=str;return el};

function supportsSharePng(){
 try{
  if(!isTouch.matches||!navigator.canShare||!navigator.share)return false;
  return navigator.canShare({files:[new File([new Uint8Array([137,80,78,71])],'ccesta.png',{type:'image/png'})]});
 }catch{return false}
}
const canShareTouch=supportsSharePng();

function setBanner(key){draftBanner=key;$('draft-note').textContent=key?t(key):''}

function flushDraftNow(){
 clearTimeout(saveTimer);
 if(!ready||isSample)return;
 try{
  const payload={
   title:$('title').value,
   months:$('months').value,
   panel:$('panel').checked,
   legs:tracks.map(f=>({a:f.a?.[0]||'',b:f.b?.[0]||'',h:f.h||'',m:f.m||'',s:f.s||''}))
  };
  const hasAny=payload.title.trim()||payload.months||payload.legs.some(l=>l.a||l.b||l.h||l.m||l.s);
  if(hasAny)localStorage.setItem(DRAFT_KEY,JSON.stringify(payload));
  else localStorage.removeItem(DRAFT_KEY);
 }catch{}
}
function scheduleSaveDraft(){
 if(!ready||isSample)return;
 clearTimeout(saveTimer);
 saveTimer=setTimeout(flushDraftNow,200);
}
window.addEventListener('pagehide',flushDraftNow);
function clearDraft(){clearTimeout(saveTimer);try{localStorage.removeItem(DRAFT_KEY)}catch{}}
function markEdited(){if(isSample){isSample=false;setBanner('')}else if(draftBanner==='draftRestored'){setBanner('')}scheduleSaveDraft()}

function tryRestoreDraft(){
 try{
  const raw=localStorage.getItem(DRAFT_KEY);if(!raw)return false;
  const d=JSON.parse(raw);if(!d||!Array.isArray(d.legs)||!d.legs.length)return false;
  $('title').value=String(d.title||'').slice(0,60);
  $('months').value=String(d.months||'');
  $('panel').checked=Boolean(d.panel);
  tracks=d.legs.slice(0,60).map(l=>{
   const a=map.get(l.a)||null,b=map.get(l.b)||null;
   return {id:++count,a,b,at:a?a[0]:'',bt:b?b[0]:'',h:String(l.h||''),m:String(l.m||''),s:String(l.s||'')};
  });
  isSample=false;setBanner('draftRestored');mount();return true;
 }catch{return false}
}

function parseLegTime(f){
 const hs=(f.h||'').trim(),ms=(f.m||'').trim(),ss=(f.s||'').trim();
 if(!hs&&!ms&&!ss)return null;
 const okInt=(v,max)=>v===''||(/^\d+$/.test(v)&&Number(v)>=0&&Number(v)<=max);
 if(!okInt(hs,999)||!okInt(ms,59)||!okInt(ss,59))return NaN;
 return (Number(hs)||0)*3600+(Number(ms)||0)*60+(Number(ss)||0);
}

function addRow(a='',b='',h='',m='',s=''){
 tracks.push({id:++count,a:map.get(a)||null,b:map.get(b)||null,at:a,bt:b,h,m,s});
 mount();
}

let signalForMount=new AbortController();
function mount(){
 signalForMount.abort();signalForMount=new AbortController();
 const holder=$('legs');holder.replaceChildren();
 tracks.forEach((f,i)=>{
  const row=create('div',{class:'leg'});
  f.rowEl=row;
  const head=create('div',{class:'leg-head'});
  const titleWrap=create('div',{class:'leg-title'});
  titleWrap.append(create('strong',{},t('leg')+' '+(i+1)));
  const badge=create('span',{class:'leg-badge',hidden:''});
  titleWrap.append(badge);

  const tools=create('div',{class:'leg-tools'});
  const upBtn=create('button',{type:'button',class:'icon-move','aria-label':t('moveUp'),title:t('moveUp')},'↑');
  upBtn.disabled=i===0;
  upBtn.onclick=()=>{if(i>0){[tracks[i-1],tracks[i]]=[tracks[i],tracks[i-1]];markEdited();mount()}};
  const dnBtn=create('button',{type:'button',class:'icon-move','aria-label':t('moveDown'),title:t('moveDown')},'↓');
  dnBtn.disabled=i===tracks.length-1;
  dnBtn.onclick=()=>{if(i<tracks.length-1){[tracks[i],tracks[i+1]]=[tracks[i+1],tracks[i]];markEdited();mount()}};
  const swapBtn=create('button',{type:'button',class:'icon-swap','aria-label':t('swap'),title:t('swap')},'⇄');
  swapBtn.disabled=!f.a||!f.b||f.a===f.b;
  swapBtn.onclick=()=>{
   if(!f.a||!f.b||f.a===f.b)return;
   [f.a,f.b]=[f.b,f.a];[f.at,f.bt]=[f.bt,f.at];
   f.imported=null;f.sampleTrack=false;f.importToken=null;f.reading=false;f.problem=false;
   markEdited();mount();
  };
  const del=create('button',{type:'button',class:'icon-del','aria-label':t('remove'),title:t('remove')},'✕');
  del.disabled=tracks.length===1;
  del.onclick=()=>{tracks.splice(i,1);markEdited();mount()};
  tools.append(upBtn,dnBtn,swapBtn,del);
  head.append(titleWrap,tools);row.append(head);

  const grid=create('div',{class:'leg-grid'});row.append(grid);
  let trackNote=()=>{};
  for(const [k,key] of [['a','from'],['b','to']]){
   const box=create('div',{class:'field'});const id=k+'-'+f.id;
   box.append(create('label',{for:id},t(key)));
   const wrap=create('div',{class:'combo-wrap'});
   const input=create('input',{
    id,role:'combobox','aria-expanded':'false','aria-autocomplete':'list',
    placeholder:t('search'),autocomplete:'off',autocorrect:'off',autocapitalize:'off',
    spellcheck:'false',maxlength:'80','aria-controls':id+'-results'
   });
   input.value=f[k]?airportName(f[k]):f[k+'t'];
   const clearBtn=create('button',{type:'button',class:'combo-clear','aria-label':t('clearInput')},'×');
   clearBtn.hidden=!input.value;
   wrap.append(input,clearBtn);
   const res=create('div',{id:id+'-results',class:'choices',role:'listbox',hidden:''});
   box.append(wrap,res);grid.append(box);
   const close=()=>{res.hidden=true;input.setAttribute('aria-expanded','false')};
   const pick=(a,fromKey=false)=>{
    f[k]=a;f[k+'t']=a[0];f.imported=null;f.sampleTrack=false;f.importToken=null;f.reading=false;f.problem=false;
    input.value=airportName(a);clearBtn.hidden=false;
    swapBtn.disabled=!f.a||!f.b||f.a===f.b;
    trackNote();close();markEdited();update();
    if(fromKey)input.focus({preventScroll:true});
   };
   const openResults=()=>{
    const q=input.value.trim();res.replaceChildren();
    if(!q){close();return}
    const hits=searchAirports(air,q,7);
    for(const a of hits){
     const btn=create('button',{type:'button',role:'option'});
     btn.append(create('span',{},airportName(a)+' ('+a[3]+')'),create('small',{},a[2]));
     btn.onclick=e=>pick(a,e.detail===0);
     btn.onkeydown=e=>{
      if(e.key==='Escape'){e.preventDefault();suppressReopen=true;close();input.focus()}
      else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
       e.preventDefault();
       const next=e.key==='ArrowDown'?btn.nextElementSibling:btn.previousElementSibling;
       (next||input).focus();
      }
     };
     res.append(btn);
    }
    if(!hits.length)res.append(create('div',{class:'empty-hit'},t('noMatch')));
    res.hidden=false;input.setAttribute('aria-expanded','true');
    const vh=window.visualViewport?.height||window.innerHeight;
    if(matchMedia('(max-width: 920px), (max-height: 520px)').matches&&input.getBoundingClientRect().bottom+180>vh){
     box.scrollIntoView({block:'start',behavior:'instant'});
    }
   };
   let suppressReopen=false;
   const reopen=()=>{if(suppressReopen){suppressReopen=false;return}if(!f[k]&&input.value.trim()&&res.hidden)openResults()};
   input.onfocus=reopen;input.onclick=reopen;
   input.oninput=()=>{
    f[k]=null;f[k+'t']=input.value;f.imported=null;f.sampleTrack=false;f.importToken=null;f.reading=false;f.problem=false;
    clearBtn.hidden=!input.value;
    swapBtn.disabled=true;trackNote();openResults();markEdited();update();
   };
   clearBtn.onclick=()=>{
    input.value='';f[k]=null;f[k+'t']='';f.imported=null;f.sampleTrack=false;f.importToken=null;f.reading=false;f.problem=false;
    clearBtn.hidden=true;swapBtn.disabled=true;trackNote();close();markEdited();update();input.focus();
   };
   input.onkeydown=e=>{
    if(e.isComposing||e.keyCode===229)return;
    if(e.key==='Escape'){close();return}
    if(e.key==='ArrowDown'){reopen();if(!res.hidden){e.preventDefault();res.querySelector('button')?.focus()}}
    if(e.key==='Enter'&&!res.hidden){const first=res.querySelector('button');if(first){e.preventDefault();first.click()}}
   };
   box.onfocusout=e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))close()};
   document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))close()},{signal:signalForMount.signal});
  }

  // Compact numeric H / M / S
  const timeWrap=create('div',{class:'leg-time'});
  timeWrap.append(create('span',{class:'leg-time-label'},t('time')));
  const timeRow=create('div',{class:'leg-time-row'});
  f.timeInputs=[];
  for(const [field,max,ph] of [['h','999','0'],['m','59','00'],['s','59','00']]){
   const u=create('div',{class:'unit'});
   const inp=create('input',{type:'number',inputmode:'numeric',min:'0',max,step:'1',placeholder:ph,'aria-label':`${t('leg')} ${i+1} ${t(field)}`});
   inp.value=f[field]||'';
   inp.oninput=()=>{f[field]=inp.value;markEdited();update()};
   u.append(inp,create('span',{'aria-hidden':'true'},t(field)));
   timeRow.append(u);f.timeInputs.push(inp);
  }
  timeWrap.append(timeRow);row.append(timeWrap);

  // Inline per-leg error note (so mobile users see issues right inside the leg card)
  const legErr=create('p',{class:'leg-err',role:'status'});
  f.errEl=legErr;
  row.append(legErr);

  // Collapsible track import + single-flight export
  const more=create('details',{class:'leg-more'});
  if(f.moreOpen)more.open=true;
  more.ontoggle=()=>{f.moreOpen=more.open};
  more.append(create('summary',{},t('more')));
  const body=create('div',{class:'leg-more-body'});
  body.append(create('p',{},t('trackHelp')));
  const fid='track-'+f.id;
  const file=create('input',{id:fid,type:'file',accept:'.gpx,.kml',hidden:'','aria-describedby':fid+'-status'});
  const pickFile=create('button',{type:'button'},t('pickFile'));
  const rm=create('button',{type:'button'},t('delTrack'));
  const one=create('button',{type:'button'},t('one'));
  const note=create('p',{id:fid+'-status',class:'status-note',role:'status'});
  pickFile.onclick=()=>file.click();
  rm.onclick=()=>{f.imported=null;f.sampleTrack=false;f.importToken=null;f.reading=false;f.problem=false;trackNote();markEdited();update()};
  one.onclick=()=>{const m=model(f);if(m)download([m],`${m.a[0]} → ${m.b[0]}`,null,`CCESTA-${m.a[0]}-${m.b[0]}`,true)};
  trackNote=()=>{
   const available=Boolean(f.a&&f.b&&f.a!==f.b);
   pickFile.disabled=!available;file.disabled=!available;
   if(!available&&f.reading)f.reading=false;
   note.textContent=t(f.reading?'reading':!available?'trackWaiting':f.problem?(f.imported?'trackRetained':'fileBad'):f.sampleTrack?'sampleTrack':f.imported?'fileOk':'trackEstimate');
   note.dataset.error=String(Boolean(f.problem));
   rm.hidden=!f.imported;
   badge.hidden=!f.imported;
   badge.textContent=f.sampleTrack?t('sampleBadge'):t('trackBadge');
  };
  file.onchange=async()=>{
   const value=file.files[0];if(!value)return;file.value='';
   const a=f.a,b=f.b,token=Symbol();f.importToken=token;f.reading=true;trackNote();update();
   try{
    if(!a||!b||a===b||value.size>8388608||!/\.(gpx|kml)$/i.test(value.name))throw Error();
    const xml=await value.text();if(f.importToken!==token)return;
    const parsed=readTrack(xml,true),start=a.slice(4,6),end=b.slice(4,6);
    const lim=Math.min(100,Math.max(15,distance(start,end)*.18));
    const forward=distance(parsed.start,start)+distance(parsed.end,end);
    const reversed=distance(parsed.start,end)+distance(parsed.end,start);
    if(distance(parsed.start,start)>lim||distance(parsed.end,end)>lim||forward>reversed)throw Error();
    f.imported=parsed;f.sampleTrack=false;f.problem=false;markEdited();
   }catch{if(f.importToken===token)f.problem=true}
   finally{if(f.importToken===token){f.reading=false;f.refreshTrack?.();update()}}
  };
  const ac=create('div',{class:'actions'});ac.append(pickFile,rm,one);
  body.append(file,ac,note);more.append(body);row.append(more);
  f.refreshTrack=trackNote;f.button=one;trackNote();
  holder.append(row);
 });
 update();
}

function model(f){
 const tm=parseLegTime(f);
 if(f.reading||!f.a||!f.b||f.a===f.b||Number.isNaN(tm))return null;
 const p=f.imported||route(f.a,f.b,true);
 return {...p,a:f.a,b:f.b,time:tm};
}

function group(flights){
 const plots=[],all=flights.flatMap(f=>f.segments.flat());
 const lob=all.map(([x])=>((x%360)+360)%360).sort((a,b)=>a-b);
 let gap=-1,start=0;
 lob.forEach((x,i)=>{const next=lob[i+1]??lob[0]+360;if(next-x>gap){gap=next-x;start=next%360}});
 const frameIso=x=>((((x-start)%360)+360)%360)+start;
 const seen=new Set();
 for(const f of flights){
  const key=f.estimated?[f.a[0],f.b[0]].sort().join('/'):'';
  if(key&&seen.has(key))continue;if(key)seen.add(key);
  for(const seq of f.segments){
   let current=[];
   for(const [x,y] of seq){
    const X=frameIso(x);
    if(current.length&&Math.abs(X-current.at(-1)[0])>180){if(current.length>1)plots.push(current);current=[]}
    current.push([X,y]);
   }
   if(current.length>1)plots.push(current);
  }
 }
 if(!plots.length)return [];
 let minx=Infinity,maxx=-Infinity,miny=Infinity,maxy=-Infinity;
 for(const seq of plots)for(const [x,y] of seq){minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y)}
 const s=Math.min(650/Math.max(.001,maxx-minx),230/Math.max(.001,maxy-miny));
 return plots.map(seq=>seq.map(([x,y])=>[540+(x-(minx+maxx)/2)*s,1140+(y-(miny+maxy)/2)*s]));
}

function rrect(ctx,x,y,w,h,r){if(ctx.roundRect){ctx.roundRect(x,y,w,h,r);return}ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function render(c,flights,title,months,panel,singleMode=false){
 const ctx=c.getContext('2d');ctx.clearRect(0,0,1080,1920);
 if(!flights.length){c.setAttribute('aria-label',t('blank'));return}
 if(panel){ctx.fillStyle='rgba(0,0,0,.49)';ctx.beginPath();rrect(ctx,150,309,780,1112,43);ctx.fill()}
 const MAX_W=680;
 function measureTracked(str,tracking){
  if(!tracking)return ctx.measureText(str).width;
  const chars=Array.from(str);
  return chars.reduce((sum,ch)=>sum+ctx.measureText(ch).width,0)+tracking*Math.max(0,chars.length-1);
 }
 function txt(s,size,y,weight,tracking=0){
  ctx.textAlign='center';ctx.textBaseline='alphabetic';
  ctx.font=weight+' '+size+'px CCESTASans, system-ui, sans-serif';
  let tr=tracking;
  while(measureTracked(s,tr)>MAX_W&&size>16){
   size--;
   if(tracking)tr=Math.max(0.5,tracking*(size/26));
   ctx.font=weight+' '+size+'px CCESTASans, system-ui, sans-serif';
  }
  let shown=s;
  if(measureTracked(shown,tr)>MAX_W){
   const chars=Array.from(shown);
   while(chars.length&&measureTracked(chars.join('')+'…',tr)>MAX_W)chars.pop();
   shown=chars.join('')+'…';
  }
  ctx.fillStyle='#FFFFFF';
  if(tr){
   const chars=Array.from(shown),widths=chars.map(ch=>ctx.measureText(ch).width);
   const total=widths.reduce((a,b)=>a+b,0)+tr*Math.max(0,chars.length-1);
   let x=540-total/2;ctx.textAlign='left';
   chars.forEach((ch,j)=>{ctx.fillText(ch,x,y);x+=widths[j]+tr});
   ctx.textAlign='center';
  }else ctx.fillText(shown,540,y);
 }
 if(title)txt(title,26,386,700,2.1);
 const total=flights.reduce((s,f)=>s+f.km,0);
 let stats;
 if(singleMode&&flights.length===1){
  const dur=flights[0].time;
  stats=[
   [t('singleKm'),fmt(total)+' km'],
   [t('speed'),dur?fmt(total*3600/dur)+' km/h':'—'],
   [t('duration'),dur?clock(dur):'—']
  ];
 }else{
  const totalTime=flights.every(f=>f.time!==null)?flights.reduce((s,f)=>s+f.time,0):null;
  stats=[[t('km'),fmt(total)+' km'],months?[t('avg'),fmt(total/months)+' km']:[t('num'),fmt(flights.length)]];
  if(totalTime!==null)stats.push([t('duration'),clock(totalTime)]);
 }
 const first=(title?465:448)+(3-stats.length)*60;
 stats.forEach(([k,v],i)=>{txt(k,30,first+i*178,400);txt(v,66,first+78+i*178,700)});
 const segs=group(flights);
 ctx.beginPath();
 for(const seq of segs){ctx.moveTo(...seq[0]);for(const p of seq.slice(1))ctx.lineTo(...p)}
 ctx.lineJoin=ctx.lineCap='round';ctx.lineWidth=10;ctx.strokeStyle='#EFD5A0';ctx.stroke();
 if(logo.complete&&logo.naturalWidth)ctx.drawImage(logo,423,1343,234,45);
 c.setAttribute('aria-label',stats.map(s=>s.join(': ')).join('. '));
}

function update(){
 const models=tracks.map(model),m=$('months'),months=m.value?Number(m.value):null;
 const inputs=[lang,$('title').value.trim(),m.value,m.validity.badInput,$('panel').checked,...tracks.flatMap(f=>[f.id,f.a,f.b,f.h,f.m,f.s,f.reading,f.imported])];
 if(inputs.length!==exportInputs.length||inputs.some((v,i)=>v!==exportInputs[i])){exportInputs=inputs;resetExport()}
 const periodOk=!m.validity.badInput&&(months===null||(Number.isInteger(months)&&months>=1&&months<=120));
 tracks.forEach((f,j)=>{
  if(f.button)f.button.disabled=!ready||!models[j]||exporting;
  const badT=Number.isNaN(parseLegTime(f));
  const dup=Boolean(f.a&&f.a===f.b);
  f.timeInputs?.forEach(inp=>inp.setAttribute('aria-invalid',String(badT)));
  const legMsg=dup?t('dup'):badT?t('badTime'):'';
  if(f.errEl)f.errEl.textContent=legMsg;
  if(f.rowEl)f.rowEl.classList.toggle('is-invalid',Boolean(legMsg));
 });
 const validModels=models.filter(Boolean);
 const withTime=validModels.filter(x=>x.time!==null).length;
 $('time-warn').textContent=(validModels.length>1&&withTime>0&&withTime<validModels.length)?t('partialTime')(withTime,validModels.length):'';

 const valid=models.length&&models.every(Boolean)&&periodOk&&ready;
 $('save').disabled=!valid||exporting;
 $('share-png').hidden=!canShareTouch;
 $('share-png').disabled=!valid||exporting;
 $('save').classList.toggle('is-secondary',canShareTouch);
 $('add').disabled=!ready||tracks.length>=60;
 const last=tracks.at(-1);
 $('add-return').disabled=!ready||tracks.length>=60||!last?.a||!last?.b||last.a===last.b;
 $('sample').disabled=!ready;
 $('clear').disabled=!ready||(!tracks.some(f=>f.at||f.bt||f.h||f.m||f.s)&&!$('title').value&&!$('months').value);
 m.setAttribute('aria-invalid',String(!periodOk));

 const issue=assetFailed?'error':!ready?'loading':!periodOk?'badMonth':tracks.some(f=>Number.isNaN(parseLegTime(f)))?'badTime':tracks.some(f=>f.a&&f.a===f.b)?'dup':tracks.some(f=>f.reading)?'reading':valid?notice:tracks.length===1&&!tracks[0].at&&!tracks[0].bt?'empty':'miss';
 const st=$('status');
 st.textContent=issue?t(issue):'';
 st.dataset.error=String(['error','badMonth','badTime','dup','exportError'].includes(issue));
 render(canvas,periodOk?validModels:[],$('title').value.trim(),periodOk?months:null,$('panel').checked);
 return valid?{models,months}:null;
}

function makePngBlob(models,title,months,singleMode=false){
 return new Promise(resolve=>{
  const c=create('canvas',{width:1080,height:1920});
  render(c,models,title,months,$('panel').checked,singleMode);
  c.toBlob(resolve,'image/png');
 });
}

async function download(models,title,months,name,singleMode=false,{autoClick=true}={}){
 exporting=true;notice='';update();const version=exportVersion;
 const blob=await makePngBlob(models,title,months,singleMode);
 exporting=false;
 if(version!==exportVersion){update();return null}
 if(!blob){notice='exportError';update();return null}
 if(singleMode){
  // Keep global savedBlob/savedUrl strictly for full Recap PNG so Share/Zoom never emit a single leg!
  const u=URL.createObjectURL(blob);
  const a=create('a',{href:u,download:name+'.png'});
  if(autoClick)a.click();
  setTimeout(()=>URL.revokeObjectURL(u),60000);
  notice='saved';update();
  return blob;
 }
 if(savedUrl)URL.revokeObjectURL(savedUrl);
 savedBlob=blob;savedUrl=URL.createObjectURL(blob);savedName=name+'.png';
 const a=$('retry');a.href=savedUrl;a.download=savedName;a.hidden=false;
 $('open-png').hidden=false;
 if(autoClick)a.click();
 notice='saved';update();
 return blob;
}

function resetExport(){
 exportVersion++;
 if(savedUrl)URL.revokeObjectURL(savedUrl);
 savedUrl=null;savedBlob=null;savedName='';notice='';
 const retry=$('retry');retry.hidden=true;retry.removeAttribute('href');
 $('open-png').hidden=true;
 if($('png-dialog').open)$('png-dialog').close();
 $('export-image').removeAttribute('src');
}

const localeButtons=[...document.querySelectorAll('[data-locale]')];
function applyLocale(){
 document.documentElement.lang=lang;
 document.title=lang==='zh-Hant'?'CCESTA · 航班回顧':'CCESTA · Flight Recap';
 document.querySelector('.locale').setAttribute('aria-label',lang==='zh-Hant'?'語言':'Language');
 for(const b of localeButtons)b.setAttribute('aria-pressed',String(b.dataset.locale===lang));
 document.querySelectorAll('[data-key]').forEach(x=>{const v=t(x.dataset.key);if(typeof v==='string')x.textContent=v});
 $('title').placeholder=t('example');
 const th=getActiveTheme();
 const qs='?lang='+lang+(document.documentElement.dataset.theme?'&theme='+th:'');
 $('mode-single').href='./'+qs;
 $('mode-recap').href='recap.html'+qs;
 if($('mode-globe'))$('mode-globe').href='globe.html'+qs;
 $('mode-single').parentElement.setAttribute('aria-label',t('group'));
 $('settings').setAttribute('aria-label',t('recap'));
 document.querySelector('.preview-buttons')?.setAttribute('aria-label',lang==='zh-Hant'?'預覽背景':'Preview background');
 if($('iab-close'))$('iab-close').setAttribute('aria-label',t('dismissNotice'));
 $('creator-site').href='https://thechrisxc.com/?lang='+lang+'&theme='+th;
 $('brand-by').href='https://thechrisxc.com/?lang='+lang+'&theme='+th;
 if($('theme-toggle')){const tl=lang==='zh-Hant'?'切換淺色或深色模式':'Toggle light or dark mode';$('theme-toggle').setAttribute('aria-label',tl);$('theme-toggle').title=tl}
 if($('brand-home'))$('brand-home').href='./'+qs;
 setBanner(draftBanner);
 mount();
 clearI18nPending();
}
for(const b of localeButtons)b.onclick=()=>{
 if(b.dataset.locale===lang)return;
 lang=b.dataset.locale;saveLocale(lang);
 syncUrlLang(lang);
 applyLocale();
};
watchLocaleSync(()=>lang,next=>{lang=next;applyLocale()});

$('add').onclick=()=>{
 markEdited();
 addRow(tracks.at(-1)?.b?.[0]||'');
 document.getElementById('b-'+tracks.at(-1).id)?.focus();
};
$('add-return').onclick=()=>{
 const last=tracks.at(-1);if(!last?.a||!last?.b||last.a===last.b)return;
 markEdited();
 addRow(last.b[0],last.a[0]);
};

// Only route geometry, reported distance, and elapsed minutes for the four approved past flights.
const exampleRoutes=[
 ["TPE","BKK",217,[[25.0777,121.233],[23.18067,118.19462],[21.40542,114.62458],[19.38067,111.18903],[17.4811,107.75259],[15.58152,104.31614],[13.80881,101.14417],[13.6811,100.747]]],
 ["BKK","TPE",221,[[13.6811,100.747],[14.98064,102.2926],[15.72757,104.70461],[16.12465,106.88293],[16.97148,108.68411],[18.17112,110.84054],[19.48837,113.11537],[20.34405,115.28117],[21.20268,117.56852],[21.82611,119.61904],[22.41708,120.33263],[23.45191,120.42602],[24.38683,121.13023],[25.0777,121.233]]],
 ["TPE","KIX",157,[[25.078,121.233],[26.52,123.148],[28.134,125.467],[29.723,127.785],[31.287,130.103],[32.826,132.321],[33.897,133.934],[34.427,135.244]]],
 ["KIX","TPE",170,[[34.427,135.244],[33.638,134.33],[33.108,133.518],[33.02,132.706],[32.307,131.995],[32.039,131.081],[31.319,130.066],[30.228,128.848],[29.218,127.325],[28.011,125.802],[27.167,124.482],[26.127,122.959],[26.032,122.045],[25.078,121.233]]]
];
function sample(){
 resetExport();clearDraft();
 $('title').value='2026 FLIGHT RECAP';
 $('months').value='';
 tracks=exampleRoutes.map(([a,b,mins,points],i)=>({
  id:++count,a:map.get(a),b:map.get(b),at:a,bt:b,
  h:String(Math.floor(mins/60)),m:String(mins%60).padStart(2,'0'),s:'',
  imported:{...convertTrack([points],true),km:[2488,2488,1703,1703][i]},
  sampleTrack:true
 }));
 isSample=true;setBanner('sampleHint');mount();
}

let dialogAction='sample';
function confirmAction(action){
 dialogAction=action;const d=$('sample-dialog');
 $('sample-title').textContent=t(action);
 $('sample-confirm-text').textContent=t(action==='clear'?'clearConfirm':'exampleConfirm');
 $('sample-confirm-button').textContent=t(action);
 d.returnValue='cancel';d.showModal();
}
$('sample').onclick=()=>{
 if(!isSample&&tracks.some(f=>f.at||f.bt||f.h||f.m||f.s))confirmAction('sample');
 else sample();
};
$('clear').onclick=()=>confirmAction('clear');
$('sample-dialog').onclose=()=>{
 if($('sample-dialog').returnValue!=='load')return;
 if(dialogAction==='clear'){
  resetExport();clearDraft();isSample=false;setBanner('');
  $('title').value='';$('months').value='';
  tracks=[];addRow();document.getElementById('a-'+tracks[0].id)?.focus();
 }else sample();
};

async function sharePng(){
 let b=savedBlob;
 if(!b){
  const rec=update();if(!rec)return;
  b=await download(rec.models,$('title').value.trim(),rec.months,'CCESTA-Flight-Recap',false,{autoClick:false});
 }
 if(!b)return;
 try{await navigator.share({files:[new File([b],savedName||'CCESTA-Flight-Recap.png',{type:'image/png'})],title:'CCESTA'})}catch{}
}

async function openZoom(){
 const dlg=$('png-dialog');if(dlg.open)return;
 if(!savedUrl){
  const rec=update();if(!rec)return;
  const b=await download(rec.models,$('title').value.trim(),rec.months,'CCESTA-Flight-Recap',false,{autoClick:false});
  if(!b)return;
 }
 if($('png-share'))$('png-share').hidden=!canShareTouch;
 if($('png-dl')){$('png-dl').href=savedUrl;$('png-dl').download=savedName||'CCESTA-Flight-Recap.png';$('png-dl').classList.toggle('is-secondary',canShareTouch)}
 $('export-image').src=savedUrl;$('export-image').alt=t('pngTitle');dlg.showModal();
}
$('open-png').onclick=openZoom;
$('stage').onclick=openZoom;
$('png-dialog').onclose=()=>$('export-image').removeAttribute('src');
$('share-png').onclick=sharePng;
$('png-share')?.addEventListener('click',sharePng);

for(const dlg of document.querySelectorAll('dialog')){
 dlg.addEventListener('click',e=>{
  if(e.target!==dlg||(!e.clientX&&!e.clientY))return;
  const r=dlg.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
 });
}

(()=>{
 const dock=$('mobile-dock'),prev=$('preview'),exp=$('export-card');
 if(!dock||!prev||!exp||!('IntersectionObserver' in window))return;
 let prevVis=true,expVis=false;
 const isTyping=()=>Boolean(document.activeElement?.matches?.('input:not([type=checkbox]):not([type=range]):not([type=file]),select,textarea'));
 const sync=()=>{
  const show=!prevVis&&!expVis&&!isTyping()&&!document.querySelector('dialog[open]');
  dock.classList.toggle('is-visible',show);
  dock.setAttribute('aria-hidden',String(!show));
  dock.inert=!show;
 };
 const io=new IntersectionObserver(entries=>{
  for(const e of entries){if(e.target===prev)prevVis=e.isIntersecting;if(e.target===exp)expVis=e.isIntersecting}
  sync();
 },{threshold:.05});
 io.observe(prev);io.observe(exp);
 document.addEventListener('focusin',sync);
 document.addEventListener('focusout',()=>setTimeout(sync,120));
 window.visualViewport?.addEventListener('resize',sync);
})();

for(const mode of ['dark','light','grid']){
 $('bg-'+mode).onclick=()=>{
  $('stage').classList.toggle('light',mode==='light');
  $('stage').classList.toggle('grid',mode==='grid');
  for(const k of ['dark','light','grid'])$('bg-'+k).setAttribute('aria-pressed',String(k===mode));
 };
}
['title','months','panel'].forEach(id=>$(id).addEventListener('input',()=>{markEdited();update()}));
$('save').onclick=()=>{const rec=update();if(rec)download(rec.models,$('title').value.trim(),rec.months,'CCESTA-Flight-Recap')};

initTheme(th=>{
 const qs='?lang='+lang+(document.documentElement.dataset.theme?'&theme='+th:'');
 $('creator-site').href='https://thechrisxc.com/?lang='+lang+'&theme='+th;
 $('brand-by').href='https://thechrisxc.com/?lang='+lang+'&theme='+th;
 $('mode-single').href='./'+qs;
 $('mode-recap').href='recap.html'+qs;
 $('mode-globe').href='globe.html'+qs;
 if($('brand-home'))$('brand-home').href='./'+qs;
});
applyLocale();
initIabBanner();
Promise.all([
 fetch('airports.json').then(r=>{if(!r.ok)throw Error();return r.json()}),
 new Promise((resolve,reject)=>{logo.onload=resolve;logo.onerror=reject;logo.src='ccesta.png?v=2'}),
 document.fonts.load('400 30px CCESTASans').catch(()=>{}),
 document.fonts.load('700 66px CCESTASans').catch(()=>{})
]).then(([data])=>{
 air=data;map=new Map(air.map(a=>[a[0],a]));ready=true;
 if(!tryRestoreDraft())sample();
}).catch(()=>{assetFailed=true;update()});
