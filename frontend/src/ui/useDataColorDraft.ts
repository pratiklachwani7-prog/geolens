import { useCallback, useState } from 'react';
import type { Workspace } from '../domain/types';
import { nextDataColor } from '../domain/workspace';

/** Suggestions follow committed entities; explicit draft choices remain owned
 * by the user. Committing a group resets only this draft override. */
export function useDataColorDraft(workspace: Workspace) {
  const [override, setOverride] = useState<string | null>(null);
  const reset = useCallback(() => setOverride(null), []);
  return [
    override ?? nextDataColor(workspace, 'group'),
    setOverride,
    reset,
  ] as const;
}
