const features = new Set(['portfolio','journal','stories','reels','location','projects-map','approach','structure']);
const sectionHeadings = {
  '/portfolio': ['Портфолио','Выберите тип изделия, оттенок или конструкцию, чтобы увидеть решение в интерьере.'],
  '/journal': ['Журнал','Как выбрать стекло, подготовить чертёж и продумать детали интерьера.'],
  '/journal/useful': ['Полезное','Материалы, планировки и подготовка к заказу.'],
  '/journal/news': ['Новости',null],
  '/stories': ['Истории','Короткие наблюдения о стекле, свете и отделке.'],
  '/stories/archive': ['Архив историй',null],
  '/stories/highlights': ['Подборки историй',null],
  '/reels': ['Видео о стекле','Короткие ролики о материале и обработке.'],
  '/projects-map': ['Карта проектов','Выберите метку на схеме или проект из списка.'],
  '/structure': ['Структура продукции','Откройте раздел, чтобы перейти к изделию, материалу или услуге.'],
  '/approach': ['Как устроен заказ','Начните с фотографии помещения, плана или эскиза. По ним мы обсудим конструкцию, материал и крепления.'],
};

function pairArticleCover(root) {
  const header = root.querySelector('.journal-article-heading');
  const photo = root.querySelector('.journal-article-cover');
  if (!header || !photo || header.closest('.vg-article-opening')) return;
  const opening = document.createElement('div');
  opening.className = 'vg-article-opening';
  header.before(opening);
  opening.append(header,photo);
}

function indexBranches(root) {
  for (const li of root.querySelectorAll('.map-category > .visible-tree > li')) {
    const link = li.querySelector(':scope > a');
    const tree = li.querySelector(':scope > ul');
    if (!link || !tree) continue;
    const details = document.createElement('details');
    const toggler = document.createElement('summary');
    const name = link.textContent.trim();
    toggler.textContent = name;
    link.textContent = 'Открыть раздел';
    link.setAttribute('aria-label','Открыть раздел «'+name+'»');
    details.className = 'vg-tree-branch';
    details.append(toggler,link,tree);
    li.append(details);
  }
}

function addWorkshopPhoto(root, heading) {
  if (!heading || root.querySelector('.vg-process-photo')) return;
  const figure = document.createElement('figure');
  figure.className = 'vg-process-photo';
  const img = new Image(1254,1254);
  img.alt = 'Обработка стекла на рабочем столе';
  img.src = '/assets/production/production-workbench.webp';
  img.decoding = 'async';
  const caption = document.createElement('figcaption');
  caption.textContent = 'Обработка стекла · визуализация';
  figure.append(img,caption);
  heading.append(figure);
}

export function enhanceFeatures(main) {
  if (!main) return;
  const path = (location.hash.startsWith('#/') ? location.hash.slice(1) : location.pathname)
    .split('?')[0].replace(/\/+$/,'');
  const section = path.split('/')[1];
  if (!features.has(section)) {
    delete main.dataset.vgFeature;
    return;
  }
  main.dataset.vgFeature = section;
  const heading = main.querySelector('.portfolio-heading,.journal-heading,.selection-heading,.page-intro');
  const copy = sectionHeadings[path];
  if (heading && copy) {
    const title = heading.querySelector('h1');
    const intro = heading.querySelector(':scope > p');
    if (title && title.textContent !== copy[0]) title.textContent = copy[0];
    if (intro && copy[1] && intro.textContent !== copy[1]) intro.textContent = copy[1];
  }
  if (section === 'journal') pairArticleCover(main);
  if (section === 'structure') indexBranches(main);
  if (section === 'approach') addWorkshopPhoto(main,heading);
  if (section === 'portfolio') {
    const nav = main.querySelector('.portfolio-page > .content-nav');
    if (nav && nav.nextElementSibling) nav.parentElement.append(nav);
  }
}
