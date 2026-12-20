import { it, expect } from 'vitest';
import { createLokoProvider } from '../src/features/railway/lokoProvider';
import { lokoSchedule } from './fixtures/loko';
import { initialWorkspace, restoreWorkspace } from '../src/domain/workspace';
import {
  addTrainLayer,
  railwayMap,
  resolveTrain,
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
