// A paper Möbius strip drawn on a 2D canvas: flat colour, ink edges, paw prints that walk both "sides".
// Used for the login backdrop, the hand-off from sign-in to the back office, and the page loader.
(function () {
    'use strict';
    const R = 2, W = 0.72, TAU = Math.PI * 2, NEAR = 0.07;
    const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = (a) => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));
    const mix = (a, b, k) => add(mul(a, 1 - k), mul(b, k));
    const clamp = (x) => Math.max(0, Math.min(1, x));
    const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

    // Surface point: u runs around the loop, v across the band. The cos/sin of u/2 give the half twist.
    const P = (u, v) => { const r = R + v * Math.cos(u / 2); return [r * Math.cos(u), r * Math.sin(u), v * Math.sin(u / 2)]; };
    const normal = (u) => norm(cross([-Math.sin(u), Math.cos(u), 0], [Math.cos(u / 2) * Math.cos(u), Math.cos(u / 2) * Math.sin(u), Math.sin(u / 2)]));

    // Geometry is built once.
    const NU = 128, NV = 6, quads = [];
    for (let i = 0; i < NU; i++) {
        const u0 = (i / NU) * TAU, u1 = ((i + 1) / NU) * TAU;
        for (let j = 0; j < NV; j++) {
            const v0 = -W + (2 * W * j) / NV, v1 = -W + (2 * W * (j + 1)) / NV;
            const rim = j === 0 || j === NV - 1;
            quads.push({ p: [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)], n: normal((u0 + u1) / 2), c: rim ? 1 : (Math.floor(i / 8) % 2 ? 2 : 0), edge: j === 0 ? [0, 1] : j === NV - 1 ? [2, 3] : null });
        }
    }
    const PADS = [[0, -0.02, 0.085], [0.12, -0.11, 0.038], [0.15, -0.038, 0.04], [0.15, 0.038, 0.04], [0.12, 0.11, 0.038]];
    const paws = [];
    for (let k = 0; k < 22; k++) {
        const u = (k / 22) * TAU * 2, side = k % 2 ? 0.19 : -0.19, lift = u < TAU ? 1 : -1;
        const uu = u % TAU, vv = u < TAU ? side : -side;
        PADS.forEach(([du, dv, r]) => {
            const pts = [];
            for (let a = 0; a < 8; a++) { const t = (a / 8) * TAU, pu = uu + (du + Math.cos(t) * r) / R, pv = vv + dv + Math.sin(t) * r; pts.push(add(P(pu, pv), mul(normal(pu), 0.012 * lift))); }
            paws.push({ p: pts, n: mul(normal(uu), lift) });
        });
    }

    const PALETTE = [[255, 74, 23], [62, 90, 110], [248, 250, 252]];   // brand orange, slate, white (public site)
    const LIGHT = norm([0.35, -0.55, 0.75]);

    function camera(pos, target, up) {
        const f = norm(sub(target, pos)), r = norm(cross(f, up)), d = cross(r, f);
        return { pos, r, d, f };
    }
    const toCam = (c, p) => { const q = sub(p, c.pos); return [dot(q, c.r), dot(q, c.d), dot(q, c.f)]; };
    function clipNear(pts) {
        const out = [];
        for (let i = 0; i < pts.length; i++) {
            const a = pts[i], b = pts[(i + 1) % pts.length], ia = a[2] > NEAR, ib = b[2] > NEAR;
            if (ia) out.push(a);
            if (ia !== ib) out.push(mix(a, b, (NEAR - a[2]) / (b[2] - a[2])));
        }
        return out;
    }

    // Draw the strip as seen by cam. focal is in pixels.
    function draw(g, w, h, cam, focal, opts) {
        const o = opts || {}, cx = w * (o.cx === undefined ? 0.5 : o.cx), cy = h * (o.cy === undefined ? 0.5 : o.cy), items = [];
        const proj = (q) => [cx + (q[0] / q[2]) * focal, cy - (q[1] / q[2]) * focal];
        const push = (src, kind, n, extra) => {
            const cs = src.map((p) => toCam(cam, p)), cl = clipNear(cs);
            if (cl.length < 3) return;
            let z = 0; cs.forEach((q) => { z += q[2]; });
            items.push({ z: z / cs.length - (kind === 'paw' ? 0.09 : 0), pts: cl.map(proj), cs, kind, n, extra });
        };
        quads.forEach((q) => push(q.p, 'q', q.n, q));
        if (o.paws !== false) {
            paws.forEach((p) => { if (dot(p.n, sub(cam.pos, p.p[0])) > 0) push(p.p, 'paw', p.n); });
        }
        items.sort((a, b) => b.z - a.z);
        const path = (pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
        items.forEach((it) => {
            path(it.pts);
            if (it.kind === 'paw') { g.fillStyle = 'rgba(39, 61, 78, 0.9)'; g.fill(); return; }
            const col = PALETTE[it.extra.c], s = 0.62 + 0.38 * Math.abs(dot(it.n, LIGHT));
            const css = `rgb(${(col[0] * s) | 0},${(col[1] * s) | 0},${(col[2] * s) | 0})`;
            g.fillStyle = css; g.strokeStyle = css; g.lineWidth = 0.8; g.fill(); g.stroke();
            const e = it.extra.edge;
            if (e && it.cs[e[0]][2] > NEAR && it.cs[e[1]][2] > NEAR) {
                const a = proj(it.cs[e[0]]), b = proj(it.cs[e[1]]);
                g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = '#15222b';
                g.lineWidth = Math.min(o.edge || 2.2, (focal / it.cs[e[0]][2]) * 0.02 + 0.6); g.lineCap = 'round'; g.stroke();
            }
        });
    }

    // Looking at the whole strip from outside.
    function orbit(spin, tilt, dist) {
        const pos = [Math.cos(spin) * Math.cos(tilt) * dist, Math.sin(spin) * Math.cos(tilt) * dist, Math.sin(tilt) * dist];
        return { pos, target: [0, 0, 0], up: [0, 0, 1] };
    }
    // Standing on the band and looking ahead; after one lap you are upside down, after two you are back.
    function ride(u) {
        const n = normal(u), n2 = normal(u + 0.5);
        return { pos: add(P(u, 0), mul(n, 0.62)), target: add(P(u + 0.72, 0), mul(n2, 0.14)), up: n };
    }
    const blend = (a, b, k) => camera(mix(a.pos, b.pos, k), mix(a.target, b.target, k), norm(mix(a.up, b.up, k)));

    function fit(canvas, w, h) {
        const dpr = Math.min(devicePixelRatio || 1, 1.6);
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
        const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); return g;
    }

    // A slowly turning strip that leans toward the pointer. Returns { boost() }.
    function ambient(canvas, opts) {
        const o = opts || {}; let px = 0, py = 0, sx = 0, sy = 0, spin = 0.7, speed = 1, last = 0, dead = false;
        addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; });
        function frame(t) {
            if (dead) return;
            if (!canvas.isConnected) { dead = true; return; }
            const w = canvas.clientWidth, h = canvas.clientHeight, dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
            if (w && h) {
                sx += (px - sx) * 0.05; sy += (py - sy) * 0.05; speed += (1 - speed) * 0.03; spin += dt * (o.speed || 0.34) * speed;
                const g = fit(canvas, w, h), c = orbit(spin + sx * 1.2, 0.62 + sy * 0.5 + Math.sin(t / 2600) * 0.08, o.dist || 8.2);
                draw(g, w, h, camera(c.pos, c.target, c.up), Math.min(w, h) * (o.zoom || 1.28), { edge: 2 });
            }
            if (!calm()) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
        return { boost(k) { speed = k || 7; }, stop() { dead = true; } };
    }

    // ── The hand-off ─────────────────────────────────────────
    function overlay(label) {
        const el = document.createElement('div'); el.className = 'mb-over';
        el.innerHTML = '<canvas></canvas><p class="mb-label"></p><button type="button" class="mb-skip">ข้าม (Esc)</button>';
        el.querySelector('.mb-label').textContent = label || '';
        el.style.cssText = 'position:fixed;inset:0;z-index:2000;overflow:hidden';
        (document.body && getComputedStyle(document.body).display !== 'none' ? document.body : document.documentElement).appendChild(el);
        return el;
    }
    function bits(g, w, h, t, amount) {
        if (amount <= 0) return;
        const cols = ['#ff4a17', '#ffb36b', '#273d4e', '#9db0bd'];
        for (let i = 0; i < 70; i++) {
            const a = (i * 2.39996) % TAU, k = ((i * 0.137 + t * (0.55 + (i % 5) * 0.11)) % 1), d = k * k * Math.hypot(w, h) * 0.62 + 30;
            const x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d, s = 2 + k * 11;
            g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = amount * k; g.fillStyle = cols[i % 4]; g.fillRect(0, -1.5, s * 1.9, 3 + (i % 3)); g.restore();
        }
    }
    function run(el, total, paint, done, rate) {
        const sp = rate || 1;
        let ended = false, start = 0;
        const finish = () => { if (ended) return; ended = true; clearTimeout(guard); removeEventListener('keydown', key); done(); };
        const key = (e) => { if (e.key === 'Escape') finish(); };
        addEventListener('keydown', key);
        el.querySelector('.mb-skip').addEventListener('click', finish);
        const guard = setTimeout(finish, (total / sp) * 1000 + 700);    // never trap the user, even in a hidden tab
        function frame(now) {
            if (ended) return;
            if (!start) start = now;
            const t = ((now - start) / 1000) * sp;
            const w = el.clientWidth, h = el.clientHeight;
            paint(fit(el.querySelector('canvas'), w, h), w, h, Math.min(t, total));
            if (t >= total) finish(); else requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
    }
    const bgColour = () => getComputedStyle(document.documentElement).getPropertyValue('--kc-bg').trim() || '#eef1f4';

    // Sign-in succeeded: the strip opens from the button, turns once, then we land on it and ride the twist.
    function enter(done, from) {
        if (calm()) { done(); return; }
        const el = overlay('กำลังพาไปยังระบบหลังบ้าน'), bg = bgColour(), T = 3.5;
        const fx = from ? from.x : innerWidth / 2, fy = from ? from.y : innerHeight / 2;
        run(el, T, (g, w, h, t) => {
            const open = ease(t / 0.5);
            g.save(); g.beginPath(); g.arc(fx, fy, open * Math.hypot(w, h), 0, TAU); g.clip();
            g.fillStyle = bg; g.fillRect(0, 0, w, h);
            const land = ease((t - 0.95) / 0.95), u = 0.4 + Math.pow(Math.max(0, t - 1.1), 1.85) * 2.15;
            const far = orbit(0.4 + t * 2.1, 0.75 - t * 0.18, 13 - ease(t / 1.1) * 5.4);
            const cam = blend(far, ride(u), land), min = Math.min(w, h), focal = min * 1.28 * (1 - land) + Math.max(w, h) * 0.58 * land;
            bits(g, w, h, t, ease((t - 1.7) / 0.7) * (1 - ease((t - 3.15) / 0.3)));
            draw(g, w, h, cam, focal, { edge: 3.4 });
            const out = ease((t - 3.05) / 0.45);
            if (out > 0) { g.globalAlpha = out; g.fillStyle = bg; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
            g.restore();
            el.querySelector('.mb-label').style.opacity = String(ease((t - 0.35) / 0.4) * (1 - out));
        }, () => { try { sessionStorage.setItem('kc_mobius', '1'); } catch (e) { /* storage blocked */ } done(); }, 1.75);
    }

    // Arriving in the back office: pull back out of the strip and let the page show through.
    function arrive() {
        let flag = false;
        try { flag = sessionStorage.getItem('kc_mobius') === '1'; sessionStorage.removeItem('kc_mobius'); } catch (e) { /* storage blocked */ }
        if (!flag || calm()) return;
        const el = overlay('ยินดีต้อนรับกลับมา'), bg = bgColour(), T = 1.35;
        const g0 = fit(el.querySelector('canvas'), innerWidth, innerHeight); g0.fillStyle = bg; g0.fillRect(0, 0, innerWidth, innerHeight);
        el.style.background = bg;
        const go = () => {
            el.style.background = 'transparent';
            run(el, T, (g, w, h, t) => {
                const k = ease(t / T), hole = ease((t - 0.45) / 0.9) * Math.hypot(w, h) * 0.62;
                g.fillStyle = bg; g.beginPath(); g.rect(0, 0, w, h); g.arc(w / 2, h / 2, hole, 0, TAU, true); g.fill();
                const far = orbit(3.2 + t * 2.4, 0.2 + k * 0.9, 6 + k * 13);
                g.globalAlpha = 1 - ease((t - 0.9) / 0.45);
                draw(g, w, h, blend(ride(5.2 + t * 2.4), far, ease(t / 0.85)), Math.min(w, h) * 1.28, { edge: 3 });
                g.globalAlpha = 1;
                el.querySelector('.mb-label').style.opacity = String(1 - ease((t - 0.35) / 0.4));
            }, () => el.remove(), 1.6);
        };
        // The shell hides its body until the sign-in check passes; wait for that before revealing it.
        let tries = 0;
        (function wait() {
            if (document.body && getComputedStyle(document.body).display !== 'none') go();
            else if (++tries < 80) setTimeout(wait, 50);
            else el.remove();
        })();
    }

    window.KCMobius = { ambient, enter, arrive };
})();
