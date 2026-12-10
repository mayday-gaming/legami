// Conta: gentle counting (one kind, everything).
import {quiz} from './quiz.js';
import {CATS,EF,L,W,area,ctx,emo,rr,shuffle} from './kit.js';
const geo=()=>{const a=area(),bh=56,bw=Math.min(96,(a.w-32)/3);return{a,bw,bh,by:a.y+a.h-bh-30,sc:{x:a.x,y:a.y+34,w:a.w,h:a.h-bh-84}}};
export default quiz({id:'conta',bands:['high'],name:'Conta',icon:'🧮',color:'#86efac',pause:1100,short:'Conta con calma e scegli il numero',
 how:'Guarda la scena, conta senza fretta e tocca il numero giusto. Se sbagli, riprova.',
 make(n,r){const v=r()<.6?'tipo':'tutti',pk=c=>c.it[Math.floor(r()*c.it.length)];
  const rounds=[...Array(4)].map(()=>{const cats=shuffle(CATS,r),tg=pk(cats[0]),n0=2+Math.floor(r()*(3+Math.min(3,Math.floor(n/8)))),items=Array(n0).fill(tg[0]);
   if(v==='tipo'){const d=[pk(cats[1]),pk(cats[2])];for(let i=2+Math.floor(r()*3);i>0;i--)items.push(d[i%2][0])}
   const pts=[];items.forEach(()=>{let p,t=0;do{p=[.1+r()*.8,.12+r()*.76]}while(t++<300&&pts.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<.17));pts.push(p)});
   const set=new Set([n0]);while(set.size<3){const o=n0+(r()<.5?-1:1)*(1+Math.floor(r()*2));if(o>0)set.add(o)}const opts=[...set].sort((a,b)=>a-b);
   return{tg,opts,ans:opts.indexOf(n0),items:shuffle(items.map((e,i)=>({e,x:pts[i][0],y:pts[i][1],ph:r()*6.28})),r)}});
  return{rounds,v,vn:v==='tipo'?'Un tipo':'Tutti',tip:v==='tipo'?'Conta solo quelli indicati':'Conta tutto quello che vedi'}},
 box(i){const g=geo();return[W/2+(i-1)*(g.bw+16)-g.bw/2,g.by,g.bw,g.bh]},
 scene(t,dt,R){const g=geo(),s=Math.min(52,g.sc.w*.12),q=L.v==='tipo'?`Quanti sono: ${R.tg[1]}?`:'Quanti sono in tutto?';
  ctx.fillStyle='rgba(255,255,255,.9)';ctx.font='700 18px Nunito,sans-serif';const tw=ctx.measureText(q).width;ctx.fillText(q,W/2-(L.v==='tipo'?14:0),g.a.y+12);
  if(L.v==='tipo'){ctx.font=`22px ${EF}`;emo(R.tg[0],W/2+tw/2+4,g.a.y+12)}
  ctx.fillStyle='rgba(255,255,255,.04)';rr(g.sc.x,g.sc.y,g.sc.w,g.sc.h,18);ctx.fill();
  ctx.font=`${Math.round(s)}px ${EF}`;R.items.forEach(it=>emo(it.e,g.sc.x+it.x*g.sc.w,g.sc.y+it.y*g.sc.h+Math.sin(t*1.2+it.ph)*3))},
 option(o,x,y,w,h){ctx.fillStyle='#fff';ctx.font='700 24px Nunito,sans-serif';ctx.fillText(o,x+w/2,y+h/2+1)},
 label:()=>'Domanda'});
