const test = require('node:test');
const assert = require('node:assert/strict');
const { diagnose } = require('../server/gemini');

const reply = JSON.stringify({ is_crop_photo: true, plant_part_visible: true, status: 'issue', issue_name: 'Rust', severity: 'low', confidence: 0.9 });
const ok = (parts) => ({ ok: true, json: async () => ({ candidates: [{ content: { parts } }] }) });

test('joins text from all reply parts', async () => {
  const fetchFn = async () => ok([{ text: reply.slice(0, 20) }, { text: reply.slice(20) }]);
  const out = await diagnose('x', 'rice', 'en', { key: 'k', fetchFn });
  assert.equal(out.issue_name, 'Rust');
});

test('falls back to the second model when the first fails', async () => {
  const urls = [];
  const fetchFn = async (url) => { urls.push(url); return urls.length === 1 ? { ok: false, status: 429 } : ok([{ text: reply }]); };
  const out = await diagnose('x', 'rice', 'hi', { key: 'k', fetchFn });
  assert.equal(out.status, 'issue');
  assert.equal(urls.length, 2);
  assert.notEqual(urls[0], urls[1]);
});

test('throws when every model fails', async () => {
  await assert.rejects(diagnose('x', '', 'en', { key: 'k', fetchFn: async () => ({ ok: false, status: 500 }) }));
});
