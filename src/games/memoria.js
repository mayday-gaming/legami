// Memoria: card pairs (identical, associated, colours)
import {CATS,COLORS,EF,L,PAIRS,burst,cellAt,center,check,circle,cs,ctx,emo,fx,grid,hud,rgba,rr,say,shuffle} from './kit.js';
export default {id:'memoria',bands:['mid', 'high'],name:'Memoria',icon:'🃏',short:'Trova le coppie di carte',how:'Gira due carte alla volta: se fanno coppia restano scoperte. Prenditi tutto il tempo che vuoi.',budget:false,
 gen(n,r){const v=r()<.4?'uguali':r()<.6?'associate':'colori',pairs=4+2*Math.min(1,Math.floor(n/10)),cols=pairs===4?2:3,rows=pairs*2/cols;let cards=[];
  if(v==='uguali')[...new Set(shuffle(CATS.flatMap(c=>c.it.map(x=>x[0])),r))].slice(0,pairs).forEach((e,i)=>cards.push({f:e,id:i},{f:e,id:i}));
  else if(v==='associate')shuffle(PAIRS,r).slice(0,pairs).forEach((p,i)=>cards.push({f:p[0],id:i},{f:p[1],id:i}));
  else shuffle(COLORS,r).slice(0,pairs).forEach((c,i)=>cards.push({c,id:i},{c,id:i}));
  cards=shuffle(cards,r);
  return{cols,rows,cards,open:[],done:new Set(),vis:cards.map(()=>0),peek:0,lock:false,v,
   vn:{uguali:'Uguali',associate:'Associate',colori:'Colori'}[v],tip:{uguali:'Trova le coppie di carte uguali',associate:'Trova le carte che vanno insieme (🔑 e 🔒)',colori:'Trova le coppie dello stesso colore'}[v]}},
 layout(){grid(L.cols,L.rows,110)},
 won(){return L.done.size===L.cards.length},
 down(x,y){const c=cellAt(x,y);if(c<0||L.lock||L.done.has(c)||L.open.includes(c))return false;L.open.push(c);fx.tick(L.open.length*2);
  if(L.open.length===2){const[a,b]=L.open,lv=L;
   if(L.cards[a].id===L.cards[b].id){L.done.add(a);L.done.add(b);L.open=[];fx.done();burst(a,'#fcd34d',8);burst(b,'#fcd34d',8);hud();check()}
   else{L.lock=true;setTimeout(()=>{lv.open=[];lv.lock=false;fx.soft()},1000)}}return false},
 hint(){L.peek=1.3;say('Una sbirciatina veloce')},
 status(){return`Coppie ${L.done.size/2} di ${L.cards.length/2}`},
 draw(t,dt){L.peek=Math.max(0,L.peek-dt);ctx.textAlign='center';ctx.textBaseline='middle';
  L.cards.forEach((cd,c)=>{const up=L.done.has(c)||L.open.includes(c)||L.peek>0;L.vis[c]+=((up?1:0)-L.vis[c])*Math.min(1,dt*9);const v=L.vis[c],[x,y]=center(c),w=cs-10,sx=Math.max(.04,Math.abs(Math.cos(Math.PI*v)));
   ctx.save();ctx.translate(x,y);ctx.scale(sx,1);const face=v>.5,dn=L.done.has(c);
   if(dn){ctx.shadowColor='#fcd34d';ctx.shadowBlur=16}
   ctx.fillStyle=face?(dn?'rgba(252,211,77,.2)':'rgba(255,255,255,.16)'):'rgba(165,180,252,.16)';rr(-w/2,-w/2,w,w,14);ctx.fill();ctx.shadowBlur=0;
   ctx.strokeStyle=face?(dn?'rgba(252,211,77,.7)':'rgba(255,255,255,.3)'):'rgba(165,180,252,.35)';ctx.lineWidth=1.5;rr(-w/2,-w/2,w,w,14);ctx.stroke();
   if(face){if(cd.c){ctx.fillStyle=cd.c;circle(0,0,w*.3);ctx.fill()}else{ctx.font=`${Math.round(cs*.48)}px ${EF}`;emo(cd.f,0,cs*.03)}}
   else{ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,q=k%2?w*.07:w*.17;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q)}ctx.fill()}
   ctx.restore()})}
};
