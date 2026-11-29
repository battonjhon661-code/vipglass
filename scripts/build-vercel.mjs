// No dependencies: preserve the editable export and prepare a host-specific copy.
import {cp, readdir, readFile, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {extractMedia} from './extract-media.mjs';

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
const indexing = process.env.SITE_ALLOW_INDEXING === '1'
  && process.env.VERCEL_ENV !== 'preview'
  && !['localhost', '127.0.0.1', '[::1]'].includes(destination.hostname);

await rm(output, {recursive: true, force: true});
await extractMedia({manifestPath: path.join(root, 'media', 'media-manifest.json'), outputDir: output});
// Editable files in dist may override the verified base media library.
await cp(source, output, {recursive: true});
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
    let after = before.replaceAll(oldOrigin, origin);
    if (indexing && entry.name.endsWith('.html')) {
      after = after.replace(/<meta\b[^>]*\bname\s*=\s*["']robots["'][^>]*>/gi,
        '<meta name="robots" content="index,follow">');
    }
    if (after !== before) {
      await writeFile(filename, after);
      updated++;
    }
  }
}
await prepare(output);
await writeFile(path.join(output, 'robots.txt'), indexing
  ? `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`
  : 'User-agent: *\nDisallow: /\n');
console.log(`Prepared ${files} files in public; updated ${updated} text files for ${origin}.`);
console.log(`Search indexing: ${indexing ? 'enabled' : 'disabled (preserved from the original site)'}.`);
