// Momodex's only service worker: shows push notifications and opens the page a tap asks for.
// It caches nothing, so it can never serve an old version of the site.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

// Firebase delivers { data: { title, body, url, tag, nid } }. Every push must show something: iPhones
// cancel the subscription of an app that stays silent.
self.addEventListener("push", (e) => {
  let data = {};
  try {
    data = e.data?.json()?.data ?? {};
  } catch {
    // Not from our server; shown with the fallback text below.
  }
  const { title = "Momodex", body = "Open the app to see what is new.", url = "/", tag = "", nid = "" } = data;
  e.waitUntil(
    Promise.all([
      self.registration.showNotification(title, {
        body,
        ...(tag && { tag, renotify: true }),
        icon: "/icons/icon-192.png",
        badge: "/icons/badge-96.png",
        data: { url, nid },
      }),
      tellPages("PUSH_RECEIVED"),
    ]),
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const { url = "/", nid = "" } = e.notification.data ?? {};
  const target = new URL(url, self.location.origin);
  if (target.origin !== self.location.origin) return;
  if (nid) target.searchParams.set("nid", nid); // the page marks it read
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (pages) => {
      const page = pages[0];
      if (!page) return self.clients.openWindow(target.href);
      await page.focus().catch(() => {});
      return page.navigate(target.href).catch(() => self.clients.openWindow(target.href));
    }),
  );
});

// The browser replaced this device's subscription; only a page can register the new one.
self.addEventListener("pushsubscriptionchange", (e) => e.waitUntil(tellPages("PUSH_SUBSCRIPTION_CHANGE")));

function tellPages(type) {
  return self.clients
    .matchAll({ type: "window", includeUncontrolled: true })
    .then((pages) => pages.forEach((p) => p.postMessage({ type })));
}
