// Vasetti: sort stones by colour (ball sort, always solvable)
import {COLORS,EF,L,area,burstAt,center,check,circle,ctx,emo,fx,penta,rgba,rr,say,shuffle} from './kit.js';
const FRUITS=['🍎','🍋','🍇','🍊','🥝'];
export default {id:'vasetti',bands:['low', 'mid'],name:'Vasetti',icon:'🏺',short:'Ogni vasetto un solo colore',how:'Tocca un vasetto per prendere la pietra in cima, poi tocca dove posarla: sopra una uguale o in un vasetto vuoto. Alla fine ogni vasetto deve avere un solo colore.',budget:false,
 gen(n,r){const c=3+Math.min(2,Math.floor(n/10)),cap=4,T=c+2,v=r()<.6?'pietre':'frutta';let tubes;
  for(let att=0;att<120;att++){tubes=[...Array(T)].map((_,i)=>i<c?Array(cap).fill(i):[]);
   for(let s=0;s<400;s++){const As=[];tubes.forEach((t,i)=>{if(t.length){const x=t[t.length-1];if(t.length===1||t[t.length-2]===x)As.push(i)}});if(!As.length)break;
    const a=As[Math.floor(r()*As.length)],Bs=tubes.map((_,i)=>i).filter(i=>i!==a&&tubes[i].length<cap);if(!Bs.length)continue;tubes[Bs[Math.floor(r()*Bs.length)]].push(tubes[a].pop())}
   const mix=tubes.reduce((s,t)=>s+t.reduce((q,x,i)=>q+(i&&x!==t[i-1]?1:0),0),0);if(mix>=c*2&&!this.solved(tubes,cap))break}
  return{tubes,cap,v,sel:-1,undo:[],shake:new Array(T).fill(0),pal:shuffle(COLORS,r),cols:1,rows:1,vn:v==='pietre'?'Pietre':'Frutta',tip:v==='pietre'?'Ogni vasetto un solo colore':'Ogni cestino un solo frutto'}},
 solved(ts,cap){return ts.every(t=>!t.length||(t.length===cap&&t.every(x=>x===t[0])))},
 geo(){const a=area(),T=L.tubes.length,per=T<=5?T:Math.ceil(T/2),rowsN=T<=5?1:2,tw=Math.min(64,a.w/per*.7),br=tw*.36,th=L.cap*br*2.25+br*.9,gapY=br*3;
  const totalH=rowsN*th+(rowsN-1)*gapY,y0=a.y+(a.h-totalH)/2+br*1.5;return{tw,br,th,per,y0,gapY,a}},
 tr(i){const g=this.geo(),row=Math.floor(i/g.per),inRow=row===0?Math.min(g.per,L.tubes.length):L.tubes.length-g.per,k=i-row*g.per,sp=g.a.w/inRow;return{x:g.a.x+sp*(k+.5)-g.tw/2,y:g.y0+row*(g.th+g.gapY),w:g.tw,h:g.th}},
 layout(){},
 won(){return this.solved(L.tubes,L.cap)},
 down(x,y){let t=-1;L.tubes.forEach((_,i)=>{const b=this.tr(i);if(x>=b.x-12&&x<=b.x+b.w+12&&y>=b.y-50&&y<=b.y+b.h+12)t=i});if(t<0)return false;
  if(L.sel<0){if(L.tubes[t].length){L.sel=t;fx.tick(2)}return false}
  if(t===L.sel){L.sel=-1;return false}
  const from=L.tubes[L.sel],to=L.tubes[t],x0=from[from.length-1];
  if(to.length<L.cap&&(!to.length||to[to.length-1]===x0)){to.push(from.pop());L.undo.push([L.sel,t]);fx.note(penta(to.length+2),.04,1.2);
   if(to.length===L.cap&&to.every(q=>q===to[0])){fx.done();const b=this.tr(t);burstAt(b.x+b.w/2,b.y+b.h/2,this.col(to[0]),12)}L.sel=-1;check()}
  else{L.shake[t]=1;fx.soft();L.sel=to.length?t:-1}return false},
 col(x){return L.pal[x%L.pal.length]},
 hint(){if(L.undo.length){const[a,b]=L.undo.pop();L.tubes[a].push(L.tubes[b].pop());L.sel=-1;say('Una mossa indietro')}else say('Cerca una pietra che può andare sopra una uguale')},
 status(){return L.tip},
 draw(t,dt){const g=this.geo();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${Math.round(g.br*1.5)}px ${EF}`;
  L.tubes.forEach((tb,i)=>{const b=this.tr(i);L.shake[i]=Math.max(0,L.shake[i]-dt*2.5);const sx=Math.sin(t*40)*5*L.shake[i],full=tb.length===L.cap&&tb.every(q=>q===tb[0]);
   ctx.save();if(full){ctx.shadowColor=this.col(tb[0]);ctx.shadowBlur=20}ctx.fillStyle='rgba(255,255,255,.06)';rr(b.x+sx,b.y,b.w,b.h,b.w*.4);ctx.fill();ctx.restore();
   ctx.strokeStyle=i===L.sel?'rgba(255,255,255,.75)':'rgba(255,255,255,.3)';ctx.lineWidth=2;rr(b.x+sx,b.y,b.w,b.h,b.w*.4);ctx.stroke();
   tb.forEach((x,k)=>{const lift=i===L.sel&&k===tb.length-1,cx=b.x+b.w/2+sx,cy=lift?b.y-g.br*1.4:b.y+b.h-g.br*1.25-k*g.br*2.25;
    if(L.v==='frutta')emo(FRUITS[x],cx,cy+2);
    else{ctx.save();ctx.shadowColor=this.col(x);ctx.shadowBlur=lift?18:8;ctx.fillStyle=this.col(x);circle(cx,cy,g.br);ctx.fill();ctx.restore();ctx.fillStyle='rgba(255,255,255,.35)';circle(cx-g.br*.3,cy-g.br*.3,g.br*.25);ctx.fill()}})})}
};
