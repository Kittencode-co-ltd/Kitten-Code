/**
 * Kitten Code — small extras shared by every public page (loaded by layout.js):
 *   1. Site index       titles and text of every page, for Ask to search
 *   2. Theme song       a pill at the bottom-left that plays the Kitten Code song
 *                       (Thai version for Thai, international version otherwise)
 *   3. Mini games       Bug Hunt, Snake and XO behind a button on the right-hand rail
 *   4. Cookie notice    asks once; optional storage waits for consent
 *   5. Ask              site search and chat assistant in one: the header search
 *                       button, "/" or Ctrl/⌘+K opens it
 * Strings come from assets/i18n/<lang>.json (ask.*, chat.*, music.*, game.*, consent.*).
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
   * 1. Site index: what Ask (section 5) searches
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
   * 3. Mini games: Bug Hunt, Snake, XO (one panel, three tabs)
   * ------------------------------------------------------------------ */
  function gameUI() {
    var btn = make('<button type="button" class="kc-game-btn" aria-expanded="false" aria-label="Mini game" data-i18n-aria="game.open"><i class="bi bi-controller" aria-hidden="true"></i></button>');
    var panel = make(
      '<div class="kc-game" hidden role="dialog" aria-label="Mini game" data-i18n-aria="game.open" tabindex="-1">' +
      '<div class="kc-game-head">' +
      '<div class="kc-game-tabs" role="tablist">' +
      '<button type="button" role="tab" data-game="bug" class="is-active" data-i18n="game.tab_bug">Bug Hunt</button>' +
      '<button type="button" role="tab" data-game="snake" data-i18n="game.tab_snake">Snake</button>' +
      '<button type="button" role="tab" data-game="xo" data-i18n="game.tab_xo">XO</button></div>' +
      '<button type="button" class="kc-game-close" aria-label="Close" data-i18n-aria="game.close"><i class="bi bi-x-lg"></i></button></div>' +
      '<div class="kc-game-stats"><span><span data-i18n="game.score">Score</span> <b class="kc-score">0</b></span>' +
      '<span><span data-i18n="game.best">Best</span> <b class="kc-best">0</b></span><span class="kc-lives"></span></div>' +
      '<div class="kc-game-stage"><canvas width="300" height="340"></canvas>' +
      '<div class="kc-xo" hidden role="grid"></div>' +
      '<div class="kc-game-cover"><p class="kc-game-big">Bug Hunt</p>' +
      '<p class="kc-game-hint"></p>' +
      '<button type="button" class="btn-kc kc-game-start" data-i18n="game.start">Start</button></div></div>' +
      '<div class="kc-pad" hidden aria-hidden="true">' +
      '<button type="button" data-dir="up"><i class="bi bi-caret-up-fill"></i></button>' +
      '<button type="button" data-dir="left"><i class="bi bi-caret-left-fill"></i></button>' +
      '<button type="button" data-dir="down"><i class="bi bi-caret-down-fill"></i></button>' +
      '<button type="button" data-dir="right"><i class="bi bi-caret-right-fill"></i></button></div>' +
      '</div>'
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
    var big = panel.querySelector('.kc-game-big');
    var hint = panel.querySelector('.kc-game-hint');
    var startBtn = panel.querySelector('.kc-game-start');
    var scoreEl = panel.querySelector('.kc-score');
    var bestEl = panel.querySelector('.kc-best');
    var livesEl = panel.querySelector('.kc-lives');
    var xoEl = panel.querySelector('.kc-xo');
    var pad = panel.querySelector('.kc-pad');
    var EMOJI = '22px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';

    function readBest(k) { try { return parseInt(localStorage.getItem(k) || '0', 10) || 0; } catch (e) { return 0; } }
    function saveBest(k, v) { if (!allowed('pref')) return; try { localStorage.setItem(k, String(v)); } catch (e) { } }

    var current = 'bug', running = false;
    var keys = {};

    function showCover(titleKey, titleFallback, hintText, hintKey, startKey) {
      big.setAttribute('data-i18n', titleKey); big.textContent = titleFallback;
      if (hintKey) { hint.setAttribute('data-i18n', hintKey); } else { hint.removeAttribute('data-i18n'); hint.textContent = hintText; }
      startBtn.setAttribute('data-i18n', startKey || 'game.start');
      translate(cover);
      cover.hidden = false;
    }
    function grid() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(128,128,128,0.18)';
      for (var gx = 10; gx < W; gx += 20) for (var gy = 10; gy < H; gy += 20) ctx.fillRect(gx, gy, 1.2, 1.2);
    }

    /* ---- Bug Hunt: catch bugs, dodge fire ---- */
    var bug = { x: W / 2, target: W / 2, items: [], score: 0, lives: 3, spawn: 0, last: 0, pops: [] };
    var GLYPH = { bug: '🐞', fire: '🔥', fish: '🐟' };
    function hearts() { livesEl.textContent = '♥'.repeat(Math.max(0, bug.lives)) + '♡'.repeat(Math.max(0, 3 - bug.lives)); }
    function bugStart() {
      bug.items = []; bug.pops = []; bug.score = 0; bug.lives = 3; bug.spawn = 0; bug.last = performance.now();
      bug.x = bug.target = W / 2; scoreEl.textContent = '0'; hearts();
      running = true; cover.hidden = true; requestAnimationFrame(bugLoop);
    }
    function bugDraw() {
      grid();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000';
      ctx.font = EMOJI;
      bug.items.forEach(function (it) { ctx.fillText(GLYPH[it.kind], it.x + Math.sin(it.wob) * 3, it.y); });
      ctx.font = '34px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      ctx.fillText('🐱', bug.x, H - 26);
      ctx.font = 'bold 14px Inter, system-ui, sans-serif';
      bug.pops.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.life / 30); ctx.fillStyle = p.good ? '#ff4a17' : '#888'; ctx.fillText(p.text, p.x, p.y); });
      ctx.globalAlpha = 1;
    }
    function bugLoop(now) {
      if (!running || current !== 'bug') return;
      var dt = Math.min(2.5, (now - bug.last) / 16.67); bug.last = now;
      if (keys.ArrowLeft) bug.target -= 7 * dt;
      if (keys.ArrowRight) bug.target += 7 * dt;
      bug.target = Math.max(20, Math.min(W - 20, bug.target));
      bug.x += (bug.target - bug.x) * Math.min(1, 0.35 * dt);
      bug.spawn -= dt;
      if (bug.spawn <= 0) {
        var r = Math.random();
        bug.items.push({ kind: r < 0.68 ? 'bug' : r < 0.9 ? 'fire' : 'fish', x: 16 + Math.random() * (W - 32), y: -20,
          v: 1.4 + Math.min(bug.score, 60) * 0.045 + Math.random() * 0.8, wob: Math.random() * 6.28 });
        bug.spawn = Math.max(16, 46 - bug.score * 0.5);
      }
      for (var i = bug.items.length - 1; i >= 0; i--) {
        var it = bug.items[i];
        it.y += it.v * dt; it.wob += 0.08 * dt;
        if (it.y > H - 48 && it.y < H - 8 && Math.abs(it.x - bug.x) < 26) {
          bug.items.splice(i, 1);
          if (it.kind === 'fire') { bug.lives--; hearts(); bug.pops.push({ x: it.x, y: H - 60, text: '−♥', life: 30, good: false }); }
          else { var add = it.kind === 'fish' ? 3 : 1; bug.score += add; scoreEl.textContent = bug.score; bug.pops.push({ x: it.x, y: H - 60, text: '+' + add, life: 30, good: true }); }
        } else if (it.y > H + 20) bug.items.splice(i, 1);
      }
      bug.pops.forEach(function (p) { p.y -= 0.8 * dt; p.life -= dt; });
      bug.pops = bug.pops.filter(function (p) { return p.life > 0; });
      bugDraw();
      if (bug.lives <= 0) { end('kc-bughunt-best', bug.score); return; }
      requestAnimationFrame(bugLoop);
    }

    /* ---- Snake: eat fish, grow, avoid walls and yourself ---- */
    var C = 20, COLS = W / C, ROWS = H / C;
    var snake = { body: [], dir: 'right', next: 'right', food: null, score: 0, timer: null };
    var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    var OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
    function placeFood() {
      var free;
      do { free = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }; }
      while (snake.body.some(function (b) { return b.x === free.x && b.y === free.y; }));
      snake.food = free;
    }
    function snakeDraw() {
      grid();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.font = '16px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      if (snake.food) ctx.fillText('🐟', snake.food.x * C + C / 2, snake.food.y * C + C / 2 + 1);
      snake.body.forEach(function (b, i) {
        ctx.fillStyle = i === 0 ? '#e23d0e' : 'rgba(255, 74, 23,' + Math.max(0.35, 1 - i * 0.03) + ')';
        var pad = i === 0 ? 1 : 2;
        if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(b.x * C + pad, b.y * C + pad, C - pad * 2, C - pad * 2, 5); ctx.fill(); }
        else ctx.fillRect(b.x * C + pad, b.y * C + pad, C - pad * 2, C - pad * 2);
      });
      if (snake.body[0]) { // eyes
        var h = snake.body[0], d = DIRS[snake.dir];
        ctx.fillStyle = '#fff';
        var ex = h.x * C + C / 2 + d[0] * 4, ey = h.y * C + C / 2 + d[1] * 4;
        ctx.fillRect(ex - 4 + (d[1] ? 0 : 0), ey - 4 + (d[0] ? 0 : 0), 2.5, 2.5);
        ctx.fillRect(ex + 2, ey + 2, 2.5, 2.5);
      }
    }
    function snakeStep() {
      if (!running || current !== 'snake') return;
      if (OPP[snake.next] !== snake.dir) snake.dir = snake.next;
      var d = DIRS[snake.dir], head = { x: snake.body[0].x + d[0], y: snake.body[0].y + d[1] };
      var hit = head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS ||
        snake.body.some(function (b) { return b.x === head.x && b.y === head.y; });
      if (hit) { snakeDraw(); end('kc-snake-best', snake.score); return; }
      snake.body.unshift(head);
      if (snake.food && head.x === snake.food.x && head.y === snake.food.y) {
        snake.score++; scoreEl.textContent = snake.score; placeFood();
      } else snake.body.pop();
      snakeDraw();
      snake.timer = setTimeout(snakeStep, Math.max(70, 150 - snake.score * 4));
    }
    function snakeStart() {
      var mx = Math.floor(COLS / 2), my = Math.floor(ROWS / 2);
      snake.body = [{ x: mx, y: my }, { x: mx - 1, y: my }, { x: mx - 2, y: my }];
      snake.dir = snake.next = 'right'; snake.score = 0; scoreEl.textContent = '0';
      placeFood(); running = true; cover.hidden = true; clearTimeout(snake.timer); snakeStep();
    }
    function turn(dir) { if (current === 'snake' && DIRS[dir]) snake.next = dir; }

    /* ---- XO: you are X, the computer is O ---- */
    var xo = { cells: [], over: false, tally: { w: 0, l: 0, d: 0 } };
    var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    function winner(c) {
      for (var i = 0; i < LINES.length; i++) { var l = LINES[i]; if (c[l[0]] && c[l[0]] === c[l[1]] && c[l[0]] === c[l[2]]) return { mark: c[l[0]], line: l }; }
      return c.every(Boolean) ? { mark: 'draw' } : null;
    }
    function cpuMove() {
      var c = xo.cells, free = c.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i >= 0; });
      function finds(mark) {
        for (var i = 0; i < free.length; i++) { var t = c.slice(); t[free[i]] = mark; var w = winner(t); if (w && w.mark === mark) return free[i]; }
        return -1;
      }
      var m = finds('O'); if (m < 0) m = finds('X');
      // now and then the computer misses a block, so the game stays winnable
      if (m >= 0 && Math.random() < 0.12 && finds('O') < 0) m = -1;
      if (m < 0 && !c[4]) m = 4;
      if (m < 0) { var corners = [0, 2, 6, 8].filter(function (i) { return !c[i]; }); if (corners.length) m = corners[Math.floor(Math.random() * corners.length)]; }
      if (m < 0) m = free[Math.floor(Math.random() * free.length)];
      return m;
    }
    function xoStats() {
      livesEl.textContent = '';
      scoreEl.textContent = xo.tally.w + ' / ' + xo.tally.l + ' / ' + xo.tally.d;
    }
    function xoRender(win) {
      xoEl.innerHTML = xo.cells.map(function (v, i) {
        var hot = win && win.line && win.line.indexOf(i) >= 0;
        return '<button type="button" role="gridcell" data-i="' + i + '" class="' + (v ? 'is-' + v.toLowerCase() : '') + (hot ? ' is-win' : '') + '"' +
          (v || xo.over ? ' disabled' : '') + ' aria-label="' + (v || (i + 1)) + '">' + (v === 'X' ? '✕' : v === 'O' ? '○' : '') + '</button>';
      }).join('');
    }
    function xoFinish(w) {
      xo.over = true;
      var key = w.mark === 'X' ? 'game.you_win' : w.mark === 'O' ? 'game.cpu_win' : 'game.draw';
      xo.tally[w.mark === 'X' ? 'w' : w.mark === 'O' ? 'l' : 'd']++;
      xoStats(); xoRender(w);
      setTimeout(function () { showCover(key, '', '', 'game.xo_hint', 'game.again'); }, 650);
    }
    function xoStart() {
      xo.cells = Array(9).fill(''); xo.over = false;
      cover.hidden = true; xoStats(); xoRender();
    }
    xoEl.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-i]');
      if (!b || xo.over) return;
      var i = +b.getAttribute('data-i');
      if (xo.cells[i]) return;
      xo.cells[i] = 'X';
      var w = winner(xo.cells);
      if (w) { xoFinish(w); return; }
      xo.over = true; xoRender(); // lock while the computer "thinks"
      setTimeout(function () {
        xo.over = false;
        xo.cells[cpuMove()] = 'O';
        var w2 = winner(xo.cells);
        if (w2) xoFinish(w2); else xoRender();
      }, 380);
    });

    /* ---- shared ---- */
    function end(bestKey, score) {
      running = false;
      if (score > readBest(bestKey)) { saveBest(bestKey, score); bestEl.textContent = score; }
      showCover('game.over', 'Game over', t('game.score', 'Score') + ' ' + score, null, 'game.again');
      startBtn.focus();
    }
    var INFO = {
      bug: { title: 'game.title', hint: 'game.hint', best: 'kc-bughunt-best' },
      snake: { title: 'game.snake_title', hint: 'game.snake_hint', best: 'kc-snake-best' },
      xo: { title: 'game.xo_title', hint: 'game.xo_hint', best: null }
    };
    function select(name) {
      running = false; clearTimeout(snake.timer);
      current = name;
      panel.querySelectorAll('[data-game]').forEach(function (b) {
        var on = b.getAttribute('data-game') === name;
        b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      var info = INFO[name];
      canvas.hidden = name === 'xo';
      xoEl.hidden = name !== 'xo';
      pad.hidden = name !== 'snake';
      panel.classList.toggle('is-xo', name === 'xo');
      panel.querySelector('.kc-best').parentNode.hidden = !info.best;
      var scoreLabel = panel.querySelector('.kc-game-stats [data-i18n="game.score"], .kc-game-stats [data-i18n="game.tally"]');
      scoreLabel.setAttribute('data-i18n', name === 'xo' ? 'game.tally' : 'game.score');
      translate(scoreLabel.parentNode);
      bestEl.textContent = info.best ? readBest(info.best) : '';
      scoreEl.textContent = '0';
      livesEl.textContent = '';
      if (name === 'bug') { hearts(); bugDraw(); }
      if (name === 'snake') { snake.body = []; snake.food = null; snakeDraw(); }
      if (name === 'xo') { xo.cells = Array(9).fill(''); xo.over = true; xoRender(); xoStats(); }
      showCover(info.title, '', '', info.hint, 'game.start');
    }
    panel.querySelectorAll('[data-game]').forEach(function (b) {
      b.addEventListener('click', function () { select(b.getAttribute('data-game')); });
    });
    startBtn.addEventListener('click', function () {
      panel.focus();
      if (current === 'bug') bugStart(); else if (current === 'snake') snakeStart(); else xoStart();
    });

    // controls
    canvas.addEventListener('pointermove', function (e) {
      if (current !== 'bug') return;
      var r = canvas.getBoundingClientRect(); bug.target = (e.clientX - r.left) * (W / r.width);
    });
    var swipe = null;
    canvas.addEventListener('pointerdown', function (e) {
      if (current === 'bug') { var r = canvas.getBoundingClientRect(); bug.target = (e.clientX - r.left) * (W / r.width); }
      else swipe = { x: e.clientX, y: e.clientY };
    });
    canvas.addEventListener('pointerup', function (e) {
      if (!swipe || current !== 'snake') return;
      var dx = e.clientX - swipe.x, dy = e.clientY - swipe.y; swipe = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    });
    pad.addEventListener('click', function (e) { var b = e.target.closest('[data-dir]'); if (b) turn(b.getAttribute('data-dir')); });
    var KEYDIR = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
    panel.addEventListener('keydown', function (e) {
      if (current === 'snake' && KEYDIR[e.key]) { turn(KEYDIR[e.key]); e.preventDefault(); }
      if (current === 'bug' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { keys[e.key] = true; e.preventDefault(); }
    });
    panel.addEventListener('keyup', function (e) { keys[e.key] = false; });

    function openPanel() {
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      btn.classList.add('is-open');
      select(current);
      requestAnimationFrame(function () { panel.classList.add('open'); startBtn.focus(); });
    }
    function closePanel() {
      running = false; clearTimeout(snake.timer);
      panel.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      btn.classList.remove('is-open');
      setTimeout(function () { panel.hidden = true; }, 220);
    }
    btn.addEventListener('click', function () { panel.hidden ? openPanel() : closePanel(); });
    panel.querySelector('.kc-game-close').addEventListener('click', closePanel);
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

  /* ------------------------------------------------------------------
   * 5. Ask: site search and the chat assistant in one place.
   * The search button in the header, "/" or Ctrl/⌘+K opens it. It starts as one big
   * message box; the first message turns it into a conversation.
   * Answers come from the site's own content (services, prices,
   * process, contact, payment) in the visitor's language, and every
   * answer lists the closest pages on the site, which is the search.
   * No server, no AI service: nothing typed here leaves the browser.
   * ------------------------------------------------------------------ */
  var MAIL = 'mailto:kittencode.co.ltd@gmail.com?subject=Project%20inquiry';
  var ALIASES = {
    web_app: ['เว็บ', 'website', 'web app', 'web', '网站', 'ウェブ', 'サイト', '웹'],
    mobile_app: ['แอป', 'แอพ', 'mobile app', 'app', 'ios', 'android', '应用', 'アプリ', '앱'],
    chatbot: ['แชทบอท', 'แชตบอต', 'chatbot', 'bot', '聊天机器人', 'チャットボット', '챗봇'],
    ai_training: ['อบรม', 'training', 'course', '培训', '研修', '교육'],
    erp: ['erp', 'crm', 'pos', 'ระบบขาย', 'หน้าร้าน'],
    system_analysis: ['วิเคราะห์ระบบ', 'system analysis', '系统分析', 'システム分析', '시스템 분석'],
    data_analysis: ['วิเคราะห์ข้อมูล', 'data', 'dashboard', 'พยากรณ์', '数据', 'データ', '데이터'],
    multimedia_production: ['วิดีโอ', 'ถ่ายทำ', 'ถ่ายภาพ', 'ถ่ายรูป', 'ยิงแอด', 'โฆษณา', 'video', 'photo', 'media', ' ads', 'advert', '视频', '拍摄', '動画', '撮影', '영상', '촬영'],
    consult: ['ที่ปรึกษา', 'ปรึกษา', 'consult', 'advisor', '咨询', 'コンサル', '컨설팅'],
    workshops: ['เวิร์กช็อป', 'เวิร์คช็อป', 'workshop', '工作坊', 'ワークショップ', '워크숍'],
    rnd: ['อาหาร', 'สูตร', 'food', 'recipe', '食品', '식품'],
    pc_build: ['ประกอบคอม', 'จัดสเปก', 'สเปกคอม', 'build pc', 'pc build', 'gaming pc', '组装', '組み立て', '조립'],
    phone_repair: ['ซ่อมมือถือ', 'ซ่อมโทรศัพท์', 'จอแตก', 'เปลี่ยนแบต', 'phone repair', 'cracked screen', 'battery', '手机维修', 'スマホ修理', '휴대폰 수리'],
    pc_repair: ['ซ่อมคอม', 'โน้ตบุ๊ก', 'โน๊ตบุ๊ค', 'laptop', 'notebook', 'computer repair', 'ไวรัส', 'virus', '电脑维修', 'パソコン修理', '컴퓨터 수리']
  };
  var INTENTS = [
    ['thanks', ['ขอบคุณ', 'thank', 'thx', '谢谢', 'ありがとう', '감사', '고마워']],
    ['hours', ['เวลาทำการ', 'เปิดกี่โมง', 'ปิดกี่โมง', 'เปิดวันไหน', 'opening hours', 'business hours', 'hours', '营业时间', '営業時間', '영업시간']],
    ['payment', ['ชำระ', 'จ่ายเงิน', 'โอนเงิน', 'เลขบัญชี', 'payment', 'pay ', 'bank', 'transfer', 'paypal', 'alipay', '付款', '支付', '支払', '振込', '결제', '이체']],
    ['price', ['ราคา', 'เท่าไร', 'เท่าไหร่', 'งบ', 'ค่าใช้จ่าย', 'price', 'cost', 'how much', 'quote', 'budget', '价格', '多少钱', '报价', '料金', '値段', '見積', '가격', '비용', '견적']],
    ['repair', ['ซ่อม', 'ประกอบ', 'repair', 'fix', 'broken', '维修', '组装', '修理', '수리']],
    ['where', ['ที่ไหน', 'ที่อยู่', 'อยู่ไหน', 'แผนที่', 'where', 'address', 'location', 'office', 'map', '地址', '在哪', '所在地', '住所', 'どこ', '위치', '주소', '어디']],
    ['contact', ['ติดต่อ', 'อีเมล', 'เมล', 'โทร', 'เบอร์', 'ไลน์', 'contact', 'email', 'e-mail', 'phone', 'call', '联系', '邮件', '电话', '連絡', 'メール', '電話', '연락', '이메일', '전화']],
    ['process', ['ขั้นตอน', 'เริ่มยังไง', 'เริ่มต้น', 'กี่วัน', 'ระยะเวลา', 'process', 'how do you work', 'get started', 'timeline', 'how long', '流程', '进行', '進め方', '流れ', '진행', '절차']],
    ['fufu', ['fufu', 'ฟูฟู', 'สัตว์เลี้ยง', 'pet', '宠物', 'ペット', '반려']],
    ['portfolio', ['ผลงาน', 'portfolio', 'past work', 'examples', '作品', '実績', '포트폴리오']],
    ['legal', ['นโยบาย', 'ความเป็นส่วนตัว', 'คุกกี้', 'ข้อกำหนด', 'privacy', 'cookie', 'terms', 'policy', '隐私', '条款', 'プライバシー', '規約', '개인정보', '약관', '쿠키']],
    ['about', ['บริษัท', 'เกี่ยวกับ', 'about', 'company', 'registered', '公司', '会社', '회사']],
    // small talk: น้องคิทเท่น answers these in its own voice
    ['howareyou', ['สบายดีไหม', 'สบายดีมั้ย', 'เป็นไงบ้าง', 'เป็นยังไงบ้าง', 'how are you', 'how r u', 'how’s it going', "how's it going", '你好吗', '最近怎么样', '元気', '調子どう', '잘 지내', '어떻게 지내']],
    ['whoami', ['ชื่ออะไร', 'เป็นใคร', 'คือใคร', 'คุณคือ', 'น้องคือ', 'your name', 'who are you', 'what are you', '你是谁', '叫什么', '名前は', '誰です', '이름이 뭐', '누구']],
    ['isbot', ['บอท', 'เอไอ', ' ai ', ' ai?', 'robot', 'are you real', 'real person', 'a human', 'are you human', 'คนจริง', 'คนตอบ', 'เป็นคนหรือ', '人工智能', '机器人', '真人', 'ロボット', '人間', '봇', '로봇', '사람이야']],
    ['bye', ['บาย', 'ลาก่อน', 'ไปก่อนนะ', 'bye', 'see you', 'goodbye', '再见', '拜拜', 'さようなら', 'またね', 'じゃあね', '안녕히', '잘 가', '바이']],
    ['compliment', ['น่ารัก', 'เก่งมาก', 'เก่งจัง', 'เจ๋ง', 'cute', 'smart', 'awesome', 'good job', 'love you', '可爱', '厉害', 'かわいい', 'すごい', '귀여', '최고']],
    ['cat', ['แมว', 'เหมียว', 'meow', ' cat', 'kitty', '猫', 'ねこ', 'ネコ', '고양이', '냥']],
    ['joke', ['มุก', 'ตลก', 'joke', 'funny', '笑话', '冗談', 'ジョーク', '농담']],
    ['help', ['ช่วยอะไรได้', 'ทำอะไรได้บ้าง', 'ถามอะไรได้', 'what can you do', 'help me', '能做什么', '可以问什么', '何ができ', '뭘 할 수', '무엇을 할 수']],
    ['ack', ['โอเค', 'ok', 'okay', 'ได้เลย', 'เข้าใจแล้ว', 'รับทราบ', 'got it', 'cool', '好的', '明白', 'わかりました', '了解', '알겠', '오케이']],
    ['services', ['บริการ', 'ทำอะไร', 'รับทำ', 'services', 'service', 'what do you do', '服务', 'サービス', '서비스']],
    ['greet', ['สวัสดี', 'หวัดดี', 'ดีครับ', 'ดีค่ะ', 'hello', 'hey', 'good morning', '你好', 'こんにちは', '안녕']]
  ];
  // topics น้องคิทเท่น chats about rather than looks up
  var SOCIAL = ['greet', 'thanks', 'howareyou', 'whoami', 'isbot', 'bye', 'compliment', 'cat', 'joke', 'help', 'ack'];
  // the suggestion buttons, in the order they are offered
  // starter cards on the empty screen: [topic, icon, title key, line under it]
  var CARDS = [['services', 'bi-grid', 'chat.chip_services', 'ask.card_services'], ['price', 'bi-tag', 'chat.chip_price', 'ask.card_price'],
    ['process', 'bi-signpost-split', 'chat.chip_process', 'ask.card_process'], ['contact', 'bi-envelope', 'chat.chip_contact', 'ask.card_contact']];
  var CHIPS = [['services', 'chat.chip_services'], ['price', 'chat.chip_price'], ['process', 'chat.chip_process'],
    ['repair', 'chat.chip_repair'], ['contact', 'chat.chip_contact'], ['where', 'chat.chip_where']];
  var STOP = ['the', 'and', 'you', 'your', 'can', 'tell', 'what', 'how', 'for', 'are', 'with', 'about', 'this', 'that', 'have', 'does', 'do', 'is', 'me', 'my', 'we', 'it', 'to', 'of', 'in', 'a', 'an',
    'ครับ', 'ค่ะ', 'คะ', 'นะ', 'ไหม', 'มั้ย', 'หน่อย', 'อยาก', 'ต้องการ', 'ได้', 'มี', 'ไหน', 'อะไร', 'บ้าง', 'การ', 'ของ', 'และ', 'ที่', 'เป็น', 'ให้', 'กับ', 'จะ', 'อยู่', 'แค่', 'ยังไง', 'อย่างไร', 'หรือ', 'เปล่า', 'ไหม', 'มั้ย', 'คือ', 'แล้ว', 'ล่ะ'];

  // Split text into words, Thai, Chinese and Japanese included (they don't use spaces)
  function segmenter(kind) {
    try { return new Intl.Segmenter(lang(), { granularity: kind }); } catch (e) { return null; }
  }
  function words(text) {
    var seg = segmenter('word'), out = [];
    text = text.toLowerCase();
    if (seg) Array.from(seg.segment(text)).forEach(function (s) { if (s.isWordLike) out.push(s.segment); });
    else out = text.split(/[\s,.;:!?()"']+/);
    return out.filter(function (w, i) { return w.length > 1 && STOP.indexOf(w) < 0 && out.indexOf(w) === i; });
  }

  // The site search: pages whose title and text best match the question
  function findPages(q, index, max) {
    var phrase = q.trim().toLowerCase(), ws = words(q);
    if (!phrase) return [];
    return index.map(function (it) {
      var title = it.title.toLowerCase(), hay = (it.title + ' ' + it.body + ' ' + it.extra).toLowerCase();
      var score = title.indexOf(phrase) >= 0 ? 10 : hay.indexOf(phrase) >= 0 ? 4 : 0;
      ws.forEach(function (w) { score += title.indexOf(w) >= 0 ? 3 : hay.indexOf(w) >= 0 ? 1 : 0; });
      return { it: it, score: score };
    }).filter(function (h) { return h.score >= Math.min(2, Math.max(1, ws.length)); })
      .sort(function (a, b) { return b.score - a.score; }).slice(0, max || 3);
  }

  function askUI() {
    // น้องคิทเท่น (Kitten), the company mascot, is the face of the assistant
    var FACE = '<span class="kc-ask-mark" aria-hidden="true"><img src="' + ROOT + 'assets/img/mascot/kitten-face-96.png" alt="" width="96" height="96" loading="lazy"></span>';
    var tools = document.querySelector('.header-tools');
    var headBtn = tools ? make('<button type="button" class="kc-search-btn" aria-label="Ask or search" data-i18n-aria="ask.open"><i class="bi bi-search" aria-hidden="true"></i></button>') : null;
    if (headBtn) tools.insertBefore(headBtn, tools.firstChild);

    var dlg = make(
      '<div class="kc-ask" hidden>' +
      '<div class="kc-ask-box" role="dialog" aria-modal="true" aria-label="Kitten" data-i18n-aria="chat.title">' +
      '<div class="kc-ask-head">' +
      FACE +
      '<span class="kc-ask-who"><strong data-i18n="chat.title">Kitten</strong><small data-i18n="chat.note">Automated assistant</small></span>' +
      '<button type="button" class="kc-ask-icon kc-ask-new" hidden aria-label="New chat" data-i18n-aria="ask.new_chat"><i class="bi bi-pencil-square" aria-hidden="true"></i></button>' +
      '<button type="button" class="kc-ask-icon kc-ask-close" aria-label="Close" data-i18n-aria="chat.close"><i class="bi bi-x-lg" aria-hidden="true"></i></button>' +
      '</div>' +
      '<div class="kc-ask-scroll">' +
      '<div class="kc-ask-hello"><span class="kc-ask-logo" aria-hidden="true"><img src="' + ROOT + 'assets/img/mascot/kitten-256.png" alt="" width="256" height="265" loading="lazy"></span><h2>How can I help?</h2><p data-i18n="chat.greet">Ask about our services, prices or how to reach the team.</p></div>' +
      '<div class="kc-ask-thread" aria-live="polite"></div>' +
      '</div>' +
      '<div class="kc-ask-foot">' +
      '<button type="button" class="kc-ask-down" hidden aria-label="Latest message" data-i18n-aria="ask.down"><i class="bi bi-arrow-down" aria-hidden="true"></i></button>' +
      '<form class="kc-ask-composer">' +
      '<textarea rows="1" maxlength="400" autocomplete="off" placeholder="Ask" data-i18n-ph="chat.placeholder" aria-label="Message" data-i18n-aria="chat.placeholder"></textarea>' +
      '<button type="submit" class="kc-ask-send" disabled aria-label="Send" data-i18n-aria="chat.send"><i class="bi bi-arrow-up" aria-hidden="true"></i><i class="bi bi-stop-fill" aria-hidden="true"></i></button>' +
      '</form>' +
      '<div class="kc-ask-under"></div>' +
      '<p class="kc-ask-note"><span data-i18n="ask.privacy">Answers come from this website only. What you type stays in your browser.</span>' +
      ' <span class="kc-ask-keys" data-i18n="ask.hint">Enter to send · Shift + Enter for a new line</span></p>' +
      '</div></div></div>'
    );
    document.body.appendChild(dlg);
    [dlg].concat(headBtn ? [headBtn] : []).forEach(translate);

    var box = dlg.querySelector('.kc-ask-box');
    var scroller = dlg.querySelector('.kc-ask-scroll');
    var thread = dlg.querySelector('.kc-ask-thread');
    var foot = dlg.querySelector('.kc-ask-foot');
    var under = dlg.querySelector('.kc-ask-under');
    var form = dlg.querySelector('.kc-ask-composer');
    var input = form.querySelector('textarea');
    var sendBtn = form.querySelector('.kc-ask-send');
    var newBtn = dlg.querySelector('.kc-ask-new');
    var downBtn = dlg.querySelector('.kc-ask-down');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var index = [], asked = [], busy = false, opener = null, timers = [];
    var pending = null, skip = false, last = '';

    function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
    function services() {
      return SERVICES.map(function (s) {
        return { key: s[0], slug: s[1], icon: s[2], title: t('services.list.' + s[0] + '.title', s[1]),
          desc: t('services.list.' + s[0] + '.description', ''), price: t('services.list.' + s[0] + '.price', '') };
      });
    }
    function page(s) { return ROOT + 'services/service-' + s.slug + '.html'; }
    function links(list) {
      return '<div class="kc-msg-links">' + list.map(function (l) {
        return '<a href="' + l.href + '"' + (l.external ? ' target="_blank" rel="noopener"' : '') + '>' +
          (l.icon ? '<i class="bi ' + l.icon + '" aria-hidden="true"></i>' : '') + '<span>' + escapeHtml(l.label) + '</span></a>';
      }).join('') + '</div>';
    }
    // One of Kitten's lines for a topic: the main chat.<topic> line plus the extra kitten.<topic> ones,
    // never the same one twice in a row. {name} becomes the visitor's name.
    var lastLine = {}, visitor = '', lastServices = [], nudged = false;
    function line(topic) {
      var main = raw('chat.' + topic), extra = raw('kitten.' + topic);
      var list = (typeof main === 'string' && main ? [main] : []).concat(Array.isArray(extra) ? extra : (typeof extra === 'string' ? [extra] : []));
      if (!list.length) return '';
      var i = Math.floor(Math.random() * list.length);
      if (list.length > 1 && i === lastLine[topic]) i = (i + 1) % list.length;
      lastLine[topic] = i;
      return list[i].replace(/\{name\}/g, visitor);
    }
    function p(topic) { return '<p>' + escapeHtml(line(topic)) + '</p>'; }
    function hello() {
      var h = new Date().getHours();
      return t('kitten.hello_' + (h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night'), '');
    }
    // "ผมชื่อบีม", "my name is Sam", "我叫小明", "名前はゆき", "제 이름은 민수" …
    function nameIn(text) {
      var m = text.match(/(?:ผม|ฉัน|หนู|เรา|ดิฉัน)ชื่อ(?:เล่น)?(?:ว่า)?\s*([^\s,.!?]{1,24})/) ||
        text.match(/\bmy name(?:'s| is)\s+([\p{L}'-]{1,20})/iu) || text.match(/\bcall me\s+(?!back\b|at\b|on\b|later\b|now\b)([\p{L}'-]{1,20})/iu) ||
        text.match(/我叫([\p{L}]{1,10})/u) || text.match(/名前は([\p{L}]{1,10}?)(?:です|だよ|。|$)/u) ||
        text.match(/제 이름은\s*([\p{L}]{1,10}?)(?:입니다|이에요|예요|이야|야)/u);
      // drop the polite ending Thai speakers add: ครับ ค่ะ นะ จ้า
      return m ? m[1].replace(/(ครับ|ค่ะ|คะ|นะ|จ้า|จ้ะ|จ้ะ)+$/, '').slice(0, 20) : '';
    }
    // now and then, a friendly nudge after a real answer (never twice in a row)
    function nudge(html) {
      if (nudged || Math.random() > 0.4) { nudged = false; return html; }
      nudged = true;
      return html + '<p class="kc-msg-nudge">' + escapeHtml(line('nudge')) + '</p>';
    }
    function emailLink() { return { label: t('chat.email_btn', 'Email the team'), href: MAIL, icon: 'bi-envelope' }; }
    function callLink() { return { label: t('chat.call_btn', 'Call'), href: 'tel:+66808850555', icon: 'bi-telephone' }; }

    function serviceCards(list) {
      return list.map(function (s) {
        return '<div class="kc-msg-card"><strong>' + escapeHtml(s.title) + '</strong><p>' + escapeHtml(s.desc) + '</p>' +
          '<p class="kc-msg-price">' + escapeHtml(/\d/.test(s.price) ? t('chat.service_more', 'Starting price: {price}').replace('{price}', s.price) : s.price) + '</p>' +
          '<a href="' + page(s) + '">' + escapeHtml(t('chat.open_page', 'Open')) + ' <i class="bi bi-arrow-right"></i></a></div>';
      }).join('');
    }

    // The answer for a topic, as HTML
    function compose(intent, matched) {
      var list = services();
      if (matched && matched.length) {
        return serviceCards(list.filter(function (s) { return matched.indexOf(s.key) >= 0; }).slice(0, 3)) + links([emailLink()]);
      }
      switch (intent) {
        case 'greet': return '<p>' + escapeHtml(hello() + ' ' + line(visitor ? 'greet_named' : 'greet')) + '</p>';
        case 'thanks': return p(visitor ? 'thanks_named' : 'thanks');
        case 'cat':
          return p('cat') + links([{ label: 'FUFU Pet Care', href: 'https://fufupetcare.com', icon: 'bi-heart', external: true }]);
        case 'howareyou': case 'whoami': case 'isbot': case 'bye': case 'compliment': case 'joke': case 'help': case 'ack':
          return p(intent);
        case 'services':
          return p('services') + links(list.map(function (s) { return { label: s.title, href: page(s), icon: s.icon }; }));
        case 'price':
          return p('price') + '<ul class="kc-msg-prices">' + list.map(function (s) {
            return '<li><a href="' + page(s) + '">' + escapeHtml(s.title) + '</a><span>' + escapeHtml(s.price) + '</span></li>';
          }).join('') + '</ul>' + links([emailLink()]);
        case 'repair':
          return p('repair') + links(list.filter(function (s) {
            return ['pc_build', 'phone_repair', 'pc_repair'].indexOf(s.key) >= 0;
          }).map(function (s) { return { label: s.title, href: page(s), icon: s.icon }; }).concat([emailLink()]));
        case 'contact':
          return p('contact') + '<p class="kc-msg-strong">kittencode.co.ltd@gmail.com<br>+66 80 885 0555</p>' + links([emailLink(), callLink()]);
        case 'where':
          return p('where') + links([{ label: t('chat.map_btn', 'Open map'), icon: 'bi-geo-alt', external: true,
            href: 'https://www.google.com/maps/search/?api=1&query=347%2F11+Moo+3+Tha+Pho+Phitsanulok+65000+Thailand' }]);
        case 'process':
          return p('process') + '<ol class="kc-msg-steps">' + [1, 2, 3, 4, 5].map(function (n) {
            return '<li><strong>' + escapeHtml(t('process.s' + n + '.title', '')) + '</strong> ' + escapeHtml(t('process.s' + n + '.desc', '')) + '</li>';
          }).join('') + '</ol>' + links([emailLink()]);
        case 'payment':
          return p('payment') + links([{ label: t('chat.payment_btn', 'See payment details'), href: home('payment'), icon: 'bi-credit-card' }]);
        case 'hours': return p('hours') + links([emailLink(), callLink()]);
        case 'about': return p('about') + links([{ label: t('about.heading', 'About us'), href: home('about'), icon: 'bi-info-circle' }]);
        case 'fufu': return p('fufu') + links([{ label: 'fufupetcare.com', href: 'https://fufupetcare.com', icon: 'bi-box-arrow-up-right', external: true }]);
        case 'portfolio': return p('portfolio') + links([{ label: t('chat.portfolio_btn', 'See portfolio'), href: home('portfolio'), icon: 'bi-images' }]);
        case 'legal':
          return p('legal') + links([
            { label: t('policy.privacy_title', 'Privacy Policy'), href: ROOT + 'privacy.html', icon: 'bi-shield-lock' },
            { label: t('policy.terms_title', 'Terms & Conditions'), href: ROOT + 'terms.html', icon: 'bi-file-earmark-text' },
            { label: t('policy.cookies_title', 'Cookie Policy'), href: ROOT + 'cookies.html', icon: 'bi-cookie' }]);
      }
      return '';
    }

    // Work out what the visitor means; returns { html, intent, pages }
    function understand(text) {
      var lower = text.toLowerCase(), q = ' ' + lower + ' ';
      var name = nameIn(text);
      if (name) { visitor = name; return { html: p('name_ack'), intent: 'name', pages: [] }; }
      var matched = Object.keys(ALIASES).filter(function (k) {
        var title = t('services.list.' + k + '.title', '').toLowerCase();
        return (title && q.indexOf(title) >= 0) || ALIASES[k].some(function (a) { return q.indexOf(a) >= 0; });
      }).slice(0, 3);
      var found = INTENTS.filter(function (it) { return it[1].some(function (w) { return q.indexOf(w) >= 0; }); }).map(function (it) { return it[0]; });
      if (/^\s*(hi|hey|yo)\b/.test(lower) && found.indexOf('greet') < 0) found.push('greet');
      // "ok" only counts as a reply on its own, not inside a longer question
      if (lower.trim().length > 14) found = found.filter(function (f) { return f !== 'ack'; });
      var topics = found.filter(function (f) { return SOCIAL.indexOf(f) < 0; });
      var social = found.filter(function (f) { return SOCIAL.indexOf(f) >= 0; });
      var pages = findPages(text, index, 3);
      // "hi, how much is…" gets a short hello before the answer
      var lead = social.indexOf('greet') >= 0 && (topics.length || matched.length) ? '<p>' + escapeHtml(hello()) + '</p>' : '';

      // a specific service wins over general topics, except contact, place, payment, policy, hours and process questions
      if (matched.length && ['contact', 'where', 'payment', 'legal', 'hours', 'process'].indexOf(topics[0]) < 0 &&
          !(topics[0] === 'repair' && matched.every(function (k) { return ['pc_build', 'phone_repair', 'pc_repair'].indexOf(k) < 0; }))) {
        lastServices = matched;
        return { html: nudge(lead + compose(null, matched)), intent: 'service', pages: pages };
      }
      // "and the price?" right after talking about a service: that service's price
      if (topics[0] === 'price' && lastServices.length && words(text).length <= 4) {
        return { html: lead + p('price_for') + compose(null, lastServices), intent: 'price', pages: [] };
      }
      if (topics.length) {
        // up to two topics in one message, e.g. "price and how to contact you"
        var html = lead + topics.slice(0, 2).map(function (f) { return compose(f); }).join('<hr class="kc-msg-sep">');
        return { html: nudge(html), intent: topics[0], pages: pages };
      }
      if (social.length) return { html: compose(social[0]), intent: social[0], pages: [] };
      // nothing recognised: the closest pages (the search), if they match a good share of the words, then the team
      var need = Math.max(2, Math.ceil(words(text).length / 2));
      pages = pages.filter(function (h) { return h.score >= need; });
      if (pages.length) return { html: p('fallback') + links([emailLink()]), intent: null, pages: pages };
      return { html: p('fallback_none') + links([emailLink()]), intent: null, pages: [] };
    }

    function sourcesHtml(pages, answerHtml) {
      pages = pages.filter(function (h) { return answerHtml.indexOf('href="' + h.it.href + '"') < 0; });
      if (!pages.length) return '';
      return '<div class="kc-sources"><p class="kc-sources-label" data-i18n="ask.sources">' + escapeHtml(t('ask.sources', 'On this site')) + '</p>' +
        pages.map(function (h) {
          var body = h.it.body.replace(/\s+/g, ' ').trim();
          return '<a class="kc-source" href="' + h.it.href + '"><i class="bi ' + h.it.icon + '" aria-hidden="true"></i>' +
            '<span><strong>' + escapeHtml(h.it.title) + '</strong>' + (body ? '<small>' + escapeHtml(body.slice(0, 96)) + (body.length > 96 ? '…' : '') + '</small>' : '') + '</span>' +
            '<i class="bi bi-arrow-up-right kc-source-go" aria-hidden="true"></i></a>';
        }).join('') + '</div>';
    }
    function followHtml() {
      var next = CHIPS.filter(function (c) { return asked.indexOf(c[0]) < 0; }).slice(0, 3);
      if (!next.length) return '';
      return '<div class="kc-follow">' + next.map(function (c) {
        return '<button type="button" data-intent="' + c[0] + '"><i class="bi bi-arrow-return-right" aria-hidden="true"></i>' + escapeHtml(t(c[1], c[0])) + '</button>';
      }).join('') + '</div>';
    }

    /* ---- conversation ---- */
    function nearBottom() { return scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 80; }
    function toBottom(smooth) { scroller.scrollTo({ top: scroller.scrollHeight, behavior: smooth && !reduce ? 'smooth' : 'auto' }); }

    // Move from the empty start screen to a conversation, sliding the message box down
    function startChat() {
      if (dlg.classList.contains('is-chat')) return;
      var before = form.getBoundingClientRect().top;
      dlg.classList.add('is-chat');
      newBtn.hidden = false;
      if (reduce) return;
      var shift = before - form.getBoundingClientRect().top;
      foot.style.transition = 'none';
      foot.style.transform = 'translateY(' + shift + 'px)';
      foot.getBoundingClientRect();
      foot.style.transition = '';
      foot.style.transform = '';
    }

    // Reveal the answer word by word behind a text cursor, the way chat apps stream a reply.
    // The stop button (or a second Enter) shows the rest at once.
    function stream(el, done) {
      if (reduce) { done(); return; }
      var seg = segmenter('word'), units = [];
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            if (!n.nodeValue.trim()) return;
            var parts = seg ? Array.from(seg.segment(n.nodeValue), function (s) { return s.segment; }) : n.nodeValue.split(/(\s+)/);
            var frag = document.createDocumentFragment();
            parts.forEach(function (w) {
              if (!w) return;
              var s = document.createElement('span');
              s.className = 'kc-w';
              s.textContent = w;
              frag.appendChild(s);
              units.push(s);
            });
            n.parentNode.replaceChild(frag, n);
          } else if (n.nodeType === 1) {
            if (n.matches('i.bi')) { n.classList.add('kc-w'); units.push(n); return; }
            if (n.matches('.kc-msg-links a, .kc-msg-card, .kc-msg-prices li, .kc-msg-steps li, .kc-msg-strong')) n.classList.add('kc-hold');
            walk(n);
          }
        });
      })(el);
      var caret = document.createElement('span');
      caret.className = 'kc-caret';
      caret.setAttribute('aria-hidden', 'true');
      var i = 0, per = Math.max(1, Math.ceil(units.length / 55)), stick = true;
      el.classList.add('is-streaming');
      function show(u) {
        u.classList.add('on');
        var hold = u.closest('.kc-hold');
        if (hold) hold.classList.add('on');
      }
      (function tick() {
        var n = skip ? units.length : per;
        for (var k = 0; k < n && i < units.length; k++, i++) show(units[i]);
        if (i < units.length) {
          if (units[i - 1].tagName === 'SPAN') units[i - 1].after(caret);
          if (stick) toBottom(false);
          later(tick, 24);
        } else {
          caret.remove();
          el.classList.remove('is-streaming');
          if (stick) toBottom(false);
          done();
        }
      })();
      scroller.addEventListener('wheel', function off() { stick = false; scroller.removeEventListener('wheel', off); }, { passive: true });
      scroller.addEventListener('touchmove', function off() { stick = false; scroller.removeEventListener('touchmove', off); }, { passive: true });
    }

    function userTurn(text) {
      thread.appendChild(make('<div class="kc-turn kc-turn-user"><div class="kc-bubble">' + escapeHtml(text).replace(/\n/g, '<br>') + '</div></div>'));
    }

    // While "thinking", count through the site's pages: that is the search it really runs
    function scanning(total) {
      return '<div class="kc-thinking"><p class="kc-thinking-label"><i class="bi bi-search" aria-hidden="true"></i>' +
        '<span class="kc-scan-text">' + escapeHtml(t('ask.scanning', 'Searching {n}/{total} pages').replace('{n}', '0').replace('{total}', total)) + '</span></p>' +
        '<div class="kc-skel" aria-hidden="true"><i></i><i></i><i></i></div>' +
        '<div class="kc-scan-bar" aria-hidden="true"><i></i></div></div>';
    }

    function botTurn(reply) {
      var total = index.length;
      var wait = skip ? 0 : 520 + Math.random() * 420;
      var turn = make('<div class="kc-turn kc-turn-bot">' + FACE + '<div class="kc-turn-body">' + scanning(total) + '</div></div>');
      thread.appendChild(turn);
      toBottom(true);
      var body = turn.querySelector('.kc-turn-body');
      var label = body.querySelector('.kc-scan-text');
      var bar = body.querySelector('.kc-scan-bar i');
      var started = Date.now();
      (function count() {
        if (!label.isConnected) return;
        var f = Math.min(1, (Date.now() - started) / Math.max(1, wait));
        label.textContent = t('ask.scanning', 'Searching {n}/{total} pages').replace('{n}', Math.round(f * total)).replace('{total}', total);
        bar.style.transform = 'scaleX(' + f.toFixed(3) + ')';
        if (f < 1) requestAnimationFrame(count);
      })();
      function answerNow() {
        pending = null;
        body.innerHTML = '<div class="kc-answer">' + reply.html + '</div>';
        stream(body.firstChild, function () {
          var stick = nearBottom() || reduce;
          var extra = make('<div class="kc-after">' + sourcesHtml(reply.pages, reply.html) +
            '<div class="kc-actions"><button type="button" class="kc-copy" aria-label="Copy" data-i18n-aria="ask.copy"><i class="bi bi-copy" aria-hidden="true"></i><span data-i18n="ask.copy">Copy</span></button></div>' +
            followHtml() + '</div>');
          body.appendChild(extra);
          translate(extra);
          requestAnimationFrame(function () { extra.classList.add('on'); if (stick) toBottom(true); });
          busy = false;
          skip = false;
          refresh();
        });
      }
      pending = { id: later(answerNow, wait), run: answerNow };
    }

    // Stop button: skip the wait and show the whole answer now
    function hurry() {
      if (!busy) return;
      skip = true;
      if (pending) { clearTimeout(pending.id); pending.run(); }
    }

    function ask(text, intent) {
      text = text.trim();
      if (!text || busy) return;
      busy = true;
      last = text;
      startChat();
      thread.querySelectorAll('.kc-follow').forEach(function (f) { f.remove(); });
      userTurn(text);
      // a suggestion already names its topic, so it needs no page search
      var reply = intent ? { html: compose(intent), intent: intent, pages: [] } : understand(text);
      if (reply.intent && asked.indexOf(reply.intent) < 0) asked.push(reply.intent);
      botTurn(reply);
      input.value = '';
      refresh();
    }

    /* ---- start screen: starter cards, or matching pages while typing ---- */
    function fillUnder() {
      if (dlg.classList.contains('is-chat')) { under.innerHTML = ''; return; }
      var q = input.value.trim();
      if (!q) {
        if (under.querySelector('.kc-ask-cards')) return;
        under.innerHTML = '<div class="kc-ask-cards">' + CARDS.map(function (c, i) {
          var title = t(c[2], c[0]);
          return '<button type="button" class="kc-ask-card" data-intent="' + c[0] + '" data-label="' + escapeHtml(title) + '" style="--i:' + i + '">' +
            '<i class="bi ' + c[1] + '" aria-hidden="true"></i><span><strong>' + escapeHtml(title) + '</strong><small>' + escapeHtml(t(c[3], '')) + '</small></span>' +
            '<i class="bi bi-arrow-right kc-ask-card-go" aria-hidden="true"></i></button>';
        }).join('') + '</div>';
        return;
      }
      var hits = findPages(q, index, 4);
      under.innerHTML = !hits.length ? '' : '<div class="kc-ask-pages"><p class="kc-sources-label">' + escapeHtml(t('ask.pages', 'Go to a page')) + '</p>' +
        hits.map(function (h) {
          return '<a class="kc-source" href="' + h.it.href + '"><i class="bi ' + h.it.icon + '" aria-hidden="true"></i><span><strong>' + escapeHtml(h.it.title) + '</strong></span>' +
            '<i class="bi bi-arrow-up-right kc-source-go" aria-hidden="true"></i></a>';
        }).join('') + '</div>';
    }
    function grow() {
      if (dlg.hidden) return;
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 168) + 'px';
    }
    function refresh() {
      sendBtn.disabled = !busy && !input.value.trim();
      sendBtn.classList.toggle('is-busy', busy);
      var key = busy ? 'ask.stop' : 'chat.send';
      sendBtn.setAttribute('data-i18n-aria', key);
      sendBtn.setAttribute('aria-label', t(key, busy ? 'Stop' : 'Send'));
      sendBtn.setAttribute('title', t(key, busy ? 'Stop' : 'Send'));
      grow();
      fillUnder();
    }

    // The greeting writes itself in, word by word
    function helloIn() {
      var h = dlg.querySelector('.kc-ask-hello h2');
      var text = t('ask.hello', 'How can I help?');
      if (reduce) { h.textContent = text; return; }
      var seg = segmenter('word');
      var parts = seg ? Array.from(seg.segment(text), function (s) { return s.segment; }) : text.split(/(\s+)/);
      h.innerHTML = parts.map(function (w, i) { return '<span style="--i:' + i + '">' + escapeHtml(w) + '</span>'; }).join('');
      h.setAttribute('aria-label', text);
    }

    function reset() {
      timers.forEach(clearTimeout);
      timers = [];
      busy = false;
      skip = false;
      pending = null;
      asked = [];
      thread.innerHTML = '';
      dlg.classList.remove('is-chat');
      newBtn.hidden = true;
      downBtn.hidden = true;
      input.value = '';
      under.innerHTML = '';
      helloIn();
      refresh();
      input.focus();
    }

    function open(from) {
      if (!dlg.hidden) return;
      opener = from || document.activeElement;
      index = buildIndex();
      translate(dlg);
      if (!dlg.classList.contains('is-chat')) { under.innerHTML = ''; helloIn(); }
      dlg.hidden = false;
      // grow out of the button that opened it
      var b = box.getBoundingClientRect(), o = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null;
      box.style.transformOrigin = o && o.width ? (o.left + o.width / 2 - b.left) + 'px ' + (o.top + o.height / 2 - b.top) + 'px' : '';
      refresh();
      lock(true);
      requestAnimationFrame(function () { dlg.classList.add('open'); input.focus({ preventScroll: true }); });
    }
    function close() {
      dlg.classList.remove('open');
      lock(false);
      setTimeout(function () { dlg.hidden = true; }, 260);
      if (opener && opener.focus) opener.focus({ preventScroll: true });
    }

    if (headBtn) headBtn.addEventListener('click', function () { open(headBtn); });
    dlg.querySelector('.kc-ask-close').addEventListener('click', close);
    newBtn.addEventListener('click', reset);
    downBtn.addEventListener('click', function () { toBottom(true); });
    scroller.addEventListener('scroll', function () {
      downBtn.hidden = !dlg.classList.contains('is-chat') || nearBottom();
    }, { passive: true });
    form.addEventListener('submit', function (e) { e.preventDefault(); if (busy) hurry(); else ask(input.value); });
    input.addEventListener('input', refresh);
    input.addEventListener('keydown', function (e) {
      // Enter sends; Shift+Enter is a new line; never send while an IME (Thai, Japanese…) is composing
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault();
        if (busy) hurry(); else ask(input.value);
      }
      // ↑ in an empty box brings back the last question to edit
      else if (e.key === 'ArrowUp' && !input.value && last) {
        e.preventDefault();
        input.value = last;
        refresh();
        input.setSelectionRange(last.length, last.length);
      }
    });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) { close(); return; }
      var chip = e.target.closest('[data-intent]');
      if (chip) { ask(chip.getAttribute('data-label') || chip.textContent, chip.getAttribute('data-intent')); return; }
      var copy = e.target.closest('.kc-copy');
      if (copy) {
        var text = copy.closest('.kc-turn-body').querySelector('.kc-answer').innerText;
        var label = copy.querySelector('span');
        var icon = copy.querySelector('.bi');
        (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
          label.textContent = t('ask.copied', 'Copied');
          icon.className = 'bi bi-check2';
          copy.classList.add('is-done');
          setTimeout(function () { label.textContent = t('ask.copy', 'Copy'); icon.className = 'bi bi-copy'; copy.classList.remove('is-done'); }, 1600);
        }).catch(function () { });
        return;
      }
      if (e.target.closest('a[href]') && !e.target.closest('a[target]')) close();
    });
    document.addEventListener('keydown', function (e) {
      var typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName) || (document.activeElement && document.activeElement.isContentEditable);
      if (e.key === 'Escape' && !dlg.hidden) { close(); return; }
      if (dlg.hidden && ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) {
        e.preventDefault();
        open(headBtn);
      }
    });
    document.addEventListener('kc:langchange', function () {
      [dlg].concat(headBtn ? [headBtn] : []).forEach(translate);
      if (!dlg.hidden) {
        index = buildIndex();
        under.innerHTML = '';
        if (!dlg.classList.contains('is-chat')) helloIn();
        refresh();
      }
    });
  }

  function init() {
    askUI();
    musicUI();
    gameUI();
    consentUI();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
