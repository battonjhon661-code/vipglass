/** Catalogue-level relevance, not load/temperature/installation approval.
 * Keep this module dependency-free so every selection path uses the same rules.
 */
const text = value => (Array.isArray(value) ? value.join(' ') : String(value ?? '')).toLowerCase();
const count = value => Number.isInteger(value) && value >= 0 ? value : null;
export const showerFinishPreferences = Object.freeze([
  {id:'chrome',label:'Полированный хром'},
  {id:'satin',label:'Матовый хром'},
  {id:'gunmetal',label:'Ганметал'},
  {id:'black',label:'Чёрный'},
  {id:'white',label:'Белый'},
  {id:'gold',label:'Золото'},
  {id:'brushed-gold',label:'Брашированное золото'},
  {id:'antique-bronze',label:'Бронза'},
]);
export const showerFinishPreference = id => showerFinishPreferences.find(f => f.id === id) || null;

export function showerHardwareContext(node = {}) {
  const p = node.preset || {}, path = node.path || node.catalogPath || '';
  const opening = text(p.openingId || p.opening);
  const movingCount = count(p.movingCount);
  const glassCount = count(p.glassCount);
  const fixedCount = count(p.fixedCount) ?? (glassCount !== null && movingCount !== null && glassCount >= movingCount ? glassCount - movingCount : null);
  const fixed = movingCount === 0 || /без двер|без откры|неподвиж|стационар|^(none|fixed)$/.test(opening);
  const mechanism = text(p.specialMechanism);
  const folding = /склад|folding/.test(opening + ' ' + mechanism);
  const pivotSliding = /поворотно.?раздвиж|pivot.sliding/.test(opening + ' ' + mechanism);
  const sliding = !pivotSliding && /раздвиж|телескоп|sliding|telescopic/.test(opening);
  const swing = !fixed && !folding && !sliding && !pivotSliding && /распаш|поворот|маятник|swing|pivot/.test(opening);
  const special = !!mechanism || folding || pivotSliding;
  const support = text(p.hingeSupport).replace(/[—–−]/g,'-');
  const hingeGeometry = text(p.hingeGeometry);
  const inlineHinge=/180|(?:одной|в) (?:линии|плоскости)|inline/.test(hingeGeometry);
  const rightHinge=/(?:^|\D)90(?:\D|$)|right-angle/.test(hingeGeometry);
  const environment = text(p.environment);
  const hotRoom = /sauna|hammam|парн|саун|хаммам/.test(environment) || (!environment && path.includes('/showers-bath'));
  const walkIn = path.includes('/showers-open/');
  const island = walkIn && node.id === 'showers-open-island';
  const fixedJoints = text(p.fixedConnections || p.fixedJoints);
  return {p,path,opening,glassCount,movingCount,fixedCount,fixed,folding,pivotSliding,sliding,swing,special,hotRoom,environment,walkIn,island,
    wallHinge:/стена\s*-\s*стекло|wall/.test(support),
    glassHinge:/стекло\s*-\s*стекло|glass-glass/.test(support),
    inlineHinge,rightHinge,mixedHingeGeometry:inlineHinge&&rightHinge,
    cornerFixedJoint:(walkIn && node.id === 'showers-open-return') || /90|corner/.test(fixedJoints),
    inlineFixedJoint:/180|inline/.test(fixedJoints),
    cornerFamily:path.includes('/showers-corner/')||path.includes('/showers-corner-sliding/'),
  };
}

export function isShowerHardwareCompatible(item, node) {
  if (!item?.applications?.includes('showers') || !node) return false;
  const c = showerHardwareContext(node), {p} = c;
  // A list narrows the catalogue; it cannot override physical exclusions.
  if (Array.isArray(p.hardwareIds) && !p.hardwareIds.includes(item.id)) return false;
  if (Array.isArray(p.hardwareTypes) && !p.hardwareTypes.includes(item.type)) return false;
  if (c.hotRoom && !item.environments?.includes(c.environment)) return false;
  if (c.fixed && ['hinge','handle','slider'].includes(item.type)) return false;
  if (['connector','clamp','support-bar','profile'].includes(item.type) && !(c.fixedCount > 0)) return false;

  switch (item.type) {
    case 'hinge':
      // A normal 180-degree door hinge is not evidence for a folding system.
      if (!c.swing || c.special || c.mixedHingeGeometry) return false;
      if (['wall-glass-hinge','hydraulic-wall-hinge','pauli-magnetic-wall-hinge'].includes(item.id)) return c.wallHinge;
      if (item.id === 'inline-glass-hinge') return c.glassHinge && c.inlineHinge;
      if (item.id === 'corner-glass-hinge') return false; // Closed-angle source/photo mapping awaits verification; do not guess 90 vs 135.
      // The public Pauli entry has no documented closed-angle metadata yet.
      return false;
    case 'slider':
      if (!c.sliding || c.special || !c.cornerFamily) return false;
      if (item.id === 'corner-shower-slider') return c.movingCount === 1;
      if (item.id === 'double-shower-slider') return c.movingCount === 2;
      return false;
    case 'handle':
      return !c.fixed && c.movingCount > 0;
    case 'connector':
      if (item.id === 'wall-glass-connector') return !c.island && p.wallConnection !== false;
      if (item.id === 'corner-glass-connector') return c.fixedCount >= 2 && c.cornerFixedJoint;
      if (item.id === 'inline-glass-connector') return c.fixedCount >= 2 && c.inlineFixedJoint;
      return false;
    case 'clamp':
      return item.id === 'no-drill-glass-clamp' && !c.island && p.wallConnection !== false;
    case 'support-bar':
      return item.id === 'shower-support-bar';
    case 'profile':
      return ['glass-u-profile','two-part-glass-profile'].includes(item.id);
    case 'seal':
      if (item.id === 'profile-insert-seal') return c.fixedCount > 0;
      return item.id === 'glass-edge-seal' && !c.fixed && c.movingCount > 0;
    default:
      return false;
  }
}

export function isHardwareCompatibleWithConstruction(item, node, category = '') {
  const actualCategory = category || node?.category || (node?.path || node?.catalogPath || '').split('/')[2];
  if (!item?.applications?.includes(actualCategory)) return false;
  return actualCategory !== 'showers' || isShowerHardwareCompatible(item,node);
}

export function showerHardwareGuidance(node, items = []) {
  const c = showerHardwareContext(node);
  if (c.hotRoom) return 'Для сауны и хаммама подбираем комплект по температуре и влажности помещения. Укажите пожелание к отделке; конкретные элементы подтвердим по схеме и документации системы.';
  if (c.fixed) return 'Все стёкла неподвижные: выбирайте стационарные крепления и стабилизацию. Узлы крепления согласуем с планом установки.';
  if (c.mixedHingeGeometry) return 'У дверей разные углы опоры: для них нужен комплект разных петель. Подберём каждый узел по схеме; ниже можно выбрать крепления и пожелание к отделке.';
  if (c.special) return 'Механизм и опорные узлы этой конструкции подбираем по её схеме. Доступные ниже ручки и крепления можно указать как пожелание.';
  if (!items.some(item => ['hinge','slider'].includes(item.type))) return 'Механизм движения подбираем по схеме конструкции. Ниже можно выбрать применимые крепления или указать пожелание к отделке комплекта.';
  return 'Показаны элементы для выбранного способа открывания и крепления. Размеры, нагрузки и совместимость деталей проверим по схеме конструкции.';
}
