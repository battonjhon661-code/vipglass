import {photoMarkup} from './catalog-media.mjs?v=blue-actions-1';
import {variantPath} from './shower-variant-routes.mjs?v=blue-actions-1';
import {glassTypesFor,glassVariantsFor,glassVariantById,finishesFor,showerGlassColors} from './shower-variants.mjs?v=blue-actions-1';

const typeDescriptions = Object.freeze({
  'smooth-clear':'Осветлённое Crystal Vision. Максимум света и открытое пространство.',
  'smooth-tinted':'Прозрачное стекло с бронзовым, графитовым или тёмным оттенком.',
  satin:'Мягкая матовая поверхность в бесцветном и тонированных вариантах.',
  sandblasted:'Равномерное матирование по всей поверхности стекла.',
  'partial-matte':'Матовые полосы или отдельные зоны на прозрачной основе.',
  fluted:'Вертикальный рельеф и выразительная игра света.',
  patterned:'Геометрический, органический или мелкозернистый рисунок.',
});
const colorById = new Map(showerGlassColors.map(color=>[color.id,color]));
const asParams = params => params instanceof URLSearchParams ? new URLSearchParams(params) : new URLSearchParams(params || '');
const safeTone = tone => /^#[\da-f]{3,8}$/i.test(String(tone)) ? tone : '#edf2f4';
const classesForGlass = glass => [
  'shower-material-sample',
  `sample-${glass.type || 'smooth-clear'}`,
  glass.id?.includes('stripes') ? 'sample-stripes' : '',
  glass.id?.includes('zones') ? 'sample-zones' : '',
  glass.id?.includes('organic') ? 'sample-organic' : '',
  glass.id?.includes('grain') ? 'sample-grain' : '',
].filter(Boolean).join(' ');

