// Checks the diagnose request before anything is sent to the AI.
const CROPS = new Set(['', 'rice', 'wheat', 'maize', 'potato', 'mustard', 'other']);
const MAX_IMAGE_CHARS = 4 * 1024 * 1024;
const MIN_IMAGE_CHARS = 1000;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;
const JPEG_START = '/9j/'; // base64 of the JPEG signature FF D8 FF

function parseDiagnoseRequest(buffer) {
  let payload;
  try {
    payload = JSON.parse(buffer.toString('utf8'));
  } catch {
    return { ok: false, error: 'bad_request' };
  }
  if (!payload || typeof payload !== 'object') return { ok: false, error: 'bad_request' };

  const { image, crop = '', lang = 'en' } = payload;
  if (typeof image !== 'string' || image.length < MIN_IMAGE_CHARS) return { ok: false, error: 'no_photo' };
  if (image.length > MAX_IMAGE_CHARS) return { ok: false, error: 'photo_too_large' };
  if (!image.startsWith(JPEG_START) || !BASE64.test(image)) return { ok: false, error: 'bad_photo' };
  if (typeof crop !== 'string' || !CROPS.has(crop)) return { ok: false, error: 'bad_crop' };

  return { ok: true, value: { image, crop, lang: lang === 'hi' ? 'hi' : 'en' } };
}

module.exports = { parseDiagnoseRequest, CROPS, MAX_IMAGE_CHARS };
