/*==================== SERVICE WORKER ====================*/
const CACHE_NAME = 'portfolio-v1.0.0';
const STATIC_CACHE = 'portfolio-static-v1.0.0';
const DYNAMIC_CACHE = 'portfolio-dynamic-v1.0.0';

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
  // External resources
  'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://cdn.jsdelivr.net/npm/typed.js@2.0.12',
  'https://unpkg.com/scrollreveal@4.0.9/dist/scrollreveal.min.js',
  // Skill icons from devicons
  'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
  'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/go/go-original.svg',
  'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg',
  'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-plain-wordmark.svg',
  'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azure/azure-original.svg',
  'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg',
  'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/terraform/terraform-original.svg',
  'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/ansible/ansible-original.svg',
  // Company logos
  'https://companieslogo.com/img/orig/databricks-c40eaf44.png?t=1720244494',
  'https://companieslogo.com/img/orig/SNOW-35164165.png?t=1751096598',
  // Business Intelligence icons
  'https://raw.githubusercontent.com/microsoft/PowerBI-Icons/main/PNG/Power-BI.png',
  'https://img.icons8.com/?size=100&id=9Kvi1p1F0tUo&format=png&color=000000'
];

// Install event - cache static assets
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
        return self.skipWaiting();
      })
      .catch(error => {
        console.error('Service Worker: Failed to cache static assets', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  console.log('Service Worker: Activating...');
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log('Service Worker: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker: Activated');
        return self.clients.claim();
      })
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip external API calls
  if (url.origin !== location.origin && !url.hostname.includes('fonts.googleapis.com') && 
      !url.hostname.includes('fonts.gstatic.com') && !url.hostname.includes('cdnjs.cloudflare.com') &&
      !url.hostname.includes('cdn.jsdelivr.net') && !url.hostname.includes('unpkg.com')) {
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
              // Cache successful image responses
              if (response.status === 200) {
                const responseToCache = response.clone();
                caches.open(DYNAMIC_CACHE)
                  .then(cache => {
                    cache.put(request, responseToCache);
                  });
              }
              return response;
            });
        })
    );
    return;
  }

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

// Message handling for cache management
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: CACHE_NAME });
  }
});

// Cache size management
const MAX_CACHE_SIZE = 50 * 1024 * 1024; // 50MB

function manageCacheSize() {
  caches.open(DYNAMIC_CACHE).then(cache => {
    cache.keys().then(keys => {
      if (keys.length > 50) { // Limit to 50 items
        cache.delete(keys[0]).then(() => {
          manageCacheSize();
        });
      }
    });
  });
}

// Periodic cache cleanup
setInterval(manageCacheSize, 24 * 60 * 60 * 1000); // Daily cleanup
