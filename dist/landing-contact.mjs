export const landingContactLink = '/?contact=1#landing-contact';

// Keep anchors, direct contact channels, assets, and downloads working as before.
export function isInternalPageLink(value, base) {
  if (!value) return false;
  try {
    const url = new URL(value, base);
    if (!/^https?:$/.test(url.protocol) || url.origin !== new URL(base).origin) return false;
    if (url.pathname === '/') return url.hash.startsWith('#/');
    return !url.pathname.startsWith('/api/') &&
      !/\/(?:[^/]+\.(?!html?$)[a-z0-9]{1,6})$/i.test(url.pathname);
  } catch {
    return false;
  }
}

// The same address is used in static HTML, new tabs and JS-generated results.
export function prepareLandingLinks(html, base) {
  return html.replace(/<a(?=\s)[^>]*>/gi, tag => {
    const href = /\shref=(["'])(.*?)\1/i.exec(tag);
    if (!href || /\sdownload(?:[\s=>])/i.test(tag) || !isInternalPageLink(href[2], base)) return tag;
    return tag.replace(href[0], ' href="' + landingContactLink + '" data-landing-destination=' + href[1] + href[2] + href[1]);
  });
}

export function mountLandingContacts(openContact) {
  if (!document.body.hasAttribute('data-landing-contact')) return;
  const selector = 'a[href]';
  const base = location.origin + '/';

  function convert(link) {
    if (link.hasAttribute('download')) return;
    const href = link.getAttribute('href');
    if (isInternalPageLink(href, base)) {
      link.dataset.landingDestination = href;
      link.setAttribute('href', landingContactLink);
    }
    if (link.getAttribute('href') === landingContactLink) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.setAttribute('aria-controls', 'hero-contact');
    }
  }

  function scan(node) {
    if (!(node instanceof Element)) return;
    if (node.matches(selector)) convert(node);
    node.querySelectorAll(selector).forEach(convert);
  }

  scan(document.body);
  const links = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') {
        if (record.target.matches(selector)) convert(record.target);
      } else {
        record.addedNodes.forEach(scan);
      }
    }
  });
  links.observe(document.body, {subtree: true, childList: true, attributes: true, attributeFilter: ['href']});

  // Intercept before category tiles, quick shortcuts or finder results handle the click.
  document.addEventListener('click', event => {
    const link = event.target.closest?.(selector);
    if (!link || link.hasAttribute('download') || event.defaultPrevented) return;
    if (link.getAttribute('href') !== landingContactLink) convert(link);
    if (link.getAttribute('href') !== landingContactLink ||
      event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;

    event.preventDefault();
    event.stopPropagation();

    const nav = link.closest('.vg-nav-host[data-vg-expanded]');
    const finder = link.closest('dialog.finder[open]');
    let restore = link;
    if (nav) {
      const toggle = nav.querySelector('[data-vg-toggle]');
      if (toggle) {
        toggle.click();
        if (link.closest('.vg-nav-panel')) restore = toggle;
      }
    }
    if (finder) {
      finder.close();
      const trigger = document.querySelector('.find-trigger');
      restore = trigger?.getClientRects().length ? trigger : document.querySelector('[data-vg-toggle]');
    }
    openContact(link, restore);
  }, {capture: true});

  if (new URL(location.href).searchParams.get('contact') === '1') {
    openContact(null, document.querySelector('.vg-site-footer__contact'));
  }
}
