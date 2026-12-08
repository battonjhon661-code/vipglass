function enableEntrances() {
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const targets = document.querySelectorAll('main [data-scroll-reveal]');
  const active = new Map();
  const viewportHeight = document.documentElement.clientHeight;

  const reveal = new IntersectionObserver(entries => {
    let cardIndex = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      const target = entry.target;
      reveal.unobserve(target);
      if (reducedMotion.matches || target.matches(':focus-within')) continue;

      const kind = target.dataset.scrollReveal;
      const visual = kind === 'photo' ? target.querySelector('img') : target;
      if (!visual) continue;

      const animation = visual.animate([
        { opacity: kind === 'photo' ? 0.6 : 0.38, translate: '0 18px' },
        { opacity: 1, translate: '0 0' }
      ], {
        id: 'vg-scroll-reveal',
        duration: 540,
        delay: kind === 'card' ? Math.min(cardIndex++, 3) * 40 : 0,
        easing: 'cubic-bezier(.22,.72,.25,1)',
        fill: 'backwards'
      });
      active.set(target, animation);
      const clear = () => active.delete(target);
      animation.finished.then(clear, clear);
    }
  }, { rootMargin: '0px 0px -24px 0px' });

  // Content already on screen on page load or history restoration is left visible.
  for (const target of targets) {
    if (target.getBoundingClientRect().top >= viewportHeight) reveal.observe(target);
  }

  reducedMotion.addEventListener('change', ({ matches }) => {
    if (matches) for (const animation of active.values()) animation.cancel();
  });
  document.addEventListener('focusin', ({ target }) => {
    active.get(target.closest('[data-scroll-reveal]'))?.cancel();
  });
}

function backgroundSlot() {
  return new Promise(resolve => {
    const schedule = () => {
      if (document.hidden) {
        document.addEventListener('visibilitychange', schedule, { once: true });
      } else if ('requestIdleCallback' in window) {
        requestIdleCallback(resolve, { timeout: 500 });
      } else {
        setTimeout(resolve, 120);
      }
    };
    schedule();
  });
}

function warmImage(image) {
  if (!image.isConnected || image.complete || image.loading !== 'lazy') return;

  return new Promise(resolve => {
    const finish = () => {
      image.removeEventListener('load', finish);
      image.removeEventListener('error', finish);
      resolve();
    };
    image.addEventListener('load', finish);
    image.addEventListener('error', finish);
    image.fetchPriority = 'low';
    // Let the browser use the same picture/srcset candidate it would choose on scroll.
    image.loading = 'eager';
    if (image.complete) finish();
  });
}

async function loadBelowFold() {
  const connection = navigator.connection;
  if (connection?.saveData || /2g/.test(connection?.effectiveType || '')) return;

  const hero = document.querySelector('.hero-room-photo');
  if (!hero) return;
  try { await hero.decode(); } catch { /* Continue if the lead photo failed. */ }
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  const images = [...document.querySelectorAll([
    '#catalogue .vg-clouds__cover-image',
    '#room .room-model img',
    '#room .fitting-panel:not([hidden]) :is(.vgmf-room, .study-base, .study-treated.is-current)',
    '#optics .stage img.current',
    '#workshop .atelier-story__photo img',
    '#material-panel-glass img',
    '#hardware .vg-hardware-banner__image',
    '#partners .vg-partners__art img',
    '#order .vg-workflow__art img'
  ].join(', '))];
  const limit = connection?.effectiveType === '3g' ? 8 : images.length;
  for (let index = 0; index < limit && index < images.length; index += 2) {
    await backgroundSlot();
    const pair = images.slice(index, Math.min(index + 2, limit));
    await Promise.all(pair.map(warmImage));
  }
}

enableEntrances();
loadBelowFold();
