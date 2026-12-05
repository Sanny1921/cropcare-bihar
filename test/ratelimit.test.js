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
