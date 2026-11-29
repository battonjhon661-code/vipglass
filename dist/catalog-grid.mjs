import {nodesByPath} from './catalog-tree.mjs?v=blue-actions-1';

const pointMountImage = '/assets/hardware-real/railing-standoff-stainless-brushed.webp';

function pictureKey(image) {
  return (image?.getAttribute('src') || '').replace(/^(?:\.\/|\/)/, '').replace(/-480(?=\.webp$)/, '');
}

function pointMount(anchor) {
  const route = anchor.getAttribute('href') || '';
  return /\/catalog\/stairs\/stairs-railings\/(?:[^/?#]+\/)*stairs-railings-(?:stair-flight|second-light|mezzanine)-points\/?$/.test(route);
}

function showPointMount(image) {
  if (!image) return;
  image.style.objectFit = 'contain';
  if (image.dataset.catalogPart) return;
  image.dataset.catalogPart = 'point-mount';
  image.src = pointMountImage;
  image.removeAttribute('srcset');
  image.removeAttribute('sizes');
  image.setAttribute('width', '1000');
  image.setAttribute('height', '941');
  image.alt = 'Пример точечного крепления стекла из шлифованной нержавеющей стали';
}

function labelFor(image, family) {
  const source = pictureKey(image);
  if (source.endsWith('/canopy-profile.webp')) return 'На фото — пример козырька в зажимном профиле.';
  if (source.endsWith('/canopy.webp')) return 'На фото — пример козырька на тягах.';
  if (source.includes('/hardware-real/')) return 'На фото — пример фурнитуры для этой конструкции.';
  if (source.includes('/material-')) return 'На фото — образец материала.';
  const labels = {mirrors:'зеркала',doors:'дверной системы',partitions:'перегородки',stairs:'конструкции со стеклом'};
  return 'На фото — пример ' + (labels[family] || 'системы') + '.';
}

export function enhanceCatalogGrid(main, route) {
  if (!main.hasAttribute('data-vg-family') && !main.hasAttribute('data-vg-choice')) return;
  const section = main.querySelector(':scope > .selection-page');
  if (!section) return;
  for (const anchor of section.querySelectorAll('a[href*="/stairs-railings-"][href$="-points"]')) {
    if (!pointMount(anchor)) continue;
    showPointMount(anchor.querySelector('img') || anchor.closest('.choice-branch-figure')?.querySelector('img'));
  }
  const stage = section.querySelector(':scope > .choice-branch-stage');
  if (!stage) return;
  const heading = stage.querySelector('.selection-heading');
  const actions = heading.querySelector('.choice-stage-actions');
  if (!heading.querySelector(':scope > p:not([hidden]):not(.catalog-photo-note)')) {
    const path = (route?.path || section.dataset.choicePathname || '').split('?')[0].replace(/\/$/,'');
    const branch = nodesByPath.get(path);
    if (branch?.intro && actions) {
      const intro = main.ownerDocument.createElement('p');
      intro.textContent = branch.intro;
      actions.before(intro);
    }
  }
  if (stage.hasAttribute('data-catalog-comparison')) {
    for (const frame of section.querySelectorAll('[data-catalog-repeated]')) frame.hidden = true;
    return;
  }
  const grid = section.querySelector(':scope > .catalog-directory,:scope > .choice-grid,:scope > .partition-entry-grid');
  const photo = stage.querySelector('.choice-branch-figure img');
  if (!photo || !grid || grid.children.length < 2) return;

  const key = pictureKey(photo);
  const pictures = [...grid.children].map(card=>card.querySelector('img'));
  if (!key || pictures.some(image=>pictureKey(image)!==key)) return;

  // Every choice has the identical image file as the featured photograph.
  // Keep all cards and destinations; retain any genuinely different nested preview.
  for (const image of grid.querySelectorAll('img')) {
    if (pictureKey(image)!==key) continue;
    const frame = image.closest('.choice-photo,.directory-group-image,.partition-entry-photo');
    if (frame) {
      frame.setAttribute('data-catalog-repeated','');
      frame.hidden = true;
    }
  }
  stage.setAttribute('data-catalog-comparison','');
  grid.setAttribute('data-catalog-comparison','');
  const family = section.dataset.choicePathname?.split('/')[2];
  const note = main.ownerDocument.createElement('p');
  note.className = 'catalog-photo-note';
  note.textContent = labelFor(photo,family);
  heading.querySelector('.choice-stage-actions')?.before(note);
  const caption = stage.querySelector('figcaption a');
  // The image represents all the options. Keep the shortcut to the first option
  // while identifying its purpose to both a sighted visitor and a screen reader.
  if (caption) caption.textContent = 'К варианту «' + caption.textContent.trim() + '»';
}
