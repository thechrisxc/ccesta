import {city,initLocale,initTheme,getActiveTheme,t,isZh,searchAirports,initIabBanner,isDlgOpen,openDlg,closeDlg,wireDialogs,STORAGE_OK} from './locale.mjs?v=18';
import {route,clock} from './route.mjs?v=3';
import {readTrack,convertTrack,distance} from './track.mjs?v=6';

const $=id=>document.getElementById(id), canvas=$('canvas'), ctx=canvas.getContext('2d'), status=$('status');
const img=new Image();
const isTouch=matchMedia('(pointer: coarse), (max-width: 760px)');
let airports=[],byCode=new Map(),selection={},committed={},state=null,assetError=false,track=null,readToken=0,reading=false,exampleTime=false,exampleShown=false,dirty=false;
let downloadUrl=null,downloadBlob=null,downloadName='',blobTimer=0,blobToken=0,routeNewsKey='';
const nfmt=new Intl.NumberFormat('en');

function canSharePng(blob,name){
 try{
  if(!isTouch.matches||!navigator.canShare||!navigator.share)return false;
  return navigator.canShare({files:[new File([blob],name,{type:'image/png'})]});
 }catch{return false}
}

function center(txt,y,size,weight=400,fill='#fff',tracking=0){
 ctx.font=weight+' '+size+'px CCESTASans, system-ui, sans-serif';
 ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=fill;
 if(tracking){
  const chars=Array.from(txt),widths=chars.map(ch=>ctx.measureText(ch).width);
  const total=widths.reduce((a,b)=>a+b,0)+tracking*(chars.length-1);
  let x=540-total/2;ctx.textAlign='left';
  chars.forEach((ch,j)=>{ctx.fillText(ch,x,y);x+=widths[j]+tracking});
  ctx.textAlign='center';
 }else ctx.fillText(txt,540,y);
}

function rrect(c,x,y,w,h,r){if(c.roundRect){c.roundRect(x,y,w,h,r);return}c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function draw(item){
 ctx.clearRect(0,0,1080,1920);
 if(!item){$('preview-summary').textContent=t('No preview yet. Check the flight details.');center(t('Choose two airports'),955,46,600);return}
 if($('panel').checked){ctx.fillStyle='rgba(0,0,0,.49)';ctx.beginPath();rrect(ctx,150,309,780,1112,43);ctx.fill()}
 const {a,b,duration,km,segments}=item;
 center(a[0]+' → '+b[0],386,28,700,'#fff',2.1);
 const stats=[
  ['Distance',nfmt.format(Math.round(km))+' km',465],
  ['Avg. speed',duration?nfmt.format(Math.round(km*3600/duration))+' km/h':'—',643],
  ['Flight time',duration?clock(duration):'—',821]
 ];
 $('preview-summary').textContent=city(a)+' → '+city(b)+'. '+stats.map(([label,value])=>t(label)+': '+(value==='—'?t('not entered'):value)).join('. ');
 const lblTrack=isZh()?1.5:0.4;
 for(const [label,value,y] of stats){center(t(label),y-4,34,500,'rgba(255,255,255,.9)',lblTrack);center(value,y+78,66,700)}
 ctx.beginPath();
 segments.forEach(points=>points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)));
 ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=10;ctx.strokeStyle='#EFD5A0';ctx.stroke();
 const logoW=234,logoH=45;
 if(img.naturalWidth)ctx.drawImage(img,(1080-logoW)/2,1343,logoW,logoH);
}

function clearBlob(hideButtons){
 clearTimeout(blobTimer);blobToken++;
 if(downloadUrl){URL.revokeObjectURL(downloadUrl);downloadUrl=null}
 downloadBlob=null;
 $('download').removeAttribute('href');
 if(isDlgOpen($('png-dialog')))closeDlg($('png-dialog'));
 $('export-image').removeAttribute('src');
 $('download-note').textContent='';$('download-retry').hidden=true;$('download-retry').removeAttribute('href');
 if(hideButtons){
  $('download').setAttribute('aria-disabled','true');
  $('open-png').hidden=true;$('share-png').hidden=true;
 }
}

