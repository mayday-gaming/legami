// Canvas, board geometry and drawing primitives shared by every game.
import {L} from './game.js';
import {rgba} from './util.js';
export let ctx=null,W=390,H=844,DPR=1,cs=40,ox=0,oy=0;
let cv=null;
export const B=[];
export function initView(canvas){cv=canvas;ctx=canvas.getContext('2d');resize()}
export function resize(){DPR=Math.min(globalThis.devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}
export const area=()=>({x:16,y:100,w:W-32,h:H-188});
export function grid(cols,rows,max=84){const a=area();cs=Math.floor(Math.min(a.w/cols,a.h/rows,max));ox=Math.round(a.x+(a.w-cs*cols)/2);oy=Math.round(a.y+(a.h-cs*rows)/2)}
export const center=c=>[ox+(c%L.cols+.5)*cs,oy+(Math.floor(c/L.cols)+.5)*cs];
export function cellAt(x,y){const c=Math.floor((x-ox)/cs),r=Math.floor((y-oy)/cs);return c<0||r<0||c>=L.cols||r>=L.rows?-1:r*L.cols+c}
/** Moves a dragged head one cell at a time towards cell t, trying the main axis first, then the other one. */
export function walk(head,t,step){if(t<0)return;for(let g=0;g<30;g++){const h=head();if(h==null||h===t)return;const n=L.cols,dx=t%n-h%n,dy=Math.floor(t/n)-Math.floor(h/n),hor=Math.abs(dx)>=Math.abs(dy);
 const a=hor?h+Math.sign(dx):h+Math.sign(dy)*n,b=hor?(dy?h+Math.sign(dy)*n:-1):(dx?h+Math.sign(dx):-1);if(!step(a)&&!(b>=0&&step(b)))return}}
export function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
export function circle(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,7)}
/* Emoji get an opaque fill: Chrome applies the current fillStyle's alpha (or a leftover gradient) to colour emoji. */
export function emo(t,x,y){const f=ctx.fillStyle;ctx.fillStyle='#fff';ctx.fillText(t,x,y);ctx.fillStyle=f}
export function label(t,x,y,size){ctx.fillStyle='rgba(255,255,255,.88)';ctx.font=`700 ${size}px Nunito,sans-serif`;ctx.fillText(t,x,y)}
export function burstAt(x,y,color,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=40+Math.random()*90;B.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,color})}}
export const burst=(c,color,n)=>{const[x,y]=center(c);burstAt(x,y,color,n)};
export function board(){ctx.fillStyle='rgba(255,255,255,.035)';rr(ox-8,oy-8,L.cols*cs+16,L.rows*cs+16,18);ctx.fill()}
/** A rounded tile; `col` highlights it with a glow. */
export function tile(x,y,w,h,col,glow=1,r=20){ctx.save();if(col){ctx.shadowColor=col;ctx.shadowBlur=28*glow}ctx.fillStyle=col?rgba(col,.12+.2*glow):'rgba(255,255,255,.08)';rr(x,y,w,h,r);ctx.fill();ctx.restore();
 ctx.strokeStyle=col?rgba(col,.85):'rgba(255,255,255,.18)';ctx.lineWidth=1.5;rr(x,y,w,h,r);ctx.stroke()}
/** Progress dots centred at y. */
export function dots(done,total,y,col='#ffe7a8',cur=-1){const w=total*16;for(let k=0;k<total;k++){ctx.fillStyle=k<done?col:k===cur?'rgba(255,255,255,.5)':'rgba(255,255,255,.18)';circle(W/2-w/2+8+k*16,y,4);ctx.fill()}}
export function drawParticles(dt){for(let i=B.length-1;i>=0;i--){const b=B[i];if((b.life-=dt*.9)<=0){B.splice(i,1);continue}b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.97;b.vy*=.97;ctx.globalAlpha=b.life;ctx.fillStyle=b.color;circle(b.x,b.y,2.2*b.life+.6);ctx.fill()}ctx.globalAlpha=1}
