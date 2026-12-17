import { expect, it } from 'vitest';
import { shortestPath } from '../src/features/railway/graph';

it('finds the minimum-weight synthetic route, not the fewest-edge route', () => {
  const graph = {
    nodes: ['A', 'B', 'C', 'D', 'unconnected'],
    edges: [
      { from: 'A', to: 'D', distanceKm: 20 },
      { from: 'A', to: 'B', distanceKm: 2 },
      { from: 'B', to: 'C', distanceKm: 1 },
      { from: 'C', to: 'D', distanceKm: 3 },
      { from: 'B', to: 'D', distanceKm: 10 },
    ],
  };
  expect(shortestPath(graph, 'A', 'D')).toEqual({
    nodeIds: ['A', 'B', 'C', 'D'],
    distanceKm: 6,
  });
  expect(shortestPath(graph, 'A', 'unconnected')).toBeNull();
  expect(shortestPath(graph, 'D', 'A')).toBeNull();
});

it.each([-1, NaN, Infinity])(
  'rejects invalid edge distance %s',
  (distanceKm) => {
    expect(() =>
      shortestPath(
        { nodes: ['A', 'B'], edges: [{ from: 'A', to: 'B', distanceKm }] },
        'A',
        'B',
      ),
    ).toThrow(/nonnegative/i);
  },
);

it('rejects duplicate/missing nodes and bounded-budget violations', () => {
  expect(() =>
    shortestPath({ nodes: ['A', 'A'], edges: [] }, 'A', 'A'),
  ).toThrow(/unique/i);
  expect(() =>
    shortestPath(
      {
        nodes: ['A', 'B'],
        edges: [{ from: 'A', to: 'missing', distanceKm: 1 }],
      },
      'A',
      'B',
    ),
  ).toThrow(/node/i);
  expect(() =>
    shortestPath({ nodes: ['A'], edges: [] }, 'A', 'missing'),
  ).toThrow(/node/i);
  expect(() =>
    shortestPath(
      { nodes: Array.from({ length: 1001 }, (_, i) => `N${i}`), edges: [] },
      'N0',
      'N1',
    ),
  ).toThrow(/budget/i);
});

it('supports explicit bidirectional zero-cost edges and deterministic equal-cost choices', () => {
  expect(
    shortestPath(
      {
        nodes: ['A', 'B'],
        edges: [{ from: 'A', to: 'B', distanceKm: 0, bidirectional: true }],
      },
      'B',
      'A',
    ),
  ).toEqual({ nodeIds: ['B', 'A'], distanceKm: 0 });
  expect(
    shortestPath(
      {
        nodes: ['C', 'A', 'B', 'D'],
        edges: [
          { from: 'A', to: 'C', distanceKm: 1 },
          { from: 'A', to: 'B', distanceKm: 1 },
          { from: 'C', to: 'D', distanceKm: 1 },
          { from: 'B', to: 'D', distanceKm: 1 },
        ],
      },
      'A',
      'D',
    ),
  ).toEqual({ nodeIds: ['A', 'B', 'D'], distanceKm: 2 });
});
