// Lanterne: lights-out with different neighbourhoods
import {L,board,cellAt,center,check,circle,cs,ctx,fx,grid,penta,rgba,rr,say,shuffle,spend} from './kit.js';
const PATS={croce:[[0,0],[1,0],[-1,0],[0,1],[0,-1]],diagonali:[[0,0],[1,1],[-1,1],[1,-1],[-1,-1]],riga:[[0,0],[1,0],[-1,0]],colonna:[[0,0],[0,1],[0,-1]]};
export default {id:'lanterne',bands:['low'],name:'Lanterne',icon:'🏮',short:'Accendi tutte le lanterne',how:'Toccare una lanterna cambia lei e alcune vicine: la regola è scritta in basso. Accendile tutte.',budget:true,
 /** Cells toggled by tapping c, according to the level's neighbourhood pattern. */
 aff(c,g=L){const x=c%g.cols,y=Math.floor(c/g.cols),o=[];PATS[g.v].forEach(([dx,dy])=>{const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<g.cols&&Y<g.rows)o.push(Y*g.cols+X)});return o},
 gen(n,r){const vs=Object.keys(PATS),v=vs[Math.floor(r()*vs.length)],s=3+Math.min(1,Math.floor(n/20)),N=s*s;let on,need;const g={cols:s,rows:s,v};
  do{on=new Array(N).fill(1);need=new Set();const k=Math.min(4,1+Math.floor(n/12)+Math.floor(r()*2));shuffle([...Array(N).keys()],r).slice(0,k).forEach(c=>{this.aff(c,g).forEach(q=>on[q]^=1);need.has(c)?need.delete(c):need.add(c)})}while(on.every(x=>x));
  const tip={croce:'Ogni lanterna cambia anche quelle sopra, sotto e ai lati',diagonali:'Ogni lanterna cambia anche quelle in diagonale',riga:'Ogni lanterna cambia anche quelle a destra e a sinistra',colonna:'Ogni lanterna cambia anche quelle sopra e sotto'}[v];
  return{cols:s,rows:s,v,on,need,vis:on.slice(),pop:new Array(N).fill(0),inkMax:need.size*3+6,hint:null,vn:{croce:'A croce',diagonali:'Diagonali',riga:'In riga',colonna:'In colonna'}[v],tip}},
 layout(){grid(L.cols,L.rows,110)},
 won(){return L.on.every(v=>v)},
 down(x,y){const c=cellAt(x,y);if(c<0||!spend())return false;this.aff(c).forEach(q=>{L.on[q]^=1;L.pop[q]=1});L.need.has(c)?L.need.delete(c):L.need.add(c);
  fx.note(penta(L.on.filter(v=>v).length%10),.04,1.4);if(this.won())fx.done();check();return false},
 hint(){const c=[...L.need][0];if(c!==undefined){L.hint={c,t:performance.now()};say('Prova a toccare quella che pulsa')}},
 status(){return null},
 draw(t,dt,now){board();const N=L.cols*L.rows;
  for(let i=0;i<N;i++){L.vis[i]+=(L.on[i]-L.vis[i])*Math.min(1,dt*7);L.pop[i]=Math.max(0,L.pop[i]-dt*3);
   const v=L.vis[i],[x,y]=center(i),R=cs*.27*(1+.08*L.pop[i]);
   ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y-R*1.15);ctx.lineTo(x,y-cs*.48);ctx.stroke();
   ctx.save();if(v>.05){ctx.shadowColor='#ffc35e';ctx.shadowBlur=34*v}
   ctx.fillStyle=`rgba(255,${Math.round(150+60*v)},${Math.round(90+30*v)},${.08+.82*v})`;rr(x-R*.75,y-R,R*1.5,R*2,R*.6);ctx.fill();ctx.restore();
   ctx.strokeStyle=`rgba(255,230,180,${.25+.5*v})`;ctx.lineWidth=1.5;rr(x-R*.75,y-R,R*1.5,R*2,R*.6);ctx.stroke();
   ctx.fillStyle='rgba(255,255,255,.22)';rr(x-R*.4,y-R*1.18,R*.8,R*.2,2);ctx.fill();rr(x-R*.4,y+R*.98,R*.8,R*.2,2);ctx.fill();
   if(v>.05){ctx.fillStyle=`rgba(255,250,225,${v*(.8+.2*Math.sin(t*6+i))})`;ctx.beginPath();ctx.ellipse(x,y+R*.15,R*.18,R*.32,0,0,7);ctx.fill()}}
  if(L.hint){const e=(now-L.hint.t)/3000;if(e>1)L.hint=null;else{const a=Math.sin(e*Math.PI);this.aff(L.hint.c).forEach(q=>{const[x,y]=center(q),main=q===L.hint.c;ctx.strokeStyle=`rgba(255,255,255,${a*(main?.8:.3)})`;ctx.lineWidth=main?2.5:1.5;circle(x,y,cs*.42+(main?Math.sin(now/200)*3:0));ctx.stroke()})}}}
};
