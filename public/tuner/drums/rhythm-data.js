// Original one-measure reading patterns. Each cell occupies one beat.
// Q quarter, R quarter rest, EE two eighths, EX eighth/rest, XE rest/eighth.
const plans=[
 ['Quarter notes','Tap once per beat.',80,'Q Q Q Q'],
 ['First eighth-note pair','Two taps on beat four.',80,'Q Q Q EE'],
 ['Eighth notes on beat three','Two taps on beat three.',80,'Q Q EE Q'],
 ['Eighth notes on beat two','Keep the pulse when the subdivision changes.',80,'Q EE Q Q'],
 ['Alternating subdivisions','Two taps, one tap, two taps, one tap.',75,'EE Q EE Q'],
 ['Quarter and eighth-note pairs','One tap, two taps, one tap, two taps.',80,'Q EE Q EE'],
 ['Two pairs of eighths','Keep the eighths even before the quarters.',80,'EE EE Q Q'],
 ['All eighth notes','Count 1 & 2 & 3 & 4 &.',80,'EE EE EE EE'],
 ['Quarter rest','Count silently on beat two.',75,'Q R Q EE'],
 ['Alternating quarter rests','Play beats one and three; rest on two and four.',80,'Q R Q R'],
 ['Quarter rest with eighths','Keep the pulse through the gap.',75,'EE R Q EE'],
 ['Quarter-rest review','Two quarters, one rest, two eighths.',80,'Q Q R EE'],
 ['First eighth rest','Tap on one, rest on its &, then play quarters.',70,'EX Q Q Q'],
 ['Offbeat eighth note','Rest on beat one; tap on its &.',70,'XE Q Q Q'],
 ['Eighth-rest pairs','Tap on one and the & of two.',70,'EX XE Q Q'],
 ['Common strumming rhythm','Tap 1, 2, the & of 2, the & of 3, 4, the & of 4. The same down–down-up–up–down-up rhythm.',75,'Q EE XE EE'],
 ['Mixed rests','Quarter, quarter rest, offbeat eighth, eighth pair.',75,'Q R XE EE'],
 ['Two eighth rests across beats','Leave the & of one and beat two silent; play the & of two.',75,'EX XE EE Q'],
 ['Syncopated reading','Rest on beat one, tap on two, three and its &, then the & of four.',80,'R Q EE XE'],
 ['Final review','A quarter rest, offbeat eighth, onbeat eighth, and eighth pair.',80,'R XE EX EE']
];
export const rhythms=plans.map(([title,description,bpm,pattern],i)=>({id:i+1,title,description,bpm,bars:Array.from({length:4},()=>pattern.split(' '))}));
export function rhythmEvents(exercise){
 const events=[];
 exercise.bars.forEach((bar,m)=>bar.forEach((cell,b)=>{
  if(cell==='Q'||cell==='R')events.push({time:m*4+b,duration:1,rest:cell==='R',bar:m,beat:b,part:0});
  else for(let k=0;k<2;k++)events.push({time:m*4+b+k*.5,duration:.5,rest:cell[k]==='X',bar:m,beat:b,part:k});
 }));
 return events;
}
export const rhythmTolerance=beat=>Math.min(.12,beat*.16);

// A slightly early/late strike can belong to one note without becoming an extra tap.
// The wider assignment window stays below half the shortest eighth-note spacing,
// so taps on the rest subdivision cannot be credited to a neighboring note.
export function rhythmScore(targets,hits,beat){
 const tolerance=rhythmTolerance(beat),assignWindow=Math.min(.19,beat*.24),assigned=new Map(),offsets=new Map();let extra=0;
 for(const hit of hits){
  let best=-1,dist=assignWindow+1e-9;
  for(let i=0;i<targets.length;i++){
   const delta=Math.abs(hit-targets[i]);
   if(!assigned.has(i)&&delta<=assignWindow&&delta<dist){dist=delta;best=i;}
  }
  if(best<0){extra++;continue}
  const delta=hit-targets[best];assigned.set(best,delta);
  if(Math.abs(delta)<=tolerance)offsets.set(best,delta);
 }
 const matched=offsets.size,offTime=assigned.size-matched,missed=targets.length-assigned.size;
 const early=[...offsets.values()].filter(x=>x<-.025).length,late=[...offsets.values()].filter(x=>x>.025).length;
 return {score:targets.length?Math.floor(100*matched/(targets.length+extra)):0,matched,offTime,missed,extra,early,late,onTime:matched-early-late,offsets,assigned};
}
