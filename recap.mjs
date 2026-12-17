import {aliases} from './locale.mjs';
import {route,clock} from './recap-route.mjs';
import {readTrack,distance} from './recap-track.mjs';
const zh={heading:'多段飛行回顧',intro:'把一趟旅程或一整年的航班，做成一張透明貼紙。',title:'標題（選填）',months:'涵蓋幾個月（選填）',hint:'想留白就不填標題。填寫月數才會顯示每月平均里程。',add:'＋ 新增航段',sample:'載入範例',estimate:'未匯入航跡的航段，以兩座機場之間的距離估算。',preview:'貼紙預覽',panel:'加上半透明黑底',bg:'切換預覽底色',save:'下載總覽 PNG',one:'下載本段',leg:'航段',from:'出發',to:'抵達',time:'飛行時間（時:分:秒，選填）',remove:'刪除',track:'匯入航跡（GPX／KML，選填）',delTrack:'移除航跡',fileBad:'無法匯入。請檢查機場、方向或檔案格式（限 8 MB）。',fileOk:'已使用匯入的航跡',example:'例如：2026 FLIGHT RECAP',search:'輸入機場代碼或城市',km:'總飛行距離',avg:'每月平均',duration:'總飛行時間',num:'航段數',empty:'選好出發與抵達機場，就能預覽。',invalid:'請選不同的出發／抵達機場，並檢查時間和月數。',exampleConfirm:'載入範例會取代目前的航段。要繼續嗎？',error:'機場資料載入失敗，請重新整理。'};
const en={heading:'Flight Recap',intro:'Turn one trip or a year of flights into one transparent sticker.',title:'Title (optional)',months:'Months covered (optional)',hint:'Leave the title blank to hide it. Enter a month count to show your monthly average.',add:'+ Add flight',sample:'Load example',estimate:'Flights without an imported track use airport-to-airport estimates.',preview:'Sticker preview',panel:'Add a translucent black backing',bg:'Switch preview background',save:'Download recap PNG',one:'Download flight',leg:'Flight',from:'Departure',to:'Arrival',time:'Flight time (hh:mm:ss, optional)',remove:'Remove',track:'Import track (GPX / KML, optional)',delTrack:'Remove track',fileBad:'Could not import. Check the airport order and file format (max 8 MB).',fileOk:'Imported track is in use',example:'e.g. 2026 FLIGHT RECAP',search:'Enter an airport code or city',km:'Flight distance',avg:'Avg. per month',duration:'Flight time',num:'Flights',empty:'Choose a departure and arrival airport to preview.',invalid:'Choose two different airports and check the time and month fields.',exampleConfirm:'Load the example and replace the current flight list?',error:'Could not load airports. Reload to try again.'};
Object.assign(zh,{single:'單段航班',recap:'航班回顧',jump:'直接看預覽',bgHelp:'預覽底色不會出現在下載的圖片裡。',footer:'更多教學、免費旅遊指南和拍照技巧。',visit:'看更多',credit:'機場資料：OurAirports',retry:'再下載一次',saved:'PNG 已準備好。沒看到檔案的話，可以再下載一次。',exportError:'無法產生 PNG，請再試一次。',group:'航班工具',noMatch:'找不到機場，試試輸入機場代碼。',dup:'出發和抵達不能是同一座機場。',miss:'請從搜尋結果選擇出發和抵達機場。',badTime:'時間格式請用時:分:秒，例如 02:35:00。',badMonth:'月數請輸入 1 到 120 的整數，或留空。',loading:'正在載入機場資料…',blank:'貼紙預覽，尚未選擇航段。',trackRetained:'無法匯入新航跡，原本的航跡仍保留。'});
Object.assign(en,{single:'Single flight',recap:'Flight recap',jump:'Jump to preview',bgHelp:'The preview background won’t appear in the downloaded image.',footer:'More tutorials, free travel guides, and photography tips.',visit:'Looking for more',credit:'Airport data: OurAirports',retry:'Download again',saved:'Your PNG is ready. If it didn’t download, try again below.',exportError:'Could not create the PNG. Try again.',group:'Flight tools',noMatch:'No airports found. Try an airport code.',dup:'Departure and arrival must be different airports.',miss:'Select departure and arrival airports from the search results.',badTime:'Use hours:minutes:seconds, e.g. 02:35:00.',badMonth:'Enter a whole number from 1 to 120, or leave months blank.',loading:'Loading airports…',blank:'Sticker preview. No flights selected yet.',trackRetained:'Could not import the new track. Your existing track is still in use.'});
Object.assign(zh,{keep:'保留我的航段',openPng:'開啟 PNG 圖片',pngTitle:'你的 PNG 圖片',pngHelp:'手機可長按圖片儲存。',close:'關閉'});
Object.assign(en,{keep:'Keep my flights',openPng:'Open PNG image',pngTitle:'Your PNG image',pngHelp:'On a phone, press and hold the image to save it.',close:'Close'});
const airportName=a=>a[0]+' · '+(lang==='zh-Hant'&&aliases[a[0]]?aliases[a[0]].split(' ')[0]:a[1]||a[2]);
const $=id=>document.getElementById(id);
let lang=new URL(location.href).searchParams.get('lang')==='zh-Hant'?'zh-Hant':'en', tracks=[], air=[],map=new Map(), ready=false, assetFailed=false, exporting=false, savedUrl=null, notice='';
const t=k=>(lang==='en'?en:zh)[k], fmt=v=>Math.round(v).toLocaleString(lang);
const canvas=$('canvas'), logo=new Image();
const create=(tag,attrs={},str)=>{const a=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>a.setAttribute(k,v));if(str!=null)a.textContent=str;return a};
const label=(p,id,key)=>{p.append(create('label',{for:id},t(key)))};
let count=0; const addRow=(a='',b='',time='')=>{tracks.push({id:++count,a:map.get(a)||null,b:map.get(b)||null,at:a,bt:b,time});mount();};
function mount(){
 const holder=$('legs');holder.replaceChildren();
 tracks.forEach((f,i)=>{
 const row=create('div',{class:'leg'}); const head=create('div',{class:'leg-head'});
 const del=create('button',{class:'secondary',type:'button'},t('remove'));del.disabled=tracks.length===1;
 del.onclick=()=>{tracks.splice(i,1);mount();$('add').focus()};
 head.append(create('strong',{},t('leg')+' '+(i+1)),del);row.append(head);
 const grid=create('div',{class:'leg-grid'});row.append(grid);
 for(const [k,key] of [['a','from'],['b','to']]){
 const box=create('div',{class:'field'});const id=k+'-'+f.id;
 label(box,id,key);
 const input=create('input',{id,placeholder:t('search'),autocomplete:'off',spellcheck:'false',maxlength:'80','aria-controls':id+'-results','aria-describedby':id+'-note'});
 input.value=f[k]?airportName(f[k]):f[k+'t'];
 const res=create('div',{id:id+'-results',class:'results',hidden:''});const inline=create('small',{id:id+'-note',role:'status'});box.append(input,res,inline);grid.append(box);
 const close=()=>{res.hidden=true;inline.textContent=''};
 const pick=a=>{f[k]=a;f[k+'t']=a[0];f.imported=null; f.problem=false;input.value=airportName(a);trackNote();close();update()};
 input.oninput=()=>{
   f[k]=null;f[k+'t']=input.value;f.imported=null;f.problem=false;trackNote();
   const q=input.value.trim().toLowerCase();res.replaceChildren();if(!q){close();update();return}
   const exact=map.get(q.toUpperCase());const result=air.filter(a=>a[0].toLowerCase().startsWith(q)||a[1].toLowerCase().includes(q)||a[2].toLowerCase().includes(q)||(aliases[a[0]]??'').includes(q)).filter(a=>a!==exact).slice(0,6);
   if(exact)result.unshift(exact);
   for(const a of result){const btn=create('button',{type:'button'},airportName(a));btn.onclick=()=>{input.focus();pick(a)};btn.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();input.focus();close()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const next=e.key==='ArrowDown'?btn.nextElementSibling:btn.previousElementSibling;(next||input).focus()}};res.append(btn)}
   res.hidden=!result.length; inline.textContent=result.length?'':t('noMatch'); update();
 };
 input.onkeydown=e=>{if(e.key==='Escape')close();if(e.key==='ArrowDown'&&!res.hidden){e.preventDefault();res.querySelector('button')?.focus()}if(e.key==='Enter'&&!res.hidden){e.preventDefault();res.querySelector('button')?.click()}};
 box.onfocusout=e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))close()};document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))close()},{signal:signalForMount.signal});
 }
 const tm='time-'+f.id;label(row,tm,'time');const timeIn=create('input',{id:tm,placeholder:'02:35:00',maxlength:'10'});timeIn.value=f.time;timeIn.oninput=()=>{f.time=timeIn.value;update()};row.append(timeIn);
 const fid='track-'+f.id; const fileRow=create('details',{class:'file-row'});fileRow.append(create('summary',{},t('track')));label(fileRow,fid,'track');const file=create('input',{id:fid,type:'file',accept:'.gpx,.kml'}), note=create('p',{class:'status','aria-live':'polite'}), rm=create('button',{type:'button',class:'secondary'},t('delTrack'));
 rm.onclick=()=>{f.imported=null;f.problem=false;trackNote();update()};
 function trackNote(){note.textContent=f.problem?t(f.imported?'trackRetained':'fileBad'):f.imported?t('fileOk'):'';rm.hidden=!f.imported}
 file.onchange=async()=>{const value=file.files[0];if(!value)return;const a=f.a,b=f.b;try{if(!a||!b||a===b||value.size>8388608||! /\.(gpx|kml)$/i.test(value.name))throw Error();const xml=await value.text();if(f.a!==a||f.b!==b)return;const parsed=readTrack(xml,true),lim=Math.min(100,Math.max(15,distance(a.slice(4,6),b.slice(4,6))*.18));if(distance(parsed.start,a.slice(4,6))>lim||distance(parsed.end,b.slice(4,6))>lim)throw Error();f.imported=parsed;f.problem=false;}catch{f.problem=true}finally{file.value='';trackNote();update()}};
 fileRow.append(file,note,rm);row.append(fileRow);trackNote();
 const one=create('button',{type:'button',class:'secondary'},t('one'));one.onclick=()=>{const m=model(f);if(m)download([m],'',null,'CCESTA-'+m.a[0]+'-'+m.b[0]);};
 f.button=one;f.timeIn=timeIn;const ac=create('div',{class:'actions'});ac.append(one);row.append(ac);holder.append(row);
 });update();
}
let signalForMount=new AbortController();const mnt=mount;mount=function(){signalForMount.abort();signalForMount=new AbortController();mnt()};
function parseTime(str){const x=str.trim();if(!x)return null;if(!/^\d{1,4}:[0-5]\d(?::[0-5]\d)?$/.test(x))return NaN;const [h,m,s]=x.split(':').map(Number);return h*3600+m*60+(s||0)}
function model(f){if(!f.a||!f.b||f.a===f.b||Number.isNaN(parseTime(f.time)))return null;const p=f.imported||route(f.a,f.b,true);return {...p,a:f.a,b:f.b,time:parseTime(f.time)}}
function group(flights){
 const plots=[]; const all=flights.flatMap(f=>f.segments.flat());const lob=all.map(([x])=>((x%360)+360)%360).sort((a,b)=>a-b);
 let gap=-1,start=0;lob.forEach((x,i)=>{const next=lob[i+1]??lob[0]+360;if(next-x>gap){gap=next-x;start=next%360}});
 const frameIso=(x)=>((((x-start)%360)+360)%360)+start; const seen=new Set();
 for(const f of flights){
   const key=f.estimated?[f.a[0],f.b[0]].sort().join('/'):'';
   if(key&&seen.has(key))continue;if(key)seen.add(key);
   for(const seq of f.segments){let current=[];for(const [x,y] of seq){const X=frameIso(x);if(current.length&&Math.abs(X-current.at(-1)[0])>180){if(current.length>1)plots.push(current);current=[]}current.push([X,y])}if(current.length>1)plots.push(current)}
 }
 if(!plots.length)return [];
 let minx=Infinity,maxx=-Infinity,miny=Infinity,maxy=-Infinity;
 for(const seq of plots)for(const [x,y] of seq){minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y)}
 const s=Math.min(650/Math.max(.001,maxx-minx),230/Math.max(.001,maxy-miny));
 return plots.map(seq=>seq.map(([x,y])=>[540+(x-(minx+maxx)/2)*s,1140+(y-(miny+maxy)/2)*s]));
}
function render(c,flights,title,months,panel){
 const ctx=c.getContext('2d');ctx.clearRect(0,0,1080,1920);if(!flights.length){c.setAttribute('aria-label',t('blank'));return;}
 if(panel){ctx.fillStyle='#100E0BCD';ctx.beginPath();ctx.roundRect(138,304,804,1125,34);ctx.fill()}
 function txt(s,size,y,weight){ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font=weight+' '+size+'px system-ui, sans-serif';while(ctx.measureText(s).width>720&&size>16){ctx.font=weight+' '+(--size)+'px system-ui, sans-serif'}let shown=s;if(ctx.measureText(shown).width>720){const chars=Array.from(shown);while(chars.length&&ctx.measureText(chars.join('')+'…').width>720)chars.pop();shown=chars.join('')+'…'}ctx.lineWidth=2;ctx.strokeStyle='#1C1710BD';ctx.lineJoin='round';ctx.strokeText(shown,540,y);ctx.fillStyle='#FFFDF7';ctx.fillText(shown,540,y)}
 if(title)txt(title,28,386,800);
 const total=flights.reduce((s,f)=>s+f.km,0);
 const totalTime=flights.every(f=>f.time!==null)?flights.reduce((s,f)=>s+f.time,0):null;
 const stats=[[t('km'),fmt(total)+' km'],months?[t('avg'),fmt(total/months)+' km']:[t('num'),fmt(flights.length)]];
 if(totalTime!==null)stats.push([t('duration'),clock(totalTime)]);
 const first=(title?465:448)+(3-stats.length)*60;stats.forEach(([k,v],i)=>{txt(k,32,first+i*178,650);txt(v,68,first+78+i*178,800)});
 const segs=group(flights);ctx.beginPath();for(const seq of segs){ctx.moveTo(...seq[0]);for(const p of seq.slice(1))ctx.lineTo(...p)}ctx.lineJoin=ctx.lineCap='round';ctx.lineWidth=15;ctx.strokeStyle='#211A13';ctx.stroke();ctx.lineWidth=9;ctx.strokeStyle='#EFD5A0';ctx.stroke();
 if(logo.complete&&logo.naturalWidth)ctx.drawImage(logo,423,1343,234,45);
 c.setAttribute('aria-label',stats.map(s=>s.join(': ')).join('. '));
}
function update(){
 const models=tracks.map(model),m=$('months'),months=m.value?Number(m.value):null;
 const periodOk=!m.validity.badInput&&(months===null||Number.isInteger(months)&&months>=1&&months<=120);
 tracks.forEach((f,j)=>{if(f.button)f.button.disabled=!ready||!models[j]||exporting;if(f.timeIn)f.timeIn.setAttribute('aria-invalid',String(Number.isNaN(parseTime(f.time))))});
 const valid=models.length&&models.every(Boolean)&&periodOk&&ready;
 $('save').disabled=!valid||exporting;$('add').disabled=!ready||tracks.length>=60;$('sample').disabled=!ready;
 m.setAttribute('aria-invalid',String(!periodOk));
 const issue=assetFailed?'error':!ready?'loading':!periodOk?'badMonth':tracks.some(f=>Number.isNaN(parseTime(f.time)))?'badTime':tracks.some(f=>f.a&&f.a===f.b)?'dup':valid?notice:tracks.length===1&&!tracks[0].at&&!tracks[0].bt?'empty':'miss';
 $('status').textContent=issue?t(issue):'';
 render(canvas,periodOk?models.filter(Boolean):[],$('title').value.trim(),periodOk?months:null,$('panel').checked);
 return valid?{models,months}:null;
}
function download(models,title,months,name){
 exporting=true;notice='';update();
 const c=create('canvas',{width:1080,height:1920});render(c,models,title,months,$('panel').checked);
 c.toBlob(blob=>{exporting=false;
 if(!blob){notice='exportError';update();return}
 if(savedUrl) URL.revokeObjectURL(savedUrl);
 savedUrl=URL.createObjectURL(blob);
 const a=$('retry');a.href=savedUrl;a.download=name+'.png';a.hidden=false;$('open-png').hidden=false;a.click();notice='saved';update()},'image/png');
}

