const section = document.querySelector('.company-glass');

if (section) {
  const scene = section.querySelector('.company-glass__scene');
  const copy = section.querySelector('.company-glass__copy');
  const desktop = window.matchMedia('(min-width: 1320px)');
  const logicalWidth = 1280;
  const logicalHeight = 650;
  const imageWidth = 1672;
  // Front-face corners in the original photograph: TL, TR, BR, BL.
  const face = [[113,63],[1547,262],[1616,671],[150,842]];
  let scheduled = 0;

  function projectRectangle(width, height, quad) {
    const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]] = quad;
    const dx1=x1-x2, dx2=x3-x2, dy1=y1-y2, dy2=y3-y2;
    const dx3=x0-x1+x2-x3, dy3=y0-y1+y2-y3;
    const det=dx1*dy2-dx2*dy1;
    if (Math.abs(det)<1e-10) return null;
    const g=(dx3*dy2-dx2*dy3)/det;
    const k=(dx1*dy3-dx3*dy1)/det;
    const a=x1-x0+g*x1, b=x3-x0+k*x3;
    const d=y1-y0+g*y1, e=y3-y0+k*y3;
    return [a/width,d/width,0,g/width,b/height,e/height,0,k/height,0,0,1,0,x0,y0,0,1];
  }

  function layout() {
    scheduled = 0;
    if (!desktop.matches) {
      section.classList.remove('is-projected');
      copy.style.removeProperty('transform');
      return;
    }
    const scale=scene.clientWidth/imageWidth;
    if (scale<=0) return;
    const corners=face.map(([x,y])=>[x*scale,y*scale]);
    const matrix=projectRectangle(logicalWidth,logicalHeight,corners);
    if (!matrix || !matrix.every(Number.isFinite)) return;
    copy.style.transform='matrix3d('+matrix.join(',')+')';
    section.classList.add('is-projected');
  }

  function scheduleLayout() {
    if (!scheduled) scheduled=requestAnimationFrame(layout);
  }

  if (scene && copy) {
    layout();
    desktop.addEventListener('change',scheduleLayout);
    if ('ResizeObserver' in window) new ResizeObserver(scheduleLayout).observe(scene);
    else window.addEventListener('resize',scheduleLayout,{passive:true});
  }
}
