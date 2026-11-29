const listSelector = '.directory-subtypes';
const switchSelector = 'summary[data-variant-switch]';
const controllers = new WeakMap();

// Also runs on detached prerendered HTML. The native disclosure and original
// linked photos continue to work before JS loads, and when it is disabled.
function prepare(main) {
  const doc = main.ownerDocument;
  // This catalogue branch otherwise inherits the bevelled panel photograph.
  for (const img of main.querySelectorAll('a[data-choice-path="/catalog/mirrors/panels/geometric"] .choice-photo img, a[data-choice-path="/catalog/mirrors/panels/geometric"] .directory-group-image img')) {
    const file = '/assets/interiors/mirror-panel-geometric';
    img.setAttribute('srcset', file + '-480.webp 480w, ' + file + '.webp 1254w');
    img.setAttribute('src', file + '.webp');
    img.alt = 'Декоративная композиция из зеркал круглой, овальной и свободной формы';
    img.width = 1254;
    img.height = 836;
  }
  for (const img of main.querySelectorAll('.partition-directory-section .partition-system-subcards img[srcset], .directory-subtypes img[srcset]')) {
    img.sizes = '(max-width: 340px) 92vw, (max-width: 740px) 45vw, 24vw';
  }
  for (const [index, group] of [...main.querySelectorAll('.catalog-directory > .directory-group')].entries()) {
    const bare = group.querySelector(':scope > .directory-subtypes');
    let disclosure = group.querySelector(':scope > details');
    if (bare && bare.querySelector('a[href]') && !disclosure) {
      disclosure = doc.createElement('details');
      disclosure.className = 'ff-varieties';
      const summary = doc.createElement('summary');
      const count = doc.createElement('span');
      count.className = 'ff-quantity';
      count.textContent = String(bare.querySelectorAll(':scope > a[href]').length);
      summary.append('Варианты исполнения ', count);
      disclosure.append(summary);
      bare.before(disclosure);
      disclosure.append(bare);
    }
    const list = disclosure?.querySelector(':scope > .directory-subtypes');
    const summary = disclosure?.querySelector(':scope > summary');
    if (!list || !summary || !list.querySelector(':scope > a[href]')) continue;
    if (!list.id) list.id = 'vg-variants-list-' + (index + 1);
    if (!summary.id) summary.id = 'vg-variants-switch-' + (index + 1);
    summary.setAttribute('data-variant-switch', '');
    summary.setAttribute('aria-controls', list.id);
    const title = group.querySelector('.directory-group-heading :is(h2,h3)')?.textContent.trim();
    if (title && !summary.hasAttribute('aria-label')) summary.setAttribute('aria-label', 'Варианты исполнения. ' + title);
    for (const frame of list.querySelectorAll('[data-catalog-repeated]')) {
      frame.removeAttribute('data-catalog-repeated');
      frame.hidden = false;
    }
  }
}

