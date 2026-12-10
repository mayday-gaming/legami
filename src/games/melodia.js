// Melodia: repeat the song (classic, echo, backwards)
import {COLORS,L,W,area,burstAt,check,circle,ctx,fx,hud,penta,rgba,say,shuffle} from './kit.js';
export default {id:'melodia',bands:['low', 'mid', 'high'],name:'Melodia',icon:'✨',short:'Ascolta le stelle, poi ripeti la melodia',how:'Le stelle suonano una breve melodia: ascoltala, poi toccale nell\'ordine giusto. Se sbagli si riascolta, nessun problema.',budget:false,
 gen(n,r){const v=r()<.45?'classica':r()<.55?'eco':'contrario',k=4+Math.min(2,Math.floor(n/14)),len=v==='contrario'?3+Math.min(1,Math.floor(n/15)):3+Math.min(2,Math.floor(n/10)),st=[];
  for(let t=0;st.length<k&&t<500;t++){const p=[.12+r()*.76,.12+r()*.76];if(st.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>.24))st.push(p)}
  const byH=st.map((p,i)=>i).sort((a,b)=>st[b][1]-st[a][1]);const notes=[];byH.forEach((s,j)=>notes[s]=penta(j));
  const seq=[];while(seq.length<len){const s=Math.floor(r()*st.length);if(s!==seq[seq.length-1])seq.push(s)}
  const links=[];st.forEach((p,i)=>{st.map((q,j)=>[Math.hypot(q[0]-p[0],q[1]-p[1]),j]).filter(x=>x[1]!==i).sort((a,b)=>a[0]-b[0]).slice(0,2).forEach(([,j])=>{if(!links.some(l=>(l[0]===i&&l[1]===j)||(l[0]===j&&l[1]===i)))links.push([i,j])})});
  return{st,notes,seq,links,v,upto:v==='eco'?1:len,fin:false,cols:1,rows:1,lit:st.map(()=>0),pos:0,phase:'wait',play:{i:0,t:performance.now()+1300},col:shuffle(COLORS,r),
   vn:{classica:'Classica',eco:'Eco',contrario:'Al contrario'}[v],tip:{classica:'Ascolta le stelle, poi ripeti la melodia',eco:'La melodia cresce di una nota alla volta',contrario:"Ripeti la melodia dall'ultima nota alla prima"}[v]}},
 geo(){const a=area(),side=Math.min(a.w,a.h*.82);return{bx:a.x+(a.w-side)/2,by:a.y+(a.h-side)/2-10,side,R:Math.max(16,side*.055)}},
 sp(i){const g=this.geo();return[g.bx+L.st[i][0]*g.side,g.by+L.st[i][1]*g.side]},
 layout(){},
 won(){return L.fin},
 exp(i){return L.v==='contrario'?L.seq[L.upto-1-i]:L.seq[i]},
 light(i,v=.05){L.lit[i]=1;fx.note(L.notes[i],v,1.8)},
 replay(d=900){L.phase='listen';L.pos=0;L.play={i:0,t:performance.now()+d};hud()},
 down(x,y){if(L.phase!=='input')return false;const R=this.geo().R;let best=-1,bd=1e9;L.st.forEach((_,i)=>{const[sx,sy]=this.sp(i),d=Math.hypot(sx-x,sy-y);if(d<bd){bd=d;best=i}});
  if(best<0||bd>R*2.2)return false;
  if(best===this.exp(L.pos)){this.light(best);L.pos++;hud();
   if(L.pos>=L.upto){if(L.upto>=L.seq.length){L.fin=true;L.phase='done';const[sx,sy]=this.sp(best);burstAt(sx,sy,L.col[best%9],16);const lv=L;setTimeout(()=>L===lv&&check(),500)}else{L.upto++;fx.done();say('Bene, aggiungiamo una nota');this.replay(1300)}}}
  else{L.lit[best]=.5;fx.soft();say('Riascoltiamola insieme');this.replay(1300)}return false},
 hint(){if(L.phase==='input'||L.phase==='listen'){this.replay(500);say('Ascolta di nuovo')}},
 status(){if(L.phase==='listen'||L.phase==='wait')return'Ascolta…';if(L.phase!=='input')return'';
  return L.v==='contrario'?`Ripetila al contrario · ${L.pos}/${L.upto}`:L.v==='eco'?`Ripeti · ${L.upto} note su ${L.seq.length}`:`Ripeti la melodia · ${L.pos}/${L.upto}`},
 draw(t,dt,now){
  if(L.phase==='wait'&&now>=L.play.t-400){L.phase='listen';hud()}
  if(L.phase==='listen'&&now>=L.play.t){if(L.play.i<L.upto){this.light(L.seq[L.play.i]);L.play.i++;L.play.t=now+720}else{L.phase='input';hud()}}
  const{R}=this.geo();ctx.lineWidth=1;ctx.strokeStyle='rgba(255,255,255,.1)';L.links.forEach(([i,j])=>{const[a,b]=this.sp(i),[c,d]=this.sp(j);ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()});
  L.st.forEach((_,i)=>{L.lit[i]=Math.max(0,L.lit[i]-dt*1.6);const v=L.lit[i],[x,y]=this.sp(i),col=L.col[i%9],tw=.5+.5*Math.sin(t*1.3+i*2);
   ctx.save();ctx.shadowColor=col;ctx.shadowBlur=10+40*v;ctx.fillStyle=rgba(col,.18+.6*v);circle(x,y,R*(1+.25*v));ctx.fill();ctx.restore();
   ctx.strokeStyle=rgba(col,.6+.4*v);ctx.lineWidth=1.5;circle(x,y,R*(1+.25*v));ctx.stroke();
   ctx.fillStyle=`rgba(255,255,255,${.6+.4*Math.max(v,tw*.4)})`;ctx.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,q=k%2?R*.18:R*.42;ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}ctx.fill()});
  const g=this.geo(),dy=g.by+g.side+18,n=L.seq.length,w=n*16,done=L.v==='eco'?L.upto-1+(L.fin?1:0):L.pos;
  for(let k=0;k<n;k++){ctx.fillStyle=k<done?'#ffe7a8':k<L.upto?'rgba(255,255,255,.45)':'rgba(255,255,255,.15)';circle(W/2-w/2+8+k*16,dy,4);ctx.fill()}}
};
