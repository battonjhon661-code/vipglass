import { catalogNodes, nodesByPath, rootById, nodeTrail } from './catalog-tree.mjs?v=blue-actions-1';
import { normalizeSearch, searchSolutions } from './project-utils.mjs?v=blue-actions-1';
import {
  showerGlassTypes, showerGlassColors, showerHardwareColors,
  glassVariantsFor, selectionFor,
} from './shower-variants.mjs?v=blue-actions-1';

export const SHOWER_RESULTS_PATH = '/catalog/showers';
const TREE_URL = `#${SHOWER_RESULTS_PATH}`;
const RESULTS_URL = `${TREE_URL}?pick=1`;

const OPENING_GROUPS = [
  { id: 'none', title: 'Без открывания' },
  { id: 'swing', title: 'Распашное' },
  { id: 'sliding', title: 'Раздвижное' },
  { id: 'folding', title: 'Складное' },
  { id: 'pivot-sliding', title: 'Поворотно-раздвижное' },
  { id: 'project', title: 'По проекту' },
];

/** The compound motion must be resolved before its sliding component. */
export function normalizeShowerOpening(value = '') {
  const opening = normalizeSearch(value).replace(/[‐‑–—−]/g, '-');
  if (/поворотн[а-я-]*\s*раздвиж|поворотно\s*[-/]\s*раздвиж|рото|pivot/.test(opening)) return 'pivot-sliding';
  if (/склад|гармош|книжк/.test(opening)) return 'folding';
  if (/раздвиж|сдвиж|купе|слайд/.test(opening)) return 'sliding';
  if (/без\s+(?:открыван|двер)|стационар|неподвиж|открытый вход/.test(opening)) return 'none';
  if (/распаш|маятник|поворот/.test(opening)) return 'swing';
  return 'project';
}

const asParams = value => value && typeof value.get === 'function'
  ? value
  : new URLSearchParams(value || '');

function familyFor(node) {
  // Actual ancestry keeps radius showers and sauna glazing in their own families.
  return node.ancestors.map(path => nodesByPath.get(path))
    .find(parent => parent?.category === 'showers' && parent.depth === 2)
    || (node.depth === 2 ? node : null);
}

export const showerModels = catalogNodes.filter(node => node.category === 'showers' && node.isLeaf);

export const showerFamilies = (rootById.get('showers')?.children || []).map(family => ({
  id: family.id,
  title: family.title,
  url: family.url,
  count: showerModels.filter(node => familyFor(node)?.id === family.id).length,
}));

export const showerOpenings = OPENING_GROUPS.map(group => ({
  ...group,
  count: showerModels.filter(node => normalizeShowerOpening(node.preset?.opening) === group.id).length,
}));

/** Offer only opening types which actually occur in the chosen family. */
export function showerOpeningsForFamily(family = '') {
  if (!family) return showerOpenings;
  const models = showerModels.filter(node => familyFor(node)?.id === family);
  return OPENING_GROUPS.map(group => ({
    ...group,
    title: family === 'showers-open' && group.id === 'none'
      ? 'Без дверей / неподвижные стекла' : group.title,
    count: models.filter(node => normalizeShowerOpening(node.preset?.opening) === group.id).length,
  })).filter(group => group.count > 0);
}

function modelsForLayout(params) {
  const family = params.get('family') || '';
  const opening = params.get('opening') || '';
  return showerModels.filter(node => (!family || familyFor(node)?.id === family)
    && (!opening || normalizeShowerOpening(node.preset?.opening) === opening));
}

/** Call only after an explicit select change, never while reading a URL.
 * Preserve compatible glass preferences, search text and hardware finish.
 */
export function normalizeShowerFilterParams(params, changedField) {
  const selected = new URLSearchParams(asParams(params));
  // Invalid selected options have a hidden fallback input after the select.
  // Once changed, retain the select's first value and discard that fallback.
  for (const key of new Set(selected.keys())) if (selected.getAll(key).length > 1) selected.set(key,selected.get(key));
  const opening = selected.get('opening');
  if (changedField === 'family' && opening
    && !showerOpeningsForFamily(selected.get('family') || '').some(group => group.id === opening)) {
    selected.delete('opening');
  }
  if (changedField === 'glass_type' && selected.get('glass_color')) {
    const models = modelsForLayout(selected);
    const withoutColor = new URLSearchParams(selected);
    withoutColor.delete('glass_color');
    if (models.some(node => glassVariantsFor(node,withoutColor).length)
      && !models.some(node => glassVariantsFor(node,selected).length)) selected.delete('glass_color');
    return selected;
  }
  if (!['family','opening'].includes(changedField)) return selected;
  const models = modelsForLayout(selected);
  // An unknown layout/opening should remain an explicit empty result.
  if (!models.length || models.some(node => glassVariantsFor(node,selected).length)) return selected;
  // Keep the largest compatible subset. A tie preserves the chosen glass type.
  const keys = ['glass_type','glass_color'].filter(key => selected.get(key));
  const subsets = [keys, ...keys.map(key => [key]), []];
  for (const keep of subsets) {
    const candidate = new URLSearchParams(selected);
    for (const key of keys) if (!keep.includes(key)) candidate.delete(key);
    if (models.some(node => glassVariantsFor(node,candidate).length)) return candidate;
  }
  return selected;
}

