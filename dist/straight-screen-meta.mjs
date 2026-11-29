import {nodeTrail} from './catalog-tree.mjs?v=blue-actions-1';
import {showerReferenceVisual} from './shower-visual.mjs?v=blue-actions-1';
import {straightVisual} from './straight-screen-visual.mjs?v=blue-actions-1';

// The review host remains private/noindex. Set this origin to the final domain
// together with the hosting configuration when preparing public publication.
export const STRAIGHT_SCREEN_ORIGIN='https://vip-glass-atelier.battonjhon661.chatgpt.site';
export function straightScreenMetadata(state,{origin=state.origin||STRAIGHT_SCREEN_ORIGIN}={}){
 const {content,glass,finish,node,path,stage}=state;
 origin=String(origin).replace(/\/+$/,'');
 const url=origin+path;
 const title='VIP Glass — '+content.title.replace(/^VIP Glass\s*[—–-]\s*/,'').replace(/\s*[|—–-]\s*VIP Glass$/,'');
 const description=content.description,visual=node.id==='showers-open-straight'?straightVisual(glass,finish):showerReferenceVisual(node);
 const imageUrl=new URL(visual.src,origin+'/').href;
 const trail=[{title:'Главная',path:'/'},{title:'Продукция',path:'/catalog'},...nodeTrail(node)];
 if(path!==node.path)trail.push({title:content.h1,path});
 const final=stage==='finish';
 const product={'@type':final?'Product':'ProductGroup',
  '@id':url+'#product',name:content.h1,description,url,image:imageUrl,
  brand:{'@type':'Brand',name:'VIP Glass'},category:nodeTrail(node).slice(0,-1).map(item=>item.title).join(' / '),
  ...(!final?{variesBy:stage==='glass'?['https://schema.org/color']:['https://schema.org/material','https://schema.org/color'],...(stage==='glass'?{material:glass.label}:{}),additionalProperty:[{'@type':'PropertyValue',name:'Конструкция',value:node.preset.configuration}]}:{
   material:glass.label,color:glass.label+'; фурнитура: '+finish.label,
   isVariantOf:{'@type':'ProductGroup','@id':origin+node.path+'#product',name:node.title,url:origin+node.path},
   additionalProperty:[{'@type':'PropertyValue',name:'Конструкция',value:node.preset.configuration},{'@type':'PropertyValue',name:'Отделка фурнитуры',value:finish.label}]
  })};
 return {title,description,url,structured:{'@context':'https://schema.org','@graph':[
  {'@type':['type','glass'].includes(stage)?'CollectionPage':'WebPage','@id':url+'#webpage',url,name:content.h1,description,inLanguage:'ru',mainEntity:{'@id':url+'#product'}},
  {'@type':'BreadcrumbList',itemListElement:trail.map((item,index)=>({'@type':'ListItem',position:index+1,name:item.title,item:origin+item.path}))},product
 ]}};
}
