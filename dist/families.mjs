const rooms = {
  catalog: {
    title: 'Продукция', description: 'Стекло и зеркала по вашим размерам. Выберите изделие для своего интерьера.',
    action: 'Выбрать изделие', heading: 'Категории изделий', image: 'atelier-interior',
    alt: 'Зеркало, рифлёная перегородка и стеклянное ограждение в гостиной', detail: 'Перегородки', link: '/catalog/partitions'
  },
  mirrors: {
    title: 'Зеркала на заказ', description: 'Для ванной, прихожей или целой стены. Подберём форму, раму и свет под ваш интерьер.',
    action: 'Выбрать зеркало', heading: 'Какое зеркало вам нужно?', alt: 'Большое круглое зеркало в тонкой раме над каменной раковиной',
    detail: 'Зеркала в раме', link: '/catalog/mirrors/framed'
  },
  showers: {
    title: 'Душевые из стекла', description: 'Открытый вход, дверь в нише или угловая кабина. Подберём стекло и открывание под вашу ванную.',
    action: 'Выбрать душевую', heading: 'Выберите планировку', alt: 'Прозрачный душевой экран в ванной с каменной отделкой',
    image: 'detail-room', heroAlt: 'Угловая душевая с распашной стеклянной дверью рядом с панорамным окном',
    detail: 'Угловая душевая', link: '/catalog/showers/showers-corner'
  },
  partitions: {
    title: 'Стеклянные перегородки', description: 'Разделите гостиную, кабинет или спальню. Выберите прозрачное стекло для света или фактурное для уединения.',
    action: 'Выбрать конструкцию', heading: 'Системы перегородок', alt: 'Остеклённая перегородка между гостиной и кабинетом',
    detail: 'Цельностеклянные', link: '/catalog/partitions/all-glass'
  },
  doors: {
    title: 'Стеклянные двери', description: 'Распашное полотно для свободного проёма или раздвижное вдоль стены. Изготовим по вашим размерам.',
    action: 'Выбрать дверь', heading: 'Способ открывания', alt: 'Распашная стеклянная дверь в светлом интерьере',
    detail: 'Распашные двери', link: '/catalog/doors/doors-swing'
  },
  stairs: {
    title: 'Лестницы и ограждения', description: 'Соберите лестницу целиком или дополните готовый марш стеклянными ступенями и ограждением.',
    action: 'Выбрать решение', heading: 'Что нужно для лестницы?', alt: 'Стеклянное ограждение вдоль лестничного марша',
    detail: 'Ограждения', link: '/catalog/stairs/stairs-railings'
  },
  canopies: {
    title: 'Козырьки и навесы', description: 'Прозрачная защита над входом или террасой. Выберите крепление на тягах или в пристенном профиле.',
    action: 'Выбрать крепление', heading: 'Способ крепления', alt: 'Прозрачный стеклянный козырёк у фасада здания',
    detail: 'Козырьки в профиле', link: '/catalog/canopies/canopies-profile'
  }
};

function item(doc, tag, className, label) {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (label) node.textContent = label;
  return node;
}

function anchor(doc, className, label, href) {
  const a = item(doc, 'a', className, label);
  a.setAttribute('href', href);
  return a;
}

function arrow(doc, glyph) {
  const icon = item(doc, 'span', 'ff-icon', glyph);
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}

function makeHero(doc, key, config) {
  const hero = item(doc, 'header', 'ff-hero');
  const copy = item(doc, 'div', 'ff-copy');
  const home = key === 'catalog';
  const back = anchor(doc, 'ff-back', home ? 'Главная' : 'Продукция', home ? '/' : '/catalog');
  const actions = item(doc, 'div', 'ff-actions');
  const path = home ? '/catalog' : '/catalog/' + key;
  const choose = anchor(doc, 'ff-choose', config.action, path + '#family-options');
  choose.dataset.scroll = 'family-options';
  const contact = anchor(doc, 'ff-contact', 'Написать в Telegram', 'https://t.me/VGRUSTA');
  actions.append(choose, contact);
  copy.append(back, item(doc, 'h1', null, config.title), item(doc, 'p', null, config.description), actions);
  const figure = item(doc, 'div', 'ff-scene');
  const image = doc.createElement('img');
  image.setAttribute('src', '/atelier-media/' + (config.image || 'catalog-' + key) + '.webp');
  image.setAttribute('alt', config.heroAlt || config.alt);
  image.setAttribute('width', home ? '1774' : '1254');
  image.setAttribute('height', home ? '887' : '1254');
  image.setAttribute('fetchpriority', 'high');
  const photoLink = anchor(doc, 'ff-scene-link', config.detail, config.link);
  figure.append(image, photoLink);
  hero.append(copy, figure);
  return hero;
}

