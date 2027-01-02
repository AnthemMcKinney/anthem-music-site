import {objectives,eventsFor,scoreHits,defaultTempo} from './curriculum.js?v=14';
import {RATE,mix,wave} from './audio.js?v=14';
import {engravedRest} from './rest-glyphs.js?v=1';
import {matchOnset,markState} from './feedback.js';
import {initRhythmTrainer} from './rhythm-view.js?v=13';
export async function initDrumsView(host){
 const root=host.attachShadow({mode:"open"});
 const style=document.createElement("link");style.rel="stylesheet";style.href=new URL("./style.css?v=20",import.meta.url);
 root.append(style);await new Promise((resolve,reject)=>{style.onload=resolve;style.onerror=reject;});
 const content=document.createElement("div");content.className="drum-content";content.innerHTML='\n<section class="hero"><div class="hero-bottom"><h1>Drum Practice</h1></div></section>\n<nav class="objectives" aria-label="Drum objectives" id="objective-tabs"><button aria-pressed="true" data-obj="1">Objective 1</button><button aria-pressed="false" data-obj="2">Objective 2</button><button aria-pressed="false" data-obj="3">Objective 3</button><button aria-pressed="false" data-obj="4">Objective 4</button><button aria-pressed="false" id="rhythm-tab">Rhythm Trainer</button></nav>\n<details class="intro" id="objective-intro"></details><div id="exercise-list"></div>\n<details class="guide"><summary>How to use these exercises</summary><p>Choose an exercise, enable Loop, and press Play / Practice. Follow the sticking and play along with the click and drum pattern. Stay relaxed and repeat until the movement feels natural.</p><p>Aim for ten minutes of practice per assigned exercise each day to build muscle memory through repetition. Take short breaks if your hands get tense. Objectives are milestones, not hard calendar deadlines.</p><p>Tests score timing of taps, keyboard, supported MIDI or experimental microphone onsets; they do not judge sticking or dynamics. A teacher checks hand technique. Progress is saved only on this device.</p></details>\n';root.append(content);
const $=s=>root.querySelector(s),intro=$('#objective-intro'),list=$('#exercise-list');
const rhythmMount=document.createElement('div');rhythmMount.hidden=true;rhythmMount.id='rhythm-mount';content.insertBefore(rhythmMount,content.querySelector('.guide'));const rhythm=initRhythmTrainer(rhythmMount);let rhythmActive=false;
let loopEnabled=false, output=null, sourceNode=null, micCheck=false, micReady=false, micPeak=0, micOnsets=0;
const fmtTime=sec=>Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
let objective=0, selected=0, session=null, raf=0, serial=0, media=null,url=null,midi=null,stream=null,ctx=null,detector=null;
const clamp=x=>Math.min(160,Math.max(40,Math.round(Number(x)||85)));
function readProgress(key){try{const value=JSON.parse(localStorage.getItem(key)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}catch{return {}}}
let saved=readProgress('anthem-drum-master-v4'),earned=readProgress('anthem-drum-earned-v1');
// Preserve existing earned mastery; streaks still track consecutive perfect tests per input.
for(const [key,value] of Object.entries(saved))if(value===4)earned[key]=true;
const save=()=>{try{localStorage.setItem('anthem-drum-earned-v1',JSON.stringify(earned));localStorage.setItem('anthem-drum-master-v4',JSON.stringify(saved))}catch{}};
const TEST_BARS=4;
const compactPhone=()=>matchMedia('(max-width:620px)').matches;
const storeFor=(d,bpm,bars,input)=>d.id+':'+bpm+':'+bars+':'+input;
const mastered=d=>Object.entries(earned).some(([k,v])=>k.startsWith(d.id+':'+defaultTempo(d)+':')&&k.split(':')[2]===String(TEST_BARS)&&v===true);
function activeDrill(){return [...objectives[objective].drills,objectives[objective].groove][selected]}
function available(){return objectives[objective].drills.every(mastered)}
function audioCategory(type){try{if(navigator.audioSession)navigator.audioSession.type=type}catch{}}
function stop(message='Ready'){
 serial++;cancelAnimationFrame(raf);raf=0;session=null;
 if(sourceNode){sourceNode.onended=null;try{sourceNode.stop()}catch{}sourceNode.disconnect();sourceNode=null}if(output){output.close().catch(()=>{});output=null}micCheck=false;micReady=false;audioCategory('auto');
 if(media){media.pause();media.removeAttribute('src');media.load();media=null}if(url){URL.revokeObjectURL(url);url=null}
 if(detector){detector.onaudioprocess=null;detector.disconnect();detector=null}
 if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
 if(ctx){ctx.close().catch(()=>{});ctx=null}
 if(midi){midi.inputs.forEach(i=>i.onmidimessage=null);midi=null}
 if($('#status')){$('#status').textContent=message;if($('#loop'))$('#loop').disabled=false;for(const id of ['#bpm','#minus','#plus','#input'])if($(id))$(id).disabled=false;if($('#countdown'))$('#countdown').hidden=true;if($('#mic-state')){$('#mic-state').textContent='';$('#mic-level').value=0;$('#mic-check').textContent='Microphone off';$('#mic-check').setAttribute('aria-checked','false');$('#mic-check').disabled=false;}if($('#extra-count'))$('#extra-count').hidden=true;$('#stop').disabled=true;$('#tap').disabled=true;$('#progress').value=0;root.querySelectorAll('.current').forEach(el=>el.classList.remove('current'))}
}
function render(){
 stop();const o=objectives[objective],d=activeDrill(),isGroove=selected===5;
 root.querySelectorAll('#objective-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.obj===objective+1)));
 const outcomes=['Learn the basic rudiments of rhythm and drums.','Play a wider range of rhythms with consistent timing and control.','Build hand independence, dexterity and coordination around the kit.','Put your skills together to play musical drum phrases confidently.'];
 intro.innerHTML='<summary><span>Objective '+(objective+1)+' · '+o.title+'</span><small>'+o.drills.filter(mastered).length+'/5 mastered</small></summary><div class="objective-notes"><p><strong>'+outcomes[objective]+'</strong></p><p>'+o.goal+' <strong>Suggested month '+(objective+1)+'; progress at your pace.</strong></p><p>'+(available()?'Application unlocked':'Application available in preview')+'</p></div>';
 list.innerHTML='<details class="drill-picker" '+(compactPhone()?'':'open')+'><summary>Choose exercise <small>'+(isGroove?'Application':d.id)+'</small></summary><section class="exercise-picker">'+[...o.drills,o.groove].map((x,i)=>'<button data-drill="'+i+'" class="'+(i===5?'application-drill':'')+'" aria-pressed="'+(i===selected)+'"><span>'+(i===5?'Application':x.id)+'</span><strong>'+({ '1.G':'Snare & kick','2.G':'Paradiddle groove','3.G':'Triplet tom fill','4.G':'Backbeat & fill'}[x.id]||x.title)+'</strong><small>'+(i===5?(available()?'Unlocked':'Preview'):mastered(x)?'Mastered ✓':'Practice')+'</small></button>').join('')+'</section></details><section class="trainer"><div class="trainer-title"><div><p class="eyebrow">'+(isGroove?'APPLICATION':'EXERCISE '+d.id)+'</p><h2>'+({ '1.G':'Snare & kick','2.G':'Paradiddle groove','3.G':'Triplet tom fill','4.G':'Backbeat & fill'}[d.id]||d.title)+'</h2></div><span id="streak"></span></div><p>'+d.description+'</p><div class="controls"><label class="control">Practice BPM<span class="tempo-controls"><button id="minus">−</button><input id="bpm" type="number" min="40" max="160" value="'+defaultTempo(d)+'" inputmode="numeric"><button id="plus">+</button></span></label><div class="control test-duration"><span>Test · '+defaultTempo(d)+' BPM</span><strong>4 bars · one pass</strong></div><label class="control">Test input<select id="input"><option value="mic" '+(isGroove||d.backbeat||d.tomFrom!==undefined?'disabled':'selected')+'>Microphone</option><option value="tap" '+(isGroove||d.backbeat||d.tomFrom!==undefined?'selected':'')+'>Tap / spacebar</option><option value="midi">USB MIDI (supported browsers)</option></select></label></div><div id="mic-panel" class="mic-panel"><div class="mic-top"><button id="mic-check" type="button" role="switch" aria-checked="false">Microphone off</button><span id="mic-state" role="status"></span></div><details class="mic-settings"><summary>Mic settings</summary><div class="mic-meter"><meter id="mic-level" min="0" max="1" value="0" aria-label="Microphone level"></meter></div><label class="threshold">Sensitivity <select id="sensitivity"><option value="0.025">High (quiet hits)</option><option value="0.045" selected>Normal</option><option value="0.085">Low (loud hits)</option></select></label><p>Not picking up hits? Raise sensitivity. False hits? Lower sensitivity. Headphones help prevent false hits from the guide.</p></details></div><div class="toolbar"><button id="demo">Play / Practice</button><button id="loop" role="switch" aria-checked="'+loopEnabled+'"><span>Loop</span><span class="toggle-track" aria-hidden="true"></span><span class="loop-state">' +(loopEnabled?'On':'Off')+'</span></button><span class="toolbar-divider" aria-hidden="true"></span><button id="play">Start test</button><button id="stop" disabled>Stop</button></div><div class="score-head"><div class="status-group"><span id="countdown" hidden><span id="count-number">1</span></span><strong id="status" role="status">Ready</strong></div><span id="extra-count" hidden></span><span id="measure">Bars 1–4</span></div><progress id="progress" value="0" max="100" hidden></progress><div id="score" class="score"></div><button id="tap" disabled>Tap with the beat / Space</button><div id="practice-time" class="practice-time"><span>Daily practice goal · 10 min</span><strong id="practice-clock">0:00 / 10:00</strong></div><p class="legend notation-legend">'+notationLegend(d)+'</p><details class="drum-key"><summary>Drum notation key</summary>'+drumKey()+'</details><div id="result" aria-live="polite"></div><dialog id="score-dialog" aria-labelledby="result-title"><div id="modal-score"></div><div class="score-actions"><button id="retry">Start over</button><button id="exit-score">Exit</button></div></dialog><details class="trainer-help"><summary>Input, practice &amp; scoring settings</summary><p class="legend" id="input-hint"></p><label class="click-option"><input type="checkbox" id="click" checked> Include metronome click in practice</label><p class="legend">Practice sounds: the tuner’s acoustic kick, snare, closed hi-hat and metronome click. Tom is a temporary synthesized sound. Timing-only score: each expected onset within ±10% of a beat (max 80 ms; narrower for subdivisions). Extra and missed onsets lower the score. The test always uses the exercise’s required BPM. Four consecutive 100% tests at that tempo and same input count as mastery. Sticking, accents and kit placement are teacher-checked.</p></details></section>';
 root.querySelectorAll('[data-drill]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.drill);render()});
 const change=()=>{stop();$('#bpm').value=clamp($('#bpm').value);drawPage(0,eventsFor(d),d.sub,TEST_BARS);$('#result').innerHTML='';updateStreak();inputHint()};
 $('#minus').onclick=()=>{$('#bpm').value=clamp(+$('#bpm').value-5);change()};$('#plus').onclick=()=>{$('#bpm').value=clamp(+$('#bpm').value+5);change()};
 ['#bpm','#input'].forEach(x=>$(x).onchange=change);
 $('#mic-check').onclick=checkMicrophone;$('#demo').onclick=()=>start('practice');$('#loop').onclick=()=>{
 loopEnabled=!loopEnabled;$('#loop').setAttribute('aria-checked',String(loopEnabled));$('#loop .loop-state').textContent=loopEnabled?'On':'Off';
 if(session?.mode==='practice'&&sourceNode&&output){const a=session;const elapsed=Math.max(0,output.currentTime-a.startAt);
 a.loop=loopEnabled;if(!loopEnabled){a.stopAt=(Math.floor(elapsed/a.total)+1)*a.total;sourceNode.loop=false}else{sourceNode.loop=true;a.stopAt=Infinity;}$('#status').textContent=loopEnabled?'Practice · looping':'Practice · finish this pass'}
 };$('#play').onclick=()=>start('test');$('#stop').onclick=()=>stop('Stopped · not scored');$('#tap').onpointerdown=e=>{e.preventDefault();hit('tap')};$('#tap').onclick=e=>{if(e.detail===0)hit('tap')};
 change()
}
// One shared percussion staff map: the exercise and reference use the same positions.
const STAFF_Y={crash:34,hat:42,openHat:42,ride:38,tom:46,tom2:50,snare:54,tom3:62,kick:70,pedal:78};
function drumHead(kind,x,y){
 const color='#172940';
 if(['hat','openHat','ride','crash','pedal'].includes(kind)){
  return (kind==='crash'?'<path d="M'+(x-9)+' '+y+' H'+(x+9)+'" stroke="'+color+'" stroke-width="1"/>':'')+'<text x="'+x+'" y="'+y+'" font-size="32" font-family="AnthemBravura" text-anchor="middle" fill="'+color+'">&#xE0A9;</text>'+(kind==='openHat'?'<circle cx="'+x+'" cy="'+(y-36)+'" r="3" stroke="'+color+'" stroke-width="1.2" fill="none"/>':'');
 }
 return '<text x="'+x+'" y="'+y+'" font-size="32" font-family="AnthemBravura" text-anchor="middle" fill="'+color+'">&#xE0A4;</text>';
}
function drumKey(){
 const items=[['kick','Bass drum','(Kick)'],['snare','Snare',''],['tom','Tom 1',''],['tom2','Tom 2',''],['tom3','Floor tom','(Tom 3/4)'],['crash','Crash',''],['ride','Ride',''],['hat','Hi-hat',''],['openHat','Hi-hat open',''],['pedal','Hi-hat','with foot']];
 const W=880,start=72,step=85;
 const staff='<svg viewBox="0 0 '+W+' 130" role="img" aria-label="Percussion staff key: bass drum, snare, tom one, tom two, floor tom, crash, ride, hi-hat, open hi-hat and hi-hat with foot"><g fill="none" stroke="#172940" stroke-width="1">'+[42,50,58,66,74].map(y=>'<path d="M12 '+y+' H868"/>').join('')+'</g><g fill="#172940"><rect x="20" y="47" width="4" height="22"/><rect x="28" y="47" width="4" height="22"/></g>'+items.map(([kind,label,sub],i)=>{const x=start+i*step,y=STAFF_Y[kind],pedal=kind==='pedal',stemX=x+4;return drumHead(kind,x,y)+'<path d="M'+stemX+' '+y+' V'+(y-28)+'" stroke="#172940" stroke-width="1.3"/><text x="'+x+'" y="101" text-anchor="middle" font-size="11.5" font-weight="650" fill="#172940">'+label+(sub?'<tspan x="'+x+'" dy="15">'+sub+'</tspan>':'')+'</text>'}).join('')+'</svg>';
 return '<div class="drum-key-staff" tabindex="0" aria-label="Scroll the percussion notation key if needed">'+staff+'</div><p class="legend">Hi-hat and hi-hat open are stick hits; the circle marks open. Hi-hat with foot means press the pedal to make the sound.</p>';
}
function notationLegend(d){
 const hits=new Set(eventsFor(d).flatMap(e=>e.hits));
 let items=['<span class="rh">R = right</span>','<span class="lh">L = left</span>'];
 if(hits.has('snare'))items.push('snare = third space');
 if(hits.has('kick'))items.push('kick = first space');
 if(hits.has('hat'))items.push('× = hi-hat (closed)');
 if(hits.has('tom'))items.push('Tom 1 = fourth space');
 if(d.accents?.length)items.push('&gt; = accent');
 return items.join(' · ')+'<span class="test-legend"><strong>Test mode:</strong> <span class="test-legend-key"><span class="rhythm-good">●</span> on time</span> <span class="test-legend-key"><span class="rhythm-bad">●</span> missed/off time</span></span>';
}
function inputHint(){const mode=$('#input').value;$('#mic-panel').hidden=mode!=='mic';$('#tap').hidden=mode!=='tap';$('#input-hint').textContent=mode==='mic'?'Use headphones so the click cannot trigger the microphone. Allow microphone access; only sharp snare onsets are measured. No audio is stored.':mode==='midi'?'Connect your e-kit via USB MIDI. The test counts note-on timing, not individual pads. Safari may not support MIDI.':'Tap the large button or press Space once per written onset. Simultaneous drum hits count as one onset in this timing-only test.'}
function updateStreak(){const d=activeDrill(),k=storeFor(d,defaultTempo(d),TEST_BARS,$('#input').value);$('#streak').textContent=mastered(d)?'Mastered ✓':Math.min(4,saved[k]||0)+'/4 perfect tests'}
function drawPage(page,events,sub,total){
 const n=4*sub,first=page*4,last=Math.min(total,first+4);$('#measure').textContent='Bars '+(first+1)+'–'+last+' of '+total;
 $('#score').dataset.sub=String(sub);
 $('#score').innerHTML=Array.from({length:last-first},(_,row)=>{
 const bar=first+row,w=sub===1?224:sub===2?280:sub===3?338:402,h=sub===3?130:116,left=57,right=w-12,dx=(right-left)/n,lines=[42,50,58,66,74],yy=STAFF_Y;
 const barEvents=Array.from({length:n},(_,i)=>events[(bar*n+i)%events.length]);
 let out='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Measure '+(bar+1)+', percussion staff, '+(sub===4?'sixteenth notes':sub===3?'triplets':sub===2?'eighth notes':'quarter notes')+'" xmlns="http://www.w3.org/2000/svg"'+(sub===3?' class="triplet-staff"':'')+'><g transform="translate(0 '+(sub===3?14:0)+')"><g fill="none" stroke="#172940" stroke-width="1">'+lines.map(y=>'<path d="M10 '+y+' H'+right+'"/>').join('')+'<path d="M10 42 V74 M'+right+' 42 V74"/></g><text x="10" y="15" font-size="13" fill="#172940" font-weight="bold">'+(bar+1)+'</text><g fill="#172940"><rect x="16" y="47" width="4.2" height="22"/><rect x="24" y="47" width="4.2" height="22"/><text x="34" y="55" font-size="15" font-weight="800">4</text><text x="34" y="72" font-size="15" font-weight="800">4</text></g>';
 const beams=i=>{let e=barEvents[i];return !e?.hits.length?0:sub===4? (e.duration===2?1:2):sub===3||sub===2?(sub===2&&e.duration===2?0:1):0};
 const stemY=sub===3?34:27;
 barEvents.forEach((e,i)=>{
 const x=left+(i+.5)*dx,ys=e.hits.map(h=>yy[h]),beam=beams(i),stem=beam?stemY:Math.min(...ys)-24;
 const handText=e.hands==='R+L'?'<tspan fill="#ba2332">R</tspan><tspan fill="#64748b">+</tspan><tspan fill="#1559bc">L</tspan>':'<tspan fill="'+(e.hands==='R'?'#ba2332':'#1559bc')+'">'+e.hands+'</tspan>';
 out+='<g class="note-slot" data-index="'+(bar*n+i)+'"><rect class="note-bg" x="'+(x-dx/2+1)+'" y="'+(sub===3?-10:4)+'" width="'+Math.max(4,dx-2)+'" height="'+(sub===3?107:93)+'" rx="2"/><text x="'+x+'" y="'+(sub===3?2:16)+'" text-anchor="middle" font-size="'+(n===16?13:14)+'" font-weight="750">'+handText+'</text>';
 if(e.accent)out+='<text x="'+x+'" y="25" text-anchor="middle" font-size="10"> &gt; </text>';
 if(!e.hits.length){if(!e.hold){out+=engravedRest(sub===4?'sixteenth':sub===1?'quarter':'eighth',x,58)}}
 else{
 e.hits.forEach(hit=>{const y=yy[hit];out+=drumHead(hit,x,y)});
 out+='<path d="M'+(x+4)+' '+Math.max(...ys)+' V'+stem+'" stroke="#172940" stroke-width="1.35"/>';
 if(beam){
 const before=i%sub!==0&&beams(i-1)>0,after=i%sub!==sub-1&&beams(i+1)>0;
 const line=(y,len)=>'<path d="M'+(x+4)+' '+y+' h'+len+'" stroke="#172940" stroke-width="3.2"/>';
 if(after){out+=line(stem,dx);if(beam===2&&beams(i+1)===2)out+=line(stem+5,dx)}
 else if(!before){for(let j=0;j<beam;j++)out+='<path d="M'+(x+4)+' '+(stem+j*5)+' q9 5 5 12" stroke="#172940" stroke-width="1.6" fill="none"/>'}
 if(beam===2&&((before&&beams(i-1)===1&&!after)||(after&&beams(i+1)===1&&!before)))out+=line(stem+5,after?dx*.38:-dx*.38);
 }
 }
 if(e.hits.length)out+='<circle class="feedback-dot" cx="'+x+'" cy="106" r="3.8"/>';
 out+='<text x="'+x+'" y="94" font-size="'+(sub===3?10:12)+'" text-anchor="middle" fill="#536676">'+e.count+'</text></g>';
 });
 if(sub===3)for(let i=0;i<4;i++)out+='<text x="'+(left+(i*3+1.5)*dx)+'" y="24" font-size="10" text-anchor="middle">3</text>';
 return out+'</g></svg>';
 }).join('');
}
function renderAudio(events,sub,bpm,mode,bars){
 const beat=60/bpm,step=beat/sub,countin=mode==='test'?4*beat:0,total=countin+bars*4*beat,data=new Float32Array(Math.round((total+(mode==='practice'?0:.1))*RATE)),n=4*sub;
 for(let i=0;i<Math.round(total/step);i++){
 const at=i*step,k=i-Math.round(countin/step);
 if(i%sub===0&&(k<0||mode!=='practice'||$('#click').checked))mix(data,i%n===0?'accent':'click',at,mode==='test'?(i%n===0?1:.78):(i%n===0?.36:.27),mode==='practice');
 if(mode==='practice'&&k>=0)events[k%events.length].hits.forEach(h=>mix(data,h,at,(events[k%events.length].accent?1.04:.79)*(h==='kick'?1.38:h==='hat'?.72:h==='snare'?.5:1),true));
 }
 return {data,beat,step,countin,total};
}
async function setupInput(mode,token){
 if(mode==='midi'){
 if(!navigator.requestMIDIAccess)throw Error('MIDI is not supported in this browser. Use tap or Chrome/Edge on desktop.');
 const a=await navigator.requestMIDIAccess();if(token!==serial)return;if(!a.inputs.size)throw Error('No MIDI input detected. Connect your drum module first.');midi=a;
 let last=-1000;midi.inputs.forEach(i=>i.onmidimessage=e=>{if((e.data[0]&240)===144&&e.data[2]>0&&performance.now()-last>18){last=performance.now();hit('midi')}})
 }else if(mode==='mic'){
 if(micReady&&stream?.active)return;
 if(!navigator.mediaDevices?.getUserMedia)throw Error('Microphone unavailable here. Open in Safari or Chrome and allow microphone access.');
 audioCategory('play-and-record');const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});if(token!==serial){st.getTracks().forEach(t=>t.stop());return}stream=st;
 ctx=new (window.AudioContext||window.webkitAudioContext)();await ctx.resume();if(token!==serial)return;
 const src=ctx.createMediaStreamSource(st);detector=ctx.createScriptProcessor(256,1,1);let last=-1000,floor=.003,previous=0,lastMeter=0;
 micReady=true;micOnsets=0;$('#mic-state').textContent='Mic ready · tap a drum';$('#mic-check').textContent='Microphone on';$('#mic-check').setAttribute('aria-checked','true');$('#mic-check').disabled=false;
 detector.onaudioprocess=e=>{const samples=e.inputBuffer.getChannelData(0);let peak=0,rms=0;for(const v of samples){peak=Math.max(peak,Math.abs(v));rms+=v*v}rms=Math.sqrt(rms/samples.length);
 const threshold=Math.max(Number($('#sensitivity').value),floor*5);const now=performance.now();const transient=peak>=threshold&&peak>previous*1.45&&now-last>48;
 if(transient){last=now;micOnsets++;$('#mic-state').textContent='Mic detected '+micOnsets+' hit'+(micOnsets===1?'':'s');hit('mic')}
 if(peak<threshold)floor=.98*floor+.02*rms;previous=peak*.8+previous*.2;micPeak=Math.max(peak,micPeak*.9);if(now-lastMeter>50){$('#mic-level').value=Math.min(1,micPeak);lastMeter=now;}};const silent=ctx.createGain();silent.gain.value=0;src.connect(detector);detector.connect(silent);silent.connect(ctx.destination)
 }
}
async function checkMicrophone(){
 if(micReady||micCheck||stream){stop('Microphone off');return;}
 stop();const token=serial;micCheck=true;$('#mic-state').textContent='Requesting microphone…';$('#mic-check').textContent='Cancel microphone';$('#mic-check').disabled=false;$('#stop').disabled=false;
 try{await setupInput('mic',token);if(token===serial)$('#status').textContent='Microphone check · no score'}
 catch(e){if(token===serial){stop('Microphone not available');$('#mic-state').textContent='Allow microphone in browser settings, or open in Safari/Chrome. '+(e.name==='NotAllowedError'?'Permission denied.':'');}}
}
function releaseOutput(){cancelAnimationFrame(raf);session=null;if(sourceNode){sourceNode.onended=null;try{sourceNode.stop()}catch{}sourceNode.disconnect();sourceNode=null}if(output){output.close().catch(()=>{});output=null}}
async function start(mode){
 if(mode==='test'){loopEnabled=false;$('#loop').setAttribute('aria-checked','false');$('#loop .loop-state').textContent='Off';}
 const input=$('#input').value,keepMic=mode==='test'&&input==='mic'&&micReady&&stream?.active;
 if(keepMic){releaseOutput();serial++;micCheck=false}else stop();
 const token=serial,d=activeDrill(),events=eventsFor(d),sub=d.sub,bpm=mode==='test'?defaultTempo(d):clamp($('#bpm').value),bars=mode==='test'?TEST_BARS:Math.max(4,events.length/(4*sub));
 $('#result').innerHTML='';$('#practice-clock').textContent='0:00 / 10:00';$('#status').textContent='Preparing…';$('#stop').disabled=false;$('#loop').disabled=mode==='test';if(mode==='test')for(const id of ['#bpm','#minus','#plus','#input'])$(id).disabled=true;
 try{
 audioCategory(mode==='test'&&input==='mic'?'play-and-record':'playback');
 // On older iOS versions without Audio Session API, activate media playback
 // from the same tap (the audible loop remains a sample-accurate Web Audio buffer).
 if(mode==='practice'&&!navigator.audioSession&&(/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1))){
   const silence=new Float32Array(RATE);url=URL.createObjectURL(wave(silence));media=new Audio(url);media.loop=true;media.setAttribute('playsinline','');media.play().catch(()=>{});
 }
 output=new (window.AudioContext||window.webkitAudioContext)();await output.resume();if(token!==serial)return;
 if(mode==='test'&&input!=='tap'&&!keepMic)await setupInput(input,token);if(token!==serial)return;
 const aud=renderAudio(events,sub,bpm,mode,bars);const buf=output.createBuffer(1,aud.data.length,RATE),ch=buf.getChannelData(0);
 for(let i=0;i<ch.length;i++)ch[i]=Math.tanh(aud.data[i]*.88);
 sourceNode=output.createBufferSource();sourceNode.buffer=buf;sourceNode.loop=mode==='practice'&&loopEnabled;sourceNode.connect(output.destination);
 const targets=[],targetSlots=[],targetMap=new Map();for(let i=0;i<bars*4*sub;i++)if(events[i%events.length].hits.length){targetMap.set(i,targets.length);targetSlots.push(i);targets.push(i*aud.step)}
 const startAt=output.currentTime+.08,total=mode==='practice'?buf.duration:aud.total;
 session={mode,d,events,sub,bpm,bars,input,targets,targetSlots,targetMap,hits:[],marks:new Map(),extra:0,page:0,loop:loopEnabled,stopAt:mode==='practice'&&!loopEnabled?total:Infinity,startAt,...aud,total,tolerance:Math.min(.08,aud.beat*.1,aud.step*.38)};
 drawPage(0,events,sub,bars);$('#tap').disabled=mode!=='test'||input!=='tap';$('#extra-count').hidden=mode!=='test';$('#extra-count').textContent='Extra: 0';
 sourceNode.onended=()=>{if(token===serial)finish()};sourceNode.start(startAt);raf=requestAnimationFrame(frame)
 }catch(e){if(token===serial){stop(e.name==='NotAllowedError'?'Microphone permission denied. Enable it in Safari/Chrome.':e.message||'Audio/input unavailable.');}}
}
function applyFeedback(a,elapsed){
 root.querySelectorAll('.note-slot[data-index]').forEach(el=>{const idx=a.targetMap.get(+el.dataset.index);if(idx===undefined)return;const state=markState(idx,a.marks,a.targets,elapsed,a.tolerance);el.classList.toggle('hit-good',state==='good');el.classList.toggle('hit-miss',state==='miss');});
}
function frame(){
 const a=session;if(!a||!output)return;const elapsed=Math.max(0,output.currentTime-a.startAt),t=a.mode==='practice'?elapsed%a.total:elapsed-a.countin;if(a.mode==='test'&&elapsed>=a.total+.12){finish();return}
 if(a.mode==='test'&&t<0){const ring=$('#countdown');ring.hidden=false;ring.style.setProperty('--remaining',Math.max(0,1-elapsed/a.countin)*360+'deg');$('#count-number').textContent=Math.min(4,Math.floor(elapsed/a.beat)+1);$('#status').textContent='Get ready'}
 else{$('#countdown').hidden=true;$('#status').textContent=a.mode==='practice'?(a.loop?'Practice · looping':'Practice · play along'):'Test · '+a.bpm+' BPM'}
 if(a.mode==='practice'){let sec=Math.floor(elapsed);$('#practice-clock').textContent=fmtTime(sec)+' / 10:00'+(sec>=600?' · Goal reached!':'')}
 const step=Math.min(a.bars*4*a.sub-1,Math.max(0,Math.floor(t/a.step))),page=Math.min(Math.floor(step/(4*a.sub*4)),Math.ceil(a.bars/4)-1);
 if(page!==a.page){a.page=page;drawPage(page,a.events,a.sub,a.bars)}
 root.querySelectorAll('.current').forEach(x=>x.classList.remove('current'));if(t>=0)root.querySelector('[data-index="'+step+'"]')?.classList.add('current');
 if(a.mode==='test'&&t>=0)applyFeedback(a,t);
 raf=requestAnimationFrame(frame)
}
function hit(source){
 const a=session;if(!a||a.mode!=='test'||a.input!==source||!output||output.state!=='running')return;
 const t=output.currentTime-a.startAt-a.countin;
 // Keep count-in unscored, except the first target's normal early timing window.
 if(t>=a.bars*4*a.beat||t<0&&(a.targets[0]===undefined||Math.abs(t-a.targets[0])>a.tolerance))return;
 a.hits.push(t);const best=matchOnset(a.targets,a.marks,t,a.tolerance);if(best<0){a.extra++;$('#extra-count').textContent='Extra: '+a.extra;$('#extra-count').classList.add('flash');setTimeout(()=>$('#extra-count')?.classList.remove('flash'),220)}
 applyFeedback(a,t);$('#tap').classList.add('pressed');setTimeout(()=>$('#tap')?.classList.remove('pressed'),80);
}
function finish(){
 const a=session;if(!a)return;if(a.mode!=='test'){const sec=Math.floor(Math.min(a.stopAt,Math.max(a.total,output.currentTime-a.startAt)));stop('Practice complete');$('#practice-clock').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' / 10:00'+(sec>=600?' · Goal reached!':'');$('#progress').value=100;return}
 const r=scoreHits(a.targets,a.hits,a.tolerance),key=storeFor(a.d,a.bpm,a.bars,a.input);saved[key]=r.score===100?Math.min(4,(saved[key]||0)+1):0;if(saved[key]===4)earned[key]=true;save();
 applyFeedback(a,Infinity);stop('Test complete');$('#progress').value=100;$('#extra-count').hidden=false;$('#extra-count').textContent='Extra: '+r.extra;
 $('#result').innerHTML='<div class="result-card"><strong class="score-number">'+r.score+'%</strong><p>'+r.matched+' / '+a.targets.length+' matched · '+r.missed+' missed · '+r.extra+' extra</p><p>'+r.onTime+' centered · '+r.early+' slightly early · '+r.late+' slightly late</p><p>'+(r.score===100?'Perfect timing window! '+saved[key]+'/4 consecutive at these settings.':'Keep practicing this pattern at the same tempo.')+'</p><details><summary>Review timing by measure</summary><div class="review">'+Array.from({length:a.bars},(_,b)=>{let inds=a.targets.map((t,i)=>[t,i]).filter(([t])=>Math.floor(t/(4*a.beat)+1e-7)===b);return '<p><b>Bar '+(b+1)+'</b> '+inds.map(([t,i])=>{let v=r.offsets.get(i);return '<span class="'+(v===undefined?'miss':'good')+'" title="'+(v===undefined?'missed':Math.round(v*1000)+' ms')+'">'+(v===undefined?'×':'✓')+'</span>'}).join(' ')+'</p>'}).join('')+'</div></details></div>';

 const dlg=$('#score-dialog');$('#modal-score').innerHTML='<p class="eyebrow">TEST COMPLETE · '+(a.d.id.endsWith('.G')?'APPLICATION':a.d.id)+'</p><h2 id="result-title">Your score</h2><strong class="score-number">'+r.score+'%</strong><p>'+r.matched+' of '+a.targets.length+' notes on time</p><p>'+r.missed+' missed · '+r.extra+' extra</p><p class="score-mastery">'+(r.score===100?'Nice work! '+saved[key]+'/4 perfect tests.':'Aim for 100%. Practice the pattern, then try again.')+'</p>';
 $('#retry').onclick=()=>{dlg.close();start('test')};
 $('#exit-score').onclick=()=>{dlg.close();$('#status').textContent='Test complete · review your notes';$('#play').focus()};
 dlg.showModal();$('#retry').focus();
 updateStreak();root.querySelectorAll('[data-drill]').forEach((b,i)=>{b.querySelector('small').textContent=i===5?(available()?'Unlocked':'Preview'):mastered(objectives[objective].drills[i])?'Mastered ✓':'Practice'});const o=objectives[objective];intro.querySelector('p:last-child').textContent=o.drills.filter(mastered).length+'/5 drills mastered · '+(available()?'Application unlocked':'Application available in preview');
}
root.querySelectorAll('#objective-tabs button[data-obj]').forEach(b=>b.onclick=()=>{rhythm.show(false);rhythmActive=false;rhythmMount.hidden=true;intro.hidden=false;list.hidden=false;content.querySelector('.guide').hidden=false;objective=+b.dataset.obj-1;selected=0;render()});
$('#rhythm-tab').onclick=()=>{stop();rhythmActive=true;intro.hidden=true;list.hidden=true;content.querySelector('.guide').hidden=true;rhythmMount.hidden=false;root.querySelectorAll('#objective-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.id==='rhythm-tab')));rhythm.show(true)};
root.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!['INPUT','SELECT','TEXTAREA','SUMMARY'].includes(root.activeElement?.tagName)&&session?.mode==='test'&&session.input==='tap'){e.preventDefault();hit('tap')}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(session||micCheck))stop('Paused · not scored')});window.addEventListener('pagehide',()=>stop());render();
return {show(active){rhythm.show(active&&rhythmActive);if(!active){if($('#score-dialog')?.open)$('#score-dialog').close();stop('Ready');}}};
}
