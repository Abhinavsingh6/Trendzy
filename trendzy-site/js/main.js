/* main.js - shared by every page: mobile menu, dark mode, saved counter, footer year. */
(function () {
  const root = document.documentElement;

  // Feature 1: dark / light theme toggle (remembered in localStorage)
  try { if (localStorage.getItem('trendzy-theme') === 'dark') root.setAttribute('data-theme', 'dark'); } catch (e) {}
  const themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    const sync = () => { themeBtn.textContent = root.getAttribute('data-theme') === 'dark' ? 'Light mode' : 'Dark mode'; };
    sync();
    themeBtn.addEventListener('click', () => {
      const dark = root.getAttribute('data-theme') !== 'dark';
      if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
      try { localStorage.setItem('trendzy-theme', dark ? 'dark' : 'light'); } catch (e) {}
      sync();
    });
  }

  // Mobile navigation toggle
  const menuBtn = document.getElementById('menuBtn');
  const nav = document.getElementById('mainNav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open);
    });
  }

  // Footer year
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
})();

// Saved counter in the header (called again whenever a look is saved)
function updateSavedCount() {
  const el = document.getElementById('savedCount');
  if (el) el.textContent = '♥ ' + Trendzy.getSaved().size + ' saved';
}
document.addEventListener('DOMContentLoaded', updateSavedCount);
