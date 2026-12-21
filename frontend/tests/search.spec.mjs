import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createGeocoder,
  readConfig,
  normalizePhoton,
} from '../src/providers/photon.ts';

test('railway category requires explicit provider evidence rather than any station name', () => {
  const data = {
    type: 'FeatureCollection',
    features: ['railway', 'aerialway'].map((key, i) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [74.25, 22.83] },
      properties: {
        osm_type: 'N',
        osm_id: 900 + i,
        name: 'Dahod',
        osm_key: key,
        osm_value: 'station',
      },
    })),
  };
  const places = normalizePhoton(data);
  assert.equal(places[0].kind, 'railway_station');
  assert.equal(places[1].kind, 'station');
});

test('Photon normalizes candidates, caches repeated queries and rejects malformed/rate-limited requests', async () => {
  let calls = 0,
    time = 10000;
  const fixture = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [72.57, 23.02] },
        properties: {
          osm_type: 'R',
          osm_id: 42,
          name: 'Ahmedabad',
          osm_value: 'city',
          state: 'Gujarat',
          country: 'India',
          countrycode: 'in',
        },
      },
    ],
  };
  const search = createGeocoder(
    'https://photon.komoot.io/api/',
    async () => {
      calls++;
      return new Response(JSON.stringify(fixture));
    },
    () => time,
  );
  const results = await search('Ahmedabad', new AbortController().signal);
  assert.equal(results[0].id, 'osm:R:42');
  assert.equal(results[0].countryCode, 'IN');
  assert.equal(results[0].lat, 23.02);
  assert.equal(
    (await search('Ahmedabad', new AbortController().signal)).length,
    1,
  );
  assert.equal(calls, 1);
  await assert.rejects(
    () => search('Mumbai', new AbortController().signal),
    /wait/,
  );
  time += 1200;
  assert.equal(
    (await search('Mumbai', new AbortController().signal)).length,
    1,
  );
  const bad = createGeocoder(
    'https://example.org/api/',
    async () => new Response('[]'),
  );
  await assert.rejects(
    () => bad('Place', new AbortController().signal),
    /invalid/i,
  );
  assert.equal(
    readConfig({ photonUrl: 'javascript:alert(1)' }).photonUrl,
    'https://photon.komoot.io/api/',
  );
});
