// Guarda la app en el navegador para que se abra sin internet.
//
// Plantilla: `tool/sin_internet.dart` pone en FILES cada archivo de la app con
// su huella (SHA-256) y la deja en build/web/aylbook_sw.js. Cada versión se
// descarga entera y se comprueba antes de usarla: nunca se mezclan dos.
//
// Solo guarda archivos de la app. Los datos de los cuadernos no pasan por aquí.
'use strict';

const FILES = {
  "assets/AssetManifest.bin": "423535e6daff2338945d1dec3c75b17378500c28a7f5bfe43f8bfc1c7813e96f",
  "assets/AssetManifest.bin.json": "185b04b4dd5df2f878c01d721621f4fd1caed9f71701bbc4caaf3b9a4d0e49c0",
  "assets/FontManifest.json": "d0e3be364cba76bf5b3cd153dfe9d3e4ded7474d9bcb670077568ded4f6b8225",
  "assets/assets/fonts/Roboto-Bold.ttf": "7d0b991ee3e0be7af01ad7ea8cd2beea6c00a25e679a0226b6737f079aafff86",
  "assets/assets/fonts/Roboto-Regular.ttf": "79e851404657dac2106b3d22ad256d47824a9a5765458edb72c9102a45816d95",
  "assets/assets/fonts/SimbolosAylbook-OFL.txt": "cee9892f9f0cc8fe882c9e9537ee6a89621d86ee7ceaf70b02e2b2b1c25c061a",
  "assets/assets/fonts/SimbolosAylbook.ttf": "65f8707cf6a3a3982fd052905291f7a386ea04c20191b98d1c7602b4d92b27b6",
  "assets/fonts/MaterialIcons-Regular.otf": "25cb7032fda0a013908aa3672ab79316ddba6c655615eb44869693472d3fabc9",
  "assets/fonts/fallback/Roboto-Regular.ttf": "79e851404657dac2106b3d22ad256d47824a9a5765458edb72c9102a45816d95",
  "assets/packages/cupertino_icons/assets/CupertinoIcons.ttf": "9d8d1c5ec8089b5396386bd145d98f128749144ed62bccd1d111464bdda59fd0",
  "assets/packages/material_ui/shaders/ink_sparkle.frag": "2dca5ab93d4ec29e963f996f3916320ba60825e9537dfb149a68008c7a16b026",
  "assets/shaders/ink_sparkle.frag": "2dca5ab93d4ec29e963f996f3916320ba60825e9537dfb149a68008c7a16b026",
  "assets/shaders/stretch_effect.frag": "ab412f07a5b9b50b67a885b24dbe16929738ae28630407d6490c924caf0a3220",
  "aylbook_offline.js": "a9f5d483d8a15dd9425c47a9cd863a445ae0e23d4f5f3f6807646d1bdb243a3f",
  "canvaskit/canvaskit.js": "4719b51c8e2a4e2371c3b35286db039efdf76dcf7459fb810bf5fccaa22ee36c",
  "canvaskit/canvaskit.wasm": "f3c2ff164f324217ebe1d84900110e425c0195fc63f34e8b58de842a047e0c1c",
  "canvaskit/chromium/canvaskit.js": "b836e30a284ba783ffc91cc6adbedaa54efe95d1816e42781bb7234a7f0d3160",
  "canvaskit/chromium/canvaskit.wasm": "e269e717aad848981ed07db8573b4f7923ccd557d2e696f2944f541f4ff3df9f",
  "drift_worker.js": "48c950cd8e3bc3cddb34816c860e228be8832bef07a297c27e9907c057ff8162",
  "favicon.png": "47eca8545ca649658c102fb7d4472904696fe15a0fbb405ce94cf2e119db08e1",
  "flutter_bootstrap.js": "0d9bd19f310016d37e95b88c000a73bbb5d46e08a023eaf7df3f6b7b8ba7b0f9",
  "icons/Icon-192.png": "9a04a1aafa661a84a5b8205e21f04fb77736c4f66ed9355f0d78cb1aeb2edc57",
  "icons/Icon-512.png": "89ec34af78976ddd65c6c2f1e2936913899e2b136e2cb271efffea1602df29ad",
  "icons/Icon-maskable-192.png": "01993b14c79bf88443d3d4e74fcde4318fbcd6b9ba53727a895e13edce0a9a3c",
  "icons/Icon-maskable-512.png": "edcdffe639cc03dd91d3ef9a2b7f80524921cad04cd9d56780472440139b8843",
  "icons/apple-touch-icon.png": "a152b28d451069086988c29346a330078edc5e954892ca78546556e7c6cb4c31",
  "index.html": "60c80ce3b645d1910d6487dccc756a4cddd2214671ab5e99e14a063d9cfb032f",
  "linked_file.js": "c45b1c18738eb2e8c1d31517badf951d938b9f27248ae3afa608284350aea66f",
  "main.dart.js": "9de975291d68dbe5ebf991993234b6ec5e19d786019df76ffb198840c97e0227",
  "manifest.json": "ce40cadc9afe9095160bb6c741b7bae01ebd0a2ef88921fa634c9aa5d82096d4",
  "pdfjs/LICENSE": "0d542e0c8804e39aa7f37eb00da5a762149dc682d7829451287e11b938e94594",
  "pdfjs/pdf.min.mjs": "e0be3863c23c8af2305b16548febd58e7f8874a460253317d7771cddbc1c0f6d",
  "pdfjs/pdf.worker.min.mjs": "0613f41490dd6aaceed7a93fbbd38c85e6d6aa60474b6588c6e7709cfbe18cb3",
  "sqlite3.wasm": "e7451780e78c56ff864fe9317a0fbcd6aeb2e8de3beba7f5efd963202f7ec3d9"
};

