(function () {
  'use strict';

  // Active only Dec 1..Dec 25 (Christmas day). Auto-starts at start of Dec,
  // auto-removes after Christmas is done.
  function inSeason() {
    const now = new Date();
    if (now.getMonth() !== 11) return false; // December
    const day = now.getDate();
    return day >= 1 && day <= 25;
  }

  const STORAGE_KEY = 'facet-xmas-snow';
  function enabledPref() {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  }

  // Nothing to do outside the season.
  if (!inSeason()) {
    const btn = document.getElementById('xmas-snow-btn');
    if (btn) btn.style.display = 'none';
    const card = document.getElementById('xmas-card');
    if (card) card.style.display = 'none';
    window.FacetChristmas = {
      inSeason: false,
      isEnabled: false,
      start() {},
      stop() {},
      toggle() { return false; }
    };
    return;
  }

  // --- styles ---
  const style = document.createElement('style');
  style.id = 'facet-christmas-style';
  style.textContent = `
    #facet-xmas-canvas {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 99998;
    }
    @media (prefers-reduced-motion: reduce) { #facet-xmas-canvas { display: none; } }
  `;
  document.head.appendChild(style);

  const canvas = document.createElement('canvas');
  canvas.id = 'facet-xmas-canvas';
  let ctx = null;
  let raf = null;
  let flakes = [];
  let w = 0, h = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = Math.floor(window.innerWidth * dpr);
    h = canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(120, Math.floor(window.innerWidth / 8));
    flakes = Array.from({ length: count }, () => makeFlake(true));
  }
  function makeFlake(initial) {
    return {
      x: Math.random() * window.innerWidth,
      y: initial ? Math.random() * window.innerHeight : -10,
      r: 1 + Math.random() * 3,
      speed: 0.5 + Math.random() * 1.8,
      drift: (Math.random() - 0.5) * 0.6,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.01 + Math.random() * 0.02,
      opacity: 0.4 + Math.random() * 0.6
    };
  }
  function tick() {
    if (!ctx) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const f of flakes) {
      f.sway += f.swaySpeed;
      f.x += f.drift + Math.sin(f.sway) * 0.4;
      f.y += f.speed;
      if (f.y > window.innerHeight + 10) Object.assign(f, makeFlake(false));
      if (f.x < -10) f.x = window.innerWidth + 10;
      if (f.x > window.innerWidth + 10) f.x = -10;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + f.opacity + ')';
      ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  }

  function start() {
    if (raf) return;
    if (!canvas.parentNode) document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
    tick();
    localStorage.setItem(STORAGE_KEY, 'on');
    syncBtn();
  }
  function stop() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    window.removeEventListener('resize', resize);
    if (canvas.parentNode) canvas.remove();
    ctx = null;
    localStorage.setItem(STORAGE_KEY, 'off');
    syncBtn();
  }
  function toggle() {
    if (raf) { stop(); return false; }
    start(); return true;
  }
  function syncBtn() {
    const on = !!raf;
    document.querySelectorAll('.xmas-snow-toggle').forEach(btn => {
      if (btn.id === 'xmas-snow-btn') {
        const title = btn.querySelector('.modal-title');
        if (title) title.textContent = on ? 'Christmas Snow: On' : 'Christmas Snow: Off';
        const icon = btn.querySelector('.modal-icon i');
        if (icon) icon.className = 'fas fa-snowflake';
      } else {
        btn.textContent = 'Toggle snow';
      }
    });
  }

  window.FacetChristmas = {
    inSeason: true,
    isEnabled: enabledPref,
    start, stop, toggle,
    get running() { return !!raf; }
  };

  document.querySelectorAll('.xmas-snow-toggle').forEach(b => {
    b.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
  });

  // Auto-start based on preference.
  if (enabledPref()) start();
  else syncBtn();
})();