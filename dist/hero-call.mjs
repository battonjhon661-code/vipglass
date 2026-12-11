const slot = document.querySelector('.hero-call-slot');
const link = slot?.querySelector('.hero-call');
const contact = document.querySelector('#hero-contact');
const icon = link?.querySelector('.hero-call__icon');
const glyph = icon?.querySelector('svg');
const number = link?.querySelector('.hero-call__number');

if (slot && link && icon && glyph && number && typeof contact?.showModal === 'function') {
  const box = document.createElement('span');
  box.className = 'hero-call-dock';
  box.setAttribute('aria-hidden', 'true');
  document.body.append(box);

  const fill = document.createElement('span');
  fill.className = 'hero-call__fill';
  fill.setAttribute('aria-hidden', 'true');
  link.prepend(fill);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const numberLabel = link.getAttribute('aria-label');
  const scrolled = () => scrollY >= 1;
  let docked = false;
  let action = false;
  let running;
  let frame = 0;

  function setAction(next) {
    if (action === next) return;
    action = next;
    link.toggleAttribute('data-project-contact', next);
    link.setAttribute('aria-label', next ? 'Связаться с мастерской' : numberLabel);
    for (const [name, value] of [['role','button'], ['aria-haspopup','dialog'], ['aria-controls','hero-contact']]) {
      if (next) link.setAttribute(name, value);
      else link.removeAttribute(name);
    }
  }

  function place(phase) {
    if (phase) link.dataset.callPhase = phase;
    else delete link.dataset.callPhase;
    const container = phase ? document.body : slot;
    if (link.parentNode !== container) {
      const focused = document.activeElement === link;
      container.append(link);
      if (focused && !contact.open) link.focus({preventScroll: true});
    }
  }

  function stop() {
    if (!running) return;
    const previous = running;
    running = undefined;
    previous.forEach(animation => animation.cancel());
  }

  function settle() {
    stop();
    place(docked ? 'docked' : '');
    setAction(docked);
  }

  function move(next) {
    const wasInHero = !link.dataset.callPhase;
    docked = next;
    if (reduce.matches || typeof link.animate !== 'function') {
      settle();
      return;
    }

    // Only read geometry when the scroll crosses the top boundary, never per frame.
    const from = link.getBoundingClientRect();
    const to = (next ? box : slot).getBoundingClientRect();
    const iconStyle = getComputedStyle(icon);
    const iconStart = {left: iconStyle.left, color: iconStyle.color, backgroundColor: iconStyle.backgroundColor};
    const glyphStart = getComputedStyle(glyph).width;
    const fillStart = getComputedStyle(fill).opacity;
    const numberStart = getComputedStyle(number).opacity;
    const dockGlyph = getComputedStyle(box).getPropertyValue('--vg-dock-glyph').trim() || '29px';
    const heroGlyph = Math.min(30, Math.max(20, innerWidth * .0148)) + 'px';
    const heroPad = parseFloat(getComputedStyle(slot).getPropertyValue('--hero-call-pad')) || 7;
    const iconEnd = next ? to.width * .5 : to.height * .39 + heroPad;
    stop();
    place('moving');

    const duration = 540;
    const motion = {duration, easing: 'cubic-bezier(.25,.66,.24,1)', fill: 'both'};
    const size = r => ({width: r.width + 'px', height: r.height + 'px'});
    const pos = (x, y) => 'translate3d(' + x + 'px,' + y + 'px,0)';
    // On a large first wheel step, launch from the hero's original screen position.
    const fromY = from.top + (wasInHero ? Math.max(0, scrollY) : 0);
    const bodyMotion = link.animate([
      {...size(from), transform: pos(from.left, fromY), offset: 0},
      {...(next ? size(from) : size(to)), offset: next ? .2 : .8},
      {...size(to), transform: pos(to.left, to.top), offset: 1},
    ], motion);
    const fade = number.animate([{opacity: numberStart}, {opacity: next ? 0 : 1}],
      {duration: next ? 140 : 165, delay: next ? 0 : 240, easing: 'ease-in-out', fill: 'both'});
    const active = running = [
      bodyMotion,
      fade,
      fill.animate([{opacity: fillStart}, {opacity: next ? 1 : 0}], motion),
      icon.animate([iconStart, {left: iconEnd + 'px',
        color: next ? '#fff' : '#164be3', backgroundColor: next ? 'rgb(224 240 252 / 0)' : '#e0f0fc'}], motion),
      glyph.animate([{width: glyphStart}, {width: next ? dockGlyph : heroGlyph}], motion),
    ];
    // Keep the action matched to whether a phone number can be seen.
    if (next) {
      setAction(Number(numberStart) === 0);
      fade.finished.then(() => { if (running === active) setAction(true); }, () => {});
    } else {
      setAction(Number(numberStart) === 0);
      // A time-only marker begins the link handoff as its number reappears.
      const marker = number.animate([], {duration: 240});
      active.push(marker);
      marker.finished.then(() => { if (running === active) setAction(false); }, () => {});
    }
    bodyMotion.finished.then(() => { if (running === active) settle(); }, () => {});
  }

  function schedule() {
    if (scrolled() === docked || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const next = scrolled();
      if (next !== docked) move(next);
    });
  }

  link.addEventListener('keydown', event => {
    if (action && event.key === ' ') event.preventDefault();
  });
  link.addEventListener('keyup', event => {
    if (action && event.key === ' ') {
      event.preventDefault();
      link.click();
    }
  });
  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', settle, {passive: true});
  addEventListener('pageshow', event => {
    if (!event.persisted) return;
    docked = scrolled();
    settle();
  });
  reduce.addEventListener('change', settle);

  docked = scrolled();
  settle();
}
