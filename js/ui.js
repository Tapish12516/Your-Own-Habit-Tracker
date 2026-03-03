/**
 * UI Module — Animations, ripple effects, and micro-interactions
 * Enhances the visual experience without touching core logic
 */
const UI = (() => {

    /* ── Animated Counter ──────────────────────── */
    function animateValue(el, end, duration = 700) {
        if (!el) return;
        const text = String(end);
        const isPercent = text.includes('%');
        const numEnd = parseInt(text);
        if (isNaN(numEnd)) { el.textContent = text; return; }

        let start = 0;
        const startTime = performance.now();

        function step(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease-out cubic for smooth deceleration
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(start + (numEnd - start) * eased);
            el.textContent = current + (isPercent ? '%' : '');
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    /* ── Ripple Effect on Buttons ──────────────── */
    function addRipple(e) {
        const btn = e.currentTarget;
        const ripple = document.createElement('span');
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
        ripple.classList.add('ripple');
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 650);
    }

    function initRipples() {
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', addRipple);
        });
    }

    /* ── Calendar Cell Tick Animation ─────────── */
    function animateTick(cell) {
        if (!cell) return;
        cell.classList.remove('tick-anim');
        // Force reflow to restart animation
        void cell.offsetWidth;
        cell.classList.add('tick-anim');
    }

    /* ── Staggered Reveal for Insight Cards ───── */
    function revealInsights() {
        document.querySelectorAll('.insight-card').forEach((card, i) => {
            card.classList.remove('revealed');
            setTimeout(() => {
                card.style.transition = `opacity 0.5s ease ${i * 0.08}s, transform 0.5s cubic-bezier(0.4,0,0.2,1) ${i * 0.08}s`;
                card.classList.add('revealed');
            }, 50);
        });
    }

    /* ── Animate Dashboard Stats ──────────────── */
    function animateDashboard() {
        const ids = ['statTotal', 'statCompletion', 'statStreak', 'statSleep'];
        ids.forEach((id, i) => {
            const el = document.getElementById(id);
            if (!el) return;
            const val = el.textContent;
            el.textContent = '0';
            setTimeout(() => animateValue(el, val, 600), i * 100);
        });
    }

    /* ── Smart Tooltip System ──────────────────── */
    /* Supports both data-tip (calendar) and data-tooltip (global) */
    function setupTooltip() {
        const tip = document.getElementById('tooltip');
        if (!tip) return;
        let active = null;

        function getTipText(el) {
            // Check both attribute types
            const cell = el.closest('[data-tip]');
            const smart = el.closest('[data-tooltip]');
            if (cell && !cell.classList.contains('future')) return { el: cell, text: cell.dataset.tip };
            if (smart) return { el: smart, text: smart.dataset.tooltip };
            return null;
        }

        document.addEventListener('mouseover', (e) => {
            const match = getTipText(e.target);
            if (match && match.el !== active) {
                active = match.el;
                tip.textContent = match.text;
                tip.classList.add('visible');
                requestAnimationFrame(() => {
                    const r = match.el.getBoundingClientRect();
                    const tw = tip.offsetWidth;
                    const th = tip.offsetHeight;
                    // Position above the element, clamped to viewport
                    let left = Math.max(8, Math.min(r.left + r.width / 2 - tw / 2, window.innerWidth - tw - 8));
                    let top = r.top - th - 10;
                    // If too close to top, show below instead
                    if (top < 8) top = r.bottom + 10;
                    tip.style.left = left + 'px';
                    tip.style.top = top + 'px';
                });
            } else if (!match && active) {
                active = null;
                tip.classList.remove('visible');
            }
        });

        document.addEventListener('mouseout', (e) => {
            const leaving = e.target.closest('[data-tip], [data-tooltip]');
            if (leaving) {
                active = null;
                tip.classList.remove('visible');
            }
        });
    }

    /* ── Init ─────────────────────────────────── */
    function init() {
        initRipples();
        setupTooltip();
    }

    return {
        animateValue,
        animateTick,
        revealInsights,
        animateDashboard,
        initRipples,
        init
    };
})();
