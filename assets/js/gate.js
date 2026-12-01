/*
 * CoastCraft access gate.
 * Light, client-side access screen for the team preview. It hides the page
 * until the access code is entered. It is NOT real security: GitHub Pages is
 * a static host and the repository source is public.
 * The code is compared as a SHA-256 hash; nothing is stored, so the code is
 * asked again on every page load.
 */
(function () {
  'use strict';
  var HASH = '355b1bbfc96725cdce8f4a2708fda310a80e6d13315aec4e5eed2a75fe8032ce'; // sha256("cc")
  var root = document.documentElement;

  function toHex(buf) {
    return Array.prototype.map
      .call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); })
      .join('');
  }

  function check(value) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      return window.crypto.subtle
        .digest('SHA-256', new TextEncoder().encode(value))
        .then(function (buf) { return toHex(buf) === HASH; });
    }
    // Insecure-context fallback (e.g. plain http on a LAN address)
    return Promise.resolve(value === ['c', 'c'].join(''));
  }

  function unlock() {
    root.classList.remove('is-locked');
    var gate = document.getElementById('gate');
    if (gate) gate.remove();
    // Let the map recalculate its size now that the page is visible
    window.dispatchEvent(new Event('resize'));
    var app = window.CoastCraft;
    if (app && app.map && typeof app.map.resize === 'function') app.map.resize();
    var main = document.getElementById('main');
    if (main) { main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true }); }
  }

  function init() {
    var form = document.getElementById('gate-form');
    var input = document.getElementById('gate-input');
    var error = document.getElementById('gate-error');
    var gate = document.getElementById('gate');
    if (!form || !input) { root.classList.remove('is-locked'); return; }
    input.focus();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = input.value.trim().toLowerCase();
      check(value).then(function (ok) {
        if (ok) { unlock(); return; }
        error.hidden = false;
        input.setAttribute('aria-invalid', 'true');
        input.select();
        gate.classList.remove('is-shake');
        void gate.offsetWidth;
        gate.classList.add('is-shake');
      });
    });
    input.addEventListener('input', function () {
      if (!error.hidden) { error.hidden = true; input.removeAttribute('aria-invalid'); }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
