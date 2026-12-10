// Intruso: find the odd one out, by family or by colour; every item is labelled.
import {quiz} from './quiz.js';
import {CATS,COLGROUPS,EF,L,area,ctx,emo,label,shuffle} from './kit.js';
const geo=()=>{const a=area(),ts=Math.min((a.w-16)/2,(a.h*.85-16)/2,170);return{ts,x0:a.x+(a.w-ts*2-16)/2,y0:a.y+(a.h-ts*2-16)/2-8}};
export default quiz({id:'intruso',bands:['mid','high'],name:'Intruso',icon:'🔍',color:'#86efac',short:"Trova chi non c'entra",
 how:"In ogni gruppo tutti hanno qualcosa in comune, tranne uno: toccalo. Sotto ogni figura c'è il suo nome. Cinque gruppi e il livello è fatto.",
 make(n,r){const v=r()<.6?'famiglia':'colore',src=v==='colore'?COLGROUPS:CATS;
  const rounds=[...Array(5)].map(()=>{const[a,b]=shuffle(src,r),odd=b.it[Math.floor(r()*b.it.length)],opts=shuffle([...shuffle(a.it,r).slice(0,3),odd],r);return{opts,ans:opts.indexOf(odd),nm:a.nm}});
  return{rounds,v,vn:v==='colore'?'Colori':'Famiglie',tip:v==='colore'?'Tre hanno lo stesso colore, uno no':'Tre sono della stessa famiglia, uno no'}},
 box(i){const g=geo();return[g.x0+(i%2)*(g.ts+16),g.y0+Math.floor(i/2)*(g.ts+16),g.ts,g.ts]},
 option([em,nm],x,y,w){ctx.font=`${Math.round(w*.44)}px ${EF}`;emo(em,x+w/2,y+w*.42);label(nm,x+w/2,y+w*.82,Math.max(13,Math.round(w*.12)))},
 right:R=>`Gli altri erano ${R.nm}: ${R.opts[R.ans][1]} no`,
 label:()=>L.v==='colore'?'Stesso colore':'Stessa famiglia'});
