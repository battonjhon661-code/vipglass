import {nodesByPath} from './catalog-tree.mjs?v=blue-actions-1';
import {resolveShowerVariant,variantPath} from './shower-variant-routes.mjs?v=blue-actions-1';
import {glassVariantsFor,finishesFor} from './shower-variants.mjs?v=blue-actions-1';
import {straightScreenContent} from './straight-screen-content.mjs?v=blue-actions-1';
import {showerContent,expandSelectionStage} from './shower-content.mjs?v=blue-actions-1';

export const STRAIGHT_SCREEN_PATH='/catalog/showers/showers-open/showers-open-straight';
export const isStraightScreenNode=node=>node?.category==='showers'&&node?.id==='showers-open-straight';
export const isShowerProductNode=node=>node?.category==='showers'&&node?.isLeaf===true;
export function getStraightScreenState(path,params=new URLSearchParams()) {
  const clean=String(path||'').replace(/^#/,'').split(/[?#]/)[0].replace(/\/+$/,'');
  const variant=resolveShowerVariant(path,params);
  const node=variant?.node||nodesByPath.get(clean);
  if(!isShowerProductNode(node))return null;
  const query=new URLSearchParams(params);
  if(variant)for(const [key,value] of variant.params)query.set(key,value);
  const glass=variant?.glass||glassVariantsFor(node,query)[0];
  const finish=variant?.hardwareColor||finishesFor(node).find(f=>f.id===(query.get('hardware_color')||'chrome'));
  if(!glass||!finish)return null;
  const isBase=!variant,stage=variant?.stage||'base';
  const canonicalPath=variant?.path||node.path;
  const original=isStraightScreenNode(node);
  let content={...(original?straightScreenContent(glass,finish,{base:isBase}):showerContent(node,glass,finish,{base:isBase,stage,glassType:variant?.glassType}))};
  if(original&&stage==='type'){
    content.h1='Прямой экран у стены · '+variant.glassType.label;
    content.title='Прямой душевой экран: '+variant.glassType.label+' — VIP Glass';
    content.description='Прямой неподвижный экран: '+variant.glassType.label.toLowerCase()+'. Сравните поверхности, оттенки стекла и восемь отделок фурнитуры в одной конструкции.';
  }else if(original&&stage==='glass'){
    content.h1='Прямой экран у стены · '+glass.label;
    content.title='Прямой душевой экран: '+glass.label+' — VIP Glass';
    content.description='Неподвижный душевой экран из стекла «'+glass.label+'». Сравните восемь отделок креплений, посмотрите сочетание в интерьере и укажите размеры.';
  }
  if(original&&['type','glass'].includes(stage))content=expandSelectionStage(content,node,glass,finish,{stage,glassType:variant?.glassType});
  const selectedParams=new URLSearchParams({glass:glass.id,glass_type:glass.type,glass_color:glass.color,hardware_color:finish.id});
  return {node,glass,finish,path:canonicalPath,isBase,stage,content,params:selectedParams};
}
export function straightScreenChoicePath(state,{glassId=state.glass.id,finishId=state.finish.id}={}){
  const glass=glassVariantsFor(state.node).find(g=>g.id===glassId);
  const finish=finishesFor(state.node).find(f=>f.id===finishId);
  return glass&&finish?variantPath(state.node,glass.type,glass.id,finish.id):null;
}
