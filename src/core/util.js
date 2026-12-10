// Pure helpers: deterministic RNG, collections, colours, music theory, grid neighbours. No DOM.
export const rng=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const shuffle=(arr,r=Math.random)=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const pick=(a,r=Math.random)=>a[Math.floor(r()*a.length)];
export const last=a=>a[a.length-1];
export const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
export const hsl=(h,s,l)=>{h=((h%360)+360)%360/360;s/=100;l/=100;const f=n=>{const k=(n+h*12)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))};return[f(0),f(8),f(4)]};
export const EF='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
export const PENTA=[0,2,4,7,9];
export const penta=j=>PENTA[j%5]+12*Math.floor(j/5);
export const mtof=m=>440*2**((m-69)/12);
/** Neighbour of cell c in direction d (0 up, 1 right, 2 down, 3 left), or -1 outside the grid. */
export function nbr(c,d,cols,rows){const x=c%cols,y=Math.floor(c/cols);return d===0?(y>0?c-cols:-1):d===1?(x<cols-1?c+1:-1):d===2?(y<rows-1?c+cols:-1):(x>0?c-1:-1)}
