import { useEffect, useRef, useState } from 'react';
import { useEntitySelection } from '../../ui/useEntitySelection';
import type { Workspace } from '../../domain/types';
import { groupPoints } from './groups';
import {
  compareGroups,
  groupExtent,
  overlapGroups,
  COMPARISON_PAIR_BUDGET,
} from './comparison';
import { hull } from '../../domain/spatial';

export function GroupComparison({ workspace }: { workspace: Workspace }) {
  const heading = useRef<HTMLElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  const [ids, setIds] = useEntitySelection(workspace.groups);
  const [result, setResult] = useState<{ stamp: string; text: string } | null>(
      null,
    ),
    [busy, setBusy] = useState(false);
  const selected = (workspace.groups ?? []).filter((g) => ids.includes(g.id));
  const stamp = JSON.stringify(
    selected.map((g) => [
      g.id,
      g.name,
      g.mode,
      groupPoints(workspace, g.id).map((p) => [p.id, p.name, p.lat, p.lon]),
    ]),
  );
  async function calculate() {
    setBusy(true);
    try {
      if (selected.length < 2 || selected.length > 10)
        throw new Error('Select2–10groups for one bounded comparison.');
      const points = selected.map((g) => groupPoints(workspace, g.id));
      let budget = 0;
      const rows: string[] = [];
      for (let i = 0; i < selected.length; i++)
        for (let j = i + 1; j < selected.length; j++)
          budget += points[i].length * points[j].length;
      if (budget > COMPARISON_PAIR_BUDGET)
        throw new Error('Combined cross-group pair budget exceeded (250,000).');
      for (let i = 0; i < selected.length; i++)
        for (let j = i + 1; j < selected.length; j++) {
          const pair = compareGroups(points[i], points[j]);
          const polygon = (k: number) =>
            selected[k].mode === 'hull' ? hull(points[k]) : points[k];
          const overlap =
            ['shape', 'hull'].includes(selected[i].mode ?? '') &&
            ['shape', 'hull'].includes(selected[j].mode ?? '')
              ? await overlapGroups(polygon(i), polygon(j))
              : {
                  intersectionKm2: null,
                  unionKm2: null,
                  reason: 'Overlap needs closed shape/hull modes.',
                };
          const closest = pair.closest
            ? `${points[i][pair.closest.indices[0]].name} / ${points[j][pair.closest.indices[1]].name}`
            : 'unavailable';
          const farthest = pair.farthest
            ? `${points[i][pair.farthest.indices[0]].name} / ${points[j][pair.farthest.indices[1]].name}`
            : 'unavailable';
          rows.push(
            `${selected[i].name} ↔ ${selected[j].name}: center ${pair.centerDistanceKm?.toFixed(3) ?? 'unavailable'} km; closest ${pair.closest?.km.toFixed(3) ?? 'unavailable'} km (${closest}); farthest ${pair.farthest?.km.toFixed(3) ?? 'unavailable'} km (${farthest}); projected intersection ${overlap.intersectionKm2?.toFixed(3) ?? 'unavailable'} km²; projected union ${overlap.unionKm2?.toFixed(3) ?? 'unavailable'} km². ${overlap.reason ?? ''}`,
          );
        }
      const extent = groupExtent(points.flat());
      rows.push(
        `Combined extent west/south/east/north: ${extent?.bounds.map((n) => n.toFixed(4)).join(', ') ?? 'unavailable'}.`,
      );
      setResult({ stamp, text: rows.join('\n') });
    } catch (error) {
      setResult({
        stamp,
        text: error instanceof Error ? error.message : 'Comparison failed.',
      });
    } finally {
      setBusy(false);
    }
  }
  return (
    <details data-group-comparison open>
      <summary ref={heading}>Advanced group comparison</summary>
      <p className="hint">
        Extent-midpoint centers and spherical distances; polygon overlap/union
        use a bounded regional equal-area straight-edge approximation, not
        surveying. Recalculate after edits.
      </p>
      {workspace.groups?.map((g) => (
        <label className="check" key={g.id}>
          <input
            type="checkbox"
            checked={ids.includes(g.id)}
            onChange={(e) =>
              setIds((old) =>
                e.target.checked
                  ? [...old, g.id]
                  : old.filter((id) => id !== g.id),
              )
            }
          />
          Compare group {g.name}
        </label>
      ))}
      <button
        className="secondary"
        disabled={busy || selected.length < 2}
        onClick={() => void calculate()}
      >
        {busy ? 'Comparing groups…' : 'Compare selected groups'}
      </button>
      {result && (
        <pre className="comparison-result" role="status">
          {result.stamp === stamp
            ? result.text
            : 'Group geometry changed. Recalculate comparison.'}
        </pre>
      )}
    </details>
  );
}
