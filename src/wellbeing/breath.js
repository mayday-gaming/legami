// Guided breathing: data-driven techniques drive both the between-level pause and the background glow.
import {emit} from '../core/bus.js';
import {persisted,store} from '../core/store.js';
import {pick} from '../core/util.js';
import {INH,EXH} from '../data/content.js';
import {$,show} from '../ui/dom.js';
import {phrase} from './phrases.js';

export const prefs=persisted('prefs',{zen:store.get('zen',false),breath:store.get('breath',true),body:store.get('body',true),technique:'naturale'});
export const TECHNIQUES={
 naturale:{name:'Naturale',small:"L'espiro si allunga piano piano mentre giochi",steps:w=>[['in',4],['out',4+Math.min(3,w*.5)]]},
 quadrato:{name:'Quadrato',small:'4 dentro · 4 fermo · 4 fuori · 4 fermo',steps:()=>[['in',4],['hold',4],['out',4],['hold',4]]},
 t478:{name:'4-7-8',small:'4 dentro · 7 fermo · 8 fuori, per prendere sonno',steps:()=>[['in',4],['hold',7],['out',8]]},
 coerenza:{name:'Coerenza',small:'5 dentro · 5 fuori, il ritmo di un cuore calmo',steps:()=>[['in',5],['out',5]]},
 rotazione:{name:'A rotazione',small:'Una tecnica diversa a ogni pausa'}
};
const ROT=['naturale','quadrato','t478','coerenza'];
let wins=0;
export const countWin=()=>++wins;
export const technique=()=>TECHNIQUES[prefs.technique==='rotazione'?ROT[wins%ROT.length]:prefs.technique]||TECHNIQUES.naturale;
const steps=()=>technique().steps(wins);
/** 0 (empty) … 1 (full) for time t, following the current technique: drives the background glow. */
export function breathLevel(t){const st=steps(),tot=st.reduce((a,s)=>a+s[1],0);let ph=t%tot,lvl=0;
 for(const[k,d]of st){if(ph<d){const e=.5-.5*Math.cos(Math.PI*ph/d);return k==='in'?e:k==='out'?1-e:lvl}ph-=d;lvl=k==='in'?1:k==='out'?0:lvl}return 0}

const ease='cubic-bezier(.45,0,.55,1)',CUE={hold:['Trattieni piano…','Resta così…'],holdOut:['Resta vuoto, senza sforzo…','Una piccola pausa…']};
/** Breathing pause: `cycles` guided breaths, then a calming phrase, then cb. Tap to skip. */
export function breathe(cycles,title,cb){const T=technique(),st=T.steps(wins),orb=$('orb'),word=$('bWord');let done=false,tm;
 if(st.reduce((a,s)=>a+s[1],0)>14)cycles=Math.min(cycles,2);
 $('bTitle').textContent=title;word.textContent='';word.classList.remove('ph');$('bSub').textContent='';
 orb.style.transition='none';orb.style.transform='scale(.45)';void orb.offsetWidth;show('breath');
 const end=()=>{if(done)return;done=true;clearTimeout(tm);$('breath').onclick=null;show('breath',false);setTimeout(cb,400)};$('breath').onclick=end;
 const run=(k,i)=>{if(done)return;if(k>=cycles){const ph=phrase();word.classList.add('ph');word.textContent=ph;$('bSub').textContent='';tm=setTimeout(end,2600+ph.length*45);return}
  if(i>=st.length)return run(k+1,0);const[kind,d]=st[i];
  $('bSub').textContent=T.name+(cycles>1?` · respiro ${k+1} di ${cycles}`:'');
  word.textContent=kind==='in'?pick(INH):kind==='out'?pick(EXH):pick(i&&st[i-1][0]==='out'?CUE.holdOut:CUE.hold);
  if(kind!=='hold'){orb.style.transition=`transform ${d}s ${ease}`;orb.style.transform=kind==='in'?'scale(1)':'scale(.45)';emit('breath',kind==='in',d)}
  tm=setTimeout(()=>run(k,i+1),d*1000)};
 tm=setTimeout(()=>run(0,0),800)}
