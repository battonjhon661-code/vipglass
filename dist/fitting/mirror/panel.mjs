import {mountMirrorView} from './frames.mjs?v=blue-actions-1';
import {mountGlassPanes} from './glass.mjs?v=blue-actions-1';
import {mountGlassKeys} from './keys.mjs?v=blue-actions-1';
import {mountPrismTrace} from './prism.mjs?v=blue-actions-1';

const forms = {round:'Круглое зеркало',oval:'Овальное зеркало',rectangle:'Прямоугольное зеркало',blob:'Зеркало «Клякса»'};

export function mountMirror(root) {
  const mirror=root.querySelector('[data-fitting-mirror]');
  if(!mirror||mirror.dataset.mirrorReady)return;
  mirror.dataset.mirrorReady='true';
  const state=mirror.dataset;
  const view=mirror.querySelector('.vgmf-view');
  const light=mirror.querySelector('[data-mirror-light]');
  const rim=mirror.querySelector('[data-mirror-rim]');
  const value=mirror.querySelector('[data-mirror-value="model"]');
  const error=mirror.querySelector('.vgmf-error');
  const shapeButtons=[...mirror.querySelectorAll('[data-mirror-model]')];
  const renderer=mountMirrorView(mirror);
  const switchTrace=mountPrismTrace(mirror);
  let request=0;
  function describe(){
    view.setAttribute('aria-label',forms[state.model]+' '+(state.frame==='none'?'без рамы':'в алюминиевой раме')+' в ванной. Подсветка '+(state.lit==='true'?'включена.':'выключена.'));
    light.setAttribute('aria-checked',state.lit);
    rim.setAttribute('aria-checked',String(state.frame!=='none'));
  }
  shapeButtons.forEach((button,index)=>{
    button.addEventListener('click',event=>{
      if(state.model===button.dataset.mirrorModel)return;
      state.model=button.dataset.mirrorModel;
      value.textContent=button.getAttribute('aria-label');
      shapeButtons.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
      renderer.shape(state.model);
      switchTrace(event.detail > 0);
      describe();
    });
    button.addEventListener('keydown',event=>{
      const target={ArrowRight:(index+1)%4,ArrowLeft:(index+3)%4,Home:0,End:3}[event.key];
      if(target===undefined)return;
      event.preventDefault();shapeButtons[target].focus({preventScroll:true});shapeButtons[target].click();
    });
  });
  light.addEventListener('click',()=>{state.lit=String(state.lit!=='true');describe();});
  rim.addEventListener('click',async()=>{
    const seq=++request, enabled=state.frame==='none';
    state.frame=enabled?'aluminium':'none'; error.hidden=true;describe();
    if(await renderer.frame(enabled)===false&&seq===request) {
      state.frame='none';describe();
      error.textContent='Не удалось загрузить профиль рамы. Попробуйте ещё раз.';
      error.hidden=false;
    }
  });
  mountGlassPanes(mirror);
  mountGlassKeys(mirror);
  describe();
}
