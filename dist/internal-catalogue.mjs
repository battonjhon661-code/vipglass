import {renderMirrorGallery} from './catalog-gallery.mjs?v=gallery-1';
import {rootById} from './catalog-tree.mjs?v=blue-actions-1';
import {mediaForNode} from './catalog-media.mjs?v=blue-actions-1';

// These are presentation labels only. Branches, their order and destinations
// always come from the canonical catalogue tree.
const families = {
  catalog: {
    title: 'Продукция', short: 'Продукция', question: 'Что изготовим для вас?',
    more: 'Другие изделия',
    intro: 'Начните с изделия. Затем подберём конструкцию и детали.',
    hint: 'Дальше выберем конструкцию и исполнение'
  },
  mirrors: {
    title: 'Зеркала на заказ', short: 'Зеркала', question: 'Какое зеркало вам нужно?',
    more: 'Или начните с другой идеи',
    intro: 'Сначала — характер зеркала. Затем — детали исполнения.',
    hint: 'Дальше выберем исполнение и форму'
  },
  showers: {
    title: 'Душевые из стекла', short: 'Душевые', question: 'Выберите планировку',
    more: 'Другие решения для душевой',
    intro: 'Сначала — планировка. Затем — стекло, открывание и крепления.',
    hint: 'Дальше выберем конструкцию и стекло'
  },
  partitions: {
    title: 'Стеклянные перегородки', short: 'Перегородки', question: 'Выберите систему',
    more: 'Стекло с дополнительными возможностями',
    intro: 'Сначала — система. Затем — открывание, стекло и детали.',
    hint: 'Дальше выберем пространство и открывание'
  },
  doors: {
    title: 'Стеклянные двери', short: 'Двери', question: 'Как будет открываться дверь?',
    more: 'Другие изделия',
    intro: 'Сначала — открывание. Затем — створки, стекло и отделка.',
    hint: 'Дальше выберем количество створок'
  },
  stairs: {
    title: 'Лестницы и ограждения', short: 'Лестницы и ограждения', question: 'Что нужно для лестницы?',
    more: 'Другие изделия',
    intro: 'Сначала — конструкция. Затем — стекло, крепления и поручень.',
    hint: 'Дальше уточним место установки и исполнение'
  },
  canopies: {
    title: 'Козырьки и навесы', short: 'Козырьки и навесы', question: 'Выберите крепление',
    more: 'Другие изделия',
    intro: 'Сначала — крепление. Затем — форма и размеры стекла.',
    hint: 'Дальше выберем форму и расположение козырька'
  }
};

const conciseCopy = {
  '/catalog/mirrors': 'С подсветкой, в раме и без рамы.',
  '/catalog/showers': 'Открытые, распашные и раздвижные конструкции.',
  '/catalog/partitions': 'Цельностеклянные, каркасные, лофт и SMART.',
  '/catalog/mirrors/with-light': 'Контурная, фронтальная или комбинированная подсветка.',
  '/catalog/mirrors/framed': 'Металл, дерево и другие варианты обрамления.',
  '/catalog/mirrors/frameless': 'Чистая форма и аккуратно обработанная кромка.',
  '/catalog/showers/showers-open': 'Неподвижное стекло и свободный открытый вход.',
  '/catalog/showers/showers-sliding': 'Створки сдвигаются вдоль неподвижного стекла.',
  '/catalog/showers/showers-niche': 'Распашные или складные двери между стенами.',
  '/catalog/partitions/all-glass': 'Прозрачные плоскости с локальными креплениями.',
  '/catalog/partitions/framed': 'Один или два ряда стекла в профильной системе.',
  '/catalog/partitions/loft': 'Выразительная рама и стеклянное заполнение.',
  '/catalog/doors/doors-swing': 'Поворотное открывание одной или двух створок.',
  '/catalog/doors/doors-sliding': 'Одно или два полотна перемещаются вдоль проёма.',
  '/catalog/stairs/stairs-complete': 'Лестничная конструкция со стеклом и металлокаркасом.',
  '/catalog/stairs/stairs-railings': 'Для лестничного марша, второго света или террасы.',
  '/catalog/stairs/stairs-glass-steps': 'Отдельные стеклянные детали по вашему чертежу.',
  '/catalog/canopies/canopies-rods': 'Стеклянное покрытие с креплением к зданию на тягах.',
  '/catalog/canopies/canopies-profile': 'Крепление стекла к зданию в зажимном профиле.'
};

const choiceLabels = {
  '/catalog/mirrors/with-light': 'С подсветкой',
  '/catalog/mirrors/framed': 'В раме',
  '/catalog/mirrors/frameless': 'Без рамы'
};

