import {showerGlassTypes,glassVariantsFor} from './shower-variants.mjs?v=blue-actions-1';
import {glassSampleVisual} from './straight-screen-samples.mjs?v=blue-actions-1';
import {showerBranchArticle} from './shower-content.mjs?v=blue-actions-1';
export function showerBranchMaterials(node,esc){
 const leaves=[];const walk=n=>n.isLeaf?leaves.push(n):n.children.forEach(walk);walk(node);
 const glasses=[...new Map(leaves.flatMap(n=>glassVariantsFor(n)).map(g=>[g.id,g])).values()];
 const family=node.depth===1?'':node.ancestors[1]?.split('/').at(-1)||node.id;
 return `<section class="shower-appearance-selector shower-branch-materials" aria-labelledby="branch-materials-title"><div class="shower-appearance-heading"><div><span class="eyebrow">МАТЕРИАЛЫ НАПРАВЛЕНИЯ</span><h2 id="branch-materials-title">Стекло для вашего решения</h2></div><p>Сравните поверхности, затем выберите конструкцию. Для радиусных решений, сауны и хаммама состав материалов уточняется отдельно.</p></div><div class="shower-appearance-grid shower-types-grid">${showerGlassTypes.map(type=>{const g=glasses.find(g=>g.type===type.id);if(!g)return '';const image=glassSampleVisual(g),params=new URLSearchParams({pick:'1',glass_type:type.id,...(family?{family}:{})});return `<a class="shower-appearance-card shower-type-card straight-type-card" href="/catalog/showers?${esc(params.toString())}"><span class="straight-type-image"><img class="straight-sample-image" src="${esc(image.src)}" alt="${esc(image.alt)}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async"></span><div class="shower-appearance-copy"><span class="shower-sample-label">Образец поверхности</span><h3>${esc(type.label)}</h3><span class="shower-appearance-footer">Подобрать конструкцию </span></div></a>`}).join('')}</div></section>`;
}
export {showerBranchArticle};
