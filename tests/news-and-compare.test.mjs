import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {selectComparisonRows,LANGUAGE_TOP_LIMIT,IMAGE_TOP_LIMIT} from '../lib/benchmark-selection.ts';
import {newsBrief,conciseSourceText,newsCardSummary} from '../lib/news-brief.ts';
import {parseRss,SOURCES,newsKind,classify} from '../lib/feed.ts';
const data=JSON.parse(fs.readFileSync(new URL('../lib/initial-benchmarks.json',import.meta.url)));
test('language company view has 15 distinct providers with original scores',()=>{const b=data.boards[0],rows=selectComparisonRows(b.rows,'companies','text');assert.equal(rows.length,15);assert.equal(new Set(rows.map(r=>r.company)).size,15);for(const r of rows)assert(b.rows.includes(r));assert(rows.every((r,i)=>!i||rows[i-1].score>=r.score));});
test('top view limits are 15 for text, 20 for image and 12 for video, with Language & reasoning at Top 20 and Image generation at Top 15',()=>{for(const [id,limit] of [['text',15],['image',20],['video',12]]){const {rows}=data.boards.find(b=>b.id===id);assert.equal(selectComparisonRows(rows,'top',id).length,Math.min(limit,rows.length));}assert.equal(selectComparisonRows(data.boards[0].rows.slice(0,3),'top','text').length,3);assert.equal(selectComparisonRows(data.boards[0].rows,'top','text',[],LANGUAGE_TOP_LIMIT).length,20);assert.equal(selectComparisonRows(data.boards.find(b=>b.id==='image').rows,'top','image',[],IMAGE_TOP_LIMIT).length,15);});
test('sentence cleanup preserves decimal model names and removes RSS boilerplate',()=>{const text='Kimi K3.1 Pro improves coding. It has a 1.5 million token context. The post Kimi K3.1 Pro appeared first on News.';assert.equal(conciseSourceText(text),'Kimi K3.1 Pro improves coding. It has a 1.5 million token context.');});
test('Kimi brief replaces the old cut-off fragment in both languages',()=>{const article={company:'Kimi',url:'https://www.kimi.com/en/blog/kimi-k3-1-pro',excerpt:'Introducing Kimi K3.1 Pro, our most capable 3T-class open-weight model with 1M-token context and major advances in coding, 3D modeling, and financial'};for(const language of ['en','pt']){const b=newsBrief(article,language);assert(b.summary&&b.evolution);assert.match(b.summary,/1 milh|one-million/);assert.notEqual(b.summary,b.evolution);assert(!newsCardSummary(article,language).includes('financial…'));}});
test('full source metadata is retained instead of cutting it after 22 words',()=>{const description='A new model with a large context window and multimodal capabilities for complex work across documents and applications, with improved coding and detailed financial research.';const xml=`<rss><channel><item><title>Introducing GPT-6.1 Terra</title><link>https://openai.com/index/introducing-gpt-6-1-terra/</link><description>${description}</description><pubDate>Thu, 29 Oct 2026 12:00:00 GMT</pubDate></item></channel></rss>`;const a=parseRss(xml,SOURCES[0])[0];assert.equal(a.excerpt,description);});

test('Qwen4-Max appears in comparative tables and news feed with editorial briefs', () => {
 const benchmarks = JSON.parse(fs.readFileSync(new URL('../lib/initial-benchmarks.json', import.meta.url)));
 const textBoard = benchmarks.boards.find(b => b.id === 'text');
 const qwenText = textBoard.rows.find(r => r.model.includes('Qwen4-Max'));
 assert(qwenText, 'Qwen4-Max must appear in Language & reasoning table');
 assert.equal(qwenText.company, 'Alibaba');
 assert.equal(qwenText.score, 48);

 const feed = JSON.parse(fs.readFileSync(new URL('../lib/initial-feed.json', import.meta.url)));
 const qwenNews = feed.articles.find(a => a.id.includes('qwen4-max') || a.title.includes('Qwen4-Max'));
 assert(qwenNews, 'Qwen4-Max must appear in news feed');
 assert.equal(qwenNews.company, 'Alibaba');

 for (const lang of ['en', 'pt']) {
  const brief = newsBrief(qwenNews, lang);
  assert(brief.summary && brief.summary.length > 0);
  assert(brief.evolution && brief.evolution.length > 0);
 }
});

