const motion = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 760px)');
const selector = 'main [data-home-reveal]:not(.fitting-panel), .project-intro > :is(.project-origin, h1, .project-offer, .project-actions)';
const ease = 'cubic-bezier(.16, 1, .3, 1)';
const resetMargin = 24;

function anchorTarget(hash) {
  if (!hash || hash === '#') return null;
  try { return document.getElementById(decodeURIComponent(hash.slice(1))); }
  catch { return null; }
}

function revealOnEntry() {
  const waiting = new Map();
  const running = new Map();
  const heldForAnchor = new Set();
  const elements = [...document.querySelectorAll(selector)];
  const hero = document.querySelector('.project-intro');
  const events = new AbortController();
  const options = {signal: events.signal};
  const viewportHeight = () => document.documentElement.clientHeight;
  const inset = Math.min(72, Math.max(34, Math.round(viewportHeight() * .08)));
  const entryObserver = new IntersectionObserver(onEntry, {rootMargin: `-${inset}px 0px`});
  const exitObserver = new IntersectionObserver(onExit, {rootMargin: `${resetMargin}px 0px`});

  function outsideSide(rect, margin = 0) {
    if (!rect.width || !rect.height) return null;
    if (rect.bottom <= -margin) return 'top';
    if (rect.top >= viewportHeight() + margin) return 'bottom';
    return null;
  }

  function show(el) {
    entryObserver.unobserve(el);
    waiting.delete(el);
    const animation = running.get(el);
    running.delete(el);
    el.removeAttribute('data-vg-reveal');
    animation?.cancel();
  }

  function arm(el, side) {
    if (!side || el.matches(':focus-within') || running.has(el)) return;
    if (waiting.has(el)) { waiting.set(el, side); return; }
    waiting.set(el, side);
    if (!el.closest('#faq')) el.dataset.vgReveal = 'pending';
    entryObserver.observe(el);
  }

  function onExit(records) {
    for (const {target, isIntersecting, boundingClientRect: rect} of records) {
      // Wait until the current motion is done before measuring the untransformed block.
      if (heldForAnchor.has(target)) {
        if (isIntersecting && rect.width && rect.height) heldForAnchor.delete(target);
        continue;
      }
      if (running.has(target)) continue;
      if (!rect.width || !rect.height) { show(target); continue; }
      if (!isIntersecting) arm(target, outsideSide(rect, resetMargin));
    }
  }

  function play(el, side, delay) {
    if (motion.matches || el.matches(':focus-within')) { show(el); return; }
    if (hero?.contains(el)) hero.dataset.vgIntroReady = '';
    const mobile = compact.matches;
    const card = el.classList.contains('vg-clouds__cloud');
    const scene = el.matches('.stage,.atelier-story__scene,.vg-ideas__viewport,.vg-partners__canvas,.vg-workflow__canvas');
    const faq = Boolean(el.closest('#faq'));
    const direction = side === 'top' ? -1 : 1;
    const y = direction * (mobile ? (faq ? 24 : scene ? 38 : 54) : (faq ? 30 : scene ? 62 : 86));
    const scale = faq ? .985 : scene ? .96 : mobile ? .89 : .84;
    const cardIndex = card ? [...el.parentElement.children].indexOf(el) : 0;
    const x = card && !mobile ? (cardIndex % 2 ? 18 : -18) : 0;
    try {
      const animation = el.animate([
        {opacity: faq ? 1 : 0, translate: `${x}px ${y}px`, scale},
        {opacity: 1, translate: '0 0', scale: 1}
      ], {duration: mobile ? 860 : 1000, delay, easing: ease, fill: 'both'});
      running.set(el, animation);
      animation.finished.then(() => {
        if (running.get(el) !== animation) return;
        show(el);
        // A fast scroll can leave the viewport before the entrance ends.
        arm(el, outsideSide(el.getBoundingClientRect(), resetMargin));
      }, () => {
        if (running.get(el) === animation) show(el);
      });
      el.dataset.vgReveal = 'playing';
    } catch {
      show(el);
    }
  }

  function onEntry(records) {
    for (const side of ['top', 'bottom']) {
      const entering = records.filter(record => record.isIntersecting && waiting.get(record.target) === side)
        .sort((a, b) => (side === 'top'
          ? b.boundingClientRect.bottom - a.boundingClientRect.bottom
          : a.boundingClientRect.top - b.boundingClientRect.top)
          || a.boundingClientRect.left - b.boundingClientRect.left);
      entering.forEach(({target}, index) => {
        entryObserver.unobserve(target);
        waiting.delete(target);
        play(target, side, Math.min(index, 3) * (compact.matches ? 70 : 100));
      });
    }
  }

  function revealTarget(target) {
    if (!target) return;
    for (const el of elements) {
      if (!el.contains(target) && !target.contains(el)) continue;
      const rect = el.getBoundingClientRect();
      if (outsideSide(rect)) heldForAnchor.add(el);
      show(el);
    }
  }

  // Keep the first render, restored scroll and direct links readable.
  revealTarget(anchorTarget(location.hash));
  for (const el of elements) {
    exitObserver.observe(el);
    if (!heldForAnchor.has(el)) {
      arm(el, outsideSide(el.getBoundingClientRect()));
    }
  }

  document.addEventListener('focusin', ({target}) => {
    if (hero?.contains(target)) hero.dataset.vgIntroReady = '';
    for (let el = target; el instanceof Element; el = el.parentElement) {
      if (waiting.has(el) || running.has(el)) show(el);
    }
  }, options);

  // The hero text uses CSS for its first paint; subsequent entries are observed.
  hero?.addEventListener('animationend', event => {
    if (event.animationName === 'vg-home-intro' && event.target.classList.contains('project-actions')) {
      hero.dataset.vgIntroReady = '';
    }
  }, options);

  document.addEventListener('click', event => {
    const anchor = event.target instanceof Element && event.target.closest('a[href^="#"]');
    if (anchor) revealTarget(anchorTarget(anchor.hash));
  }, {...options, capture: true});
  addEventListener('hashchange', () => revealTarget(anchorTarget(location.hash)), options);
  addEventListener('pageshow', event => {
    revealTarget(anchorTarget(location.hash));
    if (!event.persisted) return;
    for (const el of [...waiting.keys(), ...running.keys()]) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < viewportHeight()) show(el);
    }
  }, options);

  return () => {
    events.abort();
    entryObserver.disconnect();
    exitObserver.disconnect();
    for (const el of [...waiting.keys(), ...running.keys()]) show(el);
  };
}

if ('IntersectionObserver' in window && typeof Element.prototype.animate === 'function' && !motion.matches) {
  const disable = revealOnEntry();
  motion.addEventListener('change', event => { if (event.matches) disable(); }, {once: true});
}
