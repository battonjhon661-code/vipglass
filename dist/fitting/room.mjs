import {mountMirror} from './mirror/panel.mjs?v=blue-actions-1';
import {mountPartition} from './partition/panel.mjs?v=blue-actions-1';
import {mountShower} from './shower/panel.mjs?v=blue-actions-1';

const room = document.querySelector('#room[data-fitting]');
if (room) {
  const tabs = [...room.querySelectorAll('[role="tab"]')];
  const sections = {mirror: mountMirror, partition: mountPartition, shower: mountShower};
  const mounted = new Set();
  const catalogue = room.querySelector('[data-fitting-catalog]');

  function select(tab) {
    const mode = tab.dataset.mode;
    for (const item of tabs) {
      const active = item === tab;
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      panel.hidden = !active;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      if (active && !mounted.has(mode)) {
        const template = panel.querySelector('template');
        if (template) template.replaceWith(template.content.cloneNode(true));
        sections[mode](panel);
        mounted.add(mode);
      }
    }
    catalogue.href = tab.dataset.catalog;
    catalogue.textContent = tab.dataset.catalogLabel;
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      const destination = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (destination === undefined) return;
      event.preventDefault();
      tabs[destination].focus({preventScroll: true});
      select(tabs[destination]);
    });
  }
  room.querySelector('[role="tablist"]').hidden = false;
  const initialMode = new URLSearchParams(location.search).get('room');
  const initialTab = tabs.find(tab => tab.dataset.mode === initialMode);
  select(initialTab || tabs.find(tab => tab.dataset.mode === 'partition'));
}
