import test from 'node:test';
import assert from 'node:assert/strict';
import {OPEN_WEIGHT_MODELS} from '../lib/open-weights.ts';

test('OPEN_WEIGHT_MODELS contains the 4 top open-weight models with disk size, platforms and scores', () => {
  assert.equal(OPEN_WEIGHT_MODELS.length, 4);
  const byId = Object.fromEntries(OPEN_WEIGHT_MODELS.map(m => [m.id, m]));

  assert.equal(byId['kimi-k3-1-pro'].score, 43);
  assert.equal(byId['deepseek-v4-1-flash-1214'].score, 38);
  assert.equal(byId['mistral-5-flash'].score, 37);
  assert.equal(byId['deepseek-v4-moe'].score, null);

  for (const m of OPEN_WEIGHT_MODELS) {
    assert(m.model && m.company && m.companyLabel);
    assert(m.diskSize.en && m.diskSize.pt && m.diskSize.es);
    assert(m.viability.en && m.viability.pt && m.viability.es);
    assert(m.platforms.length > 0);
  }
});
