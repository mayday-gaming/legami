// Sentieri: rotate tiles (variants: garden, spring, locked tiles)
import {L,board,cellAt,center,check,circle,cs,ctx,fx,grid,nbr,rgba,rr,say,shuffle,spend} from './kit.js';
const rot=m=>((m<<1)|(m>>3))&15;
export default {id:'sentieri',bands:['low', 'mid'],name:'Sentieri',icon:'🌿',short:'Ruota i tasselli: nessun sentiero aperto',how:'Tocca un tassello per ruotarlo. Quando ogni sentiero si collega a un altro, il giardino si illumina.',budget:true,
 gen(n,r){const v=r()<.4?'giardino':r()<.5?'fonte':'fissi';
  const cols=4+Math.min(1,Math.floor(n/18)),rows=cols+1,N=cols*rows,sol=new Array(N).fill(0),vis=new Array(N).fill(false);
  const st=[Math.floor(r()*N)];vis[st[0]]=true;
  while(st.length){const idx=r()<.5?st.length-1:Math.floor(r()*st.length),c=st[idx];
   const ds=shuffle([0,1,2,3],r).filter(d=>{const q=nbr(c,d,cols,rows);return q>=0&&!vis[q]});
   if(!ds.length){st.splice(idx,1);continue}const d=ds[0],q=nbr(c,d,cols,rows);sol[c]|=1<<d;sol[q]|=1<<((d+2)%4);vis[q]=true;st.push(q)}
  const locked=new Set(v==='fissi'?shuffle([...Array(N).keys()],r).slice(0,Math.round(N*.3)):[]);
  let cur,bad;do{cur=sol.map((m,i)=>{if(locked.has(i))return m;let x=m;const k=r()<.45?0:1+Math.floor(r()*3);for(let j=0;j<k;j++)x=rot(x);return x});bad=cur.filter((m,i)=>m!==sol[i]).length}while(bad<(N-locked.size)/3);
  const need=cur.reduce((a,m,i)=>a+this.minRot(m,sol[i]),0);
  return{cols,rows,sol,cur,locked,src:Math.floor(r()*N),v,ang:new Array(N).fill(0),glow:new Array(N).fill(0),inkMax:Math.ceil(need*2.2)+cols*3,
   vn:{giardino:'Giardino',fonte:'Fonte',fissi:'Pietre fisse'}[v],tip:{giardino:'Ruota i tasselli: nessun sentiero aperto',fonte:"Porta l'acqua della fonte ovunque",fissi:'I tasselli scuri sono già giusti'}[v]}},
 minRot(m,s){for(let k=0;k<4;k++){if(m===s)return k;m=rot(m)}return 0},
 layout(){grid(L.cols,L.rows,92)},
 linked(c){const m=L.cur[c];for(let d=0;d<4;d++)if(m&(1<<d)){const q=nbr(c,d,L.cols,L.rows);if(q<0||!(L.cur[q]&(1<<((d+2)%4))))return false}return true},
 reach(){const seen=new Set([L.src]),q=[L.src];while(q.length){const c=q.pop();for(let d=0;d<4;d++)if(L.cur[c]&(1<<d)){const nb=nbr(c,d,L.cols,L.rows);if(nb>=0&&!seen.has(nb)&&(L.cur[nb]&(1<<((d+2)%4)))){seen.add(nb);q.push(nb)}}}return seen},
 won(){return L.cur.every((_,c)=>this.linked(c))},
 down(x,y){const c=cellAt(x,y);if(c<0)return false;if(L.locked.has(c)){fx.soft();return false}if(!spend())return false;L.cur[c]=rot(L.cur[c]);L.ang[c]+=1;fx.tick(1+(c%5));if(this.won())fx.done();check();return false},
 hint(){const c=L.cur.findIndex((m,i)=>m!==L.sol[i]);if(c>=0){const k=this.minRot(L.cur[c],L.sol[c]);L.cur[c]=L.sol[c];L.ang[c]+=k;fx.tick(3);say('Ho girato un tassello per te');check()}},
 status(){return null},
 draw(t,dt){board();const N=L.cols*L.rows,fonte=L.v==='fonte',re=fonte?this.reach():null;
  for(let c=0;c<N;c++){const[x,y]=center(c);L.ang[c]=Math.max(0,L.ang[c]-dt*6);const ok=fonte?re.has(c):this.linked(c);L.glow[c]+=((ok?1:0)-L.glow[c])*Math.min(1,dt*5);const g=L.glow[c],lk=L.locked.has(c);
   ctx.fillStyle=lk?'rgba(0,0,0,.25)':`rgba(255,255,255,${.04+.03*g})`;rr(x-cs/2+3,y-cs/2+3,cs-6,cs-6,cs*.18);ctx.fill();
   if(lk){ctx.fillStyle='rgba(255,255,255,.25)';circle(x-cs*.3,y-cs*.3,2.5);ctx.fill()}
   ctx.save();ctx.translate(x,y);ctx.rotate(-L.ang[c]*Math.PI/2);
   ctx.strokeStyle=fonte?`rgba(${Math.round(225-100*g)},${Math.round(230-20*g)},${Math.round(240+15*g)},${.45+.5*g})`:`rgba(${Math.round(225+30*g)},${Math.round(230-10*g)},${Math.round(240-110*g)},${.45+.5*g})`;
   ctx.lineWidth=cs*.17;ctx.lineCap='round';if(g>.3){ctx.shadowColor=fonte?'#7dd3fc':'#ffd27a';ctx.shadowBlur=14*g}
   const m=L.cur[c];let bits=0;ctx.beginPath();for(let d=0;d<4;d++)if(m&(1<<d)){bits++;const a=d*Math.PI/2-Math.PI/2;ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*cs/2,Math.sin(a)*cs/2)}ctx.stroke();
   if(bits===1){ctx.fillStyle=ctx.strokeStyle;circle(0,0,cs*.16);ctx.fill()}
   ctx.restore();
   if(fonte&&c===L.src){ctx.save();ctx.shadowColor='#7dd3fc';ctx.shadowBlur=20;ctx.fillStyle='#bae6fd';circle(x,y,cs*.2+Math.sin(t*3)*1.5);ctx.fill();ctx.restore()}}}
};
