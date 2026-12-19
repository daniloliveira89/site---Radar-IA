import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AI_DEMAND_ESTIMATE,DEEPSEEK_PEAK_UTC,HOURS_CHECKED_AT,PROVIDER_GUIDES,
  isDeepSeekPeak,isSpainWeekend,nextDeepSeekChange,scheduleZones,seasonForDate,spainDaySchedule,spainOffsetMinutes,spainWeekday
} from '../lib/ai-hours.ts';

const utc=(s)=>new Date(s);
const peakHours=(season,dayType)=>spainDaySchedule(season,dayType).filter(h=>h.peak).map(h=>h.hour);

test('DeepSeek peak windows follow the official UTC rule, half-open and weekdays only',()=>{
  assert.deepEqual(DEEPSEEK_PEAK_UTC,[{start:60,end:240},{start:360,end:600}]);
  // Wednesday 16 Dec 2026, UTC boundaries
  for(const [time,peak] of [
    ['2026-12-16T00:59:00Z',false],['2026-12-16T01:00:00Z',true],['2026-12-16T03:59:59Z',true],['2026-12-16T04:00:00Z',false],
    ['2026-12-16T05:59:00Z',false],['2026-12-16T06:00:00Z',true],['2026-12-16T09:59:00Z',true],['2026-12-16T10:00:00Z',false],
  ]) assert.equal(isDeepSeekPeak(utc(time)),peak,time);
  // Weekend is off-peak all day, even inside the weekday windows
  assert.equal(isDeepSeekPeak(utc('2026-12-19T02:00:00Z')),false);
  assert.equal(isDeepSeekPeak(utc('2026-12-20T07:30:00Z')),false);
  // Monday morning and Friday afternoon
  assert.equal(isDeepSeekPeak(utc('2026-12-21T01:00:00Z')),true);
  assert.equal(isDeepSeekPeak(utc('2026-12-18T09:59:00Z')),true);
  assert.equal(isDeepSeekPeak(utc('2026-12-18T10:00:00Z')),false);
});

test('Spain offsets and seasons handle CET and CEST including the 2026 DST switches',()=>{
  assert.equal(spainOffsetMinutes(utc('2026-01-15T12:00:00Z')),60);
  assert.equal(spainOffsetMinutes(utc('2026-07-15T12:00:00Z')),120);
  assert.equal(seasonForDate(utc('2026-01-15T12:00:00Z')),'winter');
  assert.equal(seasonForDate(utc('2026-07-15T12:00:00Z')),'summer');
  // Clocks jump forward on 29 Mar 2026 at 01:00 UTC and back on 25 Oct 2026 at 01:00 UTC.
  assert.equal(spainOffsetMinutes(utc('2026-03-29T00:59:00Z')),60);
  assert.equal(spainOffsetMinutes(utc('2026-03-29T01:00:00Z')),120);
  assert.equal(spainOffsetMinutes(utc('2026-10-25T00:59:00Z')),120);
  assert.equal(spainOffsetMinutes(utc('2026-10-25T01:00:00Z')),60);
});

test('Spanish weekday follows the local clock after midnight, not the UTC date',()=>{
  // Friday 23:30 UTC is already Saturday 00:30 in Spain (winter).
  assert.equal(spainWeekday(utc('2026-12-18T23:30:00Z')),6);
  assert.equal(isSpainWeekend(utc('2026-12-18T23:30:00Z')),true);
  // Sunday 23:30 UTC is already Monday 00:30 in Spain.
  assert.equal(spainWeekday(utc('2026-12-20T23:30:00Z')),1);
  assert.equal(isSpainWeekend(utc('2026-12-20T23:30:00Z')),false);
  // Saturday 23:30 UTC is Sunday 00:30 in Spain; Sunday 22:30 UTC is still Sunday 23:30.
  assert.equal(isSpainWeekend(utc('2026-12-19T23:30:00Z')),true);
  assert.equal(isSpainWeekend(utc('2026-12-20T22:30:00Z')),true);
  // Summer offset (UTC+2) also crosses the date at 22:00 UTC.
  assert.equal(spainWeekday(utc('2026-07-17T22:30:00Z')),6);
});

