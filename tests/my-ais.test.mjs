import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {MY_ACCOUNTS,findLatestProviderRelease,findUnsyncedFrontierModels,hasUserPaidModel} from '../lib/my-ais.ts';

test('my-ais accounts catalog contains all required user accounts including Google AI Studio, Antigravity and Codex', () => {
  const ids = MY_ACCOUNTS.map(a => a.id);
  const required = ['gemini', 'google-ai-studio', 'antigravity', 'flow', 'chatgpt', 'codex', 'claude', 'grok', 'kimi', 'glm', 'deepseek', 'muse'];
  for (const req of required) {
    assert(ids.includes(req), `Missing account: ${req}`);
  }
  assert.equal(MY_ACCOUNTS.length, 12);
});

test('gemini, google-ai-studio, claude and antigravity include all active account models', () => {
  const gemini = MY_ACCOUNTS.find(a => a.id === 'gemini');
  assert.equal(gemini.name, 'Gemini Web · AI Pro Education');
  assert.equal(gemini.tier, 'AI Pro Education');
  assert.equal(gemini.tierBadge, 'edu');
  for (const app of ['Neon', 'Carbon', 'Hydrogen', 'Argon', 'Orchestrator (Gemini 4 Neon High)']) {
    assert(gemini.models.some(m => m.name.includes(app)), `Gemini Web must include ${app}`);
  }

  const studio = MY_ACCOUNTS.find(a => a.id === 'google-ai-studio');
  assert(studio);
  for (const app of ['Neon', 'Carbon', 'Hydrogen', 'Argon', 'Orchestrator']) {
    assert(studio.models.some(m => m.name.includes(app)), `Google AI Studio must include ${app}`);
  }

  const antigravity = MY_ACCOUNTS.find(a => a.id === 'antigravity');
  assert(antigravity);
  const expectedAntigravity = ['Gemini 4 Neon', 'Gemini 4 Carbon', 'Gemini 4 Hydrogen', 'Orchestrator (Gemini 4 Neon High)', 'Claude Opus 5.5', 'Claude Sonnet 5.5'];
  assert.equal(antigravity.models.length, expectedAntigravity.length);
  for (const modelName of expectedAntigravity) {
    assert(antigravity.models.some(m => m.name === modelName), `Antigravity must include ${modelName}`);
    assert(antigravity.antigravity.models.includes(modelName), `Antigravity variants must include ${modelName}`);
  }

  const claude = MY_ACCOUNTS.find(a => a.id === 'claude');
  assert(claude.antigravity.supported, 'Claude must support Antigravity');
  assert(claude.antigravity.models.includes('Claude Opus 5.5'));
  assert(claude.antigravity.models.includes('Claude Sonnet 5.5'));
});

test('my-ais tiers match requested user accounts', () => {
  const gemini = MY_ACCOUNTS.find(a => a.id === 'gemini');
  assert(gemini.tier.includes('AI Pro Education'));
  assert.equal(gemini.tierBadge, 'edu');

  const studio = MY_ACCOUNTS.find(a => a.id === 'google-ai-studio');
  assert.equal(studio.tierBadge, 'pro');
  assert(!studio.tier.toLowerCase().includes('free'));
  assert(studio.tier.includes('Pay-as-you-go') || studio.tier.includes('Pro'));

  const freeAccounts = MY_ACCOUNTS.filter(a => a.tierBadge === 'free');
  assert(!freeAccounts.some(a => a.id === 'google-ai-studio'), 'Google AI Studio must not appear in free accounts');

  const gpt = MY_ACCOUNTS.find(a => a.id === 'chatgpt');
  assert(gpt.tier.includes('Go') && gpt.tier.includes('Free'));

  const claude = MY_ACCOUNTS.find(a => a.id === 'claude');
  assert(claude.tier.toLowerCase().includes('free'));
  assert.equal(claude.company, 'Claude');

  const grok = MY_ACCOUNTS.find(a => a.id === 'grok');
  assert(grok.tier.toLowerCase().includes('free'));

  const kimi = MY_ACCOUNTS.find(a => a.id === 'kimi');
  assert(kimi.tier.toLowerCase().includes('free'));

  const glm = MY_ACCOUNTS.find(a => a.id === 'glm');
  assert(glm.tier.toLowerCase().includes('free'));

  const deepseek = MY_ACCOUNTS.find(a => a.id === 'deepseek');
  assert(deepseek.tier.toLowerCase().includes('free'));

  const muse = MY_ACCOUNTS.find(a => a.id === 'muse');
  assert(muse.tier.toLowerCase().includes('free'));
});

