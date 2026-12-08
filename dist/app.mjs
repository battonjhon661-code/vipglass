import './blue-action-motion.mjs?v=polish-v7';
import {mountNavigation} from './atelier-nav.mjs?v=gallery-menu-2';
import {stylePage} from './atelier.mjs?v=blue-actions-1';
import {enhanceInternalCatalogue} from './internal-catalogue.mjs?v=gallery-1';
import {studioMarkup} from './home-markup.mjs?v=blue-actions-1';
import {mountStudioHome,leaveStudioHome} from './home-lifecycle.mjs?v=blue-actions-1';
import { categories, solutions, sourceNotes, materialPolicy } from './catalog.mjs?v=blue-actions-1';
import { catalogRoots, catalogNodes, nodesByPath, rootById, firstLeafBySolution, nodeTrail, solutionForNode, variantNote, searchCatalog } from './catalog-tree.mjs?v=blue-actions-1';
import { createCatalogUI } from './catalog-ui.mjs?v=polish-v7';
import { photoMarkup, mediaForNode, mediaAssets } from './catalog-media.mjs?v=blue-actions-1';
import {resourceNodes,resourceByPath,servicesRoot,materialsRoot,materialNodes,materialLeaves,serviceNodes,hardware,hardwareById,hardwareApplications,hardwareFor,hardwareTypeByPath,hardwareTypesFor,searchResources,resourcePhoto,resourceNote,hardwareNote,normalizeMaterialFilterParams} from './resource-catalog.mjs?v=blue-actions-1';
import {createResourceUI} from './resource-ui.mjs?v=blue-actions-1';
import {createHardwareUI} from './hardware-ui.mjs?v=blue-actions-1';
import {isHardwareCompatibleWithConstruction,showerFinishPreference} from './shower-hardware.mjs?v=blue-actions-1';
import {createPortfolioUI} from './portfolio-ui.mjs?v=blue-actions-1';
import {getPortfolioProjects,isPortfolioMediaURL} from './portfolio-data.mjs?v=blue-actions-1';
import {createContentEditor} from './content-editor.mjs?v=blue-actions-1';
import {createJournalUI} from './journal-ui.mjs?v=blue-actions-1';
import {journalRoutes} from './journal-data.mjs?v=blue-actions-1';
import {createProjectMap} from './project-map.mjs?v=blue-actions-1';
import {createLocationUI} from './location-ui.mjs?v=blue-actions-1';
import {createPartitionsUI} from './partitions-ui.mjs?v=blue-actions-1';
import {createShowerUI,normalizeShowerFilterParams} from './shower-ui.mjs?v=blue-actions-1';
import {createShowerVariantUI} from './shower-variant-ui.mjs?v=blue-actions-1';
import {resolveShowerVariant,variantPath} from './shower-variant-routes.mjs?v=blue-actions-1';
import {glassVariantsFor} from './shower-variants.mjs?v=blue-actions-1';
import {getStraightScreenState,isStraightScreenNode,isShowerProductNode} from './straight-screen-state.mjs?v=blue-actions-1';
import {createStraightScreenUI} from './straight-screen-ui.mjs?v=blue-actions-1';
import {straightVisual} from './straight-screen-visual.mjs?v=blue-actions-1';
import {showerVisual} from './shower-visual.mjs?v=blue-actions-1';
import {renderShowerOrderForm} from './shower-order-form.mjs?v=blue-actions-1';
import { normalizeSearch, searchSolutions, filterSolutions, makeProjectText, makeZip } from './project-utils.mjs?v=blue-actions-1';
import {normalizeSavedProject,retiredHardwareRoutes} from './project-state.mjs?v=blue-actions-1';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cats=new Map(categories.map(c=>[c.id,c])), sols=new Map(solutions.map(s=>[s.id,s]));
const blank=()=>({items:[],hardwarePreferences:[],description:'',name:'',contact:''});
let project=blank(), files=[], toastTimer, routeState={};
try{const p=JSON.parse(localStorage.getItem('vipglass-project-v1')||'null');if(p&&Array.isArray(p.items)){project=normalizeSavedProject(p,{solutionsById:sols,hardwareById,nodesByPath,resolveShowerVariant});if(JSON.stringify(p)!==JSON.stringify(project))localStorage.setItem?.('vipglass-project-v1',JSON.stringify(project));}}catch{}
const art=(key,cls='')=>`<div class="art ${key==='canopies'?'canopies':`sheet ${esc(key)}`} ${cls}" role="img" aria-label="Концептуальная визуализация: ${esc(cats.get(key)?.shortTitle||'осветлённое стекло')}"></div>`;
const crumb=(links)=>`<nav class="breadcrumbs" aria-label="Навигационная цепочка"><a href="#/">Главная</a>${links.map(([label,url])=>`<span>/</span>${url?`<a href="${url}">${esc(label)}</a>`:`<span aria-current="page">${esc(label)}</span>`}`).join('')}</nav>`;
const btn=(label,url,style='primary')=>`<a class="btn ${style}" href="${url}">${label}</a>`;
const categoryUrl=c=>`#/catalog/${c.id}`;
const groupUrl=(c,g)=>`#/catalog/${c.id}/${g.id}`;
const solutionUrl=s=>s.treeNode?.url||firstLeafBySolution.get(s.id)?.url||`#/solution/${s.id}`;
const groupsCount=c=>solutions.filter(s=>s.category===c.id).length;
const materialText=materialPolicy.base;
const inGroup=(s,id)=>s.group===id||(s.groups||[]).includes(id);
const heightLabel=s=>s?.preset?.heightLabel||(s?.category==='canopies'?'Вылет':s?.id==='stairs-glass-steps-parts'?'Глубина':'Высота');
function categoryCard(c,i){return deepUI.categoryCard(c,i)}

