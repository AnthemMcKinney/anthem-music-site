
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
try{
 const page=await browser.newPage({viewport:{width:1920,height:918},serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.BASE_URL||'http://127.0.0.1:4385/tuner/');
 await page.locator('.bottom-nav button').filter({hasText:'Chords'}).click();
 const current=page.locator('.objective-panel:visible');
 const practice=current.locator('.objective-practice-group-card');
 const notes=current.locator('.objective-practice-notes');
 const chord=current.locator('.objective-chords-card');
 const geo=()=>current.evaluate(el=>{
  const rect=s=>{const {left,top,right,bottom,width,height}=el.querySelector(s).getBoundingClientRect();return {left,top,right,bottom,width,height};};
  return {chord:rect('.objective-chords-card'),practice:rect('.objective-practice-group-card'),notes:rect('.objective-practice-notes'),svg:rect('.chord-diagram'),nav:document.querySelector('.bottom-nav').getBoundingClientRect().top,overflow:document.documentElement.scrollWidth>innerWidth};
 });
 for(const width of [1920,1440]){
  await page.setViewportSize({width,height:918});
  assert.equal(await practice.evaluate(el=>el.open),true);
  assert.equal(await practice.locator('.practice-exercise-panel:visible').count(),0);
  const g=await geo();
  assert.ok(g.chord.right<g.practice.left&&!g.overflow,JSON.stringify(g));
  assert.ok(Math.abs(g.chord.top-g.practice.top)<2&&Math.abs(g.chord.height-g.practice.height)<2,JSON.stringify(g));
  assert.ok(g.notes.top>=g.practice.top&&g.notes.bottom<=g.practice.bottom&&g.svg.width<400,JSON.stringify(g));
  assert.equal(await practice.locator('.objective-practice-notes .lesson-summary p').textContent(),'Practice Notes');
  assert.equal(await current.locator(':scope > .objective-heading-area .lesson-details').count(),1);
  if(process.env.ARTIFACT_DIR&&width===1920){
   await chord.evaluate(el=>{const heading=el.previousElementSibling;window.scrollTo({top:heading.getBoundingClientRect().top+window.scrollY-12,behavior:'instant'});});
   const view=await geo();assert.ok(view.chord.bottom<view.nav,JSON.stringify(view));
   await page.setViewportSize({width:1920,height:1100});
   await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
   await page.waitForTimeout(250);
   await page.screenshot({path:process.env.ARTIFACT_DIR+'/Anthem Chords and Practice Side by Side.png'});
   await page.setViewportSize({width:1920,height:918});
  }
 }
 await notes.locator('summary').click();
 assert.equal(await notes.evaluate(el=>el.open),true);
 await notes.locator('summary').click();
 const third=practice.locator('.practice-pair-tabs .practice-exercise-tab').nth(2);
 await third.click();
 assert.deepEqual(await practice.locator('.practice-pair-tabs .practice-exercise-panel:visible .preview-chord').allTextContents(),['Em','D']);
 await practice.locator('.practice-progression-tabs .practice-exercise-tab').first().click();
 assert.equal(await practice.locator('.practice-exercise-panel:visible .music-measure').count(),4);
 const opened=await geo();assert.ok(Math.abs(opened.chord.height-opened.practice.height)<2&&opened.svg.width<400);
 await page.setViewportSize({width:1439,height:918});
 await page.waitForFunction(()=>!document.querySelector('.objective-panel:not([hidden]) .objective-practice-group-card').open);
 const stacked=await geo();assert.ok(stacked.chord.bottom<=stacked.practice.top);
 await practice.locator(':scope > summary').click();
 await page.setViewportSize({width:1920,height:918});
 await page.waitForFunction(()=>document.querySelector('.objective-panel:not([hidden]) .objective-practice-group-card').open);
 await page.setViewportSize({width:360,height:844});
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.objective-panel:not([hidden])')).display!=='grid');
 assert.equal(await practice.evaluate(el=>el.open),true);
 assert.equal(await chord.locator('.chord-card:visible').count(),1);
 for(const course of ['bar-general','uke-general']){
  await page.setViewportSize({width:1920,height:918});
  await page.locator('.instrument-path-details > summary').click();
  await page.locator('[data-course-tab="'+course+'"]').click();
  assert.equal(await practice.evaluate(el=>el.open),true);
  const g=await geo();
  assert.ok(g.chord.right<g.practice.left&&Math.abs(g.chord.height-g.practice.height)<2&&!g.overflow,course);
  await page.locator('[data-objective-tab="practice"]').click();
  assert.equal(await current.locator('.objective-library-card > details[open]').count(),0);
 }
 assert.deepEqual(errors,[]);
 console.log('Wide side-by-side, exercise growth, 1439/1440 breakpoint, narrow state restoration, and three instruments passed.');
}finally{await browser.close();}
