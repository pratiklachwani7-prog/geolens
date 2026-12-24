import type { RailwayProvider } from '../../src/features/railway/provider';
import {
  SYNTHETIC_PROVIDER_ID,
  SYNTHETIC_CATALOG_VERSION,
} from '../../src/features/railway/catalog';
/** Local app-owned fictional data only. Caller cancellation never authorizes a remote source. */
export function createSyntheticProvider(
  fetcher: typeof fetch,
  url: string,
): RailwayProvider {
  let cached: unknown[] | null = null,
    pending: Promise<unknown[]> | null = null;
  return {
    id: SYNTHETIC_PROVIDER_ID,
    async load(signal) {
      if (signal.aborted)
        throw new DOMException('Search aborted', 'AbortError');
      if (cached) return cached;
      if (!pending)
        pending = (async () => {
          const response = await fetcher(url, {
            credentials: 'omit',
            signal: AbortSignal.timeout(10000),
          });
          if (!response.ok)
            throw new Error(
              'Synthetic railway data could not load. Retry; geographical places remain available.',
            );
          if (Number(response.headers.get('content-length')) > 2_000_000)
            throw new Error('Synthetic railway data exceeds its2MBbudget.');
          const text = await response.text();
          if (text.length > 2_000_000)
            throw new Error('Synthetic railway data exceeds its2MBbudget.');
          const raw: unknown = JSON.parse(text);
          if (!Array.isArray(raw))
            throw new Error('Invalid synthetic railway catalog.');
          if (
            raw.some(
              (item) =>
                !item ||
                typeof item !== 'object' ||
                item.provenance?.kind !== 'synthetic' ||
                item.provenance?.sourceId !== SYNTHETIC_PROVIDER_ID ||
                item.provenance?.datasetVersion !== SYNTHETIC_CATALOG_VERSION,
            )
          )
            throw new Error(
              'Only the declared app-owned fictional catalog is allowed.',
            );
          cached = raw;
          return raw;
        })().catch((error) => {
          pending = null;
          throw error;
        });
      return pending;
    },
  };
}
export const syntheticProvider = createSyntheticProvider(
  fetch,
  '/tests/fixtures/railway-synthetic.json',
);
