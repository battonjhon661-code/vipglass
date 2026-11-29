const families = {
  mirrors: 'Зеркала', showers: 'Душевые', partitions: 'Перегородки', doors: 'Двери',
  stairs: 'Лестницы и ограждения', canopies: 'Козырьки и навесы'
};
const activeConfigurators = new WeakSet();

function node(parent, tag, className, value) {
  const el = parent.ownerDocument.createElement(tag);
  if (className) el.className = className;
  if (value) el.textContent = value;
  return el;
}

function jump(parent, label, target, secondary = false) {
  const link = node(parent, 'a', 'choice-action' + (secondary ? ' choice-action-secondary' : ''), label);
  const pagePath = parent.closest('[data-choice-pathname]')?.dataset.choicePathname || '';
  link.setAttribute('href', pagePath + '#' + target.id);
  link.dataset.scroll = target.id;
  return link;
}

function navigation(main, section, family) {
  const toolbar = section.querySelector(':scope > .selection-toolbar');
  const back = toolbar?.querySelector('.selection-back');
  const nav = node(section, 'div', 'choice-context');
  const familyLink = node(section, 'a', 'choice-family', families[family] || 'Продукция');
  familyLink.setAttribute('href', families[family] ? '/catalog/' + family : '/catalog');
  nav.append(familyLink);
  const menu = node(section, 'details', 'choice-context-menu');
  const summary = node(section, 'summary', '', 'Навигация');
  const panel = node(section, 'div', 'choice-context-panel');
  menu.append(summary, panel);
  if (toolbar) panel.append(toolbar);
  for (const other of main.querySelectorAll(':scope > .breadcrumbs,:scope > .catalog-direction-nav,:scope > .partition-system-nav')) panel.append(other);
  if (back) {
    const original = back.textContent.trim().replace(/^←\s*/, '');
    if (original) back.setAttribute('aria-label', 'Назад — ' + original);
  }
  if (panel.children.length) nav.append(menu);
  section.prepend(nav);
  return nav;
}

function addActions(heading, label, target, secondaryTarget) {
  if (!target) return;
  const actions = node(heading, 'div', 'choice-stage-actions');
  actions.append(jump(heading, label, target));
  if (secondaryTarget) actions.append(jump(heading, 'Указать размеры', secondaryTarget, true));
  heading.append(actions);
}

