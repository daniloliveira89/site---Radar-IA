import test from 'node:test';
import assert from 'node:assert/strict';
import {collectResets,parseResetFeed} from '../lib/antigravity-resets.ts';

const entry=(path,date,title,description)=>`<item><title>${title}</title><link>https://www.geminireset.net/${path}</link><pubDate>${date}</pubDate><description>${description} https://x.com/_mohansolo/status/12345</description></item>`;
const rss=`<rss><channel>
${entry('promise-2026-12-06/','Sun, 06 Dec 2026 22:05:13 GMT','Reset promised','Will reset later')}
${entry('resets/2026-12-05/','Sat, 05 Dec 2026 22:05:13 GMT','Gemini reset','Gemini quota reset for everyone')}
</channel></rss>`;

test('only completed reset records with original announcements are selected',()=>{
 const event=parseResetFeed(rss);
 assert.equal(event.title,'Gemini reset');
 assert.equal(event.date,'2026-12-05T22:05:13.000Z');
 assert.equal(event.announcement,'https://x.com/_mohansolo/status/12345');
 assert.equal(parseResetFeed(rss.replace('https://x.com/_mohansolo/status/12345','').replace('https://x.com/_mohansolo/status/12345','')),null);
 assert.throws(()=>parseResetFeed('unavailable'));
});

test('failed or older feeds preserve the last known edition and verification time',async()=>{
 const original=globalThis.fetch;
 const event=parseResetFeed(rss);
 const previous={event,checkedAt:'2026-12-06T00:00:00.000Z',status:'live'};
 try{
  globalThis.fetch=async()=>{throw Error('offline')};
  assert.deepEqual(await collectResets(previous),{...previous,status:'saved'});
  globalThis.fetch=async()=>new Response(rss);
  const newer={...previous,event:{...event,date:'2026-12-07T00:00:00.000Z'}};
  assert.deepEqual(await collectResets(newer),{...newer,status:'saved'});
  const fresh=await collectResets(previous);
  assert.equal(fresh.status,'live');
  assert.deepEqual(fresh.event,event);
 }finally{globalThis.fetch=original;}
});
