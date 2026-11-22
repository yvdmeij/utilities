// Injects the active design's stylesheet before the app mounts.
import './lib/design.svelte';
import { mount } from 'svelte';
import App from './App.svelte';
import { prefetchRates } from './lib/currency';

const app = mount(App, {
  // biome-ignore lint/style/noNonNullAssertion: #app is guaranteed in index.html
  target: document.getElementById('app')!,
});

// Offline support for the home-screen app (production only, so dev reloads stay fresh).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register(`${import.meta.env.BASE_URL}sw.js`, {
      scope: import.meta.env.BASE_URL,
    })
    .catch(() => {
      // Registration can fail (private mode, unsupported) — the app still works online.
    });
}

// Fetch today's currency rates in the background once the page has loaded, so the
// converter opens instantly and still works if it is first opened offline. Also re-check
// when the app comes back to the foreground (a tab or home-screen app left open overnight).
function schedulePrefetch() {
  if ('requestIdleCallback' in window)
    requestIdleCallback(prefetchRates, { timeout: 3000 });
  else setTimeout(prefetchRates, 1000);
}
if (document.readyState === 'complete') schedulePrefetch();
else window.addEventListener('load', schedulePrefetch, { once: true });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') prefetchRates();
});

export default app;
