/**
 * Catalogue topology illustrations, not fabrication drawings or supplier CAD.
 * World coordinates: x = front width, y = depth, z = elevation. Normalized
 * display proportions are deliberately independent of the visitor's dimensions.
 */
import {catalogNodes} from './catalog-tree.mjs?v=blue-actions-1';

const H=2.2;
const definitions={};
const point=(x,y,z)=>[x,y,z];
const flat=(id,role,a,b,{bottom=0,top=H,hinge=null,group=null,wallEdge=null}={})=>({id,role,vertices:[point(...a,bottom),point(...b,bottom),point(...b,top),point(...a,top)],hinge,group,wallEdge});
const hinge=(support='glass',edge='start')=>({support,edge});
const widths=pattern=>pattern.map(v=>v==='f'?.31:.69);
function line(pattern,a,b,{base=0,height=H,weights=widths(pattern),hinges=[],groups=[],prefix='front',wallEdges=[]}={}){
 const total=weights.reduce((s,n)=>s+n,0),out=[];let at=0;
 pattern.forEach((role,i)=>{const next=at+weights[i]/total;
  const start=[a[0]+(b[0]-a[0])*at,a[1]+(b[1]-a[1])*at];
  const end=[a[0]+(b[0]-a[0])*next,a[1]+(b[1]-a[1])*next];
  out.push(flat(prefix+'-'+i,role==='f'?'fixed':'moving',start,end,{bottom:base,top:base+height,hinge:role==='f'?null:(hinges[i]||hinge(i===0?'wall':'glass')),group:role==='f'?null:(groups[i]??prefix+'-door-'+i),wallEdge:wallEdges[i]||null}));at=next;
 });return out;
}
function plane(pattern,{W=1.45,D=.95,base=0,height=H,environment='shower',...options}={}){
 return {width:W,depth:D,base,height,environment,panes:line(pattern,[0,0],[W,0],{base,height,...options}),features:['planar'],walls:'niche'};
}
function corner(pattern,options={}){
 const m=plane(pattern,{W:1.15,D:.95,...options});
 m.panes.push(flat('side-right','fixed',[m.width,0],[m.width,m.depth],{bottom:m.base,top:m.base+m.height,wallEdge:'end'}));m.features=['corner'];m.walls='corner';return m;
}
function ushape(pattern,options={}){
 const m=corner(pattern,options);m.panes.push(flat('side-left','fixed',[0,0],[0,m.depth],{bottom:m.base,top:m.base+m.height,wallEdge:'end'}));m.features=['u-shape'];m.walls='back';return m;
}
function set(id,m,features=[]){definitions[id]={...m,id,features:[...m.features,...features]};return definitions[id];}
function folding(m,{reverse=false,groups=null,inward=false}={}){
 const moving=m.panes.filter(p=>p.role==='moving');
 const bundles=groups||[moving.map(p=>p.id)];
 for(let g=0;g<bundles.length;g++){
  const ps=bundles[g].map(id=>m.panes.find(p=>p.id===id));if(reverse)ps.reverse();
  if(!ps.length)continue;
  const a=reverse?ps[0].vertices[1]:ps[0].vertices[0],last=ps.at(-1),b=reverse?last.vertices[0]:last.vertices[1];
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),dir=[dx/len,dy/len],normal=[-dir[1],dir[0]],count=ps.length;
  for(let i=0;i<count;i++){
   const advance=len*.73/count,deflect=(inward?1:-1)*Math.min(.27,len/count*.45);
   const u=[a[0]+dir[0]*advance*i+normal[0]*(i%2?deflect:0),a[1]+dir[1]*advance*i+normal[1]*(i%2?deflect:0)];
   const v=[a[0]+dir[0]*advance*(i+1)+normal[0]*((i+1)%2?deflect:0),a[1]+dir[1]*advance*(i+1)+normal[1]*((i+1)%2?deflect:0)];
   const old=ps[i],bottom=old.vertices[0][2],top=old.vertices[3][2];
   old.vertices=[point(...u,bottom),point(...v,bottom),point(...v,top),point(...u,top)];old.hinge=hinge(i?'fold':old.hinge?.support||'wall');old.group='fold-'+g;old.foldIndex=i;old.foldCount=count;
  }
 }
 m.features.push('folding',inward?'fold-inward':'fold-outward');return m;
}
function sliding(m){for(const p of m.panes.filter(p=>p.role==='moving')){const a=p.vertices[0],b=p.vertices[1],length=Math.hypot(b[0]-a[0],b[1]-a[1]);const normal=[(b[1]-a[1])/length,-(b[0]-a[0])/length];for(const v of p.vertices){v[0]+=normal[0]*.035;v[1]+=normal[1]*.035;}p.hinge=null;p.travel='sliding';}m.features.push('sliding');return m;}
function curved(id,role,center,radius,startAngle,endAngle,{bottom=0,top=H,group=null,hinge:hingeValue=null}={}){
 const samples=24,lower=[];for(let i=0;i<=samples;i++){const a=(startAngle+(endAngle-startAngle)*i/samples)*Math.PI/180;lower.push([center[0]+radius*Math.cos(a),center[1]+radius*Math.sin(a),bottom]);}
 return {id,role,vertices:[...lower,...lower.map(p=>[p[0],p[1],top]).reverse()],curve:{center,radius,startAngle,endAngle,samples},hinge:hingeValue,group};
}
const wall=hinge('wall'),glass=hinge('glass'),glassEnd=hinge('glass','end'),wallEnd=hinge('wall','end');

