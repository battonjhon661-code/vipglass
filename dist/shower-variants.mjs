/** Visual design preferences for shower solutions.
 * These records are catalogue samples, not stock items or approved hardware kits.
 * Keep this module independent of catalog-tree and routing to avoid import cycles.
 */
import {materialLeaves} from './resource-catalog.mjs?v=blue-actions-1';
import {showerFinishPreferences} from './shower-hardware.mjs?v=blue-actions-1';

const freezeList = entries => Object.freeze(entries.map(entry => Object.freeze(entry)));
const materialById = new Map(materialLeaves.map(material => [material.id, material]));
const material = id => {
  const found = materialById.get(id);
  if (!found) throw new Error(`Missing shower material sample: ${id}`);
  return found;
};

export const showerGlassTypes = freezeList([
  {id:'smooth-clear', label:'Прозрачное'},
  {id:'smooth-tinted', label:'Тонированное'},
  {id:'satin', label:'Сатин'},
  {id:'sandblasted', label:'Сплошное матирование'},
  {id:'partial-matte', label:'Частичное матирование'},
  {id:'fluted', label:'Рифлёное'},
  {id:'patterned', label:'Узорчатое'},
]);

// Approximate UI colour chips only: never use these values to recolour product photos.
export const showerGlassColors = freezeList([
  {id:'clear', label:'Бесцветное', swatch:'#edf2f4'},
  {id:'bronze', label:'Бронза', swatch:'#a48a70'},
  {id:'graphite', label:'Графит', swatch:'#73777c'},
  {id:'dark', label:'Тёмное', swatch:'#3d4147'},
  {id:'gold', label:'Золотистое', swatch:'#c7ab6a'},
]);
const glassColorsById = new Map(showerGlassColors.map(color => [color.id,color]));
const commonMaterialNote = 'Образец оформления. Безопасный состав, толщину стекла и обработку согласуем для выбранной конструкции.';
const texturedNote = 'Рельеф и оттенок выбираем по образцу; возможность закалки, толщину и применение в душевой согласуем отдельно. Осветлённость основы проверяем по образцу.';
const definitions = [
  ['clear-crystalvision','smooth-clear','clear'],
  ['tinted-bronze','smooth-tinted','bronze'],
  ['tinted-graphite','smooth-tinted','graphite'],
  ['tinted-dark','smooth-tinted','dark'],
  ['matte-satin-crystalvision','satin','clear'],
  ['matte-satin-bronze','satin','bronze'],
  ['matte-satin-graphite','satin','graphite'],
  ['matte-satin-dark','satin','dark'],
  ['matte-full-crystalvision','sandblasted','clear'],
  ['matte-full-bronze','sandblasted','bronze'],
  ['matte-full-graphite','sandblasted','graphite'],
  ['matte-partial-zones','partial-matte','clear'],
  ['matte-partial-stripes','partial-matte','clear'],
  ['textured-fluted-clear','fluted','clear'],
  ['textured-fluted-bronze','fluted','bronze'],
  ['textured-fluted-graphite','fluted','graphite'],
  ['textured-patterned-geometric','patterned','clear'],
  ['textured-patterned-organic','patterned','clear'],
  ['textured-patterned-grain','patterned','clear'],
  ['textured-patterned-bronze','patterned','bronze'],
  ['textured-patterned-gold','patterned','gold'],
];

export const showerGlassVariants = freezeList(definitions.map(([id,type,color]) => ({
  id,
  label:material(id).title,
  materialPath:material(id).path,
  type,
  color,
  swatch:glassColorsById.get(color).swatch,
  availabilityNote:['fluted','patterned'].includes(type) ? texturedNote : commonMaterialNote,
})));

const metalSwatches = Object.freeze({
  chrome:'#d9dde1', satin:'#adb1b5', gunmetal:'#555a61', black:'#232528',
  white:'#f3f1eb', gold:'#c5a15e', 'brushed-gold':'#bca06b', 'antique-bronze':'#826749',
});
const hardwareNote = 'Пожелание к отделке. Наличие всех необходимых элементов в одном цвете и совместимость комплекта согласуем отдельно.';
export const showerHardwareColors = freezeList(showerFinishPreferences.map(finish => ({
  id:finish.id,
  label:finish.label,
  swatch:metalSwatches[finish.id],
  availabilityNote:hardwareNote,
})));

