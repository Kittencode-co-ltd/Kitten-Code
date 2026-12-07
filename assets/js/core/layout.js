/**
 * Kitten Code — shared page frame for the public site.
 *
 * Renders the header (nav, language and theme switches), the footer, the
 * scroll-to-top button and the preloader, so every public page shares one copy.
 *
 * Usage (load with `defer` BEFORE main.js and i18n.js):
 *   <div data-kc-header data-active="services"></div>
 *   ...page content...
 *   <div data-kc-footer></div>
 *   <script src="<root>/assets/js/core/layout.js" defer></script>
 *
 * data-active: home | about | services | portfolio | team | contact
 *
 * The footer admin links follow the real Firebase Auth session: "Login" when
 * signed out, "Back Office" + "Logout" when signed in. Firebase is only loaded
 * when this browser has used Firebase Auth before, so first-time visitors don't
 * download the SDK.
 */
(function () {
  'use strict';

  var script = document.currentScript;
  // layout.js lives in <root>/assets/js/core/
  var ROOT = new URL('../../../', script ? script.src : location.href).href;
  var isHome = document.body.classList.contains('index-page');

  var NAV = [
    ['home', 'hero'], ['about', 'about'], ['services', 'services'],
    ['portfolio', 'portfolio'], ['team', 'team'], ['contact', 'contact']
  ];

  var SERVICES = [
    ['web_app', 'web-app'], ['mobile_app', 'mobile-app'], ['chatbot', 'chatbot'],
    ['ai_training', 'ai-training'], ['erp', 'erp'], ['system_analysis', 'system-analysis'],
    ['data_analysis', 'data-analysis'], ['multimedia_production', 'multimedia-production'],
    ['consult', 'consult'], ['workshops', 'workshops'], ['rnd', 'rnd'],
    ['pc_build', 'pc-build'], ['phone_repair', 'phone-repair'], ['pc_repair', 'pc-repair']
  ];

  var FALLBACK = {
    nav: { home: 'Home', about: 'About', services: 'Services', portfolio: 'Portfolio', team: 'Team', contact: 'Contact' },
    services: {
      web_app: 'Web Application', mobile_app: 'Mobile Application', chatbot: 'Chatbot Development',
      ai_training: 'AI Training', erp: 'ERP / CRM / POS System', system_analysis: 'System Analysis',
      data_analysis: 'Data Analysis &amp; Prediction', multimedia_production: 'Multimedia &amp; Production',
      consult: 'Consult', workshops: 'Workshops', rnd: 'Research &amp; Development',
      pc_build: 'Custom PC Building', phone_repair: 'Phone Repair', pc_repair: 'Computer Repair'
    }
  };

  function section(id) {
    return isHome ? '#' + id : ROOT + 'index.html#' + id;
  }

  function langButtons() {
    var langs = (window.KCi18n && window.KCi18n.LANGS) || [
      { code: 'th', label: 'TH', name: 'ไทย' }, { code: 'en', label: 'EN', name: 'English' },
      { code: 'zh', label: '中', name: '简体中文' }, { code: 'ja', label: '日', name: '日本語' },
      { code: 'ko', label: '한', name: '한국어' }
    ];
    var items = langs.map(function (l) {
      return '<button type="button" class="lang-btn" role="menuitemradio" data-lang="' + l.code + '" data-label="' + l.label +
        '" lang="' + l.code + '" aria-pressed="false"><span class="lang-code">' + l.label + '</span><span class="lang-name">' +
        l.name + '</span></button>';
    }).join('');
    return '<div class="lang-dd">' +
      '<button type="button" class="lang-dd-toggle" aria-haspopup="true" aria-expanded="false" aria-label="Language / ภาษา">' +
      '<i class="bi bi-globe2" aria-hidden="true"></i><span class="lang-dd-current">TH</span>' +
      '<i class="bi bi-chevron-down lang-dd-chev" aria-hidden="true"></i></button>' +
      '<div class="lang-dd-menu" role="menu" aria-label="Language" hidden>' + items + '</div>' +
      '</div>';
  }

  /* Small screens: language and theme live inside the burger menu instead of the top bar */
  function mobileTools() {
    var langs = (window.KCi18n && window.KCi18n.LANGS) || [
      { code: 'th', label: 'TH', name: 'ไทย' }, { code: 'en', label: 'EN', name: 'English' },
      { code: 'zh', label: '中', name: '简体中文' }, { code: 'ja', label: '日', name: '日本語' },
      { code: 'ko', label: '한', name: '한국어' }
    ];
    var langBtns = langs.map(function (l) {
      return '<button type="button" class="lang-btn mnav-lang" data-lang="' + l.code + '" data-label="' + l.label +
        '" lang="' + l.code + '" aria-pressed="false" aria-label="' + l.name + '">' + l.name + '</button>';
    }).join('');
    return '<li class="mnav-tools">' +
      '<p class="mnav-label"><i class="bi bi-globe2" aria-hidden="true"></i> <span data-i18n="nav.language">Language</span></p>' +
      '<div class="mnav-langs" role="group" aria-label="Language">' + langBtns + '</div>' +
      '<button type="button" id="theme-toggle-mobile" class="mnav-theme">' +
      '<span class="mnav-theme-icon"><i class="bi bi-moon-fill theme-icon-dark" aria-hidden="true"></i>' +
      '<i class="bi bi-sun-fill theme-icon-light" aria-hidden="true"></i></span>' +
      '<span class="mnav-theme-text"><span class="when-light" data-i18n="nav.theme_dark">Dark mode</span>' +
      '<span class="when-dark" data-i18n="nav.theme_light">Light mode</span></span>' +
      '<span class="mnav-switch" aria-hidden="true"><span></span></span></button>' +
      '</li>';
  }

  function headerHtml(active) {
    var items = NAV.map(function (n) {
      var cls = n[0] === active ? ' class="active"' : '';
      return '<li><a href="' + section(n[1]) + '"' + cls + ' data-i18n="nav.' + n[0] + '">' + FALLBACK.nav[n[0]] + '</a></li>';
    }).join('') + mobileTools();

    return '' +
      '<header id="header" class="header d-flex align-items-center fixed-top">' +
      '<div class="container-fluid container-xl position-relative header-inner">' +
      '<a href="' + ROOT + 'index.html" class="logo d-flex align-items-center"><h1 class="sitename">KITTEN CODE</h1></a>' +
      '<nav id="navmenu" class="navmenu" aria-label="Main"><ul>' + items + '</ul></nav>' +
      '<div class="header-tools">' + langButtons() +
      '<button id="theme-toggle" class="theme-toggle-btn" type="button" aria-label="Toggle dark mode">' +
      '<i class="bi bi-moon-fill theme-icon-dark"></i><i class="bi bi-sun-fill theme-icon-light"></i></button>' +
      '<button type="button" class="mobile-nav-toggle d-xl-none" aria-label="Menu" aria-expanded="false" aria-controls="navmenu">' +
      '<span></span><span></span><span></span></button>' +
      '</div>' +
      '</div></header>';
  }

  function footerHtml() {
    var useful = NAV.map(function (n) {
      return '<li><a href="' + section(n[1]) + '" data-i18n="nav.' + n[0] + '">' + FALLBACK.nav[n[0]] + '</a></li>';
    }).join('');
    useful += '<li><a href="' + ROOT + 'trust.html" data-i18n="footer.trust">Trust &amp; data care</a></li>';
    useful += '<li><a href="' + ROOT + 'demo/index.html" data-i18n="footer.demos">Live demos</a></li>';
    var services = SERVICES.map(function (s) {
      return '<li><a href="' + ROOT + 'services/service-' + s[1] + '.html" data-i18n="services.list.' + s[0] + '.title">' +
        FALLBACK.services[s[0]] + '</a></li>';
    }).join('');
    var mail = 'mailto:kittencode.co.ltd@gmail.com?subject=Project%20inquiry';

    return '' +
      '<footer id="footer" class="footer kc-footer dark-background">' +

      // 1. Invitation to get in touch
      '<div class="container"><div class="kc-foot-cta">' +
      '<div><h2 data-i18n="footer.cta_title">Have an idea in mind? Let’s talk.</h2>' +
      '<p data-i18n="footer.cta_text">Tell us what you want to build. The first scoping call and budget estimate are free.</p></div>' +
      '<a class="btn-kc kc-foot-cta-btn" href="' + mail + '"><i class="bi bi-envelope"></i> <span data-i18n="hero.cta_email">Email us</span></a>' +
      '</div></div>' +

      // 2. Brand, links, services, contact
      '<div class="container"><div class="kc-foot-grid">' +

      '<div class="kc-foot-col kc-foot-brand" style="--i:0">' +
      '<a href="' + ROOT + 'index.html" class="kc-foot-logo">KITTEN CODE</a>' +
      '<p data-i18n="footer.tagline">A registered digital agency in Thailand, building web, apps, AI and media.</p>' +
      '<div class="kc-foot-social">' +
      '<a href="https://www.facebook.com/people/Kitten-Code/61578657051567/" target="_blank" rel="noopener" aria-label="Facebook"><i class="bi bi-facebook"></i></a>' +
      '<a href="https://www.instagram.com/kitten.code/" target="_blank" rel="noopener" aria-label="Instagram"><i class="bi bi-instagram"></i></a>' +
      '<a href="https://www.tiktok.com/@kittencode.co.ltd" target="_blank" rel="noopener" aria-label="TikTok"><i class="bi bi-tiktok"></i></a>' +
      '<a href="https://www.youtube.com/@KittenCode-co-ltd" target="_blank" rel="noopener" aria-label="YouTube"><i class="bi bi-youtube"></i></a>' +
      '<a href="' + mail + '" aria-label="Email"><i class="bi bi-envelope"></i></a>' +
      '</div></div>' +

      '<div class="kc-foot-col" style="--i:1"><h4 data-i18n="footer.useful_links">Useful Links</h4><ul class="kc-foot-links">' + useful + '</ul></div>' +

      '<div class="kc-foot-col kc-foot-services" style="--i:2"><h4 data-i18n="footer.our_services">Our Services</h4><ul class="kc-foot-links">' + services + '</ul></div>' +

      '<div class="kc-foot-col" style="--i:3"><h4 data-i18n="nav.contact">Contact</h4><ul class="kc-foot-contact">' +
      '<li><i class="bi bi-geo-alt"></i><span>347/11 M.3 Tha Pho,<br>Phitsanulok 65000, Thailand</span></li>' +
      '<li><i class="bi bi-telephone"></i><span><a href="tel:+66808850555">+66 8 0885 0555</a><br><a href="tel:+66833303393">+66 8 3330 3393</a></span></li>' +
      '<li><i class="bi bi-envelope"></i><a href="mailto:kittencode.co.ltd@gmail.com">kittencode.co.ltd@gmail.com</a></li>' +
      '</ul></div>' +

      '</div></div>' +

      // 3. Legal line and admin
      '<div class="container"><div class="kc-foot-bottom">' +
      '<p>© <span class="kc-year">' + new Date().getFullYear() + '</span> <strong>KITTEN CODE Co., Ltd.</strong> ' +
      '<span data-i18n="footer.rights">All rights reserved.</span><br>' +
      '<span class="footer-legal">บริษัท คิทเท่น โค้ด จำกัด · <span data-i18n="legal.reg">Juristic person registration no.</span> 0655569001411</span></p>' +
      '<div class="kc-foot-end">' +
      '<ul class="kc-foot-legal">' +
      '<li><a href="' + ROOT + 'privacy.html" data-i18n="policy.privacy_title">Privacy Policy</a></li>' +
      '<li><a href="' + ROOT + 'terms.html" data-i18n="policy.terms_title">Terms &amp; Conditions</a></li>' +
      '<li><a href="' + ROOT + 'cookies.html" data-i18n="policy.cookies_title">Cookie Policy</a></li>' +
      '<li><button type="button" class="kc-link-btn" data-open-consent data-i18n="footer.cookie_settings">Cookie settings</button></li>' +
      '</ul>' +
      '<ul id="adminLinks" class="kc-foot-admin" aria-label="Admin">' + adminLinks(false) + '</ul>' +
      '</div>' +
      '</div></div>' +

      // 4. Large wordmark, drawn in as the footer scrolls into view
      '<div class="kc-foot-mark" aria-hidden="true">' +
      'KITTEN CODE'.split('').map(function (c, i) { return '<span style="--i:' + i + '">' + (c === ' ' ? '&nbsp;' : c) + '</span>'; }).join('') +
      '</div>' +

      '</footer>' +
      '<a href="#" id="scroll-top" class="scroll-top d-flex align-items-center justify-content-center" aria-label="Back to top">' +
      '<svg class="scroll-top-ring" viewBox="0 0 52 52" aria-hidden="true"><circle class="track" cx="26" cy="26" r="23"></circle>' +
      '<circle class="bar" cx="26" cy="26" r="23" pathLength="100"></circle></svg>' +
      '<i class="bi bi-arrow-up-short" aria-hidden="true"></i></a>' +
      '<div id="preloader"></div>';
  }

  function adminLinks(signedIn) {
    if (signedIn) {
      return '<li><a href="' + ROOT + 'back-office/back-office.html" data-i18n="footer.back_office">Back Office</a></li>' +
        '<li><a href="#" data-kc-logout data-i18n="footer.logout">Logout</a></li>';
    }
    return '<li><a href="' + ROOT + 'back-office/login.html" data-i18n="footer.login">Login</a></li>';
  }

  function replace(el, html) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    el.replaceWith(tpl.content);
  }

  var headerSlot = document.querySelector('[data-kc-header]');
  if (headerSlot) replace(headerSlot, headerHtml(headerSlot.getAttribute('data-active') || ''));

  var footerSlot = document.querySelector('[data-kc-footer]');
  if (footerSlot) replace(footerSlot, footerHtml());

  // Search, theme song and mini game live in their own file
  if (headerSlot || footerSlot) {
    var extras = document.createElement('script');
    extras.src = ROOT + 'assets/js/core/extras.js';
    extras.defer = true;
    document.body.appendChild(extras);
  }

  /* ---------- Language dropdown ---------- */
  (function () {
    var dd = document.querySelector('.lang-dd');
    if (!dd) return;
    var toggle = dd.querySelector('.lang-dd-toggle');
    var menu = dd.querySelector('.lang-dd-menu');
    var current = dd.querySelector('.lang-dd-current');

    function setOpen(open) {
      menu.hidden = !open;
      dd.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    function syncLabel(e) {
      var active = menu.querySelector('.lang-btn.active');
      if (active) current.textContent = active.getAttribute('data-label');
      if (e && e.type === 'kc:langchange') {
        dd.classList.remove('changed');
        void dd.offsetWidth;
        dd.classList.add('changed');
      }
    }

    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(menu.hidden);
      if (!menu.hidden) {
        var first = menu.querySelector('.lang-btn.active') || menu.querySelector('.lang-btn');
        if (first) first.focus();
      }
    });
    // Choosing a language: i18n.js does the switching; here we just update the label and close.
    menu.addEventListener('click', function (e) {
      var btn = e.target.closest('.lang-btn');
      if (!btn) return;
      current.textContent = btn.getAttribute('data-label');
      setOpen(false);
      toggle.focus();
    });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener('kc:langchange', syncLabel);
    document.addEventListener('DOMContentLoaded', function () { setTimeout(syncLabel, 0); });
  })();

  // Old flag from the previous footer; it never reflected the real session.
  try { localStorage.removeItem('isLoggedIn'); } catch (e) { }

  /* ---------- Real auth state in the footer ---------- */

  function hasFirebaseSession() {
    try {
      for (var i = 0; i < sessionStorage.length; i++) {
        if (String(sessionStorage.key(i)).indexOf('firebase:authUser:') === 0) return Promise.resolve(true);
      }
    } catch (e) { }
    if (!window.indexedDB) return Promise.resolve(false);
    if (typeof indexedDB.databases !== 'function') return Promise.resolve(true); // can't tell: check properly
    return indexedDB.databases().then(function (dbs) {
      return dbs.some(function (d) { return d.name === 'firebaseLocalStorageDb'; });
    }).catch(function () { return true; });
  }

  function renderAdmin(signedIn) {
    var ul = document.getElementById('adminLinks');
    if (!ul) return;
    ul.innerHTML = adminLinks(signedIn);
    if (window.KCi18n && window.KCi18n.lang) window.KCi18n.apply();
  }

  function watchAuth() {
    hasFirebaseSession().then(function (maybe) {
      if (!maybe) return;
      import(ROOT + 'assets/js/bo/core/firebase-config.js').then(function (fb) {
        fb.onAuthStateChanged(fb.auth, function (user) { renderAdmin(!!user); });
        document.addEventListener('click', function (e) {
          var a = e.target.closest && e.target.closest('[data-kc-logout]');
          if (!a) return;
          e.preventDefault();
          fb.signOut(fb.auth).catch(function (err) { console.error('Logout failed:', err); });
        });
      }).catch(function (err) { console.warn('Auth check skipped:', err); });
    });
  }

  window.addEventListener('load', function () {
    (window.requestIdleCallback || function (fn) { setTimeout(fn, 300); })(watchAuth);
  });
})();
