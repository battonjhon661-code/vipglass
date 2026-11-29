import {cameraPoses, detailAnchors, interpolateCamera, projector} from './studio-camera.mjs?v=blue-actions-1';
import {mountOrbitFilm} from './orbit-film.mjs?v=blue-actions-1';

const ns = 'http://www.w3.org/2000/svg';
const detailNames = {glass:'Стекло',hinge:'Петля',handle:'Ручка'};
// The world origin and dimensions are shared with the model that was filmed.
const areas = [
  ['glass', [[174,0,0],[174,0,140],[174,189,140],[174,189,0]], true],
  ['glass', [[0,0,0],[174,0,0],[174,189,0],[0,189,0]], true],
  ['hinge', [[51,164,-2],[69,164,-2]], false],
  ['hinge', [[51,32,-2],[69,32,-2]], false],
  ['handle', [[146,84,-11],[146,112,-11]], false]
];

export function mountShowerOrbit(drawing, select) {
  const stage = drawing.querySelector('.atlas-stage');
  const overlay = document.createElementNS(ns,'svg');
  overlay.setAttribute('class','atlas-orbit-leaders');
  overlay.setAttribute('viewBox','0 0 460 302');
  overlay.setAttribute('aria-hidden','true');
  overlay.setAttribute('focusable','false');
  stage.append(overlay);
  const hitAreas = areas.map(([part,points,closed])=>{
    const node = document.createElementNS(ns,'path');
    node.dataset.atlasHit = part;
    node.setAttribute('class',closed?'atlas-hit-pane':'atlas-hit-hardware');
    overlay.append(node);
    return {node,points,closed};
  });
  overlay.addEventListener('click',event=>{
    const part = event.target.closest('[data-atlas-hit]')?.dataset.atlasHit;
    if (part) select(part);
  });
  const pins = Object.entries(detailNames).map(([part,label])=>{
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'atlas-model-pin';
    button.dataset.atlasModelPin = part;
    button.setAttribute('aria-label','Показать деталь «'+label+'» на модели');
    button.setAttribute('aria-controls','fit-panel-'+part);
    button.setAttribute('aria-pressed','false');
    button.title = label;
    button.hidden = true;
    button.addEventListener('click',()=>select(part));
    stage.append(button);
    return {part,button,tab:drawing.querySelector('[data-atlas-part="'+part+'"]')};
  });
  // Reproject the unpainted hit regions and dots for the actual decoded
  // movie frame. In still mode the exact same camera projection is used.
  function paint(from,to,progress) {
    const pose = interpolateCamera(cameraPoses[from],cameraPoses[to],progress);
    const project = projector(pose);
    for(const {node,points,closed} of hitAreas) {
      node.setAttribute('d',points.map((pt,i)=>{
        const [x,y]=project(pt);
        return (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2);
      }).join('')+(closed?'Z':''));
    }
    for(const {part,button,tab} of pins) {
      const [x,y]=project(detailAnchors[part]);
      const visible=x>=12 && x<=448 && y>=13 && y<=289;
      if (!visible && button===document.activeElement) tab.focus({preventScroll:true});
      button.hidden=!visible;
      button.style.left=(x*100/460)+'%';
      button.style.top=(y*100/302)+'%';
    }
  }
  paint('overview','overview',0);
  const show=mountOrbitFilm(stage,paint);
  return to=>{
    for(const {part,button} of pins) button.setAttribute('aria-pressed',String(part===to));
    show(to);
  };
}
