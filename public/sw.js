// legi service worker: settings for the shared core (public/sw-core.js, from
// _shared/modules/pwa). Change `version` when caching rules change.

self.SW = {
  "version": "legi-v2",
  "pages": [
    "/",
    "/shelf/",
    "/book/",
    "/inbox/",
    "/slow/",
    "/search/",
    "/trash/",
    "/settings/",
    "/capture/",
    "/questions/",
    "/guide/",
    "/year/",
    "/login/"
  ],
  "assets": [
    "/favicon.svg",
    "/branding/legi-icon.svg",
    "/manifest.webmanifest"
  ],
  "staticPrefixes": [
    "/_next/static/",
    "/icons/"
  ],
  "skipPrefixes": [
    "/__/"
  ],
  "stripSlash": false,
  "fallback": "/"
};

importScripts('/sw-core.js');
