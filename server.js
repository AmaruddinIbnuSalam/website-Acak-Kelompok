const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = __dirname;

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(ROOT_DIR, '.env'));

const PORT = Number(process.env.PORT) || 3000;
const DESMOS_API_KEY = (process.env.DESMOS_API_KEY || '').trim();
const DEVELOPER_REVIEW_ENDPOINT = (process.env.DEVELOPER_REVIEW_ENDPOINT || '').trim();
const DEVELOPER_EMAIL = (process.env.DEVELOPER_EMAIL || '')
  .split(/[,;]+/)
  .map((email) => email.trim())
  .filter(Boolean)
  .join(',');
const FIREBASE_CONFIG = {
  apiKey: (process.env.FIREBASE_API_KEY || '').trim(),
  authDomain: (process.env.FIREBASE_AUTH_DOMAIN || '').trim(),
  projectId: (process.env.FIREBASE_PROJECT_ID || '').trim(),
  storageBucket: (process.env.FIREBASE_STORAGE_BUCKET || '').trim(),
  messagingSenderId: (process.env.FIREBASE_MESSAGING_SENDER_ID || '').trim(),
  appId: (process.env.FIREBASE_APP_ID || '').trim(),
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
};

const BLOCKED_FILES = new Set([
  '.env',
  '.env.example',
  '.gitignore',
  'server.js',
  'package.json',
  'package-lock.json',
]);

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
}

function sendJson(res, statusCode, data) {
  const payload = JSON.stringify(data);
  setCorsHeaders(res);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

function readRequestBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload terlalu besar'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handleApi(req, res, url) {
  const { pathname } = url;

  if (pathname.startsWith('/api/')) {
    setCorsHeaders(res);
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return true;
    }
  }

  if (req.method === 'GET' && pathname === '/api/health') {
    sendJson(res, 200, { ok: true });
    return true;
  }

  if (req.method === 'GET' && pathname === '/api/config') {
    sendJson(res, 200, {
      desmosApiKey: DESMOS_API_KEY,
      hasReviewEndpoint: Boolean(DEVELOPER_REVIEW_ENDPOINT),
      developerEmail: DEVELOPER_EMAIL,
      firebaseConfig: FIREBASE_CONFIG,
    });
    return true;
  }

  if (req.method === 'POST' && pathname === '/api/reviews') {
    try {
      const rawBody = await readRequestBody(req);
      const review = JSON.parse(rawBody || '{}');
      const comment = typeof review.comment === 'string' ? review.comment.trim() : '';
      if (!comment) {
        sendJson(res, 400, { ok: false, error: 'Ulasan tidak boleh kosong.' });
        return true;
      }

      if (!DEVELOPER_REVIEW_ENDPOINT) {
        sendJson(res, 200, { ok: true, forwarded: false });
        return true;
      }

      const isAppsScript = DEVELOPER_REVIEW_ENDPOINT.includes('script.google.com');
      const upstreamRes = await fetch(DEVELOPER_REVIEW_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': isAppsScript ? 'text/plain;charset=utf-8' : 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          app: 'AcakKelompok',
          name: typeof review.name === 'string' && review.name.trim() ? review.name.trim() : 'Pengguna',
          rating: Number(review.rating) || 5,
          comment,
          createdAt: review.createdAt || new Date().toISOString(),
        }),
      });

      sendJson(res, upstreamRes.ok ? 200 : 502, {
        ok: upstreamRes.ok,
        forwarded: true,
        status: upstreamRes.status,
      });
    } catch (err) {
      sendJson(res, 500, { ok: false, error: err.message || 'Gagal mengirim ulasan.' });
    }
    return true;
  }

  if (pathname.startsWith('/api/')) {
    sendJson(res, 404, { error: 'Endpoint API tidak ditemukan.' });
    return true;
  }

  return false;
}

function serveStatic(req, res, pathname) {
  let reqPath = pathname;
  if (reqPath === '/' || reqPath === '/index.html') {
    reqPath = '/dashboard.html';
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(reqPath);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  const relativePath = decodedPath.replace(/^\/+/, '');
  const segments = relativePath.split(/[\\/]+/);
  if (
    segments.some((seg) => seg === '..' || seg.startsWith('.git') || seg.startsWith('.env')) ||
    BLOCKED_FILES.has(relativePath.toLowerCase())
  ) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  let filePath = path.resolve(ROOT_DIR, relativePath);
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (!err && stats.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }

    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        if (relativePath === 'assets/js/config.js') {
          res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
          res.end('window.APP_CONFIG = window.APP_CONFIG || {};\n');
          return;
        }
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      });
      res.end(data);
    });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const handled = await handleApi(req, res, url);
  if (!handled) {
    serveStatic(req, res, url.pathname);
  }
});

server.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});

