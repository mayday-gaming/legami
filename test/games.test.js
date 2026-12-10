// Every game must generate deterministic, solvable levels for any seed and difficulty.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GAMES} from '../src/games/index.js';
import {solve8} from '../src/games/tessere.js';
import {setLevel} from '../src/core/game.js';
import {rng,nbr} from '../src/core/util.js';

const SEEDS=[...Array(25).keys()].map(i=>i*7919+3),LEVELS=[1,5,12,25,45];
const each=(id,f)=>{for(const n of LEVELS)for(const s of SEEDS){const g=GAMES[id],l=g.gen(n,rng(s));setLevel(g,l);f(l,n,s,g)}};
const strip=l=>JSON.stringify(l,(k,v)=>k==='play'?undefined:v instanceof Set?[...v]:v);

test('registry: every game implements the interface',()=>{
 for(const g of Object.values(GAMES)){for(const k of['id','name','icon','short','how','gen','won','down','hint','status','draw','layout'])assert.ok(g[k]!==undefined,`${g.id}.${k}`);
  assert.ok(g.bands.length&&g.bands.every(b=>['low','mid','high'].includes(b)),g.id)}});

test('levels are deterministic for a seed (restart = same puzzle)',()=>{
 for(const g of Object.values(GAMES))for(const s of SEEDS.slice(0,5))assert.equal(strip(g.gen(12,rng(s))),strip(g.gen(12,rng(s))),g.id)});

test('no level starts already solved',()=>{
 for(const id of['legami','lanterne','sentieri','specchio','vasetti','tessere'])each(id,(l,n,s,g)=>assert.ok(!g.won(),`${id} n=${n} s=${s}`))});

test('legami: solution paths are adjacent, disjoint and avoid rocks',()=>each('legami',l=>{const used=new Set();
 for(const p of l.pairs){assert.deepEqual([p.sol[0],p.sol.at(-1)],p.e);p.sol.forEach((c,i)=>{assert.ok(!used.has(c)&&!l.rocks.has(c));used.add(c);
  if(i)assert.ok([0,1,2,3].some(d=>nbr(p.sol[i-1],d,l.cols,l.rows)===c))})}}));

test('lanterne: tapping the recorded cells lights everything',()=>each('lanterne',(l,n,s,g)=>{const on=l.on.slice();l.need.forEach(c=>g.aff(c).forEach(q=>on[q]^=1));assert.ok(on.every(Boolean))}));

test('sentieri: the solution is a closed spanning tree',()=>each('sentieri',l=>{const N=l.cols*l.rows;let edges=0;
 for(let c=0;c<N;c++)for(let d=0;d<4;d++)if(l.sol[c]&(1<<d)){const q=nbr(c,d,l.cols,l.rows);assert.ok(q>=0&&l.sol[q]&(1<<((d+2)%4)));edges++}
 assert.equal(edges/2,N-1)}));

test('specchio: hints always reach the symmetric drawing',()=>each('specchio',(l,n,s,g)=>{for(let i=0;i<200&&!g.won();i++)g.hint();assert.ok(g.won())}));

test('tessere: every scramble is solvable',()=>each('tessere',l=>assert.ok(solve8(l.cur)>=0)));

test('vasetti: every jar puzzle is solvable',()=>each('vasetti',(l,n,s,g)=>{const cap=l.cap,seen=new Set();
 const dfs=ts=>{if(g.solved(ts,cap))return true;const k=ts.map(t=>t.join('')).sort().join('|');if(seen.has(k)||seen.size>3e5)return false;seen.add(k);
  for(let a=0;a<ts.length;a++)for(let b=0;b<ts.length;b++){const A=ts[a],Bt=ts[b];if(a===b||!A.length||Bt.length>=cap||(Bt.length&&Bt.at(-1)!==A.at(-1))||(!Bt.length&&A.every(x=>x===A[0])))continue;
   const nt=ts.map(t=>t.slice());nt[b].push(nt[a].pop());if(dfs(nt))return true}return false};
 assert.ok(dfs(l.tubes.map(t=>t.slice())),`n=${n} s=${s}`)}));

test('labirinto: lantern and fireflies are reachable',()=>each('labirinto',l=>{const seen=new Set([l.start]),q=[l.start];
 while(q.length){const c=q.pop();for(let d=0;d<4;d++)if(l.open[c]&(1<<d)){const nb=nbr(c,d,l.cols,l.rows);if(nb>=0&&!seen.has(nb)){seen.add(nb);q.push(nb)}}}
 assert.ok(seen.has(l.goal));l.flies.forEach(f=>assert.ok(seen.has(f)))}));

test('memoria: every card has exactly one partner',()=>each('memoria',l=>{const c={};l.cards.forEach(x=>c[x.id]=(c[x.id]||0)+1);assert.ok(Object.values(c).every(v=>v===2))}));

test('quiz games: one right answer among distinct options',()=>{for(const id of['intruso','ombre','conta'])each(id,l=>{
 for(const R of l.rounds){assert.ok(R.ans>=0&&R.ans<R.opts.length,id);assert.equal(new Set(R.opts.map(o=>JSON.stringify(o))).size,R.opts.length,id)}})});

test('conta: the right answer is the real count',()=>each('conta',l=>{for(const R of l.rounds){const n=l.v==='tipo'?R.items.filter(i=>i.e===R.tg[0]).length:R.items.length;assert.equal(R.opts[R.ans],n)}}));

test('bolle and melodia: valid orders and sequences',()=>{
 each('bolle',l=>{assert.equal(l.order.length,l.b.length);assert.equal(new Set(l.order).size,l.order.length)});
 each('melodia',l=>{assert.ok(l.seq.every((s,i)=>s<l.st.length&&(!i||s!==l.seq[i-1])))})});
