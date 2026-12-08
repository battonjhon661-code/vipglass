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

  function setPhase(next) {
    if (phase === next) return;
    phase = next;
    const target = next === 'hero' ? slot : document.body;
    if (link.parentNode !== target) {
      const focused = document.activeElement === link;
      target.append(link);
      if (focused && !contact.open) link.focus({preventScroll: true});
    }
    const docked = next === 'docked';
    if (next === 'hero') delete link.dataset.callPhase;
    else link.dataset.callPhase = next;
    link.toggleAttribute('data-project-contact', docked);
    link.setAttribute('aria-label', docked ? 'Связаться с мастерской' : numberLabel);
    for (const [name, value] of [['role','button'], ['aria-haspopup','dialog'], ['aria-controls','hero-contact']]) {
      if (docked) link.setAttribute(name, value);
      else link.removeAttribute(name);
    }
    if (next !== 'moving') link.removeAttribute('style');
  }

  function render() {
    frame = 0;
    const y = Math.max(0, scrollY);
    const start = 32;
    const distance = narrow.matches ? 108 : 152;
    const raw = clamp((y - start) / distance);
    if (raw === 0 || (reduce.matches && raw < .5)) return setPhase('hero');
    if (raw === 1 || reduce.matches) return setPhase('docked');

    const from = slot.getBoundingClientRect();
    const to = dock.getBoundingClientRect();
    const p = raw * raw * (3 - 2 * raw);
    const w = mix(from.width, to.width, p);
    const h = mix(from.height, to.height, p);
    const icon = mix(from.width * .14, to.width * .5, p);
    setPhase('moving');
    const vars = {
      x: mix(from.right, to.right, p) - w + 'px',
      y: mix(from.bottom, to.bottom, p) - h + 'px',
      w: w + 'px', h: h + 'px', blue: p,
      'icon-bg': 1 - p, mix: 100 * p + '%',
      'icon-x': icon / w * 100 + '%',
      number: 1 - clamp(raw / .24),
    };
    for (const [key, value] of Object.entries(vars)) link.style.setProperty('--vg-call-' + key, value);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  link.addEventListener('keydown', event => {
    if (phase === 'docked' && event.key === ' ') event.preventDefault();
  });
  link.addEventListener('keyup', event => {
    if (phase === 'docked' && event.key === ' ') {
      event.preventDefault();
      link.click();
    }
  });
  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', schedule, {passive: true});
  addEventListener('pageshow', schedule);
  reduce.addEventListener('change', schedule);
  render();
}
