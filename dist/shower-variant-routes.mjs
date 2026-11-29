import {catalogNodes,nodesByPath,nodeTrail} from './catalog-tree.mjs?v=blue-actions-1';
import {glassTypesFor,glassVariantsFor,glassVariantById,finishesFor} from './shower-variants.mjs?v=blue-actions-1';

/** Finish routes extend a geometry without duplicating its engineering model. */
export function variantPath(node,typeId,glassId,finishId) {
  if(!typeId)return node.path;
  const query = new URLSearchParams({glass_type:typeId});
  if(glassId) query.set('glass',glassId);
  if(finishId) query.set('hardware_color',finishId);
  return node.path+'/?'+query.toString();
}

export function resolveShowerVariant(path, routeParams) {
  const [raw, search='']=String(path||'').replace(/^#/,'').split('?');
  const clean=raw.split('#')[0].replace(/\/+$/,'');
  const marker=clean.indexOf('/glass/');
  const node=nodesByPath.get(marker>=0?clean.slice(0,marker):clean);
  if(!node?.isLeaf||node.category!=='showers')return null;
  const query=new URLSearchParams(search || routeParams);
  const parts=marker>=0?clean.slice(marker+7).split('/'):[];
  if(marker<0){
    if(!query.get('glass_type'))return null;
    parts.push(query.get('glass_type'));
    if(query.get('glass'))parts.push(query.get('glass'));
    if(query.get('hardware_color'))parts.push('hardware',query.get('hardware_color'));
  }
  if(![1,2,4].includes(parts.length)||(parts.length===4&&parts[2]!=='hardware'))return null;
  const glassType=glassTypesFor(node).find(x=>x.id===parts[0]);
  if(!glassType)return null;
  const glass=parts[1]?glassVariantById(node,parts[1]):null;
  if(parts[1]&&(!glass||glass.type!==glassType.id))return null;
  const hardwareColor=parts[3]?finishesFor(node).find(x=>x.id===parts[3]):null;
  if(parts[3]&&!hardwareColor)return null;
  const stage=hardwareColor?'finish':glass?'glass':'type';
  const typePath=variantPath(node,glassType.id);
  const glassPath=glass?variantPath(node,glassType.id,glass.id):null;
  const canonicalPath=variantPath(node,glassType.id,glass?.id,hardwareColor?.id);
  const title=[node.title,glass?.label||glassType.label,hardwareColor?.label].filter(Boolean).join(' · ');
  const trail=[{path:'/catalog',title:'Продукция'},...nodeTrail(node),{path:typePath,title:glassType.label}];
  if(glass)trail.push({path:glassPath,title:glass.label});
  if(hardwareColor)trail.push({path:canonicalPath,title:hardwareColor.label});
  const params=new URLSearchParams({glass_type:glassType.id});
  if(glass){params.set('glass',glass.id);params.set('glass_color',glass.color);}
  if(hardwareColor)params.set('hardware_color',hardwareColor.id);
  const children=stage==='type'
    ?glassVariantsFor(node,new URLSearchParams({glass_type:glassType.id})).map(g=>({path:variantPath(node,glassType.id,g.id),title:g.label,kind:'glass',glassType,glass:g}))
    :stage==='glass'?finishesFor(node).map(f=>({path:variantPath(node,glassType.id,glass.id,f.id),title:f.label,kind:'finish',glassType,glass,hardwareColor:f})):[];
  return {node,stage,glassType,glass,hardwareColor,path:canonicalPath,canonicalPath,title,trail,children,params,
    intro:stage==='type'?'Выберите цвет и поверхность стекла для этой конструкции.':stage==='glass'?'Выберите цвет фурнитуры для выбранного стекла.':'Выбранное сочетание стекла и отделки фурнитуры. Размеры и состав комплекта согласуем по проекту.'};
}

export function* showerVariantPages() {
  for(const node of catalogNodes.filter(n=>n.category==='showers'&&n.isLeaf)){
    for(const type of glassTypesFor(node)){
      const typePage=resolveShowerVariant(variantPath(node,type.id));
      yield typePage;
      for(const choice of typePage.children){
        const glassPage=resolveShowerVariant(choice.path);yield glassPage;
        for(const finish of glassPage.children)yield resolveShowerVariant(finish.path);
      }
    }
  }
}
