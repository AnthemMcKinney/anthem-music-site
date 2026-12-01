import assert from 'node:assert/strict';
const pw=await import(process.env.PLAYWRIGHT_MODULE);
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
const root=resolve(process.env.TEST_ROOT||'public');
const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{try{let file=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(file!==root&&!file.startsWith(root+sep))throw Error('Path outside root');if((await stat(file)).isDirectory())file=resolve(file,'index.html');res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.end(await readFile(file));}catch{res.statusCode=404;res.end();}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base=process.env.BASE_URL||'http://127.0.0.1:'+server.address().port+(process.env.TEST_PATH||'/tuner/');const expected={'b5-two':['B5','B power chord',2],'b5-three':['B5','B power chord',3],'fs5-two':['F♯5','F sharp power chord',2],'fs5-three':['F♯5','F sharp power chord',3]};
const browser=await pw[process.env.ENGINE||'chromium'].launch({headless:true,...(process.env.ENGINE?{}:{executablePath:process.env.CHROME_PATH})});
try{for(const width of [320,360,375,390,430,740,820,1100,1440,1920]){
const page=await browser.newPage({viewport:{width,height:940},serviceWorkers:'block',...(width<=430?{isMobile:true,hasTouch:true}:{})});const errors=[]; page.on('pageerror',e=>errors.push(e.message));await page.goto(base);
await page.locator('.bottom-nav button').filter({hasText:'Chords'}).click();await page.locator('[data-objective-tab="four"]:visible').click();const panel=page.locator('.objective-panel:visible');
for(const [id,slot] of [['b',0],['f-sharp',2]]){
const initial=panel.locator('[data-chord-card="'+id+'"]:visible');if(!(await initial.count()))await panel.locator('.chord-selector [role=tab]').nth(slot).click();
let first;const seen=[];
for(let i=0;i<(id==='b'?6:4);i++){
const card=panel.locator('[data-chord-slot="'+slot+'"][data-chord-card]:visible'); const name=await card.getAttribute('data-chord-card'); seen.push(name);
const data=await card.evaluate(el=>{const rect=q=>{const {top,bottom,left,right}=el.querySelector(q).getBoundingClientRect();return {cy:(top+bottom)/2,left,right};};return {heading:rect('h2'),alt:rect('[data-variant-target]'),play:rect('[data-play-chord]'),cardTop:el.getBoundingClientRect().top};});
assert.ok(Math.abs(data.heading.cy-data.alt.cy)<=1.25,JSON.stringify({width,name,data}));
assert.ok(Math.abs(data.play.cy-data.alt.cy)<=1.25,JSON.stringify({width,name,data}));
assert.ok(data.heading.right<=data.alt.left&&data.alt.right<=data.play.left,JSON.stringify({width,name,data}));
if(first){assert.ok(Math.abs(first.left-data.alt.left)<=0.75,JSON.stringify({width,name,first,data}));assert.ok(Math.abs(first.right-data.alt.right)<=0.75,JSON.stringify({width,name,first,data}));assert.ok(Math.abs(first.cy-(data.alt.cy-data.cardTop))<=0.75,JSON.stringify({width,name,first,data}));}else first={...data.alt,cy:data.alt.cy-data.cardTop};
if(name==='b-small'){assert.equal((await card.locator('h2').textContent()).trim(),'B');assert.equal(await card.locator('.chord-title-subheader').textContent(),'B major alternate');assert.equal(await card.locator('.barre-number').textContent(),'4');assert.deepEqual(await card.locator('.finger-number').allTextContents(),['3','1','4']);assert.equal(await card.locator('.mute').count(),2);assert.equal(await card.locator('[data-power-chord]').count(),0);}
if(process.env.CAPTURE_DIR&&[390,1440].includes(width)&&['b','b5-three','b-small','b7-short'].includes(name))await card.screenshot({path:resolve(process.env.CAPTURE_DIR,width+'-'+name+'.png')});
if(name==='b7-short'){assert.equal((await card.locator('h2').textContent()).trim(),'B7');assert.equal(await card.locator('.chord-title-subheader').textContent(),'B7 alternate');}
if(name==='b7')assert.equal(await card.locator('.chord-variant-destination').textContent(),'B7 alt');
if(expected[name]){const [symbol,word,strings]=expected[name];assert.equal((await card.locator('h2').textContent()).trim(),symbol);const teaching=card.locator('[data-power-chord]');assert.ok(await teaching.isVisible());assert.match(await teaching.textContent(),new RegExp(word+'.*'+strings+' strings'));}
await card.locator('[data-variant-target]').click();}
assert.deepEqual(seen,id==='b'?['b','b5-two','b5-three','b-small','b7','b7-short']:['f-sharp','fs5-two','fs5-three','f-sharp-7']);
assert.ok(await panel.locator('[data-chord-card="'+id+'"]:visible').isVisible());
}
assert.deepEqual(errors,[]);console.log(base,width,'OK');await page.close();
}}finally{await browser.close();server.close();}
