/** Pure request-time renderer: same catalogue factories as the browser, no VM/DOM/fs. */
import {shellHTML} from './shower-shell.mjs?v=blue-actions-1';
import {categories} from './catalog.mjs?v=blue-actions-1';
import {nodesByPath} from './catalog-tree.mjs?v=blue-actions-1';
import {createCatalogUI} from './catalog-ui.mjs?v=blue-actions-1';
import {createHardwareUI} from './hardware-ui.mjs?v=blue-actions-1';
import {createShowerUI} from './shower-ui.mjs?v=blue-actions-1';
import {createStraightScreenUI} from './straight-screen-ui.mjs?v=blue-actions-1';
import {getStraightScreenState} from './straight-screen-state.mjs?v=blue-actions-1';
import {straightScreenMetadata} from './straight-screen-meta.mjs?v=blue-actions-1';
import {showerBranchMetadata} from './shower-branch-meta.mjs?v=blue-actions-1';
import {renderShowerOrderForm} from './shower-order-form.mjs?v=blue-actions-1';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const crumb=links=>`<nav class="breadcrumbs" aria-label="Навигационная цепочка"><a href="/">Главная</a>${links.map(([label,url])=>`<span>/</span>${url?`<a href="${esc(url)}">${esc(label)}</a>`:`<span aria-current="page">${esc(label)}</span>`}`).join('')}</nav>`;
const btn=(label,url,style='primary')=>`<a class="btn ${esc(style)}" href="${esc(url)}">${label}</a>`;
function field(label,name,value='',type='text',extra=''){return `<div class="field"><label for="${name}">${label}</label><input id="${name}" name="${name}" type="${type}" value="${esc(value)}" ${extra}></div>`;}
function modePicker(modes=['installation','parts'],selected='installation'){return `<div class="mode-picker">${modes.map(m=>`<label><input type="radio" name="mode" value="${m}" ${m===selected?'checked':''}><span>${m==='installation'?'Изделие с монтажом':'Изготовление деталей'}<small>${m==='installation'?'Конструкция для вашего пространства':'Стекло и зеркала по вашему заданию'}</small></span></label>`).join('')}</div>`;}
const cleanLinks=html=>html.replace(/(\bhref=["'])#\//g,'$1/');
const replaceContent=(html,tag,id,value)=>html.replace(new RegExp(`(<${tag}\\b[^>]*\\bid="${id}"[^>]*>)[\\s\\S]*?(</${tag}>)`,'i'),(_,start,end)=>start+value+end);
const hardwareUI=createHardwareUI({esc,btn,crumb});
let showerUI;
const deepUI=createCatalogUI({esc,btn,crumb,field,modePicker,cta:()=>'',heightLabel:s=>s.preset?.heightLabel||'Высота',hardwarePicker:hardwareUI.picker,hardwareEntry:hardwareUI.entry,categoryFilter:()=>showerUI.filterForm(new URLSearchParams()),relatedPortfolio:()=>''});
showerUI=createShowerUI({esc,btn,crumb,finalCard:deepUI.finalCard});
const selectedUI=createStraightScreenUI({esc,crumb,renderOrderForm:state=>renderShowerOrderForm(state,{esc,field,modePicker,hardwareUI}),renderSpecifications:state=>deepUI.specifications(state.node),renderSupportingBlocks:state=>deepUI.supportingBlocks(state.node,{portfolioHTML:''})});
let populated=shellHTML;
populated=replaceContent(populated,'nav','footer-categories',categories.map(c=>`<a href="/catalog/${c.id}">${esc(c.shortTitle)}</a>`).join(''));
populated=replaceContent(populated,'nav','mega-categories',deepUI.menu());
populated=replaceContent(populated,'nav','menu-resources','<a href="/production">Производство</a><a href="/materials">Материалы</a><a href="/hardware">Фурнитура конструкций</a>');
populated=populated.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi,'').replace(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/gi,'').replace(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/gi,'').replace(/<link\b(?=[^>]*\brel=["']preload["'])(?=[^>]*\bas=["']image["'])[^>]*>/gi,'');

export function renderShowerDocument(input,{origin='https://vip-glass-atelier.battonjhon661.chatgpt.site'}={}){
 const url=new URL(input,origin),path=url.pathname.replace(/\/+$/,'')||'/';
 if(!/^\/catalog\/showers(?:\/[a-z0-9-]+)*$/.test(path))return null;
 const state=getStraightScreenState(path,url.searchParams),node=nodesByPath.get(path);
 if(!state&&(!node||node.category!=='showers'||node.isLeaf))return null;
 let content,meta;
 if(state){content=selectedUI.page(state);meta=straightScreenMetadata(state,{origin});}
 else {content=node.depth===1&&url.searchParams.has('pick')?showerUI.resultsPage(url.searchParams):deepUI.branchPage(node);meta=showerBranchMetadata(node,{origin});}
 let html=replaceContent(populated,'main','main',deepUI.directionNavigation('showers')+content);
 const structured=JSON.stringify(meta.structured).replace(/</g,'\\u003c');
 html=html.replace('</head>',`<title>${esc(meta.title)}</title><meta name="description" content="${esc(meta.description)}"><link rel="canonical" href="${esc(meta.url)}"><script type="application/ld+json">${structured}</script></head>`);
 return cleanLinks(html);
}
