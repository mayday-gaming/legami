// Settings sheet, declared as data: switches, breathing technique, nature volume and which games may appear.
import {A} from '../core/audio.js';
import {emit} from '../core/bus.js';
import {haptics} from '../core/haptics.js';
import {store} from '../core/store.js';
import {GAMES} from '../games/index.js';
import {prefs,TECHNIQUES} from '../wellbeing/breath.js';
import {$,toggleRow,toast} from './dom.js';

const IDS=Object.keys(GAMES);
export let enabled=store.get('modes',IDS).filter(k=>IDS.includes(k));
IDS.forEach(k=>{if(!store.get('known_'+k,false)){store.set('known_'+k,true);if(!enabled.includes(k))enabled.push(k)}});if(!enabled.length)enabled=IDS.slice();
const setGame=(k,v)=>{if(!v&&enabled.length===1)return toast('Almeno un gioco deve restare');enabled=v?[...enabled,k]:enabled.filter(x=>x!==k);store.set('modes',enabled)};
const SWITCHES=[
 ['Musica','',()=>A.music,v=>A.setMusic(v)],
 ['Suoni del gioco','',()=>A.sfx,v=>A.setSfx(v)],
 ['Vibrazione','Una leggera vibrazione quando completi qualcosa',()=>haptics.enabled,v=>haptics.set(v),()=>haptics.supported],
 ['Modalità zen','Luce infinita, non si perde mai',()=>prefs.zen,v=>{prefs.zen=v;emit('hud')}],
 ['Pause di respiro',"Un respiro guidato tra un livello e l'altro",()=>prefs.breath,v=>{prefs.breath=v}],
 ['Pause per il corpo','Ogni tre livelli, una parte del corpo da lasciar andare',()=>prefs.body,v=>{prefs.body=v}],
 ...IDS.map(k=>[`${GAMES[k].icon} ${GAMES[k].name}`,GAMES[k].short,()=>enabled.includes(k),v=>setGame(k,v),null,true])
];
export function syncSettings(){SWITCHES.forEach((s,i)=>$('sw'+i)?.classList.toggle('on',s[2]()));
 document.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.t===prefs.technique));$('techDesc').textContent=TECHNIQUES[prefs.technique].small;$('natVol').value=Math.round(A.natVol*100)}
export function initSettings(){
 const rows=(game)=>SWITCHES.map((s,i)=>!!s[5]===game&&(!s[4]||s[4]())?toggleRow('sw'+i,s[0],s[1]):'').join('');
 $('setRows').innerHTML=rows(false);$('modeRows').innerHTML=rows(true);
 SWITCHES.forEach((s,i)=>{const b=$('sw'+i);if(b)b.onclick=()=>{s[3](!s[2]());syncSettings()}});
 $('techRows').innerHTML=Object.entries(TECHNIQUES).map(([k,t])=>`<button class="chip" data-t="${k}">${t.name}</button>`).join('');
 document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{prefs.technique=c.dataset.t;syncSettings()});
 $('natVol').oninput=e=>A.setNatVol(e.target.value/100);
 $('bSet').addEventListener('click',syncSettings);
}
