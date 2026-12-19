import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
const mappings=[['initial-feed','news'],['initial-benchmarks','benchmarks'],['initial-pricing','pricing'],['initial-3d','three-d']];
await mkdir(new URL('../public/data/',import.meta.url),{recursive:true});
for(const [source,target] of mappings)await copyFile(new URL(`../lib/${source}.json`,import.meta.url),new URL(`../public/data/${target}.json`,import.meta.url));

const feed=JSON.parse(await readFile(new URL('../lib/initial-feed.json',import.meta.url),'utf8'));
const resets=feed.antigravityResets||JSON.parse(await readFile(new URL('../lib/initial-antigravity-resets.json',import.meta.url),'utf8'));
await writeFile(new URL('../public/data/antigravity-resets.json',import.meta.url),JSON.stringify(resets));
