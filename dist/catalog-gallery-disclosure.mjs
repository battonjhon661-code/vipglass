const mirrorLabels = {
  'with-light': 'С подсветкой',
  framed: 'В раме',
  frameless: 'Без рамы',
  panels: 'Панно',
  architecture: 'Архитектурные',
  pivot: 'Поворотные',
  smart: 'Smart-зеркала',
  decorative: 'Декоративные',
};

export function bindGalleryDisclosures(gallery, loadOverview) {
  const compact = matchMedia('(max-width: 700px)');
  const hover = matchMedia('(any-hover: hover)');
  const scrollBody = () => gallery.closest('.vg-nav-body');
  let active;
  let hideTimer;
  let hoverTimer;
  let hoverCandidate;

  function cancelHover() {
    clearTimeout(hoverTimer);
    hoverCandidate = null;
  }

  function close(restore = false) {
    clearTimeout(hideTimer);
    cancelHover();
    if (!active) return;
    const {card, button, panel} = active;
    active = null;
    if (restore) button.focus({preventScroll: true});
    if (panel.contains(document.activeElement)) document.activeElement.blur();
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    card.removeAttribute('data-family-open');
  }

  function place(state, scroll = false) {
    const {card, panel} = state;
    const body = scrollBody();
    if (!compact.matches || !body) return;
    const galleryTop = gallery.getBoundingClientRect().top;
    panel.style.setProperty('--family-top', (card.getBoundingClientRect().bottom - galleryTop - 1) + 'px');
    if (!scroll) return;
    const bounds = body.getBoundingClientRect();
    const popup = panel.getBoundingClientRect();
    const overflow = popup.bottom + 12 - bounds.bottom;
    if (overflow > 0) body.scrollTop += Math.min(overflow, Math.max(0, popup.top - bounds.top - 10));
  }

  for (const card of gallery.querySelectorAll('[data-family]')) {
    const family = card.dataset.family;
    const tile = card.querySelector('.vg-photo-gallery__tile');
    const image = tile.querySelector('img');
    if (image) {
      const revealImage = () => image.setAttribute('data-family-image-ready', '');
      if (image.complete && image.naturalWidth) revealImage();
      else image.addEventListener('load', revealImage, {once: true});
    }
    const button = card.querySelector('.vg-menu-family__toggle');
    const panel = card.querySelector('.vg-menu-family__panel');
    const links = card.querySelector('[data-family-links]');
    const state = {card, button, panel, pinned: false, touch: false};
    let hasLinks = false;
    let pending = false;
    let pointer = '';

    async function populate() {
      if (hasLinks || pending) return;
      pending = true;
      const status = document.createElement('p');
      status.className = 'vg-menu-family__status';
      status.setAttribute('role', 'status');
      status.textContent = 'Загрузка…';
      links.replaceChildren(status);
      try {
        const entries = (await loadOverview()).find(group => group.key === family)?.children ?? [];
        const list = document.createElement('ul');
        for (const entry of entries) {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = entry.path;
          const key = entry.path.split('/').at(-1);
          a.textContent = (family === 'mirrors' && mirrorLabels[key]) || entry.title;
          li.append(a);
          list.append(li);
        }
        links.replaceChildren(list);
        hasLinks = true;
      } catch {
        status.textContent = 'Не удалось загрузить подкатегории.';
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.textContent = 'Повторить';
        retry.addEventListener('click', () => {button.focus(); populate();});
        links.append(retry);
      } finally {
        pending = false;
      }
      if (state === active) place(state, state.touch);
    }

    function open(pinned = false, touch = false) {
      clearTimeout(hideTimer);
      cancelHover();
      if (active !== state) {
        close(active?.panel.contains(document.activeElement));
        active = state;
        state.pinned = pinned;
        state.touch = touch;
        card.setAttribute('data-family-open', '');
        button.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
        place(state, touch && hasLinks);
      } else if (pinned) {
        state.pinned = true;
      }
      populate();
    }

    card.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(hideTimer);
      cancelHover();
      if (active === state) return;
      hoverCandidate = state;
      hoverTimer = setTimeout(() => {
        if (hoverCandidate === state) open();
      }, 95);
    });
    card.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse') return;
      if (hoverCandidate === state) cancelHover();
      // Keep the current menu long enough to cross the edge to its links.
      const current = active;
      if (!current || current.pinned) return;
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        if (active === current && !current.pinned &&
          !current.card.matches(':hover') && !current.panel.contains(document.activeElement)) close();
      }, 185);
    });
    card.addEventListener('pointerdown', event => { pointer = event.pointerType; });
    button.addEventListener('click', event => {
      if (active === state && state.pinned) {close(true); return;}
      open(true, event.detail > 0 && (pointer === 'touch' || !hover.matches));
    });
    tile.addEventListener('click', event => {
      if (!event.detail || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (pointer !== 'touch' && hover.matches) return;
      event.preventDefault();
      if (active === state && state.pinned) close();
      else open(true, true);
    });
  }

  gallery.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !active) return;
    event.preventDefault();
    event.stopPropagation();
    close(active.card.contains(document.activeElement));
  });
  gallery.addEventListener('focusout', event => {
    if (!active || !event.relatedTarget || !active.card.contains(event.target) || active.card.contains(event.relatedTarget)) return;
    if (active.pinned || !active.card.matches(':hover')) close();
  });
  return close;
}
