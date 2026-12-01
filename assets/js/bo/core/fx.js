// Small shared effects for the back office. Everything is skipped when the user prefers reduced motion.
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAPER = ['#b4530a', '#f39a3d', '#2b2118', '#2f7a3d', '#e8d9b8', '#c2255c'];

// A handful of paper confetti bits pop out of an element (task done, goal reached).
export function burst(el, n = 14) {
    if (!el || calm() || !el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect(), cx = r.left + Math.min(r.width / 2, 24), cy = r.top + Math.min(r.height / 2, 18);
    for (let i = 0; i < n; i++) {
        const b = document.createElement('i'), a = (Math.PI * 2 * i) / n + Math.random() * 0.5, d = 38 + Math.random() * 46, w = 5 + Math.random() * 5;
        b.style.cssText = `position:fixed;left:${cx}px;top:${cy}px;width:${w}px;height:${w * (Math.random() > 0.5 ? 1 : 0.5)}px;border-radius:${Math.random() > 0.6 ? '50%' : '1px'};background:${PAPER[i % PAPER.length]};z-index:9999;pointer-events:none`;
        document.body.appendChild(b);
        const dx = Math.cos(a) * d, dy = Math.sin(a) * d - 14, rot = (Math.random() - 0.5) * 540;
        b.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${rot * 0.6}deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(${dx * 1.1}px,${dy + 34}px) rotate(${rot}deg)`, opacity: 0 }], { duration: 760 + Math.random() * 260, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => b.remove();
    }
}
