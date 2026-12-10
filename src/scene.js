// Background: chapter themes with animated atmosphere, plus a glow that breathes with the chosen technique.
import {THEMES} from './data/content.js';
import {W,H,ctx,area,circle} from './core/view.js';
import {breathLevel} from './wellbeing/breath.js';
export let theme=THEMES[0];
let P=[];
/** Theme for level n (a new chapter every 8 levels); returns true when it changed. */
export function themeFor(n){const t=THEMES[Math.floor((n-1)/8)%THEMES.length];if(t===theme&&P.length)return false;theme=t;initFx();return true}
export function initFx(){P=[];const f=theme.fx,n=(f==='stars'||f==='aurora')?110:42;
 for(let i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,r:Math.random(),ph:Math.random()*6.28,s:.4+Math.random()*1.2,rot:Math.random()*6.28,vr:(Math.random()-.5)*.8})}
function drawFx(t,dt){const f=theme.fx;
 if(f==='aurora'){for(let k=0;k<3;k++){ctx.beginPath();for(let x=0;x<=W;x+=12){const y=H*(.2+k*.07)+Math.sin(x*.004+t*.15+k*1.7)*40+Math.sin(x*.011+t*.3)*14;x?ctx.lineTo(x,y):ctx.moveTo(x,y)}
  ctx.strokeStyle=k===1?'rgba(190,140,255,.07)':'rgba(110,255,190,.08)';ctx.lineWidth=70+k*20;ctx.stroke()}}
 for(const p of P){
  if(f==='stars'||f==='aurora'){ctx.globalAlpha=.15+.75*(.5+.5*Math.sin(t*p.s+p.ph));ctx.fillStyle='#fff';circle(p.x,p.y,.5+p.r*1.3);ctx.fill()}
  else if(f==='fireflies'){p.y-=p.s*dt*10;p.x+=Math.sin(t*.6+p.ph)*.25;if(p.y<-10){p.y=H+10;p.x=Math.random()*W}
   const a=.25+.6*(.5+.5*Math.sin(t*1.5*p.s+p.ph));ctx.globalAlpha=a*.25;ctx.fillStyle='#ffcf6e';circle(p.x,p.y,7+p.r*5);ctx.fill();ctx.globalAlpha=a;circle(p.x,p.y,1.6+p.r);ctx.fill()}
  else if(f==='petals'||f==='leaves'){p.y+=p.s*dt*16;p.x+=Math.sin(t*.7+p.ph)*.5;p.rot+=p.vr*dt;if(p.y>H+12){p.y=-12;p.x=Math.random()*W}
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.globalAlpha=.45;ctx.fillStyle=f==='petals'?(p.r<.5?'#f7b6c8':'#fde2ea'):(p.r<.33?'#d9822b':p.r<.66?'#b5541c':'#e6b347');
   ctx.beginPath();ctx.ellipse(0,0,4+p.r*3,2+p.r*1.5,0,0,7);ctx.fill();ctx.restore()}
  else if(f==='bubbles'){p.y-=p.s*dt*14;p.x+=Math.sin(t+p.ph)*.3;if(p.y<-10){p.y=H+10;p.x=Math.random()*W}
   ctx.globalAlpha=.25;ctx.strokeStyle='#bff3ff';ctx.lineWidth=1;circle(p.x,p.y,2+p.r*6);ctx.stroke()}
 }ctx.globalAlpha=1}
export function drawScene(t,dt){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,theme.top);g.addColorStop(1,theme.bot);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 drawFx(t,dt);
 const bv=breathLevel(t),a=area(),cx=a.x+a.w/2,cy=a.y+a.h/2,rad=Math.max(10,Math.min(W,H)*(.42+.12*bv)),rg=ctx.createRadialGradient(cx,cy,0,cx,cy,rad);
 rg.addColorStop(0,`rgba(255,236,200,${.035+.05*bv})`);rg.addColorStop(1,'rgba(255,236,200,0)');ctx.fillStyle=rg;ctx.fillRect(0,0,W,H)}
