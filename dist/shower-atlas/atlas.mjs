import {mountShowerOrbit} from './orbit.mjs?v=blue-actions-1';
import {photoAnchors, fitPhotoFrame} from './photo-camera.mjs?v=blue-actions-1';

const atlas = document.querySelector('#fittings .atlas-spread');

if (atlas) {
  const photo = atlas.querySelector('.atlas-photo');
  const camera = photo.querySelector('.atlas-camera');
  const labels = [...atlas.querySelectorAll('[data-atlas-part]')];
  const pins = [...photo.querySelectorAll('[data-atlas-pin]')];
  const panels = [...atlas.querySelectorAll('[data-atlas-panel]')];
  const drawing=atlas.querySelector('.atlas-drawing');
  const reset=atlas.querySelector('[data-atlas-reset]');
  let active = 'overview';
  const moveCamera=mountShowerOrbit(drawing,select);
  drawing.addEventListener('atlas:orbiterror',({detail})=>select(detail.settled));

  function framePhoto() {
    const width = photo.clientWidth;
    const height = photo.clientHeight;
    if (!width || !height) return;
    const {side, zoom, panX, panY} = fitPhotoFrame(width, height, active);
    const extent = side * zoom;
    camera.style.setProperty('--side', side + 'px');
    camera.style.setProperty('--pan-x', panX + 'px');
    camera.style.setProperty('--pan-y', panY + 'px');
    camera.style.setProperty('--zoom', zoom);
    for (const pin of pins) {
      const point = photoAnchors[pin.dataset.atlasPin];
      const cx = panX + point.x * extent;
      const cy = panY + point.y * extent;
      pin.style.left = cx + 'px';
      pin.style.top = cy + 'px';
      pin.hidden = cx < 20 || cx > width - 20 || cy < 20 || cy > height - 20;
    }
  }

  function select(view) {
    active = view;
    const part=view==='overview'?'glass':view;
    atlas.dataset.atlasView = part;
    atlas.dataset.atlasPose = view;
    for (const label of labels) label.setAttribute('aria-pressed', String(label.dataset.atlasPart === view));
    for (const pin of pins) pin.setAttribute('aria-pressed', String(pin.dataset.atlasPin === view));
    for (const panel of panels) panel.hidden = panel.dataset.atlasPanel !== part;
    reset.hidden = view === 'overview';
    moveCamera(view);
    framePhoto();
  }

  labels.forEach((label, index) => {
    label.addEventListener('click', () => select(label.dataset.atlasPart));
    label.addEventListener('keydown', event => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const offset = event.key === 'ArrowRight' ? 1 : -1;
      const next = labels[(index + offset + labels.length) % labels.length];
      next.focus({preventScroll: true});
      select(next.dataset.atlasPart);
    });
  });
  for (const pin of pins) pin.addEventListener('click', () => select(pin.dataset.atlasPin));
  reset.addEventListener('click', () => {
    const restoreFocus = document.activeElement === reset;
    select('overview');
    if (restoreFocus) labels[0].focus({preventScroll: true});
  });
  select('overview');
  atlas.classList.add('atlas-ready');
  requestAnimationFrame(() => requestAnimationFrame(() => atlas.classList.add('atlas-animate')));
  new ResizeObserver(framePhoto).observe(photo);
}