function buildBlobNow(rendered){
 return new Promise(resolve=>{
  const tok=++blobToken;
  canvas.toBlob(blob=>{
   if(tok!==blobToken||state!==rendered){resolve(null);return}
   if(!blob){
    $('download').setAttribute('aria-disabled','true');
    $('open-png').hidden=true;$('share-png').hidden=true;
    status.textContent=t('Could not create the PNG. Try changing a setting.');status.dataset.error='true';resolve(null);return;
   }
   if(downloadUrl)URL.revokeObjectURL(downloadUrl);
   downloadBlob=blob;
   downloadUrl=URL.createObjectURL(blob);
   downloadName='CCESTA-'+rendered.a[0]+'-'+rendered.b[0]+'.png';
   const link=$('download');
   link.href=downloadUrl;link.download=downloadName;link.setAttribute('aria-disabled','false');
   $('open-png').hidden=false;
   const shareOk=canSharePng(blob,downloadName);
   $('share-png').hidden=!shareOk;
   link.classList.toggle('is-secondary',shareOk);
   resolve(blob);
  },'image/png');
 });
}

function syncClear(id){
 const btn=$(id+'-clear');
 if(btn)btn.hidden=!$(id).value;
}

function update(immediateBlob=false){
 state=null;
 const a=selection.from,b=selection.to,fields=['hours','minutes','seconds'].map($),custom=$('km');
 let msg='',error=false;
 $('airport-help').textContent=t(a&&b&&a===b?'Choose two different airports.':'Search by city, airport name or code, then choose a result.');
 $('airport-help').dataset.error=String(Boolean(a&&b&&a===b));
 if(assetError){msg='Could not load the tool. Reload to try again.';error=true}
 else if(!airports.length||!img.naturalWidth)msg='Loading airport lookup…';
 else if(reading)msg='Reading flight track…';
 else if(!a||!b)msg='Search by airport, city or IATA code.';
 else if(a[0]===b[0]){msg='Choose two different airports.';error=true}
 else if(fields.some(v=>!v.validity.valid)){msg='Enter whole numbers: 0–99 hours and 0–59 minutes or seconds.';error=true}
 else if(!custom.validity.valid){msg='Enter a distance from 1 to 99,999 km, or leave it blank.';error=true}
 else{
  const geo=route(a,b),duration=fields.reduce((sum,f,i)=>sum+Number(f.value)*[3600,60,1][i],0);
  const km=custom.value?custom.valueAsNumber:track?.km??geo.km;
  state={a,b,segments:track?.segments??[geo.points],km,duration};
  msg=track?(custom.value?'Using your distance with the imported route.':'Distance follows the recorded points; gaps between segments are not counted.'):custom.value?'Using your distance. Route is still point-to-point.':'Distance is an airport-to-airport estimate.';
 }
 for(const field of [...fields,custom]){
  if(field.validity.valid){field.removeAttribute('aria-invalid');field.removeAttribute('aria-describedby')}
  else{field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby','status')}
 }
 status.textContent=t(msg);status.dataset.error=String(error);
 $('swap').disabled=!a||!b||a===b;
 draw(state);
 clearBlob(!state);
 const rendered=state;
 if(rendered){
  if(immediateBlob)buildBlobNow(rendered);
  else blobTimer=setTimeout(()=>buildBlobNow(rendered),100);
 }
}

function setRouteNews(key){routeNewsKey=key;$('route-news').textContent=key?t(key):''}
function close(id){$(id+'-list').hidden=true;$(id).setAttribute('aria-expanded','false');$(id+'-results').textContent=''}
function clearTime(){exampleTime=false;for(const id of ['hours','minutes','seconds'])$(id).value=''}
function clearNumbers(){clearTime();$('km').value=''}
function resetTrack(){readToken++;reading=false;$('track').value='';track=null;$('track-reset').hidden=true}

function select(id,a,{silent=false}={}){
 if(!silent&&committed[id]?.[0]!==a?.[0]){
  const hadPrevious=Boolean(track||['hours','minutes','seconds','km'].some(k=>$(k).value));
  resetTrack();clearNumbers();trackStatus('');
  setRouteNews(hadPrevious?'Route changed. Previous flight details cleared.':'');
  dirty=true;showExample(false);
 }
 committed[id]=a;selection[id]=a;
 $(id).value=a?a[0]+' · '+city(a):'';
 syncClear(id);
 close(id);
 if(!silent)update(true);
}

function options(id){
 const input=$(id),box=$(id+'-list'),q=input.value.trim();
 if(!q){close(id);return}
 const hits=searchAirports(airports,q,7);
 box.replaceChildren();
 for(const a of hits){
  const btn=document.createElement('button');btn.type='button';btn.setAttribute('role','option');btn.setAttribute('aria-selected','false');btn.tabIndex=-1;
  const heading=document.createElement('span');heading.textContent=a[0]+' · '+city(a)+' ('+a[3]+')';
  const name=document.createElement('small');name.textContent=a[2];
  btn.append(heading,name);
  btn.addEventListener('focus',()=>btn.setAttribute('aria-selected','true'));
  btn.addEventListener('blur',()=>btn.setAttribute('aria-selected','false'));
  btn.addEventListener('click',e=>{const keys=e.detail===0;select(id,a);if(keys)input.focus({preventScroll:true})});
  box.append(btn);
 }
 if(!hits.length){const empty=document.createElement('div');empty.className='empty-hit';empty.setAttribute('role','option');empty.setAttribute('aria-disabled','true');empty.textContent=t('No matching airport');box.append(empty)}
 box.hidden=false;input.setAttribute('aria-expanded','true');
 $(id+'-results').textContent=hits.length?(hits.length===1?t('1 suggestion. Press Down Arrow to browse.'):t('{n} suggestions. Press Down Arrow to browse.').replace('{n}',hits.length)):t('No matching airport');
 const vh=window.visualViewport?.height||window.innerHeight;
 if(matchMedia('(max-width: 920px), (max-height: 520px)').matches&&input.getBoundingClientRect().bottom+180>vh){
  try{input.closest('.airports > div')?.scrollIntoView({block:'start',behavior:'auto'})}catch{}
 }
}

for(const id of ['from','to']){
 const input=$(id),fieldBox=input.closest('.airports > div');
 let suppressReopen=false;
 const reopen=()=>{if(suppressReopen){suppressReopen=false;return}if(!selection[id]&&input.value.trim()&&$(id+'-list').hidden)options(id)};
 input.addEventListener('focus',reopen);
 input.addEventListener('click',reopen);
 input.addEventListener('input',()=>{dirty=true;selection[id]=undefined;syncClear(id);update();options(id)});
 input.addEventListener('keydown',e=>{
  if(e.isComposing||e.keyCode===229)return;
  if(e.key==='Escape'){if(committed[id])select(id,committed[id]);else close(id)}
  if(e.key==='ArrowDown'){reopen();if(!$(id+'-list').hidden){e.preventDefault();$(id+'-list').querySelector('button')?.focus()}}
  if(e.key==='Enter'&&!$(id+'-list').hidden){e.preventDefault();$(id+'-list').querySelector('button')?.click()}
 });
 $(id+'-clear')?.addEventListener('click',()=>{
  const hadPrevious=Boolean(track||['hours','minutes','seconds','km'].some(k=>$(k).value));
  input.value='';selection[id]=undefined;committed[id]=undefined;
  if(hadPrevious){resetTrack();clearNumbers();trackStatus('')}
  showExample(false);dirty=true;
  syncClear(id);close(id);update();input.focus();
 });
 $(id+'-list').addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();suppressReopen=true;if(committed[id])select(id,committed[id]);else close(id);input.focus()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling;(n||input).focus()}
 });
 fieldBox.addEventListener('focusout',e=>{if(e.relatedTarget&&!fieldBox.contains(e.relatedTarget))close(id)});
 document.addEventListener('pointerdown',e=>{if(!fieldBox.contains(e.target))close(id)});
}