// Open configurations: none has a moving glass panel.
set('showers-open-straight',plane(['f'],{W:1.05,wallEdges:['start']}),['walk-in']);
set('showers-open-return',corner(['f'],{W:1.05,D:.35,wallEdges:['start']}),['walk-in','short-return']);
set('showers-open-island',{...plane(['f'],{W:1.2}),walls:'back',features:['island-screen'],panes:[flat('island','fixed',[.2,.25],[1.4,.25])]},['two-open-passages']);
set('showers-u-open',ushape(['f'],{W:1.3,D:.9,weights:[1]}),['walk-in','open-front-gap']);
definitions['showers-open-straight'].walls='left';definitions['showers-open-return'].walls='left';definitions['showers-open-return'].panes[1].wallEdge=null;
definitions['showers-u-open'].panes[0].vertices=flat('front-0','fixed',[0,0],[.74,0]).vertices;

// Sliders are a separate opening family, with their true envelope retained.
set('showers-niche-sliding-single',sliding(plane(['f','d'],{hinges:[null,null]})));
set('showers-niche-sliding-center',sliding(plane(['f','d','f'])));
set('showers-niche-sliding-pair',sliding(plane(['f','d','d','f'],{W:1.8})));
set('showers-corner-sliding-three-glass',sliding(corner(['f','d'])));
const cornerSlidingPair=plane(['f','d'],{W:1.15,D:1.05});cornerSlidingPair.panes.push(...line(['d','f'],[1.15,0],[1.15,1.05],{prefix:'side'}));cornerSlidingPair.features=['corner','corner-entry'];cornerSlidingPair.walls='corner';
set('showers-corner-sliding-corner-pair',sliding(cornerSlidingPair));
set('showers-corner-sliding-center-single',sliding(corner(['f','d','f'],{W:1.5})));
set('showers-corner-sliding-front-pair',sliding(corner(['f','d','d','f'],{W:1.7})));
set('showers-u-sliding-four-glass',sliding(ushape(['f','d'],{W:1.3})));
set('showers-u-sliding-six-glass',sliding(ushape(['f','d','d','f'],{W:1.8})));

