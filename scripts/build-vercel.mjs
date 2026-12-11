// No dependencies: preserve the editable export and prepare a host-specific copy.
import {cp, readdir, readFile, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {improveContent} from './content.mjs';
import {metadata} from './metadata.mjs';
import {optimizeMedia} from './optimize-media.mjs';
import {existsSync} from 'node:fs';
import {prepareLandingLinks} from '../dist/landing-contact.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'dist');
const output = path.join(root, 'public');
const oldOrigin = 'https://vip-glass-atelier.battonjhon661.chatgpt.site';
const configured = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
if (process.env.VERCEL === '1' && !configured) {
  throw new Error('Set SITE_URL to your public site URL, or enable Vercel system environment variables.');
}
const destination = new URL(configured
  ? (/^https?:\/\//i.test(configured) ? configured : `https://${configured}`)
  : 'http://localhost:8000');
if (!['http:', 'https:'].includes(destination.protocol) || destination.username || destination.password) {
  throw new Error('SITE_URL must be an HTTP(S) site URL without credentials.');
}
const origin = destination.origin;
const config = JSON.parse(await readFile(path.join(root, 'vercel.json'), 'utf8'));
const locked = config.headers?.some(rule => rule.source === '/(.*)' && !rule.missing && !rule.has &&
  rule.headers.some(h => /^x-robots-tag$/i.test(h.key) && /noindex/i.test(h.value)));
const indexing = !locked && process.env.SITE_ALLOW_INDEXING === '1'
  && process.env.VERCEL_ENV === 'production' && Boolean(process.env.SITE_URL)
  && destination.protocol === 'https:' && !destination.hostname.endsWith('.vercel.app')
  && !['localhost', '127.0.0.1', '[::1]'].includes(destination.hostname);
if (indexing && !config.headers?.some(rule => rule.source === '/(.*)' &&
    rule.missing?.some(m => m.type === 'host' && m.value === destination.hostname) &&
    rule.headers.some(h => /^x-robots-tag$/i.test(h.key) && /noindex/i.test(h.value)))) {
  throw new Error('Keep X-Robots-Tag for all host aliases before opening the primary domain.');
}
// Only content approved for the future public site. New top-level sections
// remain noindex until explicitly added here.
const editorial = new Set(['/', '/approach', '/location', '/journal/useful',
  '/journal/article/choose-glass-by-sample', '/journal/article/prepare-your-brief',
  '/journal/article/shower-layout-and-opening']);
const redirects = new Set(config.redirects.map(x => x.source));
const eligible = route => !redirects.has(route) && (editorial.has(route)
  || /^\/(?:catalog|materials|hardware|production)(?:\/|$)/.test(route)
    && !/^\/production\/request(?:\/|$)/.test(route));
const routes = new Set();
function preparePage(html, route) {
  if (!/^\/[a-z0-9/-]*$/.test(route)) throw new Error('Unexpected page route: '+route);
  const publicPage = eligible(route);
  if (publicPage) routes.add(route);
  const robots = indexing && publicPage ? 'index,follow,max-image-preview:large'
    : 'noindex,nofollow,noimageindex,nosnippet';
  const canonical = origin + route;
  html = html.replace(/<meta\b[^>]*\bname\s*=\s*["']robots["'][^>]*>/gi, '')
    .replace(/<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>/gi, '')
    .replace(/<meta\s+charset=[^>]+>/i, tag => tag + '\n<meta name="robots" content="'+robots+'">\n<link rel="canonical" href="'+canonical+'">')
    .replaceAll('/?glass_type=', '?glass_type=');
  if (route === '/' && html.includes('data-landing-contact')) html = prepareLandingLinks(html, origin + '/');
  html = metadata(html, route, origin, publicPage);
  const head = html.split(/<\/head>/i, 1)[0];
  const schema = head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  const image = head.match(/<meta property="og:image" content="([^"]+)"/i);
  if (!head.includes('name="robots" content="'+robots+'"') ||
      !head.includes('rel="canonical" href="'+canonical+'"') ||
      !head.includes('property="og:url" content="'+canonical+'"') ||
      (publicPage && (!schema || JSON.parse(schema[1])['@graph'][0].url !== canonical)) ||
      !image || !existsSync(path.join(output, decodeURIComponent(new URL(image[1]).pathname)))) {
    throw new Error('Invalid page metadata or missing preview image: '+route);
  }
  return html;
}

await rm(output, {recursive: true, force: true});
await cp(source, output, {recursive: true});
await rm(path.join(output,'sitemap.xml'), {force:true});
await improveContent(output);
const textTypes = new Set(['.html', '.css', '.mjs', '.js', '.json', '.xml', '.txt', '.svg']);
let files = 0;
let updated = 0;
async function prepare(directory) {
  for (const entry of await readdir(directory, {withFileTypes: true})) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await prepare(filename);
      continue;
    }
    files++;
    if (!textTypes.has(path.extname(entry.name))) continue;
    const before = await readFile(filename, 'utf8');
    // Update voice calls in the export and browser templates before generating
    // metadata. WhatsApp still uses the original mobile number.
    let after = before.replaceAll(oldOrigin, origin)
      .replaceAll('tel:+79154664444', 'tel:+74959990099')
      .replaceAll('+7 (915) 466-44-44', '+7 (495) 999-00-99');
    if (entry.name.endsWith('.html')) {
      if (entry.name !== 'index.html') throw new Error('Unclassified HTML: '+filename);
      after = preparePage(after, '/'+path.relative(output, directory).split(path.sep).join('/'));
    }
    if (after !== before) {
      await writeFile(filename, after);
      updated++;
    }
  }
}
await prepare(output);
await optimizeMedia(output);
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + [...routes].sort().map(p => '  <url><loc>'+origin+p+'</loc></url>').join('\n') + '\n</urlset>\n';
await writeFile(path.join(indexing ? output : root, 'sitemap.xml'), sitemap);
// Search engines need access to responses in order to observe noindex.
// Preserve the previous opt-out from training and prelaunch AI search.
const bots = ['GPTBot','ClaudeBot','Google-Extended','CCBot', ...(indexing ? [] :
  ['OAI-SearchBot','Claude-SearchBot','PerplexityBot','YandexAdditionalBot','YandexAdditional'])];
await writeFile(path.join(output,'robots.txt'), 'User-agent: *\nAllow: /\n\n'
  + bots.map(bot=>'User-agent: '+bot).join('\n')+'\nDisallow: /\n'
  + (indexing ? '\nSitemap: '+origin+'/sitemap.xml\n' : ''));
console.log(`Prepared ${files} files in public; updated ${updated} text files for ${origin}.`);
console.log(`Search indexing: ${indexing ? 'enabled' : 'disabled'}. Sitemap: ${routes.size} pages.`);
