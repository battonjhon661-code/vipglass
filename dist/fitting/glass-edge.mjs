const svgNS = 'http://www.w3.org/2000/svg';
let serial = 0;

function svgElement(name, attributes) {
  const node = document.createElementNS(svgNS,name);
  for (const [key,value] of Object.entries(attributes)) node.setAttribute(key,value);
  return node;
}

const displacementScale = 42;

// Each output pixel samples a point closer to the optical centre, as in a
// weak magnifying lens. The curvature increases towards the rounded shoulder.
function displacement(width,height,radius) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const map = ctx.createImageData(width,height);
  const halfW = width/2, halfH = height/2;
  const r = Math.min(radius,halfW,halfH);
  const shoulder = Math.min(16,halfH*.65,halfW*.65);
  const bend = Math.min(6,shoulder*.42);
  const toChannel = 255/displacementScale;
  for (let y=0; y<height; y++) for (let x=0; x<width; x++) {
    const dx = x+.5-halfW, dy = y+.5-halfH;
    const ax = Math.abs(dx)-halfW+r, ay = Math.abs(dy)-halfH+r;
    const cx = Math.max(0,ax), cy = Math.max(0,ay);
    const corner = Math.hypot(cx,cy);
    const inset = r - corner - Math.min(0,Math.max(ax,ay));
    const t = 1-Math.min(1,Math.max(0,inset/shoulder));
    const edgeOffset = bend*t*t*(3-2*t);
    const nx = corner ? cx/corner : Number(ax>ay);
    const ny = corner ? cy/corner : Number(ax<=ay);
    const i = (y*width+x)*4;
    map.data[i] = 127.5-toChannel*(dx*.08+nx*Math.sign(dx)*edgeOffset);
    map.data[i+1] = 127.5-toChannel*(dy*.08+ny*Math.sign(dy)*edgeOffset);
    map.data[i+3] = 255;
  }
  ctx.putImageData(map,0,0);
  return canvas.toDataURL('image/png');
}

export function mountGlassEdges(stage, elements) {
  // SVG URL backdrop effects are currently reliable in Blink. WebKit and
  // Gecko use the existing translucent CSS surface on these controls.
  if (!stage || !('chrome' in window || /(?:Chrome|Chromium|Edg)\//.test(navigator.userAgent))
      || !CSS.supports('backdrop-filter','url("#glass")') || !window.ResizeObserver) return;
  const accessibility = matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)');
  const svg = svgElement('svg',{'aria-hidden':'true',focusable:'false',width:0,height:0});
  svg.style.cssText = 'position:absolute;inset:0;pointer-events:none';
  const defs = svgElement('defs',{});
  svg.append(defs);
  stage.append(svg);
  const targets = new Map();

  function update(element) {
    const record = targets.get(element);
    if (!record) return;
    if (accessibility.matches) {
      element.style.removeProperty('backdrop-filter');
      return;
    }
    const width = element.offsetWidth, height = element.offsetHeight;
    if (!width || !height) return;
    const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;
    const shape = [width,height,radius].join('/');
    if (record.shape !== shape) {
      record.map.setAttribute('width',width);
      record.map.setAttribute('height',height);
      record.map.parentNode.setAttribute('width',width);
      record.map.parentNode.setAttribute('height',height);
      record.map.setAttribute('href',displacement(width,height,radius));
      record.shape = shape;
    }
    element.style.backdropFilter = 'url("#'+record.id+'") blur(.9px) saturate(1.06)';
  }

  const resize = new ResizeObserver(entries=>entries.forEach(({target})=>update(target)));
  for (const element of elements) {
    if (!element) continue;
    const id = 'vg-edge-'+ ++serial;
    const filter = svgElement('filter',{id,x:'0',y:'0',filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'});
    const map = svgElement('feImage',{x:'0',y:'0',preserveAspectRatio:'none',result:'offsets'});
    const bend = svgElement('feDisplacementMap',{in:'SourceGraphic',in2:'offsets',scale:displacementScale,xChannelSelector:'R',yChannelSelector:'G'});
    filter.append(map,bend);
    defs.append(filter);
    targets.set(element,{id,map,shape:''});
    resize.observe(element,{box:'border-box'});
  }
  accessibility.addEventListener('change',()=>targets.forEach((_,element)=>update(element)));
}
