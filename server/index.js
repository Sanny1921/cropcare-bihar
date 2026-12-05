// CropCare Bihar server: serves the web app and POST /api/diagnose.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { diagnose, isConfigured } = require('./gemini');

const PORT = process.env.PORT || 3000;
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

function sendJson(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

function readBody(req, cb) {
  let size = 0;
  const chunks = [];
  req.on('data', (c) => {
    size += c.length;
    if (size > MAX_BODY) { req.destroy(); cb(new Error('too_large')); } else chunks.push(c);
  });
  req.on('end', () => cb(null, Buffer.concat(chunks)));
  req.on('error', cb);
}

function handleDiagnose(req, res) {
  if (!isConfigured()) return sendJson(res, 500, { error: 'server_not_configured' });
  readBody(req, async (err, buf) => {
    if (err) return sendJson(res, 413, { error: 'photo_too_large' });
    let payload;
    try { payload = JSON.parse(buf.toString('utf8')); } catch { return sendJson(res, 400, { error: 'bad_request' }); }
    const { image, crop } = payload || {};
    if (typeof image !== 'string' || image.length < 1000) return sendJson(res, 400, { error: 'no_photo' });
    try {
      sendJson(res, 200, await diagnose(image, String(crop || '').slice(0, 60)));
    } catch (e) {
      sendJson(res, 502, { error: 'diagnosis_failed' });
    }
  });
}

function serveStatic(url, res) {
  const rel = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(file);
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600'
    });
    res.end(data);
  });
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/health') return sendJson(res, 200, { ok: true });
  if (url.pathname === '/api/diagnose' && req.method === 'POST') return handleDiagnose(req, res);
  serveStatic(url, res);
}).listen(PORT);
