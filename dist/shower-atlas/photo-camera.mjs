// Normalized positions in the square interior photograph. Overview keeps
// the whole construction in context; a selected detail fills the photograph.
export const photoAnchors = {
  glass: {x: .588, y: .30},
  hinge: {x: .376, y: .169},
  handle: {x: .559, y: .520}
};
export const photoContext = [
  {x: .26, y: .032, padding: 8},
  {x: .62, y: .134, padding: 8},
  ...Object.values(photoAnchors).map(point => ({...point, padding: 24}))
];
const views = {
  overview: {x: .5, y: .43, zoom: 1},
  glass: {...photoAnchors.glass, zoom: 4.2},
  hinge: {...photoAnchors.hinge, zoom: 6},
  handle: {...photoAnchors.handle, zoom: 4.6}
};
// Keep the selected fitting complete in short/mobile frames, without
// limiting its close-up to the positions of the other fittings.
const detailBounds = {
  glass: [{x: .57, y: .25}, {x: .605, y: .35}],
  hinge: [{x: .353, y: .14}, {x: .400, y: .195}],
  handle: [{x: .535, y: .462}, {x: .580, y: .578}]
};

export function fitPhotoFrame(width, height, active = 'overview') {
  const side = Math.max(width, height);
  const view = views[active] || views.overview;
  const context = detailBounds[active]
    ? [...detailBounds[active].map(point => ({...point, padding: 18})), {...photoAnchors[active], padding: 24}]
    : photoContext;
  let fitZoom = view.zoom;
  for (const axis of ['x', 'y']) {
    const size = axis === 'x' ? width : height;
    for (const low of context) for (const high of context) {
      const span = high[axis] - low[axis];
      if (span > 0) fitZoom = Math.min(fitZoom, (size - low.padding - high.padding) / (span * side));
    }
  }
  const zoom = Math.max(1, Math.min(view.zoom, fitZoom));
  const extent = side * zoom;
  function pan(size, focus, axis) {
    const start = Math.max(size - extent, ...context.map(point => point.padding - point[axis] * extent));
    const end = Math.min(0, ...context.map(point => size - point.padding - point[axis] * extent));
    if (start <= end + 1e-7) return Math.min(end, Math.max(start, size * .5 - focus * extent));
    // Very shallow containers may not fit the complete photo. Retain its
    // physical centre and never expose a blank strip around the image.
    const coordinates = context.map(point => point[axis]);
    const centre = (Math.min(...coordinates) + Math.max(...coordinates)) * .5;
    return Math.min(0, Math.max(size - extent, size * .5 - centre * extent));
  }
  return {side, zoom, panX: pan(width, view.x, 'x'), panY: pan(height, view.y, 'y')};
}
