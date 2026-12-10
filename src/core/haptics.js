// Gentle vibration feedback (Android; iOS web pages cannot vibrate). Subscribes to the bus.
import {on} from './bus.js';
import {store} from './store.js';
export const haptics={supported:typeof navigator!=='undefined'&&'vibrate' in navigator,enabled:store.get('haptics',true),
 set(v){this.enabled=v;store.set('haptics',v)}};
const vib=p=>{if(haptics.enabled&&haptics.supported)try{navigator.vibrate(p)}catch(e){}};
export function wireHaptics(){on('tick',()=>vib(4));on('done',()=>vib(14));on('soft',()=>vib([6,50,6]));on('won',()=>vib([18,70,30]))}
