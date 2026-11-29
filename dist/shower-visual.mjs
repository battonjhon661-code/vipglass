/** Deterministic catalogue illustrations. No recolouring of reference photographs. */
import {straightVisual} from './straight-screen-visual.mjs?v=blue-actions-1';
import {glassVariantsFor,finishesFor} from './shower-variants.mjs?v=blue-actions-1';
import {mediaForNode} from './catalog-media.mjs?v=blue-actions-1';
import {showerModelFor} from './shower-models.mjs?v=blue-actions-1';

const size=1024;
const cache=new Map();
const caption='Иллюстрация выбранных материалов; конструктивные размеры и крепления уточняются по проекту.';
const metals={
 chrome:['#505c65','#e6edf0','#9aa6ae','#fafcfc','#76828b'],
 satin:['#7c858a','#c2c9cb','#9ca5aa','#d8dfe1','#7b878e'],
 gunmetal:['#26343d','#72828d','#3f515d','#99a6af','#34454f'],
 black:['#101619','#465057','#202a2f','#656e73','#172025'],
 white:['#b3b4ae','#fffef5','#e7e7e1','#ffffff','#c8cac5'],
 gold:['#7c5c29','#e6ce91','#b18c42','#f9e6ae','#927333'],
 'brushed-gold':['#8a7346','#cabb90','#ac985f','#e0d2aa','#9c8753'],
 'antique-bronze':['#4d3b29','#a68a62','#785c3e','#c3ab86','#655039'],
};
const optics={
 clear:{fill:'#e7f0f5',opacity:.075,edge:'#788994'},
 bronze:{fill:'#846047',opacity:.29,edge:'#756352'},
 graphite:{fill:'#53616d',opacity:.34,edge:'#56616b'},
 dark:{fill:'#2e3a46',opacity:.62,edge:'#374651'},
 gold:{fill:'#c09a4c',opacity:.29,edge:'#a58b59'},
};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=value=>Number(value.toFixed(2));
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const interpolate=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const choose=(items,value)=>items.find(item=>item.id===(typeof value==='string'?value:value?.id))||items[0];

export function showerReferenceVisual(node){
 const a=mediaForNode(node);return {src:a.src.startsWith('./')?'/'+a.src.slice(2):a.src,alt:a.alt||node.title,width:a.width||1254,height:a.height||1254,caption:a.caption||'Базовый вид конструкции.'};
}

function frame(pane){
 const vs=pane.vertices,minZ=Math.min(...vs.map(v=>v[2])),maxZ=Math.max(...vs.map(v=>v[2]));
 if(pane.curve){const {center,radius,startAngle,endAngle}=pane.curve;return {bottom:minZ,top:maxZ,length:Math.abs(endAngle-startAngle)*Math.PI/180*radius,at:(u,v)=>{const a=(startAngle+(endAngle-startAngle)*u)*Math.PI/180;return [center[0]+radius*Math.cos(a),center[1]+radius*Math.sin(a),minZ+(maxZ-minZ)*v];}};}
 const p=vs[0],q=vs.find(v=>distance(v,p)>.001)||vs[1],len=distance(p,q),dir=[(q[0]-p[0])/len,(q[1]-p[1])/len];
 const positions=vs.map(v=>(v[0]-p[0])*dir[0]+(v[1]-p[1])*dir[1]),lo=Math.min(...positions),hi=Math.max(...positions);
 return {bottom:minZ,top:maxZ,length:hi-lo,at:(u,v)=>[p[0]+dir[0]*(lo+(hi-lo)*u),p[1]+dir[1]*(lo+(hi-lo)*u),minZ+(maxZ-minZ)*v]};
}
function projection(model){
 const raw=p=>[p[0]*.86+p[1]*.5,-p[2]*.93+p[0]*.17-p[1]*.30];
 const all=model.panes.flatMap(p=>p.vertices),points=all.map(raw);
 const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
 const scale=Math.min(690/(maxX-minX+.35),785/(maxY-minY+.3)),cx=(minX+maxX)/2,cy=(minY+maxY)/2;
 return {scale,project:p=>{const r=raw(p);return [n(512+(r[0]-cx)*scale),n(482+(r[1]-cy)*scale)];}};
}
const projectedPath=(vs,P,close=true)=>vs.map((v,i)=>`${i?'L':'M'}${P(v).join(' ')}`).join('')+(close?'Z':'');
const colorShade=(hex,f)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('');