function context(node = {}) {
  const preset = node?.preset || {};
  const path = `${node?.path || node?.catalogPath || ''} ${node?.id || ''}`;
  const environment = String(preset.environment || '').toLowerCase();
  const hot = /sauna|hammam|парн|саун|хаммам/.test(environment)
    || (!environment && /showers-bath-(?:sauna|hammam|partition|entry)(?:[\/\s-]|$)/.test(path));
  const curved = /showers-radius(?:[\/\s-]|$)|showers-custom-curved(?:[\/\s-]|$)/.test(path)
    || /curved-glass/.test(String(preset.specialMechanism || ''));
  return {hot,curved};
}

const curvedMaterialIds = Object.freeze({
  'clear-crystalvision':'curved-crystalvision',
  'tinted-bronze':'curved-tinted-bronze',
  'tinted-graphite':'curved-tinted-graphite',
});
const hotMaterialIds = Object.freeze({
  'clear-crystalvision':'tempered-crystalvision',
  'tinted-bronze':'tempered-tinted-bronze',
  'tinted-graphite':'tempered-tinted-graphite',
});
const curvedNote = 'Вариант с гнутым стеклом. Радиус, возможность формования, безопасный состав и крепления подтверждаем по проекту.';
const hotNote = 'Вариант на закалённом стекле. Толщину, температурный режим, уплотнения и специальную фурнитуру подтверждаем для сауны или хаммама; готовый комплект пока не согласован.';

function variantsForNode(node) {
  const {hot,curved} = context(node);
  // No currently documented combined curved + hot-room composition.
  if (hot && curved) return [];
  if (!hot && !curved) return [...showerGlassVariants];
  const mapping = curved ? curvedMaterialIds : hotMaterialIds;
  return showerGlassVariants.filter(variant => mapping[variant.id]).map(variant => Object.freeze({
    ...variant,
    materialPath:material(mapping[variant.id]).path,
    availabilityNote:curved ? curvedNote : hotNote,
  }));
}

/** AND filtering, without mutating params or silently clearing invalid selections. */
export function glassVariantsFor(node, params = new URLSearchParams()) {
  const type = params.get('glass_type');
  const color = params.get('glass_color');
  const profile = params.get('glass');
  const path = params.get('materialPath');
  return variantsForNode(node).filter(variant => (!type || variant.type === type)
    && (!color || variant.color === color)
    && (!profile || variant.id === profile)
    && (!path || variant.materialPath === path));
}

/** Available catalogue preferences only; this does not approve an installation kit. */
export function finishesFor(node) {
  const {hot,curved} = context(node);
  if (!hot && !curved) return [...showerHardwareColors];
  const note = hot
    ? 'Пожелание к отделке. Комплект для сауны или хаммама подбираем отдельно с учётом температуры и влажности; пригодность обычной душевой фурнитуры не подтверждена.'
    : 'Пожелание к отделке. Цвет и совместимость специальных узлов для гнутого стекла подтверждаем по проекту.';
  return showerHardwareColors.map(finish => Object.freeze({...finish,availabilityNote:note}));
}

export function selectionFor(node, params = new URLSearchParams()) {
  const glasses = glassVariantsFor(node,params);
  const color = params.get('hardware_color');
  const finishes = finishesFor(node).filter(finish => !color || finish.id === color);
  return {glasses,finishes,valid:glasses.length > 0 && finishes.length > 0};
}

export function glassTypesFor(node) {
  const ids = new Set(variantsForNode(node).map(variant => variant.type));
  return showerGlassTypes.filter(type => ids.has(type.id));
}

export function glassColorsFor(node) {
  const ids = new Set(variantsForNode(node).map(variant => variant.color));
  return showerGlassColors.filter(color => ids.has(color.id));
}

export const hardwareColorById = id => showerHardwareColors.find(color => color.id === id) || null;
export const glassVariantById = (node,id) => variantsForNode(node).find(variant => variant.id === id) || null;
