// Prints the CV of the built site into dist/, with and without the photo, so the
// ready PDFs always match the page. "Download CV" gets the one with the photo. Needs Chrome: CHROME_PATH sets another one.
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { promisify } from 'node:util';

const BASE = '/portfolio-web';
const dist = resolve('dist');
const versions = [['Meilan-Nicolas-CV.pdf', ''], ['Meilan-Nicolas-CV-no-photo.pdf', '?photo=no']];
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2' };
const chrome = process.env.CHROME_PATH
  ?? ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync)
  ?? 'google-chrome';

const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  let path = join(dist, decodeURIComponent(url.pathname).slice(BASE.length));
  if (!extname(path)) path = join(path, 'index.html');
  try {
    let body = await readFile(path);
    if (url.searchParams.get('photo') === 'no') {
      const [page, cv] = body.toString().split('<article class="cv"');
      const bare = cv?.replace(/<img [^>]*>/, '');
      if (!bare || bare === cv) throw new Error('the CV has no photo to remove');
      body = `${page}<article class="cv"${bare}`;
    }
    response.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream' }).end(body);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const profile = mkdtempSync(join(tmpdir(), 'cv-'));
try {
  for (const [name, query] of versions) {
    const output = join(dist, name);
    await promisify(execFile)(chrome, [
      '--headless=new', '--disable-gpu', '--no-sandbox', `--user-data-dir=${profile}`,
      '--no-pdf-header-footer', '--virtual-time-budget=10000', `--print-to-pdf=${output}`,
      `http://127.0.0.1:${server.address().port}${BASE}/en/${query}`,
    ], { timeout: 60_000 });
    console.log(`CV: ${output} (${statSync(output).size} bytes)`);
  }
} finally {
  server.close();
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch { /* Chrome may still hold it */ }
}