const imageOverrides = {
  '/catalog/mirrors': {
    src: '/atelier-media/catalog-clouds-v1/mirrors.webp',
    thumbnail: '/atelier-media/catalog-clouds-v1/mirrors.webp',
    alt: 'Овальное зеркало в раме в интерьере с насыщенными синими оттенками',
    width: 768, height: 960
  },
  '/catalog/mirrors/with-light': {
    src: '/atelier-media/internal-mirror-backlit-green.webp',
    thumbnail: '/atelier-media/internal-mirror-backlit-green.webp',
    alt: 'Большое круглое зеркало с подсветкой в зелёном интерьере',
    width: 1509, height: 1042
  },
  '/catalog/mirrors/framed': {
    src: '/atelier-media/catalog-clouds-v1/mirrors.webp',
    thumbnail: '/atelier-media/catalog-clouds-v1/mirrors.webp',
    alt: 'Овальное зеркало в раме в интерьере с насыщенными синими оттенками',
    width: 768, height: 960
  }
};

const boundViews = new WeakSet();
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

function absoluteAsset(value) {
  return String(value || '').replace(/^\.\//, '/');
}

function media(node) {
  const asset = imageOverrides[node.path] || mediaForNode(node);
  return {
    src: absoluteAsset(asset.src), thumbnail: absoluteAsset(asset.thumbnail || asset.src),
    alt: asset.alt || node.title, width: asset.width || 1254, height: asset.height || 1254
  };
}

function catalogue(family) {
  const copy = families[family];
  const root = family === 'catalog'
    ? {path: '/catalog', children: [...rootById.values()]}
    : rootById.get(family);
  if (!copy || !root?.children.length) return null;
  const options = root.children.slice(0, 3);
  let remaining = root.children.slice(options.length);
  if (family === 'mirrors') {
    const order = ['panels', 'architecture', 'pivot', 'decorative', 'smart'];
    remaining = order.map(id => remaining.find(node => node.id === id)).filter(Boolean);
  }
  const related = remaining.length ? remaining : [...rootById.values()].filter(node => node.id !== family);
  return {family, copy, root, options, related, crossCategory: !remaining.length};
}

function imageMarkup(node, className, {hero = false, thumbnail = false} = {}) {
  const asset = media(node);
  const source = thumbnail ? asset.thumbnail : asset.src;
  return `<img class="${className}" src="${escape(source)}" alt="${thumbnail ? '' : escape(asset.alt)}" width="${asset.width}" height="${asset.height}" loading="${hero ? 'eager' : 'lazy'}" decoding="async"${hero ? ' fetchpriority="high"' : ''}>`;
}

function choiceMarkup(node, index, family) {
  const id = `vg-inner-choice-${family}-${index}`;
  const text = conciseCopy[node.path] || node.intro?.split(/(?<=[.!?])\s/)[0] || '';
  return `<label class="vg-inner-row${index === 0 ? ' vg-inner-row--selected' : ''}" for="${id}">
    <input class="vg-inner-radio" id="${id}" type="radio" name="vg-inner-choice-${family}" value="${escape(node.path)}"${index === 0 ? ' checked' : ''}>
    <span class="vg-inner-thumb">${imageMarkup(node, 'vg-inner-thumb-image', {thumbnail: true})}</span>
    <span class="vg-inner-option-copy"><span class="vg-inner-option-title">${escape(choiceLabels[node.path] || node.title)}</span><span class="vg-inner-option-description">${escape(text)}</span></span>
  </label>`;
}

function moreMarkup(data) {
  const cards = data.related.slice(0, 4);
  const links = data.related.slice(cards.length);
  const title = data.crossCategory ? 'Другие изделия' : data.copy.more;
  return `<section class="vg-inner-more${cards.length === 1 ? ' vg-inner-more--single' : ''}" aria-labelledby="vg-inner-more-${data.family}">
    <div class="vg-inner-more-heading"><h2 class="vg-inner-more-title" id="vg-inner-more-${data.family}">${escape(title)}</h2><a class="vg-inner-text-link" href="${data.root.path}#vg-inner-directory-${data.family}" data-scroll="vg-inner-directory-${data.family}">Все виды и исполнения</a></div>
    <nav class="vg-inner-more-grid" aria-label="${escape(title)}">
      ${cards.map(node => `<a class="vg-inner-card" href="${escape(node.path)}" data-choice-path="${escape(node.path)}"><span class="vg-inner-card-image">${imageMarkup(node, 'vg-inner-card-photo')}</span><span class="vg-inner-card-caption">${escape(data.crossCategory ? families[node.id]?.short || node.title : node.title)}</span></a>`).join('')}
    </nav>
    ${links.length ? `<nav class="vg-inner-more-links" aria-label="${data.crossCategory ? 'Ещё изделия' : 'Ещё виды в этом разделе'}">${links.map(node => `<a class="vg-inner-text-link" href="${escape(node.path)}" data-choice-path="${escape(node.path)}">${escape(data.crossCategory ? families[node.id]?.short || node.title : node.title)}</a>`).join('')}</nav>` : ''}
  </section>`;
}

/**
 * The same initial markup is used by Node's static-page synchronization and the
 * browser enhancer. This function has no document/window dependency.
 */
export function renderInternalCatalogue(family) {
  if (family === 'mirrors') return renderMirrorGallery();
  const data = catalogue(family);
  if (!data) return '';
  const {copy, options} = data;
  const first = options[0];
  const trail = family === 'catalog'
    ? '<span aria-current="page">Продукция</span>'
    : `<a href="/catalog">Продукция</a><span aria-hidden="true">/</span><span aria-current="page">${escape(copy.short)}</span>`;
  return `<div class="ff-hero vg-inner-catalogue" data-inner-family="${family}">
    <header class="vg-inner-heading">
      <nav class="vg-inner-breadcrumbs" aria-label="Хлебные крошки"><a href="/">Главная</a><span aria-hidden="true">/</span>${trail}</nav>
      <div class="vg-inner-heading-row"><h1 class="vg-inner-title">${escape(copy.title)}</h1><p class="vg-inner-intro">${escape(copy.intro)}</p></div>
    </header>
    <section class="vg-inner-showcase" aria-labelledby="family-options">
      <figure class="vg-inner-stage">
        <a class="vg-inner-stage-link" href="${escape(first.path)}" data-choice-path="${escape(first.path)}" aria-label="Смотреть варианты: ${escape(first.title)}">${imageMarkup(first, 'vg-inner-stage-image', {hero: true})}</a>
        <figcaption class="vg-inner-stage-caption" aria-live="polite" aria-atomic="true"><span data-inner-caption>${escape(first.title)}</span></figcaption>
      </figure>
      <div class="vg-inner-picker">
        <p class="vg-inner-eyebrow">Под ваш интерьер</p>
        <h2 class="vg-inner-picker-title" id="family-options" tabindex="-1">${escape(copy.question)}</h2>
        <fieldset class="vg-inner-chooser"><legend class="vg-inner-sr-only">${escape(copy.question)}</legend>${options.map((node, index) => choiceMarkup(node, index, family)).join('')}</fieldset>
        <a class="vg-inner-primary" href="${escape(first.path)}" data-choice-path="${escape(first.path)}">Смотреть варианты</a>
        <p class="vg-inner-hint">${escape(copy.hint)}</p>
      </div>
    </section>
    ${moreMarkup(data)}
    <aside class="vg-inner-support" aria-label="Помощь с выбором">
      <div class="vg-inner-support-copy"><h2>Нужна помощь с выбором?</h2><p>Подберём размеры и исполнение под ваше пространство.</p></div>
      <div class="vg-inner-support-actions"><a class="vg-inner-contact" href="https://t.me/VGRUSTA" target="_blank" rel="noopener">Обсудить мой проект</a><a class="vg-inner-support-secondary" href="${escape(data.root.path)}#vg-inner-directory-${family}" data-scroll="vg-inner-directory-${family}">Все варианты</a></div>
    </aside>
  </div>`;
}

const imageTransitions = new WeakMap();

function updateChoice(view, node, animate = false) {
  const asset = media(node);
  const image = view.querySelector('.vg-inner-stage-image');
  if (image) {
    let transition = imageTransitions.get(image);
    if (!transition) {
      transition = {revision: 0, overlay: null, timer: null};
      imageTransitions.set(image, transition);
    }
    const revision = ++transition.revision;
    if (transition.overlay) {
      if (Number(getComputedStyle(transition.overlay).opacity) >= .5) image.src = transition.overlay.src;
      transition.overlay.remove();
      transition.overlay = null;
      clearTimeout(transition.timer);
    }
    const setImage = () => {
      image.src = asset.src;
      image.alt = asset.alt;
      image.width = asset.width;
      image.height = asset.height;
    };
    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches || image.getAttribute('src') === asset.src) {
      setImage();
    } else {
      const next = new Image();
      next.src = asset.src;
      next.decode().catch(() => {}).then(() => {
        if (transition.revision !== revision || !image.isConnected) return;
        if (!next.naturalWidth) { setImage(); return; }
        const overlay = image.cloneNode(false);
        overlay.src = asset.src;
        overlay.alt = '';
        overlay.setAttribute('aria-hidden', 'true');
        overlay.classList.add('vg-inner-stage-image--incoming');
        image.after(overlay);
        transition.overlay = overlay;
        const finish = () => {
          if (transition.revision !== revision || transition.overlay !== overlay) return;
          setImage();
          overlay.remove();
          transition.overlay = null;
          clearTimeout(transition.timer);
        };
        overlay.addEventListener('transitionend', finish, {once: true});
        transition.timer = setTimeout(finish, 550);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (transition.revision === revision) overlay.classList.add('is-visible');
        }));
      });
    }
  }
  for (const link of view.querySelectorAll('.vg-inner-stage-link, .vg-inner-primary')) {
    link.setAttribute('href', node.path);
    link.setAttribute('data-choice-path', node.path);
    link.setAttribute('aria-label', 'Смотреть варианты: ' + node.title);
  }
  const caption = view.querySelector('[data-inner-caption]');
  if (caption) caption.textContent = node.title;
  for (const input of view.querySelectorAll('.vg-inner-radio')) {
    const selected = input.value === node.path;
    input.checked = selected;
    input.closest('.vg-inner-row')?.classList.toggle('vg-inner-row--selected', selected);
  }
}