const APP = 'aylbook-app';
// Letras que la app haya tenido que descargar (emojis), para tenerlas después
// sin internet.
const FONTS = 'aylbook-letras';
const FONT_HOST = 'https://fonts.gstatic.com';
const BASE = new URL('./', self.location).href;

// Chrome y Edge usan una versión propia del motor de dibujo; los demás, no.
const chromium = typeof Intl !== 'undefined' && 'v8BreakIterator' in Intl;
const needed = Object.keys(FILES).filter(
  (path) => chromium || !path.startsWith('canvaskit/chromium/'));

// Con la huella en la dirección, lo que no cambia entre versiones se aprovecha.
const keyOf = (path) => BASE + path + '?huella=' + FILES[path];

async function hashOf(bytes) {
  const h = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(h), (b) => b.toString(16).padStart(2, '0')).join('');
}

// Lo descarga y comprueba que es justo el de esta versión.
async function download(path) {
  const tries = [[BASE + path, 'default'], [keyOf(path), 'reload']];
  for (const [url, cache] of tries) {
    const r = await fetch(url, { cache });
    if (!r.ok) continue;
    const bytes = await r.arrayBuffer();
    if (await hashOf(bytes) !== FILES[path]) continue;
    return new Response(bytes, {
      headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' },
    });
  }
  throw new Error('No se ha podido guardar ' + path);
}

async function install() {
  const cache = await caches.open(APP);
  const queue = needed.slice();
  const work = async () => {
    for (let path; (path = queue.shift()) !== undefined;) {
      if (!await cache.match(keyOf(path))) await cache.put(keyOf(path), await download(path));
    }
  };
  // Si algo falla, lo ya guardado vale para el siguiente intento.
  await Promise.all([work(), work(), work(), work()]);
}

async function activate() {
  const keep = new Set(needed.map(keyOf));
  const cache = await caches.open(APP);
  for (const r of await cache.keys()) {
    if (!keep.has(r.url)) await cache.delete(r);
  }
  await self.clients.claim();
}

async function serve(path, request) {
  const cache = await caches.open(APP);
  const saved = await cache.match(keyOf(path));
  if (saved) return saved;
  // El navegador lo ha borrado: se vuelve a guardar.
  try {
    const r = await download(path);
    await cache.put(keyOf(path), r.clone());
    return r;
  } catch (e) {
    return fetch(request);
  }
}

async function font(request) {
  const cache = await caches.open(FONTS);
  const saved = await cache.match(request.url);
  if (saved) return saved;
  const r = await fetch(request);
  if (r.ok) await cache.put(request.url, r.clone());
  return r;
}

self.addEventListener('install', (e) => e.waitUntil(install()));
self.addEventListener('activate', (e) => e.waitUntil(activate()));
self.addEventListener('message', (e) => {
  if (e.data === 'actualizar') self.skipWaiting();
});
self.addEventListener('fetch', (e) => {
  const request = e.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin === FONT_HOST) return e.respondWith(font(request));
  const plain = url.origin + url.pathname;
  if (!plain.startsWith(BASE)) return;
  const path = decodeURIComponent(plain.slice(BASE.length)) || 'index.html';
  if (Object.hasOwn(FILES, path)) e.respondWith(serve(path, request));
});
