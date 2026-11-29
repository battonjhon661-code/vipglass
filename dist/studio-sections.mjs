function scrollLink(label, path, target) {
  const link = document.createElement('a');
  link.href = path + '#' + target;
  link.dataset.scroll = target;
  link.className = 'studio-jump';
  link.textContent = label;
  return link;
}

function portfolio(main) {
  const header = main.querySelector('.portfolio-heading');
  const filters = main.querySelector('#portfolio-filter-form');
  const grid = main.querySelector('.portfolio-grid');
  if (!header || !filters || !grid || header.querySelector('.studio-portfolio-opening')) return;
  // Use the actual result and its destination, including after filtering.
  const card = grid.querySelector('a[href*="/portfolio/demo-open-shower"]') || grid.querySelector('a.portfolio-card');
  const photograph = card?.querySelector('img');
  if (!photograph || !card.querySelector('h3')) return;
  const copy = document.createElement('div');
  copy.className = 'studio-portfolio-opening';
  copy.append(header.querySelector('h1'),header.querySelector('p'),scrollLink('Выбрать по изделию','/portfolio',filters.id));
  const featured = document.createElement('a');
  featured.className = 'studio-photo-link';
  featured.href = card.getAttribute('href');
  const image = photograph.cloneNode(false);
  image.loading = 'eager';
  const caption = document.createElement('span');
  caption.textContent = card.querySelector('h3').textContent.trim();
  featured.append(image,caption);
  header.replaceChildren(copy,featured);
  for (const oldTitle of grid.querySelectorAll('.portfolio-card h3')) {
    const title = document.createElement('h2');
    title.className = 'studio-project-title';
    title.append(...oldTitle.childNodes);
    oldTitle.replaceWith(title);
  }
  main.dataset.studioOpening = 'portfolio';
}

function journal(main) {
  const section = main.querySelector('.journal-page');
  const header = section?.querySelector('.journal-heading');
  const feature = section?.querySelector('.journal-feature');
  const copy = feature?.querySelector('.journal-feature-copy');
  if (!header || !copy) return;
  const heading = header.querySelector('h1');
  if (!heading) return;
  const nav = section.querySelector('.journal-nav');
  const note = section.querySelector('.journal-demo-note');
  copy.querySelector('.eyebrow')?.remove();
  copy.prepend(heading);
  header.remove();
  if (nav) feature.after(nav);
  if (note) (nav || feature).after(note);
  main.dataset.studioOpening = 'journal';
}

function resources(main, name) {
  const header = main.querySelector('.selection-heading:has(.spec-study)');
  const filter = main.querySelector('#materials-filter-form');
  if (header) {
    const copy = header.querySelector('.spec-hero-copy');
    if (copy && !copy.querySelector('.studio-jump')) {
      const next = filter || header.parentElement.querySelector('.choice-grid');
      if (next) {
        if (!next.id) next.id = 'hardware-uses';
        copy.append(scrollLink(name === 'hardware' ? 'Выбрать по изделию' : 'Подобрать стекло','/'+name,next.id));
      }
    }
    main.dataset.studioOpening = 'samples';
  }
  if (name === 'production') {
    const cover = main.querySelector('.manufacturing-hero');
    if (!cover) return;
    cover.querySelector('.eyebrow')?.remove();
    cover.querySelector('h1').textContent = 'Обработка стекла';
    const jump = cover.querySelector('[data-scroll]');
    if (jump) jump.setAttribute('href','/production#'+jump.dataset.scroll);
    const intro = cover.querySelector('p:not(.eyebrow)');
    if (intro) intro.textContent = 'Режем стекло по чертежу, полируем кромку и делаем вырезы под фурнитуру. Выберите операцию для вашей детали.';
    main.dataset.studioOpening = 'production';
  }
}

export function enhanceStudioSections(main, route) {
  delete main.dataset.studioOpening;
  if (route.parts.length !== 1) return;
  const name = route.parts[0];
  if (name === 'portfolio') portfolio(main);
  else if (name === 'journal') journal(main);
  else if (['production','hardware','materials'].includes(name)) resources(main,name);
}