const steps=()=>`<div class="process"><article><span class="step-number">01 / ЗАМЫСЕЛ</span><h3>Начинаем с пространства</h3><p>Планировка, фотографии, эскиз или просто идея. Важно понять задачу и ожидаемый результат.</p></article><article><span class="step-number">02 / ДЕТАЛИ</span><h3>Собираем решение</h3><p>Геометрия, стекло, крепления и отделка складываются в единый проект.</p></article><article><span class="step-number">03 / ИЗГОТОВЛЕНИЕ</span><h3>Переносим идею в материал</h3><p>Изготовление начинается после согласования размеров, комплектации и чертежей.</p></article><article><span class="step-number">04 / ВОПЛОЩЕНИЕ</span><h3>Доводим до вашего формата</h3><p>Конструкция с доставкой и монтажом или готовые детали для самостоятельной комплектации.</p></article></div>`;
const cta=()=>`<section class="section cta-section"><div><div class="eyebrow">СЛЕДУЮЩИЙ ШАГ</div><h2 style="margin-top:18px">Начнём с <em>вашей идеи.</em></h2></div>${btn('Собрать мой проект','#/project')}</section>`;
const resourceUI=createResourceUI({esc,btn,crumb,field});
const hardwareUI=createHardwareUI({esc,btn,crumb});
const portfolioUI=createPortfolioUI({esc,btn,crumb});
const journalUI=createJournalUI({esc,btn,crumb});
const contentEditor=createContentEditor({esc,btn,crumb});
const projectMap=createProjectMap({esc,btn,crumb});
const locationUI=createLocationUI({esc,btn,crumb});
let showerUI,partitionsUI,showerVariantUI;
const straightUI=createStraightScreenUI({esc,crumb,renderOrderForm:straightOrderForm,renderSpecifications:state=>deepUI.specifications(state.node),renderSupportingBlocks:state=>deepUI.supportingBlocks(state.node,{portfolioHTML:''})});
const deepUI=createCatalogUI({esc,art,btn,crumb,field,modePicker,cta,heightLabel,hardwarePicker:hardwareUI.picker,hardwareEntry:hardwareUI.entry,materialPicker:(category,node,params)=>showerUI.materialPicker(category,node,params),categoryFilter:category=>category==='showers'?showerUI.filterForm(routeState.params):'',variantSelector:(node,params)=>showerVariantUI.selector(node,params),variantSummary:(node,params)=>node.category==='showers'?showerVariantUI.summary(node,params):'',categoryNavigation:node=>partitionsUI?.systemNavigation(node)||'',specificationFields:node=>partitionsUI?.specificationFields(node)||'',relatedPortfolio:node=>`<div id="related-portfolio">${portfolioUI.related(node)}</div>`});
showerUI=createShowerUI({esc,btn,crumb,finalCard:deepUI.finalCard});
showerVariantUI=createShowerVariantUI({esc,btn,crumb,renderConfiguration:(node,params,variant)=>deepUI.leafPage(solutionForNode(node),{params,variant})});
partitionsUI=createPartitionsUI({esc,btn,crumb,finalCard:deepUI.finalCard});
function home(){return studioMarkup;}
function catalogHome(){return deepUI.catalogHome()}
function categoryPage(c){return deepUI.branchPage(rootById.get(c.id))}
function solutionWord(n){return n%10===1&&n%100!==11?'решение':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'решения':'решений'}
function groupPage(c,g){return deepUI.branchPage(legacyGroupNode(c,g))}
function field(label,name,value='',type='text',extra=''){return `<div class="field"><label for="${name}">${label}</label><input id="${name}" name="${name}" type="${type}" value="${esc(value)}" ${extra}></div>`}
function modePicker(modes= ['installation','parts'],selected='installation'){return `<div class="mode-picker">${modes.map(m=>`<label><input type="radio" name="mode" value="${m}" ${m===selected?'checked':''}><span>${m==='installation'?'Изделие с монтажом':'Изготовление деталей'}<small>${m==='installation'?'Конструкция для вашего пространства':'Стекло и зеркала по вашему заданию'}</small></span></label>`).join('')}</div>`}
function leafPage(s){const node=s.treeNode||firstLeafBySolution.get(s.id);return node?deepUI.leafPage(solutionForNode(node),{params:routeState.params}):notFound()}
function productionPage(){return resourceUI.page(servicesRoot,new URLSearchParams())}
function approachPage(){return `${crumb([['Как мы работаем']])}<section class="page-intro"><div class="eyebrow">VIP GLASS / ПОДХОД</div><h1>За красивой формой —<br><em>точные решения.</em></h1><p>Размер, материал, крепление и соседние поверхности связаны друг с другом. Поэтому каждый заказ начинается с понимания пространства.</p></section><section class="section" style="padding-top:25px">${steps()}<div class="context-panel"><h3>Два формата работы</h3><p>Первый — изделие с доставкой и монтажом. Второй — изготовление деталей по размерам или чертежам для тех, кто самостоятельно комплектует и устанавливает конструкцию. Выбрать формат можно в карточке решения.</p></div></section><section class="section" style="padding-top:0"><div class="section-top"><h2>Что помогает<br><em>начать предметно.</em></h2></div><div class="service-list"><article><h3>Фотографии пространства</h3><p>Общий вид, проёмы, места примыкания и детали, которые важно учесть.</p></article><article><h3>План и размеры</h3><p>Эскиз, дизайн-проект или рабочий чертёж с известными размерами.</p></article><article><h3>Представление о результате</h3><p>Референс, выбранное решение, нужная прозрачность и характер отделки.</p></article></div></section>${cta()}`}
function projectPage(){return `${crumb([['Мой проект']])}<section class="page-intro"><div class="eyebrow">ВАША ПОДБОРКА / ${project.items.length} ПОЗИЦИЙ</div><h1>Соберём <em>вашу идею.</em></h1><p>Выбранные решения, размеры и чертежи в одном месте. Проект можно дополнить, сохранить и подготовить к обсуждению.</p></section><section class="section" style="padding-top:10px"><div class="brief-page"><div><div id="project-items">${project.items.length?project.items.map(projectItem).join(''):`<div class="project-empty"><h3>Начните с решения<br>или собственного задания.</h3><p>Добавьте изделия из раздела «Продукция» — либо сразу опишите, что вам нужно. Выбор готового типа конструкции необязателен.</p><div class="button-row">${btn('Смотреть продукцию','#/catalog')}${btn('Изготовить по ТЗ','#/production','clear')}</div></div>`}</div><div class="button-row">${btn('Добавить конструкцию','#/catalog','clear')}${btn('Материал','#/materials','clear')}${btn('Обработку','#/production','clear')}</div>${projectHardwarePreferences()}</div><aside class="project-summary"><h3>Задание к проекту</h3><div class="field"><label for="project-description">Что важно учесть</label><textarea id="project-description" data-project-field="description" placeholder="Пространство, задачи, общий замысел и пожелания…">${esc(project.description)}</textarea></div><div class="form-grid"><div class="field"><label for="project-name">Ваше имя</label><input id="project-name" data-project-field="name" autocomplete="name" value="${esc(project.name)}" placeholder="Необязательно"></div><div class="field"><label for="project-contact">Контакт для обсуждения</label><input id="project-contact" data-project-field="contact" value="${esc(project.contact)}" placeholder="Необязательно"></div></div><div class="attachment-box"><label for="project-files">Чертежи и фотографии</label><input type="file" id="project-files" multiple accept=".pdf,.png,.jpg,.jpeg,.webp,.heic,.dwg,.dxf,.doc,.docx,.xlsx,.xls,.zip,.step,.stp"><p>До 50 МБ на файл, до 100 МБ всего. Файлы войдут в скачанный архив.</p><ul class="file-list" id="file-list">${fileList()}</ul></div><div class="project-actions"><button class="btn primary" data-action="export-project">Скачать проект и файлы </button><button class="btn clear" data-action="export-text">Скачать только задание </button></div><p class="live-save" id="save-state">Текст и подборка сохраняются в этом браузере.</p><p class="form-note">Отправка заявки в компанию в этой версии ещё не подключена. Скачайте подборку, чтобы сохранить её для обсуждения. Вложения сохраняются в скачанном архиве; после обновления страницы их нужно приложить заново.</p></aside></div></section>`}
function projectItem(item,index){const s=sols.get(item.id),resource=resourceByPath.get(item.resourcePath);return `<article class="project-item" data-uid="${esc(item.uid||index)}">${s||resource?`<a class="project-item-photo" href="${esc(item.url||resource?.url||solutionUrl(s))}">${resource?resourcePhoto(resource,{small:true}):isShowerProductNode(nodesByPath.get(item.catalogPath))&&item.glassProfile&&item.hardwareFinishPreference?`<img src="${esc(showerVisual(nodesByPath.get(item.catalogPath),item.glassProfile,item.hardwareFinishPreference).src)}" alt="${esc(showerVisual(nodesByPath.get(item.catalogPath),item.glassProfile,item.hardwareFinishPreference).alt)}" loading="lazy" width="1024" height="1024">`:photoMarkup(nodesByPath.get(item.catalogPath)||s,{small:true})}</a>`:''}<div class="project-item-head"><h3>${s||resource?`<a href="${esc(item.url||resource?.url||solutionUrl(s))}">${esc(item.title||resource?.title||s.title)}</a>`:esc(item.title||'Изготовление по ТЗ')}</h3><button class="remove-button" data-remove="${index}">Удалить</button></div><div class="item-meta">${item.kind==='material'?'Материал в составе задания':item.kind==='service'?'Услуга обработки':item.mode==='parts'?'Изготовление деталей по ТЗ':'Изделие с монтажом'}${s?' · '+esc(cats.get(s.category).shortTitle):''}</div><div class="form-grid"><div class="field"><label for="pw-${index}">${esc(item.widthLabel||'Ширина')}, мм</label><input id="pw-${index}" type="number" min="1" step="any" data-item="${index}" data-field="width" value="${esc(item.width)}"></div>${['diameter','side'].includes(item.sizeMode)?'':`<div class="field"><label for="ph-${index}">${esc(item.heightLabel||heightLabel(s))}, мм</label><input id="ph-${index}" type="number" min="1" step="any" data-item="${index}" data-field="height" value="${esc(item.height)}"></div>`}<div class="field"><label for="pq-${index}">Количество</label><input id="pq-${index}" type="number" min="1" step="1" data-item="${index}" data-field="quantity" required value="${esc(item.quantity??1)}"></div></div><div class="field"><label for="pn-${index}">Детали исполнения</label><textarea id="pn-${index}" data-item="${index}" data-field="note">${esc(item.note)}</textarea></div></article>`}
function projectHardwarePreferences(){const items=project.hardwarePreferences||[];if(!items.length)return '';return `<section class="project-hardware"><h2>Пожелания к фурнитуре</h2><p>Эти элементы подбираются в составе конструкций проекта.</p>${items.map((item,i)=>`<article><div><a href="#/hardware/item/${esc(item.id)}"><strong>${esc(item.title)}</strong></a><p>${esc(item.finishLabel||'Отделка уточняется')}${item.note?' · '+esc(item.note):''}</p></div><button type="button" data-remove-hardware="${i}" aria-label="Удалить пожелание: ${esc(item.title)}">Удалить</button></article>`).join('')}</section>`;}
function fileList(){return files.map((f,i)=>`<li><span>${esc(f.name)} · ${(f.size/1024/1024).toFixed(1)} МБ</span><button data-remove-file="${i}" aria-label="Убрать ${esc(f.name)}">×</button></li>`).join('')}
function structurePage(){const resourceTree=nodes=>`<ul class="visible-tree">${nodes.map(n=>`<li><a href="${n.url}">${esc(n.title)}</a>${n.children.length?resourceTree(n.children):''}</li>`).join('')}</ul>`;return deepUI.structurePage()+`<section class="selection-page expanded-sitemap"><div class="map-grid">${[servicesRoot,materialsRoot].map(root=>`<section class="map-category"><h2><a href="${root.url}">${esc(root.title)}</a></h2>${resourceTree(root.children)}</section>`).join('')}<section class="map-category"><h2><a href="#/hardware">Фурнитура</a></h2><ul class="visible-tree">${hardwareApplications.map(a=>`<li><a href="#/hardware/${a.id}">${esc(a.title)}</a></li>`).join('')}</ul></section></div></section>`;}
function notFound(){return `<section class="section"><div class="eyebrow">СТРАНИЦА НЕ НАЙДЕНА</div><h1 style="margin:25px 0">Вернёмся <em>к выбору.</em></h1><p>Этот адрес не соответствует странице продукции.</p><div class="button-row">${btn('Смотреть продукцию','#/catalog')}</div></section>`}
function legacyGroupNode(c,g){
 const root=rootById.get(c.id);
 const exact=catalogNodes.find(n=>n.category===c.id&&!n.isLeaf&&n.id===g.id);
 if(exact)return exact;
 const source=solutions.find(s=>s.category===c.id&&inGroup(s,g.id));
 const leaf=source&&firstLeafBySolution.get(source.id);
 return leaf?nodesByPath.get(leaf.ancestors[1]||leaf.ancestors[0]):root;
}
function parseRoute(){const raw=location.hash?.startsWith('#/')?location.hash.slice(1):(location.pathname||'/')+(location.search||'');const [rawPath,query='']=raw.split('?'),normalized=rawPath.replace(/\/+$/,'')||'/',path=retiredHardwareRoutes[normalized]||normalized;if(path!==normalized&&window.history?.replaceState)window.history.replaceState({},'',path);return {path,parts:path.split('/').filter(Boolean),params:new URLSearchParams(path===normalized?query:'')}}
function canonicalRoutePath(r){const variant=resolveShowerVariant(r.path,r.params);if(variant)return variant.path;const node=nodesByPath.get(r.path)||resourceByPath.get(r.path);if(node)return node.path;const [first,second,third]=r.parts;if(first==='solution')return firstLeafBySolution.get(second)?.path||r.path;if(first==='catalog'&&r.parts.length===3){const category=cats.get(second),group=category?.groups.find(x=>x.id===third);if(group)return legacyGroupNode(category,group).path;}if(first==='production'&&second==='materials')return '/materials'+(r.parts.length>2?'/'+r.parts.slice(2).join('/'):'');return r.path;}
// Use the same head on a direct visit and after client-side navigation.
// Configuration and tracking parameters never create a second search document.
const routeHeadSelector = 'title, meta[name="description"], meta[name="robots"], link[rel="canonical"], meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"]';
const routeHeads = new Map();
const initialCanonical = document.head.querySelector('link[rel="canonical"]');
const siteOrigin = initialCanonical ? new URL(initialCanonical.href).origin : location.origin;
let activeHead = initialCanonical ? new URL(initialCanonical.href).pathname : location.pathname;
const readHead = head => [...head.querySelectorAll(routeHeadSelector)].map(el => el.cloneNode(true));
routeHeads.set(activeHead, readHead(document.head));