let notice=['',false];
function trackStatus(msg,error=false){notice=[msg,error];$('track-status').textContent=typeof msg==='function'?msg():t(msg);$('track-status').dataset.error=String(error)}
function setTrack(item,msg){track=item;setRouteNews('');$('track-reset').hidden=!item;trackStatus(msg);update(true)}

$('track-pick')?.addEventListener('click',()=>$('track').click());
$('track').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file)return;
 const job=++readToken,a=selection.from,b=selection.to;
 reading=true;update();
 try{
  if(!a||!b||a[0]===b[0])throw Error('Choose your departure and arrival airports before importing.');
  if(!/\.(gpx|kml)$/i.test(file.name))throw Error('Choose a GPX or KML file.');
  if(file.size>8*1024*1024)throw Error('File is too large. Choose a GPX or KML under 8 MB.');
  const parsed=readTrack(await file.text());if(job!==readToken)return;
  if(selection.from!==a||selection.to!==b)throw Error('Your airport selection changed. Choose both airports and try again.');
  const start=a.slice(4,6),end=b.slice(4,6);
  const limit=Math.min(100,Math.max(15,distance(start,end)*.18));
  if(distance(parsed.start,start)>limit||distance(parsed.end,end)>limit||
     distance(parsed.start,start)+distance(parsed.end,end)>distance(parsed.start,end)+distance(parsed.end,start))
   throw Error('This track does not start and end near your selected airports. Check the airports and their order.');
  reading=false;e.target.value='';dirty=true;if(exampleTime)clearTime();showExample(false);
  setTrack(parsed,()=>file.name+' · '+nfmt.format(parsed.count)+' '+t('points')+' · '+t('Enter flight time if you want to show it.'));
 }catch(err){
  if(job!==readToken)return;
  reading=false;e.target.value='';
  trackStatus(()=>t(err.message)+' '+t(track?'Your previous track is still in use.':'No track was added.'),true);
  update(true);
 }
});
$('track-reset').addEventListener('click',()=>{resetTrack();setTrack(null,'Airport-to-airport route restored.')});