function bindChooser(view, data) {
  if (boundViews.has(view)) return;
  boundViews.add(view);
  const byPath = new Map(data.options.map(node => [node.path, node]));
  const selected = view.querySelector('.vg-inner-radio:checked');
  updateChoice(view, byPath.get(selected?.value) || data.options[0]);
  view.addEventListener('change', event => {
    const input = event.target;
    if (!input?.matches?.('.vg-inner-radio') || !input.checked) return;
    const choice = byPath.get(input.value);
    if (choice) updateChoice(view, choice, true);
  });
  // Keep the native details and all original subtype links. This shortcut only
  // opens their wrapper; the site's existing data-scroll handler does the scroll.
  view.addEventListener('click', event => {
    const link = event.target.closest?.('[data-scroll]');
    if (!link || !view.contains(link)) return;
    const details = view.ownerDocument.getElementById(link.dataset.scroll);
    if (details?.classList.contains('vg-inner-directory')) details.open = true;
  });
}

function preserveDirectory(page, family) {
  const doc = page.ownerDocument;
  page.classList.add('vg-inner-content');
  page.querySelector(':scope > .ff-section-title')?.remove();
  page.querySelector(':scope > .ff-filter')?.classList.add('vg-inner-filter');
  page.querySelector(':scope > .ff-other > .selection-map')?.remove();
  if (page.querySelector(':scope > .vg-inner-directory')) return;
  const groups = [...page.querySelectorAll(':scope > .catalog-directory, :scope > .choice-grid, :scope > .ff-root-gallery, :scope > .shower-catalog-layout, :scope > .partition-entry-grid, :scope > .partition-directory')];
  if (!groups.length) return;
  const details = doc.createElement('details');
  details.className = 'vg-inner-directory';
  details.id = 'vg-inner-directory-' + family;
  const summary = doc.createElement('summary');
  summary.className = 'vg-inner-directory-summary';
  summary.textContent = 'Все виды и исполнения';
  const body = doc.createElement('div');
  body.className = 'vg-inner-directory-body';
  groups[0].before(details);
  details.append(summary, body);
  body.append(...groups);
}

