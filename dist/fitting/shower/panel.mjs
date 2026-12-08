import {mountSegmentMotion} from '../segment-motion.mjs?v=segments-1';
import { mountGlassEdges } from '../glass-edge.mjs?v=blue-actions-1';

const assets = '/fitting/shower/';
// Mask coordinates are measured on the corresponding 600 × 600 catalogue photograph.
// The compound paths keep the two hinges, door pulls, rollers and tracks in front of the finish.
const models = {
  walkin: {
    image: 'walkin-clear.webp', satin: 'walkin-satin.webp',
    label: 'Открытая душевая с неподвижным экраном'
  },
  niche: {
    image: 'niche.webp', label: 'Душевая в нише с распашной дверью',
    panes: [
      'M129 48 L259 19 L259 525 L129 504 Z M126 87 L142 86 L142 111 L126 113 Z M126 436 L142 435 L142 461 L126 462 Z M241 261 L259 262 L259 326 L241 326 Z',
      'M351 39 L470 39 L471 502 L351 502 Z'
    ]
  },
  corner: {
    image: 'corner.webp', label: 'Угловая душевая с раздвижными створками',
    panes: [
      'M96 88 L182 65 L182 502 L96 477 Z M98 86 L109 84 L109 96 L98 98 Z',
      'M185 65 L207 59 L207 512 L185 505 Z M186 67 L198 64 L198 77 L186 80 Z M193 259 L204 258 L204 320 L193 320 Z M181 498 L198 500 L198 513 L181 511 Z',
      'M392 59 L414 65 L414 506 L392 513 Z M400 65 L413 68 L413 80 L400 78 Z M396 258 L408 258 L408 321 L396 321 Z M403 501 L418 499 L418 512 L403 514 Z',
      'M417 65 L505 90 L505 477 L417 505 Z M488 84 L501 88 L501 97 L488 94 Z'
    ]
  }
};
let serial = 0;
const loads = new Map();

function loadImage(file) {
  if (!loads.has(file)) {
    const image = new Image();
    image.src = assets + file;
    const ready = image.decode().catch(error => {
      loads.delete(file);
      throw error;
    });
    loads.set(file, ready);
  }
  return loads.get(file);
}

