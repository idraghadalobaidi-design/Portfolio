/* Interactive site analysis for Sidrah: the map becomes a model that turns, with sun, wind, heat, access, views and SWOT. */
function SiteModel(root){
const D=Math.PI/180,W=112,H=88,$=s=>root.querySelector(s),cv=$('canvas'),g=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* coast and island traced from the site plan, in map pixels */
const coast=[[0,55],[62,72],[92,101],[172,93],[242,118],[292,161],[342,213],[402,253],[427,283],[442,333],[445,395]],isl=[[152,338],[196,340],[200,356],[234,362],[234,374],[176,376],[172,362],[152,358]];
const cy=x=>{for(let i=1;i<coast.length;i++)if(x<=coast[i][0]){const a=coast[i-1],b=coast[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return 999};
const inIsl=(x,y)=>{let r=false;for(let i=0,j=isl.length-1;i<isl.length;j=i++){const a=isl[i],b=isl[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
const U=(x,y)=>[(x-250)/200,(y-197)/200],home=U(262,126),pts=[];
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=(i+.5)*500/W,y=(j+.5)*395/H,v=(DATA.site.charCodeAt(j*W+i)-48)/42,d=y-cy(x),isle=inIsl(x,y),sea=d>0&&!isle&&x<446,[a,b]=U(x,y);
 pts.push([a,sea?0:isle?.05:.045+Math.min(.09,-d/900)*(1),b,sea?.1+v*.25:.2+v*.75,sea?1:0,Math.min(1,Math.abs(d)/14)])}
/* the resort: two curved wings on the beach */
const b3=[];for(let f=0;f<3;f++)for(let s=0;s<44;s++){const t=s/43,q=-.9+t*1.8;for(const r of[.2,.235,.27])b3.push([home[0]+.11-Math.cos(q)*r*.9+Math.sin(q)*r*.75,.09+f*.035,home[1]-.02+Math.sin(q)*r*.8+Math.cos(q)*r*.25])}
const road=[[[255,-5],[256,32],[275,60],[266,118]],[[505,8],[360,50],[330,120],[276,130]]].map(r=>r.map(p=>U(...p))),out=[U(262,126),U(252,60),U(120,34),U(84,60),U(84,395)],boat=[U(262,140),U(210,200),U(130,140),U(105,131)];
const TXT={
 sun:['Sun path',{June:'Summer solstice. The sun rises in the northeast and sets in the northwest.',Equinox:'March and September. The sun rises in the east and sets in the west.',December:'Winter solstice. The sun rises in the southeast and sets in the southwest.'}],
 wind:['Wind',{Day:'Sea breeze. Cooler, moist air flows from the Red Sea in the west to the land.',Night:'Land breeze. The direction reverses and cooler air moves from the land to the sea.',Prevailing:'Northwest winds bring warm, dry air along the coast.'}],
 heat:['Temperature',{'17°C':'The minimum through the year. Winter is milder.','29°C':'The maximum through the year.','40°C':'Summer temperatures can reach this peak.'}],
 access:['Access',{'Main street':'The main entrance, from the north.','Sub street':'The secondary entrance. Smooth access keeps movement flowing.',Beachfront:'The third way in, from the water.',Exits:'Emergency exits allow quick evacuation while circulation stays smooth.'}],
 views:['Views',{'Good view':'The sea: a beautiful, scenic overlook.','Bad view':'This side overlooks buildings.'}],
 swot:['SWOT',{Strength:'Aligned with the Kingdom’s vision, close to the Red Sea, a marina and prominent attractions.',Weakness:'The area is still somewhat vacant and its infrastructure needs development.',Opportunity:'Room to attract investment and tourism, and to improve transport and public services.',Threat:'Surroundings may not be fully developed, and nearby construction may cause noise.'}]};
let mode='sun',opt='June',hour=.38,yaw=-.5,yT=-.5,pit=.82,T=0,run=false,last=0,mixT=0;
const tabs=$('.tabs'),opts=$('.opts'),note=$('.note'),hr=$('.hour'),mk=(t,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;return b};
for(const k in TXT){const b=mk(TXT[k][0],()=>set(k));b.dataset.k=k;tabs.append(b)}
function set(k,o){mode=k;opt=o||Object.keys(TXT[k][1])[0];mixT=0;for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.k==k);
 opts.replaceChildren(...Object.keys(TXT[k][1]).map(n=>{const b=mk(n,()=>set(k,n));b.setAttribute('aria-pressed',n==opt);return b}));note.textContent=TXT[k][1][opt];hr.style.visibility=k=='sun'?'visible':'hidden';if(!run)frame(last)}
const sunAt=h=>{const dec={June:23.4,Equinox:0,December:-23.4}[opt]*D,la=25*D,h0=Math.acos(-Math.tan(la)*Math.tan(dec)),w=(h*2-1)*h0,al=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(w)),e=-Math.cos(dec)*Math.sin(w),n=Math.sin(dec)*Math.cos(la)-Math.cos(dec)*Math.cos(w)*Math.sin(la);return[e,Math.sin(al),-n]};
let cw,chh,S,cs,sn,cp,sp;const pr=(x,y,z)=>{const a=x*cs-z*sn,b=x*sn+z*cs,d=4.6-(b*cp+y*sp)*1;return[cw/2+a*S*4.6/d,chh*.54+(b*sp*1-y*cp)*S*4.6/d,d]};
const dot=(p,r,a)=>{const q=pr(...p);g.globalAlpha=a;g.beginPath();g.arc(q[0],q[1],r,0,7);g.fill();return q};
const label=(t,p,dx=0,dy=0)=>{const q=pr(...p);g.globalAlpha=1;g.font='16px Jost,sans-serif';const w=g.measureText(t).width;g.fillStyle='rgba(0,0,0,.7)';g.fillRect(q[0]+dx-w/2-5,q[1]+dy-13,w+10,21);g.fillStyle='#fff';g.textAlign='center';g.fillText(t,q[0]+dx,q[1]+dy+3)};
const path=(P,y,on,sp=1)=>{let L=0;const seg=P.slice(1).map((b,i)=>{const a=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);L+=l;return l});for(let s=0;s<L;s+=.035){let r=(s+(on?T*.16*sp:0)%.035+.035)%L,i=0;while(i<seg.length-1&&r>seg[i])r-=seg[i++];const a=P[i],b=P[i+1],t=r/seg[i],pu=on?.5+.5*Math.max(0,Math.sin(s*7-T*5*sp)):.3;dot([a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t],on?2.6:1.5,pu)}};
function frame(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!still)T+=dt;mixT=Math.min(1,mixT+dt*1.6);yaw+=(yT-yaw)*Math.min(1,dt*7+(still?1:0));
 const dp=Math.min(devicePixelRatio||1,2);cw=cv.clientWidth;chh=cv.clientHeight;if(cv.width!=Math.round(cw*dp)){cv.width=Math.round(cw*dp);cv.height=Math.round(chh*dp)}g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,cw,chh);g.fillStyle='#fff';
 S=Math.min(cw/3.35,chh/2.35);cs=Math.cos(yaw);sn=Math.sin(yaw);sp=Math.sin(pit);cp=Math.cos(pit);
 const sun=mode=='sun'?sunAt(hour):[.3,.8,-.3],hot=mode=='heat'?{'17°C':.25,'29°C':.6,'40°C':1}[opt]:0,good=opt=='Good view';
 for(const p of pts){let l=p[3],y=p[1],x=p[0],z=p[2];if(p[4])y+=Math.sin(x*9+z*6+T*1.5)*.008;
  if(mode=='sun'){l*=.35+.75*Math.max(0,sun[1]);if(p[4]){const f=(x-sun[0]*.9)*sun[2]-(z-sun[2]*.9)*sun[0];l+=.7*Math.exp(-f*f*30)*(1-sun[1])*(x*sun[0]+z*sun[2]>-.3?1:.2)}else{const dx=x-home[0],dz=z-home[1],t=-(dx*sun[0]+dz*sun[2]),k=Math.abs(dx*sun[2]-dz*sun[0]),len=.14*Math.hypot(sun[0],sun[2])/Math.max(.12,sun[1]);if(t>0&&t<len+.1&&k<.2)l*=.15}}
  else if(mode=='views'){const dx=x-home[0],dz=z-home[1],r=Math.hypot(dx,dz),q=Math.atan2(dz,dx),c=good?2.2:-.75,d=Math.abs(Math.atan2(Math.sin(q-c),Math.cos(q-c)));l=l*.35+(d<.62?mixT*.75*(1-r*.5):0)*(good?1:.7)}
  else if(mode=='heat')l=l*(.45+hot*.6);else if(mode=='wind'||mode=='access')l*=.55;
  if(l<.05)continue;const q=pr(x,y,z),s=Math.max(.8,(1+l*2.4)*S/230);g.globalAlpha=Math.min(1,.16+l);if(l>.72)g.fillRect(q[0]-s/2,q[1]-s/2,s,s);else if(l>.42){g.fillRect(q[0]-s*.7,q[1]-.4,s*1.4,.9);g.fillRect(q[0]-.4,q[1]-s*.7,.9,s*1.4)}else g.fillRect(q[0]-s*.35,q[1]-s*.35,s*.7,s*.7)}
 for(const p of b3)dot(p,1.5*S/230,.95);
 for(const[t,x,z]of[['N',0,-1.18],['S',0,1.18],['E',1.42,0],['W',-1.42,0]])label(t,[x,0,z]);
 if(mode=='sun'){for(let i=0;i<=60;i++){const s=sunAt(i/60);dot(s.map((v,k)=>v*(k==1?1.05:1.2)),i%5?1.2:2.2,.6)}const s=sun.map((v,k)=>v*(k==1?1.05:1.2)),q=pr(...s),gr=g.createRadialGradient(q[0],q[1],2,q[0],q[1],54);gr.addColorStop(0,'#fff');gr.addColorStop(.22,'rgba(255,255,255,.9)');gr.addColorStop(.26,'rgba(255,255,255,.28)');gr.addColorStop(1,'rgba(255,255,255,0)');g.globalAlpha=1;g.fillStyle=gr;g.fillRect(q[0]-54,q[1]-54,108,108);g.fillStyle='#fff'}
 if(mode=='wind'){const v=opt=='Day'?[1,-.1]:opt=='Night'?[-1,.1]:[.72,.7];g.strokeStyle='#fff';g.lineWidth=1.6;for(let i=0;i<90;i++){const s=(i*.618)%1,k=(i*.7549)%1,t=((T*.22*(1+s*.5)+k)%1),L=2.6,off=(s-.5)*2,cx=(t-.5)*L*v[0]-off*v[1],cz=(t-.5)*L*v[1]+off*v[0];if(Math.abs(cx)>1.25||Math.abs(cz)>1)continue;g.globalAlpha=Math.sin(t*3.14)*.95;g.beginPath();for(let j=0;j<9;j++){const e=j*.035,q=pr(cx-v[0]*e,.2+.12*s+Math.sin(j*.7+T*3+i)*.018,cz-v[1]*e);j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])}g.stroke()}}
 if(mode=='heat'){const n=70+hot*420;for(let i=0;i<n;i++){const x=((i*.618)%1-.5)*2.4,z=((i*.7549)%1-.5)*1.9,t=(T*(.12+hot*.25)+(i*.5698)%1)%1;dot([x+Math.sin(t*9+i)*.03,.08+t*(.2+hot*.75),z],1.5,(1-t)*(.4+hot*.5))}}
 if(mode=='access'){path(road[0],.16,opt=='Main street');path(road[1],.16,opt=='Sub street');path(boat,.06,opt=='Beachfront',-1);path(out,.13,opt=='Exits');label('Main street',[road[0][0][0],.2,road[0][0][1]],0,-16);label('Sub street',[road[1][0][0],.2,road[1][0][1]],0,-16);label('Dock',[boat[3][0],.1,boat[3][1]],-26,16)}
 if(mode=='views')label(good?'Red Sea':'Buildings',good?[-.35,.12,.62]:[.72,.2,-.72]);
 if(mode=='swot')label(opt,[home[0],.42,home[1]],0,-12);
 if(mode!='swot')label('Sidrah',[home[0],.2,home[1]],0,-14);
 if(run)requestAnimationFrame(frame)}
let dn=null;cv.addEventListener('pointerdown',e=>{dn=e.clientX;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(dn!=null){yT-=(e.clientX-dn)*.007;dn=e.clientX;if(!run)frame(last)}});for(const x of['pointerup','pointercancel'])cv.addEventListener(x,()=>dn=null);
cv.addEventListener('keydown',e=>{const d={ArrowLeft:.15,ArrowRight:-.15}[e.key];if(d){yT+=d;e.preventDefault();e.stopPropagation();if(!run)frame(last)}});
hr.querySelector('input').oninput=e=>{hour=+e.target.value/100;if(!run)frame(last)};
const io=new IntersectionObserver(([e])=>{const v=e.isIntersecting&&!still;if(v&&!run){run=true;requestAnimationFrame(frame)}else if(!v)run=false;if(e.isIntersecting&&still)frame(0)});io.observe(cv);
set('sun');return{set,frame,hour:h=>hour=h}}
