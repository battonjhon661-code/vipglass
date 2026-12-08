const art = '/atelier-media/gallery-v1/';
const interiors = '/assets/interiors/';
const mirrorRoot = '/catalog/mirrors';
const arrow = '<span class="vg-photo-gallery__arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M8 5h11v11"/></svg></span>';

const home = [
  ['mirrors', 'Зеркала', 'mirror-oval', 'mirrors'],
  ['showers', 'Душевые', 'shower', 'showers'],
  ['partitions', 'Перегородки', 'partition', 'partitions'],
  ['doors', 'Двери', 'doors', 'doors'],
  ['stairs', 'Лестницы и ограждения', 'stairs', 'stairs'],
  ['canopies', 'Козырьки и навесы', 'canopies', 'canopies'],
];

function tile({title, src, href, id = '', compact = false, primary = false, reveal = false, showArrow = false}) {
  const hasGeneratedArt = src.startsWith(art);
  return `<a class="vg-photo-gallery__tile${compact ? ' vg-photo-gallery__tile--small' : ''}" href="${href}"${id ? ` id="${id}"` : ''}${reveal ? ' data-home-reveal' : ''}>
  <img src="${src}" alt=""${hasGeneratedArt ? ' width="508" height="337"' : ''} ${primary ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async">
  <span class="vg-photo-gallery__label">${title}</span>${showArrow ? arrow : ''}
</a>`;
}

export function renderHomeGallery() {
  return `<section class="vg-photo-gallery vg-photo-gallery--home" id="catalogue" aria-labelledby="catalogue-title">
  <header class="vg-photo-gallery__heading" data-home-reveal>
    <h2 id="catalogue-title">Продукция.</h2>
    <p>Стекло и зеркала по вашим размерам</p>
  </header>
  <div class="vg-photo-gallery__grid">
${home.map(([id, title, image, path], i) => tile({title, src: art + image + '.webp', href: '/catalog/' + path, id: 'catalogue-' + id, compact: i >= 3, reveal: true})).join('\n')}
  </div>
</section>`;
}

const mirrorGroups = [
  ['light', 'С подсветкой', 'with-light', [
    ['Овальные', 'with-light/contour/rounded/oval', art + 'mirror-oval.webp'],
    ['Круглые', 'with-light/contour/rounded/round', art + 'mirror-round.webp'],
    ['Плавный контур', 'with-light/combined/soft-outline', art + 'mirror-shaped.webp'],
  ]],
  ['framed', 'В раме', 'framed', [
    ['В алюминиевой раме', 'framed/aluminium', interiors + 'mirror-aluminium-oval.webp'],
    ['В деревянной раме', 'framed/wood', interiors + 'mirror-wood-arch.webp'],
    ['В латунной раме', 'framed/brass', interiors + 'mirror-brass-round.webp'],
  ]],
  ['frameless', 'Без рамы', 'frameless', [
    ['Круглые', 'frameless/rounded/round', interiors + 'mirror-frameless-round.webp'],
    ['Прямоугольные', 'frameless/rectangular', interiors + 'mirror-frameless-rect.webp'],
    ['Свободной формы', 'frameless/free-outline', interiors + 'mirror-freeform.webp'],
  ]],
  ['panels', 'Панно', 'panels', [
    ['Геометрические', 'panels/geometric', interiors + 'mirror-panel-geometric.webp'],
    ['С фацетом', 'panels/bevel', interiors + 'mirror-panel-bevel.webp'],
    ['Тонированные', 'panels/coloured', interiors + 'mirror-decorative-bronze.webp'],
  ]],
];

export function renderMirrorGallery() {
  return `<section class="vg-photo-gallery vg-mirror-gallery vg-inner-catalogue" data-inner-family="mirrors" aria-labelledby="vg-mirror-title">
  <nav class="vg-mirror-gallery__breadcrumbs" aria-label="Хлебные крошки">
    <a href="/catalog">Продукция</a><span aria-hidden="true">/</span><span aria-current="page">Зеркала</span>
  </nav>
  <header class="vg-mirror-gallery__heading">
    <div><h1 id="vg-mirror-title">Зеркала на заказ</h1><p>По вашим размерам, с подсветкой или без</p></div>
    <a class="vg-mirror-gallery__try" href="/?room=mirror#room">Примерить зеркало</a>
  </header>
  <div class="vg-mirror-gallery__controls">
    <fieldset class="vg-mirror-gallery__filters">
      <legend class="vg-inner-sr-only">Вид зеркала</legend>
${mirrorGroups.map(([key, label], i) => `      <span class="vg-mirror-gallery__filter"><input type="radio" name="vg-mirror-type" id="vg-mirror-${key}" aria-controls="vg-mirror-panel-${key}"${i === 0 ? ' checked' : ''}><label for="vg-mirror-${key}">${label}</label></span>`).join('\n')}
    </fieldset>
${mirrorGroups.map(([key, label, directory, cards]) => `    <section class="vg-mirror-gallery__panel" id="vg-mirror-panel-${key}" data-vg-mirror-panel="${key}" aria-label="${label}">
      <div class="vg-photo-gallery__grid">
${cards.map(([title, path, src], i) => tile({title, src, href: mirrorRoot + '/' + path, primary: key === 'light' && i === 0, showArrow: true})).join('\n')}
      </div>
      <a class="vg-mirror-gallery__all" href="${mirrorRoot}/${directory}">Смотреть весь раздел «${label}»</a>
    </section>`).join('\n')}
  </div>
  <nav class="vg-inner-more-links" aria-label="Другие виды зеркал">
    <a class="vg-inner-text-link" href="${mirrorRoot}/smart">Smart и интерактивные</a>
    <a class="vg-inner-text-link" href="${mirrorRoot}/decorative">Декоративные</a>
    <a class="vg-inner-text-link" href="${mirrorRoot}/architecture">Архитектурные</a>
    <a class="vg-inner-text-link" href="${mirrorRoot}/pivot">Поворотные</a>
    <a class="vg-inner-text-link" href="#vg-inner-directory-mirrors" data-scroll="vg-inner-directory-mirrors">Все виды и исполнения</a>
  </nav>
</section>`;
}
