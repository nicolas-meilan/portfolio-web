// Prints the CV of the built site into dist/, so "Download CV" gets a ready PDF
// that always matches the page. Needs Chrome: CHROME_PATH sets another one.
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { promisify } from 'node:util';

const BASE = '/portfolio-web';
const dist = resolve('dist');
const output = join(dist, 'Meilan-Nicolas-CV.pdf');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2' };
const chrome = process.env.CHROME_PATH
  ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync)
  ?? 'google-chrome';

const server = createServer(async (request, response) => {
  let path = join(dist, decodeURIComponent(new URL(request.url, 'http://localhost').pathname).slice(BASE.length));
  if (!extname(path)) path = join(path, 'index.html');
  try {
    const body = await readFile(path);
    response.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const profile = mkdtempSync(join(tmpdir(), 'cv-'));
try {
  await promisify(execFile)(chrome, [
    '--headless=new', '--disable-gpu', '--no-sandbox', `--user-data-dir=${profile}`,
    '--no-pdf-header-footer', '--virtual-time-budget=10000', `--print-to-pdf=${output}`,
    `http://127.0.0.1:${server.address().port}${BASE}/en/`,
  ], { timeout: 60_000 });
  console.log(`CV: ${output} (${statSync(output).size} bytes)`);
} finally {
  server.close();
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch { /* Chrome may still hold it */ }
}
