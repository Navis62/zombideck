// Service worker of the web app (`npm run build:web`): precaches the whole export so the game plays offline.
// Every exported file but the page itself carries a content hash in its name, so a new deploy only downloads
// what changed. The new worker waits until the app is closed, so a running game never loses a route.
module.exports = {
  globDirectory: 'dist/',
  globPatterns: ['**/*.{html,js,css,json,png,jpg,jpeg,webp,ttf,otf,ico}'],
  globIgnores: ['metadata.json'],
  swDest: 'dist/sw.js',
  maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
  dontCacheBustURLsMatching: /\.[0-9a-f]{20,}\./,
  navigateFallback: '/index.html',
  cleanupOutdatedCaches: true,
};