// Niche: wall and glass supports are explicit, rather than inferred from count.
set('showers-niche-swing-doors-single',plane(['d'],{W:.85,hinges:[wall]}));
set('showers-niche-swing-doors-pair',plane(['d','d'],{W:1.4,hinges:[wall,wallEnd]}));
set('showers-niche-swing-doors-monohinge',plane(['d'],{W:.85,hinges:[hinge('profile')]}),['monohinge']);
set('showers-niche-swing-fixed-side',plane(['d','f'],{hinges:[wall],wallEdges:[null,'end']}));
set('showers-niche-swing-fixed-side-glass',plane(['f','d'],{hinges:[null,glass],wallEdges:['start']}));
set('showers-niche-swing-fixed-between',plane(['f','d','f'],{hinges:[null,glass],wallEdges:['start',null,'end']}));
set('showers-niche-swing-fixed-pair-between',plane(['f','d','d','f'],{W:1.8,hinges:[null,glass,glassEnd],wallEdges:['start',null,null,'end']}));
set('showers-niche-swing-fixed-pair-one-fixed',plane(['f','d','d'],{W:1.65,hinges:[null,glass,wallEnd],wallEdges:['start']}));
set('showers-niche-folding-double-outward',folding(plane(['d','d'],{W:1.1,hinges:[wall,hinge('fold')]})));
set('showers-niche-folding-double-inward',folding(plane(['d','d'],{W:1.1,hinges:[wall,hinge('fold')]}),{inward:true}));
set('showers-niche-folding-with-fixed-wall-hinged',folding(plane(['d','d','f'],{hinges:[wall,hinge('fold')],wallEdges:[null,null,'end']})));
set('showers-niche-folding-with-fixed-glass-hinged',folding(plane(['f','d','d'],{hinges:[null,glass,hinge('fold')],wallEdges:['start']})));
set('showers-niche-folding-between-fixed',folding(plane(['f','d','d','f'],{W:1.65,hinges:[null,glass,hinge('fold')],wallEdges:['start',null,null,'end']})));
for(const [id,pattern] of [
 ['showers-niche-folding-pair-no-fixed',['d','d','d','d']],
 ['showers-niche-folding-pair-one-fixed',['f','d','d','d','d']],
 ['showers-niche-folding-pair-between-fixed',['f','d','d','d','d','f']],
]){
 const m=plane(pattern,{W:1.9}),moving=m.panes.filter(p=>p.role==='moving');
 moving[0].hinge=hinge(pattern[0]==='f'?'glass':'wall');moving[3].hinge=hinge(pattern.at(-1)==='f'?'glass':'wall','end');
 folding(m,{groups:[[moving[0].id,moving[1].id]]});folding(m,{reverse:true,groups:[[moving[2].id,moving[3].id]]});
 moving[2].group=moving[3].group='fold-right';set(id,m);
}

