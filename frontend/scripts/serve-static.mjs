/** Loopback-only verification harness, not a production hosting service. */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { parseArgs } from 'node:util';
import { createHash } from 'node:crypto';

const { values } = parseArgs({
  options: {
    dir: { type: 'string', default: 'dist' },
    nested: { type: 'string', default: '.release-check/nested' },
    port: { type: 'string', default: '4176' },
  },
});
const roots = { root: resolve(values.dir), nested: resolve(values.nested) };
const prefix = '/GeoLens/';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.geojson': 'application/geo+json',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
};
const policies = await readFile(resolve(roots.root, '_headers'), 'utf8').catch(
  () => '',
);
const rules = [];
let rule;
for (const raw of policies.split(/\r?\n/)) {
  if (!raw.trim() || raw.trim().startsWith('#')) continue;
  if (!/^\s/.test(raw)) {
    rule = { pattern: raw.trim(), headers: {} };
    rules.push(rule);
  } else if (rule) {
    const colon = raw.indexOf(':');
    if (colon > 0)
      rule.headers[raw.slice(0, colon).trim().toLowerCase()] = raw
        .slice(colon + 1)
        .trim();
  }
}
const server = createServer(async (req, res) => {
  try {
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405);
      res.end();
      return;
    }
    const pathname = decodeURIComponent(
      new URL(req.url, 'http://127.0.0.1').pathname,
    );
    const nested = pathname.startsWith(prefix),
      root = nested ? roots.nested : roots.root;
    let local = pathname.slice(nested ? prefix.length : 1);
    if (!local || local.endsWith('/')) local += 'index.html';
    const file = resolve(root, local);
    if (!file.startsWith(root + sep)) {
      res.writeHead(403);
      res.end();
      return;
    }
    if (!(await stat(file)).isFile()) throw new Error('Not a file');
    const body = await readFile(file),
      etag = '"' + createHash('sha256').update(body).digest('hex') + '"';
    const headers = {
      'content-type': types[extname(file)] ?? 'application/octet-stream',
      etag: etag,
    };
    for (const candidate of rules) {
      const matches = candidate.pattern.endsWith('*')
        ? pathname.startsWith(candidate.pattern.slice(0, -1))
        : pathname === candidate.pattern;
      if (matches) Object.assign(headers, candidate.headers);
    }
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, headers);
      res.end();
      return;
    }
    res.writeHead(200, headers);
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('Not found');
  }
});
server.listen(Number(values.port), '127.0.0.1', () =>
  process.stdout.write(
    `Static verification listening at http://127.0.0.1:${values.port}\n`,
  ),
);
process.on('SIGTERM', () => server.close());
process.on('SIGINT', () => server.close());