function branch(main, section, heading, family) {
  const choices = section.querySelector(':scope > .choice-grid,:scope > .catalog-directory,:scope > .partition-entry-grid');
  if (!choices) return;
  const first = choices.querySelector('.directory-group-heading,.choice-card,.partition-entry-card');
  const source = first?.querySelector('img');
  const stage = node(section, 'div', 'choice-stage choice-branch-stage');
  heading.before(stage);
  stage.append(heading);
  const paragraphs = [...heading.querySelectorAll(':scope > p')];
  paragraphs.filter(p => /^(Все (исполнения|виды|варианты)|Выберите исполнение, чтобы)/.test(p.textContent.trim())).forEach(p => p.hidden = true);
  const figure = node(section, 'figure', 'choice-branch-figure');
  const picture = source?.cloneNode(false) || node(section, 'img');
  if (!source) {
    picture.setAttribute('src', '/atelier-media/catalog-' + family + '.webp');
    picture.alt = families[family] || '';
  }
  picture.removeAttribute('class');
  picture.removeAttribute('style');
  picture.setAttribute('fetchpriority', 'high');
  picture.loading = 'eager';
  picture.sizes = '(max-width: 720px) 94vw, 52vw';
  figure.append(picture);
  const name = first?.querySelector('h2,h3')?.textContent.trim();
  if (first && name) {
    const caption = node(section, 'figcaption');
    const link = node(section, 'a', '', name);
    link.setAttribute('href', first.getAttribute('href').replace(/^#\//, '/'));
    caption.append(link);
    figure.append(caption);
  }
  stage.append(figure);
  const label = node(section, 'h2', 'choice-section-title', family === 'showers' || choices.matches('.partition-entry-grid') ? 'Варианты конструкции' : 'Варианты исполнения');
  label.id = 'choice-options';
  choices.before(label);
  addActions(heading, 'Посмотреть варианты', label);
}

function leaf(section) {
  const layout = section.querySelector(':scope > .leaf-layout');
  const copy = layout?.querySelector('.leaf-details');
  const form = copy?.querySelector('.config-form');
  if (!copy || !form) return;
  const config = node(section, 'section', 'choice-config');
  const title = node(section, 'h2', 'choice-section-title', 'Размеры и комплектация');
  title.id = 'choice-order';
  layout.after(config);
  const note = copy.querySelector(':scope > p.form-note');
  config.append(title, form);
  if (note) config.append(note);
  const specifications = copy.querySelector('.selected-specs');
  if (specifications) {
    const fold = node(section, 'details', 'choice-spec-sheet');
    const label = node(section, 'summary', '', 'Характеристики');
    specifications.before(fold);
    fold.append(label, specifications);
    const illustrationNote = layout.querySelector('.product-gallery > p');
    if (illustrationNote) fold.append(illustrationNote);
  }
  addActions(copy, 'Указать размеры', title);
}

function straight(section, heading) {
  const original = section.querySelector(':scope > .straight-hero');
  const visual = original?.querySelector('.straight-hero-visual');
  if (!visual) return;
  const stage = node(section, 'div', 'choice-stage choice-model-stage');
  heading.before(stage);
  stage.append(heading, visual);
  const glass = section.querySelector('#straight-glass-title');
  const order = section.querySelector('#straight-order-title');
  addActions(heading, 'Подобрать стекло', glass, order);
  const nav = section.querySelector(':scope > .straight-page-nav');
  const materials = section.querySelector(':scope > .straight-materials-catalog');
  if (nav) stage.after(nav);
  if (materials) original.after(materials);
  const summary = original.querySelector('.straight-selected-summary');
  const caption = visual.querySelector(':scope > figcaption');
  const materialLink = visual.querySelector(':scope > .straight-material-link');
  if (summary && caption) {
    const details = node(section, 'details', 'choice-spec-sheet choice-photo-notes');
    const label = node(section, 'summary', '', 'О выбранном образце');
    const text = node(section, 'div', 'choice-photo-caption');
    text.append(...caption.childNodes);
    caption.remove();
    details.append(label, text);
    if (materialLink) details.append(materialLink);
    summary.append(details);
    const reference = visual.querySelector('.shower-reference-visual');
    const geometryButton = reference?.querySelector('button');
    const selectedImage = visual.querySelector(':scope > .straight-image-button');
    if (geometryButton && selectedImage) {
      visual.prepend(geometryButton);
      const geometryCaption = reference.querySelector('p');
      if (geometryCaption) details.append(geometryCaption);
      reference.remove();
      const combination = summary.querySelector('.straight-combination-name');
      if (combination) combination.after(selectedImage);
      else summary.prepend(selectedImage);
    }
  }
}

function variant(section, heading) {
  const layout = section.querySelector(':scope > .shower-variant-layout');
  const visual = layout?.querySelector('.shower-variant-reference figure');
  const options = layout?.querySelector('.shower-variant-choices');
  if (!visual || !options) return;
  const stage = node(section, 'div', 'choice-stage choice-variant-stage');
  heading.before(stage);
  stage.append(heading, visual);
  if (!options.id) options.id = 'choice-options';
  addActions(heading, 'К выбору оформления', options);
  const steps = section.querySelector(':scope > .shower-appearance-steps');
  if (steps) stage.after(steps);
}

function anchorPaths(section, pathname) {
  section.dataset.choicePathname = pathname;
  for (const link of section.querySelectorAll('a[data-scroll]')) {
    link.setAttribute('href', pathname + '#' + link.dataset.scroll);
  }
}

function watchConfiguration(section) {
  const browser = section.ownerDocument.defaultView;
  if (!browser || !section.hasAttribute('data-straight-page') || activeConfigurators.has(section)) return;
  activeConfigurators.add(section);
  // Choosing glass updates the route and the existing form in place.
  new browser.MutationObserver(() => {
    anchorPaths(section, section.dataset.straightPath + browser.location.search);
  }).observe(section, { attributes: true, attributeFilter: ['data-straight-path'] });
}

export function enhanceChoices(main, route) {
  delete main.dataset.vgChoice;
  const parts = route.parts;
  if (!((parts[0] === 'catalog' && parts.length > 2) || (parts[0] === 'solution' && parts[1]))) return;
  const section = main.querySelector(':scope > .selection-page');
  if (!section?.querySelector('h1')) return;
  main.dataset.vgChoice = '';
  watchConfiguration(section);
  const heading = section.querySelector(':scope > .selection-heading');
  if (section.dataset.choiceLayout) {
    if (section.dataset.choiceLayout === 'branch' && heading && !section.querySelector(':scope > .choice-stage')) {
      branch(main, section, heading, parts[1]);
    }
    return;
  }
  const kind = section.matches('.straight-screen') ? 'straight' : section.matches('.shower-variant-page') ? 'variant' : section.querySelector(':scope > .leaf-layout') ? 'leaf' : 'branch';
  section.dataset.choiceLayout = kind;
  const query = route.params?.toString();
  section.dataset.choicePathname = route.path + (query ? '?' + query : '');
  const canonical = section.querySelector('form[data-node]')?.dataset.node;
  const family = parts[0] === 'catalog' ? parts[1] : (canonical?.split('/')[2] || '');
  navigation(main, section, family);
  if (kind === 'leaf') leaf(section);
  else if (kind === 'straight' && heading) straight(section, heading);
  else if (kind === 'variant' && heading) variant(section, heading);
  else if (heading) branch(main, section, heading, family);
  anchorPaths(section, section.dataset.choicePathname);
}
