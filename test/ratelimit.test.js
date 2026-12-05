const test = require('node:test');
const assert = require('node:assert/strict');
const { createLimiter } = require('../server/ratelimit');

test('blocks after the limit and allows again after the window', () => {
  let time = 0;
  const allow = createLimiter({ max: 2, windowMs: 1000, now: () => time });
  assert.equal(allow('a'), true);
  assert.equal(allow('a'), true);
  assert.equal(allow('a'), false);
  assert.equal(allow('b'), true);
  time = 1500;
  assert.equal(allow('a'), true);
});

test('evicts the oldest visitor instead of clearing everyone', () => {
  const allow = createLimiter({ max: 1, windowMs: 60000, maxKeys: 2 });
  allow('a'); allow('b'); allow('c');
  assert.equal(allow('c'), false);
  assert.equal(allow('b'), false);
  assert.equal(allow('a'), true);
});
