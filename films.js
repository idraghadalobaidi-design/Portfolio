/* Four short films, one per project, drawn with the same plan symbols as the opening.
   A point is [x,y,z, light, on-time, kind, seed]; kind 0 still, 1 falling dust, 2 flame, 3 chalk. */
const Films=(()=>{
const R=Math.random,TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,cl=t=>Math.min(1,Math.max(0,t)),ss=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)},m3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const VS=`precision highp float;attribute vec3 p;attribute vec4 d;
uniform mat4 V;uniform float T,scale,size,fade,scat;uniform vec4 cone,me;varying float vL,vG,vF;
void main(){vF=1.7;vec3 q=p;float on=smoothstep(d.y,d.y+.45,T);
 if(d.z>.5&&d.z<1.5)q.y=mod(p.y-T*(.1+.25*d.w),7.);
 if(d.z>1.5&&d.z<2.5){float h=fract(T*(.7+d.w)+d.w*9.);q.y+=h*(.35+.3*d.w);q.x+=sin(T*6.+d.w*20.)*.03*h;on*=1.-h;}
 if(d.z>2.5){float f=floor(T*7.)+d.w*40.;q.xy+=vec2(sin(f*12.9),cos(f*7.7))*.006;}
 float s=1.-smoothstep(d.y,d.y+1.1,T);q+=vec3(sin(d.w*91.),cos(d.w*57.),sin(d.w*33.))*s*scat;
 float L=(d.z>.5&&d.z<1.5?0.:d.x)*on;
 if(cone.w>0.){float h=cone.y-q.y;vec2 o=q.xz-cone.xz;float w=.3+h*.25;float rr=length(o)/w;float lit=exp(-pow(rr,5.))*cone.w;L+=lit*(d.z>.5&&d.z<1.5?.42+.5*d.w:.3+d.x*1.6)+(d.z<.5?exp(-rr*rr*.16)*cone.w*d.x*.9:0.);}
 vec3 e=q-me.xyz;L+=me.w*exp(-dot(e,e)/2.6)*(d.z>.5?.12:.12+d.x);
 L=clamp(L,0.,1.);gl_Position=V*vec4(q,1.);float w=gl_Position.w;
 vG=floor(min(L*5.,4.));vL=L*smoothstep(.7,2.3,w)*fade;
 gl_PointSize=clamp(size*scale/w,1.6,scale*.045);if(vL<.012||w<.1)gl_Position=vec4(2.,2.,2.,1.);}`;
let G,pr,u={},buf,dyn,lp,ld,n=0,F=null,cache={};
const init=g=>{G=g;const gl=g.gl;pr=g.program(VS,g.FS);buf=gl.createBuffer();dyn=gl.createBuffer();for(const k of['V','T','scale','size','fade','scat','cone','me','at'])u[k]=gl.getUniformLocation(pr,k);lp=gl.getAttribLocation(pr,'p');ld=gl.getAttribLocation(pr,'d')};
/* helpers */
const P=()=>{const a=[];a.add=(x,y,z,l,on=0,k=0)=>a.push(x,y,z,l,on,k,R());
 a.line=(p,q,st,l,on=0,k=0,on2=on)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),m=Math.max(1,Math.round(L/st));for(let i=0;i<=m;i++){const t=i/m;a.add(mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t),l,mix(on,on2,t),k)}};
 a.curve=(f,m,l,on=0,k=0,on2=on,j=0)=>{for(let i=0;i<=m;i++){const t=i/m,q=f(t);a.add(q[0]+(R()-.5)*j,q[1]+(R()-.5)*j,q[2]+(R()-.5)*j,l*(j?.5+R()*.5:1),mix(on,on2,t),k)}};
 a.dust=(m,x0,x1,z0,z1,h=7)=>{for(let i=0;i<m;i++)a.add(mix(x0,x1,R()),R()*h,mix(z0,z1,R()),0,0,1)};return a};
