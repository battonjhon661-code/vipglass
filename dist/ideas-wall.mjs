const section = document.querySelector('[data-ideas-wall]');

if (section && 'IntersectionObserver' in window) {
  const viewport = section.querySelector('.vg-ideas__viewport');
  const originalGrid = section.querySelector('.vg-ideas__static');
  const originals = [...originalGrid.querySelectorAll('.vg-ideas__card')];
  const pauseButton = section.querySelector('.vg-ideas__pause');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // The three middle columns contain all twelve examples on narrow screens.
  const sequences = [
    [1, 6, 10, 4],
    [0, 2, 4, 8],
    [1, 6, 3, 10],
    [5, 7, 9, 11],
    [2, 7, 11, 0],
  ];
  const stage = document.createElement('div');
  stage.className = 'vg-ideas__stage';
  stage.hidden = true;

  function appendColumn(indices) {
    const column = document.createElement('div');
    column.className = 'vg-ideas__column';
    const track = document.createElement('div');
    track.className = 'vg-ideas__track';

    for (let copy = 0; copy < 2; copy += 1) {
      const group = document.createElement('div');
      group.className = 'vg-ideas__group';
      indices.forEach(index => {
        const card = originals[index].cloneNode(true);
        card.tabIndex = -1;
        card.setAttribute('aria-hidden', 'true');
        group.append(card);
      });
      track.append(group);
    }
    column.append(track);
    stage.append(column);
  }
  viewport.append(stage);

  let nearViewport = false;
  let inView = false;
  let userPaused = false;

  const updateVisibility = () => {
    section.dataset.inView = String(inView && !document.hidden);
  };

  const updateMode = () => {
    const animated = !reducedMotion.matches;
    if (animated && nearViewport && !stage.childElementCount) {
      sequences.forEach(appendColumn);
      stage.querySelectorAll('.vg-ideas__card').forEach(card => cardObserver.observe(card));
    }
    section.classList.toggle('is-enhanced', animated);
    originalGrid.hidden = animated;
    stage.hidden = !animated;
    pauseButton.hidden = !animated;
    section.dataset.paused = String(userPaused);
    updateVisibility();
  };

  pauseButton.addEventListener('click', () => {
    userPaused = !userPaused;
    section.dataset.paused = String(userPaused);
    pauseButton.setAttribute('aria-pressed', String(userPaused));
    pauseButton.setAttribute('aria-label', userPaused ? 'Продолжить движение изображений' : 'Остановить движение изображений');
    pauseButton.textContent = userPaused ? 'Продолжить' : 'Пауза';
  });

  const visibilityObserver = new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    updateVisibility();
  });
  visibilityObserver.observe(section);

  // Only cards currently visible in the moving window enter keyboard navigation.
  // This also excludes offscreen loop copies from the accessibility tree.
  const cardObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const card = entry.target;
      const visible = entry.isIntersecting && entry.intersectionRatio >= .35;
      if (card === document.activeElement) return;
      card.tabIndex = visible ? 0 : -1;
      if (visible) card.removeAttribute('aria-hidden');
      else card.setAttribute('aria-hidden', 'true');
    });
  }, {root: viewport, threshold: [0, .35, .75, 1]});

  // The animated tracks extend well beyond their clipped window. Native
  // lazy loading alone can fetch these offscreen clones on the first screen.
  const proximityObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    nearViewport = true;
    proximityObserver.disconnect();
    updateMode();
  }, {rootMargin: '900px 0px'});
  proximityObserver.observe(viewport);
  document.addEventListener('visibilitychange', updateVisibility);
  reducedMotion.addEventListener('change', updateMode);
  updateMode();
}
