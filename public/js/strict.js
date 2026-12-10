/* Strict Offline Mode.

   When it is on, no file can leave this device: the 8 server tools are turned
   off in the interface, and this guard refuses any request that would send
   file data (an upload to our conversion endpoints, or any request whose body
   is a file, form or binary data). Plain requests without file data, such as
   sign-in or downloading the on-device AI model, still work.

   It loads before every other script, so nothing can grab the original
   fetch/XMLHttpRequest first. The setting is kept on this device only. */
(function () {
  var KEY = 'lcpdf-strict';
  var subs = [];
  var on = false;
  try { on = localStorage.getItem(KEY) === '1'; } catch (e) {}

  var UPLOAD_PATH = /^\/api\/(convert|compress|protect|unlock|repair)(\/|$)/;
  var MESSAGE = 'Strict Offline Mode is on, so no file can be sent to a server. Turn it off in the menu bar to use this tool.';

  function carriesFile(body) {
    if (!body) return false;
    return (typeof FormData !== 'undefined' && body instanceof FormData) ||
      (typeof Blob !== 'undefined' && body instanceof Blob) ||
      (typeof ArrayBuffer !== 'undefined' && (body instanceof ArrayBuffer || ArrayBuffer.isView(body))) ||
      (typeof ReadableStream !== 'undefined' && body instanceof ReadableStream);
  }
  function isUpload(url) {
    try {
      var u = new URL(url, location.href);
      return u.origin === location.origin && UPLOAD_PATH.test(u.pathname);
    } catch (e) { return false; }
  }
  function blocked() { var e = new Error(MESSAGE); e.strictOffline = true; return e; }

  var origFetch = window.fetch && window.fetch.bind(window);
  if (origFetch) {
    window.fetch = function (input, init) {
      if (on) {
        var url = typeof input === 'string' ? input : (input && input.url) || String(input);
        if (isUpload(url) || carriesFile(init && init.body) || (input && typeof input === 'object' && input.body)) {
          return Promise.reject(blocked());
        }
      }
      return origFetch(input, init);
    };
  }

  var XHR = window.XMLHttpRequest && window.XMLHttpRequest.prototype;
  if (XHR) {
    var origOpen = XHR.open, origSend = XHR.send;
    XHR.open = function (method, url) { this.__lcpdfUrl = url; return origOpen.apply(this, arguments); };
    XHR.send = function (body) {
      if (on && (isUpload(this.__lcpdfUrl || '') || carriesFile(body))) throw blocked();
      return origSend.apply(this, arguments);
    };
  }

  window.LCP_STRICT = {
    get on() { return on; },
    message: MESSAGE,
    set: function (v) {
      on = !!v;
      try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
      document.documentElement.toggleAttribute('data-strict', on);
      subs.slice().forEach(function (f) { try { f(on); } catch (e) {} });
    },
    subscribe: function (f) { subs.push(f); return function () { subs = subs.filter(function (x) { return x !== f; }); }; },
  };
  document.documentElement.toggleAttribute('data-strict', on);
})();
