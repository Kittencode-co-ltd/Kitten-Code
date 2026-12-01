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
            + '<div class="kb-row"><span><kbd>N</kbd></span><b>สร้างเอกสาร</b></div><div class="kb-row"><span><kbd>?</kbd></span><b>เปิดรายการนี้</b></div>'
            + list.map(([k, , n]) => `<div class="kb-row"><span><kbd>G</kbd> <kbd>${k.toUpperCase()}</kbd></span><b>ไป ${n}</b></div>`).join('') + '</div></div>';
        sheet.addEventListener('click', (e) => { if (e.target.classList.contains('kb-bg')) closeSheet(); });
        document.body.appendChild(sheet);
    }
    function onKey(e) {
        if (e.key === 'Escape') { closeSheet(); hint(false); pending = 0; return; }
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
