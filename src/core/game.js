// Current level state shared by the engine and the games (read through live ES-module bindings).
import {emit} from './bus.js';
export let L=null,M=null,state='play';
let zenSource=()=>false;
export const setZenSource=f=>{zenSource=f};
export const zenNow=()=>zenSource();
export function setLevel(m,l){M=m;L=l;state='play'}
export const setState=s=>{state=s};
export const hud=()=>emit('hud');
export const say=t=>emit('toast',t);
/** Spend one unit of light; false when it has run out (never in zen). */
export function spend(){if(zenNow())return true;if(L.ink<=0){say('La luce è finita');return false}L.ink--;hud();return true}
/** Resolve the level after a move: won, lost (out of light) or still playing. */
export function check(){if(state!=='play'||!M)return;if(M.won()){state='won';emit('won')}else if(M.budget&&!zenNow()&&L.ink<=0){state='lost';emit('lost')}}