// Corner swing and folding: frontal entrances differ from corner meeting leaves.
set('showers-corner-door-two-sides',corner(['d'],{hinges:[wall]}));
set('showers-corner-door-glass-hinged',corner(['d'],{hinges:[glassEnd]}));
set('showers-corner-door-fixed-wall-hinged',corner(['d','f'],{hinges:[wall]}));
set('showers-corner-door-fixed-glass-hinged',corner(['f','d'],{hinges:[null,glass],wallEdges:['start']}));
function cornerEntry(frontPattern,sidePattern,{frontHinges=[],sideHinges=[]}={}){
 const m=plane(frontPattern,{W:1.2,D:1.05,hinges:frontHinges});m.panes.push(...line(sidePattern,[1.2,0],[1.2,1.05],{prefix:'side',hinges:sideHinges}));m.features=['corner','corner-entry'];m.walls='corner';return m;
}
set('showers-corner-door-corner-pair',cornerEntry(['f','d'],['d','f'],{frontHinges:[null,glass],sideHinges:[glassEnd]}));
set('showers-corner-door-corner-no-fixed',cornerEntry(['d'],['d'],{frontHinges:[wall],sideHinges:[wallEnd]}));
set('showers-corner-door-pair-one-fixed',cornerEntry(['f','d'],['d'],{frontHinges:[null,glass],sideHinges:[wallEnd]}));
set('showers-corner-door-center-between',corner(['f','d','f'],{W:1.45,hinges:[null,glass]}));
set('showers-corner-door-monohinge',corner(['d'],{hinges:[hinge('profile')]}),['monohinge']);
set('showers-corner-door-front-pair-no-front-fixed',corner(['d','d'],{W:1.45,hinges:[wall,glassEnd]}));
set('showers-corner-door-front-pair-one-fixed',corner(['f','d','d'],{W:1.6,hinges:[null,glass,glassEnd]}));
set('showers-corner-door-front-pair-between',corner(['f','d','d','f'],{W:1.8,hinges:[null,glass,glassEnd]}));
set('showers-corner-folding-wall',folding(corner(['d','d'],{hinges:[wall,hinge('fold')]})));
set('showers-corner-folding-glass',folding(corner(['d','d'],{hinges:[hinge('fold','end'),glassEnd]}),{reverse:true}));
set('showers-corner-folding-front-fixed',folding(corner(['f','d','d'],{W:1.4,hinges:[null,glass,hinge('fold')]})));
const cornerFoldPair=cornerEntry(['d','d'],['d','d'],{frontHinges:[wall,hinge('fold')],sideHinges:[hinge('fold','end'),wallEnd]});
folding(cornerFoldPair,{groups:[['front-0','front-1']]});folding(cornerFoldPair,{reverse:true,groups:[['side-0','side-1']]});cornerFoldPair.panes.filter(p=>p.id.startsWith('side')).forEach(p=>p.group='fold-side');
set('showers-corner-folding-pair',cornerFoldPair);
const mixed=cornerEntry(['d','d'],['d'],{frontHinges:[wall,hinge('fold')],sideHinges:[wallEnd]});folding(mixed,{groups:[['front-0','front-1']]});set('showers-corner-folding-mixed',mixed,['mixed-opening']);

// U-shaped fronts: side panels are never silently omitted.
set('showers-u-swing-three-glass',ushape(['d'],{hinges:[glass]}));
set('showers-u-swing-four-glass-single',ushape(['f','d'],{hinges:[null,glass]}));
set('showers-u-swing-four-glass-pair',ushape(['d','d'],{W:1.5,hinges:[glass,glassEnd]}));
set('showers-u-swing-five-glass',ushape(['f','d','f'],{W:1.5,hinges:[null,glass]}));
set('showers-u-swing-six-glass-pair',ushape(['f','d','d','f'],{W:1.85,hinges:[null,glass,glassEnd]}));

// Bevelled entrances; the sloping facade is represented in plan, not by a label.
function trapezoid(pattern,{half=false,hinges=[],W=1.35,D=1.15}={}){
 const a=[0,.58],b=[.65,0];const m={width:W,depth:D,base:0,height:H,environment:'shower',panes:line(pattern,a,b,{hinges}),features:[half?'half-trapezoid':'trapezoid'],walls:half?'niche':'corner-reverse'};
 if(!half)m.panes.push(flat('bevel-left','fixed',[0,D],a,{wallEdge:'start'}));
 m.panes.push(flat('bevel-right','fixed',b,[W,0],{wallEdge:'end'}));return m;
}
set('showers-trapezoid-full-single',trapezoid(['d'],{hinges:[glass]}));
set('showers-trapezoid-full-pair',trapezoid(['d','d'],{hinges:[glass,glassEnd]}));
set('showers-trapezoid-full-five-glass',trapezoid(['f','d','f'],{hinges:[null,glass]}));
set('showers-trapezoid-half-single',trapezoid(['d'],{half:true,hinges:[glassEnd]}));
set('showers-trapezoid-half-pair',trapezoid(['d','d'],{half:true,hinges:[wall,glassEnd]}));
set('showers-trapezoid-half-wall-door',trapezoid(['d'],{half:true,hinges:[wall]}));