test('every account has available models with descriptions and isLatest flags', () => {
  for (const acc of MY_ACCOUNTS) {
    const minModels = acc.id === 'antigravity' ? 1 : 3;
    assert(acc.models.length >= minModels, `${acc.id} should have at least ${minModels} models`);
    for (const model of acc.models) {
      assert(model.name && model.name.length > 0);
      assert(model.descriptionPt && model.descriptionPt.length > 0);
      assert(model.descriptionEn && model.descriptionEn.length > 0);
    }
    assert(acc.models.some(m => m.isLatest), `${acc.id} should have at least one latest model`);
  }
});

test('accounts include strictly configured Antigravity and Codex ecosystems', () => {
  for (const acc of MY_ACCOUNTS) {
    if (acc.id === 'antigravity' || acc.id === 'gemini' || acc.id === 'google-ai-studio') {
      assert.equal(acc.antigravity.supported, true, `${acc.id} must support Antigravity`);
      assert(acc.antigravity.models.length >= 5, `${acc.id} must list full Antigravity models`);
      assert.equal(acc.codex.supported, false, `${acc.id} must not be in Codex ecosystem`);
      assert.equal(acc.codex.models.length, 0);
      continue;
    }

    if (acc.id === 'claude') {
      assert.equal(acc.antigravity.supported, true, `${acc.id} must support Antigravity via Opus/Sonnet 5.5`);
      assert(acc.antigravity.models.length >= 2, `${acc.id} must list Opus 5.5 and Sonnet 5.5 in Antigravity`);
      assert.equal(acc.codex.supported, false, `${acc.id} must not be in Codex ecosystem`);
      assert.equal(acc.codex.models.length, 0);
      continue;
    }

    if (acc.id === 'codex') {
      assert.equal(acc.codex.supported, true, `${acc.id} must support Codex`);
      assert(acc.codex.models.length >= 2, `${acc.id} must list Codex models`);
      assert.equal(acc.antigravity.supported, false, `${acc.id} must not support Antigravity`);
      assert.equal(acc.antigravity.models.length, 0);
      continue;
    }

    if (acc.id === 'chatgpt') {
      assert.equal(acc.codex.supported, true, `${acc.id} must support Codex`);
      assert(acc.codex.models.length >= 2, `${acc.id} must list Codex models`);
      assert.equal(acc.antigravity.supported, false, `${acc.id} must not support Antigravity`);
      assert.equal(acc.antigravity.models.length, 0);
      continue;
    }

    // Google Flow and third-party accounts
    assert.equal(acc.antigravity.supported, false, `${acc.id} must not support Antigravity`);
    assert.equal(acc.codex.supported, false, `${acc.id} must not support Codex`);
    assert.equal(acc.antigravity.models.length, 0);
    assert.equal(acc.codex.models.length, 0);
  }
});

test('filtering by antigravity returns Antigravity account and filtering by codex returns Codex account', () => {
  const antigravity = MY_ACCOUNTS.find(a => a.id === 'antigravity');
  assert(antigravity, 'Antigravity account must exist');
  assert.equal(antigravity.name, 'Antigravity');
  assert.equal(antigravity.company, 'Google');

  const codex = MY_ACCOUNTS.find(a => a.id === 'codex');
  assert(codex, 'Codex account must exist');
  assert.equal(codex.name, 'Codex');
  assert.equal(codex.company, 'OpenAI');
});

test('findLatestProviderRelease locates latest articles for providers from feed', () => {
  const dummyFeed = {
    fetchedAt: '2026-11-12T12:00:00Z',
    articles: [
      {
        id: '1',
        title: 'OpenAI announces GPT-6 Luna',
        originalTitle: 'OpenAI announces GPT-6 Luna',
        date: '2026-11-10T12:00:00Z',
        url: 'https://openai.com/news/gpt-6-luna',
        company: 'OpenAI',
        category: 'Modelos',
        excerpt: 'New model',
        summary: 'Resumo'
      }
    ],
    sources: []
  };

  const release = findLatestProviderRelease('OpenAI', dummyFeed);
  assert(release);
  assert.equal(release.title, 'OpenAI announces GPT-6 Luna');
  assert.equal(release.url, 'https://openai.com/news/gpt-6-luna');

  const none = findLatestProviderRelease('NonExistent', dummyFeed);
  assert.equal(none, null);
});

