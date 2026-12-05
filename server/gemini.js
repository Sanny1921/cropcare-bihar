// One Gemini vision call per photo. No agent loop, no tools.
const { normalizeReply } = require('./reply');

const KEY = process.env.GEMINI_API_KEY || '';
const MODELS = ['gemini-flash-lite-latest', 'gemini-flash-latest'];
const TIMEOUT_MS = 25000;

const PROMPT = `You are a plant doctor for farmers in Bihar, India.
Look at the crop photo. Reply with ONLY a JSON object, no markdown:
{
  "is_crop_photo": true or false,
  "plant_part_visible": true or false,
  "detected_crop": "rice" | "wheat" | "maize" | "potato" | "mustard" | "other",
  "status": "healthy" | "issue" | "not_a_crop",
  "issue_name": "short name of the pest, disease or deficiency, or empty",
  "issue_type": "pest" | "disease" | "nutrient" | "weather" | "none",
  "confidence": 0.0 to 1.0,
  "severity": "low" | "medium" | "high" | "none",
  "summary": "one sentence, at most 12 words",
  "actions_now": ["step 1", "step 2", "step 3"],
  "organic_treatment": "one cheap organic option, or empty",
  "chemical_treatment": "one common option with a safety tip, or empty",
  "prevention": "one short tip for next season",
  "see_expert": true or false
}
Set is_crop_photo to true ONLY if the photo clearly shows a crop plant, a plant leaf, grain or a crop field. For a person, selfie, animal, object, screenshot, drawing, food, building, sky, or a photo too blurry or dark to judge, set is_crop_photo to false and status to not_a_crop. Set plant_part_visible to true ONLY if a growing plant part (leaf, stem, or the crop in a field) can be seen. A bulb, root, grain, fruit or vegetable alone, with no leaf or plant, is false. Never guess a diagnosis for a non-crop photo or when no plant part is visible.
detected_crop is the crop you actually see in the photo, even if the farmer chose another one. Diagnose the crop you see.
Rules: very simple English. Every sentence has at most 10 words. No hard words. If the photo is not a plant, use status not_a_crop.`;

function isConfigured() {
  return Boolean(KEY);
}

async function diagnose(imageB64, crop, lang, { key = KEY, fetchFn = fetch } = {}) {
  const language = lang === 'hi'
    ? 'Write all text values in simple everyday Hindi (Devanagari script), the way a village farmer in Bihar speaks. Keep the JSON keys and the status, issue_type and severity values in English.'
    : 'Write all text values in very simple English.';
  const body = {
    contents: [{ parts: [
      { text: `${PROMPT}\n${language}\nCrop the farmer chose: ${crop || 'not given'}. Place: Bihar, India.` },
      { inline_data: { mime_type: 'image/jpeg', data: imageB64 } }
    ] }],
    generationConfig: { temperature: 0.2, maxOutputTokens: 1500 }
  };
  let lastError = 'no_model';
  for (const model of MODELS) {
    try {
      const res = await fetchFn(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS)
      });
      if (!res.ok) { lastError = `gemini_${res.status}`; continue; }
      const data = await res.json();
      const parts = data.candidates?.[0]?.content?.parts || [];
      const text = parts.map((p) => p.text || '').join('');
      return normalizeReply(text);
    } catch (err) {
      lastError = String(err.message || err);
    }
  }
  throw new Error(lastError);
}

module.exports = { diagnose, isConfigured };
