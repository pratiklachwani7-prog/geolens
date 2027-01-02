import { useEffect, useRef } from 'react';
import type { Workspace } from '../../domain/types';

/** A shared map opens beside the current one only after the person agrees. */
export function SharedMapDialog({
  name,
  workspace,
  onOpen,
  onCancel,
}: {
  name: string;
  workspace: Workspace;
  onOpen: () => void;
  onCancel: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  const count = (n: number, word: string) =>
    `${n} ${word}${n === 1 ? '' : 's'}`;
  return (
    <dialog
      ref={dialog}
      className="confirm-dialog"
      aria-labelledby="shared-map-title"
      aria-describedby="shared-map-description"
      onCancel={onCancel}
    >
      <h2 id="shared-map-title">Open “{name}”?</h2>
      <p id="shared-map-description">
        This shared map has {count(workspace.places.length, 'place')},{' '}
        {count(workspace.groups?.length ?? 0, 'group')} and{' '}
        {count(workspace.railwayLayers?.length ?? 0, 'train')}. It opens as a
        new map. Your current map is saved first.
      </p>
      <div>
        <button className="secondary" onClick={onCancel}>
          Not now
        </button>
        <button className="primary" autoFocus onClick={onOpen}>
          Open shared map
        </button>
      </div>
    </dialog>
  );
}
