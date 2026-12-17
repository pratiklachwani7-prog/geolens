/** Call only in production. No reload, storage mutation or forced update activation. */
export async function registerPwa(
  onUpdateReady?: (registration: ServiceWorkerRegistration) => void,
): Promise<ServiceWorkerRegistration | undefined> {
  if (
    !import.meta.env.PROD ||
    !window.isSecureContext ||
    !('serviceWorker' in navigator)
  )
    return undefined;
  try {
    const base = new URL(import.meta.env.BASE_URL, window.location.href);
    const registration = await navigator.serviceWorker.register(
      new URL('sw.js', base),
      {
        scope: base.pathname,
        updateViaCache: 'none',
      },
    );
    if (registration.waiting) onUpdateReady?.(registration);
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller)
          onUpdateReady?.(registration);
      });
    });
    return registration;
  } catch {
    // Installation is optional; the ordinary online application remains usable.
    return undefined;
  }
}