// Curved panels have sampled 3D arcs; a curved door is not a flat rectangular door.
function radiusFront(pair=false){const m={width:1.3,depth:1.3,base:0,height:H,environment:'shower',features:['radius','curved-door'],walls:'corner-reverse',panes:[flat('radius-left','fixed',[0,1.3],[0,.9],{wallEdge:'start'}),flat('radius-right','fixed',[.9,0],[1.3,0],{wallEdge:'end'})]};
 if(pair)m.panes.push(curved('radius-door-left','moving',[.9,.9],.9,180,225,{hinge:glass,group:'left'}),curved('radius-door-right','moving',[.9,.9],.9,225,270,{hinge:glassEnd,group:'right'}));
 else m.panes.push(curved('radius-door','moving',[.9,.9],.9,180,270,{hinge:glass,group:'door'}));return m;}
set('showers-radius-doors-single',radiusFront());set('showers-radius-doors-pair',radiusFront(true));
set('showers-radius-doors-wall-semicircle',{width:1.7,depth:.85,base:0,height:H,environment:'shower',walls:'back',features:['semicircle','curved-door'],panes:[curved('fixed-left','fixed',[.85,.85],.85,180,215),curved('door-left','moving',[.85,.85],.85,215,270,{hinge:glass,group:'left'}),curved('door-right','moving',[.85,.85],.85,270,325,{hinge:glassEnd,group:'right'}),curved('fixed-right','fixed',[.85,.85],.85,325,360)]});
function roundedSide(pattern){const m=plane(pattern,{W:1.15,D:1,hinges:pattern.length===1?[glass]:[null,glass]});m.panes.push(flat('side-left','fixed',[0,0],[0,1],{wallEdge:'end'}),curved('side-rounded','fixed',[1.15,.5],.5,-90,90));m.width=1.65;m.features=['u-shape','rounded-side'];m.walls='back';return m;}
set('showers-radius-rounded-side-single',roundedSide(['d']));set('showers-radius-rounded-side-fixed',roundedSide(['f','d']));
set('showers-custom-curved',{width:1.1,depth:1.1,base:0,height:H,environment:'shower',walls:'back',features:['curved-screen','walk-in'],panes:[curved('curved-screen','fixed',[1,1],1,180,270)]});

// Bath screens: bottom edges start above the tub rim, never at floor level.
const tubOptions={W:1.7,D:.72,base:.62,height:1.43,environment:'tub'};
set('showers-tub-fixed-single',plane(['f'],{...tubOptions,W:.85,wallEdges:['start']}),['tub']);
set('showers-tub-fixed-pair',{...plane(['f'],tubOptions),panes:[flat('left-screen','fixed',[0,0],[.57,0],{bottom:.62,top:2.05,wallEdge:'start'}),flat('right-screen','fixed',[1.13,0],[1.7,0],{bottom:.62,top:2.05,wallEdge:'end'})]},['tub','central-open-passage']);
set('showers-tub-fixed-corner',corner(['f'],{...tubOptions,W:1.2,wallEdges:['start']}),['tub']);
set('showers-tub-moving-fixed-pivot',plane(['f','d'],{...tubOptions,W:1.2,hinges:[null,glass],wallEdges:['start']}),['tub']);
set('showers-tub-moving-pivot',plane(['d'],{...tubOptions,W:.85,hinges:[wall]}),['tub']);
set('showers-tub-swing-extended-end',corner(['d'],{...tubOptions,hinges:[glassEnd]}),['tub']);
set('showers-tub-swing-extended-pair',plane(['f','d','d','f'],{...tubOptions,hinges:[null,glass,glassEnd]}),['tub']);
set('showers-tub-swing-extended-three-sides',ushape(['f','d','d','f'],{...tubOptions,hinges:[null,glass,glassEnd]}),['tub']);
set('showers-tub-moving-folding',folding(plane(['d','d'],{...tubOptions,W:1.05,hinges:[wall,hinge('fold')]})),['tub']);
const tubFoldPair=plane(['d','d','d','d'],tubOptions);tubFoldPair.panes[0].hinge=wall;tubFoldPair.panes[3].hinge=wallEnd;
folding(tubFoldPair,{groups:[['front-0','front-1']]});folding(tubFoldPair,{reverse:true,groups:[['front-2','front-3']]});tubFoldPair.panes[2].group=tubFoldPair.panes[3].group='fold-right';set('showers-tub-folding-extended-pair',tubFoldPair,['tub']);
set('showers-tub-folding-extended-end',folding(corner(['d','d'],{...tubOptions,hinges:[hinge('fold','end'),glassEnd]}),{reverse:true}),['tub']);
set('showers-tub-moving-sliding',sliding(plane(['f','d'],tubOptions)),['tub']);
set('showers-tub-sliding-extended-pair',sliding(plane(['f','d','d','f'],tubOptions)),['tub']);

