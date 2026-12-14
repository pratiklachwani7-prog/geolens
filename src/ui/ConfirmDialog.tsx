import { useEffect, useRef } from 'react';

export function ConfirmDialog({
  action,
  onCancel,
  onConfirm,
}: {
  action: 'clear' | 'reset';
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="confirm-dialog"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-description"
      onCancel={onCancel}
    >
      <h2 id="confirm-title">
        {action === 'clear' ? 'Clear your places?' : 'Reset this workspace?'}
      </h2>
      <p id="confirm-description">
        {action === 'clear'
          ? 'All selected locations will be removed from this device.'
          : 'Locations, map view and visualization settings will return to their defaults.'}
      </p>
      <div>
        <button className="secondary" autoFocus onClick={onCancel}>
          Keep workspace
        </button>
        <button className="primary" onClick={onConfirm}>
          Confirm {action}
        </button>
      </div>
    </dialog>
  );
}
