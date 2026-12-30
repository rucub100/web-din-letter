// @ts-check
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const HOST = process.env['HOST'] || '127.0.0.1';
const PORT = Number(process.env['PORT'] || 4173);
const BASE_PATH = '/web-din-letter/';

/** @type {Readonly<Record<string, string>>} */
const MIME_TYPES = Object.freeze({
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
});

/**
 * Resolve a request URL path under BASE_PATH to a safe file path inside ROOT_DIR.
 * @param {string} pathname
 * @returns {string | null}
 */
function resolveFilePath(pathname) {
  if (!pathname.startsWith(BASE_PATH)) {
    return null;
  }

  const relativePath = pathname.slice(BASE_PATH.length) || 'index.html';
  const resolved = path.resolve(ROOT_DIR, relativePath);

  if (resolved !== ROOT_DIR && !resolved.startsWith(ROOT_DIR + path.sep)) {
    return null;
  }

  return resolved;
}

/**
 * @param {http.IncomingMessage} req
 * @param {http.ServerResponse} res
 */
async function handleRequest(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const url = new URL(req.url ?? '/', `http://${HOST}:${PORT}`);

  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400).end('Bad Request');
    return;
  }

  if (pathname === '/' || pathname === BASE_PATH.slice(0, -1)) {
    res.writeHead(302, { Location: BASE_PATH }).end();
    return;
  }

  const targetPath = resolveFilePath(pathname);
  if (!targetPath) {
    res.writeHead(404).end('Not Found');
    return;
  }

  try {
    let filePath = targetPath;
    let info = await stat(filePath);

    if (info.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
      info = await stat(filePath);
    }

    if (!info.isFile()) {
      res.writeHead(404).end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': info.size,
      'Cache-Control': 'no-store',
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    createReadStream(filePath).pipe(res);
  } catch {
    res.writeHead(404).end('Not Found');
  }
}

const server = http.createServer((req, res) => {
  void handleRequest(req, res);
});

server.listen(PORT, HOST, () => {
  console.log(`Serving src/ at http://${HOST}:${PORT}${BASE_PATH}`);
});
