// Tiny localStorage wrapper that never throws, plus non-repeating shuffled decks.
import {shuffle} from './util.js';
const ls=()=>{try{return globalThis.localStorage||null}catch(e){return null}};
export const store={
 get(k,d){try{const v=ls()?.getItem('legami_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
 set(k,v){try{ls()?.setItem('legami_'+k,JSON.stringify(v))}catch(e){}}
};
/** Returns the next item of `items`, never repeating one until all have been shown (persisted under `key`). */
export function deck(key,items){let d=store.get(key,null);if(!Array.isArray(d)||!d.length||d.some(i=>!(i<items.length)))d=shuffle([...items.keys()]);const i=d.pop();store.set(key,d);return items[i]}
/** A settings object that saves itself on every assignment. */
export function persisted(key,defaults){const o={...defaults,...store.get(key,{})};return new Proxy(o,{set(t,k,v){t[k]=v;store.set(key,t);return true}})}
