// Shell-only polish: a sliding menu indicator, a thin load bar when a page changes, and keyboard shortcuts.
(function () {
    'use strict';
    const menu = document.querySelector('.sidebar-menu'), frame = document.getElementById('contentFrame');
    if (!menu || !frame) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ── Sliding indicator behind the active menu item ──
    const ind = document.createElement('i'); ind.className = 'menu-ind'; menu.prepend(ind); menu.classList.add('has-ind');
    let first = true;
    function place() {
        const a = menu.querySelector('.menu-item.active');
        if (!a || !a.offsetHeight) { ind.style.opacity = '0'; return; }
        if (first) { ind.style.transition = 'none'; }
        ind.style.opacity = '1'; ind.style.height = a.offsetHeight + 'px'; ind.style.transform = 'translateY(' + a.offsetTop + 'px)';
        if (first) { first = false; void ind.offsetHeight; ind.style.transition = ''; }
    }
    new MutationObserver(place).observe(menu, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    addEventListener('resize', place); setTimeout(place, 250);

    // ── Load bar while the content frame is loading ──
    const bar = document.createElement('div'); bar.className = 'route-bar'; (document.querySelector('.bo-main-wrapper') || document.body).prepend(bar);
    let fade = 0;
    new MutationObserver(() => {
        clearTimeout(fade);
        if (frame.classList.contains('is-loading')) { bar.style.transition = 'none'; bar.style.width = '0'; bar.style.opacity = '1'; void bar.offsetWidth; bar.style.transition = 'width 1.6s cubic-bezier(.1,.8,.2,1)'; bar.style.width = '78%'; }
        else { bar.style.transition = 'width .25s ease-out, opacity .4s .25s'; bar.style.width = '100%'; fade = setTimeout(() => { bar.style.opacity = '0'; }, 120); }
    }).observe(frame, { attributes: true, attributeFilter: ['class'] });

    // ── Page change: the new page swings in on a half twist, with a small turning strip while it loads ──
    const wrap = frame.parentElement; let loader = null, loaderT = 0, ctl = null, wasLoading = frame.classList.contains('is-loading');
    function dropLoader() { clearTimeout(loaderT); if (ctl) ctl.stop(); if (loader) loader.remove(); loader = ctl = null; }
    new MutationObserver(() => {
        const now = frame.classList.contains('is-loading'); if (now === wasLoading) return; wasLoading = now;
        if (now) {
            dropLoader();
            loaderT = setTimeout(() => { if (!window.KCMobius) return; loader = document.createElement('canvas'); loader.className = 'page-loader'; wrap.appendChild(loader); ctl = window.KCMobius.ambient(loader, { speed: 3.2, zoom: 1.35 }); }, 140);
        } else {
            dropLoader();
            if (!calm) frame.animate([{ transform: 'perspective(1600px) translateY(10px) rotateY(-5deg) scale(0.985)', opacity: 0 }, { transform: 'perspective(1600px) translateY(0) rotateY(0deg) scale(1)', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' });
        }
    }).observe(frame, { attributes: true, attributeFilter: ['class'] });

    // ── Finder (Cmd/Ctrl+K or the header button): say what you want to do, or type a page name ──
    let pal = null;
    function closePal() { if (pal) { pal.remove(); pal = null; } }
    const catalog = () => (window.KCCatalog ? window.KCCatalog.actions : []);
    function pages() {
        return [...menu.querySelectorAll('.menu-item[href]')].filter((a) => !a.hidden).map((a) => ({ group: 'หน้าทั้งหมด', name: a.textContent.trim(), words: a.dataset.titleEn || '', icon: ((a.querySelector('i') || {}).className || '').replace('bi ', ''), hash: a.getAttribute('href') }));
    }
    function openPal() {
        closePal(); pal = document.createElement('div'); pal.className = 'kb-sheet qj';
        pal.innerHTML = '<div class="kb-bg"></div><div class="kb-box" role="dialog" aria-label="ค้นหา"><input type="text" class="qj-in" placeholder="อยากทำอะไร? เช่น ใบเสนอราคา, ลา, บีบอัด, คิวอาร์" aria-label="อยากทำอะไร" autocomplete="off"><div class="qj-list"></div><p class="qj-foot">↑ ↓ เลือก · Enter เปิด · Esc ปิด</p></div>';
        document.body.appendChild(pal);
        const input = pal.querySelector('.qj-in'), list = pal.querySelector('.qj-list'); let at = 0, shown = [];
        const go = (x) => { closePal(); location.hash = x.hash; };
        function paint() {
            const q = input.value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
            const all = catalog().concat(pages());
            shown = q ? all.filter((x) => words.every((w) => (x.name + ' ' + x.words + ' ' + x.group).toLowerCase().includes(w))) : catalog().filter((x) => x.top).map((x) => ({ ...x, group: 'ทำบ่อย' })).concat(pages());
            at = Math.max(0, Math.min(at, shown.length - 1)); list.textContent = '';
            let last = '';
            shown.forEach((x, i) => {
                if (x.group !== last) { last = x.group; const h = document.createElement('div'); h.className = 'qj-group'; h.textContent = last; list.appendChild(h); }
                const b = document.createElement('button'); b.type = 'button'; b.className = 'qj-item' + (i === at ? ' on' : ''); const ic = document.createElement('i'); ic.className = 'bi ' + x.icon; const s = document.createElement('span'); s.textContent = x.name; b.append(ic, s); b.addEventListener('click', () => go(x)); list.appendChild(b);
            });
            if (!shown.length) list.textContent = 'ไม่พบ ลองคำสั้นลง เช่น "เอกสาร" หรือ "pdf"';
            const on = list.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
        }
        input.addEventListener('input', () => { at = 0; paint(); });
        input.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % (shown.length || 1); paint(); }
            else if (e.key === 'Enter' && shown[at]) { e.preventDefault(); go(shown[at]); }
            else if (e.key === 'Escape') closePal();
        });
        pal.querySelector('.kb-bg').addEventListener('click', closePal);
        paint(); input.focus();
    }
    window.KCFind = openPal;

    // ── Help drawer: short steps for the page you are on ──
    let help = null;
    function closeHelp() { if (help) { help.remove(); help = null; } }
    function openHelp() {
        closeHelp(); const hash = (location.hash.split(':')[0]) || '#today', steps = (window.KCCatalog && window.KCCatalog.guides[hash]) || ['เลือกรายการหรือแท็บที่ต้องการในหน้านี้', 'ใช้ปุ่มหลักสีส้มเพื่อเพิ่มหรือบันทึก', 'หาอย่างอื่น กด Cmd/Ctrl + K แล้วพิมพ์สิ่งที่อยากทำ'];
        help = document.createElement('div'); help.className = 'help-wrap';
        help.innerHTML = '<div class="kb-bg"></div><aside class="help" role="dialog" aria-label="วิธีใช้หน้านี้"><header><h2></h2><button type="button" class="help-x" aria-label="ปิด">✕</button></header><ol></ol><div class="help-more"><button type="button" class="btn btn-primary" data-h="find">ค้นหาสิ่งที่อยากทำ</button><button type="button" class="btn" data-h="keys">ดูคีย์ลัด</button></div></aside>';
        help.querySelector('h2').textContent = 'วิธีใช้ · ' + (document.getElementById('topPageTitle').textContent || '');
        steps.forEach((t, i) => { const li = document.createElement('li'); li.textContent = t; li.style.animationDelay = i * 45 + 'ms'; help.querySelector('ol').appendChild(li); });
        help.querySelector('.kb-bg').addEventListener('click', closeHelp); help.querySelector('.help-x').addEventListener('click', closeHelp);
        help.querySelector('[data-h="find"]').addEventListener('click', () => { closeHelp(); openPal(); });
        help.querySelector('[data-h="keys"]').addEventListener('click', () => { closeHelp(); openSheet(); });
        document.body.appendChild(help); help.querySelector('.help-x').focus();
    }
    addEventListener('hashchange', closeHelp);
    const actions = document.querySelector('.header-actions');
    if (actions) {
        const mk = (cls, label, html, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label); b.innerHTML = html; b.addEventListener('click', fn); return b; };
        actions.prepend(
            mk('header-search', 'ค้นหาสิ่งที่อยากทำ', '<i class="bi bi-search"></i><span>อยากทำอะไร?</span><kbd>' + (/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K') + '</kbd>', openPal),
            mk('header-search header-help', 'วิธีใช้หน้านี้', '<i class="bi bi-question-circle"></i><span>วิธีใช้</span>', openHelp));
    }

    // ── Shortcuts: "g" then a letter jumps to a page, "?" shows the list ──
    const GO = [['t', '#today', 'วันนี้'], ['k', '#tasks', 'งานและโปรเจกต์'], ['c', '#calendar', 'ปฏิทิน'], ['l', '#attendance', 'เข้างาน / ลางาน'], ['d', '#document-record', 'ทะเบียนเอกสาร'], ['f', '#finance', 'การเงิน'], ['o', '#company', 'ประกาศและคู่มือ'], ['e', '#equipment', 'อุปกรณ์ส่วนกลาง'], ['q', '#ims', 'ระบบคุณภาพ (ISO)'], ['p', '#portfolio', 'พอร์ตโฟลิโอ'], ['r', '#resume', 'CV / Resume'], ['b', '#namecard', 'นามบัตรอิเล็กทรอนิกส์'], ['x', '#filetools', 'เครื่องมือไฟล์'], ['w', '#qr', 'QR Code']];
    let pending = 0, chip = null, sheet = null;
    const typing = (t) => t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    function hint(on) {
        if (!on) { if (chip) chip.remove(); chip = null; return; }
        if (!chip) { chip = document.createElement('div'); chip.className = 'kb-chip'; chip.textContent = 'g → เลือกหน้า  (กด ? ดูทั้งหมด)'; document.body.appendChild(chip); }
    }
    function closeSheet() { if (sheet) { sheet.remove(); sheet = null; } }
    function openSheet() {
        closeSheet(); sheet = document.createElement('div'); sheet.className = 'kb-sheet';
        const admin = document.body.dataset.admin === '1', list = GO.concat(admin ? [['u', '#user', 'สมาชิกและสิทธิ์']] : []);
        sheet.innerHTML = '<div class="kb-bg"></div><div class="kb-box" role="dialog" aria-label="คีย์ลัด"><h2>คีย์ลัด</h2><div class="kb-grid">'
            + '<div class="kb-row"><span><kbd>N</kbd></span><b>สร้างเอกสาร</b></div><div class="kb-row"><span><kbd>?</kbd></span><b>เปิดรายการนี้</b></div><div class="kb-row"><span><kbd>⌘/Ctrl</kbd> <kbd>K</kbd></span><b>ค้นหาหน้า</b></div>'
            + list.map(([k, , n]) => `<div class="kb-row"><span><kbd>G</kbd> <kbd>${k.toUpperCase()}</kbd></span><b>ไป ${n}</b></div>`).join('') + '</div></div>';
        sheet.addEventListener('click', (e) => { if (e.target.classList.contains('kb-bg')) closeSheet(); });
        document.body.appendChild(sheet);
    }
    function onKey(e) {
        if (e.key === 'Escape') { closeSheet(); closePal(); closeHelp(); hint(false); pending = 0; return; }
        if ((e.metaKey || e.ctrlKey) && (e.key || '').toLowerCase() === 'k') { e.preventDefault(); closeSheet(); pal ? closePal() : openPal(); return; }
        if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
        if (e.key === '?') { e.preventDefault(); sheet ? closeSheet() : openSheet(); return; }
        if (pending) {
            const hit = GO.concat([['u', '#user', '']]).find((g) => g[0] === e.key.toLowerCase()); pending = 0; hint(false);
            if (hit && (hit[0] !== 'u' || document.body.dataset.admin === '1')) { e.preventDefault(); closeSheet(); location.hash = hit[1]; }
            return;
        }
        if (e.key === 'g') { pending = 1; hint(true); setTimeout(() => { pending = 0; hint(false); }, 1400); }
    }
    document.addEventListener('keydown', onKey);
    frame.addEventListener('load', () => { try { frame.contentDocument.addEventListener('keydown', onKey); } catch (e) { /* cross-origin: ignore */ } });
})();
