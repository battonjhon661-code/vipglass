import {renderMenuGallery} from './catalog-gallery.mjs?v=gallery-menu-4';
import {bindGalleryDisclosures} from './catalog-gallery-disclosure.mjs?v=gallery-menu-4';

const documents = new Map();
const requests = new Map();
const russian = new Intl.PluralRules('ru');
let disclosureId = 0;

function menuData(key) {
  if (documents.has(key)) return documents.get(key);
  if (!requests.has(key)) {
    const request = fetch('/menu-data/' + key + '.json', {credentials: 'same-origin'})
      .then(response => {
        if (!response.ok) throw new Error('Catalogue unavailable');
        return response.json();
      })
      .then(data => {
        documents.set(key, data);
        return data;
      })
      .finally(() => requests.delete(key));
    requests.set(key, request);
  }
  return requests.get(key);
}

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function link(path, name, className) {
  const a = element('a', className, name);
  a.setAttribute('href', path);
  return a;
}

function countLabel(n, family) {
  const words = family
    ? {one: 'раздел', few: 'раздела', many: 'разделов'}
    : {one: 'вариант', few: 'варианта', many: 'вариантов'};
  return n + ' ' + (words[russian.select(n)] || words.many);
}

function treeChildren(tree, path) {
  return tree.nodes[path].children.map(childPath => {
    const node = tree.nodes[childPath];
    return {
      path: childPath,
      title: node.title,
      count: node.children.length,
      children: node.children.length ? () => treeChildren(tree, childPath) : null,
    };
  });
}

function loadChildren(key, path) {
  const data = menuData(key);
  return data instanceof Promise
    ? data.then(tree => treeChildren(tree, path))
    : treeChildren(data, path);
}

function familyEntry(group) {
  return {
    path: group.root, title: group.title, count: group.children.length, family: group.key,
    children() {
      if (group.children.some(child => !Number.isInteger(child.childCount))) {
        return loadChildren(group.key, group.root);
      }
      return group.children.map(child => ({
        path: child.path,
        title: child.title,
        count: child.childCount,
        children: child.childCount ? () => loadChildren(group.key, child.path) : null,
      }));
    },
  };
}

function list(entries, className) {
  const ul = element('ul', className);
  for (const entry of entries) ul.append(item(entry));
  return ul;
}

function item(entry) {
  const row = element('li', 'vg-drill-item');
  const name = element('span', 'vg-drill-name', entry.title);
  if (!entry.children) {
    const a = link(entry.path, '', 'vg-drill-choice');
    a.dataset.product = '';
    a.dataset.drillPath = entry.path;
    a.append(name);
    row.append(a);
    return row;
  }

  const button = element('button', 'vg-drill-choice');
  button.type = 'button';
  button.dataset.branch = '';
  button.dataset.drillPath = entry.path;
  if (entry.family) button.dataset.familyKey = entry.family;
  if (entry.resource) button.dataset.vgResource = entry.resource;
  button.append(name);

  const groupId = 'vg-catalogue-group-' + (++disclosureId);
  if (Number.isInteger(entry.count)) {
    const count = element('span', 'vg-drill-count', countLabel(entry.count, entry.family));
    count.id = groupId + '-count';
    count.setAttribute('aria-hidden', 'true');
    button.setAttribute('aria-describedby', count.id);
    button.append(count);
  }
  const sign = element('span', 'vg-drill-sign');
  sign.setAttribute('aria-hidden', 'true');
  button.append(sign);
  button.setAttribute('aria-controls', groupId);
  button.setAttribute('aria-expanded', 'false');

  const region = element('div', 'vg-drill-children');
  const clip = element('div', 'vg-drill-clip');
  const inner = element('div', 'vg-drill-inner');
  region.id = groupId;
  region.inert = true;
  clip.append(inner);
  region.append(clip);
  row.append(button, region);
  const section = link(entry.path, 'Открыть раздел', 'vg-drill-section');
  section.setAttribute('aria-label', 'Открыть раздел «' + entry.title + '»');

  let ready = false;
  let pending = false;
  let attempt = 0;

  function setExpanded(open) {
    region.inert = !open;
    button.setAttribute('aria-expanded', String(open));
  }

  async function expand() {
    if (ready) { setExpanded(true); return; }
    const ticket = ++attempt;
    pending = true;
    try {
      let children = entry.children();
      if (children instanceof Promise) {
        button.setAttribute('aria-busy', 'true');
        children = await children;
      }
      if (ticket !== attempt || !row.isConnected) return;
      inner.replaceChildren(list(children, 'vg-drill-nested'), section);
      ready = true;
      setExpanded(true);
    } catch {
      if (ticket !== attempt || !row.isConnected) return;
      const message = element('p', 'vg-drill-loading', 'Не удалось загрузить варианты.');
      message.setAttribute('role', 'status');
      const retry = element('button', 'vg-drill-retry', 'Повторить');
      retry.type = 'button';
      retry.addEventListener('click', () => {
        button.focus({preventScroll: true});
        expand();
      });
      inner.replaceChildren(message, retry, section);
      setExpanded(true);
    } finally {
      if (ticket === attempt) {
        pending = false;
        button.removeAttribute('aria-busy');
      }
    }
  }

  button.addEventListener('click', () => {
    if (!pending && region.inert) { expand(); return; }
    ++attempt;
    pending = false;
    button.removeAttribute('aria-busy');
    if (region.contains(document.activeElement)) button.focus({preventScroll: true});
    setExpanded(false);
  });
  return row;
}