test('flow account includes Google Flow products and creative models', () => {
  const flow = MY_ACCOUNTS.find(a => a.id === 'flow');
  assert(flow, 'Flow account must exist');
  assert.equal(flow.company, 'Google');
  assert(flow.name.includes('Flow'));
  assert(flow.models.some(m => m.name.includes('Veo 3.1')), 'Must include Veo 3.1');
  assert(flow.models.some(m => m.name.includes('Veo 2')), 'Must include Veo 2');
  assert(flow.models.some(m => m.name.includes('Nano Banana Pro')), 'Must include Nano Banana Pro');
  assert(flow.models.some(m => m.name.includes('Scenebuilder') || m.name.includes('Elements')), 'Must include Scenebuilder/Elements');
  assert(flow.models.some(m => m.name.includes('Omni 1.2') || m.name.includes('Omni Flash 1.2')), 'Flow must include Omni 1.2');

  const studio = MY_ACCOUNTS.find(a => a.id === 'google-ai-studio');
  assert(studio.models.some(m => m.name.includes('Omni Flash 1.2')), 'Google AI Studio must include Omni Flash 1.2');
});

test('hasUserPaidModel identifies paid models covered by user active plans', () => {
  assert.ok(hasUserPaidModel('Google', 'Gemini Helium (xhigh)'));
  assert.ok(hasUserPaidModel('Google', 'Gemini 4 Neon (xhigh)'));
  assert.ok(hasUserPaidModel('Google', 'Gemini 4 Carbon (high)'));
  assert.ok(hasUserPaidModel('Google', 'Gemini 4 Hydrogen (xhigh)'));
  assert.ok(hasUserPaidModel('Google', 'Nano Banana 3'));
  assert.ok(hasUserPaidModel('Google', 'Gemini Omni Flash 1.2'));
  assert.ok(hasUserPaidModel('Anthropic', 'Claude Opus 5.5 (max with fallback)'));
  assert.ok(hasUserPaidModel('OpenAI', 'GPT Image 2.6 Sunburst (max)'));
  assert.ok(hasUserPaidModel('OpenAI', 'OpenAI Sora'));

  assert.equal(hasUserPaidModel('Anthropic', 'Claude Fable 5.2 (max with fallback)'), null);
  assert.equal(hasUserPaidModel('OpenAI', 'GPT-6.3 Astra (max)'), null);
  assert.equal(hasUserPaidModel('Midjourney', 'Midjourney v7 (preview)'), null);
});

test('Gemini Helium is curated in Gemini Web and Google AI Studio after the latest collection', () => {
  const gemini = MY_ACCOUNTS.find(a => a.id === 'gemini');
  assert(gemini.models.some(m => m.name === 'Gemini Helium'), 'Gemini Web must include Gemini Helium');
  const studio = MY_ACCOUNTS.find(a => a.id === 'google-ai-studio');
  assert(studio.models.some(m => m.name === 'Gemini Helium (gemini-helium)'), 'Google AI Studio must include Gemini Helium (gemini-helium)');
});

test('unsynced frontier detection surfaces new provider models and ignores curated or weak rows', () => {
  const synthetic = {boards:[{id:'text',source:'https://artificialanalysis.ai/leaderboards/models',checkedAt:'2026-12-18T23:40:51.008Z',rows:[
    {model:'Gemini Unobtanium (max)',company:'Google',score:60,preview:false},
    {model:'Gemini Helium (xhigh)',company:'Google',score:55,preview:false},
    {model:'Gemini 4 Neon (xhigh)',company:'Google',score:59,preview:false},
    {model:'Claude Fable 5.2 (max with fallback)',company:'Anthropic',score:62,preview:false},
    {model:'Weak Google Model',company:'Google',score:10,preview:false},
    {model:'Amazon Nova Premier (high)',company:'Amazon',score:52,preview:false},
  ]}]};
  const found = findUnsyncedFrontierModels(synthetic);
  const names = found.map(m => m.model);
  assert(names.includes('Gemini Unobtanium'), 'new Google frontier model must be surfaced');
  assert(names.includes('Claude Fable 5.2'), 'new Anthropic frontier model must be surfaced');
  assert(!names.includes('Gemini Helium'), 'curated Helium must not be reported unsynced');
  assert(!names.includes('Gemini 4 Neon'), 'curated Neon must not be reported unsynced');
  assert(!names.some(n => n.includes('Weak')), 'below-threshold rows must be ignored');
  assert(!names.some(n => n.includes('Nova')), 'providers without a user account must be ignored');
  assert.deepEqual(findUnsyncedFrontierModels(null), []);
  assert.deepEqual(findUnsyncedFrontierModels({boards:[]}), []);
});

test('published benchmark snapshot has no unsynced Helium after curation', () => {
  const benchmarks = JSON.parse(fs.readFileSync(new URL('../lib/initial-benchmarks.json', import.meta.url)));
  const found = findUnsyncedFrontierModels(benchmarks);
  assert(!found.some(m => m.model.includes('Helium')), 'Helium must be synced in the published snapshot');
  assert(found.every(m => m.score >= 50), 'all surfaced models must clear the frontier threshold');
});
