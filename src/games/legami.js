// Legàmi: connect pairs (variants: associations, twins, colours)
import {COLORS,EF,L,PAIRS,board,burst,cellAt,center,check,circle,cs,ctx,emo,fx,grid,last,nbr,ox,oy,rgba,rr,say,shuffle,spend,walk} from './kit.js';
export default {id:'legami',bands:['low', 'mid', 'high'],name:'Legàmi',icon:'🧵',short:'Unisci le coppie: i fili non si incrociano',how:'Trascina il dito da una figura alla sua compagna. I fili non possono incrociarsi.',budget:true,
 gen(n,r){
  const v=r()<.5?'associa':r()<.5?'gemelli':'colori';
  const cols=5+Math.min(1,Math.floor(n/15)),rows=cols+2,N=cols*rows;
  let want=Math.min(6,3+Math.floor(n/8));
  const nb=c=>[0,1,2,3].map(d=>nbr(c,d,cols,rows)).filter(x=>x>=0);
  const man=(a,b)=>Math.abs(a%cols-b%cols)+Math.abs(Math.floor(a/cols)-Math.floor(b/cols));
  for(let att=0;att<200;att++){
   if(att&&att%25===0&&want>3)want--;
   const occ=new Array(N).fill(-1),sol=[];let ok=true;
   for(let p=0;p<want&&ok;p++){
    let path=null;
    for(let t=0;t<80&&!path;t++){
     const em=[];for(let i=0;i<N;i++)if(occ[i]<0)em.push(i);if(em.length<4)break;
     const s=em[Math.floor(r()*em.length)],target=4+Math.floor(r()*(cols+3)),pth=[s],used=new Set(pth);let last=-1;
     while(pth.length<target){const cur=pth[pth.length-1],opts=nb(cur).filter(c=>occ[c]<0&&!used.has(c));if(!opts.length)break;
      const st=last>=0?cur+(cur-last):-1;const nx=(opts.includes(st)&&r()<.55)?st:opts[Math.floor(r()*opts.length)];last=cur;pth.push(nx);used.add(nx)}
     if(pth.length>=4&&man(pth[0],pth[pth.length-1])>=2)path=pth;
    }
    if(!path){ok=false;break}
    path.forEach(c=>occ[c]=p);sol.push(path);
   }
   if(!ok)continue;
   const rocks=new Set();
   if(n>=20&&r()<.35){const free=[];for(let i=0;i<N;i++)if(occ[i]<0)free.push(i);shuffle(free,r).slice(0,1+Math.floor(r()*2)).forEach(c=>rocks.add(c))}
   const emo=shuffle(PAIRS,r),cl=shuffle(COLORS,r),epMap={};
   const pairs=sol.map((s,p)=>{const e=[s[0],s[s.length-1]];epMap[e[0]]=p;epMap[e[1]]=p;
    const em=v==='colori'?null:v==='gemelli'?[emo[p][0],emo[p][0]]:(r()<.5?emo[p]:[emo[p][1],emo[p][0]]);return{e,em,color:cl[p%cl.length],sol:s}});
   const S=sol.reduce((a,s)=>a+s.length-1,0);
   return{cols,rows,pairs,epMap,rocks,inkMax:Math.ceil(S*2.2)+cols*3,paths:pairs.map(()=>[]),drag:null,hint:null,
    vn:{associa:'Associazioni',gemelli:'Gemelli',colori:'Colori'}[v],tip:{associa:'Unisci le cose che vanno insieme',gemelli:'Unisci le figure uguali',colori:'Unisci i puntini dello stesso colore'}[v]};
  }},
 layout(){grid(L.cols,L.rows)},
 isDone(p){const pa=L.paths[p];if(pa.length<2)return false;const a=pa[0],b=pa[pa.length-1];return a!==b&&L.epMap[a]===p&&L.epMap[b]===p},
 won(){return L.pairs.every((_,p)=>this.isDone(p))},
 stepTo(p,c){const pa=L.paths[p];
  if(pa.length>=2&&c===pa[pa.length-2]){pa.pop();return true}
  const i=pa.indexOf(c);if(i>=0){pa.length=i+1;return true}
  if(this.isDone(p)||L.rocks.has(c))return false;
  const ep=L.epMap[c];if(ep!==undefined&&ep!==p)return false;
  if(!spend())return false;
  L.paths.forEach((q,k)=>{if(k!==p){const j=q.indexOf(c);if(j>0)q.length=j}});
  pa.push(c);fx.tick(pa.length);
  if(ep===p){fx.done();burst(c,L.pairs[p].color,14);L.drag=null;if(this.won())check()}
  return true},
 down(x,y){const c=cellAt(x,y);if(c<0)return false;const ep=L.epMap[c];
  if(ep!==undefined){L.paths[ep]=[c];L.drag={p:ep};fx.tick(1)}
  else L.paths.some((q,k)=>{const i=q.indexOf(c);if(i>0){q.length=i+1;L.drag={p:k};return true}});
  return!!L.drag},
 move(x,y){walk(()=>L.drag?last(L.paths[L.drag.p]):null,cellAt(x,y),c=>!!L.drag&&this.stepTo(L.drag.p,c))},
 up(){L.drag=null;check()},
 hint(){const p=L.pairs.findIndex((_,i)=>!this.isDone(i));if(p>=0){L.hint={p,t:performance.now()};say('Segui il filo tratteggiato')}},
 status(){return null},
 draw(t,dt,now){const{cols,rows}=L;board();
  ctx.fillStyle='rgba(255,255,255,.11)';for(let i=0;i<cols*rows;i++){if(L.rocks.has(i))continue;const[x,y]=center(i);circle(x,y,Math.max(1.5,cs*.045));ctx.fill()}
  L.rocks.forEach(c=>{const[x,y]=center(c);ctx.fillStyle='rgba(20,22,30,.7)';ctx.beginPath();ctx.ellipse(x,y+cs*.06,cs*.34,cs*.26,0,0,7);ctx.fill();ctx.fillStyle='rgba(150,150,165,.35)';ctx.beginPath();ctx.ellipse(x,y,cs*.32,cs*.25,0,0,7);ctx.fill()});
  L.paths.forEach((pa,p)=>{if(pa.length<2)return;ctx.fillStyle=rgba(L.pairs[p].color,this.isDone(p)?.13:.06);pa.forEach(c=>{rr(ox+(c%cols)*cs+3,oy+Math.floor(c/cols)*cs+3,cs-6,cs-6,cs*.22);ctx.fill()})});
  const line=path=>{ctx.beginPath();path.forEach((c,i)=>{const[x,y]=center(c);i?ctx.lineTo(x,y):ctx.moveTo(x,y)})};
  if(L.hint){const e=(now-L.hint.t)/3500;if(e>1||this.isDone(L.hint.p))L.hint=null;else{ctx.save();ctx.globalAlpha=Math.sin(e*Math.PI)*.8;ctx.setLineDash([cs*.12,cs*.16]);ctx.lineDashOffset=-now/40;ctx.strokeStyle=L.pairs[L.hint.p].color;ctx.lineWidth=cs*.1;ctx.lineCap='round';line(L.pairs[L.hint.p].sol);ctx.stroke();ctx.restore()}}
  L.paths.forEach((pa,p)=>{if(pa.length<2)return;const d=this.isDone(p),col=L.pairs[p].color;ctx.save();ctx.strokeStyle=col;ctx.globalAlpha=d?.95:.78;ctx.lineWidth=cs*.26;ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor=col;ctx.shadowBlur=d?18:8;line(pa);ctx.stroke();ctx.restore()});
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${Math.round(cs*.46)}px ${EF}`;
  L.pairs.forEach((pr,p)=>{const d=this.isDone(p),act=L.drag&&L.drag.p===p;pr.e.forEach((c,k)=>{const[x,y]=center(c),R=cs*.41*(d?1+.05*Math.sin(t*2.2+p):act?1.07:1);
   ctx.save();ctx.shadowColor=pr.color;ctx.shadowBlur=d?22:act?16:6;ctx.fillStyle=rgba(pr.color,d?.38:.2);circle(x,y,R);ctx.fill();ctx.restore();
   ctx.lineWidth=2;ctx.strokeStyle=rgba(pr.color,.9);circle(x,y,R);ctx.stroke();
   if(pr.em)emo(pr.em[k],x,y+cs*.03);else{ctx.fillStyle=pr.color;circle(x,y,R*.55);ctx.fill()}})})}
};
