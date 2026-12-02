// The editorial homepage is already rendered. Load the catalogue engine when
// its search or navigation is requested, or immediately on a catalogue URL.
import {mountStudioHome,rememberStudioHome} from './home-lifecycle.mjs?v=blue-actions-1';
import './faq-motion.mjs?v=polish-v9';
import './partners-tabs.mjs?v=polish-v10';

const main = document.getElementById('main');
document.addEventListener('click', event => {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || location.pathname !== '/') return;
  const link = event.target.closest('a[href]');
  if (!link || link.hasAttribute('data-material') || link.target || link.origin !== location.origin || link.pathname === '/') return;
  rememberStudioHome();
}, {capture:true});
window.addEventListener('pagehide',rememberStudioHome);
if (location.pathname.endsWith('/index.html')) {
  history.replaceState(history.state, '', location.pathname.slice(0,-10) + location.search + location.hash);
}
// The old export uses <base href="/">; a fragment on a query-bearing preview
// would otherwise navigate to a different document. Preserve the route/query
// and the browser's back stack when crossing between homepage chapters.
document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || location.pathname !== '/') return;
  const link = event.target.closest('a[data-scroll]');
  const target = link && document.getElementById(link.dataset.scroll);
  if (!target || link.getAttribute('href') !== '#' + target.id) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(history.state, '', location.pathname + location.search + link.hash);
  target.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  target.setAttribute('tabindex', '-1');
  target.focus({preventScroll: true});
});
const initialHome = location.pathname === '/' && !location.hash.startsWith('#/');
if (!initialHome || !main.hasAttribute('data-studio-ssr')) {
  await import('./app.mjs?v=polish-v8');
} else {
  mountStudioHome(main);
  try {
    const items = JSON.parse(localStorage.getItem('vipglass-project-v1') || '{}').items;
    if (Array.isArray(items)) document.querySelectorAll('.project-count').forEach(node => { node.textContent = String(items.length); });
  } catch { /* Opening a site with blocked storage still works. */ }

  const events = new AbortController();
  let pending = false;
  async function activate(button) {
    if (pending) return;
    pending = true;
    try {
      rememberStudioHome();
      await import('./app.mjs?v=polish-v8');
      events.abort();
      button?.click();
    } finally {
      pending = false;
    }
  }
  const options = {signal: events.signal};
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action="menu"],[data-action="search"]');
    if (!button) return;
    event.preventDefault();
    activate(button);
  }, options);
  document.addEventListener('keydown', event => {
    if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
    event.preventDefault();
    activate(document.querySelector('[data-action="search"]'));
  }, options);
  // Old saved links can still use the original hash-based router.
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#/')) activate(null);
  }, options);
}
