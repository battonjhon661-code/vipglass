import {mountMirror} from './mirror/panel.mjs?v=blue-actions-1';
import {mountPartition} from './partition/panel.mjs?v=blue-actions-1';
import {mountShower} from './shower/panel.mjs?v=segments-1';
import {mountSegmentMotion} from './segment-motion.mjs?v=segments-1';

const room = document.querySelector('#room[data-fitting]');
if (room) {
  const tabList = room.querySelector('[role="tablist"]');
  const tabs = [...tabList.querySelectorAll('[role="tab"]')];
  const slideTab = mountSegmentMotion(tabList, tabs);
  const sections = {mirror: mountMirror, partition: mountPartition, shower: mountShower};
  const mounted = new Set();
  const catalogue = room.querySelector('[data-fitting-catalog]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let activeTab = null;
  let requestedTab = null;
  let viewTransition = null;
  let selectionRevision = 0;

  function applySelection(tab) {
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
    slideTab(tab);
    activeTab = tab;
  }

  function select(tab) {
    if (tab === requestedTab) return;
    requestedTab = tab;
    const revision = ++selectionRevision;
    const hadActive = Boolean(activeTab);
    viewTransition?.skipTransition();
    if (hadActive && tab !== activeTab && !reducedMotion.matches && document.startViewTransition) {
      document.documentElement.classList.add('fitting-scene-transition');
      viewTransition = document.startViewTransition(() => {
        if (revision === selectionRevision) applySelection(tab);
      });
      const current = viewTransition;
      const clear = () => {
        if (viewTransition === current) {
          viewTransition = null;
          document.documentElement.classList.remove('fitting-scene-transition');
        }
      };
      current.finished.then(clear, clear);
    } else {
      applySelection(tab);
      if (hadActive && !reducedMotion.matches) {
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        panel.classList.remove('fitting-panel--entering');
        void panel.offsetWidth;
        panel.classList.add('fitting-panel--entering');
        panel.addEventListener('animationend', () => panel.classList.remove('fitting-panel--entering'), {once: true});
      }
    }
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
  tabList.hidden = false;
  const initialMode = new URLSearchParams(location.search).get('room');
  const initialTab = tabs.find(tab => tab.dataset.mode === initialMode);
  select(initialTab || tabs.find(tab => tab.dataset.mode === 'partition'));
}
