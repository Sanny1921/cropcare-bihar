// Turns the raw AI text into a safe, predictable reply for the app.
const TYPES = new Set(['pest', 'disease', 'nutrient', 'weather', 'none']);
const CROPS = new Set(['rice', 'wheat', 'maize', 'potato', 'mustard', 'other']);
const SEVERITIES = new Set(['low', 'medium', 'high', 'none']);

const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

function normalizeReply(raw) {
  const data = JSON.parse(String(raw).replace(/```json|```/g, '').trim());
  if (data.is_crop_photo !== true || data.status === 'not_a_crop') return { status: 'not_a_crop' };
  if (data.plant_part_visible !== true) return { status: 'no_leaf' };

  const healthy = data.status === 'healthy';
  const confidence = Number(data.confidence);
  return {
    status: healthy ? 'healthy' : 'issue',
    detected_crop: CROPS.has(data.detected_crop) ? data.detected_crop : 'unknown',
    issue_name: text(data.issue_name, 80),
    issue_type: TYPES.has(data.issue_type) ? data.issue_type : 'none',
    confidence: Number.isFinite(confidence) ? Math.min(1, Math.max(0, confidence)) : 0,
    severity: healthy ? 'none' : SEVERITIES.has(data.severity) ? data.severity : 'medium',
    summary: text(data.summary, 200),
    actions_now: Array.isArray(data.actions_now) ? data.actions_now.slice(0, 3).map((a) => text(a, 160)).filter(Boolean) : [],
    organic_treatment: text(data.organic_treatment, 200),
    chemical_treatment: text(data.chemical_treatment, 240),
    prevention: text(data.prevention, 200),
    see_expert: data.see_expert === true
  };
}

module.exports = { normalizeReply };