function columns(entries, overview) {
  const grid = element('div', overview ? 'vg-drill-list vg-drill-overview' : 'vg-drill-list');
  const mid = Math.ceil(entries.length / 2);
  grid.append(list(entries.slice(0, mid), 'vg-drill-column'));
  if (mid < entries.length) grid.append(list(entries.slice(mid), 'vg-drill-column'));
  return grid;
}

function catalogOverview() {
  const overview = element('div', 'vg-menu-overview');
  const template = document.createElement('template');
  template.innerHTML = renderMenuGallery();
  const directory = element('details', 'vg-menu-directory');
  const summary = element('summary', '', 'Все подкатегории');
  const region = element('div', 'vg-menu-directory__content');
  directory.append(summary, region);
  overview.append(template.content, directory);
  const closeDetails = bindGalleryDisclosures(overview.querySelector('.vg-photo-gallery--menu'), () => menuData('overview'));

  let pending = false;
  let loaded = false;
  async function load() {
    if (pending || loaded) return;
    pending = true;
    const status = element('p', 'vg-drill-loading', 'Загрузка разделов…');
    status.setAttribute('role', 'status');
    region.replaceChildren(status);
    region.setAttribute('aria-busy', 'true');
    try {
      const data = await menuData('overview');
      region.replaceChildren(columns(data.map(familyEntry), true));
      loaded = true;
    } catch {
      status.textContent = 'Не удалось загрузить разделы.';
      const retry = element('button', 'vg-drill-retry', 'Повторить');
      retry.type = 'button';
      retry.addEventListener('click', () => { summary.focus(); load(); });
      region.append(retry);
    } finally {
      region.removeAttribute('aria-busy');
      pending = false;
    }
  }
  directory.addEventListener('toggle', () => { if (directory.open) load(); });
  return {node: overview, reset() { closeDetails(); directory.open = false; }};
}

export function createCatalogDrill(host, onContext) {
  const detail = host.querySelector('.vg-nav-detail');
  const body = host.querySelector('.vg-nav-body');
  const title = detail.querySelector('[data-vg-title]');
  const pageLink = detail.querySelector('[data-vg-open]');
  const trail = detail.querySelector('.vg-drill-trail');
  const content = detail.querySelector('[data-drill-content]');
  const entries = new Map([...host.querySelectorAll('[data-quick-family]')].map(a => [
    a.dataset.quickFamily, {title: a.textContent.trim(), path: a.getAttribute('href')},
  ]));
  const resources = host.querySelector('[data-drill-resources]');
  if (resources) {
    const resourceEntries = [...resources.querySelectorAll('a[data-vg-resource]')].map(a => {
      const key = a.dataset.vgResource;
      const path = a.getAttribute('href');
      return {path, title: a.textContent.trim(), resource: key, children: () => loadChildren(key, path)};
    });
    resources.replaceChildren(list(resourceEntries, 'vg-drill-resource-list'));
  }

  let generation = 0;
  let current;
  let overviewView;
  const overviewLink = element('button', null, 'Продукция');
  overviewLink.type = 'button';
  overviewLink.dataset.drillPath = '/catalog';
  overviewLink.addEventListener('click', () => show('overview', null, true));

  async function show(key, path = null, focus = false, notify = false) {
    const overview = key === 'overview';
    const entry = overview ? {title: 'Продукция', path: '/catalog'} : entries.get(key);
    if (!entry) return;
    if (!host.hasAttribute('data-vg-expanded')) host.toggleAttribute('data-drill-overview', overview);
    const revealRail = !overview && host.hasAttribute('data-drill-overview');
    onContext(key, notify);
    if (key === current && !content.inert && host.hasAttribute('data-vg-expanded')) return;
    const ticket = ++generation;
    current = null;
    content.setAttribute('aria-busy', 'true');
    content.inert = true;
    if (!content.childElementCount) {
      host.toggleAttribute('data-drill-overview', overview);
      const status = element('p', 'vg-drill-loading', 'Загрузка разделов…');
      status.setAttribute('role', 'status');
      content.replaceChildren(status);
    }
    let next;
    try {
      if (overview) {
        overviewView ??= catalogOverview();
        next = overviewView.node;
        // Start fetching the small index at menu open, not at the first hover.
        Promise.resolve(menuData('overview')).catch(() => {});
      } else {
        overviewView?.reset();
        const data = await menuData(key);
        if (ticket !== generation) return;
        next = columns(treeChildren(data, data.root), false);
      }
      current = key;
    } catch {
      if (ticket !== generation) return;
      next = element('div', 'vg-drill-error');
      const status = element('p', 'vg-drill-loading', 'Не удалось загрузить разделы.');
      status.setAttribute('role', 'status');
      const retry = element('button', 'vg-drill-retry', 'Повторить');
      retry.type = 'button';
      retry.addEventListener('click', () => show(key, path, true));
      next.append(status, retry);
    }
    host.toggleAttribute('data-drill-overview', overview);
    if (revealRail) onContext(key, false);
    title.textContent = entry.title;
    pageLink.href = entry.path;
    pageLink.textContent = overview ? 'Весь каталог' : 'Открыть раздел';
    pageLink.setAttribute('aria-label', overview ? 'Весь каталог продукции' : pageLink.textContent + ' «' + entry.title + '»');
    if (overview) trail.replaceChildren();
    else trail.replaceChildren(overviewLink);
    if (content.firstElementChild !== next) content.replaceChildren(next);
    content.inert = false;
    content.removeAttribute('aria-busy');
    if (path) next.querySelector('button[data-drill-path="' + CSS.escape(path) + '"]')?.click();
    body.scrollTop = 0;
    if (focus && host.hasAttribute('data-vg-expanded')) title.focus({preventScroll: true});
  }

  return {show, cancel() { ++generation; overviewView?.reset(); }};
}
