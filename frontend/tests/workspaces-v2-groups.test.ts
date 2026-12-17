import { expect, it } from 'vitest';
import type { Workspace } from '../src/domain/types';
import {
  initialWorkspace,
  restoreWorkspace,
  transition,
} from '../src/domain/workspace';
import {
  addGroup,
  assignGroup,
  removeGroup,
  updateGroup,
  visiblePlaces,
} from '../src/features/groups/groups';

it('groups hide only assigned points, persist safely and removal unassigns rather than deletes', () => {
  const p = {
    id: 'a',
    name: 'Alpha',
    lat: 20,
    lon: 70,
    kind: 'city',
    admin: '',
    countryCode: 'IN',
    custom: false,
    sequence: 0,
  };
  let workspace: Workspace = {
    ...initialWorkspace(),
    places: [p, { ...p, id: 'b', lon: 71 }],
  };
  workspace = addGroup(workspace, 'Gujarat', '#147d70', 'group-a');
  workspace = assignGroup(workspace, 'a', 'group-a');
  workspace = updateGroup(workspace, 'group-a', {
    visible: false,
    name: 'Hidden cities',
  });
  expect(visiblePlaces(workspace).map((p) => p.id)).toEqual(['b']);
  const restored = restoreWorkspace(JSON.stringify(workspace));
  expect(restored.warning).toBe('');
  expect(restored.workspace).toEqual(workspace);
  workspace = removeGroup(workspace, 'group-a');
  expect(workspace.places).toHaveLength(2);
  expect(workspace.places[0].groupId).toBeUndefined();
  expect(visiblePlaces(workspace)).toHaveLength(2);
  expect(
    transition(initialWorkspace(), { type: 'replace', workspace }).places,
  ).toHaveLength(2);
});

it('preserves validated exploration while rejecting hostile optional metadata', () => {
  const workspace = {
    ...initialWorkspace(),
    exploration: {
      boundaryIds: ['IN-GJ'],
      boundaryStyle: {
        fillColor: '#147d70',
        outlineColor: '#123d35',
        opacity: 0.3,
        weight: 2,
      },
      radius: { centerId: null, km: 25, visible: true, color: '#147d70' },
    },
  };
  expect(restoreWorkspace(JSON.stringify(workspace)).workspace).toEqual(
    workspace,
  );
  expect(
    restoreWorkspace(
      JSON.stringify({
        ...workspace,
        exploration: {
          ...workspace.exploration,
          boundaryStyle: {
            ...workspace.exploration.boundaryStyle,
            fillColor: 'url(evil)',
          },
        },
      }),
    ).warning,
  ).not.toBe('');
});