function view(model, prefix) {
  const photograph = (file, extra = '') =>
    '<image href="' + assets + file + '" width="600" height="600" ' + extra + '/>';
  let definitions = '';
  let treatment = '';
  if (model.satin) {
    treatment = photograph(model.satin);
  } else {
    const blur = prefix + '-blur';
    definitions = '<filter id="' + blur + '" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="8"/></filter>';
    model.panes.forEach((pane, index) => {
      const clip = prefix + '-pane-' + index;
      definitions += '<clipPath id="' + clip + '"><path clip-rule="evenodd" d="' + pane + '"/></clipPath>';
      treatment += '<g clip-path="url(#' + clip + ')">' +
        photograph(model.image, 'filter="url(#' + blur + ')"') +
        '<rect width="600" height="600" fill="#ecf1ef" opacity="' + (index % 2 === 0 ? '.51' : '.46') + '"/></g>';
    });
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="' +
    '0 0 600 600' + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<defs>' + definitions + '</defs>' + photograph(model.image) +
    '<g class="vg-shower-satin-surface">' + treatment + '</g></svg>';
}


const plans = {
  walkin: {
    title: 'Свободный вход',
    description: 'Вход справа от неподвижного экрана. Перед стеклом остаётся место для прохода.',
    start: 'Перед входом', end: 'Внутри', input: 'Путь в открытую душевую',
    forward: 'Показать проход', backward: 'Выйти из душевой',
    floor: 'M69 42 H241 V162 H69 Z', walls: 'M69 162 V42 H241',
    fixed: 'M69 162 H171', viewBox: '51 28 220 210', head: [134,42],
    path: 'M251 222 C221 211 212 194 212 167 L212 133 C212 105 186 96 162 96 L143 96'
  },
  niche: {
    title: 'Распашная дверь',
    description: 'Створка открывается наружу. Дуга показывает, какое пространство перед душевой займёт дверь.',
    start: 'Закрыто', end: 'Открыто', input: 'Положение распашной двери',
    forward: 'Открыть дверь', backward: 'Закрыть дверь',
    floor: 'M75 42 H245 V130 H75 Z', walls: 'M75 130 V42 H245 V130',
    fixed: 'M181 130 H245', viewBox: '59 29 204 217', head: [157,42]
  },
  corner: {
    title: 'Раздвижной угол',
    description: 'Две створки расходятся вдоль стекла. Вход открывается с угла, снаружи место остаётся свободным.',
    start: 'Закрыто', end: 'Открыто', input: 'Положение раздвижных створок',
    forward: 'Раздвинуть створки', backward: 'Сомкнуть створки',
    floor: 'M78 53 H229 V199 H78 Z', walls: 'M78 199 V53 H229',
    fixed: 'M78 199 H157 M229 53 V126', viewBox: '55 32 200 188', head: [170,53]
  }
};
const blue = '#294caa';
const routeDot = '<g data-plan-point><circle r="6" fill="white" stroke="' + blue + '" stroke-width="2.5"/><circle r="2" fill="' + blue + '"/></g>';
const grip = '<circle data-plan-grip r="20" fill="transparent"/>';
function planDrawing(key, id) {
  const plan = plans[key];
  const [headX,wallY] = plan.head;
  const shared = '<defs><clipPath id="' + id + '-floor"><path d="' + plan.floor + '"/></clipPath></defs>' +
    '<path d="' + plan.floor + '" fill="#e8eced"/><g clip-path="url(#' + id + '-floor)" stroke="#d4d9da" stroke-width=".7">' +
    '<path d="M113 37 V203 M157 37 V203 M201 37 V203 M65 80 H248 M65 122 H248 M65 164 H248"/></g>' +
    '<path d="M91 62h26" stroke="#929da1" stroke-width="3" stroke-linecap="round"/>' +
    '<g transform="translate(' + headX + ' ' + wallY + ')" stroke="#89979d" fill="#e3e8e9">' +
    '<path d="M0 1 V20" fill="none" stroke-width="2.6"/><circle cy="25" r="9.5" stroke-width="1.3"/>' +
    '<circle cy="25" r="5.4" fill="none" stroke-width=".75"/></g>' +
    '<path d="' + plan.walls + '" fill="none" stroke="#2f383e" stroke-width="7" stroke-linecap="square" stroke-linejoin="miter"/>' +
    '<path d="' + plan.fixed + '" fill="none" stroke="#687b84" stroke-width="5" stroke-linecap="butt"/>' +
    '<path d="' + plan.fixed + '" fill="none" stroke="#edf1f1" stroke-width="1"/>';
  if (key === 'walkin') {
    return shared + '<path d="' + plan.path + '" fill="none" stroke="#7c8cae" stroke-width="1.5" stroke-dasharray="3 5" stroke-linecap="round"/>' +
      '<path data-plan-route d="' + plan.path + '" fill="none" stroke="' + blue + '" stroke-width="2.8" stroke-linecap="round"/>' + routeDot + grip;
  }
  if (key === 'niche') {
    return shared + '<path d="M181 130 A103 103 0 0 1 78 233" fill="none" stroke="#92a1b5" stroke-width="1.4" stroke-dasharray="3 4"/>' +
      '<path data-plan-sweep fill="' + blue + '" fill-opacity=".115"/>' +
      '<g data-plan-leaf><path d="M78 130 H181" stroke="' + blue + '" stroke-width="4"/>' +
      '<path d="M161 124 h10 v4" fill="none" stroke="' + blue + '" stroke-width="2.1"/><circle cx="181" cy="130" r="4" fill="white" stroke="' + blue + '" stroke-width="1.8"/></g>' +
      '<circle cx="78" cy="130" r="4" fill="#f7f8f8" stroke="#29343c" stroke-width="2"/>' + grip;
  }
  return shared + '<path d="M91 194 H225 V66" fill="none" stroke="#98a6b8" stroke-width="1.2" stroke-dasharray="3 4"/>' +
    '<g data-plan-horizontal><path d="M154 194 H225" stroke="' + blue + '" stroke-width="4"/><path d="M210 188h6v4" stroke="' + blue + '" fill="none" stroke-width="2"/><circle cx="225" cy="194" r="3.8" fill="white" stroke="' + blue + '" stroke-width="1.6"/></g>' +
    '<g data-plan-vertical><path d="M225 123 V194" stroke="' + blue + '" stroke-width="4"/><path d="M219 179v6h4" stroke="' + blue + '" fill="none" stroke-width="2"/></g>' +
    '<path data-plan-opening fill="none" stroke="' + blue + '" stroke-width="1.5" stroke-dasharray="3 4"/>' + grip;
}

function planController(svg, onDrag) {
  const get = name => svg.querySelector('[data-plan-' + name + ']');
  const handle = get('grip');
  const route = get('route');
  const routeLength = route?.getTotalLength();
  const points = route && Array.from({length: 81}, (_, i) => route.getPointAtLength(routeLength * i / 80));
  const leaf = get('leaf'), sweep = get('sweep'), point = get('point');
  const horizontal = get('horizontal'), vertical = get('vertical'), opening = get('opening');
  if (route) route.setAttribute('stroke-dasharray', String(routeLength));
  const draw = progress => {
    const fraction = progress / 100;
    let x, y;
    if (route) {
      const p = route.getPointAtLength(fraction * routeLength);
      x = p.x; y = p.y;
      route.setAttribute('stroke-dashoffset', String((1-fraction) * routeLength));
      point.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    } else if (leaf) {
      const angle = fraction * Math.PI / 2;
      x = 78 + 103 * Math.cos(angle);
      y = 130 + 103 * Math.sin(angle);
      leaf.setAttribute('transform', 'rotate(' + (fraction * 90) + ' 78 130)');
      sweep.setAttribute('d', 'M78 130 H181 A103 103 0 0 1 ' + x + ' ' + y + ' Z');
    } else {
      x = 225 - fraction * 68;
      y = 194;
      horizontal.setAttribute('transform','translate(' + (-fraction * 68) + ' 0)');
      vertical.setAttribute('transform','translate(0 ' + (-fraction * 68) + ')');
      opening.setAttribute('d', 'M' + x + ' 194 L225 ' + (194 - fraction * 68));
    }
    handle.setAttribute('cx', String(x));
    handle.setAttribute('cy', String(y));
    svg.dataset.progress = String(Math.round(progress));
  };
  let dragging;
  handle.onpointerdown = e => {
    dragging = e.pointerId;
    handle.setPointerCapture(dragging);
    onDrag(Number(svg.dataset.progress));
  };
  handle.onpointermove = e => {
    if (dragging !== e.pointerId) return;
    const p = new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    let percentage;
    if (points) {
      let closest = Infinity, index = 0;
      points.forEach((pt, i) => {
        const d = (pt.x-p.x) ** 2 + (pt.y-p.y) ** 2;
        if (d < closest) { closest = d; index = i; }
      });
      percentage = index * 100 / 80;
    } else if (leaf) {
      percentage = Math.atan2(Math.max(0,p.y-130), Math.max(0,p.x-78)) * 200 / Math.PI;
    } else {
      percentage = (225 - p.x) * 100 / 68;
    }
    onDrag(Math.max(0, Math.min(100,percentage)));
  };
  handle.onlostpointercapture = () => { dragging = undefined; };
  return draw;
}

export function mountShower(root) {
  const panel = root.matches?.('[data-fitting-shower]') ? root : root.querySelector('[data-fitting-shower]');
  if (!panel || panel.dataset.showerMounted) return;
  panel.dataset.showerMounted = 'true';
  const select = key => panel.querySelector('[data-shower-' + key + ']');
  const photo = select('wide');
  const plan = select('plan');
  const toggle = select('satin');
  const slider = select('travel');
  const action = select('action');
  const modelList = panel.querySelector('.vgs-models');
  const buttons = [...modelList.querySelectorAll('[data-shower-model]')];
  const error = panel.querySelector('.vgs-error');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const prefix = 'vg-shower-' + ++serial;
  const positions = {walkin: 0, niche: 0, corner: 0};
  let frame = 0, request = 0, setDrawing, active = panel.dataset.model, satin = false;
  const slideModel = mountSegmentMotion(modelList, buttons, buttons.find(button => button.dataset.showerModel === active));
  let destination = null;
  const stop = () => { cancelAnimationFrame(frame); frame = 0; destination = null; };

  function display(value) {
    const rounded = Math.round(value);
    positions[active] = value;
    slider.value = rounded;
    slider.style.setProperty('--progress', rounded + '%');
    const state = plans[active];
    slider.setAttribute('aria-valuetext', rounded === 0 ? state.start : rounded === 100 ? state.end : rounded + '%');
    action.textContent = (destination === 100 || (destination === null && value > 50)) ? state.backward : state.forward;
    setDrawing(value);
  }
  function scrub(value) {
    stop();
    display(value);
  }
  function animate(target) {
    stop();
    const from = positions[active], distance = Math.abs(target - from);
    if (reduced.matches || distance < 1) return display(target);
    destination = target;
    const start = performance.now(), duration = (active === 'walkin' ? 960 : 630) * distance/100;
    function move(now) {
      const fraction = Math.min(1,Math.max(0,(now-start)/duration));
      if (fraction === 1) { destination = null; frame = 0; }
      display(from + (target-from) * fraction*fraction*(3-2*fraction));
      if (fraction < 1) frame = requestAnimationFrame(move);
    }
    frame = requestAnimationFrame(move);
  }
  function reflectFinish() {
    panel.dataset.satin = String(satin);
    toggle.setAttribute('aria-checked', String(satin));
    photo.setAttribute('aria-label', models[active].label + (satin ? ', матовое стекло' : ', прозрачное стекло'));
  }

  function show(key, version) {
    stop();
    const last = photo.lastElementChild;
    photo.insertAdjacentHTML('beforeend', view(models[key], prefix + '-' + version));
    const image = photo.lastElementChild;
    if (last && !reduced.matches) {
      const fade = image.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'});
      fade.onfinish = () => { while (image.previousElementSibling) image.previousElementSibling.remove(); };
    } else {
      while (image.previousElementSibling) image.previousElementSibling.remove();
    }
    active = key;
    const state = plans[key];
    panel.dataset.model = key;
    select('title').textContent = state.title;
    select('description').textContent = state.description;
    select('start').textContent = state.start;
    select('end').textContent = state.end;
    slider.setAttribute('aria-label', state.input);
    plan.setAttribute('aria-label', 'Вид сверху. ' + state.description);
    plan.setAttribute('viewBox', state.viewBox);
    plan.innerHTML = planDrawing(key,prefix + '-plan');
    setDrawing = planController(plan, scrub);
    buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.showerModel === key)));
    slideModel(buttons.find(button => button.dataset.showerModel === key));
    reflectFinish();
    display(positions[active]);
  }

  buttons.forEach(button => button.addEventListener('click', async () => {
    const token = ++request;
    const target = button.dataset.showerModel;
    error.hidden = true;
    if (target === active && photo.firstElementChild) return;
    const model = models[target];
    try {
      await Promise.all([loadImage(model.image), ...(model.satin ? [loadImage(model.satin)] : [])]);
    } catch {
      if (token === request) {
        error.textContent = 'Фото не загрузилось. Нажмите ещё раз.';
        error.hidden = false;
      }
      return;
    }
    if (token === request) show(target, token);
  }));
  toggle.addEventListener('click', () => { satin = !satin; reflectFinish(); });
  slider.addEventListener('input', () => scrub(slider.valueAsNumber));
  action.addEventListener('click', () => animate((destination ?? positions[active]) > 50 ? 0 : 100));
  reduced.addEventListener('change', () => { if (reduced.matches && destination !== null) scrub(destination); });
  show(active, 0);
  mountGlassEdges(photo.parentElement,[toggle,panel.querySelector('.vgs-models')]);
}
