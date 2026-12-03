// The category collage owns its motion and interaction state independently
// of the other animated sections on the homepage.
const mounted = new WeakMap();

export function mountCatalogClouds(section) {
  if (!section) return () => {};
  if (mounted.has(section)) return mounted.get(section);

  const clouds = [...section.querySelectorAll('.vg-clouds__cloud')];
  const motionToggle = section.querySelector('.vg-clouds__motion-toggle');
  const motionLabel = motionToggle?.querySelector('[data-motion-label]');
  if (!clouds.length || !motionToggle || !motionLabel) return () => {};
  const motionTargets = [...clouds, section.querySelector('.vg-clouds__all-link')].filter(Boolean);

  const controller = new AbortController();
  const { signal } = controller;
  const state = new Map(clouds.map(cloud => [cloud, {
    hovered: false, pinned: false, keyboard: false,
    button: cloud.querySelector('.vg-clouds__expand')
  }]));
  let lastInput = 'pointer';
  let motionPaused = false;
  let observer;

  function render() {
    for (const [cloud, current] of state) {
      const open = current.hovered || current.pinned || current.keyboard;
      cloud.dataset.open = String(open);
      current.button.setAttribute('aria-pressed', String(open));
      current.button.setAttribute('aria-label', `${open ? 'Собрать' : 'Раскрыть'} фотоколлаж «${cloud.dataset.title}»`);
    }
  }

  function renderMotion() {
    section.dataset.motionPaused = String(motionPaused);
    section.dataset.pageHidden = String(document.hidden);
    motionToggle.setAttribute('aria-pressed', String(motionPaused));
    motionLabel.textContent = motionPaused ? 'Продолжить движение' : 'Остановить движение';
  }

  function selectFamily(key) {
    for (const [cloud, current] of state) {
      current.pinned = cloud.dataset.cloudFamily === key;
      current.keyboard = false;
      current.hovered = false;
    }
    render();
  }

  function fromHash() {
    const match = location.hash.match(/^#catalogue-([a-z]+)$/);
    if (match) selectFamily(match[1]);
  }

  motionToggle.addEventListener('click', () => {
    motionPaused = !motionPaused;
    renderMotion();
  }, { signal });
  document.addEventListener('visibilitychange', renderMotion, { signal });
  window.addEventListener('pageshow', renderMotion, { signal });

  document.addEventListener('keydown', event => {
    if (event.key === 'Tab' || event.key.startsWith('Arrow')) lastInput = 'keyboard';
    if (event.key !== 'Escape') return;
    for (const current of state.values()) {
      current.pinned = current.keyboard = current.hovered = false;
    }
    render();
  }, { signal });

  document.addEventListener('pointerdown', event => {
    lastInput = 'pointer';
    if (motionToggle.contains(event.target)) return;
    for (const [cloud, current] of state) {
      current.keyboard = false;
      if (!cloud.contains(event.target)) current.pinned = false;
    }
    render();
  }, { signal });

  for (const [cloud, current] of state) {
    const cover = cloud.querySelector('.vg-clouds__cover');
    cover.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      current.hovered = true;
      render();
    }, { signal });
    cover.addEventListener('pointerleave', () => {
      current.hovered = false;
      render();
    }, { signal });
    cover.addEventListener('focusin', () => {
      current.keyboard = lastInput === 'keyboard';
      render();
    }, { signal });
    cover.addEventListener('focusout', () => {
      queueMicrotask(() => {
        if (!signal.aborted && !cover.contains(document.activeElement)) {
          current.keyboard = false;
          render();
        }
      });
    }, { signal });
    current.button.addEventListener('click', () => {
      const wasOpen = cloud.dataset.open === 'true';
      for (const other of state.values()) other.pinned = false;
      current.pinned = !wasOpen;
      current.hovered = current.keyboard = false;
      render();
    }, { signal });
  }

  document.addEventListener('vipglass:category', event => {
    const key = event.detail?.key;
    if (typeof key !== 'string') return;
    selectFamily(key);
    const anchor = document.getElementById(`catalogue-${key}`);
    if (anchor && /^#catalogue-[a-z]+$/.test(location.hash)) {
      history.replaceState(history.state, '', `#${anchor.id}`);
    }
  }, { signal });
  window.addEventListener('hashchange', fromHash, { signal });

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.dataset.offscreen = String(!entry.isIntersecting);
    }, { rootMargin: '120px 0px' });
    for (const target of motionTargets) {
      target.dataset.offscreen = 'true';
      observer.observe(target);
    }
  }

  function destroy() {
    controller.abort();
    observer?.disconnect();
    delete section.dataset.ready;
    delete section.dataset.motionPaused;
    delete section.dataset.pageHidden;
    for (const cloud of clouds) {
      cloud.dataset.open = 'false';
    }
    for (const target of motionTargets) delete target.dataset.offscreen;
    mounted.delete(section);
  }

  mounted.set(section, destroy);
  render();
  renderMotion();
  fromHash();
  section.dataset.ready = 'true';
  return destroy;
}

mountCatalogClouds(document.getElementById('catalogue'));
