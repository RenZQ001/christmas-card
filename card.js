'use strict';
const canvas=document.querySelector('#scene'), ctx=canvas.getContext('2d',{alpha:false});
const cover=document.querySelector('#cover'), wishes=document.querySelector('#wish');
const start=document.querySelector('#start'), controls=document.querySelector('#controls');
const soundtrack=document.querySelector('#audio'), music=document.querySelector('#music');
const replay=document.querySelector('#replay'), mq=matchMedia('(max-width:570px) and (orientation:portrait)');
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const TAU=Math.PI*2, ease=(x)=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
let seed=29013;function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
const rnd=()=>random(), sam=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const branches=sam(10600,()=>{const layer=Math.floor(6*rnd()**1.23),v=rnd()**1.43,a=TAU*rnd();
 const r=(1.59-.284*layer)*(1-v)**1.02*Math.sqrt(.33+.67*rnd())*(1+.08*Math.cos(8*a+3*v));
 return [r*Math.cos(a),r*Math.sin(a),.17+.60*layer+v*(1.18-.074*layer),rnd(),rnd()*TAU,
         (rnd()-.5)*4.4,(rnd()-.5)*1.15,(rnd()-.5)*.54];});
const snow=sam(1280,()=>[rnd(),rnd(),rnd(),rnd(),rnd()*TAU]);
const dust=sam(1750,()=>[rnd(),rnd(),rnd(),rnd()]);
const sparks=sam(1700,()=>{const a=rnd()*TAU;return [Math.cos(a),Math.sin(a),rnd(),rnd(),rnd()];});
const ground=sam(700,()=>[(rnd()+rnd()-1)*195,(rnd()+rnd()-1)*18,rnd(),rnd()*TAU]);
const palette=['#6b294b','#a8537d','#e48ab4','#ffb5d6','#ffdeee','#fff1f4'];
let V=660, H=535, U=232, base=478, scale=1, device=1, started=null, sound=true;
function resize(){V=mq.matches?440:660;H=mq.matches?765:535;U=mq.matches?220:232;base=mq.matches?484:478;
 const box=canvas.getBoundingClientRect();device=Math.min(2,window.devicePixelRatio||1);
 canvas.width=Math.round(box.width*device);canvas.height=Math.round(box.height*device);
 scale=canvas.width/V;ctx.setTransform(scale,0,0,canvas.height/H,0,0);}
resize();addEventListener('resize',resize,{passive:true});
function project(x,y,z,a){const u=x*Math.cos(a)-y*Math.sin(a),v=x*Math.sin(a)+y*Math.cos(a),s=1+.063*v;
 return [U+99*u*s,base-86*z*s+13*v,v];}
function route(p){const r=1.66*Math.max(0,Math.sin(Math.PI*p**.95))**.79,a=TAU*(2.65*p+.06);return project(r*Math.cos(a),r*Math.sin(a),4.04*p,0);}
function glow(x,y,r,inner,outer,alpha=1){ctx.save();ctx.globalAlpha=alpha;const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,inner);g.addColorStop(.29,outer);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();}
function gift(t){const lift=24*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.50)/1.83)));let x=U,y=base+2;ctx.lineWidth=.9;
 glow(x,y,30,'#ffb7d0','#a3427152',.22+.33*ease(t-.5));
 ctx.fillStyle='#3b203c';ctx.strokeStyle='#956484';ctx.fillRect(x-10,y,20,18);ctx.strokeRect(x-10,y,20,18);
 ctx.fillStyle='#c77ba4';ctx.fillRect(x-2,y,4,18);ctx.fillStyle='#673553';ctx.fillRect(x-12,y-3-lift,24,5);
 ctx.strokeStyle='#ffb5d6';ctx.beginPath();ctx.moveTo(x,y-3-lift);ctx.bezierCurveTo(x-19,y-10-lift,x-6,y-19-lift,x,y-3-lift);ctx.bezierCurveTo(x+6,y-19-lift,x+19,y-10-lift,x,y-3-lift);ctx.stroke();}