// Individually authored silhouettes: slopes, notches and elevated glass are real mesh features.
const slopeScreen=plane(['f'],{W:1.15,wallEdges:['start']});slopeScreen.panes[0].vertices[2][2]=1.45;set('showers-custom-mansard-screen',slopeScreen,['sloped-top']);
const slopeDoor=plane(['d','f'],{hinges:[wall]});slopeDoor.panes[1].vertices[2][2]=1.45;set('showers-custom-mansard-door-fixed',slopeDoor,['sloped-top']);
const slopeCorner=corner(['f','d'],{hinges:[null,glass]});slopeCorner.panes[2].vertices[2][2]=1.45;set('showers-custom-mansard-corner',slopeCorner,['sloped-top']);
const wallCut=plane(['f'],{W:1.15});wallCut.panes[0].vertices=[[0,0,0],[1.15,0,0],[1.15,0,H],[0,0,H],[0,0,1.5],[.22,0,1.5],[.22,0,.85],[0,0,.85]];set('showers-custom-cutout-wall-projection',wallCut,['wall-notch']);
const benchCut=plane(['f'],{W:1.15});benchCut.panes[0].vertices=[[.45,0,0],[1.15,0,0],[1.15,0,H],[0,0,H],[0,0,.62],[.45,0,.62]];set('showers-custom-cutout-bench',benchCut,['bench-notch']);
const doorCut=plane(['d','f'],{W:1.4,hinges:[wall]});const cutStart=doorCut.panes[1].vertices[0][0];doorCut.panes[1].vertices=[[cutStart,0,0],[1.4,0,0],[1.4,0,.75],[1.23,0,.75],[1.23,0,1.4],[1.4,0,1.4],[1.4,0,H],[cutStart,0,H]];set('showers-custom-cutout-door-projection',doorCut,['wall-notch']);
const doorBench=plane(['d','f'],{W:1.4,hinges:[wall]});doorBench.panes[1].vertices[0][2]=doorBench.panes[1].vertices[1][2]=.62;set('showers-custom-cutout-door-bench',doorBench,['raised-panel','bench']);
const transomDoor=plane(['d'],{W:.86,height:1.9,hinges:[wall]});transomDoor.height=2.4;transomDoor.panes.push(flat('transom','fixed',[0,0],[.86,0],{bottom:1.92,top:2.4}));set('showers-custom-transom-door',transomDoor,['transom']);
const transomSide=plane(['d','f'],{W:1.3,height:2.4,hinges:[wall]});const doorWidth=transomSide.panes[0].vertices[1][0];transomSide.panes[0].vertices[2][2]=transomSide.panes[0].vertices[3][2]=1.9;transomSide.panes.push(flat('transom','fixed',[0,0],[doorWidth,0],{bottom:1.92,top:2.4}));set('showers-custom-transom-side',transomSide,['transom']);
const besideBath=corner(['d'],{W:1,D:1.15,hinges:[wall]});besideBath.panes[1].vertices[0][2]=besideBath.panes[1].vertices[1][2]=.62;set('showers-custom-beside-bath-short-side',besideBath,['beside-bath','raised-panel']);
const separateBath=corner(['f','d'],{W:1.15,D:1,hinges:[null,glass]});separateBath.panes.push(flat('independent-bath-screen','fixed',[1.55,.3],[1.55,1.2],{bottom:.62,top:2.05}));separateBath.width=1.9;set('showers-custom-beside-bath-separate-screen',separateBath,['beside-bath','independent-screen']);

