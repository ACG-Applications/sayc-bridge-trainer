# SAYC Bridge Trainer

An offline-capable single-page trainer for SAYC bidding. Open `index.html` directly, or use it through GitHub Pages.

## GitHub Pages

1. Push the repository to GitHub.
2. In **Settings → Pages**, deploy from the chosen branch and the repository root.
3. Open `https://<username>.github.io/<repository>/` (or `.../index.html`).

The page is self-contained: `index.html` contains the styles and application logic. The supporting files are:

- `manifest.json` — install metadata; its `start_url` must be `./index.html`.
- `sw.js` — offline cache and automatic update handling.
- `icons/` — app icons referenced by the manifest and page.

## Publishing an update

Service workers cache the app aggressively, so **increase `CACHE_NAME` in `sw.js` whenever `index.html` changes**. The current cache is `sayc-bridge-trainer-v3.0.1`. On activation the new worker removes only older caches belonging to this app, claims the open windows, and reloads them once so the new version is shown.

If a device is still displaying an older version after a push:

1. Wait for the GitHub Pages deployment to finish, then reload the page.
2. If it is still stuck, close the tab/app and reopen it.
3. As a last resort, open DevTools → **Application → Storage → Clear site data**, or unregister the old service worker under **Application → Service Workers**, then reload.

The old `indexV3.0.html` filename has been retired; `index.html` is the current entry point and should not redirect to itself.