function applyHead(nodes) {
  for (const el of document.head.querySelectorAll(routeHeadSelector)) el.remove();
  document.head.append(...nodes.map(el => document.importNode(el, true)));
}

async function routeMetadata(r, title) {
  const path = canonicalRoutePath(r).split('?')[0].replace(/\/+$/, '') || '/';
  if (path === activeHead) return;
  activeHead = path;
  if (routeHeads.has(path)) {
    applyHead(routeHeads.get(path));
    return;
  }
  // Do not leave another page's schema or indexing permission on screen
  // while loading the new route, or if its response fails validation.
  const robots = document.createElement('meta');
  robots.name = 'robots';
  robots.content = 'noindex,nofollow';
  applyHead([robots]);
  document.title = 'VIP Glass — ' + title;
  try {
    const target = new URL(path, location.origin);
    if (target.origin !== location.origin) return;
    const response = await fetch(target, {mode: 'same-origin'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const source = (await response.text()).split(/<\/head>/i, 1)[0];
    const head = new DOMParser().parseFromString(source + '</head>', 'text/html').head;
    if (head.querySelector('link[rel="canonical"]')?.href !== siteOrigin + path ||
        !head.querySelector('meta[name="robots"]')) throw new Error('Unexpected page');
    const nodes = readHead(head);
    if (routeHeads.size >= 32) routeHeads.delete(routeHeads.keys().next().value);
    routeHeads.set(path, nodes);
    if (path === activeHead) applyHead(nodes);
  } catch (error) {
    if (path === activeHead) activeHead = null;
    console.warn('Could not load page metadata:', path, error.message);
  }
}
function cleanInternalLinks(){
 for(const a of $$('a[href^="#/"], a[href^="/catalog/showers/"][href*="/glass/"]')){
   const href=a.getAttribute('href').replace(/^#/,'');
   const target=href.includes('/glass/')?resolveShowerVariant(href)?.path:null;
   a.setAttribute('href',target||href);
 }
}
function navigate(url,{replace=false}={}){const path=String(url).replace(/^#/,'');if(path==='/' || path.startsWith('/#') || path.startsWith('/?')){location.assign(path);return;}if(window.history?.pushState){window.history[replace?'replaceState':'pushState']({},'',path);render();}else location.hash='#'+path;}

function render({scroll=true}={}){
 const r=parseRoute();routeState=r;if(r.path==='/'){location.reload();return;}if(window.history&&'scrollRestoration' in window.history)window.history.scrollRestoration=getStraightScreenState(r.path,r.params)?'manual':'auto';const [first,second,third]=r.parts;let html,title="стекло и зеркала на заказ — г. Москва";
 document.body.classList.toggle('vg-internal-page',Boolean(first));
 for(const name of ['internal-design','internal-catalogue', ...(second === 'mirrors' && !third ? ['catalog-gallery'] : [])]){
  if(!document.querySelector(`link[data-internal-theme="${name}"]`)){
   const link=document.createElement('link');link.rel='stylesheet';link.href=`/${name}.css?v=blue-actions-1`;link.dataset.internalTheme=name;document.head.append(link);
  }
 }
 if(!first)html=home();else if(first==='catalog'&&!second){html=catalogHome();title='Продукция';}
 else if(first==='catalog'&&cats.has(second)){const variant=resolveShowerVariant(r.path,r.params),node=nodesByPath.get(r.path),straight=getStraightScreenState(r.path,r.params);if(straight){html=straightUI.page(straight);title=straight.content.h1;}else if(isShowerProductNode(node)){html=notFound();}else if(variant){html=showerVariantUI.page(variant,r.params);title=variant.title;}else if(node){html=node.category==='partitions'&&node.depth===1?(r.params.get('pick')?partitionsUI.resultsPage(r.params):partitionsUI.rootPage()):node.category==='showers'&&node.depth===1&&r.params.get('pick')?showerUI.resultsPage(r.params):node.isLeaf?leafPage(solutionForNode(node)):deepUI.branchPage(node);title=node.title;}else{const c=cats.get(second),g=r.parts.length===3?c.groups.find(x=>x.id===third):null;if(g){const alias=legacyGroupNode(c,g);html=deepUI.branchPage(alias);title=alias.title;}else html=notFound();}}
 else if(first==='solution'&&r.parts.length===2&&sols.has(second)){const n=firstLeafBySolution.get(second);html=n?leafPage(solutionForNode(n)):notFound();title=n?.title||'Продукция';}
 else if(first==='production'&&second==='request'&&r.parts.length===2){html=resourceUI.requestPage(r.params);title='Производственное задание';}
 else if(first==='production'&&second==='materials'){const node=resourceByPath.get('/materials'+(r.parts.length>2?'/'+r.parts.slice(2).join('/'):''));html=node?resourceUI.page(node,r.params):notFound();title=node?.title||'Материалы';}
 else if(first==='production'||first==='materials'){const node=resourceByPath.get(r.path);html=node?resourceUI.page(node,r.params):notFound();title=node?.title||'Продукция';}
 else if(first==='hardware'){if(!second){html=hardwareUI.home();title='Фурнитура конструкций';}else if(second==='item'&&r.parts.length===3){const item=hardwareById.get(third);html=item?hardwareUI.detail(item,r.params,project.items):notFound();title=item?.title||'Фурнитура';}else if(r.parts.length===2){html=hardwareUI.listing(second,r.params)||notFound();title=hardwareApplications.find(x=>x.id===second)?.title||'Фурнитура';}else if(r.parts.length===3&&hardwareTypeByPath.has(r.path)){const type=hardwareTypeByPath.get(r.path);html=hardwareUI.listing(second,r.params,third);title=type.title+' — '+type.applicationTitle;}else html=notFound();}
 else if(first==='portfolio'){html=second?portfolioUI.detail(second):portfolioUI.home(r.params);title=second?getPortfolioProjects().find(p=>p.id===second)?.title||'Проект портфолио':'Портфолио';}
 else if(first==='content-editor'&&!second){html=contentEditor.page();title='Редактор контента прототипа';}
 else if(first==='location'&&!second){html=locationUI.page();title='VIP Glass — г. Москва — как нас найти';}
 else if(first==='projects-map'&&!second){html=projectMap.page();title='Карта проектов';}
 else if(first==='journal'){html=!second?journalUI.home():second==='article'&&third?journalUI.article(third):['news','useful'].includes(second)?journalUI.articles(second,r.params):null;html=html||notFound();title=journalRoutes.find(x=>x.path===r.path)?.title||'Журнал';}
 else if(first==='stories'){html=!second?journalUI.stories('active'):['archive','highlights'].includes(second)?journalUI.stories(second):journalUI.story(second,r.params);html=html||notFound();title=journalRoutes.find(x=>x.path===r.path)?.title||'Истории';}
 else if(first==='reels'){html=second?journalUI.reel(second):journalUI.reels();html=html||notFound();title=journalRoutes.find(x=>x.path===r.path)?.title||'Рилс';}
 else if(first==='project'){html=projectPage();title='Мой проект';}
 else if(first==='approach'){html=approachPage();title='Как мы работаем';}
 else if(first==='structure'){html=structurePage();title='Структура продукции';}
 else html=notFound();
 leaveStudioHome(); locationUI.destroy();
 $('#main').innerHTML=(first?deepUI.directionNavigation(first==='catalog'?second:''):'')+html;stylePage($('#main'),r);enhanceInternalCatalogue($('#main'));$('#main').classList.remove('route-enter');requestAnimationFrame(()=>$('#main').classList.add('route-enter'));routeMetadata(r,title,html);cleanInternalLinks();updateCounts();closeDialogs();contentEditor.bind?.(document);journalUI.bind?.(document,{navigate});projectMap.bind(document);locationUI.bind(document);if(!first)mountStudioHome($('#main'));if(scroll){window.scrollTo({top:0,behavior:'instant'});$('#main').focus({preventScroll:true});}
}
function straightOrderForm(state){return renderShowerOrderForm(state,{esc,field,modePicker,hardwareUI});}
// Material/finish links navigate without replacing the chooser, image or form.
function updateStraightScreen(r,anchor){
 const root=$('[data-straight-page]'),state=getStraightScreenState(r.path,r.params);
 if(!root||!state||!getStraightScreenState(routeState.path,routeState.params))return false;
 const top=anchor?.getBoundingClientRect?.().top,x=window.scrollX||0,y=window.scrollY||0;
 if(!straightUI.update(root,state))return false;
 routeState=r;routeMetadata(r,state.content.h1,'');cleanInternalLinks();
 if(window.history&&'scrollRestoration' in window.history)window.history.scrollRestoration='manual';
 const newTop=anchor?.getBoundingClientRect?.().top;
 window.scrollTo({left:x,top:y+(Number.isFinite(top)&&Number.isFinite(newTop)?newTop-top:0),behavior:'instant'});
 return true;
}
function updateCounts(){$$('.project-count').forEach(e=>{e.textContent=project.items.length;e.toggleAttribute('data-empty',!project.items.length)})}
function save(){try{localStorage.setItem('vipglass-project-v1',JSON.stringify(project));if($('#save-state'))$('#save-state').textContent='Черновик сохранён в этом браузере.';}catch{if($('#save-state'))$('#save-state').textContent='Не удалось сохранить в браузере. Скачайте проект.';}updateCounts()}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3300)}
function closeDialogs(){$$('dialog[open]').forEach(d=>d.close())}
function openDialog(id){closeDialogs();$(id).showModal()}
function openGallery(key){const a=mediaAssets[key];if(!a)return;openDialog('#image-dialog');$('#lightbox-image').src=a.src||'./assets/interiors/'+a.file;$('#lightbox-image').alt=a.alt;$('#lightbox-caption').textContent=a.caption||a.alt+' · '+(a.kind==='sample'?'визуализация образца':a.kind==='detail'?'визуализация детали':a.kind==='process'?'визуализация обработки':'интерьерная визуализация');}
function openSearch(){openDialog('#search-dialog');$('#global-search').value='';renderSearch('');$('#global-search').focus()}
function renderSearch(query){
 const q=normalizeSearch(query);let html='';
 if(!q){html=`<p class="search-heading">ПОПРОБУЙТЕ НАПРИМЕР</p><div class="search-chips">${['Зеркало с подсветкой','Рифлёное стекло','Фацет','Триплекс','Петли','Чёрная фурнитура'].map(t=>`<button data-query="${t}">${t}</button>`).join('')}</div><p class="search-heading">РАЗДЕЛЫ САЙТА</p>${[{title:'Готовые конструкции',url:'#/catalog'},{title:'Производство',url:'#/production'},{title:'Материалы',url:'#/materials'},{title:'Фурнитура конструкций',url:'#/hardware'}].map(n=>`<a class="search-result" href="${n.url}"><p>${esc(n.title)}</p></a>`).join('')}`;}
 else{const found=searchCatalog(q),extra=searchResources(q);html=`<p class="search-heading">НАЙДЕНО: ${found.length+extra.length}</p>${extra.map(n=>`<a class="search-result" href="${n.url}"><div><p>${esc(n.title)}</p><small>${n.kind==='service'?'ПРОИЗВОДСТВО':n.kind==='material'?'МАТЕРИАЛ':'ФУРНИТУРА'}</small></div></a>`).join('')}${found.map(n=>`<a class="search-result" href="${n.url}"><div><p>${esc(n.title)}</p><small>${n.isLeaf?'ИСПОЛНЕНИЕ':'РАЗДЕЛ'} · ${esc(nodeTrail(n).slice(0,-1).map(x=>x.title).join(' / '))}</small></div></a>`).join('')}${!found.length&&!extra.length?'<div class="empty"><h3>Пока не нашли совпадений</h3><p>Попробуйте название изделия, материала или обработки.</p><a class="text-button" href="#/project">Описать задачу</a></div>':''}`;}
 $('#search-results').innerHTML=html;
}
function openResourceGallery(key,caption,source){const src=source||(/^[a-z0-9-]+$/.test(key)?'./assets/production/'+key+'.webp':'');if(!/^data:image\/svg\+xml;charset=utf-8,%3Csvg/.test(src)&&!/^(?:\.\/|\/)assets\/(?:(?:production|interiors|hardware-real|straight-screen)\/[a-z0-9-]+|exact\/[a-z0-9-]+\/[a-z0-9-]+)\.(?:webp|jpg|png)$/.test(src))return;const real=src.includes('/hardware-real/');openDialog('#image-dialog');$('#lightbox-image').src=src;$('#lightbox-image').alt=caption||(real?'Фотография комплектующего':'Визуализация');$('#lightbox-caption').textContent=(caption||'Образец')+(real?'':' · визуализация');}
function applyPortfolioFilters(form){const params=new URLSearchParams(new FormData(form));for(const [k,v] of [...params])if(!v)params.delete(k);navigate('/portfolio'+(params.size?'?'+params:''));}
function refreshRelatedPortfolio(){const holder=$('#related-portfolio'),form=$('#config-form');if(!holder||!form)return;const node=nodesByPath.get(form.dataset.node);if(!node)return;const material=resourceByPath.get($('#construction-material')?.value),hardwareId=$('#hardware-item')?.value,hardwareFinish=$('#hardware-finish')?.value;const characteristics={...(material?{materialPath:material.path}:{}),...(hardwareId?{hardwareId}:{}),...(hardwareFinish?{hardwareFinish}:{})};const width=$('#bevel-width')?.value;if(width)characteristics.bevelWidthMm=Number(width);const thickness=$('#partition-thickness')?.value;if(thickness)characteristics.thicknessMm=Number(thickness);const finish=$('#finish')?.value?.trim();if(finish)characteristics.finish=finish;holder.innerHTML=portfolioUI.related(node,{characteristics},isStraightScreenNode(node)?{heading:'Связанные проекты'}:{});cleanInternalLinks();}
function refreshShowerSelection(){const form=$('#config-form'),holder=$('#shower-selection-summary');if(!form||!holder)return;const node=nodesByPath.get(form.dataset.node);if(node?.category!=='showers')return;const glass=glassVariantsFor(node).find(g=>g.materialPath===$('#construction-material')?.value),finish=$('#hardware-finish-preference')?.value;const params=new URLSearchParams();if(glass){params.set('glass',glass.id);params.set('glass_type',glass.type);params.set('glass_color',glass.color);}if(finish)params.set('hardware_color',finish);holder.innerHTML=showerVariantUI.summary(node,params);const heading=$('#main .leaf-details h1');if(heading){const selected=glass&&finish?resolveShowerVariant(variantPath(node,glass.type,glass.id,finish)):null;heading.textContent=selected?.title||node.title;}const note=$('#construction-material-note');if(note&&glass)note.textContent=glass.availabilityNote;}
function applyResourceFilters(form,changedField){let params=new URLSearchParams(new FormData(form));if(form.id==='materials-filter-form'&&changedField)params=normalizeMaterialFilterParams(params,changedField);if(form.id==='shower-filter-form'&&changedField)params=normalizeShowerFilterParams(params,changedField);for(const [k,v] of [...params])if(!v)params.delete(k);const base=form.id==='partitions-filter-form'?'/catalog/partitions':form.id==='shower-filter-form'?'#/catalog/showers':form.id==='materials-filter-form'?'#/materials':'#/hardware/'+form.dataset.category+(form.dataset.type?'/'+form.dataset.type:'');const q=params.toString();navigate(base+(q?'?'+q:''));}
function populateHardwareFinishes(id){const item=hardwareById.get(id),select=$('#hardware-finish');if(!select)return;select.disabled=!item;select.innerHTML=item?'<option value="">Уточнить при подборе</option>'+item.finishes.map(f=>`<option value="${f.id}">${esc(f.label)}</option>`).join(''):'<option value="">Сначала выберите вид</option>';}
function applyFilters(reset=false){const params=reset?new URLSearchParams():new URLSearchParams(new FormData($('#filter-form')));for(const [k,v] of [...params])if(!v)params.delete(k);const q=params.toString();if(window.history?.replaceState)window.history.replaceState(null,'',`${routeState.path}${q?'?'+q:''}`);else location.hash=`#${routeState.path}${q?'?'+q:''}`;const pos=window.scrollY;render({scroll:false});window.scrollTo({top:pos,behavior:'instant'})}
function addItem(item){item.uid=globalThis.crypto?.randomUUID?.()||String(Date.now())+Math.random();project.items.push(item);save();toast('Решение добавлено в ваш проект');}
function download(data,name,type){const blob=new Blob([data],{type});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)}
async function exportProject(button,withFiles){if(!project.items.length&&!String(project.description).trim()&&!files.length){toast('Добавьте решение или опишите задачу');return}const inputList=$$('#project-items input');if(inputList.some(i=>!i.reportValidity()))return;button.disabled=true;const label=button.innerHTML;button.textContent='Подготавливаем…';try{const text=makeProjectText({...project,files:files.map(f=>({name:f.name}))},solutions)+'\n\nМатериал прозрачных стеклянных элементов: осветлённое Crystal Vision, без зелёного оттенка.\n';if(withFiles){const entries=[{name:'Задание VIP Glass.txt',data:text},{name:'project.json',data:JSON.stringify({...project,files:files.map(f=>({name:f.name,size:f.size})),material:materialText},null,2)}];for(let i=0;i<files.length;i++)entries.push({name:`Приложения/${String(i+1).padStart(2,'0')}-${files[i].name.replace(/[\\/]/g,'_')}`,data:await files[i].arrayBuffer()});download(makeZip(entries),'VIP-Glass-project.zip','application/zip')}else download(text,'VIP-Glass-project.txt','text/plain;charset=utf-8');toast('Проект подготовлен для скачивания')}catch{toast('Не удалось подготовить архив. Попробуйте скачать только задание.')}finally{button.disabled=false;button.innerHTML=label}}
$('#footer-categories').innerHTML=categories.map(c=>`<a href="${categoryUrl(c)}">${esc(c.shortTitle)}</a>`).join('');
$('#mega-categories').innerHTML=deepUI.menu();
$('#menu-resources').innerHTML=[['Производство','#/production'],['Материалы','#/materials'],['Фурнитура','#/hardware'],['Портфолио','#/portfolio'],['Истории и рилс','#/stories'],['Журнал','#/journal']].map(([title,url])=>`<a href="${url}">${title}</a>`).join('');
document.addEventListener('click',e=>{if(e.defaultPrevented)return;
 const choice=e.target.closest('[data-straight-choice]');if(choice&&(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||choice.target||(e.button!==undefined&&e.button!==0)))return;if(choice&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&!choice.target&&(e.button===undefined||e.button===0)){const path=choice.getAttribute('href'),state=getStraightScreenState(path);if(state&&$('[data-straight-page]')?.dataset.node===state.node.path){e.preventDefault();if(state.path!==getStraightScreenState(routeState.path,routeState.params)?.path)window.history.pushState({},'',state.path);updateStraightScreen(parseRoute(),choice);return;}}
 const skip=e.target.closest('.skip-link');if(skip){e.preventDefault();$('#main').focus({preventScroll:false});return}
 const portfolioImage=e.target.closest('[data-portfolio-image]');if(portfolioImage){const src=portfolioImage.dataset.portfolioImage;if(isPortfolioMediaURL(src)){openDialog('#image-dialog');$('#lightbox-image').src=src;$('#lightbox-image').alt=portfolioImage.dataset.portfolioCaption||'';$('#lightbox-caption').textContent=portfolioImage.dataset.portfolioCaption||'';}return;}
 const resourceImage=e.target.closest('[data-resource-src], [data-resource-image]');if(resourceImage){openResourceGallery(resourceImage.dataset.resourceImage,resourceImage.dataset.caption,resourceImage.dataset.resourceSrc);return}
 const imageButton=e.target.closest('[data-image]');if(imageButton){openGallery(imageButton.dataset.image);return}
 const closer=e.target.closest('[data-close]');if(closer){closer.closest('dialog').close();return}
 const scroll=e.target.closest('[data-scroll]');if(scroll){e.preventDefault();document.getElementById(scroll.dataset.scroll)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return}
 const link=e.target.closest('a[href]');if(link){const href=link.getAttribute('href');if(href==='#main'){e.preventDefault();$('#main').focus();return;}if((href?.startsWith('#/')||href?.startsWith('/')&&!href.startsWith('//'))&&!href.replace(/^#/,'').startsWith('/assets/')&&!link.hasAttribute?.('download')&&!link.target&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();closeDialogs();navigate(href);return;}}
 const query=e.target.closest('[data-query]');if(query){$('#global-search').value=query.dataset.query;renderSearch(query.dataset.query);return}
 const hardwareRemove=e.target.closest('[data-remove-hardware]');if(hardwareRemove){project.hardwarePreferences.splice(Number(hardwareRemove.dataset.removeHardware),1);save();render({scroll:false});return}
 const remove=e.target.closest('[data-remove]');if(remove){project.items.splice(Number(remove.dataset.remove),1);save();render({scroll:false});toast('Позиция удалена');return}
 const remFile=e.target.closest('[data-remove-file]');if(remFile){files.splice(Number(remFile.dataset.removeFile),1);$('#file-list').innerHTML=fileList();return}
 const b=e.target.closest('[data-action]');if(!b)return;
 if(b.dataset.action==='menu')openDialog('#menu-dialog');
 if(b.dataset.action==='search')openSearch();
 if(b.dataset.action==='reset-filters')applyFilters(true);
 if(b.dataset.action==='export-project')exportProject(b,true);
 if(b.dataset.action==='export-text')exportProject(b,false);
});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='global-search'){renderSearch(t.value);return}if(t.dataset.projectField){project[t.dataset.projectField]=t.value;save()}if(t.dataset.item!==undefined){const item=project.items[Number(t.dataset.item)];if(item&&t.checkValidity()){item[t.dataset.field]=t.value;if(t.dataset.field==='width'&&['diameter','side'].includes(item.sizeMode))item.height=t.value;save()}}});
document.addEventListener('change',e=>{if(e.target.closest?.('#hardware-choice-form')&&e.target.name==='finish')hardwareUI.updateFinishPreview(e.target.closest('#hardware-choice-form'));if(e.target.closest?.('#partitions-filter-form')&&e.target.tagName==='SELECT')applyResourceFilters(e.target.closest('#partitions-filter-form'));if(e.target.closest?.('#portfolio-filter-form'))applyPortfolioFilters(e.target.closest('#portfolio-filter-form'));if(e.target.matches?.('[data-hardware-select]'))populateHardwareFinishes(e.target.value);if(e.target.closest?.('#config-form')){refreshRelatedPortfolio();if(['construction-material','hardware-finish-preference'].includes(e.target.name))refreshShowerSelection();}if(e.target.closest?.('#shower-filter-form')&&e.target.tagName==='SELECT')applyResourceFilters(e.target.closest('#shower-filter-form'),e.target.name);if(e.target.closest?.('#materials-filter-form')&&e.target.tagName==='SELECT')applyResourceFilters(e.target.closest('#materials-filter-form'),e.target.name);if(e.target.closest?.('#hardware-filter-form')&&e.target.tagName==='SELECT')applyResourceFilters(e.target.closest('#hardware-filter-form'));if(e.target.closest('#filter-form'))applyFilters();if(e.target.id==='project-files'){for(const f of e.target.files){if(f.size>50*1024*1024){toast('Файл больше 50 МБ: '+f.name);continue}if(files.reduce((n,x)=>n+x.size,0)+f.size>100*1024*1024){toast('Общий размер вложений превышает 100 МБ');continue}if(!files.some(x=>x.name===f.name&&x.size===f.size&&x.lastModified===f.lastModified))files.push(f)}$('#file-list').innerHTML=fileList();e.target.value='';}});
document.addEventListener('submit',e=>{if(e.target.id==='config-form'){e.preventDefault();const f=new FormData(e.target);const node=nodesByPath.get(e.target.dataset.node);const s=node?solutionForNode(node):sols.get(e.target.dataset.solution);if(!s)return;if(node?.category==='showers'&&f.get('construction-material')&&!glassVariantsFor(node).some(g=>g.materialPath===f.get('construction-material'))){toast('Выберите материал из вариантов для этой конструкции.');return;}const selectedMaterial=resourceByPath.get(f.get('construction-material')),selectedNode=node?{...node,preset:{...node.preset,...(selectedMaterial?{glass:selectedMaterial.title}:{})}}:null;const thicknessMm=f.get('partition-thickness')?Number(f.get('partition-thickness')):null;if(thicknessMm!==null&&(!Number.isFinite(thicknessMm)||thicknessMm<=0))return;if(selectedNode&&thicknessMm!==null)selectedNode.preset={...selectedNode.preset,thicknessMm,thickness:thicknessMm+' мм (пожелание)'};const bevelWidthMm=f.get('bevel-width')?Number(f.get('bevel-width')):null;if(bevelWidthMm!==null&&(!Number.isFinite(bevelWidthMm)||bevelWidthMm<=0))return;if(selectedNode&&bevelWidthMm!==null)selectedNode.preset={...selectedNode.preset,bevelWidthMm,bevelWidth:bevelWidthMm+' мм'};const requestedHardware=f.get('hardware-item'),hw=hardwareById.get(requestedHardware);if(requestedHardware&&s.category==='showers'&&!isHardwareCompatibleWithConstruction(hw,node||s.treeNode||s,s.category)){toast('Этот элемент не подходит к выбранной схеме. Подберите фурнитуру в карточке конструкции.');return;}const chosenHardware=isHardwareCompatibleWithConstruction(hw,node||s.treeNode||s,s.category)?hw:null,chosenFinish=chosenHardware?.finishes.some(x=>x.id===f.get('hardware-finish'))?f.get('hardware-finish'):'';const finishPreference=s.category==='showers'?showerFinishPreference(f.get('hardware-finish-preference')):null;const glassChoice=node?.category==='showers'?glassVariantsFor(node).find(g=>g.materialPath===selectedMaterial?.path):null;const finishVariant=glassChoice&&finishPreference?resolveShowerVariant(variantPath(node,glassChoice.type,glassChoice.id,finishPreference.id)):null;addItem({id:s.id,title:finishVariant?.title||s.title,url:finishVariant?'#'+finishVariant.path:node?.url||solutionUrl(s),glassProfile:glassChoice?.id||'',glassType:glassChoice?.type||'',glassColor:glassChoice?.color||'',catalogPath:node?.path,thicknessMm,bevelWidthMm,preset:selectedNode?.preset||{},materialPath:selectedMaterial?.path||'',hardwareId:chosenHardware?.id||'',hardwareFinish:chosenFinish,hardwareFinishPreference:finishPreference?.id||'',hardwareNote:hardwareNote(chosenHardware,chosenFinish),mode:f.get('mode'),width:f.get('width'),height:s.sizeMode==='axes'?f.get('height'):f.get('width'),sizeMode:s.sizeMode,heightLabel:heightLabel(s),widthLabel:s.sizeMode==='diameter'?'Диаметр':s.sizeMode==='side'?'Сторона':s.preset?.widthLabel||'Ширина',quantity:f.get('quantity'),note:[selectedNode?variantNote(selectedNode):'',selectedMaterial?'Выбранный материал конструкции: '+selectedMaterial.title:'',thicknessMm!==null?'Толщина листа: '+thicknessMm+' мм (пожелание)':'',bevelWidthMm!==null?'Ширина фацета: '+bevelWidthMm+' мм':'',f.get('finish')?'Отделка / цвет: '+f.get('finish'):'',hardwareNote(chosenHardware,chosenFinish),finishPreference?'Пожелание к отделке комплекта: '+finishPreference.label:'',f.get('depth')?'Вторая сторона: '+f.get('depth')+' мм':'',f.get('note')].filter(Boolean).join('\n')});const submit=e.target.querySelector('button[type=submit]');submit.innerHTML='Добавить ещё одно исполнение <span>+</span>';const confirmation=e.target.querySelector('#added-confirmation');if(confirmation)confirmation.hidden=false;}if(e.target.id==='production-form'){e.preventDefault();const f=new FormData(e.target);addItem({id:'custom-'+Date.now(),title:f.get('title'),mode:'parts',width:f.get('prod-width'),height:f.get('prod-height'),heightLabel:'Длина',quantity:f.get('prod-quantity'),note:'Материал: '+f.get('material')+'\n'+f.get('note')});navigate('/project');}});
document.addEventListener('submit',e=>{
 const form=e.target;
 if(form.id==='portfolio-filter-form'){e.preventDefault();applyPortfolioFilters(form);return;}
 if(form.id==='partitions-filter-form'||form.id==='materials-filter-form'||form.id==='hardware-filter-form'||form.id==='shower-filter-form'){e.preventDefault();applyResourceFilters(form);return;}
 if(form.id==='resource-form'){
  e.preventDefault();const f=new FormData(form),node=resourceByPath.get(form.dataset.resource),material=node?.kind==='material'?node:resourceByPath.get(f.get('resource-material'));
  const bevelWidthMm=f.get('resource-bevel-width')?Number(f.get('resource-bevel-width')):null;if(bevelWidthMm!==null&&(!Number.isFinite(bevelWidthMm)||bevelWidthMm<=0))return;
  addItem({bevelWidthMm,id:'resource-'+Date.now(),kind:node?.kind||'service',title:f.get('title'),resourcePath:node?.path||'',url:node?.url||'#/production/request',materialPath:material?.path||'',mode:'parts',width:f.get('resource-width'),height:f.get('resource-height'),heightLabel:'Высота / длина',quantity:f.get('resource-quantity'),note:[node?resourceNote(node):'',material?'Материал: '+material.title:'Материал: подобрать по задаче',bevelWidthMm!==null?'Ширина фацета: '+bevelWidthMm+' мм':'',f.get('resource-thickness')?'Толщина / состав: '+f.get('resource-thickness'):'',f.get('note')].filter(Boolean).join('\n')});
  const confirmation=form.querySelector('#resource-added');if(confirmation)confirmation.hidden=false;return;
 }
 if(form.id==='hardware-choice-form'){
  e.preventDefault();const f=new FormData(form),item=hardwareById.get(form.dataset.hardware),finish=item?.finishes.find(x=>x.id===f.get('finish'));if(!item||!finish)return;
  const requestedTarget=f.get('target');const target=project.items.find(p=>p.uid===requestedTarget&&p.catalogPath&&isHardwareCompatibleWithConstruction(item,nodesByPath.get(p.catalogPath)||p,p.catalogPath.split('/')[2]));
  if(requestedTarget&&!target&&project.items.some(p=>p.uid===requestedTarget&&p.catalogPath?.split('/')[2]==='showers')){toast('Этот элемент не подходит к выбранной конструкции. Выберите другую конструкцию или сохраните общее пожелание.');return;}
  const preference={id:item.id,title:item.title,finishId:finish.id,finishLabel:finish.label,note:f.get('note')||''};
  if(target){const previous=target.hardwareNote||hardwareNote(hardwareById.get(target.hardwareId),target.hardwareFinish);let base=String(target.note||'');if(previous)base=base.replace(previous,'').trim();if(target.hardwareComment)base=base.replace(target.hardwareComment,'').trim();target.hardwareId=item.id;target.hardwareFinish=finish.id;target.hardwareNote=hardwareNote(item,finish.id);target.hardwareComment=preference.note;target.note=[base,target.hardwareNote,preference.note].filter(Boolean).join('\n');}
  else{project.hardwarePreferences=Array.isArray(project.hardwarePreferences)?project.hardwarePreferences:[];const index=project.hardwarePreferences.findIndex(x=>x.id===item.id);if(index>=0)project.hardwarePreferences[index]=preference;else project.hardwarePreferences.push(preference);}
  save();toast('Выбор фурнитуры сохранён в проекте');const confirmation=form.querySelector('#hardware-added');if(confirmation)confirmation.hidden=false;
 }
});
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
window.addEventListener('hashchange',()=>{if(!location.hash?.startsWith('#/'))return;if(location.hash?.startsWith('#/')&&window.history?.replaceState){window.history.replaceState({},'',location.hash.slice(1));}render();});
window.addEventListener('popstate',()=>{const next=parseRoute();if(next.path===routeState.path&&next.params.toString()===routeState.params?.toString())return;if(!updateStraightScreen(next))render();});
window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();openSearch()}});
if(location.hash?.startsWith('#/')&&window.history?.replaceState)window.history.replaceState({},'',location.hash.slice(1));
mountNavigation();
render({scroll:false});
