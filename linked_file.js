// Archivo enlazado en el navegador (Chrome o Edge en el ordenador): se elige
// una vez, por ejemplo dentro de la carpeta OneDrive, y la app se acuerda de
// él para «Guardar en OneDrive» y «Traer de OneDrive». También guarda aquí la
// copia interna de seguridad antes de traer.
window.aylbookFiles = (function () {
  var DB = 'aylbook-files', STORE = 'kv';
  var handle = null;
  var types = [{
    description: 'Cuadernos de AyLBooK',
    accept: { 'application/octet-stream': ['.aylb'] },
  }];

  function idb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function tx(mode, fn) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(STORE, mode);
        var req = fn(t.objectStore(STORE));
        t.oncomplete = function () { res(req ? req.result : undefined); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  function put(k, v) { return tx('readwrite', function (s) { return s.put(v, k); }); }
  function get(k) { return tx('readonly', function (s) { return s.get(k); }); }
  function del(k) { return tx('readwrite', function (s) { return s.delete(k); }); }

  async function permission(write) {
    if (!handle) throw new Error('No hay archivo elegido');
    var opts = { mode: write ? 'readwrite' : 'read' };
    if (!handle.queryPermission) return true;
    if ((await handle.queryPermission(opts)) === 'granted') return true;
    return (await handle.requestPermission(opts)) === 'granted';
  }

  return {
    supported: function () {
      return 'showSaveFilePicker' in window && 'showOpenFilePicker' in window;
    },
    restore: async function () {
      try { handle = (await get('handle')) || null; } catch (e) { handle = null; }
      return handle ? handle.name : null;
    },
    chooseForSave: async function (name) {
      try {
        handle = await window.showSaveFilePicker({ suggestedName: name, id: 'aylbook', types: types });
      } catch (e) {
        if (e && e.name === 'AbortError') return null;
        throw e;
      }
      await put('handle', handle);
      return handle.name;
    },
    chooseForOpen: async function () {
      var list;
      try {
        list = await window.showOpenFilePicker({ id: 'aylbook', types: types, multiple: false });
      } catch (e) {
        if (e && e.name === 'AbortError') return null;
        throw e;
      }
      handle = list[0];
      await put('handle', handle);
      return handle.name;
    },
    // Se llama al principio, con el toque del botón: el navegador solo
    // pregunta por el permiso justo después de un toque.
    permission: function (write) { return permission(write); },
    // ¿Se puede guardar ya, sin preguntar nada? (para el guardado automático)
    silentOk: async function () {
      if (!handle || !handle.queryPermission) return false;
      try {
        return (await handle.queryPermission({ mode: 'readwrite' })) === 'granted';
      } catch (e) { return false; }
    },
    write: async function (bytes) {
      if (!(await permission(true))) throw new Error('Sin permiso para guardar');
      var w = await handle.createWritable();
      await w.write(bytes);
      await w.close();
    },
    read: async function () {
      if (!(await permission(false))) throw new Error('Sin permiso para leer');
      var f = await handle.getFile();
      return new Uint8Array(await f.arrayBuffer());
    },
    forget: async function () { handle = null; await del('handle'); },
    // iPhone y iPad: sin acceso a archivos, se usa el menú «Compartir» (de
    // ahí, «Guardar en Archivos» → OneDrive). Devuelve false si no se puede.
    canShare: function () {
      try {
        var f = new File([new Uint8Array(1)], 'x.aylb', { type: 'application/octet-stream' });
        return !!(navigator.canShare && navigator.canShare({ files: [f] }));
      } catch (e) { return false; }
    },
    share: async function (bytes, name) {
      var f = new File([bytes], name, { type: 'application/octet-stream' });
      try {
        await navigator.share({ files: [f], title: name });
        return true;
      } catch (e) {
        if (e && e.name === 'AbortError') return false;
        throw e;
      }
    },
    putSafety: function (bytes) { return put('safety', bytes); },
    getSafety: async function () { return (await get('safety')) || null; },
  };
})();

// Contraseña recordada: se guarda cifrada con una clave que el navegador no
// deja leer ni copiar (WebCrypto, `extractable: false`).
window.aylbookSecret = (function () {
  var DB = 'aylbook-secret', STORE = 'kv';

  function run(mode, fn) {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE); };
      r.onerror = function () { rej(r.error); };
      r.onsuccess = function () {
        var db = r.result;
        var t = db.transaction(STORE, mode);
        var req = fn(t.objectStore(STORE));
        t.oncomplete = function () { db.close(); res(req.result); };
        t.onerror = function () { db.close(); rej(t.error); };
      };
    });
  }
  function get(k) { return run('readonly', function (s) { return s.get(k); }); }
  function put(k, v) { return run('readwrite', function (s) { return s.put(v, k); }); }

  return {
    read: async function () {
      var key = await get('key'), box = await get('box');
      if (!key || !box) return null;
      var clear = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: box.iv }, key, box.data);
      return new TextDecoder().decode(clear);
    },
    write: async function (value) {
      var key = await get('key');
      if (!key) {
        key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
        await put('key', key);
      }
      var iv = crypto.getRandomValues(new Uint8Array(12));
      var data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, new TextEncoder().encode(value));
      await put('box', { iv: iv, data: data });
    },
    remove: function () { return run('readwrite', function (s) { return s.delete('box'); }); },
  };
})();
