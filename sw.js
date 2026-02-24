const CACHE_NAME = 'usmle-legendary-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  // المكتبات الأساسية للتصميم والواجهة
  'https://cdn.tailwindcss.com',
  'https://unpkg.com/lucide@latest',
  'https://unpkg.com/react@18/umd/react.production.min.js',
  'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js',
  'https://unpkg.com/@babel/standalone/babel.min.js',
  // مكتبة الاحتفالات الجديدة
  'https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js'
];

// 1. تثبيت التطبيق وتخزين الملفات
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Opened cache');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

// 2. تفعيل التحديثات الجديدة وحذف الكاش القديم
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// 3. استرجاع الملفات من الكاش عند انقطاع النت
self.addEventListener('fetch', (event) => {
  // نستثني روابط فايربيس لأنها تحتاج انترنت للعمل (Auth/Database)
  if (event.request.url.includes('firestore') || event.request.url.includes('auth')) {
    return; 
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      // إذا وجد الملف في الكاش، قم بتحميله، وإلا اطلبه من النت
      return response || fetch(event.request);
    })
  );
});