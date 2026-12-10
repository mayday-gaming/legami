// Observer: a minimal event bus. Games emit semantic events; audio, haptics and UI subscribe.
const subs={};
export const on=(e,f)=>{(subs[e]||=[]).push(f)};
export const emit=(e,...a)=>(subs[e]||[]).forEach(f=>f(...a));
/** Feedback facade for games: fx.tick(n), fx.done(), fx.soft(), fx.note(rel,vol,dec). */
export const fx=new Proxy({},{get:(_,e)=>(...a)=>emit(e,...a)});
