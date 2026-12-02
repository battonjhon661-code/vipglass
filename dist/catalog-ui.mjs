import {showerBranchMaterials,showerBranchArticle} from './shower-branch-ui.mjs?v=blue-actions-1';
import { categories, materialPolicy } from './catalog.mjs?v=blue-actions-1';
import { catalogRoots, rootById, nodesByPath, nodeTrail, solutionForNode, presetRows } from './catalog-tree.mjs?v=blue-actions-1';
import { photoMarkup, galleryMarkup } from './catalog-media.mjs?v=blue-actions-1';
import { getPageContent } from './page-content.mjs?v=blue-actions-1';
import {catalogDirectory,categoryPreview} from './catalog-directory.mjs?v=blue-actions-1';

/** Visible families and subtypes, with a dedicated page for every execution. */
export function createCatalogUI({esc, btn, crumb, field, modePicker, cta, heightLabel, hardwarePicker=()=>'', hardwareEntry=()=>'', materialPicker=()=>'', categoryFilter=()=>'', relatedPortfolio=()=>'',categoryNavigation=()=>'',specificationFields=()=>'',variantSelector=()=>'',variantSummary=()=>''}) {
  const titleFor = node => node.depth === 1 ? categories.find(c=>c.id===node.id).shortTitle : node.title;
  const countLabel = n => `${n} ${n%10===1&&n%100!==11?'вариант':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'варианта':'вариантов'}`;
  const concise = text => {
    const value=String(text||'').trim();
    if(value.length<=140)return value;
    const sentence=value.match(/^.*?[.!?](?:\s|$)/)?.[0]?.trim();
    return sentence&&sentence.length<=170?sentence:value.slice(0,137).replace(/\s+\S*$/,'')+'…';
  };
  function trail(node) {
    return crumb([['Продукция','#/catalog'],...nodeTrail(node).map(n=>[titleFor(n),n.path===node.path?null:n.url])]);
  }
  function toolbar(node) {
    const parent=nodesByPath.get(node.parentPath);
    return `<nav class="selection-toolbar" aria-label="Вернуться к выбору"><a class="selection-back" href="${parent?.url||'#/catalog'}"><span>${parent?esc(parent.title):'Все направления'}</span></a><a class="selection-map" href="#/structure">Структура продукции </a></nav>`;
  }
  function differences(node,siblings=[]) {
    if(!node.isLeaf)return [];
    const rows=presetRows(node), other=siblings.filter(s=>s!==node);
    return rows.filter(([label,value])=>other.some(s=>new Map(presetRows(s)).get(label)!==value)).slice(0,3);
  }
  function choiceCard(node,index=0,siblings=[],withPhoto=true) {
    const diff=differences(node,siblings), heading=node.depth===1?"h2":"h3";
    return `<a class="choice-card ${node.isLeaf?'choice-final':''} ${withPhoto?'':'choice-option'}" href="${node.url}" data-choice-path="${node.path}">${withPhoto?`<div class="choice-photo">${photoMarkup(node,{eager:index<2})}<span class="choice-number">${String(index+1).padStart(2,'0')}</span></div>`:`<span class="option-number" aria-hidden="true">${String(index+1).padStart(2,'0')}</span>`}<div class="choice-copy"><${heading}>${esc(titleFor(node))}</${heading}>${diff.length?`<dl class="choice-differences">${diff.map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`:`<p>${esc(node.depth===1 && node.id==="mirrors" ? "Зеркала с подсветкой, без рамы и в обрамлении. Выберите форму и обработку кромки." : concise(node.intro))}</p>`}${!node.isLeaf?categoryPreview(node,esc):''}<div class="choice-bottom"><span>${node.isLeaf?(node.modelKind&&node.modelKind!=='configuration'?'Вариант комплектации':'Размеры и заказ'):countLabel(node.leafCount)+' внутри раздела'}</span></div></div></a>`;
  }
  function categoryCard(category,index) { return choiceCard(rootById.get(category.id),index); }
  function finalCard(node,index=0) {
    return choiceCard(node,index,nodesByPath.get(node.parentPath)?.children||[]);
  }
  function choices(nodes,{optionsOnly=false}={}) {
    return `<div class="choice-grid ${nodes.length===2?'two-choices':''} ${optionsOnly?'related-choice-grid':''}" data-choice-count="${nodes.length}">${nodes.map((n,i)=>choiceCard(n,i,nodes,true)).join('')}</div>`;
  }
  function optionalGuide(node) {
    const content=getPageContent(node);
    return `<details class="choice-help"><summary>Что учесть при выборе <span aria-hidden="true">+</span></summary><div class="choice-help-body"><p>${esc(content.description)}</p><div class="consideration-grid">${content.considerations.map(c=>`<article><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></article>`).join('')}</div></div></details>`;
  }
  function branchFaq(node) {
    const questions = getPageContent(node).faq.slice(0, 4);
    if (!questions.length) return '';
    return `<section class="choice-faq" aria-label="Вопросы о выборе"><div class="choice-faq-intro"><span class="eyebrow">ПОЛЕЗНО ЗНАТЬ</span><h2>Частые вопросы</h2></div><div class="choice-faq-items">${questions.map(item=>`<details><summary>${esc(item.question)}<span aria-hidden="true">+</span></summary><p>${esc(item.answer)}</p></details>`).join('')}</div></section>`;
  }
  function projectInvite() {
    return `<aside class="selection-footer choice-project-invite" aria-label="Изготовление по чертежу"><div><h2>Не нашли свой вариант?</h2><p>Пришлите эскиз или описание. Подберём размеры, материал и исполнение под ваш проект.</p></div><a class="btn clear" href="/production">Изготовить по вашему ТЗ</a></aside>`;
  }
  function catalogHome() {
    return `${crumb([['Продукция']])}<section class="selection-page"><header class="selection-heading"><h1>Продукция</h1><p>Выберите тип изделия, чтобы посмотреть формы, материалы и варианты установки.</p></header>${choices(catalogRoots)}<div class="selection-footer"><a href="#/production" class="btn clear">Есть свой чертёж </a><a href="#/structure" class="selection-map">Посмотреть всю карту продукции</a></div></section>`;
  }
  function branchPage(node) {
    const root=rootById.get(node.category),terminal=node.children.every(n=>n.isLeaf);
    const prompt=terminal?'Все исполнения показаны отдельно. Выберите подходящее и задайте параметры в карточке.':'Все виды и их подвиды собраны ниже. Можно открыть общий раздел или сразу перейти к конкретной разновидности.';
    return `${trail(node)}${categoryNavigation(node)}<section class="selection-page">${toolbar(node)}<header class="selection-heading"><div class="selection-eyebrow"><span class="eyebrow">${esc(titleFor(root))} / ${terminal?'ИСПОЛНЕНИЕ':'ВЫБОР ВИДА'}</span><span class="selection-step">${countLabel(node.leafCount)}</span></div><h1>${esc(node.title)}</h1>${['partitions','showers'].includes(node.category)?`<p>${esc(node.intro)}</p>`:''}<p>${esc(prompt)}</p></header>${node.category==='showers'&&node.depth===1?'<div class="shower-catalog-layout"><aside class="shower-catalog-sidebar">'+categoryFilter(node.category)+'</aside><div class="shower-catalog-content">':node.depth===1?categoryFilter(node.category):''}${node.children.some(n=>!n.isLeaf)?catalogDirectory(node.children,{esc,photo:n=>photoMarkup(n),card:(n,i,withPhoto=true)=>choiceCard(n,i,nodesByPath.get(n.parentPath)?.children||[],withPhoto)}):choices(node.children,{context:node})}${node.category==='showers'&&node.depth===1?'</div></div>':''}${node.category==='showers'?showerBranchMaterials(node,esc):''}${node.depth===1?hardwareEntry(node.category):''}${node.category==='showers'?showerBranchArticle(node,esc):optionalGuide(node)}${branchFaq(node)}${projectInvite()}</section>`;
  }
  // Shared original product context, also used by the in-place straight-screen page.
  function supportingBlocks(node,{portfolioHTML}={}) {
    const parent=nodesByPath.get(node.parentPath),related=parent.children.filter(n=>n.path!==node.path),family=nodesByPath.get(node.ancestors[1])||parent,copy=getPageContent(node);
    return `${portfolioHTML??relatedPortfolio(node)}<div class="product-questions"><h2>Детали проекта</h2>${copy.faq.map(q=>`<details><summary>${esc(q.question)}</summary><p>${esc(q.answer)}</p></details>`).join('')}</div>${related.length?`<section class="selected-alternatives"><div class="alternatives-heading"><h2>Другие исполнения</h2><a class="selection-back" href="${parent.url}">${esc(parent.title)}</a></div>${choices(related,{optionsOnly:true})}</section>`:''}${family.path!==parent.path?`<section class="family-directory"><div class="section-top"><h2>Все виды: ${esc(family.title)}</h2><a class="selection-back" href="${family.url}">Открыть раздел</a></div>${catalogDirectory(family.children,{esc,photo:n=>photoMarkup(n),card:(n,i,withPhoto=true)=>choiceCard(n,i,nodesByPath.get(n.parentPath)?.children||[],withPhoto)})}</section>`:''}`;
  }
  function specifications(node) {
    const rows=presetRows(node).filter(([label])=>node.category!=='showers'||label!=='Стекло');
    return rows.length?`<dl class="selected-specs">${rows.map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`:'';
  }
  function leafPage(solution,{params=new URLSearchParams(),variant=null}={}) {
    const s=solution,node=s.treeNode,root=rootById.get(node.category),parent=nodesByPath.get(node.parentPath);
    const rows=presetRows(node).filter(([label])=>node.category!=='showers'||label!=='Стекло'),modes=s.modes,selected=modes.includes(node.preset?.mode)?node.preset.mode:modes[0];
    const appearanceFirst=node.category==='showers'&&!variant;
    const navigation=variant?`<nav class="selection-toolbar" aria-label="Вернуться к выбору"><a class="selection-back" href="#${esc(variant.trail.at(-2).path)}">Другой цвет фурнитуры</a><a class="selection-map" href="#${node.path}">Другой вид стекла</a></nav>`:toolbar(node);
    const related=parent.children.filter(n=>n.path!==node.path),family=nodesByPath.get(node.ancestors[1])||parent,copy=getPageContent(node);
    return `${variant?crumb(variant.trail.map(n=>[n.title,n.path===variant.path?null:"#"+n.path])):trail(node)}${categoryNavigation(node)}<section class="selection-page selected-product">${navigation}${appearanceFirst?`<header class="selection-heading"><span class="eyebrow">ДУШЕВЫЕ / ВЫБРАННАЯ КОНСТРУКЦИЯ</span><h1>${esc(node.title)}</h1><p>${esc(node.intro)}</p></header>${variantSelector(node,params)}`:''}<div class="leaf-layout"><div class="leaf-visual">${galleryMarkup(node)}${node.category==='showers'?'<p class="shower-appearance-note">Базовая схема конструкции. Выбранные материалы и отделка показаны на образцах.</p>':''}</div><div class="leaf-details"><div class="eyebrow">${esc(titleFor(root))} / ВЫБРАННОЕ ИСПОЛНЕНИЕ</div>${appearanceFirst?'<h2>Размеры и комплектация</h2>':`<h1>${esc(variant?.title||node.title)}</h1><p>${esc(node.intro)}</p>`}<div id="shower-selection-summary">${variantSummary(node,params)}</div>${rows.length?`<dl class="selected-specs">${rows.map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`:''}<form class="config-form" id="config-form" data-solution="${esc(s.id)}" data-node="${node.path}"><span class="eyebrow">РАЗМЕРЫ И ДЕТАЛИ ЗАКАЗА</span>${modePicker(modes,selected)}${materialPicker(s.category,node,params)}${hardwarePicker(s.category,node,params)}${specificationFields(node)}<div class="form-grid">${field(esc(s.sizeMode==='diameter'?'Диаметр':s.sizeMode==='side'?'Сторона':s.preset?.widthLabel||'Ширина')+', мм','width','','number','min="1" step="any" placeholder="По вашему размеру"')}${s.sizeMode==='axes'?field(heightLabel(s)+', мм','height','','number','min="1" step="any" placeholder="По вашему размеру"'):''}${field('Количество, шт.','quantity',1,'number','min="1" step="1" required')}${node.preset?.bevelWidthMm!==undefined?field('Ширина фацета, мм','bevel-width',node.preset.bevelWidthMm,'number',`min="0.1" step="any" ${node.preset.bevelWidthMm?'readonly':'required placeholder="По вашему чертежу"'}`):''}${field(s.category==='mirrors'?'Цвет зеркала / обрамления':'Отделка креплений','finish','','text','placeholder="Указать пожелание"')}<div class="field full"><label for="note">Ваши пожелания</label><textarea id="note" name="note" placeholder="Особенности пространства, установки и отделки…"></textarea></div></div><p class="form-note" style="margin:0 0 20px">${s.category==='mirrors'?'Прозрачные стеклянные элементы — Crystal Vision. Цвет зеркала и обрамления согласуется отдельно.':materialPolicy.base+'. Состав и крепления определяются по проекту.'}</p><button class="btn primary" type="submit">Добавить в мой проект <span>+</span></button><div class="added-confirmation" id="added-confirmation" hidden><span>Исполнение добавлено.</span><a href="#/project">Перейти в мой проект</a></div><p class="form-note">Размеры можно уточнить позже. Чертежи и фотографии добавляются в общем проекте.</p></form>${s.status==='structure'?'<p class="form-note">Возможность реализации выбранного сочетания и комплектацию подтвердим после изучения вашего проекта.</p>':''}</div></div>${supportingBlocks(node)}</section>`;
  }
  function visibleTree(nodes,current='') {
    return `<ul class="visible-tree">${nodes.map(n=>`<li class="${n.isLeaf?'tree-leaf':'tree-branch'}"><a href="${n.url}" ${n.path===current?'aria-current="page"':''}>${esc(n.title)}</a>${n.children.length?visibleTree(n.children,current):''}</li>`).join('')}</ul>`;
  }
  function structurePage() {
    return `${crumb([['Структура продукции']])}<section class="selection-page"><header class="selection-heading"><div class="eyebrow">ВСЕ РАЗДЕЛЫ ПРОДУКЦИИ</div><h1>Вся коллекция<br><em>на одной странице.</em></h1><p>Здесь можно увидеть полную структуру. Для последовательного выбора откройте раздел «Продукция» с карточками.</p><div class="button-row">${btn('Выбирать по карточкам','#/catalog')}</div></header><div class="map-grid">${catalogRoots.map(root=>`<section class="map-category"><h2><a href="${root.url}">${esc(titleFor(root))}</a></h2>${visibleTree(root.children)}</section>`).join('')}</div></section>`;
  }
  function directionNavigation(current='') {
    return `<nav class="catalog-direction-nav" aria-label="Все направления VIP Glass">${categories.map(c=>`<a href="/catalog/${c.id}" ${current===c.id?'aria-current="page"':''}>${esc(c.shortTitle)} </a>`).join('')}</nav>`;
  }
  function menu() {
    return catalogRoots.map((root,i)=>`<a class="menu-direction" href="${root.url}"><div>${photoMarkup(root,{small:true})}</div><span><strong>${esc(titleFor(root))}</strong><small>${countLabel(root.children.length)} для выбора</small></span></a>`).join('');
  }
  return {directionNavigation,categoryCard,catalogHome,branchPage,leafPage,structurePage,visibleTree,finalCard,menu,supportingBlocks,specifications};
}
