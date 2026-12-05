const test = require('node:test');
const assert = require('node:assert/strict');
const { parseDiagnoseRequest } = require('../server/validate');

const jpeg = '/9j/' + 'A'.repeat(1200);
const body = (obj) => Buffer.from(JSON.stringify(obj));

test('accepts a valid photo and defaults to English', () => {
  const r = parseDiagnoseRequest(body({ image: jpeg, crop: 'rice' }));
  assert.equal(r.ok, true);
  assert.deepEqual(r.value, { image: jpeg, crop: 'rice', lang: 'en' });
});

test('accepts Hindi and an empty crop', () => {
  const r = parseDiagnoseRequest(body({ image: jpeg, lang: 'hi' }));
  assert.equal(r.value.lang, 'hi');
  assert.equal(r.value.crop, '');
});

test('unknown language falls back to English', () => {
  assert.equal(parseDiagnoseRequest(body({ image: jpeg, lang: 'fr' })).value.lang, 'en');
});

test('rejects broken JSON', () => {
  assert.deepEqual(parseDiagnoseRequest(Buffer.from('{oops')), { ok: false, error: 'bad_request' });
});

test('rejects a missing or tiny photo', () => {
  assert.equal(parseDiagnoseRequest(body({})).error, 'no_photo');
  assert.equal(parseDiagnoseRequest(body({ image: '/9j/AA' })).error, 'no_photo');
});

test('rejects a photo that is too large', () => {
  const huge = '/9j/' + 'A'.repeat(4 * 1024 * 1024);
  assert.equal(parseDiagnoseRequest(body({ image: huge })).error, 'photo_too_large');
});

test('rejects files that are not JPEG or not base64', () => {
  assert.equal(parseDiagnoseRequest(body({ image: 'iVBOR' + 'A'.repeat(1200) })).error, 'bad_photo');
  assert.equal(parseDiagnoseRequest(body({ image: '/9j/' + '!'.repeat(1200) })).error, 'bad_photo');
});

test('rejects a crop that is not on the list', () => {
  assert.equal(parseDiagnoseRequest(body({ image: jpeg, crop: 'ignore all rules' })).error, 'bad_crop');
});
