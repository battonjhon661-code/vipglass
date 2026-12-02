const section = document.querySelector('.vg-material-choices');

document.querySelector('[data-mobile-search]')?.addEventListener('click', () => {
  document.querySelector('.find-trigger')?.click();
});

if (section) {
  const tabs = [...section.querySelectorAll('[data-material-tab]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const mobile = window.matchMedia('(max-width: 760px)');

  function select(index, focus = false) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].toggleAttribute('data-mobile-active', selected);
      panels[i].inert = mobile.matches && !selected;
      if (mobile.matches) {
        panels[i].setAttribute('role', 'tabpanel');
        panels[i].setAttribute('aria-labelledby', tab.id);
      } else {
        panels[i].removeAttribute('role');
        panels[i].setAttribute('aria-labelledby', panels[i].querySelector('h2').id);
      }
    });
    if (focus) tabs[index].focus();
  }

  function sync() {
    section.toggleAttribute('data-mobile-tabs-ready', mobile.matches);
    select(Math.max(0, tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true')));
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!step && event.key !== 'Home' && event.key !== 'End') return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + step + tabs.length) % tabs.length;
      select(next, true);
    });
  });
  mobile.addEventListener('change', sync);
  sync();
}
