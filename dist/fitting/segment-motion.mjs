/** A single indicator shared by the options in a fitting-room switch. */
export function mountSegmentMotion(track, buttons, selected) {
  const breakpoint = matchMedia('(forced-colors: active)');
  const indicator = document.createElement('span');
  indicator.className = 'fitting-segment-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  track.prepend(indicator);
  for (const button of buttons) {
    const label = document.createElement('span');
    label.className = 'fitting-segment-label';
    while (button.firstChild) label.append(button.firstChild);
    button.append(label);
  }

  let active;
  let previous = '';
  function move(button, animate = true) {
    active = button;
    if (!active || !active.offsetWidth || !active.offsetHeight) return;
    const {offsetLeft: x, offsetTop: y, offsetWidth: width, offsetHeight: height} = active;
    const geometry = [x, y, width, height].join('/');
    if (geometry === previous) return;
    indicator.toggleAttribute('data-slide-motion', Boolean(previous && animate && !breakpoint.matches));
    indicator.style.setProperty('--segment-x', x + 'px');
    indicator.style.setProperty('--segment-y', y + 'px');
    indicator.style.setProperty('--segment-width', width + 'px');
    indicator.style.setProperty('--segment-height', height + 'px');
    previous = geometry;
    track.setAttribute('data-slide-ready', '');
  }

  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(() => move(active, false));
    resize.observe(track);
    buttons.forEach(button => resize.observe(button));
  } else {
    addEventListener('resize', () => move(active, false), {passive: true});
  }
  move(selected, false);
  return move;
}
