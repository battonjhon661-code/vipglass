const optics = '/fitting/mirror/key-optics.webp';
let texture;

// Keep the cut-glass artwork and selected state static. Shape selection
// and the mirror preview remain owned by the existing panel.
export async function mountGlassKeys(root) {
  const options = root.querySelector('.vgmf-options');
  if (!options || options.dataset.glassKeys) return;
  options.dataset.glassKeys = 'loading';
  if (!texture) {
    const image = new Image();
    image.src = optics;
    texture = image.decode().catch(error => { texture = undefined; throw error; });
  }
  try { await texture; }
  catch { delete options.dataset.glassKeys; return; }
  for (const key of options.querySelectorAll('button[data-mirror-model]')) {
    key.classList.add('vgmk-key');
  }
  options.dataset.glassKeys = 'ready';
}
