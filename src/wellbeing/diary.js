// Stress diary: every 1–10 answer is stored per session; the sheet shows start → end for recent sessions.
import {store} from '../core/store.js';
import {$} from '../ui/dom.js';
const KEY='diary',MAX=400;
let session=Date.now();
export const newSession=()=>{session=Date.now()};
export function record(v){const d=store.get(KEY,[]);d.push({t:Date.now(),s:session,v});store.set(KEY,d.slice(-MAX))}
/** Recent sessions as {s, first, last, n}, newest first. */
export function sessions(limit=12){const by=new Map();for(const e of store.get(KEY,[])){const x=by.get(e.s)||{s:e.s,first:e.v,n:0};x.last=e.v;x.n++;by.set(e.s,x)}return[...by.values()].reverse().slice(0,limit)}
const pos=v=>`${(v-1)/9*100}%`;
const when=s=>new Date(s).toLocaleString('it-IT',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
export function renderDiary(){const ss=sessions(),done=ss.filter(x=>x.n>1);
 if(!ss.length){$('diaryBody').innerHTML='<p class="intro">Ancora nessun voto. Ogni volta che rispondi alla domanda sullo stress, il voto arriva qui e vedi come cambia mentre giochi.</p>';return}
 const avg=done.length?done.reduce((a,x)=>a+x.last-x.first,0)/done.length:0,abs=Math.abs(avg).toFixed(1).replace('.',',');
 const head=!done.length?'Rispondi di nuovo alla fine di una partita per vedere come cambia lo stress.':avg<-.05?`Nelle ultime ${done.length} sessioni lo stress è sceso in media di ${abs} punti.`:avg>.05?`Nelle ultime ${done.length} sessioni lo stress è salito in media di ${abs} punti. Va bene anche così.`:`Nelle ultime ${done.length} sessioni lo stress è rimasto stabile.`;
 $('diaryBody').innerHTML=`<p class="dhead">${head}</p><div class="dleg"><span><i class="ds"></i>inizio</span><span><i class="de"></i>fine</span></div>`+
  ss.map(x=>{const lo=Math.min(x.first,x.last),hi=Math.max(x.first,x.last),txt=x.n>1?`${x.first} → ${x.last}`:`${x.first}`;
   return`<div class="drow" title="${when(x.s)}: ${txt}"><span class="dwhen">${when(x.s)}</span><span class="dtrack">${x.n>1?`<i class="dline" style="left:${pos(lo)};width:calc(${pos(hi)} - ${pos(lo)})"></i><i class="ddot ds" style="left:${pos(x.first)}"></i><i class="ddot de" style="left:${pos(x.last)}"></i>`:`<i class="ddot ds" style="left:${pos(x.first)}"></i>`}</span><b>${txt}</b></div>`}).join('')+
  '<div class="daxis"><span>1 · calma</span><span>10 · tanto stress</span></div>'}
