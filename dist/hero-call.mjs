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
  const flight = document.createElement('span');
  flight.className = 'hero-call-flight';
  flight.hidden = true;
  document.body.append(box, flight);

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
    const container = phase === 'moving' ? flight : phase ? document.body : slot;
    if (phase === 'moving') flight.hidden = false;
    if (link.parentNode !== container) {
      const focused = document.activeElement === link;
      container.append(link);
      if (focused && !contact.open) link.focus({preventScroll: true});
    }
    if (phase !== 'moving') flight.hidden = true;
  }

  function stop() {
    if (!running) return;
    const previous = running;
    running = undefined;
    previous.animations.forEach(animation => animation.cancel());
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

    // Use a fixed-size flight layer. Only the mask and transforms animate,
    // so the browser doesn't have to re-lay out the pill on every frame.
    const from = link.getBoundingClientRect();
    const hero = slot.getBoundingClientRect();
    const to = next ? box.getBoundingClientRect() : hero;
    const iconRect = icon.getBoundingClientRect();
    const glyphRect = glyph.getBoundingClientRect();
    const numberRect = number.getBoundingClientRect();
    const iconStyle = getComputedStyle(icon);
    const iconColor = {color: iconStyle.color, backgroundColor: iconStyle.backgroundColor};
    const fillStart = getComputedStyle(fill).opacity;
    const numberStart = getComputedStyle(number).opacity;
    const dockGlyph = parseFloat(getComputedStyle(box).getPropertyValue('--vg-dock-glyph')) || 29;
    const heroGlyph = Math.min(30, Math.max(20, innerWidth * .0148));
    const heroPad = parseFloat(getComputedStyle(slot).getPropertyValue('--hero-call-pad')) || 7;
    const iconEnd = next ? to.width * .5 : to.height * .39 + heroPad;
    const progress = running?.mask.effect.getComputedTiming().progress ?? 0;
    const currentSize = running ? {
      width: running.from.width + (running.to.width - running.from.width) * progress,
      height: running.from.height + (running.to.height - running.from.height) * progress,
    } : from;
    const stage = {width: Math.max(hero.width, to.width, currentSize.width),
      height: Math.max(hero.height, to.height, currentSize.height)};
    const fromY = from.top + (wasInHero ? Math.max(0, scrollY - 1) : 0);
    stop();
    flight.style.width = stage.width + 'px';
    flight.style.height = stage.height + 'px';
    place('moving');

    const duration = 640;
    const motion = {duration, easing: 'cubic-bezier(.36,0,.24,1)', fill: 'both'};
    const pos = (x, y) => 'translate3d(' + x + 'px,' + y + 'px,0)';
    const clip = r => 'inset(0px ' + (stage.width - r.width) + 'px ' +
      (stage.height - r.height) + 'px 0px round 999px)';
    const iconTransform = (left, top, size) => pos(left, top) + ' scale(' + size / 48 + ')';
    const targetIconSize = to.height * .78;
    const bodyMotion = flight.animate([{transform: pos(from.left, fromY)},
      {transform: pos(to.left, to.top)}], motion);
    const mask = link.animate([{clipPath: clip(currentSize)}, {clipPath: clip(to)}], motion);
    const fade = number.animate([{opacity: numberStart}, {opacity: next ? 0 : 1}],
      {duration: next ? 150 : 155, delay: next ? 0 : 330, easing: 'ease-in-out', fill: 'both'});
    const active = running = {
      from: currentSize, to, mask,
      animations: [
        bodyMotion, mask, fade,
        fill.animate([{opacity: fillStart}, {opacity: next ? 1 : 0}], motion),
        icon.animate([
          {...iconColor, transform: iconTransform(iconRect.left - from.left, iconRect.top - from.top, iconRect.height)},
          {transform: iconTransform(iconEnd - targetIconSize / 2, (to.height - targetIconSize) / 2, targetIconSize),
            color: next ? '#fff' : '#164be3', backgroundColor: next ? 'rgb(224 240 252 / 0)' : '#e0f0fc'},
        ], motion),
        glyph.animate([
          {transform: 'scale(' + glyphRect.width * 2 / iconRect.height + ')'},
          {transform: 'scale(' + (next ? dockGlyph : heroGlyph) * 2 / targetIconSize + ')'},
        ], motion),
        number.animate([{transform: pos(0, numberRect.top - from.top)},
          {transform: pos(0, (to.height - numberRect.height) / 2)}], motion),
      ],
    };
    setAction(Number(numberStart) === 0);
    if (next) {
      fade.finished.then(() => { if (running === active) setAction(true); }, () => {});
    } else {
      const marker = number.animate([], {duration: 330});
      active.animations.push(marker);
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
