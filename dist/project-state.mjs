/** Keep saved customer choices compatible with the current public catalogue. */
import {isShowerHardwareCompatible} from './shower-hardware.mjs?v=blue-actions-1';
export const retiredHardwareRoutes = Object.freeze({...Object.fromEntries([
  '/hardware/mirrors',
  '/hardware/mirrors/frame-profile',
  '/hardware/mirrors/lighting-profile',
  '/hardware/mirrors/frame',
  '/hardware/item/mirror-frame-profile',
  '/hardware/item/mirror-light-profile',
  '/hardware/item/round-mirror-frame',
].map(path => [path, '/catalog/mirrors'])),
  '/hardware/showers/holder':'/hardware/showers',
  '/hardware/partitions/holder':'/hardware/partitions',
});

const publicChoice = (choice, hardwareById) => {
  const item = hardwareById.get(choice?.id);
  if (!item) return null;
  const finish = item.finishes.find(value => value.id === choice.finishId);
  return {id:item.id,title:item.title,finishId:finish?.id || '',finishLabel:finish?.label || '',note:String(choice.note || '')};
};

const variantRoutePath = value => typeof value === 'string' ? value.replace(/^#(?=\/)/,'') : '';
const hasSavedValue = value => value !== undefined && value !== null && value !== '';

function restoreShowerVariant(item, node, resolveShowerVariant) {
  const variant = resolveShowerVariant(variantRoutePath(item.url));
  if (!variant || variant.node?.path !== node.path) return false;
  const expected = {glassType:variant.glassType.id};
  if (variant.glass) Object.assign(expected,{
    glassProfile:variant.glass.id,
    glassColor:variant.glass.color,
    materialPath:variant.glass.materialPath,
  });
  // A type-only URL cannot verify an already selected material. Keep those
  // customer choices, but fall back to the geometry rather than guessing.
  else if (['glassProfile','glassColor','materialPath'].some(key => hasSavedValue(item[key]))) return false;
  if (variant.hardwareColor) expected.hardwareFinishPreference = variant.hardwareColor.id;
  if (Object.entries(expected).some(([key,value]) => hasSavedValue(item[key]) && item[key] !== value)) return false;
  Object.assign(item,expected,{title:variant.title,url:(String(node.url || '').startsWith('#') ? '#' : '') + variant.path});
  return true;
}

export function normalizeSavedProject(input, {solutionsById, hardwareById, nodesByPath, resolveShowerVariant = () => null}) {
  const source = input && typeof input === 'object' ? input : {};
  const sourcePreferences=Array.isArray(source.hardwarePreferences)?source.hardwarePreferences:[];
  const reviewPreferences=[];
  const items = (Array.isArray(source.items) ? source.items : [])
    .filter(item => item && typeof item.id === 'string').slice(0,100).map(raw => {
      const item = {...raw};
      // Old metadata is not part of a customer's saved selection or its export.
      for (const key of ['sku','mpn','gtin','productID','article','articleNumber','articleCode','vendorCode','supplierCode','sourceBrand','sourceUrl']) delete item[key];
      const category = (typeof item.catalogPath === 'string' ? item.catalogPath.split('/')[2] : '') || solutionsById.get(item.id)?.category;
      const mirror = category === 'mirrors';
      const hardware = hardwareById.get(item.hardwareId);
      const showerNode=category==='showers'&&nodesByPath?.get(item.catalogPath);
      if(showerNode){
        item.catalogPath=showerNode.path;
        if(!showerNode.isLeaf || !restoreShowerVariant(item,showerNode,resolveShowerVariant)) item.url=showerNode.url;
        if(!showerNode.isLeaf){
          item.configurationNeedsReview=true;
          const explanation='Этот раздел теперь содержит несколько уточнённых конструкций. Откройте его и выберите конкретное исполнение; введённые размеры и пожелания сохранены.';
          if(!String(item.note||'').includes(explanation))item.note=[item.note,explanation].filter(Boolean).join('\n');
        }
      }
      const showerEvaluationNode=showerNode?.isLeaf?showerNode:showerNode&&item.preset?.opening?{...showerNode,preset:item.preset}:null;
      const showerMismatch=!!(showerEvaluationNode&&hardware&&!isShowerHardwareCompatible(hardware,showerEvaluationNode));
      if (mirror || showerMismatch || (item.hardwareId && (!hardware || (category && !hardware.applications.includes(category))))) {
        // Preserve the customer's own comment while removing the obsolete generated line.
        let note = String(item.note || '');
        if (item.hardwareNote) note = note.replace(String(item.hardwareNote),'').trim();
        note = note.split('\n').filter(line=>!/^\s*(?:Фурнитура|Отделка фурнитуры):/.test(line)).join('\n').trim();
        if (item.hardwareComment && !note.includes(item.hardwareComment)) note = [note,item.hardwareComment].filter(Boolean).join('\n');
        if(showerMismatch){
          const explanation='Фурнитура «'+hardware.title+'» снята с комплектации: она не соответствует выбранной схеме. Прежний выбор сохранён как пожелание к проекту; комплект подберём по схеме.';
          if(!note.includes(explanation))note=[note,explanation].filter(Boolean).join('\n');
          reviewPreferences.push({id:hardware.id,finishId:item.hardwareFinish,note:'Проверить применимость: ранее выбрано для «'+String(item.title||showerNode.title)+'». '+String(item.hardwareComment||'')});
        }
        item.note = note;
        for (const key of ['hardwareId','hardwareFinish','hardwareNote','hardwareComment']) delete item[key];
      } else if (hardware) {
        let note = String(item.note || '');
        if (item.hardwareNote) note = note.replace(String(item.hardwareNote),'').trim();
        note = note.split('\n').filter(line=>!/^\s*(?:Фурнитура|Отделка фурнитуры):/.test(line)).join('\n').trim();
        const finish = hardware.finishes.find(value=>value.id===item.hardwareFinish);
        item.hardwareFinish = finish?.id || '';
        item.hardwareNote = `Фурнитура: ${hardware.title}${hardware.brand==='Pauli'?' · Pauli':''}${finish?'\nОтделка фурнитуры: '+finish.label:''}`;
        item.note = [note,item.hardwareNote,item.hardwareComment && !note.includes(item.hardwareComment) ? item.hardwareComment : ''].filter(Boolean).join('\n');
      }
      return item;
    });
  return {
    items,
    hardwarePreferences:[...sourcePreferences,...reviewPreferences.filter((choice,index)=>!sourcePreferences.some(previous=>previous?.id===choice.id)&&reviewPreferences.findIndex(previous=>previous.id===choice.id)===index)].map(choice => publicChoice(choice,hardwareById)).filter(Boolean),
    description:String(source.description || ''),name:String(source.name || ''),contact:String(source.contact || ''),
  };
}