// Bath house environments preserve their own product topology and temperature restrictions.
for(const [id,pattern,environment,options] of [
 ['showers-bath-partition-fixed',['f'],'sauna',{}],
 ['showers-bath-partition-with-door',['f','d','f'],'sauna',{hinges:[null,glass]}],
 ['showers-bath-entry-door',['d'],'sauna',{W:.85,hinges:[wall]}],
 ['showers-bath-entry-glazed',['d','f'],'sauna',{hinges:[wall]}],
 ['showers-bath-hammam-front-door',['d'],'hammam',{W:.85,hinges:[wall]}],
 ['showers-bath-hammam-front-side',['d','f'],'hammam',{hinges:[wall]}],
 ['showers-bath-hammam-front-center',['f','d','f'],'hammam',{hinges:[null,glass]}],
 ['showers-bath-washing-screen',['f'],'shower',{W:1.05,wallEdges:['start']}],
 ['showers-bath-washing-niche',['d'],'shower',{W:.85,hinges:[wall]}],
])set(id,plane(pattern,{...options,environment}),[environment==='shower'?'washing-room':'hot-room']);
set('showers-bath-sauna-corner-two',corner(['d'],{environment:'sauna',hinges:[wall]}),['hot-room']);
set('showers-bath-sauna-corner-three',corner(['f','d'],{environment:'sauna',hinges:[null,glass]}),['hot-room']);
set('showers-bath-sauna-corner-u',ushape(['d'],{environment:'sauna',hinges:[glass]}),['hot-room']);
set('showers-bath-hammam-corner-wall',corner(['d'],{environment:'hammam',hinges:[wall]}),['hot-room']);
set('showers-bath-hammam-corner-fixed',corner(['f','d'],{environment:'hammam',hinges:[null,glass]}),['hot-room']);

// Attach semantic facts without rewriting authored geometry or expanding unsupported compositions.
for(const node of catalogNodes.filter(n=>n.category==='showers'&&n.isLeaf)){
 const model=definitions[node.id];if(!model)throw new Error('Missing shower illustration model: '+node.id);
 model.opening=node.preset.opening;model.doorGroups=node.preset.doorGroupCount;model.configuration=node.preset.configuration;
 const fixed=model.panes.filter(p=>p.role==='fixed').length,moving=model.panes.filter(p=>p.role==='moving').length;
 if(fixed!==node.preset.fixedCount||moving!==node.preset.movingCount||model.panes.length!==node.preset.glassCount)throw new Error(`Shower pane count mismatch ${node.id}: ${fixed}+${moving}`);
 const groups=new Set(model.panes.filter(p=>p.role==='moving').map(p=>p.group));if(groups.size!==node.preset.doorGroupCount)throw new Error('Shower door group mismatch: '+node.id);
 for(const pane of model.panes){if(pane.vertices.some(v=>v.some(n=>!Number.isFinite(n))))throw new Error('Invalid pane coordinate: '+node.id+'/'+pane.id);}
}
export const showerModelDefinitions=Object.freeze(definitions);
export function showerModelFor(node){const id=typeof node==='string'?node:node?.id;return showerModelDefinitions[id]||null;}
