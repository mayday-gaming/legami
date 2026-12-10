// Mindful body release: notice an area, soften it, let it fall heavy, paced by three breaths.
import {emit} from '../core/bus.js';
import {deck} from '../core/store.js';
import {BODY,WHOLE,SCAN} from '../data/content.js';
import {$,show} from '../ui/dom.js';

const fig=z=>`<g fill="none" stroke="rgba(255,255,255,.24)" stroke-linecap="round"><circle cx="50" cy="19" r="12" fill="rgba(255,255,255,.07)" stroke-width="2"/><path d="M50 31v11" stroke-width="9"/><path d="M30 46Q50 40 70 46L73 110Q50 118 27 110Z" fill="rgba(255,255,255,.07)" stroke-width="2"/><path d="M32 50L20 104M68 50L80 104" stroke-width="9"/><path d="M41 114L39 194M59 114L61 194" stroke-width="12"/></g>${z.pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.5" class="dot"/>`).join('')}<text x="50" y="208" text-anchor="middle" fill="rgba(255,255,255,.55)" font-size="10" font-family="Nunito,sans-serif">${z.back?'vista da dietro':z.sign?'vista davanti':''}</text>`;
let cb=null,queue=[],timer=null,total=0,done=false;
const ease='cubic-bezier(.45,0,.55,1)';

function guide(z,kick){clearTimeout(timer);done=false;const orb=$('bcOrb'),line=$('bcLine');
 $('bcKick').textContent=kick;$('bcName').textContent=z.nm;$('bcWhere').textContent=z.where;$('bcSign').textContent=z.sign;['bcSignH','bcSign'].forEach(id=>$(id).style.display=z.sign?'':'none');
 $('bcFig').innerHTML=fig(z);$('bcNext').textContent=queue.length?'Avanti':'Salta';line.textContent='';$('bcCue').textContent='Trova una posizione comoda…';
 orb.style.transition='none';orb.style.transform='scale(.5)';show('bodyCard');$('bodyCard').querySelector('.bc').scrollTop=0;
 const breathe=i=>{if(i>=z.go.length){done=true;$('bcCue').textContent='';if(queue.length)timer=setTimeout(next,1500);else $('bcNext').textContent=total?'Fatto':'Fatto, continuo';return}
  line.classList.remove('in');void line.offsetWidth;line.textContent=z.go[i];line.classList.add('in');
  $('bcCue').textContent='Inspira…';orb.style.transition=`transform 4s ${ease}`;orb.style.transform='scale(1)';emit('breath',true,4);
  timer=setTimeout(()=>{$('bcCue').textContent=i?'Espira e lascia cadere…':'Espira…';orb.style.transition=`transform 6s ${ease}`;orb.style.transform='scale(.5)';emit('breath',false,6);timer=setTimeout(()=>breathe(i+1),6000)},4000)};
 timer=setTimeout(()=>breathe(0),900)}
function next(){clearTimeout(timer);if(queue.length){const z=queue.shift();guide(z,z===WHOLE?'Body scan · per finire':`Body scan · ${total-queue.length} di ${total-1}`);return}
 show('bodyCard',false);const f=cb;cb=null;total=0;f&&setTimeout(f,350)}
/** One random area between levels. */
export function bodyTip(then){cb=then;queue=[];total=0;guide(deck('bdeck',BODY),'Ascolta il corpo')}
/** Head-to-toe guided scan (~4 minutes), advancing on its own. */
export function bodyScan(then=()=>{}){cb=then;queue=[...SCAN,WHOLE];total=queue.length;next()}
export function initBody(){
 $('bcNext').onclick=next;
 $('bodyList').innerHTML=BODY.map(z=>`<details><summary><span>${z.nm}<small>${z.where}</small></span></summary><p><b>Come te ne accorgi.</b> ${z.sign}</p><p><b>Lascia andare.</b> <i>${z.go.join(' ')}</i></p></details>`).join('');
 $('bScan').onclick=()=>{show('bodySheet',false);bodyScan()};
}
