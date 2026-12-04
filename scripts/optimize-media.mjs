import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';

// Bundle adjacent plain links only. Inline styles and media links keep their
// place in the cascade. Nested sheets with relative URLs must keep their base.
async function bundleStyles(html, output) {
  const groups = /(?:<link rel="stylesheet" href="\/[\w/-]+\.css(?:\?[^"]*)?">\s*){2,}/g;
  for (const [block] of html.matchAll(groups)) {
    const names = [...block.matchAll(/href="(\/[\w/-]+\.css)/g)].map(m => m[1]);
    const files = await Promise.all(names.map(n => readFile(path.join(output,n),'utf8')));
    const unsafe = files.some((css,i) =>
      /@(import|namespace|charset)\b/i.test(css) ||
      (path.posix.dirname(names[i]) !== '/' &&
        [...css.matchAll(/url\(\s*["']?([^"')]+)/gi)].some(m => !/^(\/|https?:|data:|#)/i.test(m[1]))));
    if (unsafe) continue;
    const css = files.join('\n');
    const name = 'home-' + createHash('sha256').update(css).digest('hex').slice(0,16) + '.css';
    await writeFile(path.join(output,name),css);
    html = html.replace(block, '<link rel="stylesheet" href="/'+name+'">\n');
  }
  return html;
}

// The static wall and its animated copies share the same <img> elements.
// Native auto-sizing accounts for both layouts and the visitor's pixel ratio.
const sizes = 'auto, (max-width: 700px) 47vw, (min-width: 1940px) 22vw, clamp(248px, 26vw, 420px)';

export async function optimizeMedia(output) {
  const file = path.join(output, 'index.html');
  const html = await readFile(file, 'utf8');
  const updated = html.replace(/(<a\b[^>]*\bclass="vg-ideas__card"[^>]*>\s*)(<img\b[^>]*>)/g, (match, card, img) => {
    if (/\s(?:srcset|sizes)=/.test(img)) return match;
    const src = img.match(/\ssrc="(\/assets\/[\w/-]+\.webp)"/)?.[1];
    const width = Number(img.match(/\swidth="(\d+)"/)?.[1]);
    if (!src || !(width > 480)) return match;
    const thumbnail = src.replace(/\.webp$/, '-480.webp');
    if (!existsSync(path.join(output, thumbnail))) return match;
    return card + img.replace('<img ', `<img sizes="${sizes}" srcset="${thumbnail} 480w, ${src} ${width}w" `);
  }).replace('/ideas-wall.mjs?v=blue-actions-1', '/ideas-wall.mjs?v=lazy-wall-1');
  await writeFile(file, await bundleStyles(updated, output));
}
