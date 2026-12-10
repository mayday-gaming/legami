// Tessere: sliding puzzle 3×3 (numbers, moon phases, gradient)
import {EF,L,board,cellAt,center,check,cs,ctx,emo,fx,grid,hsl,last,nbr,rgba,rr,say} from './kit.js';
const MOONS=['🌑','🌒','🌓','🌔','🌕','🌖','🌗','🌘'];
export function solve8(start){const key=a=>a.join(','),h=a=>{let s=0;for(let i=0;i<9;i++){const v=a[i];if(v!==8)s+=Math.abs(i%3-v%3)+Math.abs(Math.floor(i/3)-Math.floor(v/3))}return s};
 const heap=[],push=n=>{heap.push(n);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p].f<=heap[i].f)break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},
 pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l].f<heap[m].f)m=l;if(r<heap.length&&heap[r].f<heap[m].f)m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
 const seen=new Map();push({a:start,g:0,f:h(start),first:-1});let it=0;
 while(heap.length&&it++<150000){const n=pop(),k=key(n.a);if(seen.has(k))continue;seen.set(k,1);if(h(n.a)===0)return n.first;const b=n.a.indexOf(8);
  for(let d=0;d<4;d++){const q=nbr(b,d,3,3);if(q<0)continue;const a=n.a.slice();[a[b],a[q]]=[a[q],a[b]];if(!seen.has(key(a)))push({a,g:n.g+1,f:n.g+1+h(a),first:n.first<0?q:n.first})}}
 return -1}
export default {id:'tessere',bands:['low'],name:'Tessere',icon:'🧩',short:'Rimetti in ordine le tessere',how:'Tocca una tessera accanto allo spazio vuoto per farla scorrere. Rimettile in ordine da sinistra a destra, dall\'alto in basso.',budget:false,
 gen(n,r){const v=r()<.4?'numeri':r()<.5?'lune':'sfumatura';let cur;
  do{cur=[...Array(9).keys()];let b=8,prev=-1;const moves=14+Math.min(26,n*2);for(let i=0;i<moves;i++){const opts=[0,1,2,3].map(d=>nbr(b,d,3,3)).filter(q=>q>=0&&q!==prev);const q=opts[Math.floor(r()*opts.length)];[cur[b],cur[q]]=[cur[q],cur[b]];prev=b;b=q}}while(cur.every((x,i)=>x===i));
  return{cols:3,rows:3,cur,v,h0:r()*360,off:[...Array(9)].map(()=>[0,0]),hintC:-1,hintT:0,vn:{numeri:'Numeri',lune:'Fasi lunari',sfumatura:'Sfumatura'}[v],
   tip:{numeri:'Metti i numeri da 1 a 8',lune:'Dalla luna nuova 🌑 alla calante 🌘',sfumatura:'Ricomponi la sfumatura: il numerino ti aiuta'}[v]}},
 layout(){grid(3,3,110)},
 won(){return L.cur.every((x,i)=>x===i)},
 slide(c){let b=L.cur.indexOf(8);const sameRow=Math.floor(b/3)===Math.floor(c/3),sameCol=b%3===c%3;if(c===b||!(sameRow||sameCol))return false;
  while(b!==c){const nx=sameRow?b+Math.sign(c-b):b+3*Math.sign(c-b);const[bx,by]=center(b),[nxx,nyy]=center(nx);[L.cur[b],L.cur[nx]]=[L.cur[nx],L.cur[b]];L.off[b]=[nxx-bx,nyy-by];b=nx}
  fx.tick(3+L.cur.filter((x,i)=>x===i).length);if(this.won())fx.done();check();return true},
 down(x,y){const c=cellAt(x,y);if(c>=0&&!this.slide(c))fx.soft();return false},
 hint(){const m=solve8(L.cur.slice());if(m>=0){L.hintC=m;L.hintT=performance.now();say('Tocca la tessera che pulsa')}},
 status(){return L.tip},
 draw(t,dt,now){board();ctx.textAlign='center';ctx.textBaseline='middle';
  for(let c=0;c<9;c++){const id=L.cur[c];if(id===8)continue;const o=L.off[c];o[0]*=Math.max(0,1-dt*12);o[1]*=Math.max(0,1-dt*12);const[x0,y0]=center(c),x=x0+o[0],y=y0+o[1],w=cs-8;
   const[R,G,B2]=hsl(L.h0+id*(L.v==='sfumatura'?14:40),L.v==='sfumatura'?60:45,L.v==='sfumatura'?72-id*4:30);
   ctx.save();ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=8;ctx.fillStyle=`rgb(${R},${G},${B2})`;rr(x-w/2,y-w/2,w,w,14);ctx.fill();ctx.restore();
   ctx.strokeStyle=id===c?'rgba(255,231,168,.7)':'rgba(255,255,255,.15)';ctx.lineWidth=1.5;rr(x-w/2,y-w/2,w,w,14);ctx.stroke();
   if(L.v==='lune'){ctx.font=`${Math.round(cs*.5)}px ${EF}`;emo(MOONS[id],x,y+2)}
   else if(L.v==='numeri'){ctx.fillStyle='#fff';ctx.font=`700 ${Math.round(cs*.4)}px Nunito,sans-serif`;ctx.fillText(id+1,x,y+1)}
   else{ctx.fillStyle='rgba(0,0,0,.35)';ctx.font=`700 ${Math.round(cs*.16)}px Nunito,sans-serif`;ctx.fillText(id+1,x+w*.32,y+w*.32)}
   if(c===L.hintC&&now-L.hintT<2600){ctx.strokeStyle=`rgba(255,255,255,${.5+.4*Math.sin(now/150)})`;ctx.lineWidth=3;rr(x-w/2-3,y-w/2-3,w+6,w+6,16);ctx.stroke()}}}
};
