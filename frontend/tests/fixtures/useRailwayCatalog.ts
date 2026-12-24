import { useEffect, useState, useCallback } from 'react';
import type { RailwayService } from '../../src/features/railway/railway';
import { loadRailwayServices } from '../../src/features/railway/provider';
import { syntheticProvider } from './syntheticProvider';

export function useRailwayCatalog(enabled: boolean) {
  const [attempt, setAttempt] = useState(0),
    [state, setState] = useState<{
      services: RailwayService[];
      loading: boolean;
      error: string;
    }>({ services: [], loading: false, error: '' });
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    Promise.resolve()
      .then(() => {
        if (controller.signal.aborted) return null;
        setState((old) => ({ ...old, loading: true, error: '' }));
        return loadRailwayServices(syntheticProvider, controller.signal);
      })
      .then((services) => {
        if (services && !controller.signal.aborted)
          setState({ services, loading: false, error: '' });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setState({
            services: [],
            loading: false,
            error:
              error instanceof Error
                ? error.message
                : 'Synthetic railway provider failed.',
          });
      });
    return () => controller.abort();
  }, [enabled, attempt]);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return {
    ...state,
    loading: enabled && state.loading,
    error: enabled ? state.error : '',
    retry,
  };
}