const text=(a,s,font,w,cx,cy,z,l,on,px=150)=>{const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});c.width=px;c.height=Math.round(px*.62);g.font=`100px ${font}`;g.direction='rtl';const f=Math.min(100*px*.92/g.measureText(s).width,px*.42);g.font=`${f}px ${font}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(s,px/2,c.height*.5);
 const d=g.getImageData(0,0,px,c.height).data,k=w/px;for(let y=0;y<c.height;y++)for(let x=0;x<px;x++){const v=d[(y*px+x)*4+3];if(v>90)a.add(cx+(x-px/2)*k,cy-(y-c.height/2)*k,z,l*v/255,on+x/px*.0+R()*.5)}};

/* a running figure built from points on a simple skeleton */
const bones=[];for(let i=0;i<1500;i++){const r=R();bones.push([r<.3?0:r<.38?1:r<.54?2:r<.68?3:r<.76?4:r<.84?5:r<.92?6:7,R(),Math.sqrt(R()),R()*TAU])}
function runner(x,ph,run,l,out){ /* run 1 = sprint, 0 = stand */
 const lean=.22*run,hip=[x,.93+Math.abs(Math.sin(ph))*.06*run],sh=[hip[0]+Math.sin(lean)*.52,hip[1]+Math.cos(lean)*.52],J=[];
 const limb=(o,a,b,la,lb)=>{const k=[o[0]+Math.sin(a)*la,o[1]-Math.cos(a)*la];return[o,k,[k[0]+Math.sin(b)*lb,k[1]-Math.cos(b)*lb]]};
 for(const s of[0,Math.PI]){const q=Math.sin(ph+s),th=(q*.85+.18)*run+(s?-.05:.05),kn=th-(.25+1.15*Math.max(0,Math.sin(ph+s-1.75)))*run;J.push(limb(hip,th,kn,.46,.47))}
 for(const s of[Math.PI,0]){const q=Math.sin(ph+s),th=q*.9*run+(1-run)*(s?-.32:.32);J.push(limb([sh[0],sh[1]-.04],th,th+1.45*run+(1-run)*(s?-.1:.1),.29,.27))}
 const head=[sh[0]+Math.sin(lean)*.2+.02*run,sh[1]+.21];let o=0;
 for(const[b,t,r,a]of bones){let p,w,z=0;
  if(b==0){p=[mix(hip[0],sh[0],t),mix(hip[1],sh[1],t)];w=mix(.1,.14,t)}else if(b==1){p=head;w=.115}
  else{const k=b<4?J[b-2]:J[2+((b-4)&1)],e=b<4?(t<.5?0:1):(b<6?0:1),f=b<4?(t*2)%1:t;p=[mix(k[e][0],k[e+1][0],f),mix(k[e][1],k[e+1][1],f)];w=(b<4?(e?.05:.075):.042);z=(b<4?(b==2?.08:-.08):((b&1)?-.17:.17))}
  out[o++]=p[0]+Math.cos(a)*w*r;out[o++]=p[1]+Math.sin(a)*w*r*(b==1?1.15:1);out[o++]=z+(r-.5)*.08;out[o++]=l;out[o++]=-1;out[o++]=0;out[o++]=t}
 return bones.length}
const rb=new Float32Array(bones.length*7);

const DEF={
/* A. a runner leaves the dark and reaches the light */
A:{len:9.6,size:.052,cues:[[.4,2.6,'Shadow'],[4.6,6.2,'meets']],build(){const a=P();
  for(let x=-7;x<26;x+=.17)for(let z=-2.6;z<3;z+=.2)a.add(x+(z*5%1)*.08,0,z,.16+.1*R());
  for(let k=-3;k<13;k++){const x=k*2;for(const s of[-.09,.09])a.curve(t=>{const q=Math.PI*(1-t);return t<0?0:[x+s+Math.cos(q)*.86,2.6+Math.sin(q)*1.05,-2.7]},46,.3);
   for(const s of[-.95,-.86,.86,.95])a.line([x+s,0,-2.7],[x+s,2.6,-2.7],.075,.3)}
  for(let i=0;i<4200;i++){const x=-7+R()*33,y=R()*5.6,u=((x+1)%2+2)%2-1;if(Math.abs(u)<.86&&y<2.6+Math.sqrt(Math.max(0,1-(u/.86)**2))*1.05)continue;a.add(x,y,-2.75,.1+.12*R())}
  for(let i=0;i<9000;i++){const y=R()*7.2,w=.3+(7.4-y)*.25,q=R()*TAU,k=Math.sqrt(R())*1.05;a.add(18+Math.cos(q)*w*k,y,Math.sin(q)*w*k,0,0,1)};a.dust(900,-3,14,-2,2.4);return a},
 cam(T){const x=this.x(T),p=ss(6.2,9,T);return{e:[mix(x+1.1,18.4,p),mix(1.25,2.1,p),mix(4.6,8.1,p)],o:[mix(x+.9,18,p),mix(1.15,2.35,p),0]}},
 x(T){const t=Math.max(0,T-.9);return Math.min(18,t<1?t*t*1.25:1.25+(t-1)*2.95)},
 cone(T){return[18,7.4,0,ss(4.1,4.35,T)*.5+ss(6.5,7,T)*.6]},
 extra(T){const x=this.x(T),run=ss(.9,1.5,T)*(1-ss(7.05,7.65,T)),lit=ss(14.5,17.4,x);runner(x,T*11.5,run,mix(.42,1,lit),rb);return rb},
 me(T){const x=this.x(T);return[x,1,0,.3*(1-ss(6,7.4,T))+.12]}},
/* B. over Medina, then through the arches and its names */
B:{len:15,size:.05,cues:[[.6,3,'Medina']],build(){const a=P(),m=DATA.map;
  for(let i=0;i<m.length;i+=2)a.add((m[i]/405-.5)*17,.02,(m[i+1]/365-.5)*17-1,.55+.3*R(),R()*1.1);
  for(let k=0;k<8;k++){const z=4-k*2.7,on=2.3+k*.55;for(const dz of[0,-.16]){
    for(const x of[-1.62,-1.5,1.5,1.62])a.line([x,0,z+dz],[x,2.3,z+dz],.085,.62,on,0,on+.5);
    a.curve(t=>[-Math.cos(t*Math.PI)*1.5,2.3+Math.sin(t*Math.PI)*1.5,z+dz],74,.95,on+.4,0,on+.9)}
   for(let x=-1.6;x<=1.61;x+=.2){const y0=Math.abs(x)<1.5?2.3+Math.sqrt(2.25-x*x):2.3;a.line([x,y0,z],[x,4.3,z],.1,.34,on+.6)}
   for(let y=2.7;y<4.35;y+=.32){for(let x=-1.6;x<=1.6;x+=.08)if(Math.hypot(x,y-2.3)>1.5)a.add(x,y,z,.34,on+.6)}}
  ['ذات النخل','الدار','الحبيبة','طيبة'].forEach((s,i)=>text(a,s,'Aref',2.5,0,1.75,1.2-i*4.4,1,[2.6,4.9,6.3,7.9][i],130));
  for(let k=0;k<4;k++){const w=1.5-k*.37,h=1.25-k*.16,z=-19.6;for(const e of[0,.05,.1])for(const q of[-1,1])a.curve(t=>{const v=w-e;if(t<.4)return[q*v,1.45+h*t/.4,z];const b=(t-.4)/.6*1.0472;return[q*v*(2*Math.cos(b)-1),1.45+h+v*1.62*Math.sin(b),z]},84,1,9.9+k*.3)}
  text(a,'مدخل صدق','Aref',3.4,0,.62,-19.6,1,11,170);
  for(let i=0;i<2600;i++)a.add((R()-.5)*3,0,5-R()*25,.12+.2*R(),3.4+R()*3);a.dust(700,-1.5,1.5,-19,4,4);return a},
 cam(T){const p=ss(1.2,4.2,T),z=mix(6.6,-12.6,(t=>t*t*(3-2*t))(cl((T-3.4)/9)));return{e:[0,mix(13.5,1.65,p),T<3.4?mix(1.2,6.6,p):Math.min(mix(1.2,6.6,p),z)],o:[Math.sin(T*.5)*.12*p,mix(0,mix(1.95,1,ss(10,12.8,T)),p),T<3.4?mix(-1,-4,p):Math.min(mix(-1,-4,p),z-8)],u:[0,p>.98?1:mix(.02,1,p),-(1-p)]}},
 cone(){return[0,0,0,0]},me(T){return[0,1.7,this.cam(T).e[2]-2.4,.32*ss(3,4.5,T)]}},
/* C. a torch in a dark basement, then the power comes on */
C:{len:9.8,size:.046,cues:[[.4,2.6,'Raw stone'],[3.2,4.8,'Bare metal'],[6.6,9.4,'Warm light']],build(){const a=P();
  const X=1.75,Y0=.15,Y1=3.45;let y=Y0;while(y<Y1){const h=.13+R()*.22;let x=-X;while(x<X){const w=.3+R()*.7,l=.14+R()*.3;for(let yy=y+.03;yy<Math.min(y+h,Y1);yy+=.062)for(let xx=x+.03;xx<Math.min(x+w,X);xx+=.062){const e=Math.min(X-Math.abs(xx),yy-Y0,Y1-yy);a.add(xx,yy,-1.1+R()*.05,l*1.35+.8*Math.exp(-e*3.4),mix(4.7,5.5,R()))}x+=w}y+=h}
  for(let k=-34;k<60;k++)for(const s of[1,-1])for(let t=0;t<1;t+=.02){const yy=mix(Y0,Y1,t),xx=s*(k*.12-3.4+(yy)*.55);if(Math.abs(xx)<X)a.add(xx,yy,-.86,.52,2.6+R()*.9)}
  for(const o of[0,.05]){a.line([-X-o,Y0,-.84],[-X-o,Y1+o,-.84],.05,1,4.7);a.line([X+o,Y0,-.84],[X+o,Y1+o,-.84],.05,1,4.7);a.line([-X-o,Y1+o,-.84],[X+o,Y1+o,-.84],.05,1,4.7);a.line([-X,Y0-o,-.84],[X,Y0-o,-.84],.05,1,4.7)}
  for(let k=0;k<13;k++){const yy=3.9-k*.3,x=-4.5+k*.13,z=-1.4+k*.12;for(let i=0;i<=15;i++)for(let j=0;j<4;j++)a.add(x+i*.075,yy,z+j*.07,.5,.2+k*.13);a.line([x+.55,yy,z],[x+.55,4.6,z],.13,.26,.2+k*.13)}
  for(const[z,yy]of[[-.2,4.2],[.1,4.1],[1.3,4.25],[1.5,4.25]])a.curve(t=>[-6+t*12,yy+(t>.55?-.18:0),z+(t>.55?.25:0)],190,.75,3.1+Math.abs(z)*.2,0,4.3);
  for(const x of[-2.7,2.5,2.75])a.line([x,4.15,-1.5],[x,4.15,5],.07,.7,3.3,0,4.2);
  for(const[cx,cz,w,h,y0]of[[-.95,1,.95,.75,2.65],[-.35,.6,.5,.7,2.5]])for(const o of[0,.03,.06])a.curve(t=>{const s=t*2-1;return[cx+s*w,y0+h*s*s+o,cz]},90,1,5.7+cz*.2);
  for(let x=-6;x<6;x+=.17)for(let z=-1.6;z<5;z+=.17)a.add(x+R()*.05,0,z+R()*.05,.16+.8*Math.exp(-(x*x*.35+(z+1)*(z+1)*.8)),4.8+R());
  for(let i=0;i<2600;i++){const s=R()<.5;a.add(s?-6+R()*4.1:1.95+R()*4.1,R()*4.3,-1.6,.09+.1*R(),4.9+R())}
  for(let i=0;i<420;i++)a.add(2.5+R()*1.9,.28,-1.1+R()*.15,1,6.4,2);a.line([2.3,.24,-1],[4.6,.24,-1],.05,.35,6);a.dust(800,-3,3,-1,3,4);return a},
 cam(T){const p=ss(.6,4.4,T),q=ss(5.5,9.8,T);return{e:[mix(-2.6,mix(.4,-.35,q),p),mix(4.4,1.55,p),mix(5.4,mix(5.2,6.3,q),p)],o:[mix(-3.6,-.05,p),mix(1.9,2.25,p),-1]}},
 cone(){return[0,0,0,0]},me(T){const k=1-ss(4.5,5,T);return[mix(-3.8,1.2,ss(1.5,3,T))-1.6*ss(3,4.4,T),1.9+Math.sin(T*2)*.7,-.9,.75*k]},
 fade(T){return T>4.7&&T<5.5?(Math.sin(T*47)>-.2?1:.25):1}},
/* D. one line draws two lamps, then they light */
D:{len:9.6,size:.036,cues:[[.4,2.4,'A line'],[3.6,5.4,'a lamp'],[6.4,9.2,'a light']],build(){const a=P(),ch=(f,m,l,t0,t1)=>{for(let k=0;k<3;k++)a.curve(f,m,l,t0,3,t1,.028)};
  const c=-1.55;ch(t=>[c+Math.sin(t*9)*.01,3.9-t*1,0],80,.6,.2,.6);
  ch(t=>{const q=t*TAU,s=Math.sign(Math.cos(q))*Math.abs(Math.cos(q))**.35,v=Math.sign(Math.sin(q))*Math.abs(Math.sin(q))**.35;return[c+s*.82,1.85+v*1.05,0]},300,.62,.6,2);
  ch(t=>[c+Math.cos(t*TAU)*.98,.72+Math.sin(t*TAU)*.02,Math.sin(t*TAU)*.55],220,.6,1.8,2.7);
  const ring=(r,tx,tz)=>t=>{const q=t*TAU,x=Math.cos(q)*r,y=Math.sin(q)*r;return[c+x*Math.cos(tz)-y*Math.sin(tz)*Math.cos(tx),1.85+x*Math.sin(tz)+y*Math.cos(tz)*Math.cos(tx),y*Math.sin(tx)]};
  for(let r=.06;r<.62;r+=.07)ch(ring(r,1.1,.75),Math.round(r*200),.3,2.4,3.2);
  for(const r of[.62,.66,.7]){a.curve(ring(r,-.75,-.6),240,1,3,3,3.9,.012);a.curve(ring(r,-.75,-.6),300,1,6.3,0,6.7)}
  const b=1.55;for(const o of[0,.1])for(const s of[-1,1])ch(t=>t<.4?[b+s*(1.12-o),.5+t*3.6,-.1]:[b+s*(1.12-o)*Math.cos((t-.4)/.6*1.57),1.94+(1.75-o)*Math.sin((t-.4)/.6*1.57)**.9,-.1],190,.6,2.6,4.1);
  ch(t=>[b,3.55-t*1.15,0],90,.55,3.8,4.2);ch(t=>[b+Math.cos(t*Math.PI)*.42,2.12+Math.sin(t*Math.PI)*.3,0],90,.6,4.1,4.5);
  for(const yy of[1.35,2.1])for(let k=0;k<2;k++)a.curve(t=>[b+Math.cos(t*TAU)*.55,yy,Math.sin(t*TAU)*.55],200,.7,4.4,3,4.9,.02);
  for(let i=0;i<2600;i++){const q=R()*TAU,yy=1.38+R()*.69,v=Math.sin(q*7+Math.sin(yy*14)*1.4)+Math.sin(q*4-yy*17);if(Math.abs(v)<.42)a.add(b+Math.cos(q)*.55,yy,Math.sin(q)*.55,.6,4.7+R()*.6,3);else if(v>.6)a.add(b+Math.cos(q)*.53,yy,Math.sin(q)*.53,1,6.9+R()*.4)}
  const H=[0,2.1,-3.4];for(const[x,y]of[[-5,4.8],[5,4.8],[-5,-.4],[5,-.4]])ch(t=>[mix(x,x*.24,t),mix(y,2.1+(y-2.1)*.28,t),mix(-1,-3.4,t)],150,.26,4.8,5.8);
  ch(t=>{const q=t*4,i=Math.min(3,q|0),f=q-i,c=[[-1.2,2.86],[1.2,2.86],[1.2,1.4],[-1.2,1.4],[-1.2,2.86]];return[mix(c[i][0],c[i+1][0],f),mix(c[i][1],c[i+1][1],f),-3.4]},260,.26,5.4,6.1);
  for(let i=0;i<2200;i++){const k=i%2?c:b,r=.75+R()**2*1.5,q=R()*TAU,s=R()*2-1,h=Math.sqrt(1-s*s);a.add(k+Math.cos(q)*h*r,1.8+s*r,Math.sin(q)*h*r,.5*Math.exp(-(r-.7)*1.6),(i%2?6.5:7)+R()*.5)}
  a.dust(300,-3,3,-2,2,4);return a},
 cam(T){const q=(T-5)*.045,z=mix(4.4,6.1,ss(1,6,T)),x=mix(-1.3,0,ss(1.6,5,T));return{e:[x+Math.sin(q)*z*.7,1.9,Math.cos(q)*z],o:[x,1.95,0]}},
 cone(){return[0,0,0,0]},me(){return[0,0,0,0]}},
/* E. contact: a pointed door opens onto a horizon, and the light crosses the floor */
E:{len:2.9,live:true,size:.05,cues:[],build(asp){const a=P(),sx=asp<1?0:8.6,hw=y=>{if(y<2)return .95;const b=Math.asin(Math.min(1,(y-2)/1.539));return b>1.0472?0:.95*(2*Math.cos(b)-1)};this.hw=hw;
  const leaf=this.leaf=[];for(let y=.05;y<3.35;y+=.075)for(let u=.03;u<.95;u+=.075)if(.95-u<=hw(y)){const e=Math.abs(u-.47)<.3&&y>.35&&y<2&&(Math.abs(Math.abs(u-.47)-.3)<.05||y<.44||y>1.9);leaf.push([u,y,e?.95:.32])}this.buf=new Float32Array(leaf.length*14);
  for(let x=-9;x<8;x+=.17)for(let y=0;y<5.4;y+=.17){const X=x+R()*.05,Y=y+R()*.05,w=hw(Y);if(Math.abs(X)<w+.06&&Y<3.4)continue;const d=Math.hypot(Math.max(0,Math.abs(X)-.95),Math.max(0,Y-2.6));a.add(X,Y,0,.1+.09*R()+.4*Math.exp(-d*1.7),.2+R()*.9+(d<1.5?1:0))}
  for(const o of[0,.07,.2])for(const s of[-1,1])a.curve(t=>{if(t<.45)return[s*(.95+o),t/.45*2,.03];const b=(t-.45)/.55*1.0472,w=.95+o;return[s*w*(2*Math.cos(b)-1),2+w*1.62*Math.sin(b),.03]},120,1,.3,0,1.2);
  for(let i=0;i<9500;i++){const z=-1.4-Math.pow(R(),1.7)*38,c=-z/40*sx,x=c+(R()-.5)*(2.6-z*.62),g=Math.exp(-((x-c)**2)/(.5-z*.32));a.add(x,0,z,.14+.2*R()+.75*g*(R()<.6?1:.3),1.3+R()*.8-z*.012,3)}
  for(let i=0;i<5200;i++){const q=R()*TAU,r=Math.sqrt(R())*(asp<1?3.5:4.3),y=(asp<1?.8:2.2)+Math.sin(q)*r;if(y<.1)continue;a.add(sx+Math.cos(q)*r,y,-40,1,1.5+R()*.7)}
  for(let i=0;i<2600;i++){const y=.3+R()*17;a.add(sx+(R()-.5)*34,y,-40,.34*Math.exp(-Math.abs(y-2)*.13)*R(),1.7+R())}
  const k=asp<1?0:-.215;for(let z=.1;z<7.6;z+=.13)for(let x=-8;x<6;x+=.15){const X=x+R()*.05,d=Math.abs(X-z*k)-(.95+z*.13),l=d<0?.95*Math.exp(-z*.1):.42*Math.exp(-d*2.2)*Math.exp(-z*.12);a.add(X,0,z,.07+.05*R()+l,d<.6?1.4+z*.17:.4+R())}
  a.dust(700,-3,3,.2,5,4);return a},
 cam(T,asp){const d=Math.min(T,14)*.05,p=ss(.2,3,T);return asp<1?{e:[0,1.5,mix(11,9.2,p)-d],o:[0,-1.3,0]}:{e:[mix(-1.2,-1.9,p),1.75,mix(9.6,8.2,p)-d],o:[mix(-1,-1.95,p),1.85,0]}},
 cone(){return[0,0,0,0]},me(T){return[0,1.5,1.4,.3*ss(1.4,2.8,T)]},
 extra(T){const a=ss(1,3,T)*1.95,c=Math.cos(a),s=Math.sin(a),b=this.buf;let i=0;for(const g of[-1,1])for(const[u,y,l]of this.leaf){b[i++]=g*(.95-u*c);b[i++]=y;b[i++]=-u*s;b[i++]=l;b[i++]=.35;b[i++]=0;b[i++]=.5}return b}
},
/* F. about: a plan is drawn on the ground, then its walls rise */
F:{len:3.4,live:true,size:.045,cues:[],build(){const a=P(),up=y=>1.7+y*.55+R()*.12,H=2.3;
  const wall=(x0,z0,x1,z1,h=H,win=0)=>{const L=Math.hypot(x1-x0,z1-z0),t0=.15+R()*.7;a.line([x0,0,z0],[x1,0,z1],.035,1,t0,0,t0+.6);for(let y=.12;y<h;y+=.12)for(let s=0;s<=L;s+=.12){const u=s/L;if(win&&u>.2&&u<.8&&y>.55&&y<1.75)continue;a.add(x0+(x1-x0)*u+(R()-.5)*.02,y,z0+(z1-z0)*u,.13+.16*R(),up(y))}
   a.line([x0,h,z0],[x1,h,z1],.045,.95,up(h),0,up(h)+.3);for(const[x,z]of[[x0,z0],[x1,z1]])a.line([x,0,z],[x,h,z],.05,.8,1.6,0,up(h));if(win){const e=u=>[x0+(x1-x0)*u,z0+(z1-z0)*u],[p,q]=[e(.2),e(.8)];for(const y of[.55,1.75])a.line([p[0],y,p[1]],[q[0],y,q[1]],.045,.9,up(y));for(const c of[p,q])a.line([c[0],.55,c[1]],[c[0],1.75,c[1]],.045,.9,up(1.2))}};
  const door=(x,z,r,q)=>{for(let i=0;i<=22;i++){const t=i/22*Math.PI/2+q*Math.PI/2;a.add(x+Math.cos(t)*r,0,z+Math.sin(t)*r,.7,.9+i*.02)}a.line([x,0,z],[x+Math.cos(q*Math.PI/2)*r,0,z+Math.sin(q*Math.PI/2)*r],.05,.9,.9)};
  wall(-3,-2.2,1,-2.2,H,1);wall(1,-2.2,3,-2.2);wall(3,-2.2,3,.4,H,1);wall(3,.4,3,2.2);wall(3,2.2,.9,2.2,H,1);wall(0,2.2,-3,2.2,1.1);wall(-3,2.2,-3,-2.2,H,1);
  wall(-.4,-2.2,-.4,-.9);wall(-.4,-.1,-.4,.5);wall(-.4,.5,-1.9,.5);wall(1,.5,3,.5);wall(1,.5,1,-1.2);door(0,2.2,.9,3);door(-.4,-.9,.8,1);door(-2.7,.5,.8,0);
  for(let i=0;i<9;i++){const x=1.25+i*.19,h=.2+i*.22;a.line([x,0,-2.1],[x,0,-1.2],.06,.8,.5+i*.05);a.line([x,h,-2.1],[x,h,-1.2],.06,.75,up(h));a.line([x,h-.22,-1.2],[x,h,-1.2],.06,.7,up(h));a.line([x,h,-1.2],[x+.19,h,-1.2],.06,.7,up(h))}
  for(const x of[-2.2,-1.2])for(let i=0;i<26;i++){const t=i/26*TAU;a.add(x+Math.cos(t)*.16,0,1.35+Math.sin(t)*.16,.9,.6);for(const y of[.6,1.2,1.8,H])a.add(x+Math.cos(t)*.13,y,1.35+Math.sin(t)*.13,.5,up(y))}
  for(let x=-2.8;x<2.9;x+=.2)for(let z=-2;z<2.1;z+=.2)a.add(x,0,z,.1+.55*Math.exp(-((x-1.9)**2+(z-1.4)**2)/1.3)+.4*Math.exp(-((x+1.6)**2+(z+.9)**2)/1.6),.9+R());
  for(let i=0;i<4200;i++){const r=3.4+R()*9,t=R()*TAU;a.add(Math.cos(t)*r*1.25,0,Math.sin(t)*r,.24*Math.exp(-(r-3.4)*.28)*R()+.03,.2+R())}
  a.dust(420,-3,3,.3,2.6,3);return a},
 cam(T,asp){const p=ss(1.2,3.6,T),g=.62+T*.045,d=mix(9.2,10.4,p),y=mix(8.4,5.2,p),e=[Math.sin(g)*d,y,Math.cos(g)*d],o=[0,.7,0];if(asp<1)return{e:e.map((v,i)=>v*(i==1?1.35:1.5)),o:[0,-2.9,0]};const s=-3.5*Math.min(1,asp/1.7),r=[Math.cos(g),0,-Math.sin(g)];return{e:e.map((v,i)=>v+r[i]*s),o:o.map((v,i)=>v+r[i]*s)}},
 cone(){return[0,0,0,0]},me(T){return[-1.4,1.1,-.8,.34*ss(2,3.4,T)]}
}};

const start=(k,asp=1.6)=>{F=DEF[k];const id=k+(k=='E'&&asp<1?'p':''),gl=G.gl,f=F.leaf||!cache[id]?(cache[id]=new Float32Array(F.build(asp))):cache[id];n=f.length/7;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);return F};
const bind=b=>{const gl=G.gl;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(lp);gl.enableVertexAttribArray(ld);gl.vertexAttribPointer(lp,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(ld,4,gl.FLOAT,false,28,12)};
const draw=(T,W,H,ptr,out=1)=>{const gl=G.gl,asp=W/H,c=F.cam(T,asp),wide=asp<1?mix(1,1.55,cl((1-asp)*2)):1;
 const e=[...c.e];for(let i=0;i<3;i++)e[i]=c.o[i]+(c.e[i]-c.o[i])*(F==DEF.B?1:wide);e[0]+=ptr.x*.35;e[1]+=ptr.y*.12;
 gl.useProgram(pr);const{o,f}=G.view({e,o:c.o,u:c.u||[0,1,0],w:F==DEF.B&&asp<1?.6:.1});
 gl.uniformMatrix4fv(u.V,false,o);gl.uniform1f(u.T,T);gl.uniform1f(u.scale,H*f/2);gl.uniform1f(u.size,F.size);gl.uniform1f(u.scat,F==DEF.B?.3:.6);gl.uniform1i(u.at,0);
 gl.uniform1f(u.fade,ss(0,.8,T)*(F.fade?F.fade(T):1)*out);gl.uniform4f(u.cone,...F.cone(T));gl.uniform4f(u.me,...F.me(T));
 bind(buf);gl.drawArrays(gl.POINTS,0,n);
 if(F.extra){bind(dyn);gl.bufferData(gl.ARRAY_BUFFER,F.extraData=F.extra(T),gl.DYNAMIC_DRAW);const X=F.extraData;gl.uniform1f(u.size,F.leaf?.06:.036);gl.drawArrays(gl.POINTS,0,X.length/7)}};
return{init,start,draw,DEF}})();
