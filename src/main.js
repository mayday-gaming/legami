// Composition root: wires modules together and runs the level flow, input and render loop.
import {A,wireAudio} from './core/audio.js';
import {emit,on} from './core/bus.js';
import {L,M,state,setLevel,setZenSource} from './core/game.js';
import {wireHaptics} from './core/haptics.js';
import {store} from './core/store.js';
import {rng} from './core/util.js';
import {area,burst,burstAt,drawParticles,initView,resize,W,H,ctx} from './core/view.js';
import {COLORS} from './data/content.js';
import {GAMES} from './games/index.js';
import {drawScene,initFx,theme,themeFor} from './scene.js';
import {$,initDom,show,showMsg} from './ui/dom.js';
import {enabled,initSettings} from './ui/settings.js';
import {bodyTip,initBody} from './wellbeing/body.js';
import {breathe,countWin,prefs} from './wellbeing/breath.js';
import {newSession,renderDiary} from './wellbeing/diary.js';
import {askMood,diffN,initMood,modePool,stress,stressZen} from './wellbeing/mood.js';
import {phrase} from './wellbeing/phrases.js';

const cv=$('c');
let cur=store.get('cur',null),fade=0,sessWins=0;
setZenSource(()=>prefs.zen||stressZen());

/* ---------- Level flow ---------- */
function newLevel(n){const ids=modePool(Object.keys(GAMES).filter(k=>enabled.includes(k))),pool=ids.filter(k=>!cur||k!==cur.mode);
 const from=pool.length?pool:ids;cur={n,seed:Math.floor(Math.random()*2147483647),mode:from[Math.floor(Math.random()*from.length)]};store.set('cur',cur);loadLevel()}
function loadLevel(){const{n,seed,mode}=cur,g=GAMES[mode];store.set('level',n);
 if(themeFor(n))document.querySelector('meta[name=theme-color]').content=theme.top;emit('theme',theme);
 const l=g.gen(diffN(n),rng(seed));l.n=n;l.ink=l.inkMax||0;setLevel(g,l);g.layout();
 $('lv').textContent='Livello '+n;$('th').textContent=`${g.icon} ${g.name}${l.vn?' · '+l.vn:''} · ${theme.name}`;hud();
 const seen=store.get('seen',[]),tip=()=>state==='play'&&L===l&&emit('toast',l.tip||g.short);
 if(!seen.includes(mode)){store.set('seen',[...seen,mode]);showMsg(g.icon,g.name,g.how,tip,12000,'Nuovo gioco')}else setTimeout(tip,500)}
const go=fn=>()=>{fade=1;fn()};

on('won',()=>{const n=L.n,w=countWin(),sw=++sessWins;
 if(M.id==='legami')L.pairs.forEach(p=>p.e.forEach(c=>burst(c,p.color,10)));
 else{const a=area();for(let i=0;i<5;i++)burstAt(a.x+Math.random()*a.w,a.y+a.h*(.2+Math.random()*.6),COLORS[i],12)}
 const next=go(()=>newLevel(n+1)),mood=()=>sw%10===0?askMood(true,next):next(),body=()=>prefs.body&&w%3===0?bodyTip(mood):mood();
 setTimeout(()=>prefs.breath?breathe(n%4===0?3:stress>=7?2:1,`✨ Livello ${n} completato`,body):showMsg('✨',`Livello ${n} completato`,phrase(),body,3200),900)});
on('lost',()=>showMsg('🌙','La luce si è spenta','Nessun problema, si riparte con calma. '+phrase(),go(loadLevel),3000));

/* ---------- HUD ---------- */
function hud(){if(!M)return;const bar=$('inkBar'),lb=$('inkLbl'),zen=prefs.zen||stressZen();
 bar.classList.toggle('hide',!M.budget||zen);
 lb.textContent=!M.budget?M.status()||'':zen?(prefs.zen?'Modalità zen · luce infinita':'Luce infinita, oggi si va piano'):'Luce della lanterna';
 if(M.budget&&!zen)$('ink').style.width=Math.max(0,L.ink/L.inkMax*100)+'%'}
on('hud',hud);

/* ---------- Input ---------- */
const playing=()=>state==='play'&&L;
cv.addEventListener('pointerdown',e=>{if(playing()&&M.down(e.clientX,e.clientY))try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(playing())M.move?.(e.clientX,e.clientY)});
cv.addEventListener('pointerup',e=>{if(playing())M.up?.(e.clientX,e.clientY)});
cv.addEventListener('pointercancel',()=>{if(L)L.drag=null});
document.addEventListener('touchmove',e=>{if(e.target===cv)e.preventDefault()},{passive:false});
addEventListener('resize',()=>{resize();initFx();M?.layout()});

/* ---------- Buttons ---------- */
$('bReset').onclick=()=>{if(state==='play')go(loadLevel)()};
$('bHint').onclick=()=>{if(state==='play')M.hint?.()};
$('bSkip').onclick=()=>{show('sheet',false);go(()=>newLevel(L.n+1))()};
$('bMood').onclick=()=>{show('sheet',false);askMood(true,()=>{if(state==='play')go(()=>newLevel(L.n))()})};
$('bDiary').onclick=()=>{show('sheet',false);renderDiary();show('diarySheet')};
$('bDiaryMood').onclick=()=>{show('diarySheet',false);askMood(true,()=>{renderDiary();show('diarySheet')})};
$('bStart').onclick=()=>{A.init();try{A.ctx?.resume()}catch(_){}show('start',false);newSession();
 askMood(false,()=>{if(stress!==null&&!modePool(enabled).includes(cur.mode))return go(()=>newLevel(L.n))();
  if(M.id==='melodia'&&L.phase!=='done')Object.assign(L,{phase:'wait',pos:0,play:{i:0,t:performance.now()+1500}})})};

/* ---------- Render loop ---------- */
let last=performance.now();
function frame(now){const t=now/1000,dt=Math.min(.05,(now-last)/1000);last=now;
 drawScene(t,dt);
 if(L)try{M.draw(t,dt,now)}catch(err){console.error(err)}
 drawParticles(dt);
 if(fade>0){ctx.fillStyle=`rgba(4,6,18,${fade})`;ctx.fillRect(0,0,W,H);fade=Math.max(0,fade-dt*1.6)}
 requestAnimationFrame(frame)}

/* ---------- Boot ---------- */
initView(cv);initDom();wireAudio();wireHaptics();initSettings();initBody();initMood();
$('sPhrase').textContent=phrase();
if(cur&&GAMES[cur.mode]&&enabled.includes(cur.mode))loadLevel();else newLevel(store.get('level',1));
requestAnimationFrame(frame);