function drawSnow(t){const light=[new Path2D(),new Path2D(),new Path2D(),new Path2D()];
 for(let j=0;j<(mq.matches?850:snow.length);j++){const p=snow[j], band=j%12===0?3:j%5===0?2:j%2===0?1:0;
 const x=((p[0]*V+12*Math.sin(p[4]+t*.42)+t*(1.2+band*.4))%V+V)%V;
 const y=(p[1]*H+t*(8+band*9+12*p[2]))%H;
 if(band===3){let f=1.5+1.4*p[3];light[band].moveTo(x-f,y);light[band].lineTo(x+f,y);light[band].moveTo(x,y-f);light[band].lineTo(x,y+f);}
 else{const r=.37+band*.33+p[3]*.49;light[band].rect(x,y,r,r);}}
 const colors=['#ccb2cc45','#edcadd68','#fff0f4af','#fff4f0cd'];
 for(let j=0;j<3;j++){ctx.fillStyle=colors[j];ctx.fill(light[j]);}ctx.strokeStyle=colors[3];ctx.lineWidth=.78;ctx.stroke(light[3]);}
function linePath(fn,low,hi,n){ctx.beginPath();for(let i=0;i<=n;i++){let p=fn(low+(hi-low)*i/n);if(i===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);}}
function launch(t){if(t<.48||t>4.55)return;const head=ease((t-.58)/3.03),fade=ease((t-.48)/.22)*(1-ease((t-3.65)/.90)),tip=route(head);
 ctx.save();ctx.globalAlpha=fade;ctx.lineCap='round';ctx.lineJoin='round';linePath(route,0,head,360);
 ctx.strokeStyle='#f65eaa';ctx.lineWidth=3.2;ctx.shadowColor='#ff8ac1';ctx.shadowBlur=10;ctx.stroke();
 ctx.shadowBlur=0;ctx.strokeStyle='#fff5fd';ctx.lineWidth=1.55;ctx.stroke();
 for(let i=0;i<255;i++){const p=dust[i],q=p[0];if(q>head)continue;
 const [x,y]=route(q),d=head-q;
 ctx.globalAlpha=fade*Math.exp(-5*d)*(.28+.61*p[1]);ctx.fillStyle='#ffbfdc';ctx.fillRect(x+(p[2]-.5)*(2+31*d),y+p[3]*33*d,1.08,1.08);}
 ctx.restore();glow(tip[0],tip[1],36,'#fffafe','#ff7dc485',fade);
 glow(tip[0],tip[1],13,'#fff','#fff0fae0',fade);ctx.fillStyle='rgba(255,250,255,'+fade+')';ctx.beginPath();ctx.arc(tip[0],tip[1],4.6,0,TAU);ctx.fill();}
function burst(t){const d=t-3.77;if(d<0||d>1.63)return;const cy=base-153,k=ease(d/1.22),f=ease(d/.10)*(1-ease(d/1.6)),blink=ease(d/.075)*Math.exp(-(((d-.13)/.25)**2));
 glow(U,cy,88,'#fff4f5','#fc6baa8a',blink*.86);
 const paths=[new Path2D(),new Path2D(),new Path2D()];
 for(const p of sparks){let rx=(52+209*p[2])*p[0],ry=(14+56*p[3])*p[1];
 const x=U+rx*(.15+.85*k),y=cy+ry*(.15+.85*k)+15*d*d, b=Math.min(2,Math.floor(p[4]*3));
 paths[b].rect(x,y,.62+1.15*p[4],.62+1.15*p[4]);}
 ctx.save();ctx.globalAlpha=f;['#f78cbb','#ffd0e6','#fff8fc'].forEach((c,i)=>{ctx.fillStyle=c;ctx.fill(paths[i]);});ctx.restore();}
