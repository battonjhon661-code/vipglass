// A soft-edged aperture with the proportions of the mirror. Shapes share one
// small mask per reveal, irrespective of the size of the two photographs.
function aperture(radiusX, radiusY) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><filter id="edge" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="2.4"/></filter></defs><rect x="6" y="6" width="88" height="88" rx="${radiusX}" ry="${radiusY}" fill="white" filter="url(#edge)"/></svg>`;
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}

function radiusInMask(value, side) {
  // getComputedStyle can return calc(<percentage> + <length>) mid-morph.
  let pixels = 0;
  for (const [, sign, number, unit] of value.matchAll(/([+-]?)\s*([\d.]+)(%|px)/g)) {
    pixels += (sign === '-' ? -1 : 1) * Number(number) * (unit === '%' ? side / 100 : 1);
  }
  return Math.min(44, Math.max(0, 88 * pixels / side));
}

function discardUnder(image) {
  while (image.previousElementSibling) image.previousElementSibling.remove();
}

export function revealInterior(mirror, containers, photos) {
  const [walls, glass] = containers;
  const [wall, reflection] = photos;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !wall.animate || !CSS.supports('mask-image', 'linear-gradient(black,transparent)')) {
    walls.replaceChildren(wall);
    glass.replaceChildren(reflection);
    return;
  }

  const object = mirror.querySelector('.vgmf-object');
  const outline = object.getBoundingClientRect();
  const wallBounds = walls.getBoundingClientRect();
  const visible = mirror.querySelector('.vgmf-view').getBoundingClientRect();
  if (!outline.width || !visible.width) {
    walls.replaceChildren(wall);
    glass.replaceChildren(reflection);
    return;
  }
  const cx = outline.x + outline.width / 2, cy = outline.y + outline.height / 2;
  const localX = cx - wallBounds.x, localY = cy - wallBounds.y;
  const startW = outline.width / .88, startH = outline.height / .88;
  // Enclose even the two farthest corners of the cropped mobile photograph.
  const endW = 3.9 * Math.max(cx - visible.left, visible.right - cx);
  const endH = 3.9 * Math.max(cy - visible.top, visible.bottom - cy);
  const style = getComputedStyle(object);
  const radii = style.borderTopLeftRadius.match(/calc\([^)]+\)|[^\s]+/g);
  const rx = radiusInMask(radii[0], parseFloat(style.width));
  const ry = radiusInMask(radii[1] || radii[0], parseFloat(style.height));
  const maskAt = (w,h) => ({
    maskSize: `${w}px ${h}px`,
    maskPosition: `${localX - w/2}px ${localY - h/2}px`
  });

  // The reflection takes focus first. Its slight optical stretch relaxes
  // within the glass while the frame and silhouette remain perfectly still.
  glass.append(reflection);
  const refocus = reflection.animate([
    {opacity: 0, transform: 'translate(-50%,-50%) scale(1.09,1.035) skewX(-1.2deg)'},
    {opacity: 1, transform: 'translate(-50%,-50%) scale(1,1) skewX(0deg)'}
  ], {duration: 330, easing: 'cubic-bezier(.22,.67,.27,1)'});
  refocus.onfinish = () => discardUnder(reflection);

  wall.style.maskImage = aperture(rx, ry);
  wall.style.maskRepeat = 'no-repeat';
  walls.append(wall);
  const spread = wall.animate([
    {...maskAt(startW * .95,startH * .95), opacity: 0},
    {...maskAt(startW,startH), opacity: 1, offset: .08},
    {...maskAt(endW,endH), opacity: 1}
  ], {duration: 580, delay: 80, easing: 'cubic-bezier(.32,.09,.28,1)', fill: 'both'});
  spread.onfinish = () => {
    // Newer selections may already sit above us. Retire only older layers.
    discardUnder(wall);
    wall.style.removeProperty('mask-image');
    wall.style.removeProperty('mask-repeat');
    spread.cancel();
  };
}