function locale(){document.documentElement.lang=lang;$('lang').textContent=lang==='en'?'繁中':'EN';document.querySelectorAll('[data-key]').forEach(x=>x.textContent=t(x.dataset.key));$('title').placeholder=t('example');$('mode-single').href='./?lang='+lang;$('mode-recap').href='recap.html?lang='+lang;$('mode-single').parentElement.setAttribute('aria-label',t('group'));$('settings').setAttribute('aria-label',t('recap'));$('preview').setAttribute('aria-label',t('preview'));$('creator-site').href='https://thechrisxc.com/?lang='+lang;mount()}
$('lang').onclick=()=>{lang=lang==='en'?'zh-Hant':'en';const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u);locale()};
$('add').onclick=()=>{addRow(tracks.at(-1)?.b?.[0]||'');document.getElementById('b-'+tracks.at(-1).id)?.focus()};
function sample(){tracks=[];addRow('TPE','KIX','02:35:00');addRow('KIX','ICN','02:05:00');addRow('ICN','TPE','02:45:00')}
$('sample').onclick=()=>{const d=$('sample-dialog');if(tracks.some(f=>f.at||f.bt||f.time)){d.returnValue='cancel';d.showModal()}else sample()};
$('sample-dialog').onclose=()=>{if($('sample-dialog').returnValue==='load')sample()};
$('open-png').onclick=()=>{if(savedUrl){$('export-image').src=savedUrl;$('export-image').alt=t('pngTitle');$('png-dialog').showModal()}};
$('png-dialog').onclose=()=>$('export-image').removeAttribute('src');
$('bg').onclick=()=>canvas.classList.toggle('light');
['title','months','panel'].forEach(id=>$(id).addEventListener('input',update));
$('save').onclick=()=>{const rec=update();if(rec)download(rec.models,$('title').value.trim(),rec.months,'CCESTA-Flight-Recap')};
locale();
Promise.all([fetch('airports.json').then(r=>{if(!r.ok)throw Error();return r.json()}),new Promise((resolve,reject)=>{logo.onload=resolve;logo.onerror=reject;logo.src='ccesta.png'})])
.then(([data])=>{air=data;map=new Map(air.map(a=>[a[0],a]));ready=true;addRow()}).catch(()=>{assetFailed=true;update()});
