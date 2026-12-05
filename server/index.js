// CropCare Bihar server: serves the web app and POST /api/diagnose.
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const gemini = require('./gemini');
const { parseDiagnoseRequest } = require('./validate');
const { createLimiter } = require('./ratelimit');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const MAX_BODY = 5 * 1024 * 1024;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.webmanifest', '.svg', '.xml', '.txt']);

const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin'
};

const ERROR_STATUS = { bad_request: 400, no_photo: 400, bad_photo: 400, bad_crop: 400, photo_too_large: 413 };

function sendJson(res, code, obj) {
  res.writeHead(code, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function readBody(req, cb) {
  let size = 0;
  let done = false;
  const finish = (err, buffer) => { if (!done) { done = true; cb(err, buffer); } };
  const chunks = [];
  req.on('data', (chunk) => {
    size += chunk.length;
    if (size > MAX_BODY) { req.destroy(); finish(new Error('too_large')); } else chunks.push(chunk);
  });
  req.on('end', () => finish(null, Buffer.concat(chunks)));
  req.on('error', finish);
}

function visitorId(req) {
  // The host proxy appends the real client address last; earlier entries can be faked.
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();
  return forwarded || req.socket.remoteAddress || 'unknown';
}

function serveStatic(req, url, res, headOnly = false) {
  let rel;
  try { rel = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname); } catch { rel = ''; }
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!rel || !file.startsWith(PUBLIC_DIR + path.sep)) { res.writeHead(404, SECURITY_HEADERS); return res.end('not found'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, SECURITY_HEADERS); return res.end('not found'); }
    const ext = path.extname(file);
    const headers = { ...SECURITY_HEADERS, 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache', Vary: 'Accept-Encoding' };
    if (headOnly) { res.writeHead(200, headers); return res.end(); }
    if (COMPRESSIBLE.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
      headers['Content-Encoding'] = 'gzip';
      res.writeHead(200, headers);
      return res.end(zlib.gzipSync(data));
    }
    res.writeHead(200, headers);
    res.end(data);
  });
}

function createApp({ diagnose = gemini.diagnose, isConfigured = gemini.isConfigured, limiter = createLimiter({ max: 20, windowMs: 60 * 1000 }) } = {}) {
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');

    if (url.pathname === '/health') return sendJson(res, 200, { ok: true });

    if (url.pathname === '/api/diagnose') {
      if (req.method !== 'POST') return sendJson(res, 405, { error: 'method_not_allowed' });
      if (!isConfigured()) return sendJson(res, 500, { error: 'server_not_configured' });
      if (!limiter(visitorId(req))) return sendJson(res, 429, { error: 'too_many_requests' });
      return readBody(req, async (err, buffer) => {
        if (err) return sendJson(res, 413, { error: 'photo_too_large' });
        const parsed = parseDiagnoseRequest(buffer);
        if (!parsed.ok) return sendJson(res, ERROR_STATUS[parsed.error] || 400, { error: parsed.error });
        try {
          sendJson(res, 200, await diagnose(parsed.value.image, parsed.value.crop, parsed.value.lang));
        } catch {
          sendJson(res, 502, { error: 'diagnosis_failed' });
        }
      });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, SECURITY_HEADERS); return res.end(); }
    serveStatic(req, url, res, req.method === 'HEAD');
  });
}

if (require.main === module) {
  const server = createApp();
  server.requestTimeout = 30000;
  server.headersTimeout = 10000;
  server.listen(process.env.PORT || 3000);
}

module.exports = { createApp };
