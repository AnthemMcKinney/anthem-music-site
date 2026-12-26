// Original Anthem teaching drills using standard rudimental vocabulary.
// Each cell is a simultaneous onset; "." is a rest. ">" marks an accent.
const d=(id,title,sub,sticking,description,opts={})=>({id,title,sub,sticking,description,...opts});
export const defaultTempo=d=>({
 '1.4':75,'1.5':60,'1.G':80,
 '2.1':60,'2.2':55,'2.3':55,'2.4':55,'2.5':55,'2.G':60,
 '3.1':70,'3.2':60,'3.3':55,'3.4':55,'3.5':55,'3.G':60,
 '4.1':55,'4.2':55,'4.3':65,'4.4':60,'4.5':60,'4.G':60
}[d.id]??85);
export const objectives=[
 {title:'Keep time',goal:'A steady pulse, even hands and a simple first beat.',drills:[
 d('1.1','Single strokes · eighth notes',2,'RLRLRLRL','Two strokes per click: 1 & 2 & 3 & 4 &. Make both hands sound alike.'),
 d('1.2','Four strokes per hand',2,'RRRRLLLL','Four right, four left. Count eighth notes: 1 & 2 & 3 & 4 &.'),
 d('1.3','Double strokes · eighth notes',2,'RRLLRRLL','Two strokes per hand. Make the second stroke as even as the first.'),
 d('1.4','Single-stroke roll · sixteenth notes',4,'RLRLRLRLRLRLRLRL','Four strokes per click. Count 1 e & a. Start at a comfortable speed and build up.',{bpm:75}),
 d('1.5','Eighths into sixteenths',4,'R.L.R.L.RLRLRLRL','Play eighths on beats 1 and 2, then sixteenths on 3 and 4. Keep the same pulse.',{bpm:75,mixed:true})
 ],groove:d('1.G','First groove · snare & kick',2,'RRLLRRLL','Keep doubles on the snare and add kick on beats 1 and 3. Play along with another musician.',{kick:[0,4]})},
 {title:'Build control',goal:'Read subdivisions and combine singles and doubles.',drills:[
 d('2.1','Single strokes · accented downbeat',4,'RLRLRLRLRLRLRLRL','Four strokes per click with a stronger first stroke of each beat.',{accents:[0,4,8,12],bpm:75}),
 d('2.2','Double-stroke roll · sixteenths',4,'RRLLRRLLRRLLRRLL','Even doubles at four strokes per click. Let the stick rebound naturally.'),
 d('2.3','Single paradiddle',4,'RLRRLRLLRLRRLRLL','Single, single, double; reverse the lead on the next beat.'),
 d('2.4','Paradiddle · accented lead',4,'RLRRLRLLRLRRLRLL','Same paradiddle; slightly accent the first stroke of each beat.',{accents:[0,4,8,12]}),
 d('2.5','Paradiddle variation',4,'RLLRLRRLRLLRLRRL','Move the doubles inside each four-note group. Start slowly and keep the rhythm even.',{bpm:75})
 ],groove:d('2.G','Paradiddle groove',2,'RLRRLRLL','Right hand on closed hi-hat, left hand on snare. Kick on 1 and 3. Same sticking, slower subdivision.',{right:'hat',kick:[0,4]})},
 {title:'Develop the hands',goal:'Triplets, accents and short rolls; move the hands around the kit.',drills:[
 d('3.1','Single strokes · triplets',3,'RLRLRLRLRLRL','Three evenly spaced strokes per click. Alternate hands continuously.'),
 d('3.2','Single-stroke four',3,'RLRL..LRLR..','Four strokes over a triplet beat plus the following downbeat, then rest. Lead with each hand.'),
 d('3.3','Double paradiddle',3,'RLRLRRLRLRLL','Four singles then a double. Alternate right and left lead; feel the two-beat grouping.'),
 d('3.4','Paradiddle-diddle',3,'RLRRLLRLRRLL|LRLLRRLRLLRR','Two singles, two doubles. Right lead in bar 1, left lead in bar 2.'),
 d('3.5','Five-stroke roll',4,'RRLLR...LLRRL...','Two doubles and one finishing single. Rest after the finishing note; alternate lead.',{accents:[4,12]})
 ],groove:d('3.G','Triplet tom fill',3,'RLRLRLRLRLRL','First two beats on the snare, last two beats across the toms. Land on beat 1 with a kick.',{kick:[0],tomFrom:6})},
 {title:'Play the phrase',goal:'Blend rudiments, coordination and four-bar musical phrases.',drills:[
 d('4.1','Seven-stroke roll',4,'RRLLRRL.RRLLRRL.|LLRRLLR.LLRRLLR.','Three doubles and a finishing single. Play the second roll on beat 3.',{accents:[6,14]}),
 d('4.2','Triple paradiddle',4,'RLRLRLRRLRLRLRLL','Six singles then a double. Keep each eight-stroke group even.'),
 d('4.3','Backbeat coordination',2,'RLRLRLRL','Right hand plays every eighth note on hi-hat. Add left hand snare on 2 and 4, kick on 1 and 3.',{backbeat:true,kick:[0,4]}),
 d('4.4','Kick variation',2,'RLRLRLRL','Keep the same hi-hat and snare; move the second kick to the & of 2, then play beat 3.',{backbeat:true,kick:[0,3,4]}),
 d('4.5','Four-bar phrase & fill',2,'RLRLRLRL|RLRLRLRL|RLRLRLRL|RLRLRLRL','Three bars of the backbeat; in bar four play alternating eighth notes across the kit on beats 3 and 4. Land on beat 1.',{backbeat:true,kick:[0,4],fill:true})
 ],groove:d('4.G','Play-along groove & fill',2,'RLRLRLRL|RLRLRLRL|RLRLRLRL|RLRLRLRL','Three bars of moving kick and steady backbeat, then a simple tom fill in bar four. Return strongly to beat one.',{backbeat:true,kick:[0,3,4],fill:true})}
];
export function eventsFor(d){
 const n=4*d.sub;return d.sticking.split('|').flatMap((bar,b)=>{
 if(bar.length!==n)throw Error(d.id+' invalid bar '+bar.length+' expected '+n);
 return [...bar].map((hand,i)=>{
 const fill=d.fill&&b===3&&i>=4;let hits=[],hands=hand==='.'?'':hand;
 if(hand!=='.'){
 if(d.backbeat&&!fill){hits=['hat'];hands='R';if([2,6].includes(i)){hits.push('snare');hands='R+L'}}
 else hits=[fill?(i<6?'snare':'tom'):d.tomFrom!==undefined&&i>=d.tomFrom?'tom':d.right&&hand==='R'?d.right:'snare'];
 }
 if(d.kick?.includes(i)&&!fill)hits.push('kick');
 const duration=(d.mixed&&i<8&&i%2===0)?2:1;
 return {hits,hands,duration,hold:hand==='.'&&(d.mixed&&i<8),accent:!!d.accents?.includes(i),count:i%d.sub===0?String(Math.floor(i/d.sub)+1):d.sub===2?'&':d.sub===3?['','trip','let'][i%3]:['','e','&','a'][i%4]};
 })})
}
export function scoreHits(targets,hits,tolerance){
 // One onset per target, nearest unmatched target inside tolerance. Extra taps count against score.
 const matched=new Map();let extra=0;
 for(const time of hits){let best=-1,dist=tolerance+1e-9;
 for(let i=0;i<targets.length;i++){const delta=Math.abs(time-targets[i]);if(!matched.has(i)&&delta<=dist&&delta<=tolerance){best=i;dist=delta}}
 if(best<0)extra++;else matched.set(best,time-targets[best]);
 }
 const early=[...matched.values()].filter(x=>x<-.025).length,late=[...matched.values()].filter(x=>x>.025).length;
 const missed=targets.length-matched.size,score=targets.length?Math.floor(100*matched.size/(targets.length+extra)):0;
 return {score,matched:matched.size,missed,extra,early,late,onTime:matched.size-early-late,offsets:matched};
}
