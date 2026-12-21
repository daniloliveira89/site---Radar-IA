self.addEventListener('push', event => {
  const message = event.data?.json() || {};
  event.waitUntil(self.registration.showNotification(message.title || 'Radar AI · Antigravity', {
    body: message.body,
    data: {announcement: message.announcement},
    tag: message.tag || 'antigravity-reset',
    icon: new URL('icon-192.png', self.registration.scope).href
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = event.notification.data?.announcement || '';
  const isAnnouncement = /^https:\/\/(x\.com|twitter\.com)\/\w+\/status\/\d+$/.test(url);
  event.waitUntil(clients.openWindow(isAnnouncement ? url : self.registration.scope));
});
