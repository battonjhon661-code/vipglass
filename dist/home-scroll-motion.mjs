const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 1360px)');
const phone = matchMedia('(max-width: 760px)');

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const easeOut = t => t * (2 - t);
const viewportHeight = () => document.documentElement.clientHeight;

function bindEntrances() {
  const catalogue = document.querySelector('#catalogue');
  // Tabs already have their own feedback; never animate a panel into focus.
  const sections = [...document.querySelectorAll('main [data-home-reveal]:not(.fitting-panel)')];
  const targets = new Set(wide.matches && catalogue
    ? [catalogue, ...sections.filter(section => !catalogue.contains(section))]
    : sections);
  // On wide screens the catalogue already peeks into the opening viewport.
  // Give it a subtle scroll-follow, not a late opacity or position reset.
  const atTopCatalogue = targets.has(catalogue) && window.scrollY < 2 && !location.hash
    && catalogue.getBoundingClientRect().top < viewportHeight() ? catalogue : null;
  const nearby = new Set();
  const offsets = new Map();
  const done = new Set();
  let frame = 0;

  const observer = new IntersectionObserver(records => {
    for (const {target, isIntersecting, boundingClientRect: rect} of records) {
      if (done.has(target)) continue;
      if (!isIntersecting) {
        nearby.delete(target);
        if (rect.height && rect.bottom <= 0) settle(target);
        else if (offsets.has(target)) clear(target);
        continue;
      }
      if (rect.height && rect.top < viewportHeight() && !offsets.has(target)) {
        // Restored scroll, a fast jump, or a newly shown tab: do not dim content already on screen.
        settle(target);
      } else {
        nearby.add(target);
      }
    }
    schedule();
  }, {rootMargin: '0px 0px 28% 0px'});

  function clear(target) {
    target.removeAttribute('data-vg-enter');
    target.style.removeProperty('--vg-enter-alpha');
    target.style.removeProperty('--vg-enter-y');
    offsets.delete(target);
  }

  function settle(target) {
    if (!targets.has(target)) return;
    done.add(target);
    nearby.delete(target);
    observer.unobserve(target);
    clear(target);
  }

  function measure() {
    frame = 0;
    const h = viewportHeight();
    const updates = [];
    // Read before writing; compensate for our own translation, not for layout.
    for (const target of nearby) {
      if (target.matches(':focus-within, :target') || target.querySelector(':target')) {
        updates.push({target, complete: true});
        continue;
      }
      const rect = target.getBoundingClientRect();
      if (!rect.height || !rect.width) {
        if (offsets.has(target)) updates.push({target, complete: true});
        continue;
      }
      const top = rect.top - (offsets.get(target) ?? 0);
      if (top > h * 1.28) continue;
      if (target === atTopCatalogue) {
        const progress = clamp((window.scrollY - 24) / clamp(h * .24, 150, 240), 0, 1);
        const bump = 4 * progress * (1 - progress);
        updates.push({target, complete: progress === 1,
          y: Number((12 * bump * bump).toFixed(2)), alpha: '1'});
        continue;
      }
      const isCatalogue = target === catalogue;
      const delay = isCatalogue ? clamp(h * .24, 140, 230) : clamp(h * .055, 22, 52);
      const travel = isCatalogue ? clamp(h * .24, 150, 260) : clamp(h * .20, 92, 176);
      const progress = clamp((h - top - delay) / travel, 0, 1);
      const remaining = 1 - easeOut(progress);
      const distance = phone.matches ? 10 : isCatalogue ? 18 : 16;
      const fade = target.closest('#faq') ? 0 : isCatalogue ? .12 : .14;
      updates.push({target, complete: progress === 1,
        y: Number((remaining * distance).toFixed(2)), alpha: (1 - remaining * fade).toFixed(3)});
    }
    for (const {target, complete, y, alpha} of updates) {
      if (complete) { settle(target); continue; }
      if (offsets.get(target) === y || (target === atTopCatalogue && !y && !offsets.has(target))) continue;
      offsets.set(target, y);
      target.style.setProperty('--vg-enter-y', `${y}px`);
      target.style.setProperty('--vg-enter-alpha', alpha);
      target.setAttribute('data-vg-enter', '');
    }
  }

  function schedule() {
    if (!frame && nearby.size) frame = requestAnimationFrame(measure);
  }

  function settleVisible(initial = false) {
    const h = viewportHeight();
    for (const target of targets) {
      if (done.has(target) || (initial && target === atTopCatalogue)) continue;
      const rect = target.getBoundingClientRect();
      if (rect.height && rect.width && rect.top - (offsets.get(target) ?? 0) < h) settle(target);
    }
    schedule();
  }

  function onFocus(event) {
    for (let node = event.target; node instanceof Element; node = node.parentElement) {
      if (targets.has(node)) settle(node);
    }
  }

  settleVisible(true);
  if (atTopCatalogue) nearby.add(atTopCatalogue);
  for (const target of targets) {
    if (!done.has(target) && target !== atTopCatalogue) observer.observe(target);
  }
  const events = new AbortController();
  const passive = {passive: true, signal: events.signal};
  addEventListener('scroll', schedule, passive);
  addEventListener('resize', schedule, passive);
  addEventListener('hashchange', () => settleVisible(), passive);
  addEventListener('pageshow', event => { if (event.persisted) settleVisible(); }, passive);
  document.addEventListener('focusin', onFocus, {signal: events.signal});

  return () => {
    events.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    for (const target of offsets.keys()) clear(target);
  };
}

if ('IntersectionObserver' in window) {
  let stop = () => {};
  function refresh() {
    stop();
    stop = reducedMotion.matches ? () => {} : bindEntrances();
  }
  refresh();
  for (const preference of [reducedMotion, wide, phone]) {
    preference.addEventListener('change', refresh);
  }
}
