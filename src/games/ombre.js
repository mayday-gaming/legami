// Ombre: recognise things from their shadow (whose shadow is it / find the shadow).
import {quiz} from './quiz.js';
import {CATS,DPR,EF,L,W,area,ctx,emo,label,rr,shuffle} from './kit.js';
const cache=new Map();
/** Silhouette of an emoji, rendered once on an offscreen canvas. */
function sil(e,size){const k=e+size+'|'+DPR;if(!cache.has(k)){const s=Math.ceil(size*DPR),c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=Math.ceil(s*1.4);
 x.textAlign='center';x.textBaseline='middle';x.font=`${s}px ${EF}`;x.fillText(e,c.width/2,c.height/2+s*.04);x.globalCompositeOperation='source-in';x.fillStyle='#d6ddff';x.fillRect(0,0,c.width,c.height);cache.set(k,c)}return cache.get(k)}
function shadow(e,x,y,size,alpha=1){const c=sil(e,Math.round(size)),w=c.width/DPR;ctx.save();ctx.globalAlpha*=alpha;ctx.shadowColor='rgba(170,185,255,.6)';ctx.shadowBlur=14;ctx.drawImage(c,x-w/2,y-w/2,w,w);ctx.restore()}
const geo=()=>{const a=area(),big=Math.min(a.w*.5,a.h*.3,170),ph=big+40,cols=L.per===3?3:2,rows=L.per===3?1:2,
 ts=Math.min((a.w-16*(cols-1))/cols,(a.h-ph-36-16*(rows-1))/rows,140),gw=cols*ts+(cols-1)*16,gh=rows*ts+(rows-1)*16,top=a.y+(a.h-(ph+28+gh))/2;
 return{big,ph,cols,ts,px:W/2-(big+40)/2,py:top,x0:W/2-gw/2,y0:top+ph+28}};
export default quiz({id:'ombre',bands:['low','mid'],name:'Ombre',icon:'🔦',color:'#c4b5fd',short:'Riconosci le figure dalla loro ombra',
 how:"A volte vedi un'ombra e devi trovare a chi appartiene, a volte vedi una figura e devi trovare la sua ombra. Cinque ombre e il livello è fatto.",
 make(n,r){const v=r()<.6?'ombra':'trova',per=n<10?3:4,all=shuffle(CATS.flatMap(c=>c.it),r);
  return{per,v,rounds:[...Array(5)].map((_,i)=>({opts:all.slice(i*per,i*per+per),ans:Math.floor(r()*per)})),
   vn:v==='ombra'?"Di chi è l'ombra":"Trova l'ombra",tip:v==='ombra'?"Di chi è quest'ombra?":"Qual è l'ombra di questa figura?"}},
 box(i){const g=geo();return[g.x0+(i%g.cols)*(g.ts+16),g.y0+Math.floor(i/g.cols)*(g.ts+16),g.ts,g.ts]},
 scene(t,dt,R){const g=geo(),[te,tn]=R.opts[R.ans],pw=g.big+40,cx=g.px+pw/2,cy=g.py+g.ph/2;
  ctx.fillStyle='rgba(255,255,255,.05)';rr(g.px,g.py,pw,g.ph,26);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1.5;rr(g.px,g.py,pw,g.ph,26);ctx.stroke();
  if(L.v==='ombra'){shadow(te,cx,cy,g.big*.62,1-L.glow);if(L.glow>0){ctx.globalAlpha=L.glow;ctx.font=`${Math.round(g.big*.62)}px ${EF}`;emo(te,cx,cy+g.big*.03);ctx.globalAlpha=1}}
  else{ctx.font=`${Math.round(g.big*.55)}px ${EF}`;emo(te,cx,cy-g.big*.06);label(tn,cx,g.py+g.ph-20,15)}},
 option([em,nm],x,y,w){if(L.v==='ombra'){ctx.font=`${Math.round(w*.42)}px ${EF}`;emo(em,x+w/2,y+w*.42);label(nm,x+w/2,y+w*.83,Math.max(13,Math.round(w*.12)))}else shadow(em,x+w/2,y+w/2,w*.5)},
 right:R=>`Era l'ombra di: ${R.opts[R.ans][1]}`,
 label:()=>L.vn});