/** Samples describe an appearance; geometry photographs are never recoloured. */
export function createShowerVariantUI({esc,btn,crumb,renderConfiguration}) {
  const glassSample = glass => `<span class="${classesForGlass(glass)}" style="--sample-tone:${safeTone(glass.swatch)}" aria-hidden="true"><span class="sample-backdrop"></span><span class="sample-glass-sheet"></span></span>`;
  const finishSample = finish => `<span class="shower-finish-sample finish-${esc(finish.id)}" style="--sample-tone:${safeTone(finish.swatch)}" aria-hidden="true"><span></span></span>`;

  function link(path,params,{glassColor=false}={}) {
    const query = new URLSearchParams();
    const source = asParams(params);
    if(source.get('hardware_color')) query.set('hardware_color',source.get('hardware_color'));
    if(glassColor && source.get('glass_color')) query.set('glass_color',source.get('glass_color'));
    return `#${path}${query.size ? `?${query}` : ''}`;
  }

  function typeCard(node,type,params) {
    const variants = glassVariantsFor(node,new URLSearchParams({glass_type:type.id}));
    const preferredColor = params.get('glass_color');
    const sample = variants.find(glass=>glass.color===preferredColor) || variants[0];
    if(!sample) return '';
    const selected = params.get('glass_type')===type.id;
    const matchingColor = variants.some(glass=>glass.color===preferredColor);
    const description = type.id==='smooth-tinted'
      ? 'Оттенки для этой конструкции: '+variants.map(glass=>colorById.get(glass.color)?.label).filter(Boolean).join(', ').toLowerCase()+'.'
      : typeDescriptions[type.id] || '';
    return `<a class="shower-appearance-card shower-type-card${selected ? ' is-selected' : ''}" href="${esc(link(variantPath(node,type.id),params,{glassColor:matchingColor}))}"${selected ? ' aria-label="'+esc(type.label+' — текущий выбор')+'"' : ''}>
      ${glassSample(sample)}
      <div class="shower-appearance-copy"><span class="shower-sample-label">Образец поверхности</span><h3>${esc(type.label)}</h3><p>${esc(description)}</p><span class="shower-appearance-footer"><span>Выбрать стекло</span></span></div>
    </a>`;
  }

  function selector(node,params=new URLSearchParams()) {
    if(node?.category!=='showers') return '';
    const chosen = asParams(params);
    const types = glassTypesFor(node);
    if(!types.length) return '';
    return `<section class="shower-appearance-selector" aria-labelledby="shower-appearance-title">
      <div class="shower-appearance-heading"><div><span class="eyebrow">ОФОРМЛЕНИЕ ЭТОЙ КОНСТРУКЦИИ</span><h2 id="shower-appearance-title">Выберите стекло.<br>Затем — цвет фурнитуры.</h2></div><p>Откройте вид стекла, выберите оттенок и сочетайте его с отделкой фурнитуры.</p></div>
      <div class="shower-appearance-grid shower-types-grid">${types.map(type=>typeCard(node,type,chosen)).join('')}</div>
      <p class="shower-appearance-note">На карточках показаны образцы поверхности. Оттенок и фактуру уточняем по образцу материала.</p>
    </section>`;
  }

  function summary(node,params=new URLSearchParams()) {
    const selected = asParams(params);
    const exact = selected.get('glass') ? glassVariantById(node,selected.get('glass')) : null;
    const possible = glassVariantsFor(node,selected);
    const glass = exact || (possible.length===1 && (selected.get('glass_type') || selected.get('glass_color')) ? possible[0] : null);
    const type = glassTypesFor(node).find(value=>value.id===selected.get('glass_type'));
    const glassColor = colorById.get(selected.get('glass_color'));
    const finish = finishesFor(node).find(value=>value.id===selected.get('hardware_color'));
    if(!glass&&!type&&!glassColor&&!finish) return '';
    const glassLabel = glass?.label || [type?.label,glassColor?.label].filter(Boolean).join(' · ');
    const preview = glass || {type:type?.id || 'smooth-tinted',swatch:glassColor?.swatch || '#edf2f4'};
    const note = glass?.availabilityNote;
    return `<section class="shower-appearance-summary" aria-label="Выбранное оформление">
      <span class="eyebrow">ВАШЕ СОЧЕТАНИЕ</span>
      <dl>${glassLabel ? `<div><dt>Стекло</dt><dd>${glassSample(preview)}<span>${esc(glassLabel)}</span></dd></div>` : ''}${finish ? `<div><dt>Цвет фурнитуры</dt><dd>${finishSample(finish)}<span>${esc(finish.label)}</span></dd></div>` : ''}</dl>
      ${note ? `<p>${esc(note)}</p>` : ''}
      <p>${esc(finish?.availabilityNote || 'Цвет фурнитуры — пожелание к оформлению. Наличие всех элементов в одной отделке и состав комплекта согласуем по проекту.')}</p>
    </section>`;
  }

  function steps(selection,params) {
    const {node,glassType,glass,stage} = selection;
    const entries = [
      {label:'Конструкция',path:node.path},
      {label:'Вид стекла',path:node.path},
      {label:'Цвет и поверхность',path:variantPath(node,glassType.id),current:stage==='type'},
      {label:'Цвет фурнитуры',path:glass ? variantPath(node,glassType.id,glass.id) : null,current:stage==='glass'},
    ];
    return `<ol class="shower-appearance-steps" aria-label="Шаги выбора">${entries.map((entry,index)=>`<li${entry.current ? ' class="is-current" aria-current="step"' : ''}><span class="shower-step-number" aria-hidden="true">${index+1}</span>${entry.path&&!entry.current ? `<a href="${esc(link(entry.path,params))}">${esc(entry.label)}</a>` : `<span>${esc(entry.label)}</span>`}</li>`).join('')}</ol>`;
  }

  function glassCard(child,params) {
    const {glass} = child;
    const selected = params.get('glass')===glass.id || (!params.get('glass') && params.get('glass_color')===glass.color);
    const color = colorById.get(glass.color);
    return `<a class="shower-appearance-card shower-glass-card${selected ? ' is-selected' : ''}" href="${esc(link(child.path,params))}">
      ${glassSample(glass)}<div class="shower-appearance-copy"><span class="shower-sample-label">Образец оттенка${color ? ' · '+esc(color.label) : ''}</span><h3>${esc(child.title)}</h3><span class="shower-appearance-footer"><span>Подобрать фурнитуру</span></span></div>
    </a>`;
  }

  function finishCard(child,params) {
    const finish = child.hardwareColor;
    return `<a class="shower-appearance-card shower-hardware-card${params.get('hardware_color')===finish.id ? ' is-selected' : ''}" href="#${esc(child.path)}">
      ${finishSample(finish)}<div class="shower-appearance-copy"><span class="shower-sample-label">Образец отделки</span><h3>${esc(finish.label)}</h3><span class="shower-appearance-footer"><span>Выбрать сочетание</span></span></div>
    </a>`;
  }

  function page(selection,params=new URLSearchParams()) {
    const {node,stage} = selection;
    if(stage==='finish') return renderConfiguration(node,selection.params,selection);
    const selected = asParams(params);
    for(const [key,value] of selection.params) selected.set(key,value);
    const trail = crumb(selection.trail.filter(item=>item.path!=='/').map(item=>[item.title,item.path===selection.path ? null : '#'+item.path]));
    const parentPath = stage==='glass' ? variantPath(node,selection.glassType.id) : node.path;
    const backLabel = stage==='glass' ? 'К вариантам стекла' : 'К конструкции';
    const heading = stage==='glass' ? 'Сочетайте стекло с фурнитурой' : 'Выберите цвет и поверхность';
    const children = selection.children || [];
    const description = stage==='glass'
      ? 'Выбранное стекло можно сочетать с каждой из этих отделок. Откройте сочетание, чтобы указать размеры и добавить его в проект.'
      : 'Каждый вариант открывает выбор цвета фурнитуры для этой конструкции.';
    return `${trail}<section class="selection-page shower-variant-page">
      <div class="selection-toolbar"><a class="selection-back" href="${esc(link(parentPath,selected))}">${esc(backLabel)}</a><a class="selection-map" href="#/catalog/showers">Все душевые </a></div>
      ${steps(selection,selected)}
      <header class="selection-heading"><span class="eyebrow">ДУШЕВЫЕ / ОФОРМЛЕНИЕ</span><h1>${esc(selection.title)}</h1><p>${esc(selection.intro || description)}</p></header>
      <div class="shower-variant-layout">
        <aside class="shower-variant-reference"><figure>${photoMarkup(node,{eager:true})}<figcaption>Базовая схема конструкции. Выбранные материалы и отделка показаны на образцах.</figcaption></figure>${summary(node,selected)}<a class="shower-change-geometry" href="#${esc(node.path)}">Посмотреть конструкцию </a></aside>
        <section class="shower-variant-choices" aria-labelledby="shower-variant-choices-title"><div class="shower-appearance-heading"><div><h2 id="shower-variant-choices-title">${esc(heading)}</h2><p>${esc(description)}</p></div></div>
          <div class="shower-appearance-grid ${stage==='glass' ? 'shower-hardware-grid' : 'shower-glass-grid'}">${children.map(child=>stage==='glass' ? finishCard(child,selected) : glassCard(child,selected)).join('')}</div>
          <p class="shower-appearance-note">${stage==='glass' ? 'Образцы передают цвет отделки, а не конкретные элементы фурнитуры. Состав и доступность единого комплекта согласуем по проекту.' : 'Оттенки на экране ориентировочные. Материал, толщину и возможность обработки подтвердим по образцу и размерам конструкции.'}</p>
        </section>
      </div>
      <div class="shower-appearance-other"><h2>Другой вид стекла для этой конструкции</h2><div class="shower-type-links">${glassTypesFor(node).map(type=>`<a href="${esc(link(variantPath(node,type.id),selected))}"${type.id===selection.glassType.id ? ' aria-current="true"' : ''}>${esc(type.label)}</a>`).join('')}</div></div>
    </section>`;
  }

  return {selector,page,summary};
}
