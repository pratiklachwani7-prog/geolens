import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  initialWorkspace,
  transition,
  restoreWorkspace,
  parseBulk,
  isDuplicate,
} from '../src/domain/workspace.ts';

test('workspace preserves identity, original order and safely restores validated local data', () => {
  const a = {
    id: 'a',
    name: 'Alpha',
    lat: 23,
    lon: 72,
    kind: 'city',
    admin: 'India',
    countryCode: 'IN',
    custom: false,
    sequence: 0,
  };
  const b = { ...a, id: 'b', name: 'Beta', lat: 20, lon: 73 };
  let w = transition(initialWorkspace(), { type: 'add', place: a });
  w = transition(w, { type: 'add', place: a });
  assert.equal(w.places.length, 1);
  w = transition(w, { type: 'add', place: b });
  w = transition(w, { type: 'move', id: 'b', delta: -1 });
  assert.deepEqual(
    w.places.map((p) => p.id),
    ['b', 'a'],
  );
  assert.equal(w.places[0].sequence, 1);
  const restored = restoreWorkspace(JSON.stringify(w));
  assert.deepEqual(restored.workspace, w);
  assert.equal(restoreWorkspace('{oops').warning.length > 0, true);
  assert.equal(
    restoreWorkspace(JSON.stringify({ ...w, places: [{ ...a, lat: 99 }] }))
      .workspace.places.length,
    0,
  );
  assert.equal(
    restoreWorkspace(
      JSON.stringify({
        ...w,
        settings: { ...w.settings, lineColor: 'url(evil)' },
      }),
    ).warning.length > 0,
    true,
  );
  w = transition(w, { type: 'remove', id: 'b' });
  assert.equal(w.selectedId, null);
  assert.deepEqual(parseBulk('Ahmedabad, India\nMumbai', false), [
    'Ahmedabad, India',
    'Mumbai',
  ]);
  assert.deepEqual(parseBulk('Surat, Rajkot', true), ['Surat', 'Rajkot']);
});

test('the same coordinate on opposite antimeridian representations is a duplicate', () => {
  const p = {
    id: 'one',
    name: 'Dateline',
    lat: 0,
    lon: 180,
    kind: 'custom point',
    admin: '',
    countryCode: '',
    custom: true,
    sequence: 0,
  };
  assert.equal(isDuplicate([p], { ...p, id: 'two', lon: -180 }), true);
});
