const workshop = 'https://t.me/VGRUSTA';

export function addCategoryContact(main) {
  const actions = main.querySelector('.ff-hero .ff-actions, .choice-branch-stage .choice-stage-actions');
  if (!actions || actions.hasAttribute('data-category-actions')) return;
  const variants = actions.querySelector('a[data-scroll]');
  if (!variants) return;
  const contact = actions.querySelector('.ff-contact') || main.ownerDocument.createElement('a');
  contact.href = contact.getAttribute('href') || workshop;
  contact.target = '_blank';
  contact.rel = 'noopener';
  contact.className = 'category-contact';
  contact.textContent = 'Обсудить проект';
  variants.classList.add('category-browse');
  actions.prepend(contact);
  actions.setAttribute('data-category-actions','');
}
