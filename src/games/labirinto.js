// Labirinto: guide the light home (garden, dark, fireflies)
import {EF,L,board,burst,cellAt,center,check,circle,cs,ctx,emo,fx,grid,hud,last,nbr,ox,oy,rgba,say,shuffle,walk} from './kit.js';
export default {id:'labirinto',bands:['low', 'mid', 'high'],name:'Labirinto',icon:'🧭',short:'Porta la luce fino alla lanterna',how:'Trascina il dito dal punto luminoso lungo i sentieri del labirinto fino alla lanterna 🏮. Puoi tornare indietro quando vuoi.',budget:false,
 gen(n,r){const v=r()<.45?'giardino':r()<.5?'buio':'lucciole',cols=5+Math.min(2,Math.floor(n/10)),rows=cols+2,N=cols*rows,open=new Array(N).fill(0),vis=new Array(N).fill(false),st=[Math.floor(r()*N)];vis[st[0]]=true;
  while(st.length){const c=st[st.length-1],ds=shuffle([0,1,2,3],r).filter(d=>{const q=nbr(c,d,cols,rows);return q>=0&&!vis[q]});if(!ds.length){st.pop();continue}const d=ds[0],q=nbr(c,d,cols,rows);open[c]|=1<<d;open[q]|=1<<((d+2)%4);vis[q]=true;st.push(q)}
  for(let i=0;i<Math.floor(N*.1);i++){const c=Math.floor(r()*N),d=Math.floor(r()*4),q=nbr(c,d,cols,rows);if(q>=0){open[c]|=1<<d;open[q]|=1<<((d+2)%4)}}
  const corners=[0,cols-1,N-cols,N-1],start=corners[Math.floor(r()*4)],dist=new Array(N).fill(-1),q=[start];dist[start]=0;
  while(q.length){const c=q.shift();for(let d=0;d<4;d++)if(open[c]&(1<<d)){const nb=nbr(c,d,cols,rows);if(nb>=0&&dist[nb]<0){dist[nb]=dist[c]+1;q.push(nb)}}}
  const goal=dist.indexOf(Math.max(...dist)),mid=[...Array(N).keys()].filter(i=>i!==start&&i!==goal&&dist[i]>1);
  const flies=new Set(v==='lucciole'?shuffle(mid,r).slice(0,3):[]);
  return{cols,rows,open,start,goal,flies,got:new Set(),path:[start],v,drag:false,fin:false,
   vn:{giardino:'Giardino',buio:'Al buio',lucciole:'Lucciole'}[v],tip:{giardino:'Porta la luce fino alla lanterna',buio:'Al buio vedi solo vicino alla tua luce',lucciole:'Raccogli le lucciole ✨, poi vai alla lanterna'}[v]}},
 layout(){grid(L.cols,L.rows,72)},
 won(){return L.fin},
 dirTo(a,b){return b===a-L.cols?0:b===a+1?1:b===a+L.cols?2:b===a-1?3:-1},
 step(c){const p=L.path,h=p[p.length-1];if(p.length>=2&&c===p[p.length-2]){p.pop();return true}
  const i=p.indexOf(c);if(i>=0){p.length=i+1;return true}
  const d=this.dirTo(h,c);if(d<0||!(L.open[h]&(1<<d)))return false;
  p.push(c);fx.tick(p.length);
  if(L.flies.has(c)&&!L.got.has(c)){L.got.add(c);fx.done();burst(c,'#fde68a',10);hud()}
  if(c===L.goal){if(L.got.size===L.flies.size){L.fin=true;L.drag=false;burst(c,'#ffcf6e',18);check()}else say('Prima raccogli le lucciole ✨')}
  return true},
 down(x,y){const c=cellAt(x,y);if(c<0||L.fin)return false;const i=L.path.indexOf(c);if(i<0)return false;L.path.length=i+1;L.drag=true;return true},
 move(x,y){walk(()=>L.drag?last(L.path):null,cellAt(x,y),c=>this.step(c))},
 up(){L.drag=false},
 hint(){const N=L.cols*L.rows,h=L.path[L.path.length-1],targets=[...L.flies].filter(f=>!L.got.has(f));const tg=targets.length?targets[0]:L.goal;
  const prev=new Array(N).fill(-1),q=[h],seen=new Set([h]);while(q.length){const c=q.shift();if(c===tg)break;for(let d=0;d<4;d++)if(L.open[c]&(1<<d)){const nb=nbr(c,d,L.cols,L.rows);if(nb>=0&&!seen.has(nb)){seen.add(nb);prev[nb]=c;q.push(nb)}}}
  const route=[];let c=tg;while(c!==h&&c>=0){route.unshift(c);c=prev[c]}route.slice(0,3).forEach(s=>this.step(s));say('Ti ho fatto fare qualche passo')},
 status(){return L.v==='lucciole'?`Lucciole ${L.got.size} di ${L.flies.size}`:null},
 draw(t,dt){board();const{cols,rows}=L,wl=Math.max(3,cs*.1);
  const line=()=>{ctx.beginPath();L.path.forEach((c,i)=>{const[x,y]=center(c);i?ctx.lineTo(x,y):ctx.moveTo(x,y)})};
  ctx.save();ctx.strokeStyle='#ffd98a';ctx.globalAlpha=.85;ctx.lineWidth=cs*.22;ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor='#ffcf6e';ctx.shadowBlur=14;line();ctx.stroke();ctx.restore();
  ctx.strokeStyle='rgba(190,230,200,.55)';ctx.lineWidth=wl;ctx.lineCap='round';ctx.beginPath();
  for(let c=0;c<cols*rows;c++){const x=ox+(c%cols)*cs,y=oy+Math.floor(c/cols)*cs,m=L.open[c];
   if(!(m&1)){ctx.moveTo(x,y);ctx.lineTo(x+cs,y)}if(!(m&8)){ctx.moveTo(x,y);ctx.lineTo(x,y+cs)}
   if(c%cols===cols-1&&!(m&2)){ctx.moveTo(x+cs,y);ctx.lineTo(x+cs,y+cs)}if(Math.floor(c/cols)===rows-1&&!(m&4)){ctx.moveTo(x,y+cs);ctx.lineTo(x+cs,y+cs)}}
  ctx.stroke();
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${Math.round(cs*.5)}px ${EF}`;
  L.flies.forEach(f=>{if(L.got.has(f))return;const[x,y]=center(f);ctx.globalAlpha=.7+.3*Math.sin(t*3+f);emo('✨',x,y);ctx.globalAlpha=1});
  const h=L.path[L.path.length-1],[hx,hy]=center(h);
  if(L.v==='buio'){for(let c=0;c<cols*rows;c++){const[x,y]=center(c),d=Math.hypot(x-hx,y-hy)/cs,a=Math.min(.9,Math.max(0,(d-1.4)/1.3));if(a>0){ctx.fillStyle=`rgba(3,5,14,${a})`;ctx.fillRect(x-cs/2-.5,y-cs/2-.5,cs+1,cs+1)}}}
  const[gx,gy]=center(L.goal);ctx.save();ctx.shadowColor='#ffcf6e';ctx.shadowBlur=20+8*Math.sin(t*2);emo('🏮',gx,gy);ctx.restore();
  ctx.save();ctx.shadowColor='#fff3c4';ctx.shadowBlur=22;ctx.fillStyle='#fff7da';circle(hx,hy,cs*.2+Math.sin(t*4)*1.5);ctx.fill();ctx.restore()}
};
