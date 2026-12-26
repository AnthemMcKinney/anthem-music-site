import {samples} from './sample-data.js';
const RATE=22050;
function drum(kind){
 const len=Math.ceil(RATE*({kick:.24,snare:.15,tom:.22,hat:.085,click:.045,accent:.055}[kind]));const out=new Float32Array(len);let p=0,prev=0,seed=0x1a2b3c;
 for(let i=0;i<len;i++){const t=i/RATE;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/4294967296*2-1;const high=noise-prev;prev=noise;
 if(kind==='kick'){p+=2*Math.PI*(55+105*Math.exp(-t*48))/RATE;out[i]=.72*Math.sin(p)*Math.exp(-t*16)+.46*Math.sin(2*p)*Math.exp(-t*23)+.19*Math.sin(3*p)*Math.exp(-t*36)+.16*high*Math.exp(-t*120)}
 else if(kind==='snare')out[i]=(.47*noise+.20*high+.27*Math.sin(2*Math.PI*185*t))*Math.exp(-t*29);
 else if(kind==='tom')out[i]=.75*Math.sin(2*Math.PI*(130*t+1.8*(1-Math.exp(-t*22))))*Math.exp(-t*18);
 else if(kind==='hat')out[i]=.40*high*Math.exp(-t*55);
 else out[i]=.62*Math.sin(2*Math.PI*(kind==='accent'?1420:980)*t)*Math.exp(-t*65);
 }return out;
}
const sounds=Object.fromEntries(['tom'].map(k=>[k,drum(k)]));
for(const [kind,b64] of Object.entries(samples)){
 const raw=atob(b64),a=new Float32Array(raw.length/2);
 for(let i=0;i<a.length;i++){let v=raw.charCodeAt(i*2)|(raw.charCodeAt(i*2+1)<<8);if(v>=32768)v-=65536;a[i]=v/32768}
 sounds[kind]=a;
}
sounds.accent=sounds.click; // same familiar click, downbeat accented via gain

function mix(data,kind,at,volume=1,wrap=false){const sample=sounds[kind],start=Math.round(at*RATE);for(let i=0;i<sample.length;i++){let index=start+i;if(wrap)index%=data.length;else if(index>=data.length)break;if(index>=0)data[index]+=sample[i]*volume;}}
function wave(data){
 const b=new ArrayBuffer(44+data.length*2),v=new DataView(b),str=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i))};str(0,'RIFF');v.setUint32(4,b.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,RATE,true);v.setUint32(28,RATE*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,data.length*2,true);
 for(let i=0;i<data.length;i++)v.setInt16(44+i*2,Math.round(Math.max(-.98,Math.min(.98,data[i]*.88))*32767),true);
 return new Blob([b],{type:'audio/wav'});
}

export {RATE,mix,wave,sounds};
