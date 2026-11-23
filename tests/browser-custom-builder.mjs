import assert from 'node:assert/strict';
import fs from 'node:fs';
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:4377/custom-builder-hotfix/public/tuner/';
const output=process.env.QA_OUTPUT||'custom-builder-evidence/candidate';fs.mkdirSync(output,{recursive:true});
const results=[];
for(const engine of [webkit,chromium]){
 const browser=await engine.launch({headless:true,...(engine===chromium&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 try{for(const width of [320,390,1280]){
  const p=await browser.newPage({viewport:{width,height:844},hasTouch:true,isMobile:width<741,serviceWorkers:'block'});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base);await p.locator('.bottom-nav button').filter({hasText:'Chords'}).tap();await p.locator('[data-objective-tab="practice"]').tap();
  const courses=width===390?['guitar','bar-general','bar-young','uke-general','uke-young']:['guitar'];
  for(const course of courses){
   if(course!=='guitar'){await p.locator('.instrument-path-details>summary').tap();await p.locator(`[data-course-tab="${course.replace('-young','-general')}"]`).tap();if(course.endsWith('young'))await p.locator('.learning-path-switch:visible').tap();await p.locator('[data-objective-tab="practice"]').tap();}
   const outer=p.locator('.objective-panel:visible .custom-practice-tools'),inner=outer.locator('.custom-progression-builder'),card=inner.locator('[data-audio-progression]');
   const state=()=>p.evaluate(()=>({unlocked:document.body.classList.contains('chords-unlocked'),overflow:getComputedStyle(document.body).overflowY}));
   assert.equal(await outer.getAttribute('open'),null);assert.equal((await state()).unlocked,false,'closed nested editor must not unlock the page');
   await outer.locator(':scope>summary').tap();
   await p.waitForFunction(()=>document.body.classList.contains('chords-unlocked'));
   await inner.locator('.custom-chord-tile').first().tap();
   const editor=inner.locator('.custom-chord-editor');assert.equal(await editor.evaluate(e=>e.open),true);
   const old=await card.getAttribute('data-custom-chord-sequence');const root=editor.locator('.custom-editor-root');const values=await root.locator('option').evaluateAll(es=>es.map(e=>e.value));await root.selectOption(values.find(x=>x!==values[0])||values[0]);
   await editor.locator('[data-editor-beat-step="1"]').tap();await editor.locator('.custom-editor-save').tap();assert.equal(await editor.evaluate(e=>e.open),false);
   const saved=await card.getAttribute('data-custom-chord-sequence'),beats=await card.getAttribute('data-custom-beat-durations');assert.notEqual(saved,old);
   await inner.locator('.add-custom-measure').tap();await editor.locator('.custom-editor-save').tap();const added=await card.getAttribute('data-custom-chord-sequence');assert.equal(JSON.parse(added).length,JSON.parse(saved).length+1);
   await inner.locator('.custom-settings-trigger').tap();assert.equal(await inner.locator('.custom-settings-editor').evaluate(e=>e.open),true);assert.ok(await inner.locator('.custom-settings-editor .custom-time-signature').isVisible());await inner.locator('.custom-settings-close').tap();
   await outer.locator(':scope>summary').tap();await p.waitForFunction(()=>!document.body.classList.contains('chords-unlocked'));
   assert.equal(await card.getAttribute('data-custom-chord-sequence'),added);await outer.locator(':scope>summary').tap();await inner.locator('.custom-chord-tile').first().tap();assert.equal(await editor.evaluate(e=>e.open),true);await editor.locator('.custom-editor-cancel').tap();assert.equal(await card.getAttribute('data-custom-beat-durations'),JSON.stringify([...JSON.parse(beats),JSON.parse(beats).at(-1)]));
   await p.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));assert.ok(await p.evaluate(()=>scrollY>0),'below-fold content remains scrollable');
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   if(course==='guitar')await p.screenshot({path:`${output}/${engine.name()}-${width}.png`,fullPage:true});
   results.push({engine:engine.name(),width,course,savedAcrossCollapse:true,addAndDialog:true,collapsedUnlocked:false,scrollY:await p.evaluate(()=>scrollY)});
   await outer.locator(':scope>summary').tap();
  }
  await p.reload();await p.locator('.bottom-nav button').filter({hasText:'Chords'}).tap();await p.locator('[data-objective-tab="practice"]').tap();const reopened=p.locator('.objective-panel:visible .custom-practice-tools');await reopened.locator(':scope>summary').tap();await reopened.locator('.custom-chord-tile').first().tap();assert.equal(await reopened.locator('.custom-chord-editor').evaluate(e=>e.open),true);assert.deepEqual(errors,[]);await p.close();
 }}finally{await browser.close();}
}
fs.writeFileSync(`${output}/results.json`,JSON.stringify(results,null,2));console.log(JSON.stringify(results));
