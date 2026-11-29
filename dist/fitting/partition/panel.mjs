import { mountGlassEdges } from '../glass-edge.mjs?v=blue-actions-1';

const finishes = [
  {key: 'reed', name: 'Рифлёное'},
  {key: 'clear', name: 'Прозрачное'},
  {key: 'satin', name: 'Сатин'}
];

// The mask travels over the room. The two images move by the exact inverse
// distance inside it, so the furniture stays registered on both sides.
function materialWave(stage, slider, rightLayers) {
  const surface = document.createElement('div');
  surface.className = 'vgp-optics';
  surface.setAttribute('aria-hidden','true');
  stage.querySelector('.compare-rule').before(surface);
  const photos = new Map(rightLayers.map(layer => [layer.dataset.material,layer]));
  photos.set('clear',stage.querySelector('.study-base'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let lastReady = 'reed', revision = 0;

  function settle(key, through = surface.lastElementChild) {
    rightLayers.forEach(layer => {
      const current = layer.dataset.material === key;
      layer.classList.toggle('is-current',current);
      layer.setAttribute('aria-hidden',String(!current));
    });
    // A newer wave can already be travelling in front of this one.
    while (through && surface.firstElementChild) {
      const oldest = surface.firstElementChild;
      oldest.getAnimations({subtree:true}).forEach(animation => animation.cancel());
      oldest.remove();
      if (oldest === through) break;
    }
  }
  reduced.addEventListener('change', () => { if (reduced.matches) settle(lastReady); });

  async function show(key, restore) {
    const request = ++revision;
    const source = photos.get(key);
    if (!source.complete || !source.naturalWidth) {
      try { await source.decode(); }
      catch { if (revision === request) restore(lastReady); return; }
      if (revision !== request) return;
    }
    lastReady = key;
    const cut = Number(slider.value) / 100;
    if (reduced.matches || cut >= .995 || !surface.animate ||
        !CSS.supports('mask-image','radial-gradient(black, transparent)')) {
      settle(key);
      return;
    }

    const front = document.createElement('div');
    front.className = 'vgp-front';
    front.dataset.finish = key;
    const image = new Image();
    image.alt = '';
    image.src = source.currentSrc || source.src;
    const rim = document.createElement('div');
    rim.className = 'vgp-refraction';
    const refracted = image.cloneNode();
    rim.append(refracted);
    front.append(image,rim);
    surface.append(front);

    // The moving mask is twice the photo's width. Its bowed front sits
    // near 1.9 photo widths. At the finish the soft edge is past both corners.
    const from = cut - 1.90, to = -.65;
    const timing = {duration:445 + (1-cut)*265,easing:'cubic-bezier(.38,.08,.26,1)',fill:'both'};
    const move = (node, scale) => node.animate([from,to].map(offset => ({
      transform:'translateX(' + offset * scale + '%)'
    })),timing);
    const animations = [move(front,50),move(image,-100),move(refracted,-100)];
    const start = document.timeline.currentTime;
    if (start !== null) animations.forEach(animation => { animation.startTime = start; });
    animations[0].onfinish = () => { if (front.parentNode === surface) settle(key,front); };
  }
  return show;
}

export function mountPartition(panel) {
  const stage = panel.querySelector('.study-frame');
  if (!stage || stage.classList.contains('vgp-ready')) return;
  const slider = stage.querySelector('.compare-control');
  const [leftLabel, rightLabel] = stage.querySelectorAll('.study-legend span');
  const rightLayers = [...stage.querySelectorAll('.study-treated[data-material]')];
  const showMaterial = materialWave(stage,slider,rightLayers);
  const options = panel.querySelector('.study-choices');
  const dock = document.createElement('fieldset');
  dock.className = 'vgp-dock';
  const title = document.createElement('legend');
  title.textContent = 'Материал стекла';
  dock.append(title);
  options.className = 'vgp-options';
  options.removeAttribute('role');
  options.removeAttribute('aria-label');
  options.hidden = false;
  options.replaceChildren();
  const leftName = 'Прозрачное';
  leftLabel.textContent = leftName;
  slider.setAttribute('aria-label', 'Граница сравнения материалов');
  let rightName;

  function updateDivider() {
    const value = Number(slider.value);
    stage.style.setProperty('--cut', value + '%');
    slider.setAttribute('aria-valuetext', `Слева — ${leftName}, ${value}%. Справа — ${rightName}, ${100-value}%.`);
    leftLabel.style.visibility = value < 22 ? 'hidden' : '';
    rightLabel.style.visibility = value > 78 ? 'hidden' : '';
  }

  function markChoice(key) {
    rightName = finishes.find(finish => finish.key === key).name;
    for (const button of options.children) button.setAttribute('aria-pressed', String(button.dataset.choice === key));
    rightLabel.textContent = rightName;
    updateDivider();
  }

  for (const {key,name} of finishes) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.choice = key;
    const image = document.createElement('img');
    image.src = '/fitting/partition/glass-' + key + '-white.webp';
    image.width = 46;
    image.height = 46;
    image.alt = '';
    image.decoding = 'async';
    image.loading = 'lazy';
    const label = document.createElement('span');
    label.textContent = name;
    button.append(image,label);
    function activate() {
      if (button.getAttribute('aria-pressed') === 'true') return;
      markChoice(key);
      showMaterial(key,markChoice);
    }
    // A mobile browser can deliver pointerup without a click just after a
    // scroll. Accept a stationary tap while leaving vertical swipes native.
    let touch = null;
    button.addEventListener('pointerdown', event => {
      if (event.isPrimary && event.pointerType !== 'mouse') touch = {id:event.pointerId,x:event.clientX,y:event.clientY};
    });
    button.addEventListener('pointercancel', () => { touch = null; });
    button.addEventListener('pointerup', event => {
      if (touch?.id === event.pointerId && Math.hypot(event.clientX-touch.x,event.clientY-touch.y) < 8) activate();
      touch = null;
    });
    button.addEventListener('click',activate);
    options.append(button);
  }
  dock.append(options);
  stage.append(dock);

  function moveAt(x) {
    const bounds = stage.getBoundingClientRect();
    slider.value = Math.round(100 * (x - bounds.left) / bounds.width);
    updateDivider();
  }
  let drag = null;
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target === slider || dock.contains(event.target)) return;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, moved:false};
    stage.setPointerCapture(event.pointerId);
    if (event.pointerType === 'mouse') {
      moveAt(event.clientX);
      event.preventDefault();
    }
  });
  stage.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved && event.pointerType !== 'mouse') {
      const dx = Math.abs(event.clientX - drag.x), dy = Math.abs(event.clientY - drag.y);
      if (dy > dx && dy > 5) { drag = null; return; }
      if (dx < 5) return;
    }
    drag.moved = true;
    moveAt(event.clientX);
  });
  stage.addEventListener('pointerup', event => {
    if (drag?.id === event.pointerId) moveAt(event.clientX);
    drag = null;
  });
  stage.addEventListener('lostpointercapture', () => { drag = null; });
  slider.addEventListener('input',updateDivider);
  slider.hidden = false;
  stage.classList.add('study-ready','vgp-ready');
  markChoice('reed');
  mountGlassEdges(stage,[dock,leftLabel,rightLabel,stage.querySelector('.compare-rule span')]);
}
