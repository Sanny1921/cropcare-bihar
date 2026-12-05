// CropCare Bihar - tiny zero-dependency server
// Serves the static PWA and proxies photo diagnoses to Gemini.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const GEMINI_KEY = process.env.GEMINI_API_KEY || '';
const MODELS = ['gemini-flash-lite-latest', 'gemini-flash-latest', 'gemini-pro-latest'];
const PUBLIC = __dirname;
const SERVE_OK = new Set(['/index.html','/app.js','/styles.css','/sw.js','/manifest.webmanifest','/icon.svg']);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const PROMPT = `You are an expert plant pathologist helping smallholder farmers in Bihar, India.
Look at the crop photo and diagnose its health. The farmer may also tell you the crop and symptoms.
Reply with ONLY a JSON object, no markdown, no extra text:
{
  "status": "healthy" | "issue" | "not_a_crop",
  "issue_name": "short name of the pest, disease or deficiency, or empty",
  "issue_type": "pest" | "disease" | "nutrient" | "environmental" | "none" | "unknown",
  "confidence": 0.0 to 1.0,
  "severity": "low" | "medium" | "high" | "none",
  "summary": "2 short sentences in very simple English for a farmer",
  "actions_now": ["step 1", "step 2", "step 3"],
  "organic_treatment": "one practical low-cost organic option, or empty",
  "chemical_treatment": "one commonly used option with a safety caution, or empty",
  "prevention": "one or two prevention tips for next season",
  "see_expert": true or false
}
Rules: simple English only, short sentences. If unsure, lower the confidence and say what photo would help. If the photo is not a crop or plant, set status to not_a_crop.`;

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

async function callGemini(imageB64, crop, symptoms) {
  const context = `Crop (farmer said): ${crop || 'not given'}. Symptoms (farmer said): ${symptoms || 'not given'}. Location: Bihar, India.`;
  const body = {
    contents: [{ parts: [
      { text: PROMPT + '\n' + context },
      { inline_data: { mime_type: 'image/jpeg', data: imageB64 } }
    ]}],
    generationConfig: { temperature: 0.2, maxOutputTokens: 800 }
  };
  let lastErr = 'no_model';
  for (const model of MODELS) {
    try {
      const ctrl = new AbortController();
      const to = setTimeout(() => ctrl.abort(), 25000);
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_KEY}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body), signal: ctrl.signal
      });
      clearTimeout(to);
      if (!r.ok) { lastErr = `gemini_${r.status}`; continue; }
      const data = await r.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const clean = text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);
      parsed._model = model;
      return parsed;
    } catch (e) { lastErr = String(e.message || e); }
  }
  throw new Error(lastErr);
}

function readBody(req, limit, cb) {
  let size = 0; const chunks = [];
  req.on('data', c => { size += c.length; if (size > limit) { req.destroy(); cb(new Error('too_large')); } else chunks.push(c); });
  req.on('end', () => cb(null, Buffer.concat(chunks)));
  req.on('error', cb);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/health') return sendJson(res, 200, { ok: true });

  if (url.pathname === '/api/diagnose' && req.method === 'POST') {
    if (!GEMINI_KEY) return sendJson(res, 500, { error: 'server_not_configured' });
    return readBody(req, 5 * 1024 * 1024, async (err, buf) => {
      if (err) return sendJson(res, 413, { error: 'photo_too_large' });
      let payload;
      try { payload = JSON.parse(buf.toString('utf8')); } catch { return sendJson(res, 400, { error: 'bad_request' }); }
      const { image, crop, symptoms } = payload || {};
      if (!image || typeof image !== 'string' || image.length < 1000) return sendJson(res, 400, { error: 'no_photo' });
      try {
        const result = await callGemini(image, String(crop || '').slice(0, 60), String(symptoms || '').slice(0, 500));
        return sendJson(res, 200, result);
      } catch (e) {
        return sendJson(res, 502, { error: 'diagnosis_failed', detail: String(e.message || e) });
      }
    });
  }

  // static
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html';
  if (!SERVE_OK.has(p)) { res.writeHead(404); return res.end('not found'); }
  const file = path.join(PUBLIC, p);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(file);
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=86400'
    });
    res.end(data);
  });
});

server.listen(PORT, () => console.log('CropCare Bihar listening on ' + PORT));
