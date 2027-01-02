import { newId } from '../../domain/webCrypto';
import { useState } from 'react';
import { useEntityChoice } from '../../ui/useEntitySelection';
import type { Mode, Workspace } from '../../domain/types';
import { useDataColorDraft } from '../../ui/useDataColorDraft';
import {
  addGroup,
  addMembers,
  moveMembers,
  updateGroup,
  GROUP_COLORS,
} from './groups';

export function GroupAssignment({
  workspace,
  selectedIds,
  enabled,
  onEnabled,
  onSelectAll,
  onClear,
  onChange,
  onNotice,
}: {
  workspace: Workspace;
  selectedIds: string[];
  enabled: boolean;
  onEnabled: () => void;
  onSelectAll: () => void;
  onClear: () => void;
  onChange: (w: Workspace) => void;
  onNotice: (message: string) => void;
}) {
  const [targetChoice, setTargetChoice] = useEntityChoice(workspace.groups);
  const target = targetChoice ?? '';
  const setTarget = (id: string) => setTargetChoice(id || null);
  const [name, setName] = useState('');
  const [color, setColor, resetColor] = useDataColorDraft(workspace);
  const [mode, setMode] = useState<Mode | null>(null),
    [open, setOpen] = useState(false),
    [status, setStatus] = useState('');
  const suggestedMode: Mode =
    selectedIds.length >= 3
      ? 'shape'
      : selectedIds.length === 2
        ? 'path'
        : 'markers';
  function apply(move = false) {
    try {
      let next = workspace,
        id = target;
      if (!id) {
        id = newId();
        next = updateGroup(addGroup(next, name, color, id), id, {
          mode: mode ?? suggestedMode,
        });
      }
      next = move
        ? moveMembers(next, id, selectedIds)
        : addMembers(next, id, selectedIds);
      onChange(next);
      onClear();
      setOpen(false);
      setName('');
      setTarget('');
      setMode(null);
      resetColor();
      setStatus('');
      onNotice('Group membership updated.');
      onEnabled();
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : 'Group assignment failed.',
      );
    }
  }
  return (
    <section
      className={`group-selection${enabled ? (open && selectedIds.length ? '' : ' selecting') : ' compact'}`}
      aria-label="Group places"
    >
      <div className="selection-toolbar">
        <button
          className="secondary"
          aria-pressed={enabled}
          aria-label={
            enabled
              ? 'Cancel selecting locations'
              : 'Select locations for grouping'
          }
          onClick={() => {
            setOpen(false);
            onClear();
            onEnabled();
          }}
        >
          {enabled ? 'Cancel' : 'Select'}
        </button>
        {enabled && (
          <>
            <button className="text-button" onClick={onSelectAll}>
              Select all locations
            </button>
            <strong className="selection-count" role="status">
              {selectedIds.length} selected
            </strong>
            <button
              className="text-button"
              disabled={!selectedIds.length}
              onClick={onClear}
            >
              Clear group selection
            </button>
            {!!selectedIds.length && (
              <div className="selection-actions">
                <button
                  className="primary"
                  disabled={!selectedIds.length}
                  onClick={() => {
                    setTarget('');
                    setOpen(true);
                  }}
                >
                  Create group
                </button>
                {!!workspace.groups?.length && (
                  <button
                    className="secondary"
                    disabled={!selectedIds.length}
                    onClick={() => {
                      setTarget(workspace.groups![0].id);
                      setOpen(true);
                    }}
                  >
                    Add to group
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
      {enabled && !!selectedIds.length && open && (
        <form
          className="group-selection-form"
          onSubmit={(e) => {
            e.preventDefault();
            apply();
          }}
        >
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
                Group name
                <input
                  aria-label="Selected group name"
                  value={name}
                  maxLength={80}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                />
              </label>
              <label>
                Group color
                <input
                  type="color"
                  aria-label="Selected group color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                />
              </label>
              <div
                className="group-color-presets"
                role="group"
                aria-label="Group color presets"
              >
                {GROUP_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Use group color ${c}`}
                    aria-pressed={color === c}
                    style={{ backgroundColor: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
              <label>
                How to join them
                <select
                  value={mode ?? suggestedMode}
                  onChange={(e) => setMode(e.target.value as Mode)}
                >
                  <option value="markers">Points</option>
                  <option value="path">Connected path</option>
                  <option value="shape">Closed shape</option>
                  <option value="hull">Outline around all</option>
                  <option value="all">
                    Every pair joined · up to 50 places
                  </option>
                </select>
              </label>
            </>
          )}
          <div className="property-actions">
            <button
              className="primary"
              type="submit"
              disabled={!selectedIds.length || (!target && !name.trim())}
            >
              {target
                ? 'Add selected to group'
                : `Create group with ${selectedIds.length} places`}
            </button>
            <button
              className="text-button"
              type="button"
              onClick={() => setOpen(false)}
            >
              Cancel grouping
            </button>
          </div>
          <details>
            <summary>Move instead of sharing</summary>
            <p className="hint">
              Add keeps other memberships. Move removes them; every place still
              has one geographical record.
            </p>
            <button
              className="secondary"
              type="button"
              disabled={!selectedIds.length || (!target && !name.trim())}
              onClick={() => apply(true)}
            >
              Move selected to group
            </button>
          </details>
        </form>
      )}
      {status && (
        <p className="search-status" role="status">
          {status}
        </p>
      )}
    </section>
  );
}
