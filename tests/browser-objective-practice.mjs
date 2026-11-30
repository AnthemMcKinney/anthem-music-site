import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:4385/tuner/';
const expected={one:75,two:80,three:85,four:95};
const engine=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
try{
 for(const width of [360,1280,1439]){
  const page=await engine.newPage({viewport:{width,height:width===1439?775:844},isMobile:width===360,hasTouch:width===360});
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
  assert.equal(objectives.length,10);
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

  const audit=await page.evaluate(()=>{
   const levels={one:1,two:2,three:3,four:4},courses={};
   for(const option of document.querySelectorAll('[data-course-tab]')){
    const name=option.dataset.courseTab,panels=[...document.querySelectorAll('.objective-panel[data-course="'+name+'"]')];
    const introduced={},objectives=[],parse=card=>JSON.parse(card.dataset.audioProgression);
    for(const panel of panels.filter(panel=>levels[panel.dataset.objective])){
     const level=levels[panel.dataset.objective];
     for(const chord of panel.querySelectorAll('.chord-grid [data-chord-card]'))introduced[chord.dataset.chordCard]??=level;
     const cards=[...panel.querySelectorAll('.objective-practice-group-card')];
     objectives.push({level,cards:cards.length,labels:cards.flatMap(card=>[...card.querySelectorAll('.practice-section-label')].map(label=>label.textContent)),pairs:[...panel.querySelectorAll('.practice-pair-tabs [data-audio-progression]')].map(parse),loops:[...panel.querySelectorAll('.practice-progression-tabs [data-audio-progression]')].map(parse)});
    }
    const practice=panels.find(p=>p.dataset.objective==='practice');
    const songs=[...practice.querySelectorAll('[data-song-objective] [data-audio-progression]')].map(card=>({title:card.dataset.exerciseTitle,level:levels[card.closest('[data-song-objective]').dataset.songObjective],versions:[parse(card),...JSON.parse(card.dataset.keyOptions||'[]').map(option=>option.progression)]}));
    courses[name]={introduced,objectives,songs,common:[...practice.querySelectorAll('.practice-pattern-group [data-audio-progression]')].map(parse),custom:practice.querySelectorAll('.custom-practice-tools').length,firstSongsCount:practice.querySelectorAll('.first-songs-library').length,headingLabels:[...practice.querySelectorAll('.first-songs-library h3.practice-section-label')].map(h=>h.textContent)};
   }
   return {courses,youth:document.querySelectorAll('[data-course$="-young"], [data-path-switch]').length};
  });
  assert.equal(audit.youth,0);
  assert.deepEqual(Object.keys(audit.courses),['guitar','bar-general','uke-general']);
  const firstSongTitles=new Set(['Mary Had a Little Lamb','Jingle Bells','Twinkle, Twinkle, Little Star','London Bridge Is Falling Down','Drunken Sailor (Traditional Sea Shanty)']);
  for(const [course,details] of Object.entries(audit.courses)){
   assert.equal(details.objectives.length,course==='guitar'?4:3);
   for(const obj of details.objectives){
    assert.equal(obj.cards,1,course+' Objective '+obj.level);
    assert.deepEqual(obj.labels,obj.level===4?['Chord Pairs']:['Chord Pairs','Four-Chord Progressions']);
    assert.ok(obj.pairs.length>=2);
    assert.equal(obj.loops.length,obj.level===4?0:course==='guitar'&&obj.level===1?2:1);
    for(const id of [...obj.pairs,...obj.loops].flat(Infinity))assert.ok(details.introduced[id]<=obj.level,course+' Objective '+obj.level+' introduces '+id+' too late');
   }
   assert.deepEqual([...new Set(details.songs.map(s=>s.level))],[1,2],course);
   for(const song of details.songs){
    assert.ok(firstSongTitles.has(song.title),song.title);
    for(const id of song.versions.flat(Infinity))assert.ok(details.introduced[id]<=song.level,course+' '+song.title+' uses '+id+' too early');
   }
   assert.equal(details.common.length,0);
   assert.equal(details.firstSongsCount,1);
   assert.deepEqual(details.headingLabels,['Objective 1 Songs','Objective 2 Songs']);
   assert.equal(details.custom,1);
  }
  const guitarPlans={
   one:{pairs:[['g','cadd9'],['g','d'],['em','d']],loops:[['g','cadd9','g','d'],['g','cadd9','em','d']],shapes:['g','cadd9','d','em']},
   two:{pairs:[['e','am'],['am','c'],['em','c']],loops:[['g','em','c','g']],shapes:['e','am','c']},
   three:{pairs:[['a','d'],['dm','am'],['c','f']],loops:[['c','f','e','am']],shapes:['a','dm','f']},
   four:{pairs:[['b7','e'],['bm','f-sharp-7'],['f-sharp-minor','d']],loops:[],shapes:['b','bm','f-sharp','f-sharp-minor']}
  };
  for(const [objective,plan] of Object.entries(guitarPlans)){
   await page.locator('[data-objective-tab="'+objective+'"]').click();
   const active=page.locator('.objective-panel:visible');
   const practice=active.locator('.objective-practice-group-card');
   assert.equal(await practice.count(),1,objective);
   assert.equal(await practice.locator('summary strong').textContent(),'Practice the Chords Together');
   assert.equal(await practice.evaluate(el=>el.open),false);
   assert.deepEqual(await active.locator('.chord-grid [data-chord-card]').evaluateAll(cards=>cards.filter(card=>card.querySelector(".chord-card-heading span").textContent==="RECOMMENDED SHAPE").map(card=>card.dataset.chordCard)),plan.shapes);
   const chordCard=active.locator('.objective-chords-card');
   const widthPx=await chordCard.evaluate(el=>el.getBoundingClientRect().width);
   if(width>=1100)assert.ok(widthPx<=(width===1439?740:800)&&widthPx>=700);
   if(width===360)assert.ok(widthPx>300&&widthPx<360);
   if(objective==='one'&&width===1439){
    for(const w of [1439,1024,860]){
     await page.setViewportSize({width:w,height:w===860?900:775});
     const sizes=await chordCard.evaluate(el=>{
      const rect=el.getBoundingClientRect();
      const shown=[...el.querySelectorAll('.chord-card')].filter(card=>card.getClientRects().length);
      return {width:rect.width,ids:shown.map(card=>card.dataset.chordCard),rows:shown.map(card=>card.offsetTop),selector:!!el.querySelector('.chord-selector').getClientRects().length};
     });
     assert.deepEqual(sizes.ids,w===860?['g']:['g','cadd9','d','em']);
     assert.equal(sizes.selector,w===860);
     if(w!==860){assert.equal(sizes.rows[0],sizes.rows[1]);assert.equal(sizes.rows[2],sizes.rows[3]);assert.ok(sizes.rows[2]>sizes.rows[0]);assert.ok(sizes.width<=740);}
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
     if(process.env.ARTIFACT_DIR){
      if(w!==860){
       await chordCard.evaluate(el=>{const heading=el.previousElementSibling;window.scrollTo({top:heading.getBoundingClientRect().top+window.scrollY-8,behavior:'instant'});});
       const fits=await chordCard.evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('.bottom-nav').getBoundingClientRect().top);
       assert.ok(fits,'The complete grid must fit above the nav in the example window');
      }else await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await page.screenshot({path:process.env.ARTIFACT_DIR+'/Anthem Chords at '+w+' px.png'});
     }
    }
    await page.setViewportSize({width,height:775});
   }
   await practice.locator(':scope > summary').click();
   const labels=practice.locator('h3.practice-section-label');
   assert.deepEqual(await labels.allTextContents(),plan.loops.length?['Chord Pairs','Four-Chord Progressions']:['Chord Pairs']);
   const labelStyles=await labels.evaluateAll(elements=>elements.map(el=>[getComputedStyle(el).fontSize,getComputedStyle(el).fontWeight,getComputedStyle(el).color]));
   assert.equal(new Set(labelStyles.map(style=>JSON.stringify(style))).size,1);
   assert.ok(parseFloat(labelStyles[0][0])<await practice.locator('summary strong').evaluate(el=>parseFloat(getComputedStyle(el).fontSize)));
   const pairs=practice.locator('.practice-pair-tabs'),loops=practice.locator('.practice-progression-tabs');
   const readRows=group=>group.locator('[data-audio-progression]').evaluateAll(cards=>cards.map(card=>JSON.parse(card.dataset.audioProgression)));
   assert.deepEqual(await readRows(pairs),plan.pairs);
   assert.deepEqual(await readRows(loops),plan.loops);
   assert.equal(await practice.locator('.practice-progression-heading').count(),plan.loops.length?1:0);
   await pairs.locator('.practice-exercise-tab').first().click();
   assert.equal(await pairs.locator('.practice-exercise-panel:visible').count(),1);
   assert.equal(await pairs.locator('.exercise-tempo-value:visible').inputValue(),String(expected[objective]));
   if(plan.loops.length){
    const heading=practice.locator('.practice-progression-heading');
    assert.equal(await heading.textContent(),'Four-Chord Progressions');
    assert.equal(await heading.evaluate(el=>getComputedStyle(el).borderTopWidth),'1px');
    await loops.locator('.practice-exercise-tab').first().click();
    assert.equal(await loops.locator('.practice-exercise-panel:visible .music-measure').count(),4);
    assert.equal(await pairs.locator('.practice-exercise-panel:visible').count(),0);
    assert.equal(await loops.locator('.exercise-tempo-value:visible').inputValue(),String(expected[objective]));
    if(objective==='one'){
     const play=loops.locator('.play-exercise:visible');
     await play.click();
     await page.waitForFunction(()=>document.querySelector('.objective-panel:not([hidden]) .practice-progression-tabs .play-exercise[aria-pressed=true]'));
     await play.click();
     await page.waitForFunction(()=>!document.querySelector('.objective-panel:not([hidden]) .practice-progression-tabs .play-exercise[aria-pressed=true]'));
    }
   }
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(process.env.ARTIFACT_DIR&&objective==='one'){
    await loops.locator('.practice-exercise-tab').first().click();
    await practice.screenshot({path:process.env.ARTIFACT_DIR+'/Anthem Guitar Practice Preview '+width+'px.png'});
   }
  }
  await page.locator('[data-objective-tab="practice"]').click();
  const library=page.locator('.objective-panel:visible');
  const firstSongs=library.locator('.first-songs-library');
  assert.equal(await firstSongs.locator('.first-song-tab').count(),5);
  assert.equal(await firstSongs.locator(':scope > summary strong').textContent(),'First Songs');
  await firstSongs.locator(':scope > summary').click();
  const london=firstSongs.locator('.first-song-tab').filter({hasText:'London Bridge Is Falling Down'});
  await london.click();
  const song=firstSongs.locator('.first-song-panel:visible');
  assert.deepEqual(await song.locator('.preview-chord').allTextContents(),['C','C','G7','C','C','C','G7','C']);
  await song.locator('[data-preview-chord="g7"]').first().click();
  assert.ok(await page.getByRole('img',{name:/G7 chord diagram/}).isVisible());
  await page.keyboard.press('Escape');
  assert.ok((await firstSongs.locator('.first-song-transfer-note').textContent()).includes('Itsy Bitsy Spider'));
  await firstSongs.locator('.first-song-tab').filter({hasText:'Drunken Sailor'}).click();
  assert.deepEqual(await song.locator('.preview-chord').allTextContents(),['Am','Am','G','G','Am','Am','G','Am']);
  await firstSongs.locator('[data-song-objective="one"] .first-song-tab').first().click();
  assert.equal(await firstSongs.locator('.first-song-panel:visible').count(),1);
  await firstSongs.locator(':scope > summary').click();
  const custom=library.locator('.custom-practice-tools');
  await custom.locator(':scope > summary').click();
  assert.ok(await custom.locator('.custom-dynamic-chord-controls').isVisible());
  await page.locator('[data-objective-tab="strumming"]').click();
  const strumming=page.locator('.objective-panel:visible');
  assert.equal(await strumming.locator('.library-section').count(),3);
  assert.equal(await strumming.locator('details[open]').count(),0);
  await page.locator('[data-objective-tab="one"]').click();

  await page.locator('.instrument-path-details > summary').click();
  await page.locator('[data-course-tab="uke-general"]').click();
  const panel=page.locator('.objective-panel:visible');
  await panel.locator('.objective-practice-group-card').filter({hasText:'Practice the Chords Together'}).locator(':scope > summary').click();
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
