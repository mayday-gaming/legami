// Browser smoke test: boots the game, plays every minigame for a moment and fails on any page error.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join} from 'node:path';

let chromium;try{({chromium}=await import('playwright'))}catch(e){}
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css'};

test('every minigame boots and runs without errors',{skip:!chromium&&'playwright not installed'},async()=>{
 const root=new URL('..',import.meta.url).pathname,server=createServer(async(q,r)=>{try{const p=join(root,decodeURIComponent(q.url.split('?')[0]));r.writeHead(200,{'content-type':TYPES[extname(p)]||'text/plain'});r.end(await readFile(p))}catch(e){r.writeHead(404);r.end()}});
 await new Promise(ok=>server.listen(0,ok));const url=`http://localhost:${server.address().port}/index.html`;
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox']}),errors=[];
 try{const{GAMES}=await import('../src/games/index.js');
  for(const id of Object.keys(GAMES)){const page=await browser.newPage({viewport:{width:390,height:844}});page.on('pageerror',e=>errors.push(`${id}: ${e.message}`));
   await page.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());await page.goto(url);
   await page.evaluate(([id,all])=>{localStorage.setItem('legami_cur',JSON.stringify({n:12,seed:42,mode:id}));localStorage.setItem('legami_seen',JSON.stringify(all))},[id,Object.keys(GAMES)]);
   await page.reload();await page.click('#bStart');await page.click('#moodSkip');await page.waitForTimeout(600);
   for(let k=0;k<8;k++)await page.mouse.click(70+k*35,260+k*50);await page.click('#bHint');await page.waitForTimeout(300);await page.close()}
 }finally{await browser.close();server.close()}
 assert.deepEqual(errors,[])});
