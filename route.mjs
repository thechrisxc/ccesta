const R=Math.PI/180;
const vector=(a)=>[Math.cos(a[4]*R)*Math.cos(a[5]*R),Math.cos(a[4]*R)*Math.sin(a[5]*R),Math.sin(a[4]*R)];
export function route(a,b,geographic=false){
 const u=vector(a),v=vector(b),dot=u.reduce((s,x,i)=>s+x*v[i],0),ang=Math.acos(Math.min(1,Math.max(-1,dot)));
 const raw=[];let last=a[5];
 for(let i=0;i<=100;i++){
  const t=i/100;
  let lat,lon;
  if(Math.abs(Math.sin(ang))<1e-7){lat=a[4]+(b[4]-a[4])*t;lon=a[5]+(((b[5]-a[5])+540)%360-180)*t}
  else{const w=u.map((x,j)=>(x*Math.sin((1-t)*ang)+v[j]*Math.sin(t*ang))/Math.sin(ang));lat=Math.atan2(w[2],Math.hypot(w[0],w[1]))/R;lon=Math.atan2(w[1],w[0])/R}
  while(lon-last>180)lon-=360;while(lon-last<-180)lon+=360;last=lon;raw.push([lon,-lat]);
 }
 if(geographic)return {km:ang*6371.0088,segments:[raw],estimated:true};
 const bounds=(i)=>[Math.min(...raw.map(p=>p[i])),Math.max(...raw.map(p=>p[i]))];
 const [x0,x1]=bounds(0),[y0,y1]=bounds(1),scale=Math.min(650/Math.max(0.001,x1-x0),230/Math.max(.001,y1-y0));
 return {km:ang*6371.0088,points:raw.map(([x,y])=>[540+(x-(x0+x1)/2)*scale,1127+(y-(y0+y1)/2)*scale])};
}
export const clock=(s)=>[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':');