function showExample(on){exampleShown=on;$('example-state').textContent=on?t('Showing the Osaka example. Choose your own airports to get started.'):''}
function loadOsaka(mode){
 resetTrack();clearNumbers();trackStatus('');setRouteNews('');
 select('from',byCode.get('TPE'),{silent:true});
 select('to',byCode.get('KIX'),{silent:true});
 exampleTime=true;$('hours').value=2;$('minutes').value=37;
 if(mode==='track'){
  const example=[[25.08,121.23],[25.16,121.35],[25.37,121.59],[25.68,122.04],[26.22,123.05],[27.06,124.47],[27.87,125.72],[28.73,127.13],[29.61,128.52],[30.76,130.04],[31.88,131.57],[32.65,132.79],[33.56,134.26],[33.95,135.17],[34.13,135.39],[34.31,135.32],[34.43,135.24]];
  track={...convertTrack([example]),demo:true};
  $('track-reset').hidden=false;
  trackStatus('Taipei to Osaka example. This is not a recorded flight.');
 }
 dirty=false;showExample(true);update(true);
}

const confirmDemo=$('track-confirm');
function askForOsaka(mode){
 if(!airports.length||isDlgOpen(confirmDemo))return;
 if(!dirty){loadOsaka(mode);return}
 confirmDemo.dataset.mode=mode;confirmDemo.returnValue='';openDlg(confirmDemo);
}
$('demo').addEventListener('click',()=>askForOsaka('basic'));
$('track-demo').addEventListener('click',()=>askForOsaka('track'));
confirmDemo.addEventListener('close',()=>{if(confirmDemo.returnValue==='load')loadOsaka(confirmDemo.dataset.mode)});

$('swap').addEventListener('click',()=>{
 const {from,to}=selection;if(!from||!to||from===to)return;
 const hadTrack=Boolean(track);
 if(hadTrack){resetTrack();trackStatus('')}
 select('from',to,{silent:true});
 select('to',from,{silent:true});
 dirty=true;showExample(false);
 setRouteNews(hadTrack?'Airports swapped. Imported track removed; check flight time if it changed.':'Airports swapped. Check flight time if it changed.');
 update(true);
});

for(const id of ['hours','minutes','seconds'])$(id).addEventListener('input',()=>{
 dirty=true;exampleTime=false;update();
});
$('km').addEventListener('input',()=>{dirty=true;update()});
$('panel').addEventListener('input',()=>update(true));

for(const id of ['dark','light','grid'])$(id).addEventListener('click',()=>{
 $('stage').classList.toggle('light',id==='light');
 $('stage').classList.toggle('grid',id==='grid');
 for(const k of ['dark','light','grid'])$(k).setAttribute('aria-pressed',String(k===id));
});

async function ensureBlob(){
 if(!state)return null;
 if(downloadBlob&&downloadUrl)return downloadBlob;
 clearTimeout(blobTimer);
 return buildBlobNow(state);
}

async function doShare(){
 const b=await ensureBlob();if(!b)return;
 try{await navigator.share({files:[new File([b],downloadName,{type:'image/png'})],title:'CCESTA'})}
 catch(err){if(err?.name!=='AbortError')openZoom()}
}

$('download').addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!$('download').hasAttribute('href')){e.preventDefault();$('download').click()}
});
$('download').addEventListener('click',async e=>{
 if(!state){e.preventDefault();return}
 if(!downloadUrl){
  e.preventDefault();
  const b=await ensureBlob();
  if(b&&downloadUrl){
   if(isTouch.matches)openZoom();
   else $('download').click();
  }
  return;
 }
 const link=$('download-retry');link.href=downloadUrl;link.download=downloadName;link.hidden=false;
 $('download-note').textContent=t('No download? Open the PNG image or try downloading again.');
});

$('share-png').addEventListener('click',doShare);
$('png-share')?.addEventListener('click',doShare);

