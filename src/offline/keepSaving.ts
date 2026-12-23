/**
 * Saving the game for offline use can be cut off (slow Wi-Fi, or the browser stops it after about
 * 5 minutes). The files saved so far stay, so this simply starts it again until it is all there.
 * It happens in the background; the child just keeps playing.
 */
const WAIT_MS = 5000;
const MAX_TRIES = 20;

export function keepSaving(address: string, registration: ServiceWorkerRegistration, onReady: () => void): void {
  let tries = 0;
  const watched = new WeakSet<ServiceWorker>();

  const again = (): void => {
    if (++tries > MAX_TRIES) return; // (opening the game again starts over)
    setTimeout(() => {
      // Registering again starts a new try, also when the first one ever was cut off.
      navigator.serviceWorker.register(address, { scope: registration.scope })
        .then(async (r) => {
          watch(r);
          if (r.active && !r.installing && !r.waiting) await r.update();
        })
        .catch(again);
    }, WAIT_MS * Math.min(tries, 6));
  };

  const watch = (r: ServiceWorkerRegistration): void => {
    follow(r.installing);
    r.addEventListener('updatefound', () => follow(r.installing));
  };

  const follow = (worker: ServiceWorker | null): void => {
    if (!worker || watched.has(worker)) return;
    watched.add(worker);
    let complete = false;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed') complete = true;
      if (worker.state === 'activated') onReady();
      // "redundant" before "installed" = it was cut off.
      if (worker.state === 'redundant' && !complete) again();
    });
  };

  watch(registration);
}
