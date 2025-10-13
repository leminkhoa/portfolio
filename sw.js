/*==================== SERVICE WORKER ====================*/
// Use timestamp-based cache names for better versioning
const CACHE_VERSION = Date.now();
const CACHE_NAME = `portfolio-v${CACHE_VERSION}`;
const STATIC_CACHE = `portfolio-static-v${CACHE_VERSION}`;
const DYNAMIC_CACHE = `portfolio-dynamic-v${CACHE_VERSION}`;

// Add cache expiration times
const STATIC_CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days
const DYNAMIC_CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 1 day

// Resources to cache immediately
const STATIC_ASSETS = [
  './',
  './index.html',
  './assets/css/styles.css',
  './assets/js/main.js',
  './assets/img/profiles/main.jpg',
  './assets/img/profiles/aboutme.jpg',
  './assets/img/profiles/avatar.jpg',
  './assets/pdf/[Khoa Le Minh] Resume.pdf',
  // Company logos
  './assets/img/companies/rackspace.jpg',
  './assets/img/companies/fpt.png',
  './assets/img/companies/homecredit.png',
  './assets/img/companies/adtima.png',
  './assets/img/companies/ipsos.svg',
  // Certification images
  './assets/img/badges/aws/CloudPractitionerFoundational.png',
  './assets/img/badges/databricks/DatabricksDEAssociate.png',
  './assets/img/badges/databricks/DatabricksDEProfessional.png',
  // Course images
  './assets/img/courses/udacity/UdacityDataScientist.png',
  './assets/img/courses/udacity/UdacityDE.png',
  './assets/img/courses/udacity/UdacityMLOps.png',
  './assets/img/courses/udacity/UdacityNLP.png',
  './assets/img/courses/udacity/UdacityCloudDeveloper.png',
  './assets/img/courses/udacity/UdacityFullStackWebDeveloper.png',
  './assets/img/courses/ttth/DataScienceCapstone.png',
  './assets/img/ielts/ielts-2019.png',
  // Education assets
  './assets/img/education/IU.png',
  // External resources
  'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://cdn.jsdelivr.net/npm/typed.js@2.0.12',
  'https://unpkg.com/scrollreveal@4.0.9/dist/scrollreveal.min.js',
];

// Install event - cache static assets with better error handling
self.addEventListener('install', event => {
  console.log('Service Worker: Installing...');
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => {
        console.log('Service Worker: Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('Service Worker: Static assets cached');
        // Force activation of new service worker
        return self.skipWaiting();
      })
      .catch(error => {
        console.error('Service Worker: Failed to cache static assets', error);
        // Don't fail the installation if some assets can't be cached
      })
  );
});

// Enhanced fetch event with better cache strategies
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip external API calls (optimized with array)
  const allowedHosts = [
    'fonts.googleapis.com',
    'fonts.gstatic.com', 
    'cdnjs.cloudflare.com',
    'cdn.jsdelivr.net',
    'unpkg.com'
  ];
  
  if (url.origin !== location.origin && !allowedHosts.some(host => url.hostname.includes(host))) {
    return;
  }

  // For HTML files, use network-first strategy to ensure fresh content
  if (request.destination === 'document' || url.pathname === '/' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(request)
        .then(response => {
          // Cache successful responses
          if (response.status === 200) {
            const responseToCache = response.clone();
            caches.open(DYNAMIC_CACHE)
              .then(cache => {
                addTimestampToCache(cache, request, responseToCache);
              });
          }
          return response;
        })
        .catch(() => {
          // Fallback to cache if network fails
          return caches.match(request)
            .then(cachedResponse => {
              if (cachedResponse) {
                return cachedResponse;
              }
              // Return offline page for navigation requests
              return caches.match('./index.html');
            });
        })
    );
    return;
  }

  // For images, try cache first, then network
  if (request.destination === 'image') {
    event.respondWith(
      caches.match(request)
        .then(cachedResponse => {
          if (cachedResponse) {
            return cachedResponse;
          }
          
          return fetch(request)
            .then(response => {
              if (response.status === 200) {
                const responseToCache = response.clone();
                caches.open(DYNAMIC_CACHE)
                  .then(cache => {
                    addTimestampToCache(cache, request, responseToCache);
                  });
              }
              return response;
            });
        })
    );
    return;
  }

  // For CSS and JS files, use stale-while-revalidate strategy
  if (request.destination === 'style' || request.destination === 'script') {
    event.respondWith(
      caches.match(request)
        .then(cachedResponse => {
          // Return cached version immediately
          if (cachedResponse) {
            // Update cache in background
            fetch(request)
              .then(response => {
                if (response.status === 200) {
                  const responseToCache = response.clone();
                  caches.open(DYNAMIC_CACHE)
                    .then(cache => {
                      cache.put(request, responseToCache);
                    });
                }
              })
              .catch(() => {
                // Ignore network errors for background updates
              });
            return cachedResponse;
          }

          // If not in cache, fetch from network
          return fetch(request)
            .then(response => {
              if (response.status === 200) {
                const responseToCache = response.clone();
                caches.open(DYNAMIC_CACHE)
                  .then(cache => {
                    addTimestampToCache(cache, request, responseToCache);
                  });
              }
              return response;
            });
        })
    );
    return;
  }

  // Default strategy for other resources
  event.respondWith(
    caches.match(request)
      .then(cachedResponse => {
        // Return cached version if available
        if (cachedResponse) {
          console.log('Service Worker: Serving from cache', request.url);
          return cachedResponse;
        }

        // Otherwise, fetch from network
        return fetch(request)
          .then(response => {
            // Don't cache non-successful responses
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response for caching
            const responseToCache = response.clone();

            // Cache dynamic content
            caches.open(DYNAMIC_CACHE)
              .then(cache => {
                cache.put(request, responseToCache);
              });

            return response;
          })
          .catch(error => {
            console.error('Service Worker: Fetch failed', error);
            
            // Return offline page for navigation requests
            if (request.mode === 'navigate') {
              return caches.match('./index.html');
            }
            
            // Return a generic offline response for other requests
            return new Response('Offline content not available', {
              status: 503,
              statusText: 'Service Unavailable',
              headers: new Headers({
                'Content-Type': 'text/plain'
              })
            });
          });
      })
  );
});