function tree(t){const vis=ease((t-3.90)/.8);if(!vis)return;const a=.09*t+.11*Math.sin(.43*t),cols=palette.map(()=>new Path2D());
 const count=mq.matches?7100:branches.length;
 for(let j=0;j<count;j++){let p=branches[j],delay=p[2]/4,g=ease((t-4.85-2.05*delay)/1.16);
 const x=p[0]*g+(1-g)*p[5], y=p[1]*g+(1-g)*p[6], z=p[2]*g+(1-g)*(1.74+p[7]);
 const [px,py,front]=project(x,y,z,a), tw=.9+.1*Math.sin(2.2*t+p[4]);
 const e=(.35+.76*p[3])*(.76+.24*g)*tw*(.85+.15*Math.max(0,front));
 const b=Math.min(5,Math.floor(e*6)), size=.59+1.15*p[3]*p[3];cols[b].rect(px,py,size,size);}
 ctx.save();ctx.globalAlpha=vis;for(let j=0;j<cols.length;j++){ctx.fillStyle=palette[j];ctx.fill(cols[j]);}ctx.restore();
 const prog=ease((t-7.10)/3.6);
 if(prog>0){const ribbon=(p)=>{let a0=TAU*(5.12*p+.16),r=1.54*(1-p)**1.07+.04;return project(r*Math.cos(a0),r*Math.sin(a0),.22+3.72*p,a);};
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor='#ff77b9';ctx.shadowBlur=12;ctx.strokeStyle='#fb83c6';ctx.lineWidth=3.2;
 linePath(ribbon,0,prog,370);ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#fff0fa';ctx.lineWidth=1.12;ctx.stroke();ctx.restore();}
 if(t>5){let g=ease((t-5)/2);ctx.save();ctx.globalAlpha=g*.34;ctx.strokeStyle='#d173a7';ctx.lineWidth=1;
 for(let j=0;j<3;j++){let k=((t*.30+j/3)%1);ctx.globalAlpha=g*.20*(1-k);ctx.beginPath();ctx.ellipse(U,base+4,23+125*k,3+12*k,0,0,TAU);ctx.stroke();}
 ctx.fillStyle='#fda3cb';for(let p of ground){ctx.globalAlpha=g*(.18+.52*p[2])*(.7+.3*Math.sin(t+p[3]));ctx.fillRect(U+p[0],base+5+p[1],1+p[2],.7+p[2]);}ctx.restore();}}
function star(t){const a=ease((t-10.15)/1.12);if(a<=0)return;
 const y=base-86*3.99-7.1;let p=new Path2D();
 for(let k=0;k<10;k++){const th=k*Math.PI/5,r=k%2===0?17:7,x=U+r*Math.sin(th),z=y-r*Math.cos(th);if(!k)p.moveTo(x,z);else p.lineTo(x,z);}p.closePath();
 ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#0d0813';ctx.fill(p);
 ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowColor='#ffcc6f';ctx.shadowBlur=13;ctx.strokeStyle='#ffcf71';ctx.lineWidth=2.6;ctx.stroke(p);
 ctx.shadowBlur=0;ctx.strokeStyle='#fff9e8';ctx.lineWidth=1.55;ctx.stroke(p);ctx.restore();}
function paint(now){const t=started===null?0:Math.max(0,(now-started)/1000), sim=calm.matches&&started!==null?16:t;
 const g=ctx.createRadialGradient(U,base*.56,25,U,base*.52,Math.max(V,H)*.82);
 g.addColorStop(0,'#171020');g.addColorStop(.56,'#0b0712');g.addColorStop(1,'#07050b');
 ctx.fillStyle=g;ctx.fillRect(0,0,V,H);drawSnow(started===null?now*.00014:sim);
 if(started!==null){tree(sim);launch(sim);burst(sim);star(sim);}
 gift(sim);
 if(started!==null){const ts=[11.0,12.02,12.58,13.21];if(sim>11)wishes.setAttribute('aria-hidden','false');
 Array.from(wishes.children).forEach((el,i)=>el.classList.toggle('shown',sim>=ts[i]));}
 requestAnimationFrame(paint);}
function audioPlay(){const promise=soundtrack.play();if(promise?.catch)promise.catch(()=>{sound=false;music.textContent='开启音乐';music.setAttribute('aria-pressed','true');});}
function begin(reset){started=performance.now();wishes.setAttribute('aria-hidden','true');
 if(reset)try{soundtrack.currentTime=0;}catch(e){}
 if(sound)audioPlay();}
start.addEventListener('click',()=>{controls.hidden=false;cover.classList.add('leaving');begin(false);setTimeout(()=>{cover.hidden=true;},680);});
music.addEventListener('click',()=>{sound=!sound;music.textContent=sound?'暂停音乐':'开启音乐';music.setAttribute('aria-pressed',String(!sound));if(sound)audioPlay();else soundtrack.pause();});
replay.addEventListener('click',()=>begin(true));
soundtrack.addEventListener('error',()=>{music.textContent='音乐加载失败';music.disabled=true;});
requestAnimationFrame(paint);
