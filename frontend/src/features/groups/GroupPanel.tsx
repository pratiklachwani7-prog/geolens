import { useState } from 'react';
import type {
  Workspace,
  WorkspaceGroup,
  Place,
  Mode,
} from '../../domain/types';
import {
  addGroup,
  assignGroup,
  removeGroup,
  updateGroup,
  groupPoints,
  duplicateGroup,
  reorderMember,
  removeMembers,
  recoverGroup,
  GROUP_COLORS,
} from './groups';
import type { GroupStyle } from './groups';
import { groupSummary } from './comparison';
import { GroupComparison } from './GroupComparison';

export function GroupPanel({
  workspace,
  onChange,
  onSelectGroup,
}: {
  workspace: Workspace;
  onChange: (workspace: Workspace) => void;
  onSelectGroup?: (id: string) => void;
}) {
  const [name, setName] = useState(''),
    [color, setColor] = useState(
      GROUP_COLORS[(workspace.groups?.length ?? 0) % GROUP_COLORS.length],
    ),
    [status, setStatus] = useState(''),
    [selected, setSelected] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const selectedPlace = workspace.places.find(
    (p) => p.id === workspace.selectedId,
  );
  function change(operation: () => Workspace) {
    try {
      onChange(operation());
      setStatus('');
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : 'Group change failed.',
      );
    }
  }
  return (
    <details className="appearance group-controls">
      <summary>Location groups</summary>
      <div className="appearance-body">
        <button
          className="secondary"
          disabled={(workspace.groups?.length ?? 0) < 2}
          onClick={(e) => {
            const comparison = e.currentTarget
              .closest('.group-controls')
              ?.querySelector<HTMLDetailsElement>('[data-group-comparison]');
            if (comparison) {
              comparison.open = true;
              comparison.scrollIntoView({ block: 'start' });
              comparison.querySelector('summary')?.focus();
            }
          }}
        >
          Compare groups
        </button>
        <p className="hint">
          Groups have independent geometry. Additive memberships can share a
          place; the single-place selector moves it. Hidden groups stay saved;
          removing a group keeps its places.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const id = crypto.randomUUID();
            change(() => addGroup(workspace, name, color, id));
            setSelected(id);
            setColor(
              GROUP_COLORS[
                ((workspace.groups?.length ?? 0) + 1) % GROUP_COLORS.length
              ],
            );
            if (name.trim()) setName('');
          }}
        >
          <label>
            New group name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
            />
          </label>
          <label>
            New group color
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
          </label>
          <button
            className="secondary wide"
            type="submit"
            disabled={!name.trim()}
          >
            Create group
          </button>
        </form>
        {selectedPlace && (
          <label>
            Group for selected place: {selectedPlace.name}
            <select
              aria-label="Group for selected place"
              value={selectedPlace.groupId ?? ''}
              onChange={(e) =>
                change(() =>
                  assignGroup(
                    workspace,
                    selectedPlace.id,
                    e.target.value || null,
                  ),
                )
              }
            >
              <option value="">Ungrouped</option>
              {workspace.groups?.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <ul className="results">
          {workspace.groups?.map((group) => (
            <GroupRow
              key={`${group.id}:${group.name}`}
              group={{ ...group, mode: group.mode ?? workspace.settings.mode }}
              selected={(selected ?? workspace.groups?.[0]?.id) === group.id}
              count={groupPoints(workspace, group.id).length}
              onUpdate={(changes) =>
                change(() => updateGroup(workspace, group.id, changes))
              }
              onRemove={() => setPendingDelete(group.id)}
              points={groupPoints(workspace, group.id)}
              onDuplicate={() =>
                change(() => duplicateGroup(workspace, group.id))
              }
              onMove={(id, delta) =>
                change(() => reorderMember(workspace, group.id, id, delta))
              }
              onRemoveMember={(id) =>
                change(() => removeMembers(workspace, group.id, [id]))
              }
              onFit={() => onSelectGroup?.(group.id)}
              onSelect={() => {
                setSelected(group.id);
                onSelectGroup?.(group.id);
              }}
            />
          ))}
        </ul>
        {pendingDelete && (
          <div role="group" aria-label="Confirm group removal">
            <p>
              Remove this group? Its places remain. The last removed group can
              be recovered.
            </p>
            <button
              className="secondary"
              onClick={() => setPendingDelete(null)}
            >
              Keep group
            </button>
            <button
              className="secondary"
              onClick={() => {
                change(() => removeGroup(workspace, pendingDelete));
                setPendingDelete(null);
              }}
            >
              Confirm group removal
            </button>
          </div>
        )}
        {workspace.groupRecovery && (
          <button
            className="secondary"
            onClick={() => change(() => recoverGroup(workspace))}
          >
            Recover removed group
          </button>
        )}
        <GroupComparison workspace={workspace} />
        {status && (
          <p role="status" className="form-error">
            {status}
          </p>
        )}
      </div>
    </details>
  );
}
function GroupRow({
  group,
  selected,
  count,
  onUpdate,
  onRemove,
  onSelect,
  points,
  onDuplicate,
  onMove,
  onRemoveMember,
  onFit,
}: {
  group: WorkspaceGroup;
  selected: boolean;
  count: number;
  onUpdate: (changes: GroupStyle) => void;
  onRemove: () => void;
  onSelect: () => void;
  points: Place[];
  onDuplicate: () => void;
  onMove: (id: string, delta: number) => void;
  onRemoveMember: (id: string) => void;
  onFit: () => void;
}) {
  const [name, setName] = useState(group.name);
  const [memberPage, setMemberPage] = useState(0),
    [metricsOpen, setMetricsOpen] = useState(false);
  const page = Math.min(
    memberPage,
    Math.max(0, Math.ceil(points.length / 100) - 1),
  );
  return (
    <li>
      <label className="check">
        <input
          type="checkbox"
          checked={group.visible}
          onChange={(e) => onUpdate({ visible: e.target.checked })}
        />
        <span
          className="group-swatch"
          style={{ backgroundColor: group.color }}
          aria-hidden="true"
        />
        {group.name} · {count} places
      </label>
      {selected && (
        <>
          <label>
            Rename {group.name}
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
            />
          </label>
          <label>
            Mode for {group.name}
            <select
              value={group.mode ?? 'markers'}
              onChange={(e) => onUpdate({ mode: e.target.value as Mode })}
            >
              {[
                ['markers', 'Markers only'],
                ['path', 'Connected path'],
                ['shape', 'Closed shape'],
                ['all', 'All-to-all'],
                ['hull', 'Convex hull'],
              ].map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Line style for {group.name}
            <select
              value={group.lineStyle ?? 'solid'}
              onChange={(e) =>
                onUpdate({ lineStyle: e.target.value as 'solid' | 'dashed' })
              }
            >
              <option value="solid">Solid</option>
              <option value="dashed">Dashed</option>
            </select>
          </label>
          <label>
            Line width for {group.name}
            <input
              type="number"
              min="1"
              max="8"
              value={group.lineWidth ?? 3}
              onChange={(e) => onUpdate({ lineWidth: Number(e.target.value) })}
            />
          </label>
          <label>
            Fill opacity for {group.name}
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={group.fillOpacity ?? 0.18}
              onChange={(e) =>
                onUpdate({ fillOpacity: Number(e.target.value) })
              }
            />
          </label>
          <button className="secondary" onClick={onFit}>
            Fit group {group.name}
          </button>
          <button className="secondary" onClick={onDuplicate}>
            Duplicate group {group.name}
          </button>
          <details onToggle={(e) => setMetricsOpen(e.currentTarget.open)}>
            <summary>{group.name} ordered members and measurements</summary>
            {metricsOpen && (
              <GroupMetrics points={points} mode={group.mode ?? 'markers'} />
            )}
            <ol>
              {points.slice(page * 100, page * 100 + 100).map((p, i) => (
                <li key={p.id}>
                  {p.name}
                  <button
                    className="text-button"
                    disabled={page * 100 + i === 0}
                    aria-label={`Move ${p.name} up in ${group.name}`}
                    onClick={() => onMove(p.id, -1)}
                  >
                    ↑
                  </button>
                  <button
                    className="text-button"
                    disabled={page * 100 + i === points.length - 1}
                    aria-label={`Move ${p.name} down in ${group.name}`}
                    onClick={() => onMove(p.id, 1)}
                  >
                    ↓
                  </button>
                  <button
                    className="text-button"
                    onClick={() => onRemoveMember(p.id)}
                  >
                    Remove {p.name} from {group.name}
                  </button>
                </li>
              ))}
            </ol>
            {points.length > 100 && (
              <p>
                Page {page + 1} of {Math.ceil(points.length / 100)}.{' '}
                <button
                  onClick={() => setMemberPage((n) => Math.max(0, n - 1))}
                >
                  Previous members
                </button>
                <button
                  disabled={(page + 1) * 100 >= points.length}
                  onClick={() => setMemberPage((n) => n + 1)}
                >
                  Next members
                </button>
              </p>
            )}
          </details>
          <button className="secondary" onClick={() => onUpdate({ name })}>
            Rename group
          </button>
          <label>
            Color for {group.name}
            <input
              type="color"
              value={group.color}
              onChange={(e) => onUpdate({ color: e.target.value })}
            />
          </label>
        </>
      )}
      <button className="secondary" aria-pressed={selected} onClick={onSelect}>
        Select group {group.name}
      </button>
      <button className="text-button" onClick={onRemove}>
        Ungroup & remove {group.name}
      </button>
    </li>
  );
}

function GroupMetrics({ points, mode }: { points: Place[]; mode: Mode }) {
  const m = groupSummary(points, mode);
  return (
    <p>
      Places: {m.count}; path: {m.pathKm.toFixed(3)} km; closed-order perimeter:{' '}
      {m.perimeterKm?.toFixed(3) ?? 'unavailable'} km; hull perimeter:{' '}
      {m.hullPerimeterKm.toFixed(3)} km; area:{' '}
      {m.area.areaKm2?.toFixed(3) ?? 'unavailable'} km²; hull area:{' '}
      {m.hullArea.areaKm2?.toFixed(3) ?? 'unavailable'} km². {m.area.reason}{' '}
      {m.warning} Center:{' '}
      {m.extent
        ? `${m.extent.center.lat.toFixed(4)}, ${m.extent.center.lon.toFixed(4)}`
        : 'unavailable'}{' '}
      (extent midpoint). Extent west/south/east/north:{' '}
      {m.extent?.bounds.map((n) => n.toFixed(4)).join(', ') ?? 'unavailable'}.
    </p>
  );
}
