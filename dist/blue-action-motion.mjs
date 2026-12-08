// Only actions with a permanent blue face receive the shared invitation effect.
export const BLUE_ACTION_SELECTOR = [
  '.project-hero .project-actions .write-atelier.hc-trigger',
  '#catalogue.vg-clouds .vg-clouds__all-link',
  '.vg-section-action:not(.vg-section-action--secondary)',
  '.vg-nav-heading .vg-nav-open',
  '#main[data-vg-choice] .category-contact',
  '#main[data-vg-choice] .choice-project-invite > .btn',
  '#main[data-vg-family] .selection-footer > .btn'
].join(', ');

const mounted = new WeakMap();

export function mountBlueActionMotion(doc = globalThis.document) {
  if (!doc?.documentElement) return () => {};
  if (mounted.has(doc)) return mounted.get(doc);

  const root = doc.documentElement;
  const view = doc.defaultView || globalThis;
  const tracked = new Map();
  const previousPause = root.getAttribute('data-blue-action-paused');
  const requestFrame = view.requestAnimationFrame
    ? view.requestAnimationFrame.bind(view)
    : callback => view.setTimeout(callback, 16);
  const cancelFrame = view.cancelAnimationFrame
    ? view.cancelAnimationFrame.bind(view)
    : view.clearTimeout.bind(view);
  let intersectionObserver;
  let mutationObserver;
  let frame = null;
  let phase = 0;
  let destroyed = false;

  function setData(element, key, value) {
    if (element.dataset[key] !== value) element.dataset[key] = value;
  }

  function isEnabled(element) {
    return !element.matches(':disabled') && !element.closest('[aria-disabled="true"]');
  }

  function renderVisibility(element, state) {
    const suppressed = element.closest('[hidden], [inert], [aria-hidden="true"]');
    setData(element, 'blueActionVisible', String(state.intersecting && !suppressed && isEnabled(element)));
  }

  function syncPause() {
    if (destroyed) return;
    const catalogue = doc.querySelector('#catalogue');
    setData(root, 'blueActionPaused', String(doc.hidden || catalogue?.dataset.motionPaused === 'true'));
  }

  function untrack(element) {
    intersectionObserver?.unobserve(element);
    tracked.delete(element);
    element.removeAttribute('data-blue-action');
    element.removeAttribute('data-blue-action-visible');
    element.removeAttribute('data-blue-action-phase');
  }

  function sync() {
    frame = null;
    if (destroyed) return;
    syncPause();
    // Keep blue identity while disabled so legacy non-blue hover rules cannot
    // take over. Visibility alone controls whether its effect is permitted.
    const current = new Set(doc.querySelectorAll(BLUE_ACTION_SELECTOR));
    for (const element of tracked.keys()) {
      if (!current.has(element)) untrack(element);
    }
    for (const element of current) {
      let state = tracked.get(element);
      if (!state) {
        state = {intersecting: !intersectionObserver, phase: phase++ % 4};
        tracked.set(element, state);
        setData(element, 'blueAction', 'true');
        setData(element, 'blueActionPhase', String(state.phase));
        renderVisibility(element, state);
        intersectionObserver?.observe(element);
      } else {
        renderVisibility(element, state);
      }
    }
  }

  function scheduleSync() {
    if (!destroyed && frame === null) frame = requestFrame(sync);
  }

  function onPageShow() {
    syncPause();
    scheduleSync();
  }

  function onMotionToggle(event) {
    if (!event.target?.closest?.('#catalogue .vg-clouds__motion-toggle')) return;
    // The catalogue's own button handler has already updated its pause state.
    syncPause();
    scheduleSync();
  }

  if (typeof view.IntersectionObserver === 'function') {
    intersectionObserver = new view.IntersectionObserver(entries => {
      if (destroyed) return;
      for (const entry of entries) {
        const state = tracked.get(entry.target);
        if (!state) continue;
        state.intersecting = entry.isIntersecting && entry.intersectionRatio >= .01;
        renderVisibility(entry.target, state);
      }
    }, {threshold: .01});
  }

  // Photo reveals and slider labels generate frequent mutations. Only changes
  // that can add/remove an eligible action or alter one already tracked matter.
  const affectsTracked = target => tracked.has(target)
    || [...tracked.keys()].some(element => target.contains(element));
  const hasAction = node => node.nodeType === 1
    && (node.matches(BLUE_ACTION_SELECTOR) || !!node.querySelector(BLUE_ACTION_SELECTOR));
  if (typeof view.MutationObserver === 'function') {
    mutationObserver = new view.MutationObserver(records => {
      if (destroyed) return;
      const pauseChanged = records.some(record => record.attributeName === 'data-motion-paused');
      if (pauseChanged) syncPause();
      if (records.some(record => {
        if (record.type === 'childList') {
          return [...record.addedNodes].some(hasAction)
            || [...record.removedNodes].some(node => node.nodeType === 1 && affectsTracked(node));
        }
        if (record.attributeName === 'data-motion-paused') return false;
        if (record.attributeName === 'class' || record.attributeName.startsWith('data-vg-')) {
          return affectsTracked(record.target) || hasAction(record.target);
        }
        return affectsTracked(record.target);
      })) scheduleSync();
    });
    mutationObserver.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'disabled', 'aria-disabled', 'hidden', 'inert', 'aria-hidden',
        'data-motion-paused', 'data-vg-choice', 'data-vg-family']
    });
  }

  doc.addEventListener('visibilitychange', syncPause);
  doc.addEventListener('click', onMotionToggle);
  view.addEventListener?.('pageshow', onPageShow);

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    if (frame !== null) cancelFrame(frame);
    frame = null;
    mutationObserver?.disconnect();
    for (const element of tracked.keys()) untrack(element);
    intersectionObserver?.disconnect();
    doc.removeEventListener('visibilitychange', syncPause);
    doc.removeEventListener('click', onMotionToggle);
    view.removeEventListener?.('pageshow', onPageShow);
    if (previousPause === null) root.removeAttribute('data-blue-action-paused');
    else root.setAttribute('data-blue-action-paused', previousPause);
    mounted.delete(doc);
  }

  mounted.set(doc, destroy);
  sync();
  return destroy;
}

if (typeof document !== 'undefined') mountBlueActionMotion(document);
