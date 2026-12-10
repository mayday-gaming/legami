// Bolle: pop bubbles in order (numbers, letters, rainbow)
import {COLORS,L,W,area,burstAt,center,check,circle,ctx,fx,hud,label,rgba,say,shuffle} from './kit.js';
const RAINBOW=['#f87171','#fb923c','#facc15','#4ade80','#38bdf8','#6366f1','#c084fc'];
const ALPH='ABCDEFGHILMNOPQRSTUVZ';
export default {id:'bolle',bands:['mid', 'high'],name:'Bolle',icon:'🎈',short:'Scoppia le bolle in ordine',how:"Tocca le bolle nell'ordine indicato in basso: numeri, lettere o colori dell'arcobaleno.",budget:false,
 gen(n,r){const v=r()<.45?'numeri':r()<.55?'lettere':'arcobaleno',a=area(),R=Math.max(24,Math.min(42,Math.min(a.w,a.h)*.085));let k=4+Math.min(3,Math.floor(n/8)),desc=false,items;
  if(v==='numeri'){desc=n>4&&r()<.4;const vals=n>10&&r()<.4?shuffle([...Array(20).keys()].map(i=>i+1),r).slice(0,k):[...Array(k).keys()].map(i=>i+1);items=vals.map(x=>({v:x,label:String(x)}))}
  else if(v==='lettere'){desc=n>8&&r()<.3;items=shuffle([...ALPH].map((ch,i)=>({v:i,label:ch})),r).slice(0,k)}
  else{k=Math.min(7,k+1);items=shuffle([...Array(7).keys()],r).slice(0,k).map(i=>({v:i,label:'',color:RAINBOW[i]}))}
  const order=items.map(x=>x.v).sort((x,y)=>desc?y-x:x-y),b=[],cl=shuffle(COLORS,r);
  items.forEach((it,i)=>{let x,y,t=0;do{x=R+r()*(a.w-2*R);y=R+r()*(a.h-2*R-40)}while(t++<200&&b.some(o=>Math.hypot(o.x-x,o.y-y)<R*2.3));
   const ang=r()*6.28,sp=10+r()*14;b.push({...it,color:it.color||cl[i%9],x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,wob:0,gone:false})});
  return{b,order,idx:0,desc,R,v,cols:1,rows:1,hintT:0,vn:{numeri:'Numeri',lettere:'Lettere',arcobaleno:'Arcobaleno'}[v],
   tip:v==='arcobaleno'?"Segui i colori dell'arcobaleno, dal rosso al viola":v==='lettere'?(desc?'Dalla Z alla A':'In ordine alfabetico'):(desc?'Dal più grande al più piccolo':'Dal più piccolo al più grande')}},
 layout(){},
 won(){return L.idx>=L.order.length},
 down(x,y){const a=area();let hit=-1;L.b.forEach((b,i)=>{if(!b.gone&&Math.hypot(a.x+b.x-x,a.y+b.y-y)<L.R*1.2)hit=i});if(hit<0)return false;const b=L.b[hit];
  if(b.v===L.order[L.idx]){b.gone=true;L.idx++;fx.tick(L.idx);burstAt(a.x+b.x,a.y+b.y,b.color,12);hud();if(this.won()){fx.done();const lv=L;setTimeout(()=>L===lv&&check(),400)}}
  else{b.wob=1;fx.soft()}return false},
 hint(){L.hintT=performance.now();say('Quella che pulsa è la prossima')},
 status(){return`${L.tip} · ${L.idx}/${L.order.length}`},
 draw(t,dt,now){const a=area(),R=L.R,live=L.b.filter(b=>!b.gone),hb=a.h-40;
  live.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<R){b.x=R;b.vx=Math.abs(b.vx)}if(b.x>a.w-R){b.x=a.w-R;b.vx=-Math.abs(b.vx)}if(b.y<R){b.y=R;b.vy=Math.abs(b.vy)}if(b.y>hb-R){b.y=hb-R;b.vy=-Math.abs(b.vy)}});
  for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const p=live[i],q=live[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1,m=2*R+6;if(d<m){const k=(m-d)/2/d;p.x-=dx*k;p.y-=dy*k;q.x+=dx*k;q.y+=dy*k}}
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`700 ${Math.round(R*.78)}px Nunito,sans-serif`;
  const next=L.order[L.idx];
  L.b.forEach((b,i)=>{if(b.gone)return;b.wob=Math.max(0,b.wob-dt*2);const x=a.x+b.x,y=a.y+b.y,s=1+.1*Math.sin(t*22)*b.wob,rad=R*s*(1+.03*Math.sin(t*1.5+i)),rb=L.v==='arcobaleno';
   ctx.save();ctx.shadowColor=b.color;ctx.shadowBlur=12;ctx.fillStyle=rgba(b.color,rb?.75:.2);circle(x,y,rad);ctx.fill();ctx.restore();
   ctx.strokeStyle=rgba(b.color,.9);ctx.lineWidth=2;circle(x,y,rad);ctx.stroke();
   ctx.fillStyle='rgba(255,255,255,.4)';ctx.beginPath();ctx.ellipse(x-rad*.38,y-rad*.42,rad*.2,rad*.11,-.6,0,7);ctx.fill();
   if(b.label){ctx.fillStyle='#fff';ctx.fillText(b.label,x,y+1)}
   if(b.v===next&&now-L.hintT<2600){ctx.strokeStyle=`rgba(255,255,255,${.4+.4*Math.sin(now/150)})`;ctx.lineWidth=2;circle(x,y,rad+8);ctx.stroke()}});
  if(L.v==='arcobaleno'){const ly=a.y+a.h-14,n=L.order.length,w=n*26;L.order.forEach((v,k)=>{ctx.globalAlpha=k<L.idx?.25:1;ctx.fillStyle=RAINBOW[v];circle(W/2-w/2+13+k*26,ly,8);ctx.fill();ctx.globalAlpha=1})}}
};