test('Spain schedules convert DeepSeek peak windows into local clock hours',()=>{
  // Winter (UTC+1): 01–04 UTC => 02–05, 06–10 UTC => 07–11
  assert.deepEqual(peakHours('winter','weekday'),[2,3,4,7,8,9,10]);
  assert.deepEqual(peakHours('winter','weekend'),[]);
  // Summer (UTC+2): 03–06 and 08–12
  assert.deepEqual(peakHours('summer','weekday'),[3,4,5,8,9,10,11]);
  assert.deepEqual(peakHours('summer','weekend'),[]);
  for(const season of ['winter','summer']) for(const dayType of ['weekday','weekend']) {
    const schedule=spainDaySchedule(season,dayType);
    assert.equal(schedule.length,24);
    assert.deepEqual(schedule.map(h=>h.hour),Array.from({length:24},(_,i)=>i));
    assert(schedule.every(h=>h.factor===(h.peak?1:0.5)));
  }
});

test('schedule zones merge consecutive hours and never exceed 24',()=>{
  assert.deepEqual(scheduleZones(spainDaySchedule('winter','weekday')),[
    {start:0,end:2,peak:false},{start:2,end:5,peak:true},{start:5,end:7,peak:false},{start:7,end:11,peak:true},{start:11,end:24,peak:false},
  ]);
  assert.deepEqual(scheduleZones(spainDaySchedule('summer','weekend')),[{start:0,end:24,peak:false}]);
});

test('next DeepSeek price change skips nights and weekends correctly',()=>{
  // Wednesday inside the first window -> ends 04:00 UTC
  let next=nextDeepSeekChange(utc('2026-12-16T02:30:00Z'));
  assert.equal(next.at.toISOString(),'2026-12-16T04:00:00.000Z');assert.equal(next.toPeak,false);
  // Wednesday between windows -> next peak starts 06:00 UTC
  next=nextDeepSeekChange(utc('2026-12-16T04:00:00Z'));
  assert.equal(next.at.toISOString(),'2026-12-16T06:00:00.000Z');assert.equal(next.toPeak,true);
  // Wednesday after peak -> next peak is Thursday 01:00 UTC
  next=nextDeepSeekChange(utc('2026-12-16T10:00:00Z'));
  assert.equal(next.at.toISOString(),'2026-12-17T01:00:00.000Z');assert.equal(next.toPeak,true);
  // Friday after peak -> Monday 01:00 UTC
  next=nextDeepSeekChange(utc('2026-12-18T10:00:00Z'));
  assert.equal(next.at.toISOString(),'2026-12-21T01:00:00.000Z');assert.equal(next.toPeak,true);
  // Saturday -> Monday 01:00 UTC
  next=nextDeepSeekChange(utc('2026-12-19T12:00:00Z'));
  assert.equal(next.at.toISOString(),'2026-12-21T01:00:00.000Z');assert.equal(next.toPeak,true);
  // Start of a window at the exact minute counts as peak
  next=nextDeepSeekChange(utc('2026-12-16T00:59:30Z'));
  assert.equal(next.at.toISOString(),'2026-12-16T01:00:00.000Z');assert.equal(next.toPeak,true);
});

test('estimated AI demand covers 24 hours and peaks late afternoon',()=>{
  assert.equal(AI_DEMAND_ESTIMATE.length,24);
  assert(AI_DEMAND_ESTIMATE.every(v=>Number.isFinite(v)&&v>=0&&v<=100));
  const max=Math.max(...AI_DEMAND_ESTIMATE);
  assert.equal(AI_DEMAND_ESTIMATE.indexOf(max),16,'Demand estimate should peak at 16:00 Spain time');
});

test('provider guide keeps only DeepSeek as clock-based and links official sources',()=>{
  assert.equal(PROVIDER_GUIDES.length,4);
  assert.deepEqual(PROVIDER_GUIDES.filter(p=>p.clock).map(p=>p.id),['deepseek']);
  assert.deepEqual(PROVIDER_GUIDES.map(p=>p.id),['deepseek','openai','anthropic','google']);
  for(const p of PROVIDER_GUIDES){
    assert.match(p.source,/^https:\/\//,p.id);
    assert(p.lead&&p.leadPt&&p.note&&p.notePt&&p.sourceLabel&&p.sourceLabelPt,p.id);
    assert(p.rows.length>=3,p.id);
  }
  const openai=PROVIDER_GUIDES.find(p=>p.id==='openai');
  assert(openai.rows.some(r=>r.value==='−50%')&&openai.rows.some(r=>r.value==='−30% / −40%'));
  assert.match(HOURS_CHECKED_AT,/^2026-12-19$/);
});