// Background sync for form submissions
self.addEventListener('sync', event => {
  if (event.tag === 'contact-form') {
    event.waitUntil(
      // Handle offline form submissions here
      console.log('Service Worker: Background sync for contact form')
    );
  }
});

// Push notifications (for future use)
self.addEventListener('push', event => {
  if (event.data) {
    const data = event.data.json();
    const options = {
      body: data.body,
      icon: '/assets/img/profiles/avatar.jpg',
      badge: '/assets/img/profiles/avatar.jpg',
      vibrate: [100, 50, 100],
      data: {
        dateOfArrival: Date.now(),
        primaryKey: 1
      }
    };

    event.waitUntil(
      self.registration.showNotification(data.title, options)
    );
  }
});

// Notification click handler
self.addEventListener('notificationclick', event => {
  event.notification.close();
  
  event.waitUntil(
    clients.openWindow('/')
  );
});

// Enhanced message handling for cache management
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: CACHE_NAME });
  }
  
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    clearDynamicCache().then(() => {
      event.ports[0].postMessage({ success: true, message: 'Cache cleared' });
    }).catch(error => {
      event.ports[0].postMessage({ success: false, error: error.message });
    });
  }
  
  if (event.data && event.data.type === 'FORCE_REFRESH') {
    clearDynamicCache().then(() => {
      // Notify all clients to reload
      self.clients.matchAll().then(clients => {
        clients.forEach(client => {
          client.postMessage({ type: 'FORCE_RELOAD' });
        });
      });
    });
  }
});

// Enhanced cache management with expiration
const MAX_CACHE_SIZE = 50 * 1024 * 1024; // 50MB
const MAX_CACHE_ITEMS = 50;

// Check if cache entry is expired
function isCacheExpired(entry, expiryTime) {
  return Date.now() - entry.timestamp > expiryTime;
}

// Add timestamp to cache entries
async function addTimestampToCache(cache, request, response) {
  const responseWithTimestamp = new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: {
      ...response.headers,
      'sw-cache-timestamp': Date.now().toString()
    }
  });
  
  await cache.put(request, responseWithTimestamp);
}

async function manageCacheSize() {
  try {
    const cache = await caches.open(DYNAMIC_CACHE);
    const keys = await cache.keys();
    
    if (keys.length > MAX_CACHE_ITEMS) {
      // Delete oldest items (FIFO)
      const itemsToDelete = keys.slice(0, keys.length - MAX_CACHE_ITEMS);
      await Promise.all(itemsToDelete.map(key => cache.delete(key)));
      console.log(`Service Worker: Cleaned up ${itemsToDelete.length} cache items`);
    }
  } catch (error) {
    console.error('Service Worker: Cache cleanup failed', error);
  }
}

// Clear expired cache entries
async function clearExpiredCache() {
  try {
    const cache = await caches.open(DYNAMIC_CACHE);
    const keys = await cache.keys();
    
    for (const key of keys) {
      const response = await cache.match(key);
      if (response) {
        const timestamp = response.headers.get('sw-cache-timestamp');
        if (timestamp && Date.now() - parseInt(timestamp) > DYNAMIC_CACHE_EXPIRY) {
          await cache.delete(key);
          console.log('Service Worker: Removed expired cache entry', key.url);
        }
      }
    }
  } catch (error) {
    console.error('Service Worker: Cache expiration cleanup failed', error);
  }
}

// Clear all dynamic cache entries (for forced refresh)
async function clearDynamicCache() {
  try {
    const cache = await caches.open(DYNAMIC_CACHE);
    const keys = await cache.keys();
    
    if (keys.length > 0) {
      await Promise.all(keys.map(key => cache.delete(key)));
      console.log(`Service Worker: Cleared ${keys.length} dynamic cache entries`);
    }
  } catch (error) {
    console.error('Service Worker: Dynamic cache clear failed', error);
  }
}

// Periodic cache cleanup - every 5 minutes (more frequent)
setInterval(() => {
  clearExpiredCache(); // Remove expired entries
  manageCacheSize();   // Also run size management
}, 5 * 60 * 1000); // 5 minutes cleanup

// Enhanced activation with better cache management
self.addEventListener('activate', event => {
  console.log('Service Worker: Activating...');
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            // Delete old cache versions
            if (!cacheName.includes(CACHE_VERSION.toString())) {
              console.log('Service Worker: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker: Activated');
        // Run initial cache cleanup
        clearExpiredCache();
        manageCacheSize();
        return self.clients.claim();
      })
  );
});
