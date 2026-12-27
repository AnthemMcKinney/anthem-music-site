// Original Anthem rhythm-reading exercises. Beat cells: Q quarter, R quarter rest,
// EE two eighths, EX eighth+rest, XE rest+eighth, XX two eighth rests.
const plans=[
 ['Quarter notes','Tap once on each beat.',80,['Q Q Q Q']],
 ['Steady quarter notes','Keep a steady pulse for all 16 bars.',90,['Q Q Q Q']],
 ['Quarter-note pulse','Maintain that pulse at a quicker tempo.',100,['Q Q Q Q']],
 ['First eighth notes','Feel two even taps on each eighth-note beat.',75,['Q Q Q EE','Q EE Q Q','EE Q Q Q','Q Q EE Q']],
 ['Eighth-note pairs','Count 1 & 2 & 3 & 4 &; tap only written notes.',75,['EE EE Q Q','Q EE EE Q','Q Q EE EE','EE Q Q EE']],
 ['All eighth notes','Keep the two subdivisions evenly spaced.',80,['EE EE EE EE']],
 ['Mix quarters and eighths','Switch subdivisions without changing the pulse.',80,['Q EE Q EE','EE Q EE Q','EE EE Q Q','Q Q EE EE']],
 ['Changing rhythms','Read the next measure before you play it.',85,['Q EE EE Q','EE Q EE EE','EE EE Q EE','Q Q Q EE']],
 ['Quarter rests','Stay silent on the rest, but keep counting.',75,['Q Q Q R','Q R Q Q','R Q Q Q','Q Q R Q']],
 ['One-beat silence','Count through the gaps.',80,['Q R Q R','R Q R Q','Q Q R R','R R Q Q']],
 ['Eighths and quarter rests','Keep the eighth notes even around rests.',75,['EE R Q Q','Q EE R Q','R Q EE Q','Q R Q EE']],
 ['Quarter-rest review','Read changing note and rest combinations.',80,['EE Q R EE','Q R EE Q','R EE EE Q','EE R Q R']],
 ['First eighth rests','Play the first half, leave the second half silent.',70,['EX Q Q Q','Q EX Q Q','Q Q EX Q','Q Q Q EX']],
 ['Offbeat eighth notes','Count the beat silently; tap its &.',70,['XE Q Q Q','Q XE Q Q','Q Q XE Q','Q Q Q XE']],
 ['Eighth-rest pairs','Alternate an onbeat and an offbeat tap.',70,['EX XE Q Q','Q XE EX Q','XE EX Q EE','Q EX XE EE']],
 ['Rests on both subdivisions','Keep counting as notes move off the beat.',75,['EE EX XE Q','XE Q EX EE','EX EE Q XE','Q XE EE EX']],
 ['Mixed rests','Read quarter and eighth rests together.',75,['Q R XE EE','EX Q R XE','EE XE R Q','R EX EE Q']],
 ['Syncopated reading','Follow the written attacks, not just the click.',80,['XE EX XE Q','EX XE EE R','Q XE EX XE','XE R EE EX']],
 ['Rhythm challenge','Maintain a steady pulse through varied rests.',85,['EX R XE EE','XE EE EX Q','Q XE R EX','EE EX XE R','R Q EE XE','EX XE Q EE','EE R EX XE','Q EE XE EX']],
 ['Final review','Bring quarters, eighths and both rests together.',90,['Q EE EX XE','R XE Q EE','EE EX R Q','XE Q EE EX','Q R XE EX','EX EE Q R','XE EX EE Q','EE Q R XE']]
];
export const rhythms=plans.map(([title,description,bpm,patterns],i)=>({id:i+1,title,description,bpm,bars:Array.from({length:16},(_,j)=>patterns[(j+Math.floor(j/4))%patterns.length].split(' '))}));
export function rhythmEvents(exercise){
 const events=[];
 exercise.bars.forEach((bar,m)=>bar.forEach((cell,b)=>{
  if(cell==='Q'||cell==='R')events.push({time:m*4+b,duration:1,rest:cell==='R',bar:m,beat:b,part:0});
  else for(let k=0;k<2;k++)events.push({time:m*4+b+k*.5,duration:.5,rest:cell[k]==='X',bar:m,beat:b,part:k});
 }));
 return events;
}
