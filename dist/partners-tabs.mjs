const section = document.querySelector('#partners.vg-partners');

if (section) {
  const entries = {
    design: {
      title: 'Сохраним детали вашего замысла',
      description: 'Подберём стекло, оттенок, кромку и крепления под проект клиента.',
      benefits: ['Образцы материалов', 'Чертежи и узлы', 'Согласование деталей'],
      action: 'Обсудить проект клиента',
      message: 'Здравствуйте! Хочу обсудить стекло и зеркала для проекта клиента.'
    },
    architects: {
      title: 'Стекло в архитектуре проекта',
      description: 'Проработаем стеклянные плоскости, стыки, профили и крепления вместе с геометрией пространства.',
      benefits: ['Узлы примыканий', 'Выбор материала', 'Схемы монтажа'],
      action: 'Обсудить архитектурный проект',
      message: 'Здравствуйте! Хочу обсудить стеклянные конструкции для архитектурного проекта.'
    },
    contractors: {
      title: 'Согласуем исполнение до монтажа',
      description: 'Проверим размеры, проёмы и основания, чтобы изготовление и установка шли по согласованному плану.',
      benefits: ['Замеры на объекте', 'Комплектация', 'График поставки'],
      action: 'Согласовать проект',
      message: 'Здравствуйте! Я подрядчик, хочу согласовать изготовление и монтаж стеклянных изделий.'
    },
    builders: {
      title: 'Решения под этапы стройки',
      description: 'Уточним требования к проёмам и основаниям, крепления, доставку и очерёдность работ.',
      benefits: ['Подготовка проёмов', 'Точки крепления', 'Монтаж на объекте'],
      action: 'Обсудить объект',
      message: 'Здравствуйте! Я строитель, хочу обсудить стеклянные изделия и подготовку объекта.'
    }
  };
  const tabs = [...section.querySelectorAll('[data-partner-tab]')];
  const panel = section.querySelector('#partners-panel');
  const heading = panel.querySelector('.vg-partners__panel-title');
  const description = panel.querySelector('.vg-partners__description');
  const benefits = panel.querySelector('.vg-partners__benefits');
  const action = panel.querySelector('.vg-partners__cta');

  function choose(tab, focus = false) {
    const entry = entries[tab.dataset.partnerTab];
    if (!entry || tab.getAttribute('aria-selected') === 'true') return;
    for (const item of tabs) {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby', tab.id);
    heading.textContent = entry.title;
    description.textContent = entry.description;
    benefits.replaceChildren(...entry.benefits.map(label => {
      const item = document.createElement('li');
      item.textContent = label;
      return item;
    }));
    action.textContent = entry.action;
    action.href = 'https://t.me/VGRUSTA?text=' + encodeURIComponent(entry.message);
    if (focus) tab.focus();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      panel.animate([{opacity: .65, transform: 'translateY(4px)'}, {opacity: 1, transform: 'translateY(0)'}], {duration: 220, easing: 'ease-out'});
    }
  }

  for (const tab of tabs) tab.addEventListener('click', () => choose(tab));
  section.querySelector('.vg-partners__tabs').addEventListener('keydown', event => {
    const index = tabs.indexOf(document.activeElement);
    if (index < 0) return;
    const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length
      : event.key === 'ArrowLeft' ? (index - 1 + tabs.length) % tabs.length
      : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
    if (next < 0) return;
    event.preventDefault();
    choose(tabs[next], true);
  });
}
