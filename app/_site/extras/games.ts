// The mini games: Bug Hunt, Snake and XO in one panel. Loaded only when the visitor first presses the game
// button (GameButton in Extras.tsx), which this then takes over.
import { ROOT, allowed, lang, make, part, t, translate } from './kit';

export function gameUI(btn: HTMLElement) {
  var panel = make(
    '<div class="kc-game" hidden role="dialog" aria-label="Mini game" data-i18n-aria="game.open" tabindex="-1">' +
    '<div class="kc-game-head">' +
    '<div class="kc-game-tabs" role="tablist">' +
    '<button type="button" role="tab" data-game="bug" class="is-active" data-i18n="game.tab_bug">Bug Hunt</button>' +
    '<button type="button" role="tab" data-game="snake" data-i18n="game.tab_snake">Snake</button>' +
    '<button type="button" role="tab" data-game="xo" data-i18n="game.tab_xo">XO</button></div>' +
    '<button type="button" class="kc-game-close" aria-label="Close" data-i18n-aria="game.close"><i class="bi bi-x-lg"></i></button></div>' +
    '<div class="kc-game-stats">' +
    // three equal cells: label above, number below (what they show depends on the game)
    '<div class="kc-stat kc-stat-a"><span class="kc-stat-label" data-i18n="game.score">Score</span><b class="kc-score">0</b></div>' +
    '<div class="kc-stat kc-stat-best"><span class="kc-stat-label" data-i18n="game.best">Best</span><b class="kc-best">0</b></div>' +
    '<div class="kc-stat kc-stat-c"><span class="kc-stat-label" data-i18n="game.lives">Lives</span><b class="kc-lives"></b></div>' +
    '</div>' +
    '<div class="kc-game-stage"><canvas width="300" height="340"></canvas>' +
    '<div class="kc-xo" hidden role="grid"></div>' +
    '<div class="kc-game-count" hidden aria-hidden="true"></div>' +
    '<div class="kc-game-cover"><p class="kc-game-big"></p>' +
    '<p class="kc-game-hint"></p><p class="kc-game-record"></p><div class="kc-game-keys" aria-hidden="true"></div>' +
    '<div class="kc-level" role="radiogroup" aria-label="Level" data-i18n-aria="game.level" hidden>' +
    '<button type="button" role="radio" data-level="easy" data-i18n="game.easy">Easy</button>' +
    '<button type="button" role="radio" data-level="medium" data-i18n="game.medium">Medium</button>' +
    '<button type="button" role="radio" data-level="hard" data-i18n="game.hard">Hard</button></div>' +
    '<button type="button" class="btn-kc kc-game-start" data-i18n="game.start">Start</button></div></div>' +
    '<div class="kc-pad" hidden aria-hidden="true">' +
    '<button type="button" data-dir="up"><i class="bi bi-caret-up-fill"></i></button>' +
    '<button type="button" data-dir="left"><i class="bi bi-caret-left-fill"></i></button>' +
    '<button type="button" data-dir="down"><i class="bi bi-caret-down-fill"></i></button>' +
    '<button type="button" data-dir="right"><i class="bi bi-caret-right-fill"></i></button></div>' +
    '</div>'
  );
  document.body.appendChild(panel);
  translate(panel);

  var canvas = part<HTMLCanvasElement>(panel, 'canvas');
  var ctx = canvas.getContext('2d')!;
  var W = 300, H = 340, dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.scale(dpr, dpr);
  var stage = part(panel, '.kc-game-stage');
  var cover = part(panel, '.kc-game-cover');
  var big = part(panel, '.kc-game-big');
  var hint = part(panel, '.kc-game-hint');
  var record = part(panel, '.kc-game-record');
  var keysEl = part(panel, '.kc-game-keys');
  var KEYCAPS: Record<string, string[]> = { bug: ['←', '→'], snake: ['↑', '←', '↓', '→'], xo: [] };
  var startBtn = part(panel, '.kc-game-start');
  var countEl = part(panel, '.kc-game-count');
  var scoreEl = part(panel, '.kc-score');
  var bestEl = part(panel, '.kc-best');
  var livesEl = part(panel, '.kc-lives');
  var levelEl = part(panel, '.kc-level');
  var xoEl = part(panel, '.kc-xo');
  var pad = part(panel, '.kc-pad');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function num(n: number) { return String(n); }
  function readBest(k: string) { try { return parseInt(localStorage.getItem(k) || '0', 10) || 0; } catch (e) { return 0; } }
  function saveBest(k: string, v: number) { if (!allowed('pref')) return; try { localStorage.setItem(k, String(v)); } catch (e) { } }

  type Timer = ReturnType<typeof setTimeout> | undefined;
  var current = 'bug', running = false, raf = 0, countTimer: Timer, xoTimer: Timer;
  var keys: Record<string, boolean> = {};
  var col = { accent: '', ink: '', dark: false, line: '' };
  // colours follow the site theme (light or dark)
  function colours() {
    var cs = getComputedStyle(panel);
    col.accent = cs.getPropertyValue('--accent-color').trim() || '#ff4a17';
    col.ink = cs.getPropertyValue('--heading-color').trim() || '#222';
    col.dark = document.documentElement.getAttribute('data-theme') === 'dark';
    col.line = col.dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
    clearTimeout(countTimer);
    clearTimeout(xoTimer);
    countEl.hidden = true;
    keys = {};
  }

  type Cover = { title: string; hint?: string; hintKey?: string; record?: string; isNew?: boolean; start?: string; over?: boolean };
  function showCover(o: Cover) {
    big.setAttribute('data-i18n', o.title); big.textContent = '';
    if (o.hintKey) { hint.setAttribute('data-i18n', o.hintKey); } else { hint.removeAttribute('data-i18n'); hint.textContent = o.hint || ''; }
    record.textContent = o.record || '';
    keysEl.innerHTML = o.over ? '' : KEYCAPS[current].map(function (k) { return '<kbd>' + k + '</kbd>'; }).join('');
    record.classList.toggle('is-new', !!o.isNew);
    startBtn.setAttribute('data-i18n', o.start || 'game.start');
    translate(cover);
    cover.classList.toggle('is-over', !!o.over);
    cover.hidden = false;
  }

  // 3, 2, 1, go — then the game starts
  function countdown(go: () => void) {
    cover.hidden = true;
    panel.focus({ preventScroll: true });
    if (reduce) { go(); return; }
    var steps = ['3', '2', '1', t('game.go', 'Go!')], i = 0;
    countEl.hidden = false;
    (function next() {
      if (i >= steps.length) { countEl.hidden = true; go(); return; }
      countEl.textContent = steps[i++];
      countEl.classList.remove('is-pop'); void countEl.offsetWidth; countEl.classList.add('is-pop');
      countTimer = setTimeout(next, i === steps.length ? 380 : 520);
    })();
  }

  /* ---- shared effects: sparks, floating scores, shake ---- */
  type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; c: string; r: number };
  type Pop = { x: number; y: number; text: string; life: number; good: boolean };
  var sparks: Spark[] = [], pops: Pop[] = [], shake = 0;
  function burst(x: number, y: number, colour: string, n?: number) {
    if (reduce) return;
    for (var i = 0; i < (n || 10); i++) {
      var a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 2.6;
      sparks.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.6, life: 26 + Math.random() * 14, max: 40, c: colour, r: 1.6 + Math.random() * 2 });
    }
  }
  function pop(x: number, y: number, text: string, good: boolean) { pops.push({ x: x, y: y, text: text, life: 36, good: good }); }
  function effects(dt: number) {
    sparks.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.08 * dt; p.life -= dt; });
    sparks = sparks.filter(function (p) { return p.life > 0; });
    pops.forEach(function (p) { p.y -= 0.7 * dt; p.life -= dt; });
    pops = pops.filter(function (p) { return p.life > 0; });
    shake = Math.max(0, shake - dt);
  }
  function drawEffects() {
    sparks.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.font = '800 15px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    pops.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 20));
      ctx.fillStyle = p.good ? col.accent : (col.dark ? '#aaa' : '#777');
      ctx.fillText(p.text, p.x, p.y);
    });
    ctx.globalAlpha = 1;
  }
  function frame(drawBoard: () => void) {
    colours();
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    drawBoard();
    drawEffects();
    ctx.restore();
  }
  // a fine 20px grid, like graph paper on a screen
  function dots() {
    ctx.fillStyle = col.line;
    for (var gx = 20; gx < W; gx += 20) ctx.fillRect(gx, 0, 1, H);
    for (var gy = 20; gy < H; gy += 20) ctx.fillRect(0, gy, W, 1);
  }
  // Small hand-drawn sprites (no emoji): ladybug, flame, fish, and น้องคิทเท่น as the catcher
  var kitten = new Image();
  kitten.src = ROOT + 'assets/img/mascot/kitten-face-96.png';
  function ladybug(x: number, y: number, r: number) {
    ctx.fillStyle = '#3a3a3c';
    ctx.beginPath(); ctx.arc(x, y - r * 0.85, r * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e5322d';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1d1d1f'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
    ctx.fillStyle = '#1d1d1f';
    [[-0.45, -0.25], [0.45, -0.25], [-0.4, 0.4], [0.4, 0.4]].forEach(function (d) {
      ctx.beginPath(); ctx.arc(x + d[0] * r, y + d[1] * r, r * 0.18, 0, Math.PI * 2); ctx.fill();
    });
  }
  function flame(x: number, y: number, r: number, t: number) {
    var f = 1 + Math.sin(t) * 0.08;
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath();
    ctx.moveTo(x, y - r * 1.25 * f);
    ctx.quadraticCurveTo(x + r * 1.05, y - r * 0.1, x + r * 0.55, y + r * 0.8);
    ctx.quadraticCurveTo(x, y + r * 1.1, x - r * 0.55, y + r * 0.8);
    ctx.quadraticCurveTo(x - r * 1.05, y - r * 0.1, x, y - r * 1.25 * f);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.35, r * 0.32, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
  }
  function fish(x: number, y: number, r: number, colour?: string) {
    ctx.fillStyle = colour || '#2f8fe0';
    ctx.beginPath(); ctx.ellipse(x - r * 0.15, y, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + r * 0.6, y); ctx.lineTo(x + r * 1.25, y - r * 0.55); ctx.lineTo(x + r * 1.25, y + r * 0.55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - r * 0.62, y - r * 0.12, r * 0.17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d1d1f'; ctx.beginPath(); ctx.arc(x - r * 0.66, y - r * 0.12, r * 0.08, 0, Math.PI * 2); ctx.fill();
  }

  /* ---- Bug Hunt: catch bugs, dodge fire; a streak earns bonus points ---- */
  type Falling = { kind: string; x: number; y: number; v: number; wob: number };
  var bug = { x: W / 2, target: W / 2, tilt: 0, items: [] as Falling[], score: 0, lives: 3, spawn: 0, last: 0, streak: 0, hurt: 0 };
  function hearts() { livesEl.textContent = '♥'.repeat(Math.max(0, bug.lives)) + '♡'.repeat(Math.max(0, 3 - bug.lives)); }
  function bugBoard() {
    dots();
    // the floor line the cat walks on
    ctx.fillStyle = col.dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, H - 8, W, 1);
    bug.items.forEach(function (it) {
      var x = it.x + Math.sin(it.wob) * 3;
      if (it.kind === 'bug') ladybug(x, it.y, 9);
      else if (it.kind === 'fire') flame(x, it.y, 10, it.wob * 3);
      else fish(x, it.y, 11);
    });
    ctx.save();
    ctx.translate(bug.x, H - 28);
    ctx.rotate(bug.tilt);
    if (bug.hurt > 0 && Math.floor(bug.hurt / 4) % 2) ctx.globalAlpha = 0.35;
    if (kitten.complete && kitten.naturalWidth) {
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(kitten, -20, -20, 40, 40); ctx.restore();
      ctx.strokeStyle = col.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.stroke();
    } else { ctx.fillStyle = col.accent; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    if (bug.streak >= 5) {
      ctx.font = '700 11px Inter, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = col.accent;
      ctx.fillText(t('game.combo', 'Combo') + ' ×' + (1 + Math.min(2, Math.floor(bug.streak / 5))), 10, 16);
    }
  }
  function bugStart() {
    colours();
    bug.items = []; bug.score = 0; bug.lives = 3; bug.spawn = 0; bug.streak = 0; bug.hurt = 0;
    sparks = []; pops = []; shake = 0;
    bug.x = bug.target = W / 2; scoreEl.textContent = num(0); hearts();
    frame(bugBoard);
    countdown(function () { running = true; bug.last = performance.now(); raf = requestAnimationFrame(bugLoop); });
  }
  function bugLoop(now: number) {
    if (!running || current !== 'bug') return;
    var dt = Math.min(2.5, (now - bug.last) / 16.67); bug.last = now;
    if (keys.ArrowLeft || keys.a) bug.target -= 7 * dt;
    if (keys.ArrowRight || keys.d) bug.target += 7 * dt;
    bug.target = Math.max(20, Math.min(W - 20, bug.target));
    var move = (bug.target - bug.x) * Math.min(1, 0.35 * dt);
    bug.x += move;
    bug.tilt += (Math.max(-0.3, Math.min(0.3, move * 0.05)) - bug.tilt) * 0.3;
    bug.hurt = Math.max(0, bug.hurt - dt);
    bug.spawn -= dt;
    if (bug.spawn <= 0) {
      var r = Math.random();
      bug.items.push({ kind: r < 0.68 ? 'bug' : r < 0.9 ? 'fire' : 'fish', x: 16 + Math.random() * (W - 32), y: -20,
        v: 1.4 + Math.min(bug.score, 80) * 0.04 + Math.random() * 0.8, wob: Math.random() * 6.28 });
      bug.spawn = Math.max(15, 46 - bug.score * 0.45);
    }
    for (var i = bug.items.length - 1; i >= 0; i--) {
      var it = bug.items[i];
      it.y += it.v * dt; it.wob += 0.08 * dt;
      if (it.y > H - 52 && it.y < H - 8 && Math.abs(it.x - bug.x) < 26) {
        bug.items.splice(i, 1);
        if (it.kind === 'fire') {
          bug.lives--; bug.streak = 0; bug.hurt = 40; shake = 10; hearts();
          burst(it.x, H - 40, '#ff8a00', 14); pop(it.x, H - 64, '−♥', false);
        } else {
          bug.streak++;
          var add = (it.kind === 'fish' ? 3 : 1) * (1 + Math.min(2, Math.floor(bug.streak / 5)));
          bug.score += add; scoreEl.textContent = num(bug.score);
          burst(it.x, H - 40, it.kind === 'fish' ? '#2f8fe0' : col.accent, 9); pop(it.x, H - 64, '+' + add, true);
        }
      } else if (it.y > H + 20) {
        if (it.kind === 'bug') bug.streak = 0; // a bug got away: the streak starts again
        bug.items.splice(i, 1);
      }
    }
    effects(dt);
    frame(bugBoard);
    if (bug.lives <= 0) { end('kc-bughunt-best', bug.score); return; }
    raf = requestAnimationFrame(bugLoop);
  }

  /* ---- Snake: eat fish, grow, avoid walls and yourself ----
     Turns wait in a short queue so quick presses are never lost, and the
     snake glides between squares instead of jumping. */
  var C = 20, COLS = W / C, ROWS = H / C;
  type Cell = { x: number; y: number };
  var snake = { body: [] as Cell[], prev: [] as Cell[], dir: 'right', queue: [] as string[], food: null as Cell | null, score: 0, acc: 0, last: 0, foodT: 0, dead: false };
  var DIRS: Record<string, number[]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  var OPP: Record<string, string> = { up: 'down', down: 'up', left: 'right', right: 'left' };
  function placeFood() {
    var free: Cell[] = [];
    for (var x = 0; x < COLS; x++) for (var y = 0; y < ROWS; y++) {
      if (!snake.body.some(function (b) { return b.x === x && b.y === y; })) free.push({ x: x, y: y });
    }
    snake.food = free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }
  function snakeSpeed() { return Math.max(70, 150 - snake.score * 4); }
  function snakeBoard(k: number) {
    // checkerboard
    ctx.fillStyle = col.line;
    for (var x = 0; x < COLS; x++) for (var y = 0; y < ROWS; y++) if ((x + y) % 2) ctx.fillRect(x * C, y * C, C, C);
    if (snake.food) {
      var s = 1 + Math.sin(snake.foodT / 160) * 0.06;
      fish(snake.food.x * C + C / 2, snake.food.y * C + C / 2, 6.5 * s);
    }
    if (!snake.body.length) return;
    // body: a thick rounded line through every segment, tail fading lighter
    var pts = snake.body.map(function (b, i) {
      var p = snake.prev[i] || b;
      if (Math.abs(b.x - p.x) > 1 || Math.abs(b.y - p.y) > 1) p = b; // it just wrapped
      return { x: (p.x + (b.x - p.x) * k) * C + C / 2, y: (p.y + (b.y - p.y) * k) * C + C / 2 };
    });
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (var i = pts.length - 1; i > 0; i--) {
      ctx.strokeStyle = col.accent;
      ctx.globalAlpha = Math.max(0.35, 1 - i / (pts.length + 6));
      ctx.lineWidth = Math.max(9, 15 - i * 0.25);
      ctx.fillStyle = col.accent;
      ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill();
      if (Math.abs(pts[i].x - pts[i - 1].x) > C * 1.5 || Math.abs(pts[i].y - pts[i - 1].y) > C * 1.5) continue; // the gap across a wall
      ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i - 1].x, pts[i - 1].y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    var h = pts[0], d = DIRS[snake.dir];
    ctx.fillStyle = col.accent;
    ctx.beginPath(); ctx.arc(h.x, h.y, 9, 0, Math.PI * 2); ctx.fill();
    // eyes look the way the snake is going
    var px = -d[1], py = d[0];
    [1, -1].forEach(function (side) {
      var ex = h.x + d[0] * 3 + px * 4 * side, ey = h.y + d[1] * 3 + py * 4 * side;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(ex + d[0] * 1.1, ey + d[1] * 1.1, 1.4, 0, Math.PI * 2); ctx.fill();
    });
  }
  function snakeStep() {
    if (snake.queue.length) snake.dir = snake.queue.shift()!;
    var d = DIRS[snake.dir], h = snake.body[0];
    // through a wall and out the other side
    var head = { x: (h.x + d[0] + COLS) % COLS, y: (h.y + d[1] + ROWS) % ROWS };
    var eats = !!snake.food && head.x === snake.food.x && head.y === snake.food.y;
    // the tail moves out of the way this step, unless the snake is growing
    var solid = eats ? snake.body : snake.body.slice(0, -1);
    if (solid.some(function (b) { return b.x === head.x && b.y === head.y; })) {
      snake.dead = true; shake = 12;
      burst(h.x * C + C / 2, h.y * C + C / 2, col.accent, 18);
      return false;
    }
    var before = snake.body.map(function (b) { return { x: b.x, y: b.y }; });
    snake.body.unshift(head);
    if (eats) {
      snake.score++; scoreEl.textContent = num(snake.score);
      burst(head.x * C + C / 2, head.y * C + C / 2, '#2f8fe0', 10);
      pop(head.x * C + C / 2, head.y * C - 4, '+1', true);
      before.push(before[before.length - 1]);
      placeFood();
    } else snake.body.pop();
    snake.prev = before;
    return true;
  }
  function snakeLoop(now: number) {
    if (!running || current !== 'snake') return;
    var ms = Math.min(250, now - snake.last); snake.last = now;
    snake.acc += ms; snake.foodT += ms;
    var speed = snakeSpeed();
    while (snake.acc >= speed) {
      snake.acc -= speed;
      if (!snakeStep()) { deathFrames(performance.now()); return; }
    }
    effects(ms / 16.67);
    frame(function () { snakeBoard(snake.acc / speed); });
    raf = requestAnimationFrame(snakeLoop);
  }
  // let the crash sparks play for a moment before the game-over card
  function deathFrames(startAt: number) {
    (function f(now: number) {
      effects(1);
      frame(function () { snakeBoard(1); });
      if (now - startAt < 520 && !reduce) raf = requestAnimationFrame(f);
      else end('kc-snake-best', snake.score);
    })(startAt);
  }
  function snakeStart() {
    colours();
    var mx = Math.floor(COLS / 2), my = Math.floor(ROWS / 2);
    snake.body = [{ x: mx, y: my }, { x: mx - 1, y: my }, { x: mx - 2, y: my }];
    snake.prev = snake.body.map(function (b) { return { x: b.x, y: b.y }; });
    snake.dir = 'right'; snake.queue = []; snake.score = 0; snake.acc = 0; snake.dead = false;
    sparks = []; pops = []; shake = 0;
    scoreEl.textContent = num(0);
    placeFood();
    frame(function () { snakeBoard(1); });
    countdown(function () { running = true; snake.last = performance.now(); raf = requestAnimationFrame(snakeLoop); });
  }
  function turn(dir: string) {
    if (current !== 'snake' || !DIRS[dir]) return;
    var last = snake.queue.length ? snake.queue[snake.queue.length - 1] : snake.dir;
    if (dir === last || dir === OPP[last] || snake.queue.length >= 3) return;
    snake.queue.push(dir);
  }

  /* ---- XO: you are X; three levels; who goes first takes turns ---- */
  type Win = { mark: string; line?: number[] };
  var xo = { cells: [] as string[], over: true, tally: { w: 0, l: 0, d: 0 }, level: 'medium', cpuFirst: false, lastMove: -1, thinking: false };
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function winner(c: string[]): Win | null {
    for (var i = 0; i < LINES.length; i++) { var l = LINES[i]; if (c[l[0]] && c[l[0]] === c[l[1]] && c[l[0]] === c[l[2]]) return { mark: c[l[0]], line: l }; }
    return c.every(Boolean) ? { mark: 'draw' } : null;
  }
  function freeCells(c: string[]) { return c.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i >= 0; }); }
  function finds(c: string[], mark: string) {
    var free = freeCells(c);
    for (var i = 0; i < free.length; i++) { var tt = c.slice(); tt[free[i]] = mark; var w = winner(tt); if (w && w.mark === mark) return free[i]; }
    return -1;
  }
  // Hard: perfect play (you can draw, never win)
  function minimax(c: string[], me: boolean): { score: number; move: number } {
    var w = winner(c);
    if (w) return { score: w.mark === 'O' ? 10 : w.mark === 'X' ? -10 : 0, move: -1 };
    var best = { score: me ? -99 : 99, move: -1 };
    freeCells(c).forEach(function (i) {
      c[i] = me ? 'O' : 'X';
      var s = minimax(c, !me).score;
      s += s > 0 ? -0.1 : s < 0 ? 0.1 : 0; // prefer faster wins, slower losses
      c[i] = '';
      if (me ? s > best.score : s < best.score) best = { score: s, move: i };
    });
    return best;
  }
  function cpuMove() {
    var c = xo.cells, free = freeCells(c);
    if (xo.level === 'hard') {
      if (free.length === 9) return [0, 2, 6, 8, 4][Math.floor(Math.random() * 5)];
      return minimax(c.slice(), true).move;
    }
    if (xo.level === 'easy' && Math.random() < 0.55) return free[Math.floor(Math.random() * free.length)];
    var m = finds(c, 'O');
    if (m < 0) {
      m = finds(c, 'X');
      // medium sometimes misses a block, so a sharp player can win
      if (m >= 0 && Math.random() < (xo.level === 'easy' ? 0.5 : 0.2)) m = -1;
    }
    if (m < 0 && !c[4] && Math.random() < 0.8) m = 4;
    if (m < 0) { var corners = [0, 2, 6, 8].filter(function (i) { return !c[i]; }); if (corners.length && Math.random() < 0.7) m = corners[Math.floor(Math.random() * corners.length)]; }
    if (m < 0) m = free[Math.floor(Math.random() * free.length)];
    return m;
  }
  function xoStats() {
    scoreEl.textContent = num(xo.tally.w);
    bestEl.textContent = num(xo.tally.l);
    livesEl.textContent = num(xo.tally.d);
  }
  var MARK: Record<string, string> = {
    X: '<svg viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d="M11 11 L29 29"/><path pathLength="1" d="M29 11 L11 29"/></svg>',
    O: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle pathLength="1" cx="20" cy="20" r="10.5"/></svg>'
  };
  function xoRender(win?: Win) {
    xoEl.innerHTML = xo.cells.map(function (v, i) {
      var hot = win && win.line && win.line.indexOf(i) >= 0;
      return '<button type="button" role="gridcell" data-i="' + i + '" class="' + (v ? 'is-' + v.toLowerCase() : '') + (i === xo.lastMove ? ' is-new' : '') + (hot ? ' is-win' : '') + '"' +
        (v || xo.over ? ' disabled' : '') + ' aria-label="' + (v || (i + 1)) + '">' + (v ? MARK[v] : '') + '</button>';
    }).join('');
    xoEl.classList.toggle('is-thinking', !!xo.thinking);
  }
  function xoFinish(w: Win) {
    xo.over = true;
    var key = w.mark === 'X' ? 'game.you_win' : w.mark === 'O' ? 'game.cpu_win' : 'game.draw';
    xo.tally[w.mark === 'X' ? 'w' : w.mark === 'O' ? 'l' : 'd']++;
    xoStats(); xoRender(w);
    xoTimer = setTimeout(function () {
      showCover({ title: key, hintKey: 'game.xo_next', start: 'game.again', over: true });
    }, 900);
  }
  function cpuTurn() {
    xo.thinking = true; xo.over = true; xoRender();
    xoTimer = setTimeout(function () {
      xo.thinking = false; xo.over = false;
      var m = cpuMove();
      xo.cells[m] = 'O'; xo.lastMove = m;
      var w = winner(xo.cells);
      if (w) xoFinish(w); else xoRender();
    }, 420 + Math.random() * 260);
  }
  function xoStart() {
    xo.cells = Array(9).fill(''); xo.over = false; xo.lastMove = -1; xo.thinking = false;
    cover.hidden = true; xoStats(); xoRender();
    if (xo.cpuFirst) cpuTurn();
    xo.cpuFirst = !xo.cpuFirst; // the next round the other side opens
  }
  function setLevel(level: string) {
    xo.level = level;
    levelEl.querySelectorAll('[data-level]').forEach(function (b) {
      var on = b.getAttribute('data-level') === level;
      b.classList.toggle('is-active', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }
  levelEl.addEventListener('click', function (e) {
    var b = (e.target as Element).closest('[data-level]');
    if (!b || b.getAttribute('data-level') === xo.level) return;
    setLevel(b.getAttribute('data-level') || 'medium');
    xo.tally = { w: 0, l: 0, d: 0 }; xo.cpuFirst = false;
    xoStats();
  });
  xoEl.addEventListener('click', function (e) {
    var b = (e.target as Element).closest('button[data-i]');
    if (!b || xo.over) return;
    var i = Number(b.getAttribute('data-i'));
    if (xo.cells[i]) return;
    xo.cells[i] = 'X'; xo.lastMove = i;
    var w = winner(xo.cells);
    if (w) { xoFinish(w); return; }
    cpuTurn();
  });

  /* ---- shared ---- */
  function end(bestKey: string, score: number) {
    running = false;
    cancelAnimationFrame(raf);
    var best = readBest(bestKey), isNew = score > 0 && score > best;
    if (isNew) { saveBest(bestKey, score); bestEl.textContent = num(score); }
    showCover({ title: 'game.over', hint: t('game.score', 'Score') + ' ' + score,
      record: isNew ? t('game.new_best', 'New best!') : t('game.best', 'Best') + ' ' + Math.max(best, score), isNew: isNew, start: 'game.again', over: true });
    startBtn.focus({ preventScroll: true });
  }
  var INFO: Record<string, { title: string; hint: string; best: string | null }> = {
    bug: { title: 'game.title', hint: 'game.hint', best: 'kc-bughunt-best' },
    snake: { title: 'game.snake_title', hint: 'game.snake_hint', best: 'kc-snake-best' },
    xo: { title: 'game.xo_title', hint: 'game.xo_hint', best: null }
  };
  function select(name: string) {
    stop();
    current = name;
    colours();
    panel.querySelectorAll('[data-game]').forEach(function (b) {
      var on = b.getAttribute('data-game') === name;
      b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var info = INFO[name];
    canvas.hidden = name === 'xo';
    xoEl.hidden = name !== 'xo';
    pad.hidden = name !== 'snake';
    levelEl.hidden = name !== 'xo';
    panel.classList.toggle('is-xo', name === 'xo');
    // cells: Bug Hunt score · best · lives, Snake score · best, XO wins · losses · draws
    var LABELS = ({ bug: ['game.score', 'game.best', 'game.lives'], snake: ['game.score', 'game.best', null], xo: ['game.wins', 'game.losses', 'game.draw'] } as Record<string, (string | null)[]>)[name];
    ['.kc-stat-a', '.kc-stat-best', '.kc-stat-c'].forEach(function (sel, i) {
      var cell = part(panel, sel), label = LABELS[i];
      cell.hidden = !label;
      if (label) { part(cell, '.kc-stat-label').setAttribute('data-i18n', label); translate(cell); }
    });
    bestEl.textContent = info.best ? num(readBest(info.best)) : '';
    scoreEl.textContent = num(0);
    livesEl.textContent = '';
    sparks = []; pops = []; shake = 0;
    if (name === 'bug') { bug.items = []; bug.x = W / 2; bug.lives = 3; hearts(); frame(bugBoard); }
    if (name === 'snake') { snake.body = []; snake.food = null; frame(function () { snakeBoard(1); }); }
    if (name === 'xo') { xo.cells = Array(9).fill(''); xo.over = true; xo.lastMove = -1; setLevel(xo.level); xoRender(); xoStats(); }
    var bestScore = info.best ? readBest(info.best) : 0;
    showCover({ title: info.title, hintKey: info.hint, record: bestScore ? t('game.best', 'Best') + ' ' + bestScore : '', start: 'game.start' });
  }
  panel.querySelectorAll('[data-game]').forEach(function (b) {
    b.addEventListener('click', function () { select(b.getAttribute('data-game') || 'bug'); });
  });
  startBtn.addEventListener('click', function () {
    if (current === 'bug') bugStart(); else if (current === 'snake') snakeStart(); else { panel.focus({ preventScroll: true }); xoStart(); }
  });

  // controls
  function toCanvasX(e: PointerEvent) { var r = canvas.getBoundingClientRect(); return (e.clientX - r.left) * (W / r.width); }
  canvas.addEventListener('pointermove', function (e) { if (current === 'bug') bug.target = toCanvasX(e); });
  var swipe: { x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', function (e) {
    if (current === 'bug') bug.target = toCanvasX(e);
    else swipe = { x: e.clientX, y: e.clientY };
  });
  // a swipe turns as soon as it is long enough, not only when the finger lifts
  canvas.addEventListener('pointermove', function (e) {
    if (!swipe || current !== 'snake') return;
    var from = swipe, dx = e.clientX - from.x, dy = e.clientY - from.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    swipe = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointerup', function () { swipe = null; });
  canvas.addEventListener('pointercancel', function () { swipe = null; });
  pad.addEventListener('pointerdown', function (e) { var b = (e.target as Element).closest('[data-dir]'); if (b) { e.preventDefault(); turn(b.getAttribute('data-dir') || ''); } });
  var KEYDIR: Record<string, string> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
  // keys work while the panel is open, even if focus has wandered back to the page
  document.addEventListener('keydown', function (e) {
    if (panel.hidden || /INPUT|TEXTAREA|SELECT/.test((e.target as Element).tagName)) return;
    var playing = running || !countEl.hidden;
    if (current === 'snake' && playing && KEYDIR[e.key]) { turn(KEYDIR[e.key]); e.preventDefault(); }
    if (current === 'bug' && playing && KEYDIR[e.key] && /left|right/.test(KEYDIR[e.key])) { keys[e.key] = true; e.preventDefault(); }
  });
  document.addEventListener('keyup', function (e) { keys[e.key] = false; });
  window.addEventListener('blur', function () { keys = {}; });
  // pause cleanly when the tab is hidden: the loops skip the time away
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { bug.last = snake.last = performance.now(); }
  });

  function openPanel() {
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    btn.classList.add('is-open');
    select(current);
    requestAnimationFrame(function () { panel.classList.add('open'); startBtn.focus({ preventScroll: true }); });
  }
  function closePanel() {
    stop();
    panel.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    btn.classList.remove('is-open');
    setTimeout(function () { panel.hidden = true; }, 220);
  }
  btn.addEventListener('click', function () { panel.hidden ? openPanel() : closePanel(); });
  part(panel, '.kc-game-close').addEventListener('click', closePanel);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) closePanel(); });
  document.addEventListener('kc:langchange', function () { translate(panel); });
  return { open: openPanel };
}
