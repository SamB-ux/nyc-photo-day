// Dark route map, drawn from map-data.js so it works with no signal.
(()=>{
const D=window.MAPD;if(!D)return;
const KX=Math.cos(40.72*Math.PI/180),M=111320;
const W=(la,lo)=>[(lo+74)*KX*M,-(la-40.73)*M];
function dec(s){const o=[];let i=0,a=0,b=0;const n=()=>{let r=0,k=0,c;do{c=s.charCodeAt(i++)-63;r|=(c&31)<<k;k+=5}while(c>=32);return r&1?~(r>>1):r>>1};while(i<s.length){a+=n();b+=n();o.push(W(a/1e5,b/1e5))}return o}
const add=(p,g,shut)=>{g.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));if(shut)p.closePath()};
const area=l=>{const p=new Path2D();l.forEach(s=>add(p,dec(s),1));return p};
let base=null;
function load(){if(base)return;const cls=[0,1,2,3].map(()=>new Path2D()),named=[];
 for(const [c,n,e] of D.roads){const g=dec(e);add(cls[c],g);if(D.names[n])named.push([D.names[n],g,c])}
 base={water:area(D.water),land:area(D.land),parks:area(D.parks),cls,named}}
const TRAIN={A:'#4d8bff',D:'#ff7a33','6':'#1fc763'},WALK='#ffd447';
const len=g=>{let t=0;for(let i=1;i<g.length;i++)t+=Math.hypot(g[i][0]-g[i-1][0],g[i][1]-g[i-1][1]);return t};
function upTo(g,f){if(f>=1)return g;const L=len(g)*f,o=[g[0]];let t=0;for(let i=1;i<g.length;i++){const d=Math.hypot(g[i][0]-g[i-1][0],g[i][1]-g[i-1][1]);if(t+d>=L){const k=d?(L-t)/d:0;o.push([g[i-1][0]+(g[i][0]-g[i-1][0])*k,g[i-1][1]+(g[i][1]-g[i-1][1])*k]);break}t+=d;o.push(g[i])}return o}
const ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
const PLACES=[['East River',40.7068,-73.9930],['East River',40.7050,-73.9975],['Hudson River',40.7230,-74.0160],['Brooklyn Bridge',40.7058,-73.9964],['Manhattan Bridge',40.7072,-73.9908],['City Hall Park',40.7125,-74.0067],['Columbus Park',40.7154,-74.0000],['Bryant Park',40.7536,-73.9832],['Rockefeller tree',40.7588,-73.9784],['One World Trade',40.7130,-74.0132]];
let cur=null;
function open(host,key,opt){
 close();const R=D.routes[key];if(!R)return false;load();
 const parts=R.map(p=>({walk:p[0]==='w',line:p[1],g:dec(p[2]),from:p[3],to:p[4]}));
 host.innerHTML='<canvas role="img"></canvas><div class="mapBtns"></div><button type="button" class="mapMe">Where am I?</button>';
 const cv=host.querySelector('canvas'),x=cv.getContext('2d'),bt=host.querySelector('.mapBtns'),me=host.querySelector('.mapMe');
 cv.setAttribute('aria-label','Map of the route to '+opt.name);
 const s={parts,i:0,f:0,cam:null,raf:0,pos:null,watch:null,dead:false,w:0,h:0};cur=s;
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const size=()=>{const r=host.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2.5);s.w=r.width;s.h=r.height;s.d=d;cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d)};
 const fit=(pts)=>{let a=1e9,b=-1e9,c=1e9,e=-1e9;for(const p of pts){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);e=Math.max(e,p[1])}
  const pw=s.w-70,ph=s.h-96;return{x:(a+b)/2,y:(c+e)/2,k:Math.min(pw/Math.max(b-a,60),ph/Math.max(e-c,60),1.1)}};
 const camOf=i=>fit(parts[i].g);
 function label(t,px,py,o={}){x.font=`${o.b?700:600} ${o.s||12}px Inter,Helvetica,Arial,sans-serif`;x.textAlign=o.al||'center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=4;x.strokeStyle='rgba(12,14,17,.92)';x.strokeText(t,px,py);x.fillStyle=o.c||'#aeb6c0';x.fillText(t,px,py)}
 function draw(){
  if(s.dead)return;const c=s.cam,d=s.d,k=c.k,tx=s.w/2-c.x*k,ty=(s.h-14)/2-c.y*k,px=n=>n/k;
  const S=p=>[p[0]*k+tx,p[1]*k+ty];
  x.setTransform(d,0,0,d,0,0);x.fillStyle='#17191d';x.fillRect(0,0,s.w,s.h);
  x.setTransform(d*k,0,0,d*k,d*tx,d*ty);x.lineCap='round';x.lineJoin='round';
  x.fillStyle='#0b2a3f';x.fill(base.water);x.fillStyle='#1c1f24';x.fill(base.land);x.fillStyle='#17301f';x.fill(base.parks);
  const z=Math.max(.55,Math.min(1.5,k/.28));
  [['#24282e',3,1.5],['#30353d',2,2.6],['#3d434d',1,3.6],['#4a515c',0,4]].forEach(([col,i,w])=>{x.strokeStyle=col;x.lineWidth=px(w*z);x.stroke(base.cls[i])});
  // whole route faintly, then the part already drawn
  parts.forEach((p,i)=>{const line=(g,al,w)=>{const q=new Path2D();add(q,g);x.globalAlpha=al;x.strokeStyle=p.walk?WALK:TRAIN[p.line];x.lineWidth=px(w);x.stroke(q);x.globalAlpha=1};
   line(p.g,.28,p.walk?4:5);
   if(i<s.i||i===s.i&&s.f>0){const g=i<s.i?p.g:upTo(p.g,s.f);line(g,.22,12);line(g,1,p.walk?4.5:6);if(i===s.i)s.head=g[g.length-1]}});
  x.setTransform(d,0,0,d,0,0);
  // street names: the ones in the steps first
  const boxes=[],hit=(a,b,w,h)=>boxes.some(q=>Math.abs(q[0]-a)<(q[2]+w)/2&&Math.abs(q[1]-b)<(q[3]+h)/2);
  const keep=(p,w,h)=>boxes.push([p[0],p[1],w,h]);
  const end=S(parts[parts.length-1].g.slice(-1)[0]),st=S(parts[0].g[0]),inV=p=>p[0]>4&&p[0]<s.w-4&&p[1]>8&&p[1]<s.h-8;
  const marks=[];
  parts.forEach(p=>{if(!p.walk){marks.push([S(p.g[0]),p.from,TRAIN[p.line]]);marks.push([S(p.g[p.g.length-1]),p.to,TRAIN[p.line]])}});
  marks.push([end,opt.name,'#fff',1]);
  keep([44,s.h-20],150,44);keep([s.w-62,s.h-20],130,44);
  for(const [p] of marks)keep(p,16,16);
  const tags=[];for(const [p,t,col,b] of marks){if(!inV(p))continue;x.font='700 13px Inter,Helvetica,Arial,sans-serif';const w=x.measureText(t).width;
   let q=null;for(const [dx,dy] of [[0,-19],[0,20],[w/2+14,0],[-w/2-14,0],[0,-34],[0,35]]){const a=Math.max(w/2+6,Math.min(s.w-w/2-6,p[0]+dx)),e=p[1]+dy;if(e>10&&e<s.h-10&&!hit(a,e,w+6,17)){q=[a,e];break}}
   if(q){keep(q,w+6,17)}tags.push([p,t,col,b,q])}
  const way=[];for(const p of parts)for(let i=1;i<p.g.length;i++){const a=S(p.g[i-1]),b=S(p.g[i]),n=Math.min(40,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/12));for(let j=0;j<=n;j++){const q=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n];if(inV(q))way.push(q)}}
  const onWay=(m,bw,bh)=>way.filter(q=>Math.abs(q[0]-m[0])<bw/2&&Math.abs(q[1]-m[1])<bh/2).length;
  const seen={};for(const [t,la,lo] of PLACES){if(seen[t])continue;const p=S(W(la,lo));x.font='italic 600 11px Inter,Helvetica,Arial,sans-serif';const w=x.measureText(t).width;if(p[0]<w/2+6||p[0]>s.w-w/2-6||!inV(p)||hit(p[0],p[1],w+10,16)||onWay(p,w,14)>0)continue;seen[t]=1;keep(p,w+10,16);label(t,p[0],p[1],{s:11,c:t==='East River'||t==='Hudson River'?'#5d9cc4':'#9aa3ad'})}
  if(k>.12)for(const pass of [1,0])for(const [n,g] of base.named){
   const said=opt.streets.has(n);if(said!==!!pass||(!pass&&k<.3))continue;
   x.font=`600 ${pass?12:10.5}px Inter,Helvetica,Arial,sans-serif`;const w=x.measureText(n).width;let best=null;
   for(let i=1;i<g.length;i++){let a=S(g[i-1]),b=S(g[i]);const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<w*(pass?.6:1))continue;
    for(const f of [.5,.3,.7,.15,.85]){const m=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];if(m[0]<w/2||m[0]>s.w-w/2||m[1]<14||m[1]>s.h-40)continue;const an=Math.atan2(b[1]-a[1],b[0]-a[0]),bw=Math.abs(Math.cos(an))*w+14,bh=Math.abs(Math.sin(an))*w+14;if(hit(m[0],m[1],bw,bh))continue;const sc=Math.min(L,160)-onWay(m,bw,bh)*30;if(!best||sc>best.sc)best={sc,m,an,bw,bh}}}
   if(best&&!pass&&best.sc<0)best=null;
   if(best){let a=best.an;if(a>Math.PI/2)a-=Math.PI;if(a<-Math.PI/2)a+=Math.PI;keep(best.m,best.bw,best.bh);x.save();x.translate(best.m[0],best.m[1]);x.rotate(a);label(n,0,0,{s:pass?12:10.5,c:pass?'#f2f4f7':'#7f8893'});x.restore()}}
  // start, stations, end
  if(inV(st)){x.fillStyle='#17191d';x.strokeStyle='#fff';x.lineWidth=2.5;x.beginPath();x.arc(st[0],st[1],5,0,7);x.fill();x.stroke()}
  for(const [p,t,col,b,q] of tags){x.beginPath();x.arc(p[0],p[1],b?7:5.5,0,7);x.fillStyle=b?'#e0261b':'#fff';x.fill();x.lineWidth=2.5;x.strokeStyle=b?'#fff':col;x.stroke();if(q)label(t,q[0],q[1],{s:13,b:1,c:'#fff'})}
  if(s.head&&s.f<1){const h=S(s.head),col=parts[s.i].walk?WALK:TRAIN[parts[s.i].line];x.fillStyle=col;x.globalAlpha=.3;x.beginPath();x.arc(h[0],h[1],13,0,7);x.fill();x.globalAlpha=1;x.beginPath();x.arc(h[0],h[1],6.5,0,7);x.fill();x.strokeStyle='#111';x.lineWidth=2;x.stroke()}
  if(s.pos){const p=S(s.pos);x.fillStyle='rgba(66,150,255,.25)';x.beginPath();x.arc(p[0],p[1],Math.max(14,Math.min(60,s.acc*k)),0,7);x.fill();x.fillStyle='#4296ff';x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(p[0],p[1],7.5,0,7);x.fill();x.stroke()}
 }
 const mark=()=>[...bt.children].forEach((b,i)=>b.setAttribute('aria-pressed',parts.length>1&&i===s.i));
 function play(i,only){
  cancelAnimationFrame(s.raf);s.i=i;s.f=0;s.head=null;mark();
  const from=s.cam,to=camOf(i),zoom=!from||calm?0:750,dur=parts[i].walk?(parts.length>1?2600:4200):2400;let t0=0;
  const step=t=>{if(s.dead)return;t0=t0||t;const e=t-t0;
   if(e<zoom){const q=ease(e/zoom),k=Math.exp(Math.log(from.k)+(Math.log(to.k)-Math.log(from.k))*q);s.cam={x:from.x+(to.x-from.x)*q,y:from.y+(to.y-from.y)*q,k}}
   else{s.cam=to;s.f=Math.min(1,(e-zoom)/dur)}
   draw();
   if(s.f<1)s.raf=requestAnimationFrame(step);
   else if(!only&&i<parts.length-1)s.hold=setTimeout(()=>play(i+1),500)};
  s.raf=requestAnimationFrame(step)}
 parts.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=parts.length===1?'Replay':p.walk?'Walk':opt.bullet(p.line);if(!p.walk)b.setAttribute('aria-label',p.line+' train');
  b.addEventListener('click',()=>{clearTimeout(s.hold);play(i,parts.length>1)});bt.append(b)});
 // your own dot: location never leaves the phone
 const say=t=>{me.textContent=t};
 function locate(quiet){if(!navigator.geolocation){say('No location here');return}
  if(s.watch!=null)navigator.geolocation.clearWatch(s.watch);say('Finding you…');let first=!quiet;
  s.watch=navigator.geolocation.watchPosition(p=>{if(s.dead)return;s.pos=W(p.coords.latitude,p.coords.longitude);s.acc=p.coords.accuracy||20;
   const c=s.cam?[s.cam.x,s.cam.y]:s.pos,far=Math.hypot(s.pos[0]-c[0],s.pos[1]-c[1])>6000;
   say(far?'You\'re off this map':'You\'re the blue dot');
   if(first&&!far){first=false;clearTimeout(s.hold);cancelAnimationFrame(s.raf);s.f=1;s.cam=fit([...parts[s.i].g,s.pos])}
   if(s.cam&&(s.f>=1||s.f===0))draw()},e=>say(e.code===1?'Location is blocked':'No signal, try again'),{enableHighAccuracy:true,maximumAge:5000,timeout:15000})}
 me.addEventListener('click',()=>locate(false));
 if(navigator.permissions&&navigator.permissions.query)navigator.permissions.query({name:'geolocation'}).then(p=>{if(p.state==='granted'&&!s.dead)locate(true)}).catch(()=>{});
 s.onsize=()=>{if(s.dead||!host.clientWidth)return;size();s.cam=camOf(s.i);draw()};window.addEventListener('resize',s.onsize);
 s.debug=()=>({i:s.i,f:s.f});s.finish=i=>{clearTimeout(s.hold);cancelAnimationFrame(s.raf);s.i=i;s.f=1;s.cam=camOf(i);mark();draw()};
 size();s.cam=null;const first=camOf(0);s.cam=first;draw();s.hold=setTimeout(()=>play(0),700);return true}
function close(){if(!cur)return;cur.dead=true;clearTimeout(cur.hold);cancelAnimationFrame(cur.raf);if(cur.watch!=null)navigator.geolocation.clearWatch(cur.watch);window.removeEventListener('resize',cur.onsize);cur=null}
window.NYCMAP={open,close,names:D.names,get cur(){return cur}};
})();
