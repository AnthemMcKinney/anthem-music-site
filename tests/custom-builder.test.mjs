import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../public/tuner/tuner/chords.js',import.meta.url),'utf8');
test('hidden nested custom summary cannot trap the editor closed',()=>{
 const template=source.match(/function fullyCustomProgressionBuilder\([\s\S]*?return `([\s\S]*?)<summary>/)?.[1];
 assert.ok(template);assert.match(template,/<details\b[^>]*class="custom-progression-builder[^>]*\bopen>/);
});
test('scroll state ignores open details inside closed ancestors and hidden course panels',()=>{
 const expression=source.match(/const syncPageLock=\(\)=>([^;]+);/)[1];
 const detail=(visible,closedAncestor)=>({offsetParent:visible?{}:null,parentElement:{closest:()=>closedAncestor?{}:null}});
 for(const [items,expected] of [[[detail(true,true)],false],[[detail(false,false)],false],[[detail(true,false)],true],[[detail(true,true),detail(true,false)],true],[[],false]]){
  let actual;vm.runInNewContext(expression,{section:{querySelectorAll:()=>items},document:{body:{classList:{toggle:(name,value)=>{assert.equal(name,'chords-unlocked');actual=value;}}}}});assert.equal(actual,expected);
 }
});
