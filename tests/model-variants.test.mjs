import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseBoard,extractModelVariants,attachModelVariants,normalizeVariantLabel,baseModelName} from '../lib/benchmarks.ts';

// Minimal AA-like page: grouped HTML table (representative variant only) plus the
// escaped RSC payload listing every reasoning-strength variant.
const payloadObject=(release,suffix,index,cost)=>`{\\"id\\":\\"${'12345678-1234-1234-1234-1234567890ab'}\\",\\"release\\":{\\"slug\\":\\"${release.toLowerCase().replaceAll(' ','-')}\\",\\"name\\":\\"${release}\\"},\\"name\\":\\"${release}${suffix?` (${suffix})`:''}\\",\\"shortName\\":\\"${release}\\",\\"suffix\\":${suffix?`\\"${suffix}\\"`:'null'},\\"deprecated\\":false,\\"modelCreatorName\\":\\"Test\\",\\"intelligenceIndex\\":${index},\\"scores\\":{},\\"intelligenceIndexCostPerTask\\":${cost}}`;
const table=`<table><thead><tr><th>Model</th><th>Creator</th><th>Artificial Analysis Intelligence Index</th><th>Cost per Task USD</th></tr></thead><tbody>
<tr><td><img alt="Anthropic logo"/>Claude Test 1 <span>Max, Default Fallback</span></td><td>Anthropic</td><td>65</td><td>$26.54</td></tr>
<tr><td><img alt="OpenAI logo"/>GPT Test <span>Max</span></td><td>OpenAI</td><td>64</td><td>$6.13</td></tr>
<tr><td><img alt="Google logo"/>Gemini Test <span>Xhigh</span></td><td>Google</td><td>62</td><td>$6.44</td></tr>
</tbody></table>`;
const payload=`<script>self.__next_f.push([1,"${[
 payloadObject('Claude Test 1','Medium, Default Fallback',56.32,3.8026),
 payloadObject('Claude Test 1','Max, Default Fallback',64.77,26.5386),
 payloadObject('Claude Test 1','Low, Default Fallback',53.61,3.0972),
 payloadObject('Claude Test 1','High, Default Fallback',61.55,9.0784),
 payloadObject('Claude Test 1','Xhigh, Default Fallback',62.41,14.8286),
 payloadObject('GPT Test','Low',42.6,0.3854),
 payloadObject('GPT Test','Max',63.9,6.1309),
 payloadObject('GPT Test','Persistent',63.2,18.534),
 payloadObject('Gemini Test','Xhigh',61.8,6.4448),
 payloadObject('Solo Test',null,40.1,1.5),
 payloadObject('Unscored Test','High','null',2.5),
].join(',')}"])</script>`;
const html=`<html><body>${table}${payload}</body></html>`;

test('variant labels normalize to the site pattern',()=>{
 assert.equal(normalizeVariantLabel('Max, Default Fallback'),'max with fallback');
 assert.equal(normalizeVariantLabel('Xhigh'),'xhigh');
 assert.equal(baseModelName('Claude Fable 5.2 (max with fallback)'),'Claude Fable 5.2');
 assert.equal(baseModelName('Kimi K3.1 Pro'),'Kimi K3.1 Pro');
});

test('payload extraction groups variants by release, rounds scores and sorts by score',()=>{
 const groups=extractModelVariants(html);
 assert.deepEqual(groups.get('claude test 1'),[
  {label:'max with fallback',score:65,costUSD:26.5386},
  {label:'xhigh with fallback',score:62,costUSD:14.8286},
  {label:'high with fallback',score:62,costUSD:9.0784},
  {label:'medium with fallback',score:56,costUSD:3.8026},
  {label:'low with fallback',score:54,costUSD:3.0972},
 ]);
 assert.deepEqual(groups.get('gpt test').map(v=>[v.label,v.score]),[['max',64],['persistent',63],['low',43]]);
 // Single-variant and unscored releases never produce a dropdown.
 assert.equal(groups.has('gemini test'),false);
 assert.equal(groups.has('solo test'),false);
 assert.equal(groups.has('unscored test'),false);
});

test('parseBoard attaches variants to the representative text row only',()=>{
 const rows=parseBoard(html,'text');
 assert.equal(rows[0].model,'Claude Test 1 (max with fallback)');
 assert.equal(rows[0].variants.length,5);
 assert.equal(rows[1].variants.length,3);
 assert.equal(rows[2].variants,undefined);
 // Other boards never gain variants from the text payload.
 const imageRows=parseBoard(html.replace('Artificial Analysis Intelligence Index','Elo'),'image');
 assert(imageRows.every(r=>r.variants===undefined));
});

test('missing or malformed payload degrades gracefully to no variants',()=>{
 assert.equal(extractModelVariants('<html><body>no payload</body></html>').size,0);
 assert.equal(extractModelVariants('').size,0);
 const rows=parseBoard(`<html><body>${table}</body></html>`,'text');
 assert.equal(rows.length,3);
 assert(rows.every(r=>r.variants===undefined));
});

test('only the first row per release gets the dropdown',()=>{
 const rows=[
  {model:'MiniMax Test (max)',company:'MiniMax',score:47,preview:false},
  {model:'MiniMax Test',company:'MiniMax',score:47,preview:false},
 ];
 const variantHtml=`<script>"${[payloadObject('MiniMax Test','Max',46.7,1.74),payloadObject('MiniMax Test','Low',40.2,1.32)].join(',')}"</script>`;
 attachModelVariants(rows,variantHtml);
 assert.equal(rows[0].variants.length,2);
 assert.equal(rows[1].variants,undefined);
});

test('published snapshot ships variants for multi-strength models',()=>{
 const data=JSON.parse(fs.readFileSync(new URL('../lib/initial-benchmarks.json',import.meta.url)));
 const text=data.boards.find(b=>b.id==='text');
 const withVariants=text.rows.filter(r=>r.variants&&r.variants.length>1);
 assert(withVariants.length>=15,`expected at least 15 dropdown models, got ${withVariants.length}`);
 for(const row of withVariants){
  assert(row.variants.every((v,i)=>!i||row.variants[i-1].score>=v.score),`${row.model} variants sorted by score`);
  assert(row.variants.every(v=>Number.isInteger(v.score)&&v.label===v.label.toLowerCase()));
 }
 const fable=text.rows.find(r=>r.model.startsWith('Claude Fable 5.2'));
 assert.deepEqual(fable.variants.map(v=>v.label),['max with fallback','xhigh with fallback','high with fallback','medium with fallback','low with fallback']);
 // No other board carries variants.
 for(const board of data.boards.filter(b=>b.id!=='text'))assert(board.rows.every(r=>r.variants===undefined));
});

test('snapshot main rows agree with their representative variant',()=>{
 const data=JSON.parse(fs.readFileSync(new URL('../lib/initial-benchmarks.json',import.meta.url)));
 const text=data.boards.find(b=>b.id==='text');
 for(const row of text.rows.filter(r=>r.variants&&r.variants.length)){
  const top=row.variants[0];
  assert.equal(row.score,top.score,`${row.model} score matches ${top.label} variant`);
  if(row.costUSD!==undefined&&top.costUSD!==undefined)assert(Math.abs(row.costUSD-top.costUSD)<=0.01,`${row.model} cost matches ${top.label} variant`);
 }
});