/** Exported for geometric/render verification without browser-only APIs. */
export function renderShowerSvg(node,glassOrId,finishOrId){
 const model=showerModelFor(node);if(!model)throw new Error('No authored shower illustration: '+node?.id);
 const glass=choose(glassVariantsFor(node),glassOrId),finish=choose(finishesFor(node),finishOrId);if(!glass||!finish)throw new Error('Unsupported material composition');
 const {project:P,scale}=projection(model),metal=metals[finish.id]||metals.chrome,optical=optics[glass.color]||optics.clear;
 const frost=['satin','sandblasted'].includes(glass.type),partial=glass.type==='partial-matte';
 const shape=vs=>projectedPath(vs,P),line=(a,b,attrs='')=>`<path d="${projectedPath([a,b],P,false)}" fill="none" ${attrs}/>`;
 const meshBox=(center,w,h,d,dir=[1,0],fill=metal[2],isMetal=true)=>{
  const normal=[-dir[1],dir[0]],v=[];for(const z of [-h/2,h/2])for(const side of [-1,1])for(const wide of [-1,1])v.push([center[0]+dir[0]*wide*w/2+normal[0]*side*d/2,center[1]+dir[1]*wide*w/2+normal[1]*side*d/2,center[2]+z]);
  const faces=[[0,1,3,2],[0,2,6,4],[1,3,7,5],[0,1,5,4],[2,3,7,6],[4,5,7,6]];
  return faces.map((idx,i)=>`<path d="${shape(idx.map(j=>v[j]))}" fill="${isMetal&&i===3?'url(#metal)':colorShade(fill,[.78,.75,.86,.99,1.03,1.12][i])}" stroke="${isMetal?metal[0]:colorShade(fill,.8)}" stroke-width=".45" stroke-linejoin="round"/>`).join('');
 };
 const rod=(a,b,width=.013)=>{
  const A=P(a),B=P(b),stroke=Math.max(2,width*scale);return `<path d="M${A}L${B}" fill="none" stroke="${metal[0]}" stroke-width="${n(stroke+1.6)}" stroke-linecap="round"/><path d="M${A}L${B}" fill="none" stroke="url(#metal)" stroke-width="${n(stroke)}" stroke-linecap="round"/>`;
 };
 const plate=(position,direction=[1,0],w=.058,h=.079)=>meshBox(position,w,h,.018,direction);
 const all=model.panes.flatMap(p=>p.vertices),xlo=Math.min(0,...all.map(v=>v[0])),xhi=Math.max(model.width,...all.map(v=>v[0])),ylo=Math.min(0,...all.map(v=>v[1])),yhi=Math.max(model.depth,...all.map(v=>v[1]));
 const floor=[[xlo-.3,ylo-.3,0],[xhi+.35,ylo-.3,0],[xhi+.35,yhi+.3,0],[xlo-.3,yhi+.3,0]];
 const rear=[[xlo-.3,yhi,0],[xhi+.35,yhi,0],[xhi+.35,yhi,model.base+model.height+.14],[xlo-.3,yhi,model.base+model.height+.14]];
 let room=`<rect width="1024" height="1024" fill="url(#background)"/><ellipse cx="510" cy="852" rx="330" ry="82" fill="#8c7f6c" opacity=".07" filter="url(#softShadow)"/><path d="${shape(rear)}" fill="url(#backWall)" opacity=".65"/><path d="${shape(floor)}" fill="url(#floor)" stroke="#d6d1c7" stroke-width=".7"/>`;
 if(['niche','corner','left'].includes(model.walls))room+=`<path d="${shape([[xlo,ylo,0],[xlo,yhi,0],[xlo,yhi,model.base+model.height+.14],[xlo,ylo,model.base+model.height+.14]])}" fill="#ebe6dc" fill-opacity=".55"/>`;
 if(['niche','corner-reverse'].includes(model.walls))room+=`<path d="${shape([[xhi,ylo,0],[xhi,yhi,0],[xhi,yhi,model.base+model.height+.14],[xhi,ylo,model.base+model.height+.14]])}" fill="#e6e0d6" fill-opacity=".45"/>`;
 for(let i=0;i<6;i++){const x=xlo-.3+(xhi-xlo+.65)*i/5;room+=line([x,ylo-.3,0],[x,yhi+.3,0],'stroke="#beb8ac" stroke-opacity=".18" stroke-width=".7"');}
 for(let i=0;i<5;i++){const y=ylo-.3+(yhi-ylo+.6)*i/4;room+=line([xlo-.3,y,0],[xhi+.35,y,0],'stroke="#beb8ac" stroke-opacity=".18" stroke-width=".7"');}
 if(model.environment==='sauna'){
  for(let i=0;i<19;i++){const x=xlo+(xhi-xlo)*i/18;room+=line([x,yhi,.1],[x,yhi,model.base+model.height],'stroke="#ba9974" stroke-opacity=".27" stroke-width="5"');}
  room+=meshBox([(xlo+xhi)/2,yhi-.1,.47],Math.max(.4,xhi-xlo-.12),.12,.34,[1,0],'#c4a27d',false);
 }
 if(model.environment==='hammam')room+=meshBox([(xlo+xhi)/2,yhi-.1,.43],Math.max(.4,xhi-xlo-.12),.34,.35,[1,0],'#d6d2c9',false);
 if(model.environment==='tub'){
  const W=Math.max(1.7,model.width),D=model.depth;
  room+=meshBox([W/2,D/2,.29],W,.58,D,[1,0],'#edeae1',false);
  room+=`<path d="${shape([[.08,.08,.6],[W-.08,.08,.6],[W-.08,D-.08,.6],[.08,D-.08,.6]])}" fill="#b9bdbb" stroke="#fcfbf6" stroke-width="9" stroke-linejoin="round"/><path d="${shape([[.16,.15,.6],[W-.16,.15,.6],[W-.16,D-.15,.6],[.16,D-.15,.6]])}" fill="#e0e6e5"/>`;
 }
 if(model.features.includes('bench-notch')||model.features.includes('bench'))room+=meshBox([model.features.includes('bench')?xhi-.23:.2,.25,.3],.43,.6,.5,[1,0],'#cdc6b8',false);
 if(model.features.includes('wall-notch'))room+=meshBox([node.id.includes('door')?xhi-.08:.05,.1,1.08],.3,.64,.3,[1,0],'#d4cfc3',false);
 if(model.features.includes('beside-bath'))room+=meshBox([xhi+.24,.65,.29],.55,.58,1.3,[1,0],'#e6e5dd',false);
 let defs='',panes='';
 const sorted=[...model.panes].sort((a,b)=>{const depth=p=>p.vertices.reduce((s,v)=>s+v[0]*.5-v[1]*.86,0)/p.vertices.length;return depth(a)-depth(b);});
 for(let index=0;index<sorted.length;index++){
  const pane=sorted[index],id='p'+index,f=frame(pane),d=shape(pane.vertices);
  defs+=`<clipPath id="${id}"><path d="${d}"/></clipPath>`;
  let face=`<path d="${d}" fill="${frost?'#f1eee4':optical.fill}" fill-opacity="${frost?Math.max(.38,optical.opacity):optical.opacity}"/>`;
  if(frost)face+=`<g clip-path="url(#${id})" opacity=".62"><use href="#room" filter="url(#frost)"/></g><path d="${d}" fill="${glass.color==='clear'?'#e9ece9':optical.fill}" fill-opacity="${glass.type==='sandblasted'?'.64':'.45'}"/>`;
  if(pane.curve){
   for(let s=0;s<12;s++){const a=s/12,b=(s+1)/12;face+=`<path d="${shape([f.at(a,0),f.at(b,0),f.at(b,1),f.at(a,1)])}" fill="#fff" fill-opacity="${n(.018+.1*Math.pow(Math.cos(a*Math.PI*1.5),8))}"/>`;}
  }
  face+=`<g clip-path="url(#${id})"><path d="${shape([f.at(.06,.08),f.at(.22,.1),f.at(.69,.98),f.at(.47,1.03)])}" fill="url(#reflection)" opacity="${frost?'.25':'.6'}"/><path d="${shape([f.at(.76,-.02),f.at(.8,-.02),f.at(.99,1.02),f.at(.94,1.02)])}" fill="#fff" opacity=".3"/>`;
  if(glass.type==='fluted'){
   const count=Math.max(12,Math.round(f.length*35));for(let j=1;j<count;j++){const u=j/count;face+=line(f.at(u,0),f.at(u,1),'stroke="#fff" stroke-opacity=".55" stroke-width="2"')+line(f.at(u+.006,0),f.at(u+.006,1),`stroke="${optical.edge}" stroke-opacity=".26" stroke-width="1.3"`);}
  }
  if(partial){
   const stripes=glass.id.includes('stripes');for(const [lo,hi]of(stripes?[[.2,.24],[.31,.35],[.42,.46],[.53,.57],[.64,.68],[.75,.79]]:[[.32,.72]]))face+=`<path d="${shape([f.at(0,lo),f.at(1,lo),f.at(1,hi),f.at(0,hi)])}" fill="#f0f1ec" fill-opacity=".73"/>`;
  }
  if(glass.type==='patterned'){
   if(glass.id.includes('geometric')){
    for(let row=0;row<9;row++)for(let col=0;col<5;col++){const u=col/5,v=row/9;face+=`<path d="${shape([f.at(u,v+.055),f.at(u+.1,v),f.at(u+.2,v+.055),f.at(u+.1,v+.11)])}" fill="#fff" fill-opacity=".1" stroke="${optical.edge}" stroke-opacity=".3" stroke-width=".8"/>`;}
   }else if(glass.id.includes('grain')){
    for(let j=0;j<115;j++){const u=((j*67)%113)/113,v=((j*43)%109)/109,p=P(f.at(u,v));face+=`<circle cx="${p[0]}" cy="${p[1]}" r="${j%3===0?1.7:1}" fill="${j%2?'#fff':optical.edge}" opacity=".34"/>`;}
   }else{
    for(let row=0;row<15;row++){const pts=[];for(let col=0;col<=16;col++){const u=col/16,v=row/15+.025*Math.sin(col*1.9+row*.8);pts.push(f.at(u,v));}face+=`<path d="${projectedPath(pts,P,false)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/>`;}
   }
  }
  face+='</g>';
  face+=`<path d="${d}" fill="none" stroke="${optical.edge}" stroke-opacity="${glass.color==='clear'?'.6':'.85'}" stroke-width="1.65" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".47" stroke-width=".6" stroke-linejoin="round"/>`;
  let hardware='';
  const a=f.at(0,0),b=f.at(1,0),directionLength=distance(a,b),direction=[(b[0]-a[0])/directionLength,(b[1]-a[1])/directionLength];
  const hardwareLevels=[model.base+model.height*.18,model.base+model.height*.82].filter(z=>z>f.bottom+.06&&z<f.top-.06);
  if(pane.role==='fixed'){
   if(pane.wallEdge){const u=pane.wallEdge==='end'?1:0;for(const z of hardwareLevels){const at=f.at(u,(z-f.bottom)/(f.top-f.bottom));hardware+=plate(at,direction);}}
   for(const u of [.15,.85])hardware+=plate(f.at(u,.009),direction,.055,.048);
  }else if(pane.travel==='sliding'){
   for(const u of [.18,.82]){const at=f.at(u,.975);hardware+=plate(at,direction,.06,.075);const p=P([at[0],at[1]-.018,at[2]+.02]);hardware+=`<circle cx="${p[0]}" cy="${p[1]}" r="${n(scale*.015)}" fill="${metal[1]}" stroke="${metal[0]}" stroke-width="1"/>`;}
  }else if(pane.hinge){
   const u=pane.hinge.edge==='end'?1:0;
   if(pane.hinge.support==='profile'){hardware+=rod(f.at(u,.015),f.at(u,.985),.035);}
   else for(const z of hardwareLevels.length?hardwareLevels:[f.bottom+(f.top-f.bottom)*.2,f.bottom+(f.top-f.bottom)*.8]){const at=f.at(u,(z-f.bottom)/(f.top-f.bottom));hardware+=plate(at,direction,.073,.082);hardware+=rod([at[0],at[1],z-.04],[at[0],at[1],z+.04],.012);}
  }
  const terminalFold=pane.foldIndex===undefined||pane.foldIndex===pane.foldCount-1;
  if(pane.role==='moving'&&terminalFold){
   const edge=pane.hinge?.edge==='end'?0:1,u=edge===1?Math.max(.14,1-.08/f.length):Math.min(.86,.08/f.length),at=f.at(u,Math.min(.68,(model.base+.95-f.bottom)/(f.top-f.bottom)));
   const normal=[direction[1],-direction[0]],top=[at[0]+normal[0]*.04,at[1]+normal[1]*.04,at[2]+.11],bottom=[top[0],top[1],at[2]-.11];
   hardware+=rod(top,bottom,.018)+rod([at[0],at[1],top[2]],top,.014)+rod([at[0],at[1],bottom[2]],bottom,.014);
  }
  panes+=`<g data-pane="${esc(pane.id)}" data-role="${pane.role}">${face}${hardware}</g>`;
 }
 let tracks='';
 if(model.features.includes('sliding')){
  const families=new Map();for(const pane of model.panes){if(pane.curve)continue;const f=frame(pane),a=f.at(0,1),b=f.at(1,1),dx=Math.abs(b[0]-a[0]),dy=Math.abs(b[1]-a[1]);if(pane.id.startsWith('side-right')||pane.id.startsWith('side-left'))continue;const key=dx>dy?'front':'side';if(!families.has(key))families.set(key,[]);families.get(key).push(a,b);}
  for(const points of families.values()){const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),z=Math.max(...points.map(p=>p[2]))+.04;tracks+=rod([Math.min(...xs),Math.min(...ys),z],[Math.max(...xs),Math.max(...ys),z],.023);}
 }
 if(!model.features.includes('sliding')&&!model.features.includes('transom')&&!model.features.includes('sloped-top')){
  const fixedFront=model.panes.find(p=>p.role==='fixed'&&p.id.startsWith('front')&&!p.curve);
  if(fixedFront&&model.environment!=='sauna'&&model.environment!=='hammam'){
   const f=frame(fixedFront),a=f.at(.82,.975),b=[a[0],yhi,a[2]];tracks+=rod(a,b,.015)+plate(a,[1,0],.04,.04)+plate(b,[1,0],.04,.04);
  }
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${size}" height="${size}" viewBox="0 0 1024 1024" role="img" aria-label="${esc(node.title+'; '+glass.label+'; '+finish.label)}"><defs><linearGradient id="background" x2="0" y2="1"><stop stop-color="#fbfaf7"/><stop offset="1" stop-color="#efede6"/></linearGradient><linearGradient id="floor" x2=".7" y2="1"><stop stop-color="#e9e4d9"/><stop offset=".55" stop-color="#f4f0e7"/><stop offset="1" stop-color="#ded8cd"/></linearGradient><linearGradient id="backWall" x2="1" y2="0"><stop stop-color="#e5e0d6"/><stop offset=".48" stop-color="#fbf8f0"/><stop offset="1" stop-color="#eee8dc"/></linearGradient><linearGradient id="metal" x2="1" y2=".15">${metal.map((c,i)=>`<stop offset="${i/(metal.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient><linearGradient id="reflection" x2="1" y2="0"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".66"/><stop offset=".9" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="softShadow"><feGaussianBlur stdDeviation="16"/></filter><filter id="frost"><feGaussianBlur stdDeviation="7"/></filter>${defs}</defs><g id="room">${room}</g>${panes}${tracks}</svg>`;
}

export function showerVisual(node,glassOrId,finishOrId){
 if(node?.id==='showers-open-straight')return straightVisual(glassOrId,finishOrId);
 const glass=choose(glassVariantsFor(node),glassOrId),finish=choose(finishesFor(node),finishOrId);
 if(!glass||!finish||!showerModelFor(node))return showerReferenceVisual(node);
 const key=[node.id,glass.id,finish.id].join('|');if(cache.has(key))return cache.get(key);
 const svg=renderShowerSvg(node,glass,finish),visual={src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),alt:`${node.title}: ${glass.label}; фурнитура — ${finish.label}. Иллюстрация сочетания материалов.`,width:size,height:size,caption};
 if(cache.size>=16)cache.delete(cache.keys().next().value);cache.set(key,visual);return visual;
}
