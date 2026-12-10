// Content and wellbeing logic that runs without a browser.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CATS,COLGROUPS,PHRASES,BODY,SCAN} from '../src/data/content.js';
import {TECHNIQUES,breathLevel} from '../src/wellbeing/breath.js';
import {record,sessions,newSession} from '../src/wellbeing/diary.js';

test('emoji are unique within each grouping, so the odd one out is never ambiguous',()=>{
 for(const G of[CATS,COLGROUPS]){const all=G.flatMap(c=>c.it.map(x=>x[0]));assert.equal(new Set(all).size,all.length)}});
test('phrases are unique and body zones are complete',()=>{
 assert.equal(new Set(PHRASES).size,PHRASES.length);
 for(const z of BODY){assert.ok(z.nm&&z.where&&z.sign);assert.equal(z.go.length,3)}assert.ok(SCAN.every(Boolean))});
test('breathing techniques produce a glow level between 0 and 1',()=>{
 for(const[k,t]of Object.entries(TECHNIQUES))if(t.steps)for(let x=0;x<40;x+=.37){const v=breathLevel(x);assert.ok(v>=0&&v<=1,k)}});
test('diary groups answers by session, newest first',()=>{
 const mem={};globalThis.localStorage={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v}};
 newSession();record(8);record(5);
 const[s]=sessions();assert.deepEqual([s.first,s.last,s.n],[8,5,2])});
