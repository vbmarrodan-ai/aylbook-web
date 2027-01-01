// Para usar la web como una app: se abre sin internet, avisa de que hay una
// versión nueva y pide al navegador que no borre los datos.
// Lo usa lib/app/web_app_web.dart. El trabajo lo hace aylbook_sw.js.
window.aylbookOffline = (function () {
  var HOUR = 3600 * 1000;
  var sw = navigator.serviceWorker;
  var reg = null, asked = false, checked = 0;

  var api = {
    supported: !!sw,
    // Todo lo necesario ya está guardado en este aparato.
    ready: false,
    // El navegador se ha comprometido a no borrar los datos.
    persisted: false,
    // Hay una versión nueva preparada.
    update: false,
    onchange: null,

    // Pasa a la versión nueva (vuelve a cargar la página).
    apply: function () {
      if (asked) return;
      asked = true;
      if (!reg || !reg.waiting) return location.reload();
      reg.waiting.postMessage('actualizar');
      // Por si el navegador no avisa del cambio.
      setTimeout(function () { location.reload(); }, 5000);
    },
  };

  function changed() { if (api.onchange) api.onchange(); }

  function look() {
    api.ready = !!reg.active;
    if (reg.active && reg.waiting) api.update = true;
    changed();
  }

  function follow(worker) {
    if (worker) worker.addEventListener('statechange', look);
  }

  function check() {
    if (!reg || document.visibilityState !== 'visible') return;
    if (Date.now() - checked < HOUR) return;
    checked = Date.now();
    reg.update().catch(function () {}); // sin internet: otra vez será
  }

  async function start() {
    try {
      api.persisted = await navigator.storage.persisted() || await navigator.storage.persist();
      changed();
    } catch (e) { /* navegador antiguo */ }
    if (!sw) return;
    var before = !!sw.controller;
    sw.addEventListener('controllerchange', function () {
      if (asked) return location.reload();
      // Se ha actualizado desde otra pestaña: esta sigue con la de antes.
      if (before) { api.update = true; changed(); }
      before = true;
    });
    try {
      reg = await sw.register('aylbook_sw.js', { updateViaCache: 'none' });
    } catch (e) {
      console.warn('AyLBooK no se podrá abrir sin internet:', e);
      return;
    }
    checked = Date.now();
    follow(reg.installing);
    reg.addEventListener('updatefound', function () { follow(reg.installing); });
    document.addEventListener('visibilitychange', check);
    look();
  }

  // Después de la primera pantalla, para no retrasarla.
  window.addEventListener('flutter-first-frame', function () { setTimeout(start, 500); }, { once: true });
  return api;
})();
