import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../public/tuner/tuner/chords.js',import.meta.url),'utf8');
const definitions=source.slice(source.indexOf('const chords='),source.indexOf('const customRootNames='));
const diagramFunction=source.slice(source.indexOf('function diagram('),source.indexOf('function variationLinks('));
const titles=source.slice(source.indexOf('function chordTitleParts('),source.indexOf('function chordCard('));
const {chords,diagram,chordTitleParts}=vm.runInNewContext(`${definitions};const guitarStrings=['E','A','D','G','B','e'];${diagramFunction};${titles};({chords,diagram,chordTitleParts})`);
for(const id of ['g','cadd9','f-full','b-major-barre','uke-c','bar-g'].filter(id=>chords.some(c=>c.id===id)))test(`${id}: trimmed diagram preserves every string, marker and fingering`,()=>{
 const chord=chords.find(c=>c.id===id),svg=diagram(chord),count=chord.strings?.length||6;
 assert.equal((svg.match(/class="string-name/g)||[]).length,count);
 assert.equal((svg.match(/class="open"/g)||[]).length,chord.frets.filter(f=>f===0).length);
 assert.equal((svg.match(/class="mute"/g)||[]).length,chord.frets.filter(f=>f==='x').length);
 assert.match(svg,/cx="214.5" cy="71.5" r="7" class="fret-position-marker"/);
 assert.equal((svg.match(/<line x1="58"[^>]+class="string-shadow/g)||[]).length,count);
 assert.ok(svg.indexOf('class="nut"')<svg.indexOf('class="string-shadow'),'nut is behind uninterrupted shadows');
 assert.doesNotMatch(svg, /<mask|clip-path|mask=/, 'no nut shadow mask');
 const [,x,y,w,h]=svg.match(/viewBox="([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"/).map(Number);
 assert.equal(x,18);assert.equal(w,290);
 const firstY=count===6?24:31,lastY=count===6?119:112;
 assert.ok(firstY-8.5>=y&&lastY+8.5<=y+h,'finger circles remain inside trimmed view box');
});
test('Shape descriptions remain below the chord name, including the full F barre',()=>{
 const title=chordTitleParts(chords.find(c=>c.id==='f-full'));
 assert.equal(title.title,'F');assert.equal(title.subtitle,'full barre');
});
test('Chord preview restores original speaker artwork with explicit Play action label',()=>{
 assert.ok(source.includes("const speakerIcon=()=>'<svg viewBox=\"0 0 75 75\" aria-hidden=\"true\"><path d=\"M39.389 13.769 22.235 28.606H6v19.093h15.989L39.389 62.75V13.769Z\"/><path d=\"M48 27.6a19.5 19.5 0 0 1 0 21.4M55.1 20.5a30 30 0 0 1 0 35.6M61.6 14a38.8 38.8 0 0 1 0 48.6\"/></svg>';"));
 assert.match(source,/aria-label="Play \$\{c.name\} chord"/);
 assert.doesNotMatch(source,/aria-label="Hear \$\{c.name\} chord"/);
});
test('Requested Patterns includes the authorized email request destination',()=>{
 assert.match(source,/mailto:info@anthemmusic\.net\?subject=Practice%20pattern%20request/);
});
test('Chord quality formatting is shared while minor remains baseline',()=>{
 const fn=source.slice(source.indexOf('function formatChordLabel('),source.indexOf('function chordCard('));
 const format=vm.runInNewContext(`${fn};formatChordLabel`);
 assert.match(format('Cadd9'),/C<sup>add9<\/sup>/);
 assert.match(format('G7'),/G<sup>7<\/sup>/);
 assert.equal(format('Em'),'<span class="chord-name">Em</span>');
 assert.equal(format('More essential shapes'),'More essential shapes');
 assert.match(source,/>G, Cadd9, D, Em<\/h2>/);
});

 test('Objective 1 sevenths keep spoken labels and the D family returns to D',()=>{
 for(const [id,label] of [['g7','G seven'],['d7','D seven'],['bar-g7-option','G seven'],['bar-d7-option','D seven'],['uke-c7-option','C seven'],['e7','E seven'],['b7','B seven'],['bm7','B minor seven'],['f-sharp-7','F-sharp seven']]){
  const chord=chords.find(c=>c.id===id);assert.equal(chordTitleParts(chord).subtitle,label);
 }
 const base=chords.find(c=>c.id==='bar-d'),option=chords.find(c=>c.id==='bar-d7-option'),standalone=chords.find(c=>c.id==='bar-d7');
 assert.deepEqual([...base.variants],['bar-d7-option']);assert.equal(option.variantOf,base.id);assert.deepEqual([...option.frets],[...standalone.frets]);assert.equal(standalone.variantOf,undefined);
});

test('Keep minor m on the baseline and superscript only the seven',()=>{
 const fn=source.slice(source.indexOf('function formatChordLabel('),source.indexOf('function objectiveThreeSubtitle('));
 const format=vm.runInNewContext(`${fn};formatChordLabel`);
 assert.equal(format('Bm7'),'<span class="chord-name">Bm<sup>7</sup></span>');
 assert.equal(format('F♯m7'),'<span class="chord-name">F♯m<sup>7</sup></span>');
});
test('Objective 3 F options use compact labels without changing fingering order',()=>{
 const ids=['f','f-mini-barre','f-middle','f-full'];
 const family=ids.map(id=>chords.find(c=>c.id===id));
 assert.deepEqual([...family[0].variants],ids.slice(1));
 assert.deepEqual(family.map(c=>c.nextLabel),['Original','Alt 1','Alt 2','Full']);
 assert.deepEqual(family.map(c=>c.frets.join(',')),['x,x,3,2,1,1','x,x,3,2,1,1','x,3,3,2,1,x','1,3,3,2,1,1']);
 const fn=source.slice(source.indexOf('function objectiveThreeSubtitle('),source.indexOf('function chordCard('));
 const subtitle=vm.runInNewContext(`${fn};objectiveThreeSubtitle`);
 assert.deepEqual(family.map(subtitle),['Alternative shape','','','Barred']);
 assert.equal(subtitle({id:'a-barre'}),'Barred');
});

test('Objective 1 chord reference distinguishes major, minor, and dominant seventh',()=>{
 const section=source.slice(source.indexOf('const chordSymbolRows='),source.indexOf('function techniqueCallout('));
 const html=vm.runInNewContext(`${section};chordSymbolReference()`);
 assert.match(html,/C7<\/th><td>Dominant seventh/);
 assert.match(html,/Cmaj7 · CM7 · C△7 · C△<\/th><td>Major seventh/);
 assert.match(html,/Cm7 · Cmin7 · C−7<\/th><td>Minor seventh/);
 assert.equal((html.match(/scope="row"/g)||[]).length,8);
 assert.match(source,/if\(definitions\)\{body.append\(definitions\);body.insertAdjacentHTML\('beforeend',chordSymbolReference\(\)\);\}/);
});
