// Template Method for round-based choice games (Intruso, Ombre, Conta): the skeleton handles rounds,
// right/wrong answers, hints, progress and tiles; each game supplies content, layout and how an option looks.
import {L,W,burstAt,check,ctx,dots,fx,hud,say,tile} from './kit.js';
/**
 * spec: {id,bands,name,icon,short,how,color,
 *   make(n,r)  -> {rounds:[{opts,ans,...}], vn, tip, ...}
 *   box(i)     -> [x,y,w,h] of option i      scene(t,dt,R) -> draws the question
 *   option(o,x,y,w,h,R,i)                      right(R) -> message after a right answer
 *   label()    -> status prefix }
 */
export function quiz(spec){return{...spec,budget:false,layout(){},
 gen(n,r){return{...spec.make(n,r),ri:0,dim:new Set(),shake:[0,0,0,0],found:false,glow:0,cols:1,rows:1}},
 won(){return L.ri>=L.rounds.length},
 down(x,y){if(L.found)return false;const R=L.rounds[L.ri];
  R.opts.forEach((_,i)=>{const[bx,by,bw,bh]=spec.box(i);if(x<bx||x>bx+bw||y<by||y>by+bh||L.dim.has(i))return;
   if(i!==R.ans){L.shake[i]=1;L.dim.add(i);fx.soft();return}
   L.found=true;fx.done();burstAt(bx+bw/2,by+bh/2,spec.color,16);const m=spec.right?.(R);if(m)say(m);
   const lv=L;setTimeout(()=>{if(L!==lv)return;L.ri++;L.dim.clear();L.found=false;L.glow=0;hud();check()},spec.pause||1600)});return false},
 hint(){if(L.found)return;const R=L.rounds[L.ri],i=R.opts.findIndex((_,k)=>k!==R.ans&&!L.dim.has(k));if(i>=0){L.dim.add(i);say('Una in meno tra cui scegliere')}},
 status(){return`${spec.label()} · ${Math.min(L.ri+1,L.rounds.length)} di ${L.rounds.length}`},
 draw(t,dt){if(this.won())return;const R=L.rounds[L.ri];if(L.found)L.glow=Math.min(1,L.glow+dt*2.5);
  ctx.textAlign='center';ctx.textBaseline='middle';spec.scene?.(t,dt,R);let bottom=0;
  R.opts.forEach((o,i)=>{L.shake[i]=Math.max(0,L.shake[i]-dt*2);let[x,y,w,h]=spec.box(i);x+=Math.sin(t*38)*7*L.shake[i];bottom=Math.max(bottom,y+h);
   const ok=L.found&&i===R.ans;ctx.globalAlpha=L.dim.has(i)?.3:L.found&&!ok?.5:1;tile(x,y,w,h,ok?spec.color:null,L.glow);spec.option(o,x,y,w,h,R,i);ctx.globalAlpha=1});
  dots(L.ri,L.rounds.length,bottom+24,spec.color,L.ri)}}}