function prepareCards(page, key) {
  const doc = page.ownerDocument;
  const rootGrid = key === 'catalog' && page.querySelector(':scope > .choice-grid');
  if (rootGrid) {
    rootGrid.classList.remove('choice-grid');
    rootGrid.classList.add('ff-root-gallery');
    for (const a of rootGrid.querySelectorAll('[data-choice-path]')) {
      const family = a.getAttribute('data-choice-path').split('/').pop();
      const image = a.querySelector('img');
      if (rooms[family] && image) {
        image.removeAttribute('srcset');
        image.removeAttribute('sizes');
        image.setAttribute('src', '/atelier-media/catalog-' + family + '.webp');
        image.setAttribute('alt', rooms[family].alt);
      }
    }
  }
  for (const section of page.querySelectorAll('.directory-group')) {
    const variants = section.querySelector('.directory-subtypes');
    if (!variants || variants.children.length === 0) continue;
    const details = item(doc, 'details', 'ff-varieties');
    const summary = item(doc, 'summary', null, 'Варианты исполнения');
    summary.append(item(doc, 'span', 'ff-quantity', String(variants.children.length)), arrow(doc, '+'));
    variants.before(details);
    details.append(summary, variants);
  }
  for (const img of page.querySelectorAll('img')) {
    img.setAttribute('loading', 'lazy');
    img.removeAttribute('fetchpriority');
  }
}

function prepareFilter(page, heading) {
  const sidebar = page.querySelector('.shower-catalog-sidebar, .partition-find');
  if (!sidebar) return;
  const doc = page.ownerDocument;
  const form = sidebar.querySelector('form');
  if (!form) return;
  const details = item(doc, 'details', 'ff-filter');
  const summary = item(doc, 'summary', null, 'Подбор по параметрам');
  summary.append(arrow(doc, '+'));
  details.append(summary, form, ...sidebar.querySelectorAll(':scope > .form-note'));
  sidebar.remove();
  heading.after(details);
}

function prepareResults(main, page, key) {
  const doc = main.ownerDocument;
  const header = page.querySelector(':scope > .selection-heading');
  if (!header || header.classList.contains('ff-results-heading')) return;
  const shower = key === 'showers';
  header.classList.add('ff-results-heading');
  header.querySelector('h1').textContent = shower ? 'Подбор душевой' : 'Подбор перегородки';
  header.querySelector('.eyebrow')?.remove();
  const toolbar = page.querySelector(':scope > .selection-toolbar');
  const previous = toolbar?.querySelector('.selection-back') ||
    anchor(doc, 'selection-back', 'Все перегородки', '/catalog/partitions');
  header.prepend(previous);
  const map = toolbar?.querySelector('.selection-map');
  toolbar?.remove();
  main.querySelector(':scope > .breadcrumbs')?.remove();
  const footer = item(doc, 'section', 'ff-results-nav');
  const familyNav = main.querySelector(':scope > .catalog-direction-nav');
  const systems = page.querySelector(':scope > .partition-system-nav');
  if (systems) footer.append(systems);
  if (familyNav) footer.append(familyNav);
  if (map) footer.append(map);
  if (footer.children.length) page.append(footer);
}

export function enhanceFamilies(main, route) {
  delete main.dataset.vgFamily;
  delete main.dataset.vgFamilyResults;
  const parts = route.parts || [];
  if (parts[0] !== 'catalog' || parts.length > 2) return;
  const key = parts[1] || 'catalog';
  if (!Object.hasOwn(rooms, key)) return;
  const page = main.querySelector('.selection-page');
  if (!page) return;
  if (page.matches('.shower-results, .partition-results') || page.querySelector('.partition-results-grid, .shower-result-grid')) {
    main.dataset.vgFamilyResults = key;
    prepareResults(main, page, key);
    return;
  }
  main.dataset.vgFamily = key;
  if (main.querySelector('.ff-hero')) return;
  const doc = main.ownerDocument;
  const config = rooms[key];
  const hero = makeHero(doc, key, config);
  main.prepend(hero);
  main.querySelector(':scope > .breadcrumbs')?.remove();
  const toolbar = page.querySelector(':scope > .selection-toolbar');
  const map = toolbar?.querySelector('.selection-map');
  toolbar?.remove();
  const heading = item(doc, 'h2', 'ff-section-title', config.heading);
  heading.id = 'family-options';
  heading.tabIndex = -1;
  const oldHeading = page.querySelector(':scope > .selection-heading');
  if (oldHeading) oldHeading.replaceWith(heading);
  else page.prepend(heading);
  prepareFilter(page, heading);
  prepareCards(page, key);
  const nav = main.querySelector(':scope > .catalog-direction-nav');
  if (nav) {
    nav.className = 'ff-family-links';
    if (key !== 'catalog') nav.querySelector('[aria-current]')?.remove();
    const other = item(doc, 'section', 'ff-other');
    if (key !== 'catalog') other.append(item(doc, 'h2', null, 'Другие изделия'), nav);
    else nav.remove();
    if (map) other.append(map);
    if (other.children.length) page.append(other);
  }
}