const countedOptions = (name,options) => options.map(option => ({
  ...option,
  title:option.title || option.label,
  count:filterShowerModels(new URLSearchParams({[name]:option.id})).length,
}));
export const showerFacets = [
  { id: 'family', name: 'family', title: 'Планировка', options: showerFamilies },
  { id: 'opening', name: 'opening', title: 'Открывание', options: showerOpenings },
  { id: 'glass_type', name: 'glass_type', title: 'Вид стекла', options: countedOptions('glass_type',showerGlassTypes) },
  { id: 'glass_color', name: 'glass_color', title: 'Цвет стекла', options: countedOptions('glass_color',showerGlassColors) },
  { id: 'hardware_color', name: 'hardware_color', title: 'Цвет фурнитуры', options: countedOptions('hardware_color',showerHardwareColors) },
];

/** Selected facets and every meaningful query term are combined with AND. */
export function filterShowerModels(params = new URLSearchParams()) {
  const selected = asParams(params);
  let matches = modelsForLayout(selected).filter(node => selectionFor(node,selected).valid);
  const query = selected.get('q') || '';
  if (normalizeSearch(query)) {
    const records = matches.map(node => ({
      id: node.path,
      title: node.title,
      description: node.intro,
      category: 'showers',
      tags: [
        ...nodeTrail(node).slice(1).map(parent => parent.title),
        OPENING_GROUPS.find(group => group.id === normalizeShowerOpening(node.preset?.opening))?.title || '',
      ],
      features: node.preset,
      node,
    }));
    matches = searchSolutions(records, [], query).map(record => record.node);
  }
  return matches;
}

function materialGroups(variants) {
  return showerGlassTypes.map(type => ({
    title:type.label,
    materials:variants.filter(variant => variant.type === type.id),
  })).filter(group => group.materials.length);
}

function glassFacetOptions(params) {
  const variants = modelsForLayout(params).flatMap(node => glassVariantsFor(node));
  const types = new Set(variants.map(variant => variant.type));
  const selectedType = params.get('glass_type');
  const colors = new Set(variants.filter(variant => !selectedType || variant.type === selectedType).map(variant => variant.color));
  return {
    types:showerGlassTypes.filter(type => types.has(type.id)),
    colors:showerGlassColors.filter(color => colors.has(color.id)),
  };
}

const PERSISTED_FILTERS = ['family','opening','q','glass_type','glass_color','hardware_color','glass','materialPath'];
function nodeWithFilters(node,params) {
  const selected = new URLSearchParams();
  for (const key of PERSISTED_FILTERS) if (params.get(key)) selected.set(key,params.get(key));
  const query = selected.toString();
  return query ? {...node,url:`${node.url.split('?')[0]}?${query}`} : node;
}

function countLabel(count) {
  const ending = count % 100 >= 11 && count % 100 <= 14 ? 'моделей'
    : count % 10 === 1 ? 'модель'
      : count % 10 >= 2 && count % 10 <= 4 ? 'модели' : 'моделей';
  return `${count} ${ending}`;
}

