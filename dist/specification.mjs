const materialStudies = [
  { label: 'Рифлёное', image: 'production/material-fluted.webp', alt: 'Вертикальные рёбра прозрачного стекла', href: '/materials/textured/textured-fluted/textured-fluted-clear' },
  { label: 'Прозрачное', image: 'production/material-clear.webp', alt: 'Прозрачный бесцветный образец', href: '/materials/clear/clear-crystalvision' },
  { label: 'Бронза', image: 'production/material-bronze.webp', alt: 'Бронзовое тонированное стекло', href: '/materials/tinted/tinted-bronze' },
  { label: 'Сатин', image: 'production/material-satin.webp', alt: 'Матовая стеклянная поверхность', href: '/materials/matte/matte-satin' }
];

const hingeStudies = [
  ['antique-bronze', 'Античная бронза'], ['chrome', 'Хром'], ['black', 'Чёрный'], ['gold', 'Золото']
].map(([id, label]) => ({
  label, image: 'hardware-real/wall-glass-hinge-' + id + '.webp',
  alt: 'Петля «стена — стекло», отделка ' + label.toLowerCase(),
  href: '/hardware/item/wall-glass-hinge?finish=' + id
}));

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function sampleStudy(header, hardware) {
  if (header.querySelector('.spec-study')) return;
  const wrapper = el('div', 'spec-hero-copy');
  while (header.firstChild) wrapper.append(header.firstChild);
  header.append(wrapper);
  const heading = wrapper.querySelector('h1');
  if (heading) heading.textContent = hardware ? 'Фурнитура для стекла' : 'Стекло и зеркала';
  const choices = hardware ? hingeStudies : materialStudies;
  const figure = el('figure', 'spec-study');
  const image = el('img');
  image.decoding = 'async';
  image.width = 640;
  image.height = 480;
  const controls = el('figcaption', 'spec-study-controls');
  const legend = el('strong', '', hardware ? 'Петля «стена — стекло»' : 'Образцы стекла');
  const options = el('div', 'spec-study-options');
  options.setAttribute('role', 'group');
  options.setAttribute('aria-label', hardware ? 'Отделка петли' : 'Образец стекла');
  const link = el('a', 'spec-study-link', hardware ? 'Выбрать петлю' : 'Подробнее об образце');
  const select = (index) => {
    const sample = choices[index];
    image.alt = sample.alt;
    image.src = '/assets/' + sample.image;
    link.href = sample.href;
    Array.from(options.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  };
  choices.forEach(({ label }, index) => {
    const button = el('button', '', label);
    button.type = 'button';
    button.addEventListener('click', () => select(index));
    options.append(button);
  });
  controls.append(legend, options, link);
  figure.append(image, controls);
  header.append(figure);
  select(0);
}

function familyDirectory(directory) {
  for (const group of directory.querySelectorAll(':scope > .directory-group')) {
    const variants = group.querySelector(':scope > .directory-subtypes');
    if (!variants || !variants.childElementCount) continue;
    const details = el('details', 'spec-varieties');
    const summary = el('summary', '', 'Варианты');
    const title = group.querySelector('.directory-group-heading h2')?.textContent;
    if (title) summary.setAttribute('aria-label', 'Варианты в разделе «' + title + '»');
    summary.append(el('span', 'spec-variety-count', String(variants.childElementCount)));
    variants.before(details);
    details.append(summary, variants);
  }
}

function showHardwareExamples(section) {
  const examples = {
    showers: ['wall-glass-hinge-chrome.webp', 'Хромированная петля душевой двери'],
    partitions: ['glass-u-profile-satin.webp', 'П-образный профиль для фиксации стекла'],
    doors: ['sliding-door-handle-black.webp', 'Ручка раздвижной стеклянной двери'],
    stairs: ['railing-standoff-stainless-brushed.webp', 'Точечное крепление стеклянного ограждения'],
    canopies: ['canopy-support-rod.webp', 'Опорная тяга стеклянного козырька']
  };
  for (const card of section.querySelectorAll(':scope > .choice-grid > a')) {
    const url = new URL(card.href);
    const key = (url.hash.startsWith('#/') ? url.hash.slice(1) : url.pathname).split('/').filter(Boolean).pop();
    const picture = card.querySelector('.choice-photo img');
    if (!examples[key] || !picture || picture.dataset.specExample === key) continue;
    const [file, description] = examples[key];
    picture.removeAttribute('srcset');
    picture.src = '/assets/hardware-real/' + file;
    picture.alt = description;
    picture.dataset.specExample = key;
  }
}

function separateBrief(section) {
  const details = section.querySelector('.leaf-details');
  const form = details?.querySelector(':scope > #resource-form');
  if (!form) return;
  const block = el('section', 'spec-build');
  const caption = el('div', 'spec-build-copy');
  const heading = el('h2', '', 'Размеры и задание');
  heading.id = 'spec-build-heading';
  block.setAttribute('aria-labelledby', heading.id);
  block.id = 'spec-build';
  const note = el('p', '', 'Запишите, для какой детали нужен материал или обработка. Размеры и чертёж можно уточнить позже.');
  caption.append(heading, note);
  section.querySelector('.leaf-layout').after(block);
  block.append(caption, form);
  const anchor = el('a', 'btn primary spec-brief-link', 'Задать размеры');
  anchor.href = '#spec-build';
  anchor.dataset.scroll = 'spec-build';
  details.append(anchor);
}

function commissionImage(section) {
  const header = section.querySelector('.selection-heading');
  if (!header || header.querySelector('.spec-commission-image')) return;
  const image = el('img', 'spec-commission-image');
  image.src = '/assets/production/service-drilling.webp';
  image.alt = 'Отверстие и вырез в детали по чертежу';
  image.width = 700;
  image.height = 460;
  image.decoding = 'async';
  header.append(image);
}

export function enhanceSpecification(main) {
  if (!main) return;
  const url = location.hash.startsWith('#/') ? location.hash.slice(1) : location.pathname + location.search;
  const [path, query = ''] = url.split('?');
  const pieces = path.replace(/\/index\.html$|\/+$/g, '').split('/').filter(Boolean);
  const family = pieces[0];
  if (!['materials', 'production', 'hardware'].includes(family)) {
    main.classList.remove('vg-spec');
    delete main.dataset.specSection;
    return;
  }
  if (!main.classList.contains('vg-spec')) main.classList.add('vg-spec');
  if (main.dataset.specSection !== family) main.dataset.specSection = family;
  const section = main.querySelector('.selection-page');
  if (!section) return;
  for (const heading of section.querySelectorAll(':scope > .choice-grid > .choice-card > .choice-copy > h3')) {
    const title = el('h2');
    title.append(...heading.childNodes);
    heading.replaceWith(title);
  }
  const header = section.querySelector('.selection-heading');
  if (pieces.length === 1 && header && (family === 'hardware' || (family === 'materials' && !['q', 'family', 'transparency', 'color'].some(key => new URLSearchParams(query).get(key))))) {
    sampleStudy(header, family === 'hardware');
    if (family === 'hardware') showHardwareExamples(section);
  }
  if (section.matches('.resource-detail')) separateBrief(section);
  if (section.matches('.resource-request')) commissionImage(section);
  for (const directory of section.querySelectorAll('.catalog-directory')) familyDirectory(directory);
}
