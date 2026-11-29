import {mountHome} from './home.mjs?v=blue-actions-1';
let unmount;
export function rememberStudioHome() {
  if (location.pathname !== '/' || !document.querySelector('.vg-home')) return;
  const material = document.querySelector('.vg-home [data-material][aria-current="true"]')?.dataset.material;
  history.replaceState({...history.state, studioReturn: {material,y:window.scrollY}},'');
}
export function leaveStudioHome() {
  if (typeof unmount === 'function') unmount();
  unmount = undefined;
}
export function mountStudioHome(main) {
  leaveStudioHome();
  unmount = mountHome(main);
  const saved = history.state?.studioReturn;
  if (!saved || location.pathname !== '/' || !main.querySelector('.vg-home')) return;
  const selected = [...main.querySelectorAll('[data-material]')].find(item=>item.dataset.material===saved.material);
  if (selected && selected.getAttribute('aria-current') !== 'true') selected.click();
  // The legacy router focuses its route heading after rendering. Restore the
  // previous studio position after that synchronous step, before paint.
  if (Number.isFinite(saved.y)) {
    requestAnimationFrame(()=>{if(main.querySelector('.vg-home')) window.scrollTo({top:saved.y,behavior:'instant'});});
  }
}
