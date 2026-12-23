import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Content-Security-Policy for the built game.
 * It tells the browser: only load files from this app itself, never talk to
 * any other server. That backs up our "no network, no tracking" promise.
 * (Only added to production builds; the dev server needs looser rules for
 * live-reload.)
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' data: blob:",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

function cspPlugin(): Plugin {
  return {
    name: 'kids-kitchen-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<!--CSP-->',
        `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
      );
    },
  };
}

/**
 * Two kinds of build from the same code:
 *  - `npm run build`      → the WEBSITE (GitHub Pages), with a service worker for offline play.
 *  - `npm run build:app`  → the APP for the App Store (Capacitor). Everything is already inside
 *    the app, so it needs no service worker (iPad apps can't use one anyway).
 */
export default defineConfig(({ mode }) => ({
  // Relative paths so the same build works on GitHub Pages (a sub-folder),
  // on a local server, and later inside the Capacitor native app.
  base: './',
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
  build: {
    target: 'es2020',
    assetsInlineLimit: 0, // keep every asset as a real file so it is precached and swappable
    chunkSizeWarningLimit: 2000, // Phaser alone is ~1.3 MB; that's expected
  },
  plugins: [
    cspPlugin(),
    VitePWA({
      disable: mode === 'app',
      // 'prompt' = a new version waits until the app is fully closed and
      // reopened. It never reloads the page in the middle of a child's game.
      registerType: 'prompt',
      injectRegister: false,
      // Our own offline helper: it saves several files at once (see the file).
      strategies: 'injectManifest',
      srcDir: 'src/offline',
      filename: 'sw.js',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: "Theo's Game",
        short_name: "Theo's Game",
        description: 'A gentle play-and-make game for little hands.',
        start_url: './',
        scope: './',
        display: 'fullscreen',
        orientation: 'landscape',
        background_color: '#ffd9a8',
        theme_color: '#ffd9a8',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: {
        rollupFormat: 'iife',
        // Precache EVERYTHING the game uses, so it runs in airplane mode.
        // (glb = the finished 3D models)
        globPatterns: ['**/*.{js,css,html,svg,png,webp,jpg,json,mp3,m4a,wav,aac,glb}'],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
      },
    }),
  ],
}));
