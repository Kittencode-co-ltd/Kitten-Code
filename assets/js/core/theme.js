/**
 * Kitten Code — Dark Mode Theme System
 * Handles toggle, localStorage persistence, and system preference detection.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'kittencode-theme';
  const DARK = 'dark';
  const LIGHT = 'light';

  /** Read saved preference, fallback to 'light' (the default look) */
  function getSavedTheme() {
    return localStorage.getItem(STORAGE_KEY) || LIGHT;
  }

  /** Apply theme attribute to <html> and update toggle icon */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
    updateToggleIcon(theme);
  }

  /** Swap the visible icon inside the toggle button */
  function updateToggleIcon(theme) {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var iconDark = btn.querySelector('.theme-icon-dark');
    var iconLight = btn.querySelector('.theme-icon-light');
    if (iconDark && iconLight) {
      // Show moon in light mode (click → go dark), show sun in dark mode (click → go light)
      iconDark.style.display = theme === LIGHT ? 'inline-block' : 'none';
      iconLight.style.display = theme === DARK ? 'inline-block' : 'none';
    }
  }

  /**
   * Toggle between dark and light.
   * Where the browser supports View Transitions, the new theme sweeps across the screen;
   * elsewhere colours cross-fade, and with "reduce motion" it switches at once.
   */
  function toggle(e) {
    var root = document.documentElement;
    var next = (root.getAttribute('data-theme') || LIGHT) === DARK ? LIGHT : DARK;
    var btn = e && e.currentTarget;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (btn) {
      // icon spins in, and an orange ripple bursts out of the button
      btn.classList.remove('theme-spin', 'theme-burst');
      void btn.offsetWidth;
      btn.classList.add('theme-spin', 'theme-burst');
      setTimeout(function () { btn.classList.remove('theme-burst'); }, 800);
    }

    if (reduce) {
      applyTheme(next);
      return;
    }

    // Older browsers: every colour fades smoothly instead of snapping.
    if (!document.startViewTransition) {
      root.classList.add('theme-fade');
      applyTheme(next);
      setTimeout(function () { root.classList.remove('theme-fade'); }, 650);
      return;
    }

    // A soft-edged sweep across the screen (CSS: html.vt-theme in main.css).
    // Going dark it comes in from the right, going light from the left.
    root.classList.add('vt-theme');
    root.classList.toggle('vt-theme-in', next === LIGHT);
    var transition = document.startViewTransition(function () { applyTheme(next); });
    transition.finished.finally(function () {
      root.classList.remove('vt-theme', 'vt-theme-in');
    });
  }

  /** Init on DOMContentLoaded */
  document.addEventListener('DOMContentLoaded', function () {
    var theme = getSavedTheme();
    applyTheme(theme);

    // Bind all toggle buttons (main nav + mobile)
    document.querySelectorAll('#theme-toggle, #theme-toggle-mobile').forEach(function (btn) {
      btn.addEventListener('click', toggle);
    });
  });
})();
