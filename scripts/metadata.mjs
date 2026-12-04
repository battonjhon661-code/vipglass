const siteName = 'VIP Glass';
const entities = {amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' '};
function decode(value = '') {
  return value.replace(/&(amp|quot|apos|lt|gt|nbsp|#\d+|#x[\da-f]+);/gi, (_, code) =>
    code[0] === '#' ? String.fromCodePoint(Number(code.slice(1).replace(/^x/i, '0x'))) : entities[code.toLowerCase()]);
}
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const attr = (tag, name) => decode(tag?.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1]);

// Use the photo and its own caption from the visible page, never a decorative nav thumbnail.
function preview(html, path, origin) {
  const section = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] || '';
  const photos = section.match(/<img\b[^>]+>/gi) || [];
  const hero = path === '/' && section.match(/<picture\b[^>]*>(?:(?!<\/picture>)[\s\S])*?class="hero-room-photo"/i)?.[0];
  const desktop = hero && hero.match(/<source\b[^>]*\bmedia="\(min-width:[^"]+"[^>]*>/i)?.[0];
  if (desktop && attr(desktop, 'srcset')) return {
    url: new URL(attr(desktop, 'srcset').split(/[\s,]+/)[0], origin).href,
    alt: 'Зеркала и стеклянные конструкции в интерьере гостиной'
  };
  const photo = (path === '/' && photos.find(tag => attr(tag, 'class').includes('hero-room-photo')))
    || photos.find(tag => attr(tag, 'alt') && /\.(webp|jpe?g|png)(?:\?|$)/i.test(attr(tag, 'src')));
  return {
    url: new URL(attr(photo, 'src') || '/atelier-media/river-sky-1.webp', origin).href,
    alt: attr(photo, 'alt') || 'Визуализация интерьера со стеклянной перегородкой и зеркалом'
  };
}

// The export already supplies breadcrumbs and child lists. Keep those relationships
// and describe made-to-order work without implying stock, prices or customer ratings.
function structured(nodes, path, url, origin, title, description, image, telephone) {
  const site = {'@id': origin + '/#website'};
  const company = {'@id': origin + '/#organization'};
  const page = nodes.find(node => ['WebPage', 'CollectionPage', 'ContactPage', 'AboutPage'].includes(node['@type'])) || {'@type': 'WebPage'};
  const crumbs = nodes.find(node => node['@type'] === 'BreadcrumbList');
  Object.assign(page, {'@id': url + '#webpage', name: page.name || title, url, description, inLanguage: 'ru', isPartOf: site, image});
  const graph = [page];
  if (crumbs) {
    crumbs['@id'] = url + '#breadcrumbs';
    page.breadcrumb = {'@id': crumbs['@id']};
    graph.push(crumbs);
  }
  if (path === '/' || path === '/location' || path === '/approach') {
    if (path === '/location') page['@type'] = 'ContactPage';
    if (path === '/approach') page['@type'] = 'AboutPage';
    page.about = company;
    graph.push({'@type': 'Organization', ...company, name: siteName, url: origin + '/',
      logo: origin + '/assets/logo.webp', ...(telephone && {telephone})});
  }
  if (path === '/') {
    graph.push({'@type': 'WebSite', ...site, name: siteName, url: origin + '/', publisher: company, inLanguage: 'ru'});
  } else if (/^\/(catalog|production)\//.test(path) && page['@type'] === 'WebPage') {
    page.mainEntity = {'@id': url + '#service'};
    graph.push({'@type': 'Service', ...page.mainEntity, url, name: page.name,
      serviceType: path.startsWith('/catalog/') ? 'Изготовление на заказ' : 'Обработка стекла и зеркал',
      description, image, provider: company});
  } else if (path.startsWith('/journal/article/')) {
    page.mainEntity = {'@id': url + '#article'};
    graph.push({'@type': 'Article', ...page.mainEntity, headline: page.name, description, image,
      mainEntityOfPage: {'@id': page['@id']}, publisher: company, inLanguage: 'ru'});
  }
  return {'@context': 'https://schema.org', '@graph': graph};
}

export function metadata(html, path, origin, isPublic) {
  const url = origin + path;
  const telephone = html.match(/href="tel:(\+\d+)"/i)?.[1];
  const image = preview(html, path, origin);
  return html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => {
    const title = decode(head.match(/<title>(.*?)<\/title>/is)?.[1]) || siteName;
    const descTag = head.match(/<meta\b[^>]*\sname="description"[^>]*>/i)?.[0];
    let description = attr(descTag, 'content') || title;
    if (path === '/location' && telephone && /Повторить появление|Мастерская работает в Москве/.test(description)) {
      description = 'Контакты VIP Glass в Москве. Обсудите размеры, материал и монтаж по телефону ' + telephone + ' или в мессенджере.';
      head = head.replace(descTag, () => `<meta name="description" content="${escape(description)}">`);
    }
    const nodes = [];
    head = head.replace(/<script\b[^>]*\stype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi, (_, json) => {
      const data = JSON.parse(json);
      nodes.push(...(data['@graph'] || [data]));
      return '';
    }).replace(/<meta\b[^>]*\s(?:property|name)="(?:og|twitter):[^"]+"[^>]*>/gi, '');
    const fields = {
      'og:site_name': siteName, 'og:type': isPublic && path.startsWith('/journal/article/') ? 'article' : 'website',
      'og:locale': 'ru_RU', 'og:url': url, 'og:title': title, 'og:description': description,
      'og:image': image.url, 'og:image:alt': image.alt,
      'twitter:card': 'summary_large_image', 'twitter:title': title, 'twitter:description': description,
      'twitter:image': image.url, 'twitter:image:alt': image.alt
    };
    const tags = Object.entries(fields).map(([key, value]) =>
      `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escape(value)}">`);
    if (isPublic) {
      const data = structured(nodes, path, url, origin, title, description, image.url, telephone);
      tags.push(`<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`);
    }
    // Place previews before the large inline styles on the home page.
    return head.replace(/<\/title>|<\/head>/i, tag =>
      tag.toLowerCase() === '</title>' ? tag + '\n' + tags.join('\n') : tags.join('\n') + '\n' + tag);
  });
}
