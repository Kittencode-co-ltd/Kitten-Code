/**
 * KITTEN CODE — make every "Email us" / "Request a quote" button work.
 *
 * A mailto: link does nothing when the visitor has no mail app set up (common on office PCs
 * and Macs that only use webmail). So a click on any link to the company address opens a small
 * chooser instead: Gmail, Outlook, the device's mail app, or copy the address. The subject from
 * the link is kept, and a short brief template is filled in so a quote request has what we need.
 * Links to other addresses (team members' own emails) are left alone.
 */
(function () {
  'use strict';

  var ADDRESS = 'kittencode.co.ltd@gmail.com';
  var dlg = null;

  function t(key, fallback) {
    var v = window.KCi18n && window.KCi18n.t ? window.KCi18n.t(key) : null;
    return v && v !== key ? v : fallback;
  }

  function body() {
    return t('mail.body', 'Hello KITTEN CODE team,\n\nName:\nCompany / organisation:\nPhone:\nWhat I need:\nBudget (if known):\nWhen I need it:\n\nThank you');
  }

  // subject from the link, falling back to a plain one
  function parse(href) {
    var q = href.split('?')[1] || '';
    var p = new URLSearchParams(q);
    return { subject: p.get('subject') || 'Project inquiry', body: p.get('body') || body() };
  }

  function urls(m) {
    var s = encodeURIComponent(m.subject), b = encodeURIComponent(m.body);
    return {
      gmail: 'https://mail.google.com/mail/?view=cm&fs=1&to=' + ADDRESS + '&su=' + s + '&body=' + b,
      outlook: 'https://outlook.live.com/mail/0/deeplink/compose?to=' + ADDRESS + '&subject=' + s + '&body=' + b,
      app: 'mailto:' + ADDRESS + '?subject=' + s + '&body=' + b
    };
  }

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'kc-mail';
    dlg.setAttribute('aria-labelledby', 'kc-mail-title');
    dlg.innerHTML =
      '<div class="kc-mail-box">' +
        '<button type="button" class="kc-mail-x" data-close aria-label="Close"><i class="bi bi-x-lg" aria-hidden="true"></i></button>' +
        '<p class="kc-mail-kicker" data-i18n="mail.kicker">Email us</p>' +
        '<h2 id="kc-mail-title" class="kc-mail-title" data-i18n="mail.title">Send from where you check email</h2>' +
        '<p class="kc-mail-subject"></p>' +
        '<div class="kc-mail-list">' +
          '<a class="kc-mail-opt" data-kind="gmail" target="_blank" rel="noopener"><i class="bi bi-google" aria-hidden="true"></i><span data-i18n="mail.gmail">Gmail</span><i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>' +
          '<a class="kc-mail-opt" data-kind="outlook" target="_blank" rel="noopener"><i class="bi bi-microsoft" aria-hidden="true"></i><span data-i18n="mail.outlook">Outlook / Hotmail</span><i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>' +
          '<a class="kc-mail-opt" data-kind="app"><i class="bi bi-envelope" aria-hidden="true"></i><span data-i18n="mail.app">Mail app on this device</span><i class="bi bi-arrow-right" aria-hidden="true"></i></a>' +
        '</div>' +
        '<div class="kc-mail-copy">' +
          '<code>' + ADDRESS + '</code>' +
          '<button type="button" class="kc-mail-copybtn"><i class="bi bi-copy" aria-hidden="true"></i> <span data-i18n="mail.copy">Copy address</span></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dlg);
    if (window.KCi18n && window.KCi18n.apply) window.KCi18n.apply();

    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('[data-close]')) { dlg.close(); return; }
      var opt = e.target.closest('.kc-mail-opt');
      if (opt) setTimeout(function () { dlg.close(); }, 150);
      if (e.target.closest('.kc-mail-copybtn')) copy();
    });
  }

  function copy() {
    var btn = dlg.querySelector('.kc-mail-copybtn span');
    var done = function () {
      btn.textContent = t('mail.copied', 'Copied');
      dlg.querySelector('.kc-mail-copybtn').classList.add('is-done');
      setTimeout(function () {
        btn.textContent = t('mail.copy', 'Copy address');
        dlg.querySelector('.kc-mail-copybtn').classList.remove('is-done');
      }, 1800);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(ADDRESS).then(done, fallback);
    } else fallback();
    function fallback() {
      var r = document.createRange(); r.selectNodeContents(dlg.querySelector('.kc-mail-copy code'));
      var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      try { document.execCommand('copy'); done(); } catch (e) { /* the address stays selected */ }
    }
  }

  function open(href) {
    if (!dlg) build();
    var m = parse(href);
    var u = urls(m);
    dlg.querySelector('[data-kind="gmail"]').href = u.gmail;
    dlg.querySelector('[data-kind="outlook"]').href = u.outlook;
    dlg.querySelector('[data-kind="app"]').href = u.app;
    dlg.querySelector('.kc-mail-subject').textContent = m.subject;
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else { location.href = u.app; return; }
    dlg.querySelector('.kc-mail-opt').focus();
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a || a.closest('.kc-mail')) return;
    var href = a.getAttribute('href');
    if (href.slice(7).split('?')[0].toLowerCase() !== ADDRESS) return;
    e.preventDefault();
    open(href);
  });

  // the small copy button beside the address in the contact section
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copy-email]');
    if (!b) return;
    var mark = function () { b.classList.add('is-done'); setTimeout(function () { b.classList.remove('is-done'); }, 1600); };
    var legacy = function () {
      var t = document.createElement('textarea'); t.value = ADDRESS; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { if (document.execCommand('copy')) mark(); } catch (err) { /* nothing */ }
      t.remove();
    };
    // the async clipboard can refuse (no focus, permissions): fall back to the old way
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(ADDRESS).then(mark, legacy);
    else legacy();
  });
})();
