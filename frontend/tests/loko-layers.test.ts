import { it, expect } from 'vitest';
import { createLokoProvider } from '../src/features/railway/lokoProvider';
import { lokoSchedule } from './fixtures/loko';
import { initialWorkspace, restoreWorkspace } from '../src/domain/workspace';
import {
  addTrainLayer,
  railwayMap,
  resolveTrain,
  trainLabel,
} from '../src/features/railway/layers';

it('adds an approved real service to the existing engine and roundtrips its exact version, date and styles without a copied timetable', async () => {
  const service = await createLokoProvider(
    async () => new Response(JSON.stringify(lokoSchedule())),
  ).loadService('00007', new AbortController().signal);
  const w = addTrainLayer(
    initialWorkspace(),
    { service, fromSequence: 1, toSequence: 4, journeyDate: '2026-12-22' },
    'real',
  );
  const restored = restoreWorkspace(JSON.stringify(w));
  expect(restored.warning).toBe('');
  expect(restored.workspace.railwayLayers![0].journeyDate).toBe('2026-12-22');
  expect(restored.workspace.railwayLayers![0].retrievedAt).toBe(
    service.provenance.retrievedAt,
  );
  expect(JSON.stringify(restored.workspace.railwayLayers)).not.toContain(
    'arrivalMinutes',
  );
  expect(resolveTrain(w.railwayLayers![0], [service])?.stops).toHaveLength(4);
  expect(railwayMap(w.railwayLayers!, [service]).stations).toHaveLength(3);
  expect(
    [...railwayMap(w.railwayLayers!, [service]).identities.values()].join(' '),
  ).not.toContain('SYNTHETIC');
  expect(
    resolveTrain({ ...w.railwayLayers![0], catalogVersion: 'old' }, [service]),
  ).toBeNull();
});

it('saved trains keep a readable identity without the provider, and older saves fall back to the number', async () => {
  const service = await createLokoProvider(
    async () => new Response(JSON.stringify(lokoSchedule())),
  ).loadService('00007', new AbortController().signal);
  const w = addTrainLayer(
    initialWorkspace(),
    { service, fromSequence: 1, toSequence: 4 },
    'real',
  );
  const layer = restoreWorkspace(JSON.stringify(w)).workspace.railwayLayers![0];
  expect(trainLabel(layer, [])).toEqual({
    number: '00007',
    name: service.train.name,
  });
  const older = { ...layer };
  delete older.trainName;
  delete older.trainNumber;
  expect(trainLabel(older, [])).toEqual({
    number: '00007',
    name: 'Train 00007',
  });
  expect(trainLabel(older, [service]).name).toBe(service.train.name);
  w.railwayLayers![0].trainName = 'x'.repeat(201);
  expect(restoreWorkspace(JSON.stringify(w)).warning).not.toBe('');
});
