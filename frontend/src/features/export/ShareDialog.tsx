import { useEffect, useRef, useState } from 'react';
import type { Workspace } from '../../domain/types';
import type { RailwayService } from '../railway/railway';
import { exportWorkspace } from '../workspaces/interchange';
import { createShareLink, shareable, ShareTooLarge } from '../share/shareLink';
import { BasemapCaptureError } from './captureMap';
import type { MapCapture } from './captureMap';
import { composeMap, exportFile, fileName, legendItems } from './composeMap';

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Save a picture of the map, or share the map itself as a link or file. */
export default function ShareDialog({
  workspace,
  services,
  capture,
  onUseAtlas,
  onClose,
}: {
  workspace: Workspace;
  services: RailwayService[];
  capture: () => Promise<MapCapture>;
  onUseAtlas: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [task, setTask] = useState<'picture' | 'share'>('picture');
  const [title, setTitle] = useState('');
  const [legend, setLegend] = useState(true);
  const [custom, setCustom] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [blocked, setBlocked] = useState(false);
  const [link, setLink] = useState('');
  const [tooLarge, setTooLarge] = useState(false);
  const customCount = workspace.places.filter((p) => p.custom).length;
  const shared = shareable(workspace, custom);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  async function picture(format: 'png' | 'pdf') {
    setBusy(true);
    setBlocked(false);
    setStatus('Preparing the picture…');
    try {
      const result = composeMap(await capture(), {
        title,
        legend: legend ? legendItems(workspace, services) : [],
        date: new Date().toLocaleDateString(undefined, { dateStyle: 'medium' }),
      });
      const name = fileName(title, format);
      save(await exportFile(result, format, title), name);
      setStatus(`Saved ${name}.`);
    } catch (error) {
      setBlocked(error instanceof BasemapCaptureError);
      setStatus(
        error instanceof BasemapCaptureError
          ? `${error.message} No file was saved. Wait and try again, or switch to the local Atlas, which can always be exported.`
          : `The picture could not be made. ${error instanceof Error ? error.message : ''}`,
      );
    } finally {
      setBusy(false);
    }
  }
  async function makeLink() {
    setTooLarge(false);
    setLink('');
    try {
      const url = await createShareLink(title, shared, location.href);
      setLink(url);
      try {
        await navigator.clipboard.writeText(url);
        setStatus('Link copied. Anyone who has it can see these places.');
      } catch {
        setStatus('Link ready. Select it above and copy it.');
      }
    } catch (error) {
      setTooLarge(error instanceof ShareTooLarge);
      setStatus(
        error instanceof ShareTooLarge
          ? 'This map is too large for a link. Save it as a file and send that.'
          : 'The link could not be made in this browser. Save a file instead.',
      );
    }
  }
  const change = (next: () => void) => {
    next();
    setLink('');
    setStatus('');
  };
  return (
    <dialog
      ref={dialog}
      className="confirm-dialog share-dialog"
      aria-labelledby="share-title"
      onCancel={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape') e.stopPropagation();
      }}
    >
      <header className="section-heading">
        <h2 id="share-title">Export or share</h2>
        <button className="text-button" onClick={onClose}>
          Close
        </button>
      </header>
      <section>
        <div className="entry-tabs" role="group" aria-label="Export type">
          <button
            aria-pressed={task === 'picture'}
            onClick={() => change(() => setTask('picture'))}
          >
            Picture
          </button>
          <button
            aria-pressed={task === 'share'}
            onClick={() => change(() => setTask('share'))}
          >
            Editable map
          </button>
        </div>
        <label>
          Map title (optional)
          <input
            value={title}
            maxLength={80}
            onChange={(e) => change(() => setTitle(e.target.value))}
          />
        </label>
        {task === 'picture' ? (
          <>
            <p className="hint">
              Saves the part of the map you can see now, with its scale and map
              credits.
            </p>
            <label className="check">
              <input
                type="checkbox"
                checked={legend}
                onChange={(e) => setLegend(e.target.checked)}
              />
              List groups and trains
            </label>
            <div className="property-actions">
              <button
                className="primary"
                disabled={busy}
                onClick={() => void picture('png')}
              >
                Save PNG
              </button>
              <button
                className="secondary"
                disabled={busy}
                onClick={() => void picture('pdf')}
              >
                Save PDF
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="hint">
              The link holds {shared.places.length}{' '}
              {shared.places.length === 1 ? 'place' : 'places'} with names and
              exact coordinates. Anyone with the link can open it, and it cannot
              be withdrawn. Nothing is uploaded.
            </p>
            {customCount > 0 && (
              <label className="check">
                <input
                  type="checkbox"
                  checked={custom}
                  onChange={(e) => change(() => setCustom(e.target.checked))}
                />
                Include my {customCount} own{' '}
                {customCount === 1 ? 'pin' : 'pins'} (may show where you are)
              </label>
            )}
            <div className="property-actions">
              <button
                className="primary"
                disabled={
                  !shared.places.length && !shared.railwayLayers?.length
                }
                onClick={() => void makeLink()}
              >
                Copy link
              </button>
              <button
                className="secondary"
                onClick={() => {
                  const name = fileName(title, 'json');
                  save(
                    new Blob([exportWorkspace(shared)], {
                      type: 'application/json',
                    }),
                    name,
                  );
                  setStatus(
                    `Saved ${name}. It can be opened from Maps, Files.`,
                  );
                }}
              >
                Save file
              </button>
            </div>
            {link && !tooLarge && (
              <label>
                Shared map link
                <input
                  readOnly
                  value={link}
                  onFocus={(e) => e.currentTarget.select()}
                />
              </label>
            )}
          </>
        )}
        <p role="status" className={status ? 'share-status' : 'sr-only'}>
          {status}
        </p>
        {blocked && (
          <button
            className="secondary"
            onClick={() => {
              onUseAtlas();
              setBlocked(false);
              setStatus('Atlas is on. You can save the picture now.');
            }}
          >
            Switch to Atlas
          </button>
        )}
      </section>
    </dialog>
  );
}
