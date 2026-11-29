import {enhanceFeatures} from './features.mjs?v=blue-actions-1';
import {enhanceSpecification} from './specification.mjs?v=blue-actions-1';
import {enhanceFamilies} from './families.mjs?v=blue-actions-1';
import {enhanceChoices} from './choices.mjs?v=blue-actions-1';
import {enhanceCatalogGrid} from './catalog-grid.mjs?v=blue-actions-1';
import {enhanceStudioSections} from './studio-sections.mjs?v=blue-actions-1';
import {addCategoryContact} from './category-actions.mjs?v=blue-actions-1';
import {enhanceVariantSpread} from './variant-spread.mjs?v=blue-actions-1';

export function enhanceStorefront(main, route) {
  main.dataset.section = route.parts[0] || '';
  enhanceFamilies(main, route);
  enhanceChoices(main, route);
  enhanceCatalogGrid(main, route);
  enhanceStudioSections(main, route);
  addCategoryContact(main);
  enhanceVariantSpread(main);
}

function styleProject(main) {
  const intro = main.querySelector('.page-intro');
  const summary = main.querySelector('.project-summary');
  if (!intro || !summary) return;
  intro.querySelector('h1').textContent = 'Мой проект';
  intro.querySelector('p').textContent = 'Сохраните изделия, укажите размеры и приложите чертежи. Готовое задание можно скачать и обсудить с мастерской.';
  const count = main.querySelectorAll('.project-item').length;
  intro.querySelector('.eyebrow').textContent = 'Изделий в подборке · ' + count;
  if (!count) {
    const empty = main.querySelector('.project-empty');
    empty.querySelector('h3').textContent = 'Что изготовим для вас?';
    empty.querySelector('p').textContent = 'Подберите изделие в разделе «Продукция» или пришлите своё задание на обработку стекла.';
  }
  for (const heading of main.querySelectorAll('.project-empty > h3,.project-summary > h3,.project-item-head > h3')) {
    const title = document.createElement('h2');
    title.append(...heading.childNodes);
    heading.replaceWith(title);
  }
  const note = summary.querySelector('.form-note');
  const input = summary.querySelector('#project-files');
  if (input) {
    const picker = document.createElement('label');
    picker.className = 'atelier-file-picker';
    picker.htmlFor = input.id;
    picker.append('Прикрепить файлы');
    input.before(picker);
    picker.append(input);
  }
  note.textContent = 'После обновления страницы вложения нужно приложить снова. Скачайте архив и отправьте его в мастерскую через Telegram.';
  const contact = document.createElement('a');
  contact.href = 'https://t.me/VGRUSTA';
  contact.className = 'atelier-chat';
  contact.target = '_blank';
  contact.rel = 'noopener';
  contact.textContent = 'Написать в мастерскую';
  note.after(contact);
}

export function stylePage(main, route) {
  const section = route.parts[0] || '';
  main.dataset.section = section;
  if (section === 'project') styleProject(main);
  enhanceFeatures(main);
  enhanceSpecification(main);
  enhanceStorefront(main, route);
  const shortcuts = document.querySelectorAll('.vg-nav-shortcuts a, .vg-nav-project');
  for (const link of shortcuts) {
    if (link.pathname === route.path && !link.hash) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const footer = document.querySelector('.vg-footer-sign');
  if (footer && !footer.querySelector('.atelier-chat')) {
    const link = document.createElement('a');
    link.className = 'atelier-chat';
    link.textContent = 'Написать в мастерскую';
    link.href = 'https://t.me/VGRUSTA';
    link.target = '_blank';
    link.rel = 'noopener';
    footer.append(link);
  }
}

document.addEventListener('keydown', event => {
  const dialog = event.target.closest?.('dialog[open]');
  if (dialog && event.key === 'Escape') {
    event.preventDefault();
    dialog.close();
  }
});
