import {rhythms,rhythmEvents,rhythmTolerance,rhythmScore} from './rhythm-data.js?v=4';
import {markState} from './feedback.js';
import {RATE,mix} from './audio.js?v=14';

// The rhythm page is deliberately independent from drum objective progress.
export function initRhythmTrainer(mount){
 const style=document.createElement('style');
 style.textContent=`
 .rt{background:var(--surface);color:var(--ink);border:1px solid var(--border);border-radius:11px;padding:12px;min-width:0}
 .rt h2{font-size:20px;margin:0 0 5px}.rt p{font-size:14px;line-height:1.4;margin:5px 0;color:var(--text)}
 .rt-chooser{margin:10px 0;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--soft)}.rt-chooser summary{cursor:pointer;font-weight:750;font-size:14px;padding:3px}.rt-selected{display:block;font-size:12px;color:var(--text);margin:4px 0}.rt-patterns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}.rt-patterns button{display:grid;gap:3px;min-width:0;text-align:left;background:var(--surface);color:var(--ink);border:1px solid var(--border);padding:7px}.rt-patterns button[aria-pressed=true]{border:2px solid var(--accent);box-shadow:inset 0 -2px var(--accent)}.rt-patterns strong{font-size:12px;line-height:1.2}.rt-patterns svg{width:88%;max-width:248px;height:auto;display:block;justify-self:center;background:white;border-radius:4px}.rt-patterns .rt-phrase-preview{display:flex;justify-content:center;align-items:center;gap:5px;min-width:0;width:100%}.rt-patterns .rt-two-bar{grid-column:1/-1}.rt-patterns .rt-phrase-preview svg{width:44%;min-width:0;flex:0 1 248px}.rt-patterns small{font-size:11px;color:var(--text)}@media(max-width:620px){.rt-patterns{grid-template-columns:repeat(2,minmax(0,1fr))}}
 .rt-meta,.rt-status{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:700;margin:8px 0}
 .rt-controls,.rt-pages,.rt-result-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:9px 0}.rt button{min-height:42px;padding:6px;font-size:13px}
 .rt-start,.rt-retry{background:var(--accent-deep);color:var(--theme-on-accent,white);border-color:var(--accent-deep)}.rt-demo{background:var(--nav);color:white;border-color:var(--nav)}
 .rt-stop{background:var(--panel)}.rt-score{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;padding:4px;border:1px solid var(--border);border-radius:8px;background:var(--panel)}
 .rt-score svg{display:block;width:100%;height:auto;background:white;border-radius:4px;min-width:0}
 .rt-note .rt-mark{fill:transparent}.rt-note.rt-current .rt-mark{fill:#f6c54499}.rt-note .rt-dot{fill:transparent}.rt-note.rt-good .rt-dot{fill:#168b49}.rt-note.rt-miss .rt-dot{fill:#c72e3a}
 .rt-tap{background:var(--nav);color:white;display:block;width:100%;min-height:65px!important;font-size:20px!important;margin:9px 0;touch-action:manipulation;user-select:none;-webkit-user-select:none}.rt-tap.rt-pressed{background:var(--accent-deep)}.rt-tap:disabled{opacity:.5}
 .rt-count{--rt-remaining:360deg;display:grid;place-items:center;width:35px;height:35px;flex:0 0 35px;font-weight:850;border-radius:50%;background:conic-gradient(var(--accent) 0deg var(--rt-remaining),var(--panel) var(--rt-remaining) 360deg);position:relative}.rt-count::before{content:'';position:absolute;inset:4px;background:var(--surface);border-radius:50%}.rt-count span{position:relative}
 .rt-state{display:flex;gap:6px;align-items:center}.rt-progress{width:100%;height:5px;accent-color:var(--accent)}.rt-pages{grid-template-columns:1fr 1fr 1fr;align-items:center;text-align:center}.rt-pages span{font-size:13px}
 .rt-result{border:1px solid var(--border);background:var(--panel);padding:10px;border-radius:8px}.rt-score-number{font-size:46px;line-height:1.1;font-weight:850;color:var(--ink)}.rt-extra{color:#ad2630;font-weight:700}
 .rt-result-actions{grid-template-columns:1fr 1fr}.rt-review{font-size:13px;max-height:220px;overflow:auto}.rt-review p{font-size:12px;display:flex;flex-wrap:wrap;gap:5px}.rt-review b{min-width:45px}.rt-review span{border-radius:4px;padding:3px;background:#cdebd7;color:#15552d}.rt-review .rt-bad{background:#f7d2d7;color:#8c2130}
 .rt-legend{font-size:12px!important}.rt-legend .rt-good-label{color:#168b49}.rt-legend .rt-bad-label{color:#c72e3a}
 :host-context(html[data-theme^=dark]) .rt-legend .rt-good-label{color:#73db93}:host-context(html[data-theme^=dark]) .rt-legend .rt-bad-label,:host-context(html[data-theme^=dark]) .rt-extra{color:#ff8e97}
 .rt-legend svg{height:28px;width:24px;vertical-align:middle;background:white;border-radius:3px}
 @media(max-width:620px){.rt{padding:8px}.rt-score{grid-template-columns:1fr}.rt h2{font-size:18px}.rt button{font-size:12px}.rt-tap{min-height:61px!important}}
 `;
 mount.append(style);
 const panel=document.createElement('section');panel.className='rt';
 panel.innerHTML=`<h2>Rhythm Trainer</h2><p>Read the rhythm and tap each written note. Keep counting through rests. No instrument or microphone needed.</p>
 <details class="rt-chooser" open><summary>Choose an exercise <span class="rt-selected"></span></summary><div class="rt-patterns" aria-label="Choose rhythm by notation"></div></details>
 <p class="rt-description"></p><div class="rt-meta"><span class="rt-tempo"></span><span>4/4 · 4-bar test</span></div>
 <div class="rt-controls"><button class="rt-demo">Listen / Practice</button><button class="rt-start">Start test</button><button class="rt-stop" disabled>Stop</button></div>
 <div class="rt-status"><div class="rt-state"><div class="rt-count" hidden><span>1</span></div><span class="rt-status-text" role="status">Ready</span></div><span class="rt-extra" hidden>Extra: 0</span></div>
 <progress class="rt-progress" value="0" max="16" aria-label="Test progress"></progress>
 <div class="rt-score" aria-label="Rhythm notation"></div><button class="rt-tap" disabled>Tap the rhythm / Space</button>
 <div class="rt-pages" hidden><button class="rt-prev">Previous 4</button><span class="rt-page">Bars 1–4</span><button class="rt-next">Next 4</button></div>
 <p class="rt-legend">Test mode: <span class="rt-good-label">●</span> on time · <span class="rt-bad-label">●</span> missed/off time · extra taps lower your score.</p>
 <div class="rt-result" hidden aria-live="polite"></div>
 <details><summary>How scores work</summary><p>Listen first if you need an example. In the test, a four-beat count-in leads to the metronome alone. Tap or press Space for each note; don't tap during rests. A hit inside the timing window counts, and missed notes or extra taps reduce the score. Most exercises repeat the same four-beat pattern in all four measures. The final guitar exercise repeats a two-measure phrase twice. Both practice and testing stop after four measures. The timing window is approximately ±120 ms; a near but off-time tap is not counted twice. Taps on rests and extra taps reduce the score. Use the timing review to see how early or late you were. The score measures timing, not which hand you use.</p></details>`;
 mount.append(panel);
 const $=s=>panel.querySelector(s),chooser=$('.rt-chooser'),picker=$('.rt-patterns'),score=$('.rt-score'),result=$('.rt-result'),tap=$('.rt-tap'),count=$('.rt-count');
 const TEST_BARS=4,PRACTICE_BARS=4;
 let exercise=rhythms[0],events=rhythmEvents(exercise),page=0,session=null,audio=null,node=null,raf=0,serial=0,review=null,active=false;
 const ink='#172940';
 function measureSVG(ex,exEvents,bar,preview=false){
   // Compact previews use closer rhythmic spacing, never non-uniform scaling.
   const W=preview?248:520,H=preview?76:104,left=preview?48:56,right=W-13,dx=(right-left)/4;
   let svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+(preview?'Pattern preview':'Measure '+(bar+1))+'" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="'+ink+'" stroke-width="1">'+[35,43,51,59,67].map(y=>'<path d="M10 '+y+' H'+right+'"/>').join('')+'<path d="M10 35V67 M'+right+' 35V67"/></g><text x="10" y="15" fill="'+ink+'" font-size="13" font-weight="bold">'+(bar+1)+'</text><g fill="'+ink+'"><rect x="16" y="40" width="4" height="22"/><rect x="24" y="40" width="4" height="22"/><text x="34" y="48" font-size="15" font-weight="bold">4</text><text x="34" y="65" font-size="15" font-weight="bold">4</text></g>';
   for(let b=0;b<4;b++){
    const cell=ex.bars[bar][b],ev=exEvents.filter(e=>e.bar===bar&&e.beat===b);
    for(const e of ev){
     const x=left+(b+(e.duration===1?.5:e.part*.5+.25))*dx, width=dx*e.duration,x0=x-width/2+2;
     svg+='<g class="rt-note" data-time="'+e.time+'" data-rest="'+e.rest+'" data-duration="'+e.duration+'"><rect class="rt-mark" x="'+x0+'" y="4" width="'+(width-4)+'" height="94" rx="3"/>';
     if(e.rest){
      // Conventional zig-zag quarter rest and flagged eighth rest.
      if(e.duration===1)svg+='<path d="M'+(x-3)+' 32 l8 11 -7 7 8 11 -8 -3 q-6 0 -4 6 l5 4" fill="none" stroke="'+ink+'" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';
      else svg+='<circle cx="'+(x-4)+'" cy="41" r="3.5" fill="'+ink+'"/><path d="M'+(x-4)+' 41 q7 7 12 2 l-8 22" fill="none" stroke="'+ink+'" stroke-width="2.5" stroke-linecap="round"/>';
     }else{
      svg+='<ellipse cx="'+x+'" cy="47" rx="5.8" ry="4.0" transform="rotate(-17 '+x+' 47)" fill="'+ink+'"/><path d="M'+(x+5)+' 47 V21" stroke="'+ink+'" stroke-width="1.7"/>';
      if(e.duration===.5){if(cell==='EE'&&e.part===0)svg+='<path d="M'+(x+5)+' 21 h'+(dx*.5)+'" stroke="'+ink+'" stroke-width="4"/>';else if(cell!=='EE')svg+='<path d="M'+(x+5)+' 21 q15 8 8 18" fill="none" stroke="'+ink+'" stroke-width="2.8"/>'}
      svg+='<circle class="rt-dot" cx="'+x+'" cy="93" r="4.5"/>';
     }
     if(!preview)svg+='<text x="'+x+'" y="81" text-anchor="middle" fill="#536676" font-size="13">'+(e.part===1?'&amp;':b+1)+'</text>';svg+='</g>';
    }
   }
   return svg+'</svg>';
 }
 function lastPage(){return 0}
 function notation(p){const start=p*4;score.innerHTML=Array.from({length:4},(_,row)=>measureSVG(exercise,events,start+row)).join('');
  $('.rt-page').textContent='Bars '+(start+1)+'–'+(start+4);
  $('.rt-prev').disabled=p===0||!!session;$('.rt-next').disabled=p===lastPage()||!!session;
  applyMarks(session||review);
 }
 function applyMarks(a){
  if(!a)return;
  const elapsed=a.done?Infinity:audio?audio.currentTime-a.playAt-a.countin:-Infinity;
  for(const el of score.querySelectorAll('.rt-note')){
   const t=+el.dataset.time,index=a.targetIndex.get(t);
   el.classList.toggle('rt-current',!a.done&&elapsed>=t*a.beat&&elapsed<(t+Number(el.dataset.duration))*a.beat);
   if(index===undefined||a.mode!=='test')continue;
   const state=markState(index,a.marks,a.targets,elapsed,a.tolerance);
   el.classList.toggle('rt-good',state==='good');el.classList.toggle('rt-miss',state==='miss');
  }
 }
 function release(){
  serial++;cancelAnimationFrame(raf);raf=0;session=null;
  if(node){node.onended=null;try{node.stop()}catch{}try{node.disconnect()}catch{}node=null}
  if(audio){audio.close().catch(()=>{});audio=null}
  try{if(navigator.audioSession)navigator.audioSession.type='auto'}catch{}
  picker.querySelectorAll('button').forEach(b=>b.disabled=false);$('.rt-demo').disabled=false;$('.rt-start').disabled=false;$('.rt-stop').disabled=true;tap.disabled=true;count.hidden=true;
  $('.rt-prev').disabled=page===0;$('.rt-next').disabled=page===lastPage();
 }
 function reset(){
  release();review=null;page=0;result.hidden=true;$('.rt-progress').max=16;$('.rt-progress').value=0;$('.rt-extra').hidden=true;$('.rt-status-text').textContent='Ready';
  events=rhythmEvents(exercise);$('.rt-selected').textContent=String(exercise.id).padStart(2,'0')+' · '+exercise.title;picker.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.exercise===exercise.id)));
  $('.rt-description').textContent=exercise.description;
  $('.rt-tempo').textContent=exercise.bpm+' BPM';notation(0);
 }
 async function start(mode){
  release();review=null;page=0;notation(0);result.hidden=true;$('.rt-progress').value=0;$('.rt-extra').hidden=mode!=='test';$('.rt-extra').textContent='Extra: 0';
  const token=serial;chooser.open=false;picker.querySelectorAll('button').forEach(b=>b.disabled=true);$('.rt-demo').disabled=true;$('.rt-start').disabled=true;$('.rt-stop').disabled=false;$('.rt-prev').disabled=true;$('.rt-next').disabled=true;$('.rt-status-text').textContent='Preparing…';
  try{
   try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
   const A=window.AudioContext||window.webkitAudioContext;if(!A)throw Error('Audio is not available in this browser.');
   audio=new A();await audio.resume();if(token!==serial)return;
   const bars=mode==='test'?TEST_BARS:PRACTICE_BARS,beat=60/exercise.bpm,countin=4*beat,duration=bars*4*beat,total=countin+duration;
   $('.rt-progress').max=bars*4;
   const data=new Float32Array(Math.ceil((total+.1)*RATE));
   for(let i=0;i<4+bars*4;i++)mix(data,'click',i*beat,i%4===0?.95:.65);
   if(mode==='demo')for(const e of events)if(!e.rest)mix(data,'snare',countin+e.time*beat,.38);
   const buffer=audio.createBuffer(1,data.length,RATE);const out=buffer.getChannelData(0);for(let i=0;i<data.length;i++)out[i]=Math.tanh(data[i]*.88);
   node=audio.createBufferSource();node.buffer=buffer;node.connect(audio.destination);
   const notes=events.filter(e=>!e.rest&&e.bar<bars),targets=notes.map(e=>e.time*beat),targetIndex=new Map(notes.map((e,i)=>[e.time,i]));
   const playAt=audio.currentTime+.1,tolerance=rhythmTolerance(beat);
   session={mode,bars,beat,countin,duration,total,playAt,targets,targetIndex,marks:new Map(),hits:[],extra:0,tolerance};
   tap.disabled=mode!=='test';if(mode==='test')tap.focus({preventScroll:true});node.onended=()=>{if(token===serial)finish()};node.start(playAt);raf=requestAnimationFrame(frame);
  }catch(e){if(token===serial){release();$('.rt-status-text').textContent='Audio unavailable. Try again in Safari or Chrome.'}}
 }
 function frame(){
  const a=session;if(!a||!audio)return;
  const elapsed=Math.max(0,audio.currentTime-a.playAt),t=elapsed-a.countin;
  if(t<0){count.hidden=false;count.style.setProperty('--rt-remaining',Math.max(0,1-elapsed/a.countin)*360+'deg');count.querySelector('span').textContent=Math.min(4,Math.floor(elapsed/a.beat)+1);$('.rt-status-text').textContent='Get ready';}
  else{count.hidden=true;$('.rt-status-text').textContent=(a.mode==='test'?'Test':'Listen')+' · '+exercise.bpm+' BPM';$('.rt-progress').value=Math.min(a.bars*4,t/a.beat);const p=Math.min(a.bars/4-1,Math.floor(t/(16*a.beat)));if(p!==page){page=p;notation(page)}applyMarks(a);}
  if(elapsed>=a.total+.12){finish();return}raf=requestAnimationFrame(frame);
 }
 function hit(){
  const a=session;if(!a||a.mode!=='test'||!audio||audio.state!=='running')return;
  const t=audio.currentTime-a.playAt-a.countin;
  if(t>=a.duration||t<0&&(a.targets[0]===undefined||Math.abs(t-a.targets[0])>Math.min(.19,a.beat*.24)))return;
  a.hits.push(t);const current=rhythmScore(a.targets,a.hits,a.beat);a.marks=current.offsets;a.extra=current.extra;$('.rt-extra').textContent='Extra: '+a.extra;
  applyMarks(a);tap.classList.add('rt-pressed');setTimeout(()=>tap.classList.remove('rt-pressed'),80);
 }
 function finish(){
  const a=session;if(!a)return;
  if(a.mode==='demo'){release();$('.rt-status-text').textContent='Listen complete';$('.rt-progress').value=a.bars*4;return}
  const r=rhythmScore(a.targets,a.hits,a.beat);a.done=true;a.marks=r.offsets;review=a;release();$('.rt-progress').value=a.bars*4;$('.rt-status-text').textContent='Test complete';$('.rt-extra').hidden=false;$('.rt-extra').textContent='Extra: '+r.extra;
  const avg=r.assigned.size?Math.round([...r.assigned.values()].reduce((sum,x)=>sum+Math.abs(x),0)*1000/r.assigned.size):null;
  result.innerHTML='<h2>Test complete</h2><strong class="rt-score-number">'+r.score+'%</strong><p>'+r.matched+' of '+a.targets.length+' notes on time · '+r.offTime+' off time · '+r.missed+' missed · '+r.extra+' extra</p><p>'+r.onTime+' centered · '+r.early+' early · '+r.late+' late'+(avg===null?'':' · Average timing error '+avg+' ms')+'</p><div class="rt-result-actions"><button class="rt-retry">Start over</button><button class="rt-review-btn">Review all four bars</button></div><details><summary>Timing by measure</summary><div class="rt-review">'+Array.from({length:a.bars},(_,b)=>'<p><b>Bar '+(b+1)+'</b>'+a.targets.map((t,i)=>({t,i})).filter(x=>Math.floor(x.t/(4*a.beat)+1e-7)===b).map(({i})=>{const v=r.assigned.get(i);return v===undefined?'<span class="rt-bad">miss</span>':'<span'+(r.offsets.has(i)?'':' class="rt-bad"')+'>'+Math.round(v*1000)+' ms</span>'}).join(' ')+'</p>').join('')+'</div></details>';
  result.hidden=false;$('.rt-retry').onclick=()=>start('test');$('.rt-review-btn').onclick=()=>{page=0;notation(0);score.scrollIntoView({block:'nearest'})};notation(page);result.scrollIntoView({block:'nearest'});
 }
 picker.innerHTML=rhythms.map(r=>{const ev=rhythmEvents(r),two=r.phraseLength===2;return '<button class="'+(two?'rt-two-bar':'')+'" data-exercise="'+r.id+'" aria-label="Exercise '+r.id+' · '+r.title+'" aria-pressed="false"><strong>'+String(r.id).padStart(2,'0')+' · '+r.title+'</strong>'+(two?'<div class="rt-phrase-preview">'+measureSVG(r,ev,0,true)+measureSVG(r,ev,1,true)+'</div>':measureSVG(r,ev,0,true))+'<small>'+r.bpm+' BPM'+(two?' · 2-bar phrase':'')+'</small></button>';}).join('');
 picker.querySelectorAll('button').forEach(b=>b.onclick=()=>{exercise=rhythms[+b.dataset.exercise-1];reset();chooser.open=false;panel.scrollIntoView({block:'nearest'})});$('.rt-demo').onclick=()=>start('demo');$('.rt-start').onclick=()=>start('test');$('.rt-stop').onclick=()=>{release();review=null;notation(page);$('.rt-status-text').textContent='Stopped · not scored'};
 $('.rt-prev').onclick=()=>{if(!session&&page>0)notation(--page)};$('.rt-next').onclick=()=>{if(!session&&page<lastPage())notation(++page)};
 tap.onpointerdown=e=>{e.preventDefault();hit()};tap.onclick=e=>{if(e.detail===0)hit()};
 function key(e){if(active&&session?.mode==='test'&&e.code==='Space'&&!e.repeat&&!['INPUT','SELECT','TEXTAREA','SUMMARY'].includes(mount.getRootNode().activeElement?.tagName)){e.preventDefault();hit()}}
 window.addEventListener('keydown',key);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&session){release();review=null;$('.rt-status-text').textContent='Paused · not scored';notation(page)}});
 window.addEventListener('pagehide',release);
 reset();
 return {show(on){active=on;if(!on){release();if(!review){notation(page);$('.rt-status-text').textContent='Ready'}}}};
}
