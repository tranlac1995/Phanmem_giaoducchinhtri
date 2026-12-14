
/* ==========================================
   SERVICE WORKER - TRỢ LÝ CHÍNH TRỊ SỐ
   ĐẠI ĐỘI 8 - TIỂU ĐOÀN 8 - TRUNG ĐOÀN 18
   ========================================== */

const CACHE = 'chinhtri-pwa-v1-' + self.registration.scope;

/* ================= CÀI ĐẶT ================= */

self.addEventListener('install', event => {
  event.waitUntil((async () => {

    const cache = await caches.open(CACHE);

    await cache.addAll([
      './index.html',
      './manifest.json',
      './icon-192.png',
      './icon-512.png'
    ]);

    await self.skipWaiting();

  })());
});

/* ================= KÍCH HOẠT ================= */

self.addEventListener('activate', event => {
  event.waitUntil((async () => {

    const keys = await caches.keys();

    for (const key of keys) {
      if (
        key.startsWith('chinhtri-pwa-') &&
        key.endsWith(self.registration.scope) &&
        key !== CACHE
      ) {
        await caches.delete(key);
      }
    }

    await self.clients.claim();

  })());
});

/* ================= XỬ LÝ DỮ LIỆU ================= */

self.addEventListener('fetch', event => {

  const request = event.request;
  const url = new URL(request.url);

  // Không can thiệp vào Google Apps Script và API
  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    !url.href.startsWith(self.registration.scope) ||
    request.cache === 'no-store'
  ) {
    return;
  }

  const isHome =
    url.pathname === new URL(
      './index.html',
      self.registration.scope
    ).pathname ||
    url.pathname === new URL(
      self.registration.scope
    ).pathname;

  // Chỉ lưu trang chủ và tài nguyên giao diện
  const isStatic =
    /\.(webp|png|jpg|jpeg|css|woff2)$/i.test(url.pathname);

  if (!isHome && !isStatic) {
    return;
  }

  // Ưu tiên dữ liệu mới nhất từ Internet
  event.respondWith((async () => {

    const cache = await caches.open(CACHE);

    try {

      const response = await fetch(request);

      if (response.ok) {
        await cache.put(request, response.clone());
      }

      return response;

    } catch (error) {

      const cachedResponse = await cache.match(request);

      if (cachedResponse) {
        return cachedResponse;
      }

      if (isHome) {
        const homePage = await cache.match('./index.html');

        if (homePage) {
          return homePage;
        }
      }

      return Response.error();

    }

  })());

});