let lastPngTrigger=null;
async function openZoom(trigger=null){
 const dlg=$('png-dialog');if(!state||isDlgOpen(dlg))return;
 const tr=trigger||document.activeElement;
 const b=await ensureBlob();if(!b||!downloadUrl)return;
 lastPngTrigger=tr;
 const shareOk=canSharePng(b,downloadName);
 if($('png-share'))$('png-share').hidden=!shareOk;
 if($('png-dl')){$('png-dl').href=downloadUrl;$('png-dl').download=downloadName;$('png-dl').classList.toggle('is-secondary',shareOk)}
 $('export-image').src=downloadUrl;openDlg(dlg);
}
$('open-png').addEventListener('click',()=>openZoom($('open-png')));
$('stage').addEventListener('click',()=>openZoom($('stage')));
$('png-dialog').addEventListener('close',()=>{
 $('export-image').removeAttribute('src');
 const tr=lastPngTrigger;lastPngTrigger=null;
 if(tr&&tr!==$('stage')&&tr.isConnected&&!tr.hidden)tr.focus({preventScroll:true});
 else if(tr===$('stage'))document.querySelector('.preview-buttons button[aria-pressed="true"]')?.focus({preventScroll:true});
});

wireDialogs();

// Smart floating mobile quick-dock (only visible when both preview & export are scrolled out of view and not typing)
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

(async()=>{
 try{
  const [data]=await Promise.all([
   fetch('airports.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}),
   new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src='ccesta.png?v=2'}),
   document.fonts.load('400 30px CCESTASans').catch(()=>{}),
   document.fonts.load('700 66px CCESTASans').catch(()=>{})
  ]);
  airports=data;byCode=new Map(airports.map(a=>[a[0],a]));
  if(!dirty)loadOsaka('basic');
  else update(true);
 }catch{assetError=true;update()}
})();
initIabBanner();

initLocale(()=>{
 for(const id of ['from','to']){
  const a=selection[id];
  if(a)$(id).value=a[0]+' · '+city(a);
  syncClear(id);
  close(id);
 }
 const l=isZh()?'zh-Hant':'en';
 $('track').lang=l;
 const currentMode=$('mode-single'),nextMode=$('mode-recap'),globeMode=$('mode-globe');
 if(currentMode&&nextMode){
  currentMode.textContent=isZh()?'單段航班':'Single flight';currentMode.href='./?lang='+l;
  nextMode.textContent=isZh()?'航班回顧':'Flight recap';nextMode.href='recap.html?lang='+l;
  if(globeMode){globeMode.textContent=isZh()?'地球影片':'Globe video';globeMode.href='globe.html?lang='+l}
  currentMode.parentElement.setAttribute('aria-label',isZh()?'旅行工具':'Travel tools');
 }
 const syncExternalLinks=()=>{
  const l=isZh()?'zh-Hant':'en',th=getActiveTheme();
  const qs='?lang='+l+(document.documentElement.dataset.theme?'&theme='+th:'');
  const localQs=STORAGE_OK?'':qs;
  $('creator-site').href='https://thechrisxc.com/'+qs;
  $('brand-by').href='https://thechrisxc.com/'+qs;
  if($('mode-single'))$('mode-single').href='./'+localQs;
  if($('mode-recap'))$('mode-recap').href='recap.html'+localQs;
  if($('mode-globe'))$('mode-globe').href='globe.html'+localQs;
  if($('brand-home'))$('brand-home').href='./'+localQs;
  if($('theme-toggle'))$('theme-toggle').title=t('Toggle light or dark mode');
  $('from-list')?.setAttribute('aria-label',isZh()?'出發機場建議':'Departure airport suggestions');
  $('to-list')?.setAttribute('aria-label',isZh()?'抵達機場建議':'Arrival airport suggestions');
 };
 syncExternalLinks();
 trackStatus(...notice);showExample(exampleShown);setRouteNews(routeNewsKey);
 update(true);
});
initTheme(()=>{
 const l=isZh()?'zh-Hant':'en',th=getActiveTheme();
 const qs='?lang='+l+(document.documentElement.dataset.theme?'&theme='+th:'');
 const localQs=STORAGE_OK?'':qs;
 $('creator-site').href='https://thechrisxc.com/'+qs;
 $('brand-by').href='https://thechrisxc.com/'+qs;
 if($('mode-single'))$('mode-single').href='./'+localQs;
 if($('mode-recap'))$('mode-recap').href='recap.html'+localQs;
 if($('mode-globe'))$('mode-globe').href='globe.html'+localQs;
 if($('brand-home'))$('brand-home').href='./'+localQs;
});
