import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:4385/tuner/';
const expected={one:75,two:80,three:85,four:95};
const engine=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
try{
 for(const width of [360,1280]){
  const page=await engine.newPage({viewport:{width,height:844},isMobile:width===360,hasTouch:width===360});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base);
  await page.locator('.bottom-nav button').filter({hasText:'Chords'}).click();
  const sections=await page.locator('.objective-panel').evaluateAll(panels=>panels.map(panel=>({
   course:panel.dataset.course,objective:panel.dataset.objective,
   cards:[...panel.querySelectorAll('[data-audio-progression]')].map(card=>({
    chords:JSON.parse(card.dataset.audioProgression),
    bpm:Number(card.dataset.audioBpm),
    inputBpm:Number(card.querySelector('.exercise-tempo-value').value)
   }))
  })));
  const objectives=sections.filter(section=>section.objective in expected);
  assert.equal(objectives.length,16);
  for(const {course,objective,cards} of objectives){
   const area=course+' '+objective;
   assert.ok(cards.length,area);
   const pairs=cards.map(card=>card.chords).filter(chords=>chords.length===2&&chords.every(chord=>typeof chord==='string'));
   const keys=pairs.map(pair=>[...pair].sort().join(','));
   assert.equal(new Set(keys).size,keys.length,'Same or reversed pair in '+area);
   if(area==='uke-general one')assert.deepEqual(pairs,[['uke-c','uke-am'],['uke-am','uke-f'],['uke-c','uke-g']]);
   for(const {bpm,inputBpm} of cards){
    assert.equal(bpm,expected[objective],area);
    assert.equal(inputBpm,bpm,area);
   }
  }
  await page.locator('.instrument-path-details > summary').click();
  await page.locator('[data-course-tab="uke-general"]').click();
  const panel=page.locator('.objective-panel:visible');
  await panel.locator('.objective-practice-group-card').filter({hasText:'Practice these Chord Pairs'}).locator('summary').click();
  await panel.locator('.practice-pair-tabs button').filter({hasText:'Am → F'}).click();
  const exercise=panel.locator('[data-audio-progression]:visible');
  assert.deepEqual(await exercise.locator('.preview-chord').allTextContents(),['Am','F']);
  assert.equal(await exercise.locator('.exercise-tempo-value').inputValue(),'75');
  await exercise.locator('[data-tempo-step="4"]').click();
  assert.equal(await exercise.locator('.exercise-tempo-value').inputValue(),'79');
  assert.equal(await exercise.getAttribute('data-audio-bpm'),'79');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  console.log(width+' px: '+objectives.length+' objective sections passed');
  await page.close();
 }
}finally{
 await engine.close();
}
