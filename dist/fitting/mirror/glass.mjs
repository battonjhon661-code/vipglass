// The glass samples the same photograph as the room. Controls are independent
// DOM elements above the optical layer, so the photo never contains any UI.
const limit = (value, low, high) => Math.max(low, Math.min(high, value));

function readPhoto(image) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.min(1024, image.naturalWidth);
  canvas.height = Math.round(canvas.width * image.naturalHeight / image.naturalWidth);
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  if (!ctx) return null;
  ctx.filter = 'blur(.8px)';
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

function pixel(photo, x, y) {
  const sx = limit(Math.round(x), 0, photo.width - 1);
  const sy = limit(Math.round(y), 0, photo.height - 1);
  return (sy * photo.width + sx) * 4;
}

function glassTone(photo) {
  const levels = [];
  for (const y of [.22, .52, .77]) {
    for (const x of [.15, .35, .55, .78]) {
      const i = pixel(photo, photo.width * x, photo.height * y);
      const data = photo.data;
      levels.push(.213 * data[i] + .715 * data[i + 1] + .072 * data[i + 2]);
    }
  }
  levels.sort((a, b) => a - b);
  return levels[5] < 142 ? 'dark' : 'light';
}

function paintLens(pane, lens, photo, wall, box) {
  const w = box.width, h = box.height;
  const shapePanel = pane.matches('.vgmf-tools');
  const sx = photo.width / wall.width, sy = photo.height / wall.height;
  const left = (box.left - wall.left) * sx, top = (box.top - wall.top) * sy;
  const resolution = Math.min(2, Math.max(1.5, window.devicePixelRatio));
  lens.width = Math.round(w * resolution);
  lens.height = Math.round(h * resolution);
  const ctx = lens.getContext('2d');
  if (!ctx) return;
  const out = ctx.createImageData(lens.width, lens.height);
  const radius = Math.min(h / 2, parseFloat(getComputedStyle(pane).borderTopLeftRadius));
  const shoulder = Math.min(18, radius * .93);
  const cornersX = w / 2 - radius, cornersY = h / 2 - radius;

  for (let py = 0; py < lens.height; py++) {
    const y = (py + .5) * h / lens.height;
    const qy = Math.abs(y - h / 2) - cornersY;
    const baseY = h * .44 + (y - h * .44) * .82 + 1.8;
    const windowY = (.18 + y / h * .48) * photo.height;
    for (let px = 0; px < lens.width; px++) {
      const x = (px + .5) * w / lens.width;
      const qx = Math.abs(x - w / 2) - cornersX;
      const dx = Math.max(0, qx), dy = Math.max(0, qy);
      const cornerLength = dx && dy ? Math.hypot(dx, dy) : dx + dy;
      const depth = radius - cornerLength - Math.min(Math.max(qx, qy), 0);
      if (depth < 0) continue;
      let sampleX = w * .43 + (x - w * .43) * .80 - 2;
      let sampleY = baseY;
      let reflected = 0, reflection = 0, highlight = 0;
      if (depth < shoulder) {
        const nx = cornerLength ? Math.sign(x - w / 2) * dx / cornerLength : (qx > qy ? Math.sign(x - w / 2) : 0);
        const ny = cornerLength ? Math.sign(y - h / 2) * dy / cornerLength : (qy >= qx ? Math.sign(y - h / 2) : 0);
        const slope = (1 - depth / shoulder) ** 2;
        // The bevel turns the ribbed vanity and the line of the sink under
        // the curved edge. Only the grazing reflection is a thin stroke.
        sampleX -= (nx * shoulder * .95 + (x / w - .40) * 18) * slope;
        sampleY -= (ny * shoulder * 1.08 + (y / h - .45) * 6) * slope;
        reflected = pixel(photo, left + x * sx - nx * photo.width * .27, top + y * sy - ny * photo.height * .22);
        reflection = .20 * slope;
        const facing = Math.max(0, -.52 * nx - .85 * ny);
        highlight = (.06 + .48 * facing) * Math.exp(-((depth - .9) ** 2) / .70);
      }
      const transmitted = pixel(photo, left + sampleX * sx, top + sampleY * sy);
      // The thick shape selector catches the actual window opposite its
      // left edge. The counter still continues through the transmitted layer.
      const windowMix = shapePanel ? .29 * Math.max(0, 1 - x / (w * .24)) ** 2 : 0;
      const windowPixel = windowMix ? pixel(photo, (.023 + x / w * .88 + y / h * .017) * photo.width, windowY) : 0;
      const dest = (py * lens.width + px) * 4;
      for (let c = 0; c < 3; c++) {
        const face = photo.data[transmitted + c] + (photo.data[windowPixel + c] - photo.data[transmitted + c]) * windowMix;
        const light = face + (photo.data[reflected + c] - face) * reflection;
        out.data[dest + c] = light + (255 - light) * highlight;
      }
      out.data[dest + 3] = 245 * Math.min(1, depth * resolution + .15);
    }
  }
  ctx.putImageData(out, 0, 0);
  pane.dataset.tone = shapePanel ? 'dark' : glassTone(out);
}

export function mountGlassPanes(root) {
  const image = root.querySelector('.vgmf-room');
  const reduced = matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const panes = [...root.querySelectorAll('.vgmf-pane')].map(element => {
    const lens = document.createElement('canvas');
    lens.className = 'vgmf-bevel';
    lens.setAttribute('aria-hidden', 'true');
    element.append(lens);
    return {element, lens};
  });
  let photo, pending = 0;
  function draw() {
    pending = 0;
    const wall = image.getBoundingClientRect();
    if (!photo || reduced.matches || !wall.width) return;
    for (const {element, lens} of panes) {
      const box = element.getBoundingClientRect();
      if (box.width && box.height) paintLens(element, lens, photo, wall, box);
    }
  }
  function schedule() { if (!pending) pending = requestAnimationFrame(draw); }
  const observer = new ResizeObserver(schedule);
  observer.observe(root.querySelector('.vgmf-view'));
  for (const {element} of panes) {
    observer.observe(element);
    element.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || still.matches || reduced.matches) return;
      const bounds = element.getBoundingClientRect();
      element.style.setProperty('--vg-glint', (100 * (event.clientX - bounds.left) / bounds.width).toFixed(1) + '%');
    });
    element.addEventListener('pointerleave', () => element.style.removeProperty('--vg-glint'));
  }
  reduced.addEventListener('change', schedule);
  image.decode().then(() => { photo = readPhoto(image); schedule(); }).catch(() => {});
}
