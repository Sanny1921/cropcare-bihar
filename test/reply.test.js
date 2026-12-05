const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeReply } = require('../server/reply');

const good = {
  is_crop_photo: true, plant_part_visible: true, status: 'issue', issue_name: 'Rice blast', issue_type: 'disease',
  confidence: 0.9, severity: 'high', summary: 'Spots on leaves.', actions_now: ['One', 'Two', 'Three', 'Four'],
  organic_treatment: 'Neem oil.', chemical_treatment: 'Ask KVK.', prevention: 'Clean seed.', see_expert: true
};

test('keeps a good reply and limits steps to three', () => {
  const r = normalizeReply(JSON.stringify(good));
  assert.equal(r.status, 'issue');
  assert.equal(r.severity, 'high');
  assert.equal(r.actions_now.length, 3);
  assert.equal(r.see_expert, true);
});

test('reads JSON wrapped in a markdown fence', () => {
  const r = normalizeReply('```json\n' + JSON.stringify(good) + '\n```');
  assert.equal(r.issue_name, 'Rice blast');
});

test('a photo that is not a crop never gets a diagnosis', () => {
  assert.deepEqual(normalizeReply(JSON.stringify({ ...good, is_crop_photo: false })), { status: 'not_a_crop' });
  assert.deepEqual(normalizeReply(JSON.stringify({ ...good, status: 'not_a_crop' })), { status: 'not_a_crop' });
});

test('a crop photo with no leaf or plant part gets the no_leaf answer', () => {
  assert.deepEqual(normalizeReply(JSON.stringify({ ...good, plant_part_visible: false })), { status: 'no_leaf' });
});

test('healthy plants get severity none', () => {
  const r = normalizeReply(JSON.stringify({ ...good, status: 'healthy', severity: 'high' }));
  assert.equal(r.status, 'healthy');
  assert.equal(r.severity, 'none');
});

test('bad values are cleaned', () => {
  const r = normalizeReply(JSON.stringify({ ...good, confidence: 7, severity: 'extreme', issue_type: 'x', extra: 'drop me' }));
  assert.equal(r.confidence, 1);
  assert.equal(r.severity, 'medium');
  assert.equal(r.issue_type, 'none');
  assert.equal('extra' in r, false);
});

test('text that is not JSON throws', () => {
  assert.throws(() => normalizeReply('sorry, I cannot help'));
});

test('keeps the crop the AI actually saw, and ignores unknown values', () => {
  const base = { is_crop_photo: true, plant_part_visible: true, status: 'issue' };
  assert.equal(normalizeReply(JSON.stringify({ ...base, detected_crop: 'wheat' })).detected_crop, 'wheat');
  assert.equal(normalizeReply(JSON.stringify({ ...base, detected_crop: 'banana' })).detected_crop, 'unknown');
  assert.equal(normalizeReply(JSON.stringify(base)).detected_crop, 'unknown');
});