function attach(main) {
  const doc = main.ownerDocument;
  const view = doc.defaultView;
  let current;
  const motions = new Map();
  const preferLess = view.matchMedia('(prefers-reduced-motion: reduce)');
  let gridWidth = -1;
  const observer = new view.ResizeObserver(([entry]) => {
    if (!current || entry.contentRect.width === gridWidth) return;
    gridWidth = entry.contentRect.width;
    place(current);
  });
  const routeKey = () => view.location.pathname + view.location.search;

  // Even a zero-height CSS grid track reserves a gutter. While the track is
  // moving, put the same gutters on the existing rows; the new row can then
  // grow from exactly zero. Restore authored margins once movement finishes.
  function transferGutters(list) {
    const grid = list.parentElement;
    if (!grid.matches('.catalog-directory')) return;
    const style = view.getComputedStyle(grid);
    const gap = parseFloat(style.rowGap);
    if (!(gap > 0)) return;
    const columns = style.gridTemplateColumns.split(/\s+/).length;
    const cards = [...grid.children].filter(child => child !== list).slice(columns);
    const margins = cards.map(card => ({
      card, inline:card.style.marginBlockStart,
      start:parseFloat(view.getComputedStyle(card).marginBlockStart) || 0
    }));
    const original = grid.style.rowGap;
    grid.style.rowGap = '0px';
    for (const {card, start} of margins) card.style.marginBlockStart = start + gap + 'px';
    return {gap, restore() {
      grid.style.rowGap = original;
      for (const {card, inline} of margins) card.style.marginBlockStart = inline;
    }};
  }

  // Animate the actual occupied height so the following catalogue row travels
  // with the photos. Native layout takes over again at both endpoints.
  function reveal(list, expanded, animate, complete = () => {}) {
    const running = motions.get(list);
    if (!animate || preferLess.matches || !list.animate) {
      running?.animation.cancel();
      running?.gutters?.restore();
      motions.delete(list);
      complete();
      return;
    }
    if (running) {
      if (running.expanded !== expanded) running.animation.reverse();
      Object.assign(running, {expanded, complete});
      return;
    }
    const style = view.getComputedStyle(list);
    const startMargin = parseFloat(style.marginBlockStart) || 0;
    const visible = {
      height:list.getBoundingClientRect().height + 'px',
      marginBlockStart:style.marginBlockStart, marginBlockEnd:style.marginBlockEnd,
      paddingBlockStart:style.paddingBlockStart, paddingBlockEnd:style.paddingBlockEnd,
      borderBlockStartWidth:style.borderBlockStartWidth, borderBlockEndWidth:style.borderBlockEndWidth,
      opacity:1
    };
    const clipped = {
      height:'0px', paddingBlockStart:'0px', paddingBlockEnd:'0px',
      marginBlockStart:'0px', marginBlockEnd:'0px',
      borderBlockStartWidth:'0px', borderBlockEndWidth:'0px', opacity:0
    };
    const gutters = transferGutters(list);
    if (gutters) visible.marginBlockStart = startMargin + gutters.gap + 'px';
    const layout = {boxSizing:'border-box', minHeight:'0px', overflow:'clip', alignContent:'start'};
    const animation = list.animate([{...layout,...clipped},{...layout,...visible}], {
      duration:240, easing:'cubic-bezier(.31,.08,.25,1)', fill:'both'
    });
    const motion = {expanded, animation, complete, gutters};
    motions.set(list, motion);
    animation.onfinish = () => {
      if (motions.get(list) !== motion || animation.playState !== 'finished') return;
      motions.delete(list);
      animation.cancel();
      gutters?.restore();
      motion.complete();
    };
    if (!expanded) {
      animation.currentTime = 240;
      animation.reverse();
    }
  }

  const settleMotions = () => {
    for (const [list, motion] of motions) reveal(list, motion.expanded, false, motion.complete);
  };
  view.addEventListener('resize', settleMotions, {passive:true});
  preferLess.addEventListener('change', event => { if (event.matches) settleMotions(); });

  function remember(id) {
    // SPA navigation uses the same history entry for its scroll restoration.
    const old = view.history.state;
    if (old !== null && typeof old !== 'object') return;
    try {
      const state = {...old};
      if (id) state.vipGlassVariant = {route:routeKey(), id};
      else delete state.vipGlassVariant;
      view.history.replaceState(state, '');
    } catch { /* Embedded previews may restrict writing session history. */ }
  }

  function place({grid, group, list}) {
    const cards = [...grid.children].filter(child => !child.classList.contains('vsp-panel'));
    const index = cards.indexOf(group);
    if (index < 0) return;
    const columns = Math.max(1, view.getComputedStyle(grid).gridTemplateColumns.split(/\s+/).length);
    const end = cards[Math.min(cards.length - 1, index + columns - 1 - index % columns)];
    if (end.nextElementSibling === list) return;
    const focused = list.contains(doc.activeElement) ? doc.activeElement : null;
    if (list.isConnected && grid.moveBefore) grid.moveBefore(list, end.nextSibling);
    else end.after(list);
    if (focused && doc.activeElement !== focused) focused.focus({preventScroll:true});
  }

  function close(save = true, animate = false) {
    if (!current) return;
    const selection = current;
    const {details, summary, list, grid} = selection;
    selection.closing = true;
    summary.setAttribute('aria-expanded', 'false');
    list.inert = true;
    if (save) remember(null);
    reveal(list, false, animate, () => {
      if (current !== selection) return;
      current = null;
      observer.disconnect();
      details.open = false;
      list.inert = false;
      list.classList.replace('vsp-panel', 'directory-subtypes');
      list.removeAttribute('role');
      list.removeAttribute('aria-labelledby');
      details.append(list);
      grid.removeAttribute('data-vsp-pair');
    });
  }

  function open(summary, save = true, animate = false) {
    if (current?.summary === summary) {
      if (!current.closing) return;
      current.closing = false;
      current.list.inert = false;
      summary.setAttribute('aria-expanded', 'true');
      reveal(current.list, true, animate);
      if (save) remember(current.list.id);
      return;
    }
    const details = summary.parentElement;
    const list = details.querySelector(':scope > ' + listSelector);
    const group = details.parentElement;
    const grid = group.parentElement;
    if (!list || !grid.matches('.catalog-directory')) return;
    close(false);
    if (grid.children.length === 2) grid.setAttribute('data-vsp-pair', '');
    list.classList.replace('directory-subtypes', 'vsp-panel');
    list.setAttribute('role', 'region');
    list.setAttribute('aria-labelledby', summary.id);
    details.open = true;
    summary.setAttribute('aria-expanded', 'true');
    current = {details, summary, list, group, grid};
    place(current);
    observer.observe(grid);
    reveal(list, true, animate);
    if (save) remember(list.id);
  }

  main.addEventListener('click', event => {
    const summary = event.target.closest?.(switchSelector + ',.partition-directory-section > summary');
    if (!summary || event.defaultPrevented) return;
    if (summary.parentElement.matches('.partition-directory-section')) {
      const details = summary.parentElement;
      const list = details.querySelector(':scope > .partition-system-subcards');
      if (!list) return;
      event.preventDefault();
      const expanded = !(motions.get(list)?.expanded ?? details.open);
      // Keep native details open during the exit so its content can be painted.
      details.open = true;
      summary.setAttribute('aria-expanded', String(expanded));
      list.inert = !expanded;
      reveal(list, expanded, true, () => {
        details.open = expanded;
        list.inert = false;
      });
      return;
    }
    event.preventDefault();
    if (current?.summary === summary && !current.closing) close(true, true);
    else open(summary, true, true);
  });
  main.addEventListener('toggle', event => {
    const details = event.target;
    if (!details.matches?.('details') || !main.contains(details)) return;
    const summary = details.querySelector(':scope > ' + switchSelector);
    if (!summary) return;
    if (details.open) {
      if (current?.details !== details) open(summary);
    } else if (current?.details === details) close();
  }, true);
  main.addEventListener('keydown', event => {
    if (!current || current.closing || event.altKey || event.ctrlKey || event.metaKey) return;
    const {list, summary} = current;
    if (event.key === 'Escape' && (summary === event.target || list.contains(event.target))) {
      event.preventDefault();
      close();
      summary.focus({preventScroll:true});
    }
    if (event.key !== 'Tab') return;
    const first = list.querySelector('a[href]');
    if (!event.shiftKey && event.target === summary && first) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && event.target === first) {
      event.preventDefault();
      summary.focus();
    }
  });

  return function reconcile() {
    for (const [list, motion] of motions) {
      if (!main.contains(list)) reveal(list, motion.expanded, false, motion.complete);
    }
    if (current && main.contains(current.details)) return;
    if (current) close(false);
    const saved = view.history.state?.vipGlassVariant;
    const summary = saved?.route === routeKey() && doc.getElementById(saved.id)?.parentElement?.querySelector(':scope > ' + switchSelector);
    const initial = summary || main.querySelector('details[open] > ' + switchSelector);
    if (initial && main.contains(initial)) open(initial, false);
  };
}

export function enhanceVariantSpread(main) {
  if (!main) return;
  prepare(main);
  // A DOMParser document is technically connected but has no browsing context.
  if (!main.isConnected || !main.ownerDocument.defaultView) return;
  if (!controllers.has(main)) controllers.set(main, attach(main));
  controllers.get(main)();
}
