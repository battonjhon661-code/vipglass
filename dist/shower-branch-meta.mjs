import {nodeTrail} from './catalog-tree.mjs?v=blue-actions-1';
import {showerEditorialFor} from './shower-content.mjs?v=blue-actions-1';
export function showerBranchMetadata(node,{origin='https://vip-glass-atelier.battonjhon661.chatgpt.site'}={}){
 const copy=showerEditorialFor(node),url=origin+node.path,title=node.title+' — виды и выбор | VIP Glass',description=node.title+'. '+copy.intro.split(/(?<=[.!?])\s/)[0];
 return {title,description,url,structured:{'@context':'https://schema.org','@graph':[
 {'@type':'CollectionPage','@id':url+'#webpage',url,name:node.title,description,inLanguage:'ru',mainEntity:{'@type':'ItemList',numberOfItems:node.children.length,itemListElement:node.children.map((child,index)=>({'@type':'ListItem',position:index+1,name:child.title,url:origin+child.path}))}},
 {'@type':'BreadcrumbList',itemListElement:[{title:'Главная',path:'/'},{title:'Продукция',path:'/catalog'},...nodeTrail(node)].map((item,index)=>({'@type':'ListItem',position:index+1,name:item.title,item:origin+item.path}))}
 ]}};
}
