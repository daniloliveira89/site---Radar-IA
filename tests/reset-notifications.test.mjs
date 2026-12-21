import test from 'node:test';
import assert from 'node:assert/strict';
import {nextDelivery} from '../scripts/reset-notifications.mjs';
test('pair once, skip historical resets, deliver each new announcement once',()=>{
 const now='2026-12-10T00:00:00Z';
 const paired=nextDelivery({},'phone',null,now);
 assert.equal(paired.message.tag,'radar-paired');
 const old={announcement:'https://x.com/test/status/1',date:'2026-12-01T10:00:00Z',title:'Old reset'};
 assert.equal(nextDelivery(paired.state,'phone',old,now),null);
 assert.equal(nextDelivery(paired.state,'phone',null,now),null);
 const fresh={...old,date:'2026-12-11T00:00:00Z',announcement:'https://x.com/test/status/2',title:'New reset'};
 const sent=nextDelivery(paired.state,'phone',fresh,now);
 assert.equal(sent.message.body,fresh.title);
 assert.equal(nextDelivery(sent.state,'phone',fresh,now),null);
 assert.equal(nextDelivery(sent.state,'new phone',fresh,now).message.tag,'radar-paired');
});
