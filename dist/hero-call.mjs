const slot = document.querySelector('.hero-call-slot');
const link = slot?.querySelector('.hero-call');
const contact = document.querySelector('#hero-contact');

if (link && slot && contact && typeof contact.showModal === 'function') {
  const dock = document.createElement('span');
  dock.className = 'hero-call-dock';
  dock.setAttribute('aria-hidden', 'true');
  document.body.append(dock);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 700px)');
  const numberLabel = link.getAttribute('aria-label');
  const mix = (from, to, p) => from + (to - from) * p;
  const clamp = n => Math.max(0, Math.min(1, n));
  let frame = 0;
  let phase = 'hero';
  let opensDialog = false;
  let progress;
  let lastFrame;
  const ease = n => n * n * (3 - 2 * n);

  function setPhase(next) {
    if (phase === next) return;
    phase = next;
    const target = next === 'hero' ? slot : document.body;
    if (link.parentNode !== target) {
      const focused = document.activeElement === link;
      target.append(link);
      if (focused && !contact.open) link.focus({preventScroll: true});
    }
    if (next === 'hero') delete link.dataset.callPhase;
    else link.dataset.callPhase = next;
    if (next !== 'moving') link.removeAttribute('style');
  }

  function setAction(docked) {
    if (opensDialog === docked) return;
    opensDialog = docked;
    link.toggleAttribute('data-project-contact', docked);
    link.setAttribute('aria-label', docked ? 'Связаться с мастерской' : numberLabel);
    for (const [name, value] of [['role','button'], ['aria-haspopup','dialog'], ['aria-controls','hero-contact']]) {
      if (docked) link.setAttribute(name, value);
      else link.removeAttribute(name);
    }
  }

  function render(now) {
    frame = 0;
    const y = Math.max(0, scrollY);
    const start = 20;
    const distance = narrow.matches ? 190 : 240;
    const target = clamp((y - start) / distance);
    // Filter wheel/touch jumps and finish settling even after scrolling stops.
    if (progress === undefined || reduce.matches) progress = target;
    else {
      const elapsed = lastFrame === undefined ? 1000 / 60 : Math.min(34, now - lastFrame);
      progress = mix(progress, target, 1 - Math.exp(-elapsed / 105));
    }
    const settling = Math.abs(progress - target) > .005;
    lastFrame = settling ? now : undefined;
    if (settling) schedule();
    else progress = target;

    if (progress === 0 || (reduce.matches && progress < .5)) {
      setPhase('hero');
      setAction(false);
      return;
    }
    if (progress === 1 || reduce.matches) {
      setPhase('docked');
      setAction(true);
      return;
    }

    const from = slot.getBoundingClientRect();
    const to = dock.getBoundingClientRect();
    const p = ease(progress);
    // Fade the number before the pill narrows or the handset moves under it.
    const fade = ease(clamp((progress - .06) / .31));
    const shape = ease(clamp((progress - .31) / .69));
    const w = mix(from.width, to.width, shape);
    const h = mix(from.height, to.height, shape);
    const icon = mix(from.width * .14, to.width * .5, shape);
    // Keep a fast flick from dragging the initial slot offscreen.
    const originBottom = from.bottom + Math.max(0, y - start);
    setPhase('moving');
    setAction(fade >= 1);
    const vars = {
      x: mix(from.right, to.right, p) - w + 'px',
      y: mix(originBottom, to.bottom, p) - h + 'px',
      w: w + 'px', h: h + 'px', blue: p,
      'icon-bg': 1 - p, mix: 100 * p + '%',
      'icon-x': icon / w * 100 + '%',
      number: 1 - fade,
    };
    for (const [key, value] of Object.entries(vars)) link.style.setProperty('--vg-call-' + key, value);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  link.addEventListener('keydown', event => {
    if (opensDialog && event.key === ' ') event.preventDefault();
  });
  link.addEventListener('keyup', event => {
    if (opensDialog && event.key === ' ') {
      event.preventDefault();
      link.click();
    }
  });
  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', schedule, {passive: true});
  addEventListener('pageshow', schedule);
  reduce.addEventListener('change', schedule);
  render(performance.now());
}
