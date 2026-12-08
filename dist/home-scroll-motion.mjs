const motion = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 760px)');
const selector = 'main [data-home-reveal]:not(.fitting-panel)';
const ease = 'cubic-bezier(.16, 1, .3, 1)';

function anchorTarget(hash) {
  if (!hash || hash === '#') return null;
  try { return document.getElementById(decodeURIComponent(hash.slice(1))); }
  catch { return null; }
}

function revealOnEntry() {
  const waiting = new Set();
  const running = new Map();
  const elements = [...document.querySelectorAll(selector)];
  const events = new AbortController();
  const options = {signal: events.signal};
  const inset = Math.min(72, Math.max(34, Math.round(document.documentElement.clientHeight * .08)));
  const observer = new IntersectionObserver(onEntry, {rootMargin: `0px 0px -${inset}px 0px`});

  function isTargeted(el) {
    const target = anchorTarget(location.hash) || document.querySelector(':target');
    return target && (target.contains(el) || el.contains(target));
  }

  function show(el) {
    observer.unobserve(el);
    waiting.delete(el);
    const animation = running.get(el);
    running.delete(el);
    el.removeAttribute('data-vg-reveal');
    animation?.cancel();
  }

  function play(el, delay) {
    if (motion.matches || el.matches(':focus-within') || isTargeted(el)) {
      show(el);
      return;
    }
    const mobile = compact.matches;
    const card = el.classList.contains('vg-clouds__cloud');
    const scene = el.matches('.stage,.atelier-story__scene,.vg-ideas__viewport,.vg-partners__canvas,.vg-workflow__canvas');
    const faq = Boolean(el.closest('#faq'));
    const y = mobile ? (faq ? 24 : scene ? 38 : 54) : (faq ? 30 : scene ? 62 : 86);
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
        if (running.get(el) === animation) show(el);
      }, () => {
        if (running.get(el) === animation) show(el);
      });
      el.dataset.vgReveal = 'playing';
    } catch {
      show(el);
    }
  }

  function onEntry(records) {
    const entering = records.filter(record => record.isIntersecting && waiting.has(record.target))
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top
        || a.boundingClientRect.left - b.boundingClientRect.left);
    entering.forEach(({target}, index) => {
      observer.unobserve(target);
      waiting.delete(target);
      play(target, Math.min(index, 3) * (compact.matches ? 70 : 100));
    });
  }

  // Never hide anything already visible, keyboard-focused, or opened by a deep link.
  const h = document.documentElement.clientHeight;
  for (const el of elements) {
    const rect = el.getBoundingClientRect();
    if (rect.top < h || !rect.width || !rect.height || el.matches(':focus-within') || isTargeted(el)) continue;
    waiting.add(el);
    if (!el.closest('#faq')) el.dataset.vgReveal = 'pending';
    observer.observe(el);
  }

  function revealTargeted() {
    for (const el of [...waiting, ...running.keys()]) if (isTargeted(el)) show(el);
  }

  document.addEventListener('focusin', ({target}) => {
    for (let el = target; el instanceof Element; el = el.parentElement) {
      if (waiting.has(el) || running.has(el)) show(el);
    }
  }, options);

  // Reveal the destination before smooth anchor navigation carries it into view.
  document.addEventListener('click', event => {
    const anchor = event.target instanceof Element && event.target.closest('a[href^="#"]');
    if (!anchor || !anchor.hash) return;
    const target = anchorTarget(anchor.hash);
    if (!target) return;
    for (const el of [...waiting, ...running.keys()]) {
      if (el.contains(target) || target.contains(el)) show(el);
    }
  }, {...options, capture: true});
  addEventListener('hashchange', revealTargeted, options);
  addEventListener('pageshow', event => {
    revealTargeted();
    if (!event.persisted) return;
    const h = document.documentElement.clientHeight;
    for (const el of [...waiting, ...running.keys()]) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < h) show(el);
    }
  }, options);

  return () => {
    events.abort();
    observer.disconnect();
    for (const el of [...waiting, ...running.keys()]) show(el);
  };
}

if ('IntersectionObserver' in window && typeof Element.prototype.animate === 'function' && !motion.matches) {
  const disable = revealOnEntry();
  motion.addEventListener('change', event => { if (event.matches) disable(); }, {once: true});
}