/**
 * Call after stylePage(main, route). On SSR markup this only binds the chooser;
 * repeated calls retain the selected option and never duplicate markup/listeners.
 * No attributes/classes are set on the persistent #main: other SPA routes keep
 * their original layouts and query-based result pages retain their forms.
 */
export function enhanceInternalCatalogue(main) {
  if (!main?.querySelector) return null;
  const family = main.dataset.vgFamily;
  const data = catalogue(family);
  if (!data || main.hasAttribute('data-vg-family-results')) return null;
  const page = main.querySelector(':scope > .selection-page');
  if (!page || page.matches('.shower-results, .partition-results') || page.querySelector('.shower-result-grid, .partition-results-grid')) return null;
  const location = main.ownerDocument.defaultView?.location;
  if (['showers', 'partitions'].includes(family) && location?.pathname.replace(/\/$/, '') === data.root.path && new URLSearchParams(location.search).get('pick')) return null;
  let view = main.querySelector(':scope > .vg-inner-catalogue');
  if (!view) {
    const hero = main.querySelector(':scope > .ff-hero');
    if (!hero) return null;
    const template = main.ownerDocument.createElement('template');
    template.innerHTML = renderInternalCatalogue(family);
    view = template.content.firstElementChild;
    hero.replaceWith(view);
  }
  preserveDirectory(page, family);
  bindChooser(view, data);
  // An incoming link to an existing subtype anchor must still reveal its target.
  if (location?.hash) {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { id = ''; }
    const target = id && main.ownerDocument.getElementById(id);
    const details = target?.closest('.vg-inner-directory');
    if (details) details.open = true;
  }
  return view;
}
