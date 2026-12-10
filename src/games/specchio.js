// Specchio: symmetry (vertical, horizontal, rotated, four-way)
import {COLORS,L,board,cellAt,center,check,circle,cs,ctx,fx,grid,ox,oy,rgba,rr,say,spend} from './kit.js';
export default {id:'specchio',bands:['low', 'mid'],name:'Specchio',icon:'🪞',short:"Rifletti il disegno sull'altra metà",how:"Una parte del disegno è già fatta. Tocca le caselle vuote per completarlo seguendo la simmetria indicata in basso.",budget:true,
 gen(n,r){const vs=n<4?['v','h']:['v','h','punto','doppio'],v=vs[Math.floor(r()*vs.length)],o=4+Math.min(1,Math.floor(n/12));
  const[cols,rows]=v==='v'?[6,o]:v==='doppio'?[6,6]:[o,6],N=cols*rows,ids=[...Array(N).keys()];
  const srcOf=ids.map(i=>{const x=i%cols,y=Math.floor(i/cols);
   if(v==='v')return x<cols/2?i:y*cols+(cols-1-x);
   if(v==='h')return y<rows/2?i:(rows-1-y)*cols+x;
   if(v==='punto')return y<rows/2?i:N-1-i;
   return(y<rows/2?y:rows-1-y)*cols+(x<cols/2?x:cols-1-x)});
  const isSrc=ids.map(i=>srcOf[i]===i);
  let on;do{on=ids.map(i=>isSrc[i]&&r()<.38?1:0)}while(on.filter(x=>x).length<(v==='doppio'?2:3));
  const need=ids.filter(i=>!isSrc[i]&&on[srcOf[i]]).length;
  return{cols,rows,v,on,isSrc,srcOf,color:COLORS[Math.floor(r()*COLORS.length)],vis:new Array(N).fill(0),inkMax:Math.ceil(need*1.8)+6,
   vn:{v:'Verticale',h:'Orizzontale',punto:'Capovolto',doppio:'Quattro specchi'}[v],
   tip:{v:'Rifletti il disegno sulla destra',h:'Rifletti il disegno in basso',punto:'Copia il disegno capovolto, come girando il foglio',doppio:"Rifletti l'angolo nelle altre tre parti"}[v]}},
 layout(){grid(L.cols,L.rows,84)},
 wrong(){return L.on.map((_,i)=>i).filter(i=>!L.isSrc[i]&&L.on[i]!==L.on[L.srcOf[i]])},
 won(){return this.wrong().length===0},
 down(x,y){const c=cellAt(x,y);if(c<0||L.isSrc[c]||!spend())return false;L.on[c]^=1;fx.tick(L.on[c]?3:1);if(this.won())fx.done();check();return false},
 hint(){const w=this.wrong()[0];if(w!==undefined){L.on[w]^=1;fx.tick(4);say('Una casella sistemata');check()}},
 status(){return null},
 draw(t,dt){board();const ok=this.won(),N=L.cols*L.rows;
  for(let c=0;c<N;c++){const[x,y]=center(c),s=L.isSrc[c];L.vis[c]+=(L.on[c]-L.vis[c])*Math.min(1,dt*10);const v=L.vis[c];
   ctx.fillStyle=`rgba(255,255,255,${s?.04:.08})`;rr(x-cs/2+4,y-cs/2+4,cs-8,cs-8,cs*.16);ctx.fill();
   if(v>.02){ctx.save();ctx.shadowColor=L.color;ctx.shadowBlur=ok?22:s?4:10;ctx.fillStyle=rgba(L.color,(s?.5:.88)*v);rr(x-cs/2+4,y-cs/2+4,cs-8,cs-8,cs*.16);ctx.fill();ctx.restore()}
   if(!s){ctx.strokeStyle='rgba(255,255,255,.13)';ctx.lineWidth=1;rr(x-cs/2+4,y-cs/2+4,cs-8,cs-8,cs*.16);ctx.stroke()}}
  ctx.save();ctx.strokeStyle=`rgba(255,255,255,${.35+.15*Math.sin(t*2)})`;ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.beginPath();
  const mx=ox+L.cols*cs/2,my=oy+L.rows*cs/2;
  if(L.v==='v'||L.v==='doppio'){ctx.moveTo(mx,oy-14);ctx.lineTo(mx,oy+L.rows*cs+14)}
  if(L.v==='h'||L.v==='doppio'||L.v==='punto'){ctx.moveTo(ox-14,my);ctx.lineTo(ox+L.cols*cs+14,my)}
  ctx.stroke();ctx.restore();
  if(L.v==='punto'){ctx.fillStyle='rgba(255,255,255,.8)';circle(mx,my,5);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(mx,my,14,-.4,Math.PI*1.4);ctx.stroke()}}
};
