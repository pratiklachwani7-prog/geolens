import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

function worker() {
  const listeners = new Map<string, (event: unknown) => void>();
  const entries = new Map<string, Response>();
  const cache = {
    match: async (key: string | Request) =>
      entries.get(typeof key === 'string' ? key : key.url),
    put: async (key: string | Request, response: Response) => {
      entries.set(typeof key === 'string' ? key : key.url, response);
    },
    keys: async () => [...entries.keys()].map((key) => new Request(key)),
    delete: async (key: Request) => entries.delete(key.url),
    addAll: async () => undefined,
  };
  const context = vm.createContext({
    URL,
    Request,
    Response,
    Promise,
    self: {
      registration: { scope: 'https://example.test/geolens/' },
      addEventListener: (name: string, fn: (event: unknown) => void) =>
        listeners.set(name, fn),
    },
    caches: {
      open: async () => cache,
      keys: async () => [],
      delete: async () => true,
    },
    fetch: async () =>
      new Response('static', {
        headers: { 'content-type': 'text/javascript' },
      }),
  });
  vm.runInContext(
    readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'),
    context,
  );
  function intercept(
    url: string,
    destination = '',
    method = 'GET',
    mode = 'cors',
  ) {
    let response: Promise<Response> | undefined;
    const pending: Promise<unknown>[] = [];
    listeners.get('fetch')!({
      request: { url, destination, method, mode, headers: new Headers() },
      respondWith: (value: Promise<Response>) => {
        response = value;
      },
      waitUntil: (value: Promise<unknown>) => pending.push(value),
    });
    return { response, pending };
  }
  return { intercept, entries, context, listeners };
}

describe('bounded PWA worker', () => {
  it('does not intercept tiles, providers, configuration, datasets, arbitrary paths or mutations', () => {
    const sw = worker();
    for (const url of [
      'https://tiles.test/a.png',
      'https://example.test/geolens/config.json',
      'https://example.test/geolens/data/india-adm1.geojson',
      'https://example.test/geolens/api/search',
      'https://example.test/other/assets/app.js',
      'https://example.test/geolens/assets/app.js?user=1',
    ]) {
      expect(sw.intercept(url, 'script').response).toBeUndefined();
    }
    expect(
      sw.intercept(
        'https://example.test/geolens/assets/app.js',
        'script',
        'POST',
      ).response,
    ).toBeUndefined();
  });
  it('caches only allowed successful local static assets and bounds entry count', async () => {
    const sw = worker();
    for (let i = 0; i < 85; i++)
      await sw.intercept(
        `https://example.test/geolens/assets/app-${i}.js`,
        'script',
      ).response;
    expect(sw.entries.size).toBeLessThanOrEqual(80);
    expect(sw.entries.size).toBeGreaterThan(0);
  });
  it('caches only the exact same-scope theme initializer script without query data', async () => {
    const sw = worker();
    const url = 'https://example.test/geolens/theme-init.js';
    await sw.intercept(url, 'script').response;
    expect([...sw.entries.keys()]).toEqual([url]);
    for (const denied of [
      `${url}?workspace=private`,
      'https://example.test/other/theme-init.js',
      'https://example.test/geolens/private/theme-init.js',
      'https://provider.test/geolens/theme-init.js',
    ])
      expect(sw.intercept(denied, 'script').response).toBeUndefined();
    expect(sw.intercept(url, 'document').response).toBeUndefined();
  });
  it('does not force activation or claim clients', () => {
    const source = readFileSync(
      new URL('../public/sw.js', import.meta.url),
      'utf8',
    );
    expect(source).not.toMatch(/\.skipWaiting\s*\(|\.claim\s*\(/);
  });
  it('serves a previously visited shell after a network failure without caching data', async () => {
    const sw = worker();
    sw.context.fetch = async () =>
      new Response('<!doctype html><title>GeoLens</title>', {
        headers: { 'content-type': 'text/html' },
      });
    await sw.intercept('https://example.test/geolens/', '', 'GET', 'navigate')
      .response;
    sw.context.fetch = async () => {
      throw new Error('offline');
    };
    const fallback = await sw.intercept(
      'https://example.test/geolens/index.html',
      '',
      'GET',
      'navigate',
    ).response;
    expect(await fallback?.text()).toContain('GeoLens');
    expect(
      sw.intercept('https://example.test/geolens/other', '', 'GET', 'navigate')
        .response,
    ).toBeUndefined();
  });
  it('does not cache private, failed or oversized responses', async () => {
    const sw = worker();
    const url = 'https://example.test/geolens/assets/app.js';
    for (const response of [
      new Response('secret', { headers: { 'cache-control': 'private' } }),
      new Response('missing', { status: 404 }),
      new Response('x'.repeat(512 * 1024 + 1)),
    ]) {
      sw.context.fetch = async () => response;
      await sw.intercept(url, 'script').response;
      expect(sw.entries.size).toBe(0);
    }
  });
  it('activation deletes only obsolete caches owned by this application scope', async () => {
    const sw = worker();
    const deleted: string[] = [];
    sw.context.caches.keys = async () => [
      'other-app',
      'geolens-shell:%2Fother%2F:v1',
      'geolens-shell:%2Fgeolens%2F:old',
      'geolens-shell:%2Fgeolens%2F:v1',
      'geolens-shell:%2Fgeolens%2F:v2',
    ];
    sw.context.caches.delete = async (key: string) => {
      deleted.push(key);
      return true;
    };
    let completion: Promise<unknown> | undefined;
    sw.listeners.get('activate')!({
      waitUntil: (value: Promise<unknown>) => {
        completion = value;
      },
    });
    await completion;
    expect(deleted).toEqual([
      'geolens-shell:%2Fgeolens%2F:old',
      'geolens-shell:%2Fgeolens%2F:v1',
    ]);
  });
  it('provides a same-scope install manifest and real PNG dimensions', () => {
    const manifest = JSON.parse(
      readFileSync(
        new URL('../public/manifest.webmanifest', import.meta.url),
        'utf8',
      ),
    );
    expect(manifest.start_url).toBe('./');
    expect(manifest.scope).toBe('./');
    expect(manifest.display).toBe('standalone');
    for (const size of [192, 512]) {
      const icon = manifest.icons.find(
        (item: { sizes: string }) => item.sizes === `${size}x${size}`,
      );
      const bytes = readFileSync(
        new URL(`../public/${icon.src}`, import.meta.url),
      );
      expect(bytes.readUInt32BE(16)).toBe(size);
      expect(bytes.readUInt32BE(20)).toBe(size);
    }
  });
});
