import {rhythms,rhythmEvents,rhythmTolerance,rhythmScore} from './rhythm-data.js?v=4';
import {engravedRest} from './rest-glyphs.js?v=1';
import {markState} from './feedback.js';
import {RATE,mix} from './audio.js?v=14';
import {unlockAudioContext,releasePlayback} from '../tuner/playback-session.js?v=1';

// The rhythm page is deliberately independent from drum objective progress.
export function initRhythmTrainer(mount){
 const style=document.createElement('style');
 style.textContent=`
 .rt{background:var(--surface);color:var(--ink);border:1px solid var(--border);border-radius:11px;padding:12px;min-width:0}
 .rt h2{font-size:20px;margin:0 0 5px}.rt .rt-goal{font-size:15px;color:var(--ink);margin:4px 0 5px}.rt .rt-step,.rt-chooser summary{font-size:14px;font-weight:750;color:var(--ink);line-height:1.35}.rt-setup{margin:10px 0;padding:10px 12px;border:1px solid var(--border);border-radius:8px;background:var(--soft)}.rt .rt-step{margin:0 0 4px;padding:0;color:var(--ink);font-size:14px;font-weight:750}.rt-setup-step+.rt-setup-step{margin-top:10px;padding-top:10px;border-top:1px solid var(--border)}.rt .rt-subtext{font-size:13px;font-weight:400;line-height:1.4;margin:3px 0 7px}.rt-chooser .rt-selected{font-weight:600;display:inline;margin:0}.rt-inputs button small{display:block;font-weight:500;font-size:11px;line-height:1.25;margin-top:3px}.rt-mic-toggle{background:var(--nav);color:white;min-width:150px}.rt-mic-toggle[aria-pressed=true]{background:var(--accent-deep);color:white}.rt-mic-options{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0}.rt p{font-size:14px;line-height:1.4;margin:5px 0;color:var(--text)}
 .rt-chooser{margin:7px 0 0;padding:0;border:0;background:transparent}.rt-chooser summary{cursor:pointer;font-weight:650;font-size:13px;padding:5px 9px;border:1px solid var(--border);background:var(--surface);border-radius:6px}.rt-selected{display:block;font-size:12px;color:var(--text);margin:4px 0}.rt-patterns{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}.rt-patterns button{display:grid;gap:3px;min-width:0;text-align:left;background:var(--surface);color:var(--ink);border:1px solid var(--border);padding:7px}.rt-patterns button[aria-pressed=true]{border:2px solid var(--accent);box-shadow:inset 0 -2px var(--accent)}.rt-patterns strong{font-size:12px;line-height:1.2}.rt-patterns svg{width:88%;max-width:248px;height:auto;display:block;justify-self:center;background:white;border-radius:4px}.rt-patterns .rt-phrase-preview{display:flex;justify-content:center;align-items:center;gap:5px;min-width:0;width:100%}.rt-patterns .rt-two-bar{grid-column:1/-1}.rt-patterns .rt-phrase-preview svg{width:44%;min-width:0;flex:0 1 248px}.rt-patterns small{font-size:11px;color:var(--text)}@media(max-width:620px){.rt-patterns{grid-template-columns:repeat(2,minmax(0,1fr))}}
 .rt-meta,.rt-status{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:700;margin:8px 0}
 .rt-tempo-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0}.rt-tempo-row label{font-weight:750;font-size:13px}.rt-tempo-controls{display:flex;align-items:center;gap:4px;background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:2px}.rt-tempo-controls button{min-width:36px;min-height:34px!important;padding:4px!important}.rt-tempo-controls input{width:52px;min-width:0;text-align:center;border:0;background:transparent;color:var(--ink);font:inherit;font-weight:750;appearance:textfield}.rt-tempo-controls input::-webkit-inner-spin-button{appearance:none}.rt-tempo-controls span{font-size:12px}.rt-bpm-reset{min-height:36px!important;padding:4px 10px!important;background:var(--surface)}
 .rt-controls,.rt-pages,.rt-result-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:9px 0}.rt button{min-height:42px;padding:6px;font-size:13px}
 .rt-start,.rt-retry{background:var(--accent-deep);color:var(--theme-on-accent,white);border-color:var(--accent-deep)}.rt-demo{background:var(--nav);color:white;border-color:var(--nav)}
 .rt-stop{background:var(--panel)}.rt-score{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:4px;border:1px solid var(--border);border-radius:8px;background:var(--panel);max-width:780px;margin-inline:auto}
 .rt-score svg{display:block;width:100%;height:auto;background:white;border-radius:4px;min-width:0;max-width:184px;justify-self:center}
 .rt-note .rt-mark{fill:transparent}.rt-note.rt-current .rt-mark{fill:#f6c54499}.rt-note .rt-dot{fill:transparent}.rt-note.rt-good .rt-dot{fill:#168b49}.rt-note.rt-miss .rt-dot{fill:#c72e3a}
 .rt-tap{background:var(--nav);color:white;display:block;width:100%;min-height:65px!important;font-size:20px!important;margin:9px 0;touch-action:manipulation;user-select:none;-webkit-user-select:none}.rt-tap.rt-pressed{background:var(--accent-deep)}.rt-tap:disabled{opacity:.5}
 .rt-count{--rt-remaining:360deg;display:grid;place-items:center;width:35px;height:35px;flex:0 0 35px;font-weight:850;border-radius:50%;background:conic-gradient(var(--accent) 0deg var(--rt-remaining),var(--panel) var(--rt-remaining) 360deg);position:relative}.rt-count::before{content:'';position:absolute;inset:4px;background:var(--surface);border-radius:50%}.rt-count span{position:relative}
 .rt-state{display:flex;gap:6px;align-items:center}.rt-progress{width:100%;height:5px;accent-color:var(--accent)}.rt-pages{grid-template-columns:1fr 1fr 1fr;align-items:center;text-align:center}.rt-pages span{font-size:13px}
 .rt-result{border:1px solid var(--border);background:var(--panel);padding:10px;border-radius:8px}.rt-score-number{font-size:46px;line-height:1.1;font-weight:850;color:var(--ink)}.rt-extra{color:#ad2630;font-weight:700}
 .rt-result-actions{grid-template-columns:1fr 1fr}.rt-review{font-size:13px;max-height:220px;overflow:auto}.rt-review p{font-size:12px;display:flex;flex-wrap:wrap;gap:5px}.rt-review b{min-width:45px}.rt-review span{border-radius:4px;padding:3px;background:#cdebd7;color:#15552d}.rt-review .rt-bad{background:#f7d2d7;color:#8c2130}
 .rt-legend{font-size:12px!important}.rt-legend .rt-good-label{color:#168b49}.rt-legend .rt-bad-label{color:#c72e3a}
 :host-context(html[data-theme^=dark]) .rt-legend .rt-good-label{color:#73db93}:host-context(html[data-theme^=dark]) .rt-legend .rt-bad-label,:host-context(html[data-theme^=dark]) .rt-extra{color:#ff8e97}
 .rt-inputs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.rt-inputs button{flex:1;min-width:115px;background:var(--surface);color:var(--ink);border:1px solid var(--border)}.rt-inputs button[aria-pressed=true]{border:2px solid var(--accent);background:var(--soft);font-weight:750}.rt-mic-panel{padding:8px;border:1px solid var(--border);border-radius:8px;margin:8px 0}.rt-mic-panel meter{width:100%;height:12px}.rt-mic-panel select{font:inherit;max-width:100%}.rt-input-hint{font-weight:400}.rt-mic-indicator{display:block;text-align:center;margin:9px 0;padding:12px;background:var(--panel);border-radius:8px;font-weight:700}
 .rt [hidden]{display:none!important}
 .rt-legend svg{height:28px;width:24px;vertical-align:middle;background:white;border-radius:3px}
 .rt-about{font-size:13px;margin:3px 0;color:var(--ink)}.rt-about summary,.rt-mic-settings summary{font-size:13px;font-weight:650;cursor:pointer}.rt-mic-settings{margin:4px 0}.rt .rt-mic-status{font-size:12px;margin:3px 0}.rt-mic-panel{padding:5px;margin:4px 0}.rt-setup{margin:6px 0;padding:7px 9px}.rt-setup-step+.rt-setup-step{margin-top:6px;padding-top:6px}.rt-inputs{margin:4px 0}.rt-tempo-row,.rt-controls{margin:4px 0}.rt-status{margin:4px 0}.rt-score{max-width:740px}\n @media(max-width:620px){.rt{padding:8px}.rt-score{grid-template-columns:repeat(2,minmax(0,1fr))}.rt h2{font-size:18px}.rt button{font-size:12px}.rt-tap{min-height:61px!important}}
 `;
 mount.append(style);
 const panel=document.createElement('section');panel.className='rt';
 panel.innerHTML=`<h2>Rhythm Trainer</h2><details class="rt-about"><summary>Tighten your rhythm and build a steady sense of time.</summary><p>Good timing matters on every instrument. Practice reading rhythms and see how closely you stay with the beat. All tests run four measures in 4/4, at your selected tempo.</p></details>
 <section class="rt-setup" aria-label="Rhythm trainer setup"><section class="rt-setup-step"><h3 class="rt-step">1. Choose a rhythm</h3><details class="rt-chooser"><summary><span class="rt-selected"></span></summary><div class="rt-patterns" aria-label="Choose rhythm by notation"></div></details></section>
 <section class="rt-setup-step"><h3 class="rt-step">2. Choose how to play</h3><div class="rt-inputs" role="group" aria-label="Rhythm input"><button type="button" class="rt-input-tap" aria-pressed="true">Tap / Spacebar<small>Computer, phone or tablet</small></button><button type="button" class="rt-input-mic" aria-pressed="false">Microphone<small>Drum kit or audible taps</small></button></div>
 <p class="rt-input-hint rt-subtext"></p><div class="rt-mic-panel" hidden><button type="button" class="rt-mic-toggle" aria-pressed="false">Enable microphone</button><details class="rt-mic-settings"><summary>Mic settings</summary><p>Turn on the microphone and play a drum, clap or tap a surface. Keep speaker volume moderate. Headphones are optional; use Visual only if the guide causes extra hits. Nothing is recorded.</p><div class="rt-mic-options"><label>Guide <select class="rt-mic-guide"><option value="audio">Sound + visual</option><option value="visual">Visual only</option></select></label><label>Sensitivity <select class="rt-sensitivity"><option value=".018">High</option><option value=".035" selected>Normal</option><option value=".075">Low</option></select></label></div><meter class="rt-level" min="0" max="1" value="0"></meter></details><p class="rt-mic-status" role="status">Microphone off</p></div>
 </section><section class="rt-setup-step"><h3 class="rt-step">3. Practice, then test your timing</h3><div class="rt-tempo-row"><label for="rt-bpm">Tempo</label><div class="rt-tempo-controls"><button type="button" class="rt-bpm-minus" aria-label="Decrease tempo">−</button><input id="rt-bpm" class="rt-bpm" type="number" min="40" max="160" step="1" inputmode="numeric" aria-label="Tempo in beats per minute"><span>BPM</span><button type="button" class="rt-bpm-plus" aria-label="Increase tempo">+</button></div><button type="button" class="rt-bpm-reset">Reset</button></div><div class="rt-controls"><button class="rt-demo">Listen / Practice</button><button class="rt-start">Start test</button><button class="rt-stop" disabled>Stop</button></div></section></section>
 <div class="rt-status"><div class="rt-state"><div class="rt-count" hidden><span>1</span></div><span class="rt-status-text" role="status">Ready</span></div><span class="rt-extra" hidden>Extra: 0</span></div>
 <progress class="rt-progress" value="0" max="16" aria-label="Test progress"></progress>
 <div class="rt-score" aria-label="Rhythm notation"></div><button class="rt-tap" disabled>Tap / press Spacebar</button><div class="rt-mic-indicator" hidden>Play a short, clear sound</div>
 <div class="rt-pages" hidden><button class="rt-prev">Previous 4</button><span class="rt-page">Bars 1–4</span><button class="rt-next">Next 4</button></div>
 <p class="rt-legend"><span class="rt-good-label">●</span> on time · <span class="rt-bad-label">●</span> missed/off time · extra inputs shown separately.</p>
 <div class="rt-result" hidden aria-live="polite"></div>
 <details><summary>How testing works</summary><p>Listen / Practice loops four measures with a guide and live red/green timing feedback until you press Stop. No grade is given. Start test plays a four-beat count-in, then the metronome alone for exactly four measures and gives a score. Use the selected input only: tap the button or press Spacebar, or use the microphone. Headphones are optional; choose Visual only if sound from the app produces false hits. Play each note, and count through rests without tapping. The timing window gets tighter at faster tempos (up to ±120 ms). The final guitar exercise repeats a two-measure phrase twice. The score measures timing, not sticking or dynamics.</p></details>`;
 mount.append(panel);
 const $=s=>panel.querySelector(s),chooser=$('.rt-chooser'),picker=$('.rt-patterns'),score=$('.rt-score'),result=$('.rt-result'),tap=$('.rt-tap'),count=$('.rt-count');
 const TEST_BARS=4,owner={};
 let exercise=rhythms[0],bpm=exercise.bpm,events=rhythmEvents(exercise),page=0,session=null,audio=null,nodes=[],raf=0,serial=0,review=null,active=false,input='tap',stream=null,micSource=null,detector=null,micMute=null,micStarting=false;
 const ink='#172940';
 function measureSVG(ex,exEvents,bar,preview=false){
   // Compact previews use closer rhythmic spacing, never non-uniform scaling.
   const W=preview?248:240,H=preview?76:104,left=48,right=W-13,dx=(right-left)/4;
   let svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+(preview?'Pattern preview':'Measure '+(bar+1))+'" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="'+ink+'" stroke-width="1">'+[35,43,51,59,67].map(y=>'<path d="M10 '+y+' H'+right+'"/>').join('')+'<path d="M10 35V67 M'+right+' 35V67"/></g><text x="10" y="15" fill="'+ink+'" font-size="13" font-weight="bold">'+(bar+1)+'</text><g fill="'+ink+'"><rect x="16" y="40" width="4" height="22"/><rect x="24" y="40" width="4" height="22"/><text x="34" y="48" font-size="15" font-weight="bold">4</text><text x="34" y="65" font-size="15" font-weight="bold">4</text></g>';
   for(let b=0;b<4;b++){
    const cell=ex.bars[bar][b],ev=exEvents.filter(e=>e.bar===bar&&e.beat===b);
    for(const e of ev){
     const x=left+(b+(e.duration===1?.5:e.part*.5+.25))*dx, width=dx*e.duration,x0=x-width/2+2;
     svg+='<g class="rt-note" data-time="'+e.time+'" data-rest="'+e.rest+'" data-duration="'+e.duration+'"><rect class="rt-mark" x="'+x0+'" y="4" width="'+(width-4)+'" height="94" rx="3"/>';
     if(e.rest){
      svg+=engravedRest(e.duration===1?'quarter':'eighth',x,51,ink);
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
  const elapsed=a.done?Infinity:a.stoppedAt!==undefined?a.stoppedAt:audio?Math.max(-a.countin,clockTime(a)):-Infinity;
  for(const el of score.querySelectorAll('.rt-note')){
   const t=+el.dataset.time,index=a.targetIndex.get(t);
   el.classList.toggle('rt-current',!a.done&&elapsed>=t*a.beat&&elapsed<(t+Number(el.dataset.duration))*a.beat);
   if(index===undefined)continue;
   const state=markState(index,a.marks,a.targets,elapsed,a.tolerance);
   el.classList.toggle('rt-good',state==='good');el.classList.toggle('rt-miss',state==='miss');
  }
 }
 function setTempo(value){const n=Number(value);bpm=Math.min(160,Math.max(40,Number.isFinite(n)&&String(value).trim()?Math.round(n):exercise.bpm));$('.rt-bpm').value=bpm;$('.rt-bpm-reset').disabled=bpm===exercise.bpm;}
 function lockTempo(locked){for(const k of ['.rt-bpm','.rt-bpm-minus','.rt-bpm-plus'])$(k).disabled=locked;$('.rt-bpm-reset').disabled=locked||bpm===exercise.bpm;}
 function release(keepMic=false){
  serial++;cancelAnimationFrame(raf);raf=0;session=null;
  for(const node of nodes){node.onended=null;try{node.stop()}catch{}try{node.disconnect()}catch{}}nodes=[];
  if(!keepMic){micStarting=false;if(detector){detector.onaudioprocess=null;try{detector.disconnect()}catch{}detector=null}if(micSource){try{micSource.disconnect()}catch{}micSource=null}if(micMute){try{micMute.disconnect()}catch{}micMute=null}if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
  releasePlayback(owner);if(audio){audio.onstatechange=null;audio.close().catch(()=>{});audio=null}
  try{if(navigator.audioSession)navigator.audioSession.type='auto'}catch{}$('.rt-mic-toggle').setAttribute('aria-pressed','false');$('.rt-mic-toggle').textContent='Enable microphone';}
  lockTempo(false);picker.querySelectorAll('button').forEach(b=>b.disabled=false);$('.rt-demo').disabled=false;$('.rt-start').disabled=false;$('.rt-stop').disabled=true;tap.disabled=true;count.hidden=true;
  $('.rt-prev').disabled=page===0;$('.rt-next').disabled=page===lastPage();$('.rt-input-tap').disabled=false;$('.rt-input-mic').disabled=false;if(!keepMic){$('.rt-mic-status').textContent='Microphone off';$('.rt-level').value=0}$('.rt-mic-toggle').disabled=false;$('.rt-mic-guide').disabled=false;
 }
 function reset(){
  release();review=null;page=0;result.hidden=true;$('.rt-progress').max=16;$('.rt-progress').value=0;$('.rt-extra').hidden=true;$('.rt-status-text').textContent='Ready';
  events=rhythmEvents(exercise);$('.rt-selected').textContent=String(exercise.id).padStart(2,'0')+' · '+exercise.title;picker.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.exercise===exercise.id)));
  notation(0);
 }
 function updateInput(){
  const mic=input==='mic';$('.rt-input-tap').setAttribute('aria-pressed',String(!mic));$('.rt-input-mic').setAttribute('aria-pressed',String(mic));$('.rt-mic-panel').hidden=!mic;tap.hidden=mic;$('.rt-mic-indicator').hidden=!mic;
  $('.rt-input-hint').textContent=mic?'Enable the microphone and play each written note.':'Tap the big button or press Spacebar for each written note.';
 }
 function makeBuffer(beats,beat,guide){
  const data=new Float32Array(Math.round(beats*beat*RATE));
  for(let i=0;i<beats;i++)mix(data,'click',i*beat,i%4===0?1.24:.93);
  if(guide)for(const e of events)if(!e.rest&&e.time<beats)mix(data,'snare',e.time*beat,.42);
  const buffer=audio.createBuffer(1,data.length,RATE),out=buffer.getChannelData(0);for(let i=0;i<data.length;i++)out[i]=Math.tanh(data[i]*.95);
  return buffer;
 }
 function playBuffer(buffer,at,loop=false){
  const n=audio.createBufferSource();n.buffer=buffer;n.loop=loop;n.connect(audio.destination);nodes.push(n);n.start(at);return n;
 }
 async function setupMic(pending,token){
  const st=await pending;if(token!==serial){st.getTracks().forEach(t=>t.stop());return false}stream=st;
  try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch{}
  if(audio.state!=='running'){let timer;try{await Promise.race([audio.resume(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Audio did not resume.')),4000)})])}finally{clearTimeout(timer)}}if(token!==serial||audio.state!=='running')return false;
  micSource=audio.createMediaStreamSource(st);detector=audio.createScriptProcessor(256,1,1);micMute=audio.createGain();micMute.gain.value=0;micSource.connect(detector);detector.connect(micMute);micMute.connect(audio.destination);
  let floor=.002,prev=0,last=-1000,lastMeter=0;
  detector.onaudioprocess=e=>{
   if(stream!==st||!audio)return;
   const v=e.inputBuffer.getChannelData(0);let peak=0,sum=0;for(const x of v){peak=Math.max(peak,Math.abs(x));sum+=x*x}const rms=Math.sqrt(sum/v.length),now=audio.currentTime,threshold=Number($('.rt-sensitivity').value)||.035;
   if(now-lastMeter>.075){$('.rt-level').value=Math.min(1,peak*2);lastMeter=now}
   if(rms>Math.max(threshold,4*floor)&&rms>Math.max(prev*1.45,prev+.008)&&now-last>.075){last=now;$('.rt-mic-status').textContent='Sound detected';hit('mic',heardTime()-v.length/audio.sampleRate*.5);}
   else if(now-last>.3){floor=.98*floor+.02*Math.min(rms,threshold);$('.rt-mic-status').textContent='Microphone on · listening'}
   prev=rms;
  };
  $('.rt-mic-status').textContent='Microphone on · play a sound';$('.rt-mic-toggle').setAttribute('aria-pressed','true');$('.rt-mic-toggle').textContent='Microphone on · turn off';return true;
 }
 async function toggleMic(){
  if(input!=='mic')return;
  if(stream||micStarting){stopPractice('Microphone off');return;}
  if(!navigator.mediaDevices?.getUserMedia){$('.rt-mic-status').textContent='Microphone unavailable. Choose Tap / Spacebar.';return;}
  const token=serial;micStarting=true;$('.rt-mic-toggle').textContent='Cancel microphone';$('.rt-mic-status').textContent='Allow microphone access…';
  try{
   const A=window.AudioContext||window.webkitAudioContext;if(!A)throw Error('Audio unavailable');
   audio=new A({latencyHint:'interactive'});const ready=unlockAudioContext(audio,owner);
   const pending=navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}});
   pending.then(st=>{if(token!==serial)st.getTracks().forEach(t=>t.stop());else stream=st},()=>{});pending.catch(()=>{});
   await ready;if(token!==serial)return;
   if(!await setupMic(pending,token)){if(token!==serial)return;throw Error('Microphone unavailable');}
  }catch(e){if(token===serial){release();$('.rt-mic-status').textContent='Could not enable the microphone. Check permission and try again.'}}
  finally{if(token===serial)micStarting=false}
 }
 function heardTime(){
  const t=audio?.getOutputTimestamp?.(),now=performance.now();
  if(t&&t.contextTime>0&&t.performanceTime>0&&Math.abs(now-t.performanceTime)<500){
   const estimate=t.contextTime+(now-t.performanceTime)/1000;
   if(Math.abs(estimate-audio.currentTime)<.35)return estimate;
  }
  return audio.currentTime-Math.min(.15,Math.max(0,(audio.baseLatency||0)+(audio.outputLatency||0)));
 }
 function clockTime(a){return heardTime()-a.playAt-a.countin-(a.mode==='demo'?a.cycle*a.duration:0)}
 function cycleFor(a,t){if(a.mode==='demo'&&t>=a.duration){const steps=Math.floor(t/a.duration);a.cycle+=steps;a.hits=steps===1?(a.nextHits||[]):[];a.nextHits=[];a.marks=rhythmScore(a.targets,a.hits,a.beat).offsets;a.extra=0;$('.rt-extra').textContent='Extra: 0';return t-steps*a.duration}return t}
 function stopPractice(message='Stopped · not scored'){
  if(session?.mode==='demo'&&audio){const a=session;a.stoppedAt=cycleFor(a,clockTime(a));review=a;}
  else review=null;
  release();notation(page);$('.rt-status-text').textContent=message;
 }
 async function start(mode){
  if(input==='mic'&&(!stream||stream.active===false||micStarting||!detector)){ $('.rt-status-text').textContent='Enable microphone first, then choose Practice or Test.';$('.rt-mic-toggle').focus({preventScroll:true});return;}
  const micEnabled=input==='mic';release(micEnabled);review=null;page=0;notation(0);result.hidden=true;$('.rt-progress').value=0;$('.rt-extra').hidden=false;$('.rt-extra').textContent='Extra: 0';
  const token=serial,source=input;lockTempo(true);chooser.open=false;picker.querySelectorAll('button').forEach(b=>b.disabled=true);$('.rt-demo').disabled=true;$('.rt-start').disabled=true;$('.rt-stop').disabled=false;$('.rt-input-tap').disabled=true;$('.rt-input-mic').disabled=true;$('.rt-mic-guide').disabled=true;$('.rt-prev').disabled=true;$('.rt-next').disabled=true;$('.rt-status-text').textContent='Preparing audio…';
  try{
   const A=window.AudioContext||window.webkitAudioContext;if(!A)throw Error('Audio is not available in this browser.');
   if(!micEnabled){audio=new A({latencyHint:'interactive'});await unlockAudioContext(audio,owner);}
   else if(audio.state!=='running'){let timer;try{await Promise.race([audio.resume(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Audio did not resume.')),4000)})])}finally{clearTimeout(timer)}}
   if(token!==serial)return;
   if(!audio||audio.state!=='running')throw Error('Audio not ready. Try again.');
   const audible=!micEnabled||$('.rt-mic-guide').value!=='visual';
   const bars=TEST_BARS,beat=60/bpm,countin=4*beat,duration=bars*4*beat;
   const countBuffer=audible?makeBuffer(4,beat,false):null,body=audible?makeBuffer(bars*4,beat,mode==='demo'):null;
   const notes=events.filter(e=>!e.rest&&e.bar<bars),targets=notes.map(e=>e.time*beat),targetIndex=new Map(notes.map((e,i)=>[e.time,i]));
   // Derive the display and input clock from the scheduled audio start, not the click event.
   const playAt=audio.currentTime+.25,tolerance=rhythmTolerance(beat);
   session={mode,source,bars,bpm,beat,countin,duration,total:countin+duration,playAt,targets,targetIndex,marks:new Map(),hits:[],extra:0,tolerance,cycle:0};
   tap.disabled=source!=='tap';if(source==='tap')tap.focus({preventScroll:true});
   if(audible){playBuffer(countBuffer,playAt);const main=playBuffer(body,playAt+countin,mode==='demo');if(mode==='test')main.onended=()=>{if(token===serial&&session&&heardTime()-session.playAt>=session.total)finish()};}
   audio.onstatechange=()=>{if(token===serial&&session&&audio?.state!=='running')stopPractice('Audio interrupted · start again')};
   raf=requestAnimationFrame(frame);
  }catch(e){if(token===serial){release();$('.rt-status-text').textContent=source==='mic'?'Could not start audio or microphone. Allow access or choose Tap / Spacebar.':(e?.message||'Audio unavailable. Tap Start again.')}}
 }
 function frame(){
  const a=session;if(!a||!audio)return;
  const elapsed=heardTime()-a.playAt;let t=clockTime(a);
  if(t<0){count.hidden=false;count.style.setProperty('--rt-remaining',Math.max(0,Math.min(1,1-elapsed/a.countin))*360+'deg');count.querySelector('span').textContent=Math.max(1,Math.min(4,Math.floor(elapsed/a.beat)+1));$('.rt-status-text').textContent=elapsed<0?'Audio ready':'Get ready';}
  else{t=cycleFor(a,t);count.hidden=true;$('.rt-status-text').textContent=(a.mode==='test'?'Test':'Practice · repeating')+' · '+a.bpm+' BPM';$('.rt-progress').value=Math.min(a.bars*4,t/a.beat);applyMarks(a);}
  if(a.mode==='test'&&elapsed>=a.total){finish();return}raf=requestAnimationFrame(frame);
 }
 function hit(source='tap',at=audio?heardTime():undefined){
  const a=session;if(!a||a.source!==source||!audio||audio.state!=='running')return;
  let t=at-a.playAt-a.countin-(a.mode==='demo'?a.cycle*a.duration:0);
  t=cycleFor(a,t);
  if(t>=a.duration||t<0&&(a.targets[0]===undefined||Math.abs(t-a.targets[0])>Math.min(.19,a.beat*.24)))return;
  if(a.mode==='demo'&&a.targets[0]===0&&t>=a.duration-a.tolerance){(a.nextHits??=[]).push(t-a.duration);return;}
  a.hits.push(t);const current=rhythmScore(a.targets,a.hits,a.beat);a.marks=current.offsets;a.extra=current.extra;$('.rt-extra').textContent='Extra: '+a.extra;
  applyMarks(a);if(source==='tap'){tap.classList.add('rt-pressed');setTimeout(()=>tap.classList.remove('rt-pressed'),80);}
 }
 function finish(){
  const a=session;if(!a)return;
  if(a.mode==='demo'){stopPractice();return}
  const r=rhythmScore(a.targets,a.hits,a.beat);a.done=true;a.marks=r.offsets;review=a;release();$('.rt-progress').value=a.bars*4;$('.rt-status-text').textContent='Test complete';$('.rt-extra').hidden=false;$('.rt-extra').textContent='Extra: '+r.extra;
  const avg=r.assigned.size?Math.round([...r.assigned.values()].reduce((sum,x)=>sum+Math.abs(x),0)*1000/r.assigned.size):null;
  result.innerHTML='<h2>Test complete · '+a.bpm+' BPM</h2><strong class="rt-score-number">'+r.score+'%</strong><p>'+r.matched+' of '+a.targets.length+' notes on time · '+r.offTime+' off time · '+r.missed+' missed · '+r.extra+' extra</p><p>'+r.onTime+' centered · '+r.early+' early · '+r.late+' late'+(avg===null?'':' · Average timing error '+avg+' ms')+'</p><div class="rt-result-actions"><button class="rt-retry">Start over</button><button class="rt-review-btn">Review all four bars</button></div><details><summary>Timing by measure</summary><div class="rt-review">'+Array.from({length:a.bars},(_,b)=>'<p><b>Bar '+(b+1)+'</b>'+a.targets.map((t,i)=>({t,i})).filter(x=>Math.floor(x.t/(4*a.beat)+1e-7)===b).map(({i})=>{const v=r.assigned.get(i);return v===undefined?'<span class="rt-bad">miss</span>':'<span'+(r.offsets.has(i)?'':' class="rt-bad"')+'>'+Math.round(v*1000)+' ms</span>'}).join(' ')+'</p>').join('')+'</div></details>';
  result.hidden=false;$('.rt-retry').onclick=()=>start('test');$('.rt-review-btn').onclick=()=>{page=0;notation(0);score.scrollIntoView({block:'nearest'})};notation(page);result.scrollIntoView({block:'nearest'});
 }
 picker.innerHTML=rhythms.map(r=>{const ev=rhythmEvents(r),two=r.phraseLength===2;return '<button class="'+(two?'rt-two-bar':'')+'" data-exercise="'+r.id+'" aria-label="Exercise '+r.id+' · '+r.title+'" aria-pressed="false"><strong>'+String(r.id).padStart(2,'0')+' · '+r.title+'</strong>'+(two?'<div class="rt-phrase-preview">'+measureSVG(r,ev,0,true)+measureSVG(r,ev,1,true)+'</div>':measureSVG(r,ev,0,true))+'<small>'+r.bpm+' BPM'+(two?' · 2-bar phrase':'')+'</small></button>';}).join('');
 picker.querySelectorAll('button').forEach(b=>b.onclick=()=>{exercise=rhythms[+b.dataset.exercise-1];setTempo(exercise.bpm);reset();chooser.open=false;panel.scrollIntoView({block:'nearest'})});$('.rt-demo').onclick=()=>start('demo');$('.rt-start').onclick=()=>start('test');$('.rt-stop').onclick=()=>stopPractice();$('.rt-mic-toggle').onclick=toggleMic;$('.rt-input-tap').onclick=()=>{input='tap';reset();updateInput()};$('.rt-input-mic').onclick=()=>{input='mic';reset();updateInput()};
 $('.rt-prev').onclick=()=>{if(!session&&page>0)notation(--page)};$('.rt-next').onclick=()=>{if(!session&&page<lastPage())notation(++page)};
 tap.onpointerdown=e=>{e.preventDefault();hit()};tap.onclick=e=>{if(e.detail===0)hit()};
 function key(e){if(active&&session?.source==='tap'&&e.code==='Space'&&!e.repeat&&!['INPUT','SELECT','TEXTAREA','SUMMARY'].includes(mount.getRootNode().activeElement?.tagName)){e.preventDefault();hit()}}
 window.addEventListener('keydown',key);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&(session||stream||micStarting))stopPractice('Paused · not scored')});
 window.addEventListener('pagehide',release);
 $('.rt-bpm').onchange=()=>setTempo($('.rt-bpm').value);$('.rt-bpm-minus').onclick=()=>setTempo(bpm-5);$('.rt-bpm-plus').onclick=()=>setTempo(bpm+5);$('.rt-bpm-reset').onclick=()=>setTempo(exercise.bpm);
 setTempo(bpm);reset();updateInput();
 return {show(on){active=on;if(!on){release();if(!review){notation(page);$('.rt-status-text').textContent='Ready'}}}};
}
