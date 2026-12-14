/**
 * KITTEN CODE back office: the address bar shows only the domain (kitten-code.com), not the page.
 *
 * Loaded first in <head> of every back-office page. When the page is the top window (the shell,
 * the sign-in page, or a document opened in its own tab) it:
 *   1. adds <base href="/back-office/"> so relative links, scripts and the iframe keep loading
 *      from the back-office folder, then shows "/" in the address bar (history.replaceState);
 *   2. keeps the real page, query and #route in history.state, so Back/Forward still work;
 *   3. turns clicks on "#route" links into route changes (with <base> they would leave the page);
 *   4. just before leaving, leaves a short-lived cookie with the real page, so a reload of "/" comes back
 *      here (proxy.ts reads it) instead of opening the public home page.
 * Inside the shell's iframe it changes nothing.
 * This only tidies the address bar; access is still protected by sign-in and Firestore rules.
 */
(function () {
  'use strict';
  var top = window.top === window;
  var path = location.pathname, search = location.search;

  window.KCHide = {
    path: function () { return path; },
    search: function () { return search; },
    hash: function () { return location.hash || (top && history.state && history.state.kcHash) || ''; },
    show: function () { }
  };
  if (!top || !/^\/back-office\//.test(path)) return;

  var base = document.createElement('base');
  base.href = path.replace(/[^/]*$/, '');
  (document.head || document.documentElement).insertBefore(base, (document.head || document.documentElement).firstChild);

  function show(hash) {
    try { history.replaceState({ kcPath: path, kcSearch: search, kcHash: hash || '' }, '', '/'); } catch (e) { }
  }
  window.KCHide.show = show;
  show(location.hash);

  // after the page's own hashchange handlers have read the new #route, tidy the bar again
  addEventListener('hashchange', function () { setTimeout(function () { if (location.hash) show(location.hash); }, 0); });
  // Back / Forward between routes: the entries all read "/", so replay the route kept in the state
  addEventListener('popstate', function () {
    if (history.state && history.state.kcHash != null) dispatchEvent(new HashChangeEvent('hashchange'));
  });

  var leaving = false;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var href = a.getAttribute('href');
    if (href.charAt(0) === '#') {
      if (e.defaultPrevented) return;
      e.preventDefault();
      if (href.length > 1) location.hash = href;
      return;
    }
    if (a.target && a.target !== '_self') return;
    var u = new URL(a.href, location.href);
    if (u.origin === location.origin && u.pathname.indexOf('/back-office/') !== 0) { // to the public site
      leaving = true;
      // The bar shows "/", so "/#contact" would only change the hash of this page: put the real
      // address back first so the browser loads the public page.
      if (!e.defaultPrevented) history.replaceState(null, '', path + search);
    }
  });

  function cookie(value, age) {
    document.cookie = 'kc_bo_back=' + value + '; max-age=' + age + '; path=/; samesite=strict' + (location.protocol === 'https:' ? '; secure' : '');
  }
  cookie('', 0); // this page is open: a note left by the page before it is used up
  addEventListener('beforeunload', function () { // before the browser sends the next request
    if (leaving) return cookie('', 0);
    var s = history.state || {};
    var real = (s.kcPath || path) + (s.kcSearch != null ? s.kcSearch : search) + (s.kcHash || '');
    cookie(encodeURIComponent(real), 5); // long enough for a reload, short enough not to catch a later visit
  });
  addEventListener('pageshow', function () { leaving = false; });
})();
