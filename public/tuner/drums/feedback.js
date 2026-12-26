// Classify each expected onset in real time, then reconcile with the exact same
// matching rule as the final test. Extra hits never consume a future onset.
export function matchOnset(targets,marks,time,tolerance) {
 let best=-1,dist=tolerance+1e-9;
 for(let i=0;i<targets.length;i++){let delta=Math.abs(time-targets[i]);if(!marks.has(i)&&delta<=dist&&delta<=tolerance){best=i;dist=delta}}
 if(best!==-1)marks.set(best,time-targets[best]);
 return best;
}
export function markState(index,marks,targets,elapsed,tolerance){
 if(marks.has(index))return 'good';
 return elapsed>targets[index]+tolerance?'miss':'pending';
}
