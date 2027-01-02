import { useState } from 'react';
import type { Workspace } from '../../domain/types';
import type { WorkspaceLibrary } from '../workspaces/library';
import {
  saveGroup,
  addSavedGroup,
  saveActive,
  renameSavedGroup,
  duplicateSavedGroup,
  deleteSavedGroup,
  recoverSavedGroup,
} from '../workspaces/library';

export function SavedGroups({
  workspace,
  library,
  onApply,
}: {
  workspace: Workspace;
  library: WorkspaceLibrary;
  onApply: (
    operation: (lib: WorkspaceLibrary) => WorkspaceLibrary,
    open?: boolean,
  ) => void;
}) {
  const [groupId, setGroupId] = useState(''),
    [savedId, setSavedId] = useState(''),
    [name, setName] = useState<string | null>(null),
    [color, setColor] = useState<string | null>(null),
    [pending, setPending] = useState<'open' | 'delete' | null>(null);
  const currentGroup =
    workspace.groups?.find((g) => g.id === groupId) ?? workspace.groups?.[0];
  const saved =
    library.savedGroups?.find((g) => g.id === savedId) ??
    library.savedGroups?.[0];
  function load(replace = false) {
    if (!saved) return;
    onApply((lib) => {
      const next = replace ? saved.workspace : addSavedGroup(workspace, saved);
      return saveActive(saveActive(lib, workspace), next);
    }, true);
    setPending(null);
  }
  return (
    <details>
      <summary>Reusable saved groups</summary>
      <p className="hint">
        Saved groups are detached snapshots. Adding reuses matching coordinates;
        editing a copy does not change the saved original. Saved maps above are
        collections of all groups and layers.
      </p>
      <label>
        Current group to save
        <select
          value={currentGroup?.id ?? ''}
          onChange={(e) => setGroupId(e.target.value)}
        >
          <option value="" disabled>
            Select group
          </option>
          {workspace.groups?.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>
      <button
        className="secondary"
        disabled={!currentGroup}
        onClick={() =>
          currentGroup &&
          onApply((lib) => saveGroup(lib, workspace, currentGroup.id))
        }
      >
        Save individual group
      </button>
      <label>
        Saved group
        <select
          value={saved?.id ?? ''}
          onChange={(e) => {
            setSavedId(e.target.value);
            setName(null);
            setColor(null);
            setPending(null);
          }}
        >
          <option value="" disabled>
            Select saved group
          </option>
          {library.savedGroups?.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>
      {saved && (
        <>
          <label>
            Saved group name
            <input
              value={name ?? saved.name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Saved group color
            <input
              type="color"
              value={color ?? saved.workspace.groups![0].color}
              onChange={(e) => setColor(e.target.value)}
            />
          </label>
          <button className="secondary" onClick={() => load()}>
            Add saved group to this map
          </button>
          <button className="secondary" onClick={() => setPending('open')}>
            Open saved group
          </button>
          <button
            className="secondary"
            onClick={() =>
              onApply((lib) =>
                renameSavedGroup(
                  lib,
                  saved.id,
                  name ?? saved.name,
                  color ?? saved.workspace.groups![0].color,
                ),
              )
            }
          >
            Update saved group
          </button>
          <button
            className="secondary"
            onClick={() => onApply((lib) => duplicateSavedGroup(lib, saved.id))}
          >
            Duplicate saved group
          </button>
          <button className="text-button" onClick={() => setPending('delete')}>
            Delete saved group
          </button>
        </>
      )}
      {pending && saved && (
        <div role="group" aria-label="Confirm saved group action">
          <p>
            {pending === 'open'
              ? 'Open this saved group as the current map? Your map as it is now stays available as the previous save.'
              : 'Remove this saved group? Your maps stay unchanged, and the last removed group can be recovered.'}
          </p>
          <button className="secondary" onClick={() => setPending(null)}>
            Cancel saved group action
          </button>
          <button
            className="secondary"
            onClick={() => {
              if (pending === 'open') load(true);
              else {
                onApply((lib) => deleteSavedGroup(lib, saved.id));
                setPending(null);
                setName(null);
                setColor(null);
              }
            }}
          >
            Confirm saved group action
          </button>
        </div>
      )}
      {library.deletedGroup && (
        <button
          className="secondary"
          onClick={() => onApply(recoverSavedGroup)}
        >
          Recover deleted saved group
        </button>
      )}
    </details>
  );
}
