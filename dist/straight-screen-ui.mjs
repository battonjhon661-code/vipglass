import {glassVariantsFor,finishesFor,showerGlassTypes} from './shower-variants.mjs?v=blue-actions-1';
import {variantPath} from './shower-variant-routes.mjs?v=blue-actions-1';
import {nodeTrail} from './catalog-tree.mjs?v=blue-actions-1';
import {showerVisual,showerReferenceVisual} from './shower-visual.mjs?v=blue-actions-1';
import {isStraightScreenNode} from './straight-screen-state.mjs?v=blue-actions-1';
import {glassSampleVisual} from './straight-screen-samples.mjs?v=blue-actions-1';

const safeTone = tone => /^#[\da-f]{3,8}$/i.test(String(tone)) ? tone : '#edf2f4';
const selectionLabel = (label,selected) => label+(selected ? ' — выбрано' : '');
const typeDescriptions = Object.freeze({
  'smooth-clear':'Осветлённое CrystalVision. Свет и открытое пространство.',
  'smooth-tinted':'Прозрачное стекло с бронзовым, графитовым или тёмным оттенком.',
  satin:'Мягкая матовая поверхность в бесцветном и тонированных вариантах.',
  sandblasted:'Равномерное матирование по всей поверхности стекла.',
  'partial-matte':'Матовые полосы или отдельные зоны на прозрачной основе.',
  fluted:'Линейный рельеф и выразительная игра света.',
  patterned:'Геометрический, органический или мелкозернистый рисунок.',
});
const glassForType = (glasses,type,selected) => selected.type===type ? selected : glasses.find(item=>item.type===type&&item.color===selected.color)||glasses.find(item=>item.type===type);
const typeDescription = (type,glasses) => type==='smooth-tinted'&&!glasses.some(item=>item.type===type&&item.color==='dark')
  ? 'Прозрачное стекло с бронзовым или графитовым оттенком.' : typeDescriptions[type]||'';


