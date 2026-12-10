// DOM helpers: element lookup, toast, timed message, and declarative sheets (data-open / data-close).
import {on} from '../core/bus.js';
export const $=id=>document.getElementById(id);
export const show=(id,v=true)=>$(id).classList.toggle('show',v);
let toastT;
export function toast(s){const el=$('toast');el.textContent=s;el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('show'),2200)}
let msgT=null,msgCb=null;
export function showMsg(big,title,text,cb,ms,small){$('mBig').textContent=big;$('mT').textContent=title;$('mP').textContent=text;
 $('msg').querySelector('small').textContent=small?small+' · tocca per iniziare':'tocca per continuare';show('msg');msgCb=cb;clearTimeout(msgT);msgT=setTimeout(closeMsg,ms)}
export function closeMsg(){if(!msgCb)return;const cb=msgCb;msgCb=null;clearTimeout(msgT);show('msg',false);setTimeout(cb,350)}
/** A row with a label, an optional hint and an on/off switch. */
export const toggleRow=(id,label,small,attr='')=>`<div class="row"><span>${label}${small?`<small>${small}</small>`:''}</span><button class="tg" id="${id}" ${attr} aria-label="${label}"></button></div>`;
export function initDom(){
 on('toast',toast);
 $('msg').addEventListener('click',closeMsg);
 document.addEventListener('click',e=>{const o=e.target.closest('[data-open]'),c=e.target.closest('[data-close]');if(o)show(o.dataset.open);if(c)show(c.dataset.close,false)});
}