export function createShowerUI({ esc, btn, crumb, finalCard }) {
  function select(label, name, options, current, emptyLabel) {
    const known = !current || options.some(option => option.id === current);
    // A disabled display option does not offer an impossible selection. Its
    // hidden fallback preserves an explicit invalid URL when submitting again.
    return `<label>${esc(label)}<select name="${esc(name)}"><option value="">${esc(emptyLabel || (name === 'family' ? 'Все планировки' : 'Любое открывание'))}</option>${!known ? `<option value="${esc(current)}" selected disabled hidden>Выбранный вариант недоступен</option>` : ''}${options.map(option => `<option value="${esc(option.id)}"${option.id === current ? ' selected' : ''}>${esc(option.title || option.label)}</option>`).join('')}</select></label>${!known ? `<input type="hidden" name="${esc(name)}" value="${esc(current)}">` : ''}`;
  }

  function filterForm(params = new URLSearchParams()) {
    const selected = asParams(params);
    const family = selected.get('family') || '';
    const walkIn = family === 'showers-open';
    const facets = glassFacetOptions(selected);
    return `<form id="shower-filter-form" class="resource-filter-form shower-filter-form" data-route="${SHOWER_RESULTS_PATH}" aria-label="Быстрый подбор душевых"><input type="hidden" name="pick" value="1">${select('Планировка', 'family', showerFamilies, family)}${select('Открывание', 'opening', showerOpeningsForFamily(family), selected.get('opening') || '', walkIn ? 'Все варианты без дверей' : '')}${select('Вид стекла','glass_type',facets.types,selected.get('glass_type') || '','Все виды стекла')}${select('Цвет стекла','glass_color',facets.colors,selected.get('glass_color') || '','Все цвета стекла')}${select('Цвет фурнитуры','hardware_color',showerHardwareColors,selected.get('hardware_color') || '','Все цвета фурнитуры')}<label>Поиск<input name="q" type="search" value="${esc(selected.get('q') || '')}" placeholder="${walkIn ? 'Например, прямой экран' : 'Например, дверь на стекле'}" autocomplete="off"></label><button type="submit" class="btn primary">Подобрать </button><a class="filter-clear" href="${RESULTS_URL}">Сбросить</a></form>${walkIn ? '<p class="form-note shower-walkin-note">Walk-in: все стекла неподвижные, вход всегда открыт. Дверей и поворотных секций нет.</p>' : ''}<p class="form-note shower-finish-note">Цвет фурнитуры — пожелание к оформлению. Комплект и применение выбранного стекла согласуем по конструкции.</p>`;
  }

  function resultsPage(params = new URLSearchParams()) {
    const selected = asParams(params);
    const models = filterShowerModels(selected);
    const root = rootById.get('showers');
    const active = PERSISTED_FILTERS.some(key => (selected.get(key) || '').trim());
    const empty = `<div class="empty shower-empty"><h2>Такое сочетание не найдено</h2><p>Измените планировку, открывание, вид или цвет стекла, отделку фурнитуры либо поисковые слова. Можно вернуться ко всем моделям и выбрать подходящую схему.</p><div class="button-row">${btn('Все модели', RESULTS_URL, 'clear')}${btn('Выбрать по планировке', TREE_URL, 'clear')}</div><p>Для индивидуальной формы подготовьте эскиз или опишите пространство.</p><a class="selection-back" href="#/production">Изготовление по вашему заданию</a></div>`;
    return `${crumb([['Продукция', '#/catalog'], [root?.title || 'Душевые', TREE_URL], ['Подбор моделей']])}<section class="selection-page shower-results"><nav class="selection-toolbar" aria-label="Навигация по душевым"><a class="selection-back" href="${TREE_URL}">Выбрать по планировке</a><a class="selection-map" href="#/materials">Материалы</a></nav><header class="selection-heading"><div class="eyebrow">ДУШЕВЫЕ / БЫСТРЫЙ ПОДБОР</div><h1>Найдите свою<br><em>конструкцию.</em></h1><p>Выберите планировку, открывание, стекло и отделку фурнитуры. Ваш выбор сохранится при переходе в карточку модели.</p></header><div class="shower-catalog-layout"><aside class="shower-catalog-sidebar" aria-label="Планировка и оформление душевой">${filterForm(selected)}</aside><div class="shower-catalog-content"><p class="resource-result-count" role="status">${active ? 'По вашему выбору: ' : 'В разделе «Продукция»: '}${countLabel(models.length)}</p>${models.length ? `<div class="choice-grid shower-result-grid" data-choice-count="${models.length}" data-shower-result-count="${models.length}">${models.map((node, index) => finalCard(nodeWithFilters(node,selected), index)).join('')}</div>` : empty}<div class="selection-footer"><p>Предпочитаете последовательный выбор? Начните с формы душевой зоны.</p>${btn('Открыть дерево душевых', TREE_URL, 'clear')}</div></div></div></section>`;
  }

  function materialPicker(category, node, params = new URLSearchParams()) {
    if (category !== 'showers') return '';
    const selected = asParams(params);
    const variants = glassVariantsFor(node);
    const matching = glassVariantsFor(node,selected);
    const constrained = ['glass','materialPath','glass_type','glass_color'].some(key => selected.get(key));
    const chosen = constrained ? matching[0] : variants.find(variant => variant.id === 'clear-crystalvision') || variants[0];
    const groups = materialGroups(variants);
    const note = chosen?.availabilityNote || 'Выбранный в ссылке материал недоступен для этой конструкции. Выберите допустимый вариант из списка; толщину, обработку и состав согласуем отдельно.';
    return `<fieldset class="hardware-picker construction-material-picker"><legend>Стекло конструкции</legend><p>Прозрачная бесцветная основа — CrystalVision. Выберите образец оформления для этой конструкции.</p><div class="field full"><label for="construction-material">Материал стекла</label><select id="construction-material" name="construction-material" aria-describedby="construction-material-note" required>${chosen ? '' : '<option value="" selected>Выберите допустимый материал</option>'}${groups.map(group => `<optgroup label="${esc(group.title)}">${group.materials.map(variant => `<option value="${esc(variant.materialPath)}" data-glass-profile="${esc(variant.id)}"${variant.id === chosen?.id ? ' selected' : ''}>${esc(variant.label)}</option>`).join('')}</optgroup>`).join('')}</select></div><p class="form-note" id="construction-material-note">${esc(note)}</p><a class="hardware-catalog-link" href="#/materials" target="_blank" rel="noopener">Посмотреть материалы с изображениями</a></fieldset>`;
  }

  return { filterForm, resultsPage, materialPicker };
}
