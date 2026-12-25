const rad=Math.PI/180;
export const distance=(a,b)=>{
 const h=Math.sin((b[0]-a[0])*rad/2)**2+
  Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin((b[1]-a[1])*rad/2)**2;
 return 12742.0176*Math.asin(Math.sqrt(Math.max(0,Math.min(1,h))));
};
export function readTrack(xml,geographic=false){
 if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('Unsupported XML declarations.');
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 if(doc.querySelector('parsererror'))throw Error('This file is not valid GPX or KML.');
 const named=(el,name)=>Array.from(el.getElementsByTagNameNS('*',name));
 const children=(el,name)=>Array.from(el.children).filter(c=>c.localName===name);
 const num=(v)=>v!=null&&v.trim()!==''?Number(v):NaN;
 const tuple=(s,delim)=>{const [lon,lat]=s.split(delim);return [num(lat),num(lon)]};
 let lines=[];
 if(doc.documentElement.localName==='gpx'){
  const groups=named(doc,'trkseg');const type=groups.length?'trkpt':'rtept';
  lines=(groups.length?groups:named(doc,'rte')).map(g=>children(g,type).map(p=>[num(p.getAttribute('lat')),num(p.getAttribute('lon'))]));
 }else if(doc.documentElement.localName.toLowerCase()==='kml'){
  for(const el of Array.from(doc.getElementsByTagName('*'))){
   if(el.localName==='LineString'){
    lines.push((children(el,'coordinates')[0]?.textContent??'').trim().split(/\s+/).filter(Boolean).map(s=>tuple(s,',')));
   }else if(el.localName==='Track'){
    lines.push(children(el,'coord').map(c=>c.textContent.trim()).filter(Boolean).map(s=>tuple(s,/\s+/)));
   }
  }
 }else throw Error('Choose a GPX or KML file.');
 if(lines.flat().some(([lat,lon])=>!Number.isFinite(lat)||Math.abs(lat)>90||!Number.isFinite(lon)||Math.abs(lon)>180))throw Error('The file contains invalid coordinates.');
 return convertTrack(lines,geographic);
}
export function convertTrack(lines,geographic=false){
 lines=lines.filter(l=>l.length>=2);
 const count=lines.reduce((n,l)=>n+l.length,0);
 if(count<2)throw Error('No route line found. Airport pins alone are not enough.');
 if(count>100000)throw Error('This track exceeds 100,000 points. Try a smaller file.');
 let last=lines[0][0][1],km=0,x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
 const raw=lines.map(l=>l.map(([lat,lon],i)=>{
  if(i)km+=distance(l[i-1],l[i]);
  lon-=Math.round((lon-last)/360)*360;
  last=lon;x0=Math.min(x0,lon);x1=Math.max(x1,lon);y0=Math.min(y0,-lat);y1=Math.max(y1,-lat);
  return [lon,-lat];
 }));
 if(km===0)throw Error('This track contains no movement.');
 const lastSeg=lines[lines.length-1],endPt=lastSeg[lastSeg.length-1];
 if(geographic)return {km,count,start:lines[0][0],end:endPt,segments:raw};
 const scale=Math.min(650/Math.max(.001,x1-x0),230/Math.max(.001,y1-y0));
 return {km,count,start:lines[0][0],end:endPt,segments:raw.map(l=>l.map(([x,y])=>[540+(x-(x0+x1)/2)*scale,1127+(y-(y0+y1)/2)*scale]))};
}
