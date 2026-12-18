import {aliases,city,initLocale,t,isZh} from './locale.mjs';
import {route,clock} from './route.mjs';
import {readTrack,convertTrack,distance} from './track.mjs';
const $=id=>document.getElementById(id), canvas=$('canvas'), ctx=canvas.getContext('2d'), status=$('status');
const img=new Image();
let airports=[],byCode=new Map(),selection={},committed={},state,assetError=false,track=null,readToken=0,reading=false,exampleTime=false;
const norm=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
const nfmt=new Intl.NumberFormat('en');
function center(txt,y,size,weight=400,fill='#fff',tracking=0){
 ctx.font=weight+' '+size+'px CCESTASans, system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=fill;
 if(tracking){const chars=Array.from(txt), widths=chars.map(ch=>ctx.measureText(ch).width), total=widths.reduce((a,b)=>a+b,0)+tracking*(chars.length-1);let x=540-total/2;ctx.textAlign='left';chars.forEach((ch,j)=>{ctx.fillText(ch,x,y);x+=widths[j]+tracking});ctx.textAlign='center';}
 else ctx.fillText(txt,540,y);
}
function draw(item){
 ctx.clearRect(0,0,1080,1920);
 if(!item){$('preview-summary').textContent=t('No preview yet. Check the flight details.');center(t('Choose two airports'),955,46,600);return}
 if($('panel').checked){ctx.fillStyle='rgba(0,0,0,.49)';ctx.beginPath();ctx.roundRect(150,309,780,1112,43);ctx.fill()}
 const {a,b,duration,km,segments}=item;
 center(a[0]+' → '+b[0],386,26,700,'#fff',2.1);
 const stats=[['Distance',nfmt.format(Math.round(km))+' km',465],['Avg. speed',duration?nfmt.format(Math.round(km*3600/duration))+' km/h':'—',643],['Flight time',duration?clock(duration):'—',821]];
 $('preview-summary').textContent=city(a)+' → '+city(b)+'. '+stats.map(([label,value])=>t(label)+': '+(value==='—'?t('not entered'):value)).join('. ');
 for(const [label,value,y] of stats){
 center(t(label),y,30);center(value,y+78,66,700);
 }
 ctx.beginPath();segments.forEach(points=>points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)));
 ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=10;ctx.strokeStyle='#EFD5A0';ctx.stroke();
 const logoW=234,logoH=45;ctx.drawImage(img,(1080-logoW)/2,1343,logoW,logoH);
}
let downloadUrl=null;
function resetDownload(){
 if(downloadUrl){URL.revokeObjectURL(downloadUrl);downloadUrl=null;}
 $('open-png').hidden=true;
 if($('png-dialog').open)$('png-dialog').close();
 $('export-image').removeAttribute('src');
 $('download').removeAttribute('href');$('download').setAttribute('aria-disabled','true');
 $('download-note').textContent='';$('download-retry').hidden=true;$('download-retry').removeAttribute('href');
}
function update(){
 resetDownload();
 state=null;
 const a=selection.from,b=selection.to, fields=['hours','minutes','seconds'].map($), custom=$('km');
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
 else {
 const geo=route(a,b),duration=fields.reduce((sum,f,i)=>sum+Number(f.value)*[3600,60,1][i],0);
 const km=custom.value?custom.valueAsNumber:track?.km??geo.km;
 state={a,b,segments:track?.segments??[geo.points],km,duration};
 msg=track?(custom.value?'Using your distance with the imported route.':'Distance follows the recorded points; gaps between segments are not counted.'):custom.value?'Using your distance. Route is still point-to-point.':'Distance is an airport-to-airport estimate.';
 }
 for(const field of [...fields,custom]){
   if(field.validity.valid){field.removeAttribute('aria-invalid');field.removeAttribute('aria-describedby');}
   else {field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby','status');}
 }
 status.textContent=t(msg);status.dataset.error=String(error);$('swap').disabled=!a||!b||a===b;draw(state);
 const rendered=state;
 if(rendered)canvas.toBlob(blob=>{
   if(state!==rendered)return;
   if(!blob){status.textContent=t('Could not create the PNG. Try changing a setting.');return;}
   downloadUrl=URL.createObjectURL(blob);
   const link=$('download');link.href=downloadUrl;link.download='CCESTA-'+rendered.a[0]+'-'+rendered.b[0]+'.png';link.setAttribute('aria-disabled','false');$('open-png').hidden=false;
 },'image/png');
}
function close(id){$(id+'-list').hidden=true;$(id+'-results').textContent=''}
function clearTime(){exampleTime=false;for(const id of ['hours','minutes','seconds'])$(id).value=''}
function clearNumbers(){clearTime();$('km').value=''}
function resetTrack(){readToken++;reading=false;$('track').value='';track=null;$('track-reset').hidden=true}
function select(id,a){if(committed[id]?.[0]!==a?.[0]){
   const hadPrevious=Boolean(track||['hours','minutes','seconds','km'].some(id=>$(id).value));resetTrack();clearNumbers();
   trackStatus('');$('route-news').textContent=hadPrevious?t('Route changed. Previous flight details cleared.'):'';
 }
 if(committed[id]&&committed[id]!==a)showExample(false);
 committed[id]=a;selection[id]=a;$(id).value=a?a[0]+' · '+city(a):'';close(id);update()}
function options(id){
 const input=$(id), box=$(id+'-list'), query=norm(input.value);
 if(!query){close(id);return}
 const hits=airports.filter(a=>a._index.includes(query)).sort((a,b)=>Number(b[0].toLowerCase()===query)-Number(a[0].toLowerCase()===query)||Number(b[0].toLowerCase().startsWith(query))-Number(a[0].toLowerCase().startsWith(query))).slice(0,7);
 box.replaceChildren();
 for(const a of hits){const btn=document.createElement('button');btn.type='button';const heading=document.createElement('span');heading.textContent=a[0]+' · '+city(a)+' ('+a[3]+')';const name=document.createElement('small');name.textContent=a[2];btn.append(heading,name);btn.addEventListener('click',e=>{const keys=e.detail===0;select(id,a);if(keys)input.focus({preventScroll:true})});box.append(btn)}
 if(!hits.length){const empty=document.createElement('div');empty.textContent=t('No matching airport');empty.style.padding='12px';box.append(empty)}
 box.hidden=false;$(id+'-results').textContent=hits.length?t('{n} suggestions. Press Down Arrow to browse.').replace('{n}',hits.length):t('No matching airport');
}
for(const id of ['from','to']){
 const input=$(id);
 const reopen=()=>{if(!selection[id]&&input.value.trim()&&$(id+'-list').hidden)options(id)};
 input.addEventListener('focus',reopen);
 input.addEventListener('click',reopen);
 input.addEventListener('input',()=>{selection[id]=undefined;options(id);update()});
 input.addEventListener('keydown',e=>{
 if(e.isComposing||e.keyCode===229)return;
 if(e.key==='Escape'){if(committed[id])select(id,committed[id]);else close(id);}
 if(e.key==='ArrowDown'){reopen();if(!$(id+'-list').hidden){e.preventDefault();$(id+'-list').querySelector('button')?.focus()}}
 if(e.key==='Enter'&&!$(id+'-list').hidden){e.preventDefault();$(id+'-list').querySelector('button')?.click()}
 });
 $(id+'-list').addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(committed[id])select(id,committed[id]);else close(id);input.focus()}
 if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();const n=e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling;(n||input).focus()}
 });
 // Some touch browsers blur the input with no next focus target before the
 // result receives its click. Keep results mounted until selection or an outside tap.
 input.parentElement.addEventListener('focusout',e=>{
   if(e.relatedTarget && !input.parentElement.contains(e.relatedTarget))close(id);
 });
 document.addEventListener('pointerdown',e=>{
   if(!input.parentElement.contains(e.target))close(id);
 });
}
let notice=['',false];
function trackStatus(msg,error=false){notice=[msg,error];$('track-status').textContent=typeof msg==='function'?msg():t(msg);$('track-status').dataset.error=String(error)}
function setTrack(item,msg){track=item;$('route-news').textContent='';$('track-reset').hidden=!item;trackStatus(msg);update()}
$('track').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file)return;
 const job=++readToken;
 const a=selection.from,b=selection.to;
 reading=true;update();
 try{
   if(!a||!b||a[0]===b[0])throw Error('Choose your departure and arrival airports before importing.');
   if(/\.(gpx|kml)$/i.test(file.name)===false)throw Error('Choose a GPX or KML file.');
   if(file.size>8*1024*1024)throw Error('File is too large. Choose a GPX or KML under 8 MB.');
   const parsed=readTrack(await file.text());if(job!==readToken)return;
   if(selection.from!==a||selection.to!==b)throw Error('Your airport selection changed. Choose both airports and try again.');
   const start=a.slice(4,6),end=b.slice(4,6);
   const limit=Math.min(100,Math.max(15,distance(start,end)*.18));
   if(distance(parsed.start,start)>limit||distance(parsed.end,end)>limit||
      distance(parsed.start,start)+distance(parsed.end,end)>distance(parsed.start,end)+distance(parsed.end,start))
      throw Error('This track does not start and end near your selected airports. Check the airports and their order.');
   reading=false;e.target.value='';if(exampleTime)clearTime();showExample(false);
   setTrack(parsed,()=>file.name+' · '+nfmt.format(parsed.count)+' '+t('points')+' · '+t('Enter flight time if you want to show it.'));
 }catch(err){
   if(job!==readToken)return;
   reading=false;e.target.value='';
   trackStatus(()=>t(err.message)+' '+t(track?'Your previous track is still in use.':'No track was added.'),true);update();
 }
});
$('track-reset').addEventListener('click',()=>{resetTrack();setTrack(null,'Airport-to-airport route restored.')});
const confirmDemo=$('track-confirm');
function askForOsaka(mode){
 if(!airports.length || confirmDemo.open)return;
 confirmDemo.dataset.mode=mode;
 confirmDemo.returnValue='';
 confirmDemo.showModal();
}
$('track-demo').addEventListener('click',()=>askForOsaka('track'));
confirmDemo.addEventListener('close',()=>{
 if(confirmDemo.returnValue!=='load')return;
 if(confirmDemo.dataset.mode==='basic'){sample();return;}
 readToken++;$('track').value='';
 sample();
 const example=[[25.08,121.23],[25.16,121.35],[25.37,121.59],[25.68,122.04],[26.22,123.05],[27.06,124.47],[27.87,125.72],[28.73,127.13],[29.61,128.52],[30.76,130.04],[31.88,131.57],[32.65,132.79],[33.56,134.26],[33.95,135.17],[34.13,135.39],[34.31,135.32],[34.43,135.24]];
 setTrack({...convertTrack([example]),demo:true},'Taipei to Osaka example. This is not a recorded flight.');
});
$('swap').addEventListener('click',()=>{const {from,to}=selection;if(!from||!to||from===to)return;select('from',to);select('to',from)});
let exampleShown=false;
function showExample(on){exampleShown=on;$('example-state').textContent=on?t('Showing the Osaka example. Choose your own airports to get started.'):''}
function sample(withTime=true){resetTrack();select('from',byCode.get('TPE'));select('to',byCode.get('KIX'));setTrack(null,'');clearNumbers();if(withTime){exampleTime=true;$('hours').value=2;$('minutes').value=37;}showExample(true);update()}
$('demo').addEventListener('click',()=>askForOsaka('basic'));
for(const id of ['hours','minutes','seconds'])$(id).addEventListener('input',()=>{
 if(exampleTime){const val=$(id).value;clearTime();$(id).value=val;}update();
});
for(const id of ['km','panel'])$(id).addEventListener('input',update);
for(const id of ['dark','light'])$(id).addEventListener('click',()=>{
 const light=id==='light';$('stage').classList.toggle('light',light);$('light').setAttribute('aria-pressed',light);$('dark').setAttribute('aria-pressed',!light);
});
$('download').addEventListener('click',e=>{
 if(!state||!downloadUrl){e.preventDefault();return}
 const link=$('download-retry');link.href=downloadUrl;link.download=$('download').download;link.hidden=false;
 $('download-note').textContent=t('No download? Open the PNG image or try downloading again.');
});
$('open-png').addEventListener('click',()=>{
 const dlg=$('png-dialog');
 if(!downloadUrl||dlg.open)return;
 $('export-image').src=downloadUrl;
 dlg.showModal();
});
$('png-dialog').addEventListener('close',()=>{
 $('export-image').removeAttribute('src');
 if(!$('open-png').hidden)$('open-png').focus({preventScroll:true});
});
(async()=>{
 try{
 const [data]=await Promise.all([fetch('airports.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}),new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src='ccesta.png?v=2'}),document.fonts.load('400 30px CCESTASans'),document.fonts.load('700 66px CCESTASans')]);
 airports=data.map(a=>Object.assign(a,{_index:norm(a.slice(0,4).join(' ')+' '+(aliases[a[0]]??''))}));byCode=new Map(airports.map(a=>[a[0],a]));sample(false);
 }catch{assetError=true;update()}
})();
update();

initLocale(()=>{
 for(const id of ['from','to']){
  const a=selection[id];
  if(a)$(id).value=a[0]+' · '+city(a);
  close(id);
 }
 $('track').lang=isZh()?'zh-Hant':'en';
 const currentMode=$('mode-single'), nextMode=$('mode-recap');
 if(currentMode&&nextMode){const l=isZh()?'zh-Hant':'en';currentMode.textContent=isZh()?'單段航班':'Single flight';currentMode.href='./?lang='+l;nextMode.textContent=isZh()?'航班回顧':'Flight recap';nextMode.href='recap.html?lang='+l;currentMode.parentElement.setAttribute('aria-label',isZh()?'航班工具':'Flight tools')}
 $('creator-site').href='https://thechrisxc.com/?lang='+(isZh()?'zh-Hant':'en');
 trackStatus(...notice);showExample(exampleShown);
 if($('route-news').textContent)$('route-news').textContent=t('Route changed. Previous flight details cleared.');
 update();
});