test('Compare Video Generators includes key tracked models sorted by descending score', () => {
 const benchmarks = JSON.parse(fs.readFileSync(new URL('../lib/initial-benchmarks.json', import.meta.url)));
 const videoBoard = benchmarks.boards.find(b => b.id === 'video');
 assert(videoBoard && videoBoard.rows.length >= 12, 'Video board must have at least 12 models');

 const requiredModels = [/Kling 4/i, /Seedance 2\.5/i, /MiniMax H3/i, /Seedance 2\.0/i, /Wan 3/i, /FLUX/i, /Omni/i, /Grok/i];
 for (const pattern of requiredModels) {
  assert(videoBoard.rows.some(r => pattern.test(r.model)), `Video board must include model matching ${pattern}`);
 }

 for (let i = 1; i < videoBoard.rows.length; i++) {
  assert(videoBoard.rows[i - 1].score >= videoBoard.rows[i].score, 'Video scores must be sorted in descending order');
 }
});

test('Google sources include Gemini Models and Innovation RSS and accept Nano Banana 3 launch headlines', () => {
 const sourceIds = SOURCES.map(s => s.id);
 assert(sourceIds.includes('google-gemini-models'), 'SOURCES must include google-gemini-models');
 assert(sourceIds.includes('google-innovation'), 'SOURCES must include google-innovation');

 const headlines = [
  'Nano Banana 3 brings precise creative control to your images',
  'Create and edit images in Search with Nano Banana 3, our best image model yet.',
  'Bringing Nano Banana 3 to Google Flow',
  'Gemini Nano Banana 3 (gemini-nano-banana-3) generally available (GA)'
 ];
 for (const title of headlines) {
  assert.equal(newsKind(title, '', 'Google'), 'Novo modelo', `Expected Novo modelo for: ${title}`);
 }
});

test('Google sources accept Gemini Helium launch headlines as new models', () => {
 const excerpt='Gemini Helium brings best-in-class intelligence speed and efficiency to high-volume workloads, parallel subagents, and everyday tasks.';
 for (const title of [
  'Introducing Gemini Helium',
  'Gemini Helium (gemini-helium) generally available (GA)'
 ]) {
  assert.equal(newsKind(title, excerpt, 'Google'), 'Novo modelo', `Expected Novo modelo for: ${title}`);
  assert.equal(classify(title, excerpt, 'Google').category, 'Modelos', `Expected Modelos for: ${title}`);
 }
 assert.equal(classify('Gemini Helium (gemini-helium) generally available (GA)','Helium adds default "auto" video processing and PDF page-image extraction.','Google').category,'Modelos');
 const xml=`<rss><channel><item><title>Introducing Gemini Helium</title><link>https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/</link><description>${excerpt}</description><pubDate>Fri, 18 Dec 2026 16:00:00 GMT</pubDate></item></channel></rss>`;
 const article=parseRss(xml,SOURCES.find(s=>s.id==='google-gemini-models'))[0];
 assert.equal(article.newsKind,'Novo modelo');
 assert.equal(article.category,'Modelos');
});

test('regional rollouts are filtered out of the news feed',()=>{
 for(const title of [
  'Muse is Now in India and Connects People with the Brands they Love and Use Daily',
  'Muse Is Now Available in India: The World’s First Personal AI Agent Built for Everyone',
  'Less busywork, more room to grow: Muse for Small Business launches in Australia',
  'Introducing OpenAI for Chile',
  'ChatGPT is rolling out in Japan',
 ])assert.equal(newsKind(title,'','Meta'),undefined,title);
 for(const title of [
  'Introducing GPT-6.3 Astra',
  'Gemini 4 Carbon is now available',
  'Introducing Claude Fable 5.2 and Claude Mythos 5.2',
  'Muse is now available in the US and Europe',
 ])assert.notEqual(newsKind(title,'','OpenAI'),undefined,title);
});
