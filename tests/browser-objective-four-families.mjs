
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const families=[
 ['b','b5-two','b5-three','b-small','b7','b7-short'],
 ['bm','bm7'],
 ['f-sharp','fs5-two','fs5-three','f-sharp-7'],
 ['f-sharp-minor','f-sharp-minor-7']
];
try{
 for(const width of [360,1440,1920]){
  const page=await browser.newPage({viewport:{width,height:950},serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.BASE_URL||'http://127.0.0.1:4385/tuner/');
  await page.locator('.bottom-nav button').filter({hasText:'Chords'}).click();
  await page.locator('[data-objective-tab="four"]:visible').click();
  const objective=page.locator('.objective-panel:visible');
  const grid=objective.locator('.chord-grid');
  const tiles=grid.locator('[data-chord-card]:visible');
  const tabs=objective.locator('.chord-selector button');
  const active=width===360?1:4;
  assert.equal(await tabs.count(),4);
  assert.equal(await tiles.count(),active);
  assert.deepEqual(await grid.locator('[data-chord-card]:not([data-variant-card])').evaluateAll(cards=>cards.map(el=>el.dataset.chordCard)),families.map(f=>f[0]));
  for(const [slot,family] of families.entries()){
   if(width===360)await tabs.nth(slot).click();
   for(const [index,id] of family.entries()){
    const card=grid.locator(`[data-chord-card="${id}"]:visible`);
    assert.equal(await card.count(),1,id);
    assert.equal(await card.getAttribute('data-chord-slot'),String(slot));
    assert.equal(await tiles.count(),active);
    assert.equal(await card.locator('[data-play-chord]').getAttribute('data-play-chord'),id);
    const over=await card.evaluate(el=>el.scrollWidth>el.clientWidth+1);
    assert.ok(!over,`${width} px ${id} overflows`);
    await card.locator('[data-variant-target]').click();
   }
   assert.equal(await grid.locator(`[data-chord-card="${family[0]}"]:visible`).count(),1);
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
}finally{await browser.close();}
