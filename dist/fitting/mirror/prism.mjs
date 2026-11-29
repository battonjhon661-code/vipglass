const svgNS = 'http://www.w3.org/2000/svg';
const duration = 780;

// Nested lengths give each reflection a coloured wake and a short white tip.
// Lengths are percentages of the current silhouette, even during a morph.
const bands = [
  {length:16, width:12, alpha:.48, blur:3.8, colours:['#6574ff', '#ff7652']},
  {length:13, width:6.5, alpha:.96, blur:1.45, colours:['#435fff', '#ff6942']},
  {length:8.8, width:5.6, alpha:1, blur:1.45, colours:['#29ceff', '#ffc063']},
  {length:4, width:3.4, alpha:1, blur:.65, colours:['#affff4', '#fff3aa']},
  {length:1.1, width:2.2, alpha:1, colours:['#f7ffff', '#fffdf2']},
];

export function mountPrismTrace(mirror) {
  const product = mirror.querySelector('.vgmf-product');
  const profile = product.querySelector('#vgmf-profile');
  profile.setAttribute('pathLength', '100');
  const trace = document.createElementNS(svgNS, 'svg');
  trace.setAttribute('viewBox', product.getAttribute('viewBox'));
  trace.setAttribute('class', 'vgmf-prism-trace');
  trace.setAttribute('aria-hidden', 'true');
  trace.setAttribute('focusable', 'false');
  trace.setAttribute('fill', 'none');
  trace.setAttribute('stroke-linecap', 'round');
  trace.setAttribute('stroke-linejoin', 'round');
  // Use the live outline above the metal frame as well as the bare mirror.
  mirror.querySelector('.vgmf-frame-canvas').after(trace);

  const rays = [];
  for (const [side, direction] of [1, -1].entries()) {
    for (const band of bands) {
      const stroke = document.createElementNS(svgNS, 'use');
      stroke.setAttribute('class', 'vgmf-prism-trail');
      stroke.setAttribute('href', '#' + profile.id);
      stroke.setAttribute('stroke', band.colours[side]);
      stroke.setAttribute('stroke-width', band.width);
      stroke.setAttribute('opacity', band.alpha);
      if (band.blur) stroke.style.filter = 'blur(' + band.blur + 'px)';
      stroke.setAttribute('stroke-dasharray', band.length + ' ' + (100 - band.length));
      trace.append(stroke);
      // All paths start at the top. The two heads leave the bottom together
      // and meet at the top, with shorter strokes layered just behind each head.
      const start = direction > 0 ? 50 - band.length : 50;
      rays.push({stroke, start, end:start + direction * 50});
    }
  }
  const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  let playing = [];
  function stop() {
    for (const animation of playing) animation.cancel();
    playing = [];
  }
  quiet.addEventListener('change', stop);
  return function switchTrace(pointerActivated) {
    stop();
    if (quiet.matches || !pointerActivated) return;
    const timing = {duration, easing:'cubic-bezier(.29,.55,.36,1)'};
    for (const {stroke, start, end} of rays) {
      playing.push(stroke.animate([
        {strokeDashoffset:-start + 'px'}, {strokeDashoffset:-end + 'px'}
      ], timing));
    }
    playing.push(trace.animate([
      {opacity:0}, {opacity:.95, offset:.10}, {opacity:1, offset:.28},
      {opacity:.9, offset:.68}, {opacity:0}
    ], {duration, easing:'linear'}));
  };
}
