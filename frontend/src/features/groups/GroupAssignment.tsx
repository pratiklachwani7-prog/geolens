import { useState } from 'react';
import type { Workspace } from '../../domain/types';
import { addGroup, addMembers, moveMembers, GROUP_COLORS } from './groups';

export function GroupAssignment({
  workspace,
  selectedIds,
  enabled,
  onEnabled,
  onSelectAll,
  onClear,
  onChange,
}: {
  workspace: Workspace;
  selectedIds: string[];
  enabled: boolean;
  onEnabled: () => void;
  onSelectAll: () => void;
  onClear: () => void;
  onChange: (w: Workspace) => void;
}) {
  const [target, setTarget] = useState(''),
    [name, setName] = useState(''),
    [color, setColor] = useState(
      GROUP_COLORS[(workspace.groups?.length ?? 0) % GROUP_COLORS.length],
    ),
    [status, setStatus] = useState('');
  function apply(move = false) {
    try {
      let next = workspace,
        id = target;
      if (!id) {
        id = crypto.randomUUID();
        next = addGroup(next, name, color, id);
      }
      next = move
        ? moveMembers(next, id, selectedIds)
        : addMembers(next, id, selectedIds);
      onChange(next);
      onClear();
      setStatus('Group membership updated.');
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : 'Group assignment failed.',
      );
    }
  }
  return (
    <details className="appearance">
      <summary>Group selected locations ({selectedIds.length})</summary>
      <div className="appearance-body">
        <button
          className="secondary"
          aria-pressed={enabled}
          onClick={onEnabled}
        >
          {enabled
            ? 'Finish selecting locations'
            : 'Select locations for grouping'}
        </button>
        <button className="secondary" onClick={onSelectAll}>
          Select all locations
        </button>
        <button className="text-button" onClick={onClear}>
          Clear group selection
        </button>
        <label>
          Add to group
          <select value={target} onChange={(e) => setTarget(e.target.value)}>
            <option value="">Create a new group</option>
            {workspace.groups?.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
        {!target && (
          <>
            <label>
              Selected group name
              <input
                value={name}
                maxLength={80}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Selected group color
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
            </label>
          </>
        )}
        <button
          className="secondary"
          disabled={!selectedIds.length || (!target && !name.trim())}
          onClick={() => apply()}
        >
          Add selected to group
        </button>
        <button
          className="secondary"
          disabled={!selectedIds.length || (!target && !name.trim())}
          onClick={() => apply(true)}
        >
          Move selected to group
        </button>
        <p className="hint">
          Add keeps other memberships; Move removes them. Shared places keep one
          geographical record.
        </p>
        {status && <p role="status">{status}</p>}
      </div>
    </details>
  );
}
