import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Settings for the App Store version (Capacitor puts the built game inside a small
 * native iPad app). `npm run build:app` builds the game into dist-app/ and copies it in.
 */
const config: CapacitorConfig = {
  // The app's permanent ID in Apple's system. It can NEVER change once the app is
  // submitted, so it's confirmed with the owner before the first upload.
  appId: 'com.tnelsonsb.kidsgame',
  // The name under the icon on the iPad home screen (changeable later).
  appName: "Theo's Game",
  webDir: 'dist-app',
  // Same warm color as the game, so there's never a white flash while it opens.
  backgroundColor: '#ffd9a8',
  ios: {
    // The game handles the iPad's rounded corners itself (safe area), so draw edge to edge.
    contentInset: 'never',
    // No pinch-zoom, no link previews: little fingers can't get lost.
    allowsLinkPreview: false,
    scrollEnabled: false,
  },
};

export default config;
