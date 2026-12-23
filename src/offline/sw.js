/**
 * THE OFFLINE HELPER (service worker, website only; the App Store app has every file inside).
 * The browser runs this beside the game. The first time, it saves every file of the game, and
 * from then on the game opens from those saved copies, also without internet.
 *
 * Why our own file: the standard helper saves the 2000+ files one after another. On slow Wi-Fi
 * that takes longer than browsers allow (about 5 minutes), and then nothing works offline.
 * This one saves several at once, and skips what an earlier, cut-off try already saved.
 * (keepSaving.ts starts a new try when one was cut off.)
 */
import { cleanupOutdatedCaches, PrecacheController, PrecacheRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';

/** How many files to save at the same time. */
const AT_ONCE = 8;

// (The build puts the list of all the game's files here.)
const files = new PrecacheController();
files.addToCacheList(self.__WB_MANIFEST);

async function saveSeveralAtOnce() {
  const cache = await caches.open(files.strategy.cacheName);
  const saved = new Set((await cache.keys()).map((request) => request.url));
  const missing = [...files.getURLsToCacheKeys()].filter(([, savedAs]) => !saved.has(savedAs));
  const saveNext = async () => {
    for (let file = missing.shift(); file; file = missing.shift()) {
      const [url, savedAs] = file;
      try {
        // Files without a fingerprint in their name (index.html) must come fresh from the website.
        const answer = await fetch(url, { credentials: 'same-origin', cache: url === savedAs ? 'default' : 'reload' });
        if (answer.ok && !answer.redirected) await cache.put(savedAs, answer);
      } catch {
        // Skip it: the standard step below tries it once more, and decides if saving worked.
      }
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, saveNext));
}

self.addEventListener('install', (event) => {
  // The standard step comes last: it checks that every file is there, and gets any that isn't.
  event.waitUntil(saveSeveralAtOnce().then(() => files.install(event)));
});
self.addEventListener('activate', (event) => event.waitUntil(files.activate(event)));
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

cleanupOutdatedCaches();
registerRoute(new PrecacheRoute(files));
registerRoute(new NavigationRoute(files.createHandlerBoundToURL('index.html')));
