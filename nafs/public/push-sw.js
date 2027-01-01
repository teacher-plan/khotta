// يعرض الإشعار الواصل، ويفتح صفحته عند الضغط. يُضمّ إلى عامل الخدمة.
self.addEventListener('push', (event) => {
  let d = {};
  try {
    d = event.data.json();
  } catch {
    /* بلا محتوى */
  }
  event.waitUntil(
    self.registration.showNotification(d.title || 'تذكير', {
      body: d.body || '', tag: d.tag, renotify: Boolean(d.tag), dir: 'rtl', lang: 'ar',
      icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url: /^[a-z/]+$/.test(d.url || '') ? d.url : 'today' },
    }),
  );
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url || 'today';
  event.waitUntil(
    (async () => {
      const [open] = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      if (!open) return self.clients.openWindow(`./#/${url}`);
      open.postMessage({ go: url });
      return open.focus();
    })(),
  );
});
