/* Animate the native details panels without replacing their semantics. */
const faqSelector = [
  '.vg-faq__item',
  '.choice-faq-items > details',
  '.product-questions > details',
  'details.choice-help'
].join(',');

const active = new WeakMap();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

document.addEventListener('click', event => {
  const summary = event.target.closest('summary');
  const panel = summary?.parentElement;
  if (!panel?.matches(faqSelector) || reducedMotion.matches || !panel.animate) return;
  event.preventDefault();

  const previous = active.get(panel);
  const opening = !(previous?.opening ?? panel.open);
  const start = panel.getBoundingClientRect().height;
  previous?.animation.cancel();

  // Measure both native states, then keep the answer present while it shrinks.
  panel.style.height = 'auto';
  panel.open = opening;
  const end = panel.getBoundingClientRect().height;
  if (!opening) panel.open = true;
  panel.style.height = `${start}px`;
  panel.style.overflow = 'hidden';

  const animation = panel.animate(
    [{height: `${start}px`}, {height: `${end}px`}],
    {duration: 320, easing: 'cubic-bezier(.22,.68,.21,1)'}
  );
  active.set(panel, {animation, opening});
  animation.onfinish = () => {
    if (active.get(panel)?.animation !== animation) return;
    panel.open = opening;
    panel.style.removeProperty('height');
    panel.style.removeProperty('overflow');
    active.delete(panel);
  };
});
