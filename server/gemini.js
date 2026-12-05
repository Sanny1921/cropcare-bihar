// One Gemini vision call per photo. No agent loop, no tools.
const KEY = process.env.GEMINI_API_KEY || '';
const MODELS = ['gemini-flash-lite-latest', 'gemini-flash-latest'];
const TIMEOUT_MS = 25000;

const PROMPT = `You are a plant doctor for farmers in Bihar, India.
Look at the crop photo. Reply with ONLY a JSON object, no markdown:
{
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
Rules: very simple English. Every sentence has at most 10 words. No hard words. If the photo is not a plant, use status not_a_crop.`;

function isConfigured() {
  return Boolean(KEY);
}

async function diagnose(imageB64, crop) {
  const body = {
    contents: [{ parts: [
      { text: `${PROMPT}\nCrop the farmer chose: ${crop || 'not given'}. Place: Bihar, India.` },
      { inline_data: { mime_type: 'image/jpeg', data: imageB64 } }
    ] }],
    generationConfig: { temperature: 0.2, maxOutputTokens: 800 }
  };
  let lastError = 'no_model';
  for (const model of MODELS) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS)
      });
      if (!res.ok) { lastError = `gemini_${res.status}`; continue; }
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return JSON.parse(text.replace(/```json|```/g, '').trim());
    } catch (err) {
      lastError = String(err.message || err);
    }
  }
  throw new Error(lastError);
}

module.exports = { diagnose, isConfigured };
