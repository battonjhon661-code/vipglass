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
  let index = 0;
  while (index < images.length) {
    await backgroundSlot();
    const batchSize = connection?.effectiveType === '3g' ? 1 : 2;
    const batch = images.slice(index, index + batchSize);
    await Promise.all(batch.map(warmImage));
    index += batchSize;
  }
}

loadBelowFold();
