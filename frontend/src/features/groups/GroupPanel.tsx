import { useState } from 'react';
import type { Workspace, WorkspaceGroup } from '../../domain/types';
import { addGroup, assignGroup, removeGroup, updateGroup } from './groups';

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
    [color, setColor] = useState('#147d70'),
    [status, setStatus] = useState(''),
    [selected, setSelected] = useState<string | null>(null);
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
    <details className="appearance">
      <summary>Location groups</summary>
      <div className="appearance-body">
        <p className="hint">
          Each place can belong to one group. Hidden groups stay saved; removing
          a group keeps its places.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            change(() => addGroup(workspace, name, color));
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
              group={group}
              selected={selected === group.id}
              count={
                workspace.places.filter((p) => p.groupId === group.id).length
              }
              onUpdate={(changes) =>
                change(() => updateGroup(workspace, group.id, changes))
              }
              onRemove={() => change(() => removeGroup(workspace, group.id))}
              onSelect={() => {
                setSelected(group.id);
                onSelectGroup?.(group.id);
              }}
            />
          ))}
        </ul>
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
}: {
  group: WorkspaceGroup;
  selected: boolean;
  count: number;
  onUpdate: (
    changes: Partial<Pick<WorkspaceGroup, 'name' | 'color' | 'visible'>>,
  ) => void;
  onRemove: () => void;
  onSelect: () => void;
}) {
  const [name, setName] = useState(group.name);
  return (
    <li>
      <label className="check">
        <input
          type="checkbox"
          checked={group.visible}
          onChange={(e) => onUpdate({ visible: e.target.checked })}
        />
        {group.name} · {count} places
      </label>
      <label>
        Rename {group.name}
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
        />
      </label>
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
      <button className="secondary" aria-pressed={selected} onClick={onSelect}>
        Select group {group.name}
      </button>
      <button className="text-button" onClick={onRemove}>
        Ungroup & remove {group.name}
      </button>
    </li>
  );
}
