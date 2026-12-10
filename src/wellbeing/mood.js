// Stress check (1–10): tunes which games appear, their difficulty, light and breathing; every answer goes to the diary.
import {emit,fx} from '../core/bus.js';
import {store} from '../core/store.js';
import {hsl} from '../core/util.js';
import {GAMES} from '../games/index.js';
import {$,show} from '../ui/dom.js';
import {bodyScan} from './body.js';
import {record} from './diary.js';

export let stress=null;
const band=v=>v>=8?'high':v>=4?'mid':'low';
export const stressZen=()=>stress!==null&&stress>=8;
export const diffN=n=>stress===null?n:stress>=8?Math.min(n,6):stress>=4?Math.min(n,24):n;
/** Games suited to the current stress band (each game declares its bands). */
export function modePool(ids){if(stress===null)return ids;const p=ids.filter(k=>GAMES[k].bands.includes(band(stress)));return p.length>=2?p:ids}
const TXT={low:"Va già abbastanza bene. Ti propongo enigmi un po' più vivaci, per tenere la mente sveglia senza fretta.",
 mid:"Un po' di carico, è normale. Ti propongo giochi tranquilli e piccoli enigmi, con un respiro tra un livello e l'altro.",
 high:"Giornata pesante. Andiamo piano: giochi semplici e lenti, luce infinita (non si perde mai) e due respiri tra un livello e l'altro. Se vuoi, comincia con un body scan."};
let cb=null,sel=null,again=false;
export function askMood(isAgain,then){cb=then;sel=null;again=isAgain&&stress!==null;
 $('moodT').textContent=again?'Come va adesso?':'Come ti senti?';
 $('moodP').textContent=again?`Prima eri a ${stress}. Quanto stress senti adesso, da 1 a 10?`:'Quanto stress senti in questo momento, da 1 a 10?';
 $('moodR').textContent='';$('moodGo').hidden=$('moodScan').hidden=true;document.querySelectorAll('.sc').forEach(b=>b.classList.remove('on'));show('mood')}
function close(next){show('mood',false);const f=cb;cb=null;setTimeout(()=>(next||f||(()=>{}))(f),300)}
function apply(){if(sel===null)return;stress=sel;store.set('lastStress',sel);record(sel);emit('hud')}
export function initMood(){
 $('scale').innerHTML=[...Array(10)].map((_,i)=>{const v=i+1,[r,g,b]=hsl(170-v*15,55,58);return`<button class="sc" data-v="${v}" style="--c:rgb(${r},${g},${b})" aria-label="${v}">${v}</button>`}).join('');
 document.querySelectorAll('.sc').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;sel=v;document.querySelectorAll('.sc').forEach(x=>x.classList.toggle('on',x===b));fx.tick(11-v);
  const pre=!again?'':v<stress?`Da ${stress} a ${v}: il corpo sta rallentando. `:v===stress?'Stesso livello di prima, va bene così. ':'Va bene anche così, si va avanti con calma. ';
  $('moodR').textContent=pre+TXT[band(v)];$('moodGo').hidden=false;$('moodScan').hidden=v<7});
 $('moodGo').onclick=()=>{apply();close()};
 $('moodScan').onclick=()=>{apply();close(f=>bodyScan(f||(()=>{})))};
 $('moodSkip').onclick=()=>close();
}