/** A designed product page with one persistent choice state. The router owns history. */
export function createStraightScreenUI({esc,crumb,renderOrderForm,renderSpecifications=()=>'',renderSupportingBlocks=()=>''}) {
  const text = value => esc(String(value ?? ''));
  const paragraphs = content => Array.isArray(content.paragraphs) ? content.paragraphs : [];
  const tagMarkup = content => (content.tags || []).map(tag=>`<span>${text(tag)}</span>`).join('');
  const surfaceMarkup = (glass,hook='data-straight-surface') => {
    const sample=glassSampleVisual(glass);
    return `<img ${hook} data-straight-glass-image data-glass="${text(glass.id)}" class="straight-sample-image" src="${text(sample.src)}" alt="${text(sample.alt)}" width="${sample.width}" height="${sample.height}" loading="lazy" decoding="async">`;
  };
  const updateSample = (image,glass) => {
    const sample=glassSampleVisual(glass);
    if(image.getAttribute('src')!==sample.src)image.setAttribute('src',sample.src);
    image.setAttribute('alt',sample.alt);image.setAttribute('width',String(sample.width));image.setAttribute('height',String(sample.height));image.dataset.glass=glass.id;
  };
  const selectedLabels = (glass,finish) => `<dl class="straight-selected-labels"><div><dt>Стекло</dt><dd data-straight-glass-label>${text(glass.label)}</dd></div><div><dt>Отделка фурнитуры</dt><dd data-straight-finish-label>${text(finish.label)}</dd></div></dl>`;
  const imageButton = (visual,{hero=false,reference=false}={}) => `<button type="button" class="straight-image-button" data-straight-enlarge${reference?' data-shower-reference':''} data-resource-src="${text(visual.src)}" data-resource-alt="${text(visual.alt)}" data-caption="${text(visual.alt)}" aria-label="${reference?'Увеличить изображение базовой конструкции':'Увеличить изображение выбранной конструкции'}"><img ${reference?'data-shower-reference-image':'data-straight-image'} src="${text(visual.src)}" alt="${text(visual.alt)}" width="${visual.width||1024}" height="${visual.height||1024}" loading="${hero?'eager':'lazy'}" decoding="async"${hero?' fetchpriority="high"':''}><span class="straight-image-hint">Рассмотреть крупнее</span></button>`;

  function articleMarkup(content) {
    const article = content.article;
    if(!article)return `<h3 data-straight-article-heading>${text(content.sectionHeading)}</h3>${paragraphs(content).map(p=>`<p>${text(p)}</p>`).join('')}<div class="straight-tags" data-straight-tags>${tagMarkup(content)}</div>`;
    return `<header class="straight-article-heading"><span class="eyebrow">МАТЕРИАЛЫ И ДЕТАЛИ ВЫБОРА</span><h3 data-straight-article-heading>${text(article.heading)}</h3>${article.intro?`<p class="straight-article-intro">${text(article.intro)}</p>`:''}</header>
      ${(article.sections||[]).map(section=>`<section class="straight-article-section" data-straight-article-section="${text(section.id||'')}"><h4>${text(section.title)}</h4>${(section.paragraphs||[]).map(p=>`<p>${text(p)}</p>`).join('')}${section.bullets?.length?`<ul>${section.bullets.map(item=>`<li>${text(item)}</li>`).join('')}</ul>`:''}</section>`).join('')}
      ${article.faq?.length?`<section class="straight-article-faq"><h4>Вопросы перед заказом</h4>${article.faq.map(item=>`<div class="straight-answer"><h5>${text(item.question)}</h5><p>${text(item.answer)}</p></div>`).join('')}</section>`:''}
${article.related?.length?`<nav class="straight-article-related" aria-label="Подробнее о материалах и конструкции">${article.related.filter(item=>typeof item.path==='string'&&item.path.startsWith('/')&&!item.path.startsWith('//')).map(item=>`<a href="${text(item.path)}">${text(item.label)} </a>`).join('')}</nav>`:''}
      <div class="straight-tags" data-straight-tags>${tagMarkup(content)}</div>`;
  }

  function typeCard(node,type,allGlass,glass,finish) {
    const target=glassForType(allGlass,type.id,glass),selected=glass.type===type.id;
    if(!target)return '';
    return `<a class="shower-appearance-card shower-type-card straight-type-card${selected?' is-selected':''}" href="${text(variantPath(node,target.type,target.id,finish.id))}" data-straight-choice="type" data-type="${text(type.id)}" data-glass="${text(target.id)}" data-finish="${text(finish.id)}" aria-label="${text(selectionLabel('Вид стекла: '+type.label,selected))}"${selected?' aria-current="true"':''}><span class="straight-type-image">${surfaceMarkup(target,'data-straight-type-surface')}</span><div class="shower-appearance-copy"><span class="shower-sample-label">Образец поверхности</span><h3>${text(type.label)}</h3><p>${text(typeDescription(type.id,allGlass))}</p><span class="shower-appearance-footer"><span data-straight-choice-action>${selected?'Выбрано':'Выбрать стекло'}</span></span></div></a>`;
  }

  function glassChip(node,glass,finish,selectedGlass) {
    const selected=selectedGlass.id===glass.id;
    return `<a class="straight-choice straight-glass-choice${selected?' is-selected':''}" href="${text(variantPath(node,glass.type,glass.id,finish.id))}" data-straight-choice="glass" data-glass="${text(glass.id)}" data-finish="${text(finish.id)}" aria-label="${text(selectionLabel('Стекло: '+glass.label,selected))}"${selected?' aria-current="true"':''}><span class="straight-choice-photo">${surfaceMarkup(glass,'data-straight-choice-sample')}</span><span class="straight-choice-label">${text(glass.label)}</span><span class="straight-check" aria-hidden="true">✓</span></a>`;
  }

  function finishCard(node,finish,glass,selectedFinish) {
    const selected = selectedFinish.id===finish.id;
    return `<a class="straight-choice straight-finish-choice${selected?' is-selected':''}" href="${text(variantPath(node,glass.type,glass.id,finish.id))}" data-straight-choice="finish" data-glass="${text(glass.id)}" data-finish="${text(finish.id)}" aria-label="${text(selectionLabel('Отделка фурнитуры: '+finish.label,selected))}"${selected?' aria-current="true"':''}><span class="straight-finish-swatch finish-${text(finish.id)}" style="--straight-tone:${safeTone(finish.swatch)}" aria-hidden="true"></span><span class="straight-choice-label">${text(finish.label)}</span><span class="straight-check" aria-hidden="true">✓</span></a>`;
  }

  function page(state) {
    const {node,glass,finish,content}=state,visual=showerVisual(node,glass,finish);
    const allGlass=glassVariantsFor(node),allFinishes=finishesFor(node);
    const original=isStraightScreenNode(node),trail=nodeTrail(node),parent=trail.at(-2);
    const breadcrumbs=[['Продукция','/catalog'],...trail.map((item,index)=>index===trail.length-1?[item.title]:[item.title,item.path])];
    const geometryCaption=node.preset?.configuration||node.title;
    const visualCaption=visual.caption||(original?'Визуализация выбранного оформления. Оттенок и фактуру уточняем по образцу.':'Иллюстрация выбранных материалов; геометрия и крепления уточняются по проекту.');
    const reference=original?null:showerReferenceVisual(node);
    const referenceMarkup=reference?`<div class="shower-reference-visual"><span class="eyebrow">ВИД КОНСТРУКЦИИ</span>${imageButton(reference,{hero:true,reference:true})}<p>${text(geometryCaption)}. Выбранные материалы показаны в иллюстрации ниже.</p><span class="eyebrow">ВЫБРАННЫЕ МАТЕРИАЛЫ</span></div>`:'';
    const groups=showerGlassTypes.map(type=>({...type,items:allGlass.filter(item=>item.type===type.id)})).filter(type=>type.items.length);
    return `${crumb(breadcrumbs)}<section class="selection-page selected-product straight-screen${original?'':' shower-product-general'}" data-straight-page data-node="${text(node.path)}" data-straight-path="${text(state.path)}" data-selected-glass="${text(glass.id)}" data-selected-finish="${text(finish.id)}">
      <nav class="selection-toolbar" aria-label="Навигация по душевым"><a class="selection-back" href="${text(node.parentPath)}"><span>${text(original?'Все конструкции Walk-in':'Все решения: '+(parent?.title||'Душевые'))}</span></a><a class="selection-map" href="/catalog/showers">Все душевые </a></nav>
      <header class="selection-heading straight-heading"><span class="eyebrow">${text(original?'WALK-IN / ПРЯМОЙ ЭКРАН':'ДУШЕВЫЕ / '+(parent?.title||node.title).toUpperCase())}</span><h1 id="straight-product-title" data-straight-h1>${text(content.h1)}</h1><p data-straight-lead>${text(content.lead)}</p></header>
      <section class="shower-appearance-selector straight-materials-catalog" aria-labelledby="straight-materials-title" data-straight-materials-catalog><div class="shower-appearance-heading"><div><span class="eyebrow">МАТЕРИАЛЫ</span><h2 id="straight-materials-title">Выберите стекло.<br>Затем — цвет фурнитуры.</h2></div><p>Рассмотрите виды стекла на крупных образцах. Оттенки и отделку креплений можно выбрать ниже, рядом с вашей конструкцией.</p></div><div class="shower-appearance-grid shower-types-grid">${groups.map(type=>typeCard(node,type,allGlass,glass,finish)).join('')}</div><p class="shower-appearance-note">На карточках показаны образцы стекла. Выбранный вид применяется к конструкции; цвет и фактуру уточняем по образцу материала.</p></section>
      <nav class="straight-page-nav" aria-label="На этой странице"><a href="#straight-materials-title" data-scroll="straight-materials-title"><span>01</span> Материалы</a><a href="#straight-glass-title" data-scroll="straight-glass-title"><span>02</span> Цвета и отделка</a><a href="#straight-order-title" data-scroll="straight-order-title"><span>03</span> Размеры и комплектация</a><a href="#straight-reading" data-scroll="straight-reading"><span>04</span> О решении</a></nav>
      <section class="straight-hero" aria-labelledby="straight-combination-title"><figure class="straight-hero-visual">${referenceMarkup}${imageButton(visual,{hero:original})}<figcaption>${selectedLabels(glass,finish)}<p data-straight-visual-caption>${text(visualCaption)}</p></figcaption><a class="straight-material-link" data-straight-material-link href="${text(glass.materialPath)}">Подробнее о выбранном стекле </a></figure><div class="straight-hero-copy">
        <section class="straight-selected-summary" aria-label="Выбранное оформление"><span class="eyebrow">ВАШЕ СОЧЕТАНИЕ</span><h2 id="straight-combination-title" class="straight-combination-name" data-straight-section-heading>${text(content.sectionHeading)}</h2><p class="straight-hero-description" data-straight-intro-paragraph>${text(paragraphs(content)[0]||content.lead)}</p><div class="straight-surface-demo"><div class="straight-surface-frame">${surfaceMarkup(glass)}<span class="straight-surface-label">Выбранная поверхность</span></div>${selectedLabels(glass,finish)}</div></section>
        <section class="straight-chooser" aria-label="Подбор стекла и отделки"><fieldset class="straight-choice-fieldset" aria-describedby="straight-glass-help"><legend id="straight-glass-title"><span>01</span> Выберите стекло</legend><p class="straight-choice-help" id="straight-glass-help">${original?'Все оттенки и поверхности доступны здесь.':'Здесь представлены варианты стекла для этой конструкции.'} Выбор изменит изображение и описание конструкции.</p><div class="straight-glass-groups">${groups.map(type=>`<section class="straight-glass-group" aria-labelledby="straight-type-${text(type.id)}"><h3 id="straight-type-${text(type.id)}">${text(type.label)}</h3><div class="straight-glass-grid">${type.items.map(item=>glassChip(node,item,finish,glass)).join('')}</div></section>`).join('')}</div><p class="straight-availability" data-straight-glass-note>${text(glass.availabilityNote)}</p></fieldset>
          <fieldset class="straight-choice-fieldset straight-finish-fieldset" aria-describedby="straight-finish-help"><legend id="straight-finish-title"><span>02</span> Отделка фурнитуры</legend><p class="straight-choice-help" id="straight-finish-help">${allFinishes.length} отделок ${original?'для профиля и стабилизатора':'фурнитуры для выбранного решения'}. Выбранный металл появится на изображении конструкции.</p><div class="straight-finish-grid">${allFinishes.map(item=>finishCard(node,item,glass,finish)).join('')}</div><p class="straight-availability" data-straight-finish-note>${text(finish.availabilityNote)}</p></fieldset><p class="straight-selection-status" data-straight-status role="status" aria-live="polite" aria-atomic="true">Выбрано: ${text(glass.label)} · ${text(finish.label)}</p></section>
      </div></section>
      <section class="straight-order" aria-labelledby="straight-order-title"><div class="straight-order-intro"><span class="eyebrow">03 / ВАШ ПРОЕКТ</span><h2 id="straight-order-title">${original?'Экран':'Конструкция'} по вашим<br><em>размерам.</em></h2><p>Сохраните выбранное сочетание и укажите размеры. Детали исполнения можно уточнить при подготовке проекта.</p><figure class="straight-order-selection"><div class="straight-order-material-photo">${surfaceMarkup(glass)}</div><figcaption><span class="straight-order-caption">ВЫБРАННОЕ СОЧЕТАНИЕ</span>${selectedLabels(glass,finish)}</figcaption></figure><details class="straight-order-specs"><summary>Характеристики конструкции <span aria-hidden="true">+</span></summary><div data-straight-specifications>${renderSpecifications(state)}</div></details></div><div class="straight-order-form">${renderOrderForm(state)}</div></section>
      <section class="straight-showcase" id="straight-reading" aria-labelledby="straight-space-title"><div class="straight-section-top"><div><span class="eyebrow">04 / ВАШЕ ПРОСТРАНСТВО</span><h2 id="straight-space-title">Такое решение<br>в пространстве</h2></div><p>Что меняется с выбранным стеклом и отделкой. На что обратить внимание ${original?'в вашей ванной':'при подготовке помещения'}.</p></div><div class="straight-layout"><figure class="straight-preview">${imageButton(visual)}<figcaption>${selectedLabels(glass,finish)}<p>${text(original?'Один неподвижный экран и открытый вход. На изображении — выбранное оформление.':geometryCaption+'. На изображении — выбранное оформление.')}</p></figcaption><a class="straight-material-link" data-straight-material-link href="${text(glass.materialPath)}">Подробнее о выбранном стекле </a></figure><article class="straight-story straight-story-details" data-straight-details>${articleMarkup(content)}</article></div></section>
      <div class="straight-supporting-blocks" data-straight-supporting>${renderSupportingBlocks(state)}</div>
    </section>`;
  }

  /** Update visuals and editorial copy, retaining forms, image nodes and choice anchors. */
  function update(rootElement,state) {
    const root=rootElement.matches?.('[data-straight-page]')?rootElement:rootElement.querySelector('[data-straight-page]');
    if(!root||root.dataset.node!==state.node.path)return false;
    const {node,glass,finish,content}=state,visual=showerVisual(node,glass,finish);
    const setText=(selector,value)=>root.querySelectorAll(selector).forEach(element=>{element.textContent=String(value??'');});
    root.dataset.straightPath=state.path;root.dataset.selectedGlass=glass.id;root.dataset.selectedFinish=finish.id;
    setText('[data-straight-h1]',content.h1);setText('[data-straight-lead]',content.lead);
    setText('[data-straight-section-heading]',content.sectionHeading);setText('[data-straight-intro-paragraph]',paragraphs(content)[0]||content.lead);
    setText('[data-straight-glass-label]',glass.label);setText('[data-straight-finish-label]',finish.label);
    setText('[data-straight-visual-caption]',visual.caption||(isStraightScreenNode(node)?'Визуализация выбранного оформления. Оттенок и фактуру уточняем по образцу.':'Иллюстрация выбранных материалов; геометрия и крепления уточняются по проекту.'));
    setText('[data-straight-glass-note]',glass.availabilityNote);setText('[data-straight-finish-note]',finish.availabilityNote);
    for(const sample of root.querySelectorAll('[data-straight-surface]'))updateSample(sample,glass);
    const details=root.querySelector('[data-straight-details]');if(details)details.innerHTML=articleMarkup(content);
    for(const img of root.querySelectorAll('[data-straight-image]')){if(img.getAttribute('src')!==visual.src)img.setAttribute('src',visual.src);img.setAttribute('alt',visual.alt);img.setAttribute('width',String(visual.width||1024));img.setAttribute('height',String(visual.height||1024));}
    for(const enlarge of root.querySelectorAll('[data-straight-enlarge]')){if(enlarge.hasAttribute('data-shower-reference'))continue;enlarge.setAttribute('data-resource-src',visual.src);enlarge.setAttribute('data-resource-alt',visual.alt);enlarge.setAttribute('data-caption',visual.alt);}
    for(const link of root.querySelectorAll('[data-straight-material-link]'))link.setAttribute('href',glass.materialPath);
    const glasses=new Map(glassVariantsFor(node).map(item=>[item.id,item]));
    const finishes=new Map(finishesFor(node).map(item=>[item.id,item]));
    for(const link of root.querySelectorAll('[data-straight-choice]')){
      const isType=link.dataset.straightChoice==='type',isGlass=link.dataset.straightChoice==='glass',type=isType?showerGlassTypes.find(item=>item.id===link.dataset.type):null;
      const choiceGlass=isType?glassForType([...glasses.values()],link.dataset.type,glass):isGlass?glasses.get(link.dataset.glass):glass,choiceFinish=isType||isGlass?finish:finishes.get(link.dataset.finish);
      if(!choiceGlass||!choiceFinish)continue;
      const selected=isType?choiceGlass.type===glass.type:isGlass?choiceGlass.id===glass.id:choiceFinish.id===finish.id;
      link.dataset.glass=choiceGlass.id;link.dataset.finish=choiceFinish.id;
      link.setAttribute('href',variantPath(node,choiceGlass.type,choiceGlass.id,choiceFinish.id));link.classList.toggle('is-selected',selected);
      link.setAttribute('aria-label',selectionLabel((isType?'Вид стекла: ':isGlass?'Стекло: ':'Отделка фурнитуры: ')+(isType?type.label:isGlass?choiceGlass.label:choiceFinish.label),selected));
      if(isType){const sample=link.querySelector('[data-straight-type-surface]');if(sample)updateSample(sample,choiceGlass);}
      if(selected)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');
      const action=link.querySelector('[data-straight-choice-action]');if(action)action.textContent=selected?'Выбрано':'Выбрать стекло';
    }
    for(const [name,value] of Object.entries({'construction-material':glass.materialPath,'hardware-finish-preference':finish.id}))for(const input of root.querySelectorAll(`[name="${name}"]`))input.value=value;
    for(const input of root.querySelectorAll('[name="construction-material"]'))input.setAttribute('data-glass-profile',glass.id);
    setText('[data-straight-status]',`Выбрано: ${glass.label} · ${finish.label}`);
    return true;
  }
  return {page,update};
}
