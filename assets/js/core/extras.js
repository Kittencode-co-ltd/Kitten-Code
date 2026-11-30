/**
 * Kitten Code — small extras shared by every public page (loaded by layout.js):
 *   1. Site search      a search button in the header; "/" or Ctrl/⌘+K also opens it
 *   2. Theme song       a pill at the bottom-left that plays the Kitten Code song
 *                       (Thai version for Thai, international version otherwise)
 *   3. Bug Hunt         a tiny game behind a button above "back to top"
 * Strings come from assets/i18n/<lang>.json (search.*, music.*, game.*).
 */
(function () {
  'use strict';

  var script = document.currentScript;
  var ROOT = new URL('../../../', script ? script.src : location.href).href;
  var isHome = document.body.classList.contains('index-page');

  function raw(key) { return window.KCi18n ? window.KCi18n.t(key) : undefined; }
  function t(key, fallback) { var v = raw(key); return typeof v === 'string' && v ? v : fallback; }
  function lang() { return (window.KCi18n && window.KCi18n.lang) || document.documentElement.lang || 'en'; }
  function home(id) { return isHome ? '#' + id : ROOT + 'index.html#' + id; }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function make(html) {
    var box = document.createElement('div');
    box.innerHTML = html.trim();
    return box.firstChild;
  }
  // Translate only our own nodes (data-i18n text, data-i18n-ph placeholder, data-i18n-aria label)
  function all(root, sel) {
    var list = Array.prototype.slice.call(root.querySelectorAll(sel));
    if (root.matches && root.matches(sel)) list.unshift(root);
    return list;
  }
  function translate(root) {
    all(root, '[data-i18n]').forEach(function (n) {
      var v = raw(n.getAttribute('data-i18n'));
      if (typeof v === 'string' && v) n.textContent = v;
    });
    all(root, '[data-i18n-ph]').forEach(function (n) {
      n.setAttribute('placeholder', t(n.getAttribute('data-i18n-ph'), n.getAttribute('placeholder')));
    });
    all(root, '[data-i18n-aria]').forEach(function (n) {
      var v = t(n.getAttribute('data-i18n-aria'), n.getAttribute('aria-label'));
      n.setAttribute('aria-label', v);
      n.setAttribute('title', v);
    });
  }
  function lock(on) { document.documentElement.classList.toggle('kc-lock', on); }

  /* Cookie consent: { v, pref, media, at } in localStorage "kc-consent".
     Necessary storage (language, theme, this choice) is always on. */
  var CONSENT = 'kc-consent';
  function consent() {
    try { var c = JSON.parse(localStorage.getItem(CONSENT) || 'null'); return c && c.v === 1 ? c : null; } catch (e) { return null; }
  }
  function allowed(kind) { var c = consent(); return !!(c && c[kind]); }
  function saveConsent(pref, media) {
    try { localStorage.setItem(CONSENT, JSON.stringify({ v: 1, pref: !!pref, media: !!media, at: new Date().toISOString() })); } catch (e) { }
    if (!pref) {
      try { ['kc-music', 'kc-bughunt-best'].forEach(function (k) { localStorage.removeItem(k); }); sessionStorage.removeItem('kc-music-time'); } catch (e) { }
    }
    document.dispatchEvent(new CustomEvent('kc:consent', { detail: consent() }));
  }

  /* ------------------------------------------------------------------
   * 1. Site search
   * ------------------------------------------------------------------ */
  var SERVICES = [
    ['web_app', 'web-app', 'bi-display'], ['mobile_app', 'mobile-app', 'bi-phone'], ['chatbot', 'chatbot', 'bi-robot'],
    ['ai_training', 'ai-training', 'bi-mortarboard'], ['erp', 'erp', 'bi-cpu'], ['system_analysis', 'system-analysis', 'bi-diagram-3'],
    ['data_analysis', 'data-analysis', 'bi-graph-up-arrow'], ['multimedia_production', 'multimedia-production', 'bi-film'],
    ['consult', 'consult', 'bi-people'], ['workshops', 'workshops', 'bi-easel'], ['rnd', 'rnd', 'bi-cup-hot'],
    ['pc_build', 'pc-build', 'bi-pc-display'], ['phone_repair', 'phone-repair', 'bi-phone-vibrate'], ['pc_repair', 'pc-repair', 'bi-tools']
  ];
  // [section id, title key, text keys, icon]
  var SECTIONS = [
    ['about', 'about.heading', ['about.description', 'about.mission_heading'], 'bi-info-circle'],
    ['vision', 'vision.label', ['vision.statement', 'values.subheading'], 'bi-eye'],
    ['services-2', 'services.heading', ['services.check_subheading', 'services.cta.text'], 'bi-grid'],
    ['process', 'process.heading', ['process.subheading', 'process.s1.title', 'process.s2.title', 'process.s3.title', 'process.s4.title', 'process.s5.title'], 'bi-signpost-split'],
    ['product', 'products.heading', ['products.subheading', 'fufu.intro'], 'bi-box-seam'],
    ['tech', 'tech.heading', ['tech.subheading'], 'bi-stack'],
    ['portfolio', 'portfolio.heading', ['portfolio.subheading'], 'bi-images'],
    ['credentials', 'credentials.heading', ['credentials.subheading'], 'bi-award'],
    ['journey', 'timeline.heading', ['timeline.subheading'], 'bi-clock-history'],
    ['team', 'team.heading', ['team.subheading'], 'bi-people-fill'],
    ['payment', 'payment.heading', ['payment.subheading'], 'bi-credit-card'],
    ['contact', 'contact.heading', ['contact.email_hint', 'contact.call_title', 'contact.address_title'], 'bi-envelope']
  ];
  var EXTRA_WORDS = {
    contact: 'email mail kittencode.co.ltd@gmail.com phone call +66 080 885 0555 0808850555 phitsanulok พิษณุโลก อีเมล เบอร์ โทร',
    team: 'Pimsiree Supawit Chaiyakan Paphawadee Yanisa Chanon Patcharee Natchanon CEO CTO',
    product: 'FUFU Pet Care app แอป',
    payment: 'kbank kasikorn krungthai ktb alipay paypal bank transfer qr กสิกร กรุงไทย โอน',
    credentials: 'depa ip mart asean copyright dbd ลิขสิทธิ์ รางวัล'
  };

  function buildIndex() {
    var items = [];
    SERVICES.forEach(function (s) {
      var feats = raw('services.list.' + s[0] + '.features');
      items.push({
        title: t('services.list.' + s[0] + '.title', s[1].replace(/-/g, ' ')),
        body: [t('services.list.' + s[0] + '.description', ''), Array.isArray(feats) ? feats.join(' · ') : ''].join(' '),
        extra: s[1].replace(/-/g, ' ') + ' ' + t('services.list.' + s[0] + '.price', ''),
        href: ROOT + 'services/service-' + s[1] + '.html',
        icon: s[2]
      });
    });
    SECTIONS.forEach(function (s) {
      items.push({
        title: t(s[1], s[0]),
        body: s[2].map(function (k) { return t(k, ''); }).join(' · '),
        extra: s[0] + ' ' + (EXTRA_WORDS[s[0]] || ''),
        href: home(s[0]),
        icon: s[3]
      });
    });
    [['privacy', 'bi-shield-lock', 'privacy personal data pdpa ความเป็นส่วนตัว ข้อมูลส่วนบุคคล'],
     ['terms', 'bi-file-earmark-text', 'terms conditions contract warranty payment ข้อกำหนด เงื่อนไข สัญญา'],
     ['cookies', 'bi-cookie', 'cookie cookies storage คุกกี้']].forEach(function (p) {
      items.push({ title: t('policy.' + p[0] + '_title', p[0]), body: '', extra: p[2], href: ROOT + p[0] + '.html', icon: p[1] });
    });
    items.push({ title: t('footer.trust', 'Trust & data care'), body: t('trust.intro', ''), extra: 'trust privacy data nda security', href: ROOT + 'trust.html', icon: 'bi-shield-check' });
    return items;
  }

  function searchUI() {
    var tools = document.querySelector('.header-tools');
    if (!tools) return;
    var btn = make('<button type="button" class="kc-search-btn" aria-label="Search" data-i18n-aria="search.open"><i class="bi bi-search" aria-hidden="true"></i></button>');
    tools.insertBefore(btn, tools.firstChild);

    var dlg = make(
      '<div class="kc-search" hidden>' +
      '<div class="kc-search-box" role="dialog" aria-modal="true" aria-label="Search" data-i18n-aria="search.title">' +
      '<div class="kc-search-bar"><i class="bi bi-search" aria-hidden="true"></i>' +
      '<input type="search" autocomplete="off" spellcheck="false" placeholder="Search" data-i18n-ph="search.placeholder" aria-label="Search" data-i18n-aria="search.title">' +
      '<button type="button" class="kc-search-close" aria-label="Close" data-i18n-aria="search.close"><kbd>Esc</kbd></button></div>' +
      '<div class="kc-search-body">' +
      '<div class="kc-search-start"><p class="kc-search-label" data-i18n="search.suggest">Popular</p><div class="kc-search-chips"></div></div>' +
      '<ul class="kc-search-results" role="listbox"></ul>' +
      '<p class="kc-search-empty" hidden><span data-i18n="search.empty">Nothing found.</span> <a href="mailto:kittencode.co.ltd@gmail.com?subject=Project%20inquiry">kittencode.co.ltd@gmail.com</a></p>' +
      '</div></div></div>'
    );
    document.body.appendChild(dlg);
    translate(btn);
    translate(dlg);

    var input = dlg.querySelector('input');
    var list = dlg.querySelector('.kc-search-results');
    var start = dlg.querySelector('.kc-search-start');
    var empty = dlg.querySelector('.kc-search-empty');
    var chips = dlg.querySelector('.kc-search-chips');
    var index = [], active = -1;

    function chipsFill() {
      var pick = ['web_app', 'mobile_app', 'pc_repair', 'phone_repair', 'multimedia_production', 'consult'];
      chips.innerHTML = pick.map(function (k) {
        return '<button type="button">' + escapeHtml(t('services.list.' + k + '.title', k)) + '</button>';
      }).join('') + '<button type="button">' + escapeHtml(t('contact.heading', 'Contact')) + '</button>';
    }

    function highlight(text, words) {
      var out = escapeHtml(text);
      words.forEach(function (w) {
        if (!w) return;
        var safe = escapeHtml(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out.replace(new RegExp('(' + safe + ')', 'ig'), '<mark>$1</mark>');
      });
      return out;
    }

    function snippet(body, words) {
      var lower = body.toLowerCase();
      var at = -1;
      words.some(function (w) { at = lower.indexOf(w); return at >= 0; });
      if (at < 0) return body.slice(0, 110) + (body.length > 110 ? '…' : '');
      var from = Math.max(0, at - 40);
      return (from > 0 ? '…' : '') + body.slice(from, from + 120) + (from + 120 < body.length ? '…' : '');
    }

    function run() {
      var q = input.value.trim().toLowerCase();
      active = -1;
      if (!q) {
        start.hidden = false; list.innerHTML = ''; empty.hidden = true;
        return;
      }
      var words = q.split(/\s+/).filter(Boolean);
      var hits = index.map(function (it) {
        var title = it.title.toLowerCase();
        var hay = (it.title + ' ' + it.body + ' ' + it.extra).toLowerCase();
        if (!words.every(function (w) { return hay.indexOf(w) >= 0; })) return null;
        var score = title.indexOf(q) >= 0 ? 10 : 0;
        words.forEach(function (w) { score += title.indexOf(w) >= 0 ? 3 : 1; });
        return { it: it, score: score };
      }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).slice(0, 8);

      start.hidden = true;
      empty.hidden = hits.length > 0;
      list.innerHTML = hits.map(function (h, i) {
        return '<li role="option"><a class="kc-search-item" href="' + h.it.href + '" style="--i:' + i + '">' +
          '<span class="kc-search-ico"><i class="bi ' + h.it.icon + '" aria-hidden="true"></i></span>' +
          '<span class="kc-search-text"><strong>' + highlight(h.it.title, words) + '</strong>' +
          '<small>' + highlight(snippet(h.it.body, words), words) + '</small></span>' +
          '<i class="bi bi-arrow-return-left kc-search-enter" aria-hidden="true"></i></a></li>';
      }).join('');
    }

    function setActive(i) {
      var links = list.querySelectorAll('a');
      if (!links.length) return;
      active = (i + links.length) % links.length;
      links.forEach(function (a, n) { a.classList.toggle('is-active', n === active); });
      links[active].scrollIntoView({ block: 'nearest' });
    }

    function open() {
      index = buildIndex();
      chipsFill();
      translate(dlg);
      dlg.hidden = false;
      lock(true);
      requestAnimationFrame(function () { dlg.classList.add('open'); input.focus(); input.select(); });
      run();
    }
    function close() {
      dlg.classList.remove('open');
      lock(false);
      setTimeout(function () { dlg.hidden = true; }, 200);
      btn.focus({ preventScroll: true });
    }

    btn.addEventListener('click', open);
    dlg.querySelector('.kc-search-close').addEventListener('click', close);
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) close();
      var chip = e.target.closest('.kc-search-chips button');
      if (chip) { input.value = chip.textContent; run(); input.focus(); }
      if (e.target.closest('.kc-search-item')) close();
    });
    input.addEventListener('input', run);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Enter') {
        var links = list.querySelectorAll('a');
        var go = links[active >= 0 ? active : 0];
        if (go) { e.preventDefault(); close(); location.href = go.href; }
      }
    });
    document.addEventListener('keydown', function (e) {
      var typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName);
      if (e.key === 'Escape' && !dlg.hidden) { close(); return; }
      if (dlg.hidden && ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) {
        e.preventDefault(); open();
      }
    });
    document.addEventListener('kc:langchange', function () { translate(btn); translate(dlg); if (!dlg.hidden) { index = buildIndex(); chipsFill(); run(); } });
  }

  /* ------------------------------------------------------------------
   * 2. Theme song
   * ------------------------------------------------------------------ */
  function musicUI() {
    var KEY = 'kc-music', TIME = 'kc-music-time';
    var btn = make(
      '<button type="button" class="kc-music" aria-pressed="false" aria-label="Play music" data-i18n-aria="music.play">' +
      '<i class="bi bi-volume-mute" aria-hidden="true"></i>' +
      '<span class="kc-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
      '<span class="kc-music-name" data-i18n="music.title">Kitten Code Theme Song</span></button>'
    );
    document.body.appendChild(btn);
    translate(btn);

    var audio = new Audio();
    audio.loop = true;
    audio.preload = 'none';
    var playing = false, fadeTimer;

    function src() { return ROOT + 'assets/audio/kitten-code-theme-' + (lang() === 'th' ? 'th' : 'en') + '.mp3'; }
    function store(k, v) { if (!allowed('pref')) return; try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } }
    function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function session(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }

    function fade(to, then) {
      clearInterval(fadeTimer);
      fadeTimer = setInterval(function () {
        var v = audio.volume + (to > audio.volume ? 0.05 : -0.05);
        if ((to > audio.volume && v >= to) || (to <= audio.volume && v <= to)) {
          audio.volume = to; clearInterval(fadeTimer); if (then) then();
        } else audio.volume = Math.max(0, Math.min(1, v));
      }, 40);
    }
    function render() {
      btn.classList.toggle('is-on', playing);
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      btn.setAttribute('data-i18n-aria', playing ? 'music.pause' : 'music.play');
      btn.querySelector('.bi').className = 'bi ' + (playing ? 'bi-volume-up' : 'bi-volume-mute');
      translate(btn);
    }
    function play(fromTime) {
      var want = src();
      if (audio.src !== want) { audio.src = want; if (fromTime) audio.currentTime = fromTime; }
      audio.volume = 0;
      return audio.play().then(function () {
        playing = true; render(); fade(0.45); store(KEY, 'on');
      });
    }
    function pause() {
      playing = false; render(); store(KEY, 'off');
      fade(0, function () { audio.pause(); });
    }

    btn.addEventListener('click', function () {
      if (playing) pause();
      else play().catch(function () { });
    });

    // keep the song going across pages if the visitor switched it on
    window.addEventListener('pagehide', function () { if (playing && allowed('pref')) session(TIME, String(audio.currentTime)); });
    if (read(KEY) === 'on') {
      var resumeAt = parseFloat(session(TIME) || '0') || 0;
      play(resumeAt).catch(function () {
        // browsers block sound until the visitor interacts: start on the first tap or key press
        var once = function () {
          document.removeEventListener('pointerdown', once, true);
          document.removeEventListener('keydown', once, true);
          if (!playing && read(KEY) === 'on') play(resumeAt).catch(function () { });
        };
        document.addEventListener('pointerdown', once, true);
        document.addEventListener('keydown', once, true);
      });
    }
    // switch to the Thai / international version when the language changes
    document.addEventListener('kc:langchange', function () {
      translate(btn);
      if (playing && audio.src !== src()) { audio.src = src(); audio.play().catch(function () { }); }
    });
  }

  /* ------------------------------------------------------------------
   * 3. Bug Hunt: catch bugs, dodge fire
   * ------------------------------------------------------------------ */
  function gameUI() {
    var BEST = 'kc-bughunt-best';
    var btn = make('<button type="button" class="kc-game-btn" aria-expanded="false" aria-label="Mini game" data-i18n-aria="game.open"><i class="bi bi-controller" aria-hidden="true"></i></button>');
    var panel = make(
      '<div class="kc-game" hidden role="dialog" aria-label="Bug Hunt" data-i18n-aria="game.title">' +
      '<div class="kc-game-head"><strong data-i18n="game.title">Bug Hunt</strong>' +
      '<span class="kc-game-stats"><span><span data-i18n="game.score">Score</span> <b class="kc-score">0</b></span>' +
      '<span><span data-i18n="game.best">Best</span> <b class="kc-best">0</b></span><span class="kc-lives" aria-label="Lives" data-i18n-aria="game.lives"></span></span>' +
      '<button type="button" class="kc-game-close" aria-label="Close" data-i18n-aria="game.close"><i class="bi bi-x-lg"></i></button></div>' +
      '<div class="kc-game-stage"><canvas width="300" height="340"></canvas>' +
      '<div class="kc-game-cover"><p class="kc-game-big" data-i18n="game.title">Bug Hunt</p>' +
      '<p class="kc-game-hint" data-i18n="game.hint">Catch the bugs, dodge the fire.</p>' +
      '<button type="button" class="btn-kc kc-game-start" data-i18n="game.start">Start</button></div></div></div>'
    );
    document.body.appendChild(btn);
    document.body.appendChild(panel);
    translate(btn);
    translate(panel);

    var canvas = panel.querySelector('canvas');
    var ctx = canvas.getContext('2d');
    var W = 300, H = 340, dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
    var cover = panel.querySelector('.kc-game-cover');
    var startBtn = panel.querySelector('.kc-game-start');
    var scoreEl = panel.querySelector('.kc-score');
    var bestEl = panel.querySelector('.kc-best');
    var livesEl = panel.querySelector('.kc-lives');

    function readBest() { try { return parseInt(localStorage.getItem(BEST) || '0', 10) || 0; } catch (e) { return 0; } }
    function saveBest(v) { if (!allowed('pref')) return; try { localStorage.setItem(BEST, String(v)); } catch (e) { } }

    var state = { running: false, x: W / 2, target: W / 2, items: [], score: 0, lives: 3, spawn: 0, last: 0, pops: [] };
    var keys = {};
    bestEl.textContent = readBest();

    function hearts() { livesEl.textContent = '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, 3 - state.lives)); }
    hearts();

    function reset() {
      state.running = true; state.items = []; state.pops = [];
      state.score = 0; state.lives = 3; state.spawn = 0; state.last = performance.now();
      state.x = state.target = W / 2;
      scoreEl.textContent = '0'; hearts();
      cover.hidden = true;
      requestAnimationFrame(loop);
    }

    function spawn() {
      var r = Math.random();
      var kind = r < 0.68 ? 'bug' : r < 0.9 ? 'fire' : 'fish';
      var speed = 1.4 + Math.min(state.score, 60) * 0.045 + Math.random() * 0.8;
      state.items.push({ kind: kind, x: 16 + Math.random() * (W - 32), y: -20, v: speed, wob: Math.random() * 6.28 });
    }

    function gameOver() {
      state.running = false;
      var best = readBest();
      if (state.score > best) { saveBest(state.score); bestEl.textContent = state.score; }
      cover.querySelector('.kc-game-big').setAttribute('data-i18n', 'game.over');
      cover.querySelector('.kc-game-hint').textContent = t('game.score', 'Score') + ' ' + state.score;
      cover.querySelector('.kc-game-hint').removeAttribute('data-i18n');
      startBtn.setAttribute('data-i18n', 'game.again');
      translate(cover);
      cover.hidden = false;
      startBtn.focus();
    }

    var GLYPH = { bug: '🐞', fire: '🔥', fish: '🐟' };

    function draw() {
      ctx.clearRect(0, 0, W, H);
      // quiet dot grid
      ctx.fillStyle = 'rgba(128,128,128,0.18)';
      for (var gx = 15; gx < W; gx += 30) for (var gy = 15; gy < H; gy += 30) ctx.fillRect(gx, gy, 1.5, 1.5);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#000'; // emoji keep their own colours, but take the alpha of fillStyle
      ctx.font = '22px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      state.items.forEach(function (it) { ctx.fillText(GLYPH[it.kind], it.x + Math.sin(it.wob) * 3, it.y); });
      // the cat
      ctx.font = '34px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      ctx.fillText('🐱', state.x, H - 26);
      // little score pops
      ctx.font = 'bold 14px Inter, system-ui, sans-serif';
      state.pops.forEach(function (p) {
        ctx.globalAlpha = Math.max(0, p.life / 30);
        ctx.fillStyle = p.good ? '#ff4a17' : '#888';
        ctx.fillText(p.text, p.x, p.y);
      });
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      if (!state.running) { draw(); return; }
      var dt = Math.min(2.5, (now - state.last) / 16.67);
      state.last = now;
      if (keys.ArrowLeft) state.target -= 7 * dt;
      if (keys.ArrowRight) state.target += 7 * dt;
      state.target = Math.max(20, Math.min(W - 20, state.target));
      state.x += (state.target - state.x) * Math.min(1, 0.35 * dt);

      state.spawn -= dt;
      if (state.spawn <= 0) { spawn(); state.spawn = Math.max(16, 46 - state.score * 0.5); }

      for (var i = state.items.length - 1; i >= 0; i--) {
        var it = state.items[i];
        it.y += it.v * dt; it.wob += 0.08 * dt;
        var caught = it.y > H - 48 && it.y < H - 8 && Math.abs(it.x - state.x) < 26;
        if (caught) {
          state.items.splice(i, 1);
          if (it.kind === 'fire') { state.lives--; hearts(); state.pops.push({ x: it.x, y: H - 60, text: '−♥', life: 30, good: false }); }
          else {
            var add = it.kind === 'fish' ? 3 : 1;
            state.score += add; scoreEl.textContent = state.score;
            state.pops.push({ x: it.x, y: H - 60, text: '+' + add, life: 30, good: true });
          }
        } else if (it.y > H + 20) {
          state.items.splice(i, 1);
        }
      }
      state.pops.forEach(function (p) { p.y -= 0.8 * dt; p.life -= dt; });
      state.pops = state.pops.filter(function (p) { return p.life > 0; });

      draw();
      if (state.lives <= 0) { gameOver(); return; }
      requestAnimationFrame(loop);
    }

    function pointer(e) {
      var r = canvas.getBoundingClientRect();
      state.target = (e.clientX - r.left) * (W / r.width);
    }
    canvas.addEventListener('pointermove', pointer);
    canvas.addEventListener('pointerdown', pointer);
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = true; e.preventDefault(); }
    });
    panel.addEventListener('keyup', function (e) { keys[e.key] = false; });

    function openPanel() {
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      btn.classList.add('is-open');
      requestAnimationFrame(function () { panel.classList.add('open'); startBtn.focus(); });
      draw();
    }
    function closePanel() {
      state.running = false;
      panel.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      btn.classList.remove('is-open');
      setTimeout(function () { panel.hidden = true; }, 220);
    }
    btn.addEventListener('click', function () { panel.hidden ? openPanel() : closePanel(); });
    panel.querySelector('.kc-game-close').addEventListener('click', closePanel);
    startBtn.addEventListener('click', function () { panel.focus(); reset(); });
    panel.setAttribute('tabindex', '-1');
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) closePanel(); });
    document.addEventListener('kc:langchange', function () { translate(btn); translate(panel); });
  }

  /* ------------------------------------------------------------------
   * 4. Cookie notice
   * ------------------------------------------------------------------ */
  function consentUI() {
    var box = make(
      '<div class="kc-consent" hidden role="dialog" aria-live="polite" aria-label="Cookies" data-i18n-aria="consent.title">' +
      '<p class="kc-consent-title" data-i18n="consent.title">Cookies on this site</p>' +
      '<p class="kc-consent-text"><span data-i18n="consent.text">We only save what the site needs.</span> ' +
      '<a href="' + ROOT + 'cookies.html" data-i18n="consent.policy">Cookie Policy</a></p>' +
      '<div class="kc-consent-opts" hidden>' +
      '<label class="kc-opt"><span><strong data-i18n="consent.necessary_title">Necessary</strong><small data-i18n="consent.necessary_desc">Always on.</small></span>' +
      '<input type="checkbox" checked disabled><i aria-hidden="true"></i></label>' +
      '<label class="kc-opt"><span><strong data-i18n="consent.pref_title">Preferences</strong><small data-i18n="consent.pref_desc">Song and game score.</small></span>' +
      '<input type="checkbox" data-kind="pref"><i aria-hidden="true"></i></label>' +
      '<label class="kc-opt"><span><strong data-i18n="consent.media_title">External media</strong><small data-i18n="consent.media_desc">YouTube video.</small></span>' +
      '<input type="checkbox" data-kind="media"><i aria-hidden="true"></i></label>' +
      '</div>' +
      '<div class="kc-consent-actions">' +
      '<button type="button" class="kc-btn-plain" data-act="necessary" data-i18n="consent.necessary">Necessary only</button>' +
      '<button type="button" class="kc-btn-plain" data-act="choose" data-i18n="consent.settings">Choose</button>' +
      '<button type="button" class="kc-btn-plain" data-act="save" data-i18n="consent.save" hidden>Save choices</button>' +
      '<button type="button" class="btn-kc kc-btn-main" data-act="all" data-i18n="consent.accept">Allow all</button>' +
      '</div></div>'
    );
    document.body.appendChild(box);
    translate(box);
    var opts = box.querySelector('.kc-consent-opts');
    var pref = box.querySelector('[data-kind="pref"]');
    var media = box.querySelector('[data-kind="media"]');

    function show(expanded) {
      var c = consent();
      pref.checked = c ? c.pref : false;
      media.checked = c ? c.media : false;
      opts.hidden = !expanded;
      box.querySelector('[data-act="choose"]').hidden = !!expanded;
      box.querySelector('[data-act="save"]').hidden = !expanded;
      translate(box);
      box.hidden = false;
      requestAnimationFrame(function () { box.classList.add('open'); });
    }
    function hide() {
      box.classList.remove('open');
      setTimeout(function () { box.hidden = true; }, 220);
    }
    box.addEventListener('click', function (e) {
      var act = e.target.closest('[data-act]');
      if (!act) return;
      var a = act.getAttribute('data-act');
      if (a === 'all') { saveConsent(true, true); hide(); }
      else if (a === 'necessary') { saveConsent(false, false); hide(); }
      else if (a === 'choose') { show(true); }
      else if (a === 'save') { saveConsent(pref.checked, media.checked); hide(); }
    });
    // "Cookie settings" links (footer, cookie policy page)
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-open-consent]')) { e.preventDefault(); show(true); }
    });
    // Without "External media", the intro video opens on YouTube instead of playing inside the page
    document.addEventListener('click', function (e) {
      var v = e.target.closest && e.target.closest('a.glightbox[href*="youtube.com"], a.glightbox[href*="youtu.be"]');
      if (!v || allowed('media')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      window.open(v.href, '_blank', 'noopener');
    }, true);
    document.addEventListener('kc:langchange', function () { translate(box); });
    if (!consent()) setTimeout(function () { show(false); }, 900);
  }

  function init() {
    searchUI();
    musicUI();
    gameUI();
    consentUI();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
