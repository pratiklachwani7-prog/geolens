import { useCallback, useMemo, useState } from 'react';
import type { SetStateAction } from 'react';

/** View choices reference live entities; deleting an entity permanently clears
 * its choice, even if Undo later restores the same identifier. This does not
 * own or copy entities/memberships. Adjust before commit, not in a later effect. */
export function useEntitySelection(
  entities: readonly { id: string }[] | undefined,
) {
  const universe = useMemo(
    () => ({
      key: JSON.stringify((entities ?? []).map((entity) => entity.id)),
      ids: new Set((entities ?? []).map((entity) => entity.id)),
    }),
    [entities],
  );
  const [selection, setSelection] = useState({
    universe: universe.key,
    ids: [] as string[],
  });
  const live = selection.ids.filter((id) => universe.ids.has(id));
  if (
    selection.universe !== universe.key ||
    live.length !== selection.ids.length
  ) {
    setSelection({ universe: universe.key, ids: live });
  }
  const update = useCallback(
    (action: SetStateAction<string[]>) => {
      setSelection((previous) => {
        const valid = previous.ids.filter((id) => universe.ids.has(id));
        const next = typeof action === 'function' ? action(valid) : action;
        return {
          universe: universe.key,
          // Creation can batch a new parent entity and its inspector choice in
          // one event. Validate the candidate against that next render, rather
          // than rejecting it against this handler's pre-creation universe.
          ids: [...new Set(next)],
        };
      });
    },
    [universe],
  );
  return [live, update] as const;
}

export function useEntityChoice(
  entities: readonly { id: string }[] | undefined,
) {
  const [ids, setIds] = useEntitySelection(entities);
  const update = useCallback(
    (id: string | null) => setIds(id ? [id] : []),
    [setIds],
  );
  return [ids[0] ?? null, update] as const;
}
