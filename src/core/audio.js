// Generative audio: ambient music, soft sound effects and synthesized nature soundscapes. Subscribes to the bus.
import {on} from './bus.js';
import {store} from './store.js';
import {PENTA,penta,mtof} from './util.js';

const PROG=[[0,7,11,16,26],[-3,4,9,12,19],[-7,5,9,12,16],[-5,2,7,14,17]];
/** Nature layers for each scenery (theme.fx). */
const NATURE={stars:['wind','crickets'],fireflies:['crickets','water'],petals:['birds','wind'],leaves:['rain'],bubbles:['waves'],aurora:['wind']};

export const A={ctx:null,root:48,ci:0,music:store.get('music',true),sfx:store.get('sfx',true),natVol:store.get('natVol',.5),layers:[],kinds:[],
 init(){if(this.ctx)return;const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return;
  const c=this.ctx=new C(),bus=(v,...to)=>{const g=c.createGain();g.gain.value=v;to.forEach(t=>g.connect(t));return g};
  const comp=c.createDynamicsCompressor();comp.connect(c.destination);this.master=bus(.9,comp);
  this.rev=c.createConvolver();this.rev.buffer=this.buffer(5,(i,n)=>(Math.random()*2-1)*Math.pow(1-i/n,2.6));this.rev.connect(bus(.7,this.master));
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;lp.connect(this.master);lp.connect(this.rev);
  this.mus=bus(this.music?.55:0,lp);this.fxb=bus(this.sfx?.7:0,this.master,this.rev);this.nat=bus(this.natVol*.9,this.master);
  this.noise=this.buffer(2,()=>Math.random()*2-1);
  this.next=c.currentTime+.3;const loop=()=>{if(c.state==='running'){while(this.next<c.currentTime+1.5){this.bar(this.next);this.next+=8}this.creatures()}setTimeout(loop,500)};loop();
  if(this.pending)this.setNature(this.pending)},
 buffer(sec,f){const c=this.ctx,n=Math.floor(c.sampleRate*sec),b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const x=b.getChannelData(ch);for(let i=0;i<n;i++)x[i]=f(i,n)}return b},
 osc(type,f,t,dur,to){const o=this.ctx.createOscillator();o.type=type;o.frequency.value=f;o.connect(to);o.start(t);o.stop(t+dur+.1);return o},
 env(t,peak,att,dec,to){const g=this.ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+att+dec);g.connect(to);return g},
 pad(m,t,dur){const g=this.ctx.createGain(),v=.018;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+3);g.gain.setValueAtTime(v,t+dur-4);g.gain.linearRampToValueAtTime(0,t+dur);g.connect(this.mus);
  [['sine',0],['triangle',6],['triangle',-6]].forEach(([ty,dt])=>{this.osc(ty,mtof(m),t,dur,g).detune.value=dt})},
 bell(m,t,vol,bus,dec=2.4){const g=this.env(t,vol,.012,dec,bus),g2=this.ctx.createGain();g2.gain.value=.25;g2.connect(g);this.osc('sine',mtof(m),t,dec,g);this.osc('sine',mtof(m)*2.002,t,dec,g2)},
 bar(t){PROG[this.ci++%PROG.length].forEach(s=>this.pad(this.root+s,t,9.5));
  for(let i=1+Math.floor(Math.random()*3);i>0;i--)this.bell(this.root+24+PENTA[Math.floor(Math.random()*5)]+12*Math.floor(Math.random()*1.6),t+1+Math.random()*6.5,.035,this.mus,3.5)},
 ok(){return this.ctx&&this.ctx.state==='running'},
 note(rel,vol=.035,dec=1.2){if(this.ok())this.bell(this.root+24+rel,this.ctx.currentTime,vol,this.fxb,dec)},
 seq(steps,gap,vol,dec){if(!this.ok())return;const t=this.ctx.currentTime;steps.forEach((s,i)=>this.bell(this.root+s,t+i*gap,vol,this.fxb,dec))},
 breath(up,dur){if(!this.ok())return;const c=this.ctx,t=c.currentTime,g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.03,t+dur*.5);g.gain.linearRampToValueAtTime(0,t+dur);g.connect(this.fxb);
  [0,7].forEach(s=>this.osc('sine',mtof(this.root+(up?12:7)+s),t,dur,g))},

 /* ---- Nature: filtered noise beds (rain, waves, wind, water) and scheduled creatures (crickets, birds) ---- */
 bed(kind){const c=this.ctx,src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),out=c.createGain();src.buffer=this.noise;src.loop=true;
  const P={rain:['highpass',900,.4,.11],waves:['lowpass',600,.7,.16],wind:['bandpass',450,.9,.12],water:['lowpass',320,.6,.08]}[kind];
  f.type=P[0];f.frequency.value=P[1];f.Q.value=P[2];g.gain.value=P[3];src.connect(f);f.connect(g);g.connect(out);out.connect(this.nat);
  const lfo=(hz,depth,param)=>{const o=c.createOscillator(),d=c.createGain();o.frequency.value=hz;d.gain.value=depth;o.connect(d);d.connect(param);o.start();return o};
  const mods=kind==='waves'?[lfo(.09,.12,g.gain)]:kind==='wind'?[lfo(.05,300,f.frequency),lfo(.07,.06,g.gain)]:kind==='water'?[lfo(.3,.03,g.gain)]:[];
  out.gain.setValueAtTime(0,c.currentTime);out.gain.linearRampToValueAtTime(1,c.currentTime+3);src.start();return{out,stop:()=>[src,...mods].forEach(n=>n.stop())}},
 creatures(){const c=this.ctx,t=c.currentTime;this.natNext??=t;if(this.natNext>t+1)return;this.natNext=t+.6+Math.random()*1.4;
  if(this.kinds.includes('crickets'))for(let k=0;k<3;k++)this.osc('sine',4300+Math.random()*300,this.natNext+k*.07,.04,this.env(this.natNext+k*.07,.012,.005,.04,this.nat));
  if(this.kinds.includes('birds')&&Math.random()<.35){const t0=this.natNext,n=2+Math.floor(Math.random()*3);for(let k=0;k<n;k++){const s=t0+k*.16,o=this.osc('sine',2600,s,.12,this.env(s,.02,.01,.12,this.nat));o.frequency.setValueAtTime(2400+Math.random()*600,s);o.frequency.exponentialRampToValueAtTime(3600+Math.random()*900,s+.1)}}},
 setNature(fx){if(!this.ctx){this.pending=fx;return}const kinds=NATURE[fx]||[];if(kinds.join()===this.kinds.join())return;const t=this.ctx.currentTime;
  this.layers.forEach(l=>{l.out.gain.setTargetAtTime(0,t,.8);setTimeout(l.stop,4000)});this.kinds=kinds;this.layers=kinds.filter(k=>k!=='crickets'&&k!=='birds').map(k=>this.bed(k))},

 setMusic(v){this.music=v;store.set('music',v);this.ctx&&this.mus.gain.setTargetAtTime(v?.55:0,this.ctx.currentTime,.6)},
 setSfx(v){this.sfx=v;store.set('sfx',v);this.ctx&&this.fxb.gain.setTargetAtTime(v?.7:0,this.ctx.currentTime,.1)},
 setNatVol(v){this.natVol=v;store.set('natVol',v);this.ctx&&this.nat.gain.setTargetAtTime(v*.9,this.ctx.currentTime,.2)}
};

export function wireAudio(){
 on('tick',n=>A.note(penta((n-1)%10),.03,.9));
 on('note',(rel,vol,dec)=>A.note(rel,vol,dec));
 on('soft',()=>A.note(-5,.03,1.6));
 on('done',()=>A.seq([24,28,31,36],.09,.05,2.2));
 on('won',()=>A.seq([24,28,31,35,38,43,48],.13,.045,3));
 on('lost',()=>A.seq([26,23,19],.3,.035,2.5));
 on('breath',(up,dur)=>A.breath(up,dur));
 on('theme',th=>{A.root=th.root;A.setNature(th.fx)});
 document.addEventListener('visibilitychange',()=>A.ctx&&(document.hidden?A.ctx.suspend():A.ctx.resume()));
}
