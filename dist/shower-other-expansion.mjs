/**
 * Additional made-to-order shower layouts. Supplier schemes are research evidence,
 * not stock availability, a bill of materials or engineering approval.
 * See docs/shower-research-other-2026-10-23.md.
 */
const GLASS = 'Прозрачное осветлённое стекло CrystalVision без зелёного оттенка';
const SRC = {
  u: 'https://pauli-sohn.ru/product-category/tipovye-konstrukcii-dushevyx-peregorodok/p-obraznye-dushevye/',
  trapezoid: 'https://pauli-sohn.ru/product-category/tipovye-konstrukcii-dushevyx-peregorodok/5-ugolnyj-dush/',
  five: 'https://www.vashezerkalo.ru/dushevaya-peregorodka-trapeciya-5-chastej',
  radius: 'https://pauli-sohn.ru/product-category/tipovye-konstrukcii-dushevyx-peregorodok/radiusnye-dushevye/',
  tub: 'https://pauli-sohn.ru/product-category/tipovye-konstrukcii-dushevyx-peregorodok/shtorki-na-vannu/',
  sauna: 'https://pauli-sohn.ru/product-category/tipovye-konstrukcii-peregorodok-dlya-saun/',
  hammam: 'https://gals-master.ru/product-category/furnitura-dlya-saun/petli-dlya-saun/',
  mansard: 'https://www.vashezerkalo.ru/dushevaya-peregorodka-uglovaya-mansarda',
  custom: 'https://fromglass.ru/prochie-nestandartnyie-resheniya',
  bath: 'https://www.vashezerkalo.ru/dushevaya-iz-stekla-s-ekranom-dlya-vannoi',
  cutout: 'https://www.vashezerkalo.ru/uglovaya-dushevaya-iz-stekla',
  factory: 'https://fabrika-stekla.ru/dushevie/',
};
const DEFAULT_NOTE = 'Это схема изготовления по размерам. Проход, опоры, размеры стёкол и комплект фурнитуры согласуем по замеру и документации выбранной системы.';
const B = (id, title, intro, children) => ({ id, title, intro, children, status: 'structure', selectionHint: 'Выберите состав стёкол и расположение входа.' });
const L = (id, title, intro, total, moving, config, preset = {}) => {
  const p = { mode: 'installation', glass: GLASS, environment: 'washing-room',
    opening: moving ? 'Распашное' : 'Без открывания',
    application: 'Душевая по размерам', geometry: 'По выбранной компоновке',
    mounting: 'Крепления и стабилизация по плану помещения',
    engineeringStatus: 'layout-not-production-approval',
    note: DEFAULT_NOTE, ...preset, glassCount: total, fixedCount: total - moving,
    movingCount: moving, doorGroupCount: preset.doorGroupCount ?? moving,
    configuration: config, title };
  const solutionId = p.solutionId || (moving ? 'shower-corner-swing' : 'shower-fixed-screen');
  delete p.solutionId;
  return { id, title, intro, kind: 'solution', status: 'structure', solutionId, preset: p };
};
const find = (node, id) => node.id === id ? node : node.children?.map(child => find(child, id)).find(Boolean);
const append = (root, id, nodes) => { const node = find(root, id); if (!node) throw new Error(`Missing shower branch: ${id}`); node.children.push(...nodes); };
const patch = (root, id, preset) => { const node = find(root, id); if (node?.preset) Object.assign(node.preset, preset); };
const inline = { hingeSupport: 'Стекло—стекло', hingeGeometry: '180° между неподвижным стеклом и закрытой дверью' };
const wall = { hingeSupport: 'Стена—стекло', hingeGeometry: '90° между стеной и закрытой дверью' };
const right = { hingeSupport: 'Стекло—стекло', hingeGeometry: '90° между боковиной и закрытой дверью' };
const hotNote = 'Для парного помещения отдельно проверим температуру, влажность, ручку, уплотнения, стекло и документы соответствующей серии фурнитуры. Схема не является готовой производственной спецификацией.';

// Sauna regrouping keeps every old entry point working through explicit aliases.
export const showerOtherPathAliases = {};
for (const group of ['partition', 'entry']) {
  const old = `/catalog/showers/showers-bath/showers-bath-${group}`;
  const target = `/catalog/showers/showers-bath/showers-bath-sauna/showers-bath-${group}`;
  showerOtherPathAliases[old] = target;
  for (const leaf of group === 'partition' ? ['fixed', 'with-door'] : ['door', 'glazed']) {
    showerOtherPathAliases[`${old}/showers-bath-${group}-${leaf}`] = `${target}/showers-bath-${group}-${leaf}`;
  }
}

export function expandOtherShowers(root) {
  if (find(root, 'showers-radius')) return root;

  // Keep all existing U-shaped image geometries unchanged; add one documented layout.
  append(root, 'showers-u-swing', [L('showers-u-swing-six-glass-pair',
    'Две двери между доборами · 6 стёкол',
    'Две двери встречаются в центре. По краям фасада стоят две неподвижные секции, ещё две образуют боковины.',
    6, 2, '2 двери + 2 передние неподвижные секции + 2 боковины',
    { ...inline, application: 'П-образная душевая', geometry: 'П-образная, центральный вход', entryPosition: 'По центру фасада', fixedConnections: '90° боковина—передняя неподвижная секция', sourceUrls: [SRC.u] })]);
  for (const suffix of ['three-glass', 'four-glass-pair']) patch(root, `showers-u-swing-${suffix}`, right);
  patch(root, 'showers-u-swing-four-glass-single', inline);
  patch(root, 'showers-u-swing-five-glass', inline);
  patch(root, 'showers-u-open', { movingCount: 0, doorGroupCount: 0 });

  const full = find(root, 'showers-trapezoid-full');
  full.title = 'Пятиугольные · две боковые секции';
  full.intro = 'Две боковые стеклянные секции и скошенный фасад. Число углов в плане не равно числу стёкол.';
  const half = find(root, 'showers-trapezoid-half');
  half.title = 'Скошенный вход · одна боковая секция';
  half.intro = 'Скошенная дверь соединяет стену и одну боковую панель. Эту компоновку также называют полутрапецией.';
  for (const suffix of ['single', 'pair']) patch(root, `showers-trapezoid-full-${suffix}`, {
    hingeSupport: 'Стекло—стекло', hingeGeometry: 'Угол сопряжения скошенной двери с боковиной по плану; подбирается угловой узел', sourceUrls: [SRC.trapezoid],
  });
  const halfGlassDoor=find(root,'showers-trapezoid-half-single');
  halfGlassDoor.title='Скошенная дверь на боковом стекле';
  halfGlassDoor.intro='Дверь навешена на единственную неподвижную боковую панель и свободным краем закрывается к стене.';
  patch(root, 'showers-trapezoid-half-single', {title:halfGlassDoor.title,hingeSupport: 'Стекло—стекло', hingeGeometry: 'Угловая навеска двери на боковое стекло; угол по плану', sourceUrls: [SRC.trapezoid] });
  patch(root, 'showers-trapezoid-half-pair', { specialMechanism:'angled-mount',hingeSupport: 'Стена—стекло и стекло—стекло', hingeGeometry: 'Два разных узла навески; монтажные углы определяются по плану', sourceUrls: [SRC.trapezoid] });
  append(root, 'showers-trapezoid-full', [L('showers-trapezoid-full-five-glass',
    'Центральная дверь и четыре секции · 5 стёкол',
    'На скошенном фасаде дверь расположена между двумя неподвижными вставками. По сторонам находятся ещё две боковые панели.',
    5, 1, '1 дверь + 2 неподвижные вставки на скошенном фасаде + 2 боковины',
    { ...inline, geometry: 'Пятиугольная душевая со скошенным трёхсекционным фасадом', entryPosition: 'По центру скошенного фасада', sourceUrls: [SRC.five] })]);
  append(root, 'showers-trapezoid-half', [L('showers-trapezoid-half-wall-door',
    'Скошенная дверь на стене и боковая секция',
    'Петли двери расположены у стены. Свободный край закрывается к единственной неподвижной боковой панели.',
    2, 1, '1 дверь с опорой на стену + 1 боковая неподвижная секция',
    { specialMechanism:'angled-mount',hingeSupport: 'Стена—стекло', hingeGeometry: 'Угловая навеска на стену; угол задаётся планом помещения', geometry: 'Скошенный вход с одной боковой секцией', entryPosition: 'Между стеной и боковым стеклом', sourceUrls: [SRC.trapezoid], note: 'Стена и скошенная дверь образуют проектный угол. Обычная настенная петля без проверки этого угла не назначается.' })]);

  const curved = { specialMechanism: 'curved-glass', sourceUrls: [SRC.radius], hingeSupport: 'Стекло—стекло', hingeGeometry: 'Узел для гнутого стекла по радиусу и документации системы', note: 'Для гнутого стекла согласуем радиус, обработку и специальный узел навески. Размеры и доступные отделки подтверждаются для выбранной системы.' };
  const radius = B('showers-radius', 'Радиусные душевые · гнутое стекло',
    'Изогнутое стекло формирует плавный фасад или закруглённую боковину. Это самостоятельная геометрия со специальными узлами.', [
      B('showers-radius-doors', 'Радиусные двери', 'Одна или две изогнутые створки с неподвижными боковыми секциями.', [
        L('showers-radius-doors-single', 'Одна радиусная дверь · 3 стекла', 'Две прямые боковые секции соединяет одна изогнутая распашная дверь.', 3, 1, '1 радиусная дверь + 2 прямые боковые секции', { ...curved, geometry: 'Радиусный фасад в углу', entryPosition: 'По дуге фасада' }),
        L('showers-radius-doors-pair', 'Две радиусные двери · 4 стекла', 'Изогнутые двери сходятся в центре дуги. По краям остаются две прямые неподвижные боковины.', 4, 2, '2 радиусные двери + 2 прямые боковые секции', { ...curved, geometry: 'Радиусный фасад в углу', entryPosition: 'В центре дуги' }),
        L('showers-radius-doors-wall-semicircle', 'Полукруглая душевая у стены · 4 стекла', 'Полукруглое ограждение выступает от одной стены. Два крайних стекла закреплены неподвижно, две двери открывают переднюю часть.', 4, 2, '2 радиусные двери + 2 крайние неподвижные секции', { ...curved, geometry: 'Полукруг у одной стены', entryPosition: 'В передней части дуги' }),
      ]),
      B('showers-radius-rounded-side', 'С закруглённой боковой секцией', 'Одна боковина плавно переходит на фасад цельным гнутым стеклом.', [
        L('showers-radius-rounded-side-single', 'Закруглённая боковина и дверь · 3 стекла', 'Одна неподвижная боковая панель плавно изгибается к фасаду. Прямая дверь навешена на противоположную прямую боковину.', 3, 1, '1 прямая дверь + 1 прямая боковина + 1 цельная закруглённая боковина', { ...curved, ...right, geometry: 'П-образная с гнутой боковиной', entryPosition: 'На фасаде', sourceUrls: [SRC.u],note:'Гнутой является неподвижная боковина. Прямая дверь закреплена на прямой боковой панели; радиус, стабилизацию и опорные узлы согласуем по проекту.' }),
        L('showers-radius-rounded-side-fixed', 'Закруглённая боковина, добор и дверь · 4 стекла', 'Фасад содержит прямую дверь на неподвижной передней вставке. Одна боковая секция плавно закругляется к фасаду.', 4, 1, '1 прямая дверь + 1 передняя вставка + 1 прямая и 1 закруглённая боковины', { ...curved, ...inline, geometry: 'П-образная с закруглённой боковиной и передним добором', entryPosition: 'На фасаде', sourceUrls: [SRC.u],note:'Гнутой является неподвижная боковина. Прямая дверь навешена на передний добор в одной плоскости; радиус и стабилизацию боковины согласуем отдельно.' }),
      ]),
    ]);
  root.children.splice(root.children.findIndex(n => n.id === 'showers-trapezoid') + 1, 0, radius);

  const tubCommon = { application: 'На ванну', installationBase: 'Борт ванны', sourceUrls: [SRC.tub], geometry: 'Над бортом ванны' };
  const moving = find(root, 'showers-tub-moving');
  moving.title = 'Базовые подвижные шторки';
  moving.intro = 'Четыре простых состава: поворотная створка, поворотная секция с экраном, книжка или раздвижная шторка.';
  patch(root, 'showers-tub-moving-pivot', wall);
  patch(root, 'showers-tub-moving-fixed-pivot', inline);
  patch(root, 'showers-tub-moving-folding', { specialMechanism: 'folding', hingeSupport: 'Стена—стекло и межстворчатые складные петли', hingeGeometry: 'Складная система; углы и парковка по документации', doorGroupCount: 1 });
  append(root, 'showers-tub', [
    B('showers-tub-swing-extended', 'Распашные с дополнительными секциями', 'Торцевая панель или полный фасад с центральным входом.', [
      L('showers-tub-swing-extended-end', 'Торцевое стекло и поворотная створка', 'Неподвижное стекло закрывает торец ванны. К нему под прямым углом навешена створка вдоль длинного борта.', 2, 1, '1 торцевое неподвижное стекло + 1 поворотная створка', { ...tubCommon, ...right, geometry: 'Г-образная над бортом', entryPosition: 'Вдоль длинного борта' }),
      L('showers-tub-swing-extended-pair', 'Две двери между неподвижными секциями', 'По краям длинного борта закреплены два стекла, между ними открываются две двери.', 4, 2, '2 передние неподвижные секции + 2 распашные двери', { ...tubCommon, ...inline, geometry: 'Прямой четырёхсекционный фасад над бортом', entryPosition: 'По центру длинного борта' }),
      L('showers-tub-swing-extended-three-sides', 'Три стороны ванны с парными дверями', 'Остеклены оба торца и длинный борт. Передний фасад состоит из двух неподвижных секций и двух дверей.', 6, 2, '2 торцевых стекла + 2 передние неподвижные секции + 2 двери', { ...tubCommon, ...inline, geometry: 'П-образная над бортом', fixedConnections: '90° торцевое—переднее неподвижное стекло', entryPosition: 'По центру длинного борта' }),
    ]),
    B('showers-tub-folding-extended', 'Складные с дополнительными секциями', 'Две книжки или книжка с неподвижным торцевым стеклом.', [
      L('showers-tub-folding-extended-pair', 'Две шторки-книжки от противоположных стен', 'У каждого конца ванны расположен отдельный складной пакет из двух стёкол.', 4, 4, '2 независимые книжки по 2 подвижных стекла', { ...tubCommon, opening: 'Складное', specialMechanism: 'folding', hingeSupport: 'Стена—стекло и межстворчатые складные петли', hingeGeometry: 'Две складные системы с парковкой у противоположных стен', doorGroupCount: 2, entryPosition: 'Между складными пакетами' }),
      L('showers-tub-folding-extended-end', 'Торцевая секция и складная книжка', 'Неподвижное стекло закрывает торец, две связанные створки складываются на длинном борту.', 3, 2, '1 торцевое неподвижное стекло + 2 складные створки', { ...tubCommon, opening: 'Складное', specialMechanism: 'folding', hingeSupport: 'Неподвижное торцевое стекло и межстворчатые складные петли', hingeGeometry: 'Угловая складная система; опора и парковка по документации', geometry: 'Угловая над бортом', doorGroupCount: 1, entryPosition: 'Вдоль длинного борта' }),
    ]),
    B('showers-tub-sliding-extended', 'Раздвижные с центральным входом', 'Две створки расходятся к неподвижным панелям по краям борта.', [
      L('showers-tub-sliding-extended-pair', 'Две раздвижные двери · 4 стекла', 'По краям борта находятся неподвижные панели, две центральные двери сдвигаются вдоль них.', 4, 2, '2 неподвижные секции + 2 раздвижные двери', { ...tubCommon, opening: 'Раздвижное', solutionId: 'shower-niche-sliding', mounting: 'Раздвижная система для установки на ванну; перекрытия по проекту', sourceUrls: [SRC.factory], entryPosition: 'По центру борта' }),
    ]),
  ]);

  const custom = find(root, 'showers-custom');
  custom.intro = 'Выберите особенность помещения: скат потолка, выступ, скамья, верхняя фрамуга или ванна рядом с душем.';
  const mansardIndex = custom.children.findIndex(n => n.id === 'showers-custom-mansard');
  custom.children[mansardIndex] = B('showers-custom-mansard', 'Душевые под скатом потолка', 'Форма неподвижного стекла учитывает скос. Для двери отдельно проверяется свободная траектория.', [
    L('showers-custom-mansard-screen', 'Неподвижный экран со скошенным верхом', 'Одно закреплённое стекло повторяет наклон потолка; вход остаётся у свободного края.', 1, 0, '1 неподвижный экран со скошенным верхом', { sourceUrls: [SRC.custom], geometry: 'Плоское стекло со скошенным верхом', entryPosition: 'У свободного края' }),
    L('showers-custom-mansard-door-fixed', 'Дверь и скошенная неподвижная секция', 'В низкой части расположена неподвижная панель, под высокой частью потолка — прямоугольная дверь.', 2, 1, '1 прямоугольная дверь + 1 неподвижная секция под скат', { ...wall, sourceUrls: [SRC.custom], geometry: 'Прямой фасад под скатом', entryPosition: 'Под высокой частью потолка', note: 'Дверь навешена на стену под высокой частью ската. Замером проверим её траекторию и форму неподвижной панели.' }),
    L('showers-custom-mansard-corner', 'Угловая душевая под скатом · 3 стекла', 'Две неподвижные секции учитывают угловую планировку и скат, дверь находится в высокой части.', 3, 1, '1 дверь + 1 передняя неподвижная секция + 1 боковина под скат', { ...inline, sourceUrls: [SRC.mansard], geometry: 'Угловая со скошенной боковиной', entryPosition: 'Под высокой частью потолка' }),
  ]);
  append(root, 'showers-custom-cutout', [
    L('showers-custom-cutout-door-projection', 'Дверь и стекло с вырезом под выступ', 'Петли двери закреплены на стене. Неподвижная секция с другой стороны проёма обходит короб или выступ.', 2, 1, '1 дверь на стене + 1 неподвижное стекло с вырезом', { ...wall, geometry: 'Прямой фасад с фигурной неподвижной секцией', sourceUrls: [SRC.cutout], entryPosition: 'Рядом с фигурным стеклом' }),
    L('showers-custom-cutout-door-bench', 'Дверь и укороченная секция над скамьёй', 'Дверь идёт от пола, а неподвижное стекло рядом начинается над встроенной скамьёй.', 2, 1, '1 полноразмерная дверь + 1 неподвижная секция над скамьёй', { ...wall, geometry: 'Разновысокие стекла в одной плоскости', sourceUrls: [SRC.custom], entryPosition: 'Со стороны пола', note: 'Уточним высоту скамьи, водоотведение и опоры укороченного стекла. Дверь навешена на стену, а не на край стекла над скамьёй.' }),
  ]);
  append(root, 'showers-custom', [
    B('showers-custom-transom', 'Душевые с верхней фрамугой', 'Неподвижное стекло над дверью закрывает верхнюю часть проёма. Это отдельное полотно.', [
      L('showers-custom-transom-door', 'Дверь и верхняя фрамуга', 'Проём закрывают дверь на стене и отдельная неподвижная панель над ней.', 2, 1, '1 дверь + 1 неподвижная верхняя фрамуга', { ...wall, geometry: 'Дверной проём с фрамугой', sourceUrls: [SRC.custom], entryPosition: 'Под фрамугой' }),
      L('showers-custom-transom-side', 'Дверь, боковая секция и фрамуга', 'Рядом с дверью стоит одна неподвижная секция; над дверью — отдельная верхняя панель.', 3, 1, '1 дверь + 1 боковая секция + 1 верхняя фрамуга', { ...wall, geometry: 'Прямой фасад с боковой секцией и фрамугой', sourceUrls: [SRC.custom], entryPosition: 'Под фрамугой' }),
    ]),
    B('showers-custom-beside-bath', 'Душевая рядом с ванной', 'Самостоятельный душ устанавливается на полу рядом с ванной. Укороченное стекло над ванной учитывается отдельно.', [
      L('showers-custom-beside-bath-short-side', 'Дверь на полу и боковина над ванной', 'Одна дверь ограждает вход в душ на уровне пола, неподвижная боковина стоит над примыкающим бортом ванны.', 2, 1, '1 полноразмерная дверь + 1 укороченная боковина над ванной', { ...wall, geometry: 'Угловая душевая рядом с ванной; разная нижняя отметка стёкол', sourceUrls: [SRC.bath], entryPosition: 'Со стороны пола', note: 'Дверь опирается на стену. Проверяем примыкание к ванне и согласуем опоры бокового стекла, расположенного над бортом.' }),
      L('showers-custom-beside-bath-separate-screen', 'Угловая душевая и отдельный экран ванны', 'Душевая на полу состоит из двери, переднего добора и боковины. Рядом отдельное стекло над бортом защищает ванну.', 4, 1, '1 дверь + 2 неподвижных стекла душевой + 1 отдельный экран ванны', { ...inline, geometry:'Угловой душ и соседняя ванна с самостоятельным экраном',sourceUrls:[SRC.bath],entryPosition:'Дверь душевой со стороны пола; открытый доступ к ванне',fixedConnections:[90],note:'Душевая и экран ванны составляют два отдельных изделия в одном проекте. Их примыкания и общую планировку согласуем по замеру.' }),
    ]),
  ]);
  for (const id of ['showers-custom-cutout-wall-projection', 'showers-custom-cutout-bench', 'showers-custom-curved']) patch(root, id, { glassCount: 1, movingCount: 0, fixedCount: 1, doorGroupCount: 0 });

  const bath = find(root, 'showers-bath');
  const oldParts = bath.children;
  const existingBathPresets = {
    'showers-bath-partition-fixed': [1, 0, {}],
    'showers-bath-partition-with-door': [3, 1, inline],
    'showers-bath-entry-door': [1, 1, wall],
    'showers-bath-entry-glazed': [2, 1, wall],
  };
  for (const [id, [total, count, support]] of Object.entries(existingBathPresets)) patch(root, id, {
    glassCount: total, movingCount: count, fixedCount: total - count, doorGroupCount: count,
    environment: 'sauna', application: 'Сауна и парная', ...support, sourceUrls: [SRC.sauna], note: hotNote,
  });
  const fixedBath = find(root, 'showers-bath-partition-fixed');
  fixedBath.title = 'Неподвижный стеклянный экран сауны';
  fixedBath.intro = 'Одно неподвижное стекло отделяет выбранную зону; встроенной двери в нём нет.';
  Object.assign(fixedBath.preset, { title: fixedBath.title, configuration: '1 неподвижный стеклянный экран без двери' });
  const saunas = B('showers-bath-sauna', 'Сауна и парная', 'Стеклянные двери и фасады для парного помещения со специальной фурнитурой.', oldParts);
  saunas.children[0].title = 'Прямые перегородки сауны';
  saunas.children[1].title = 'Дверные зоны сауны';
  const saunaPreset = { environment: 'sauna', application: 'Сауна и парная', solutionId: 'bath-glazing', sourceUrls: [SRC.sauna], note: hotNote };
  saunas.children.push(B('showers-bath-sauna-corner', 'Угловое и трёхстороннее остекление', 'Боковые панели образуют две или три стеклянные стороны.', [
    L('showers-bath-sauna-corner-two', 'Дверь на стене и боковое стекло', 'Дверь на стене закрывается к боковому неподвижному стеклу под прямым углом.', 2, 1, '1 дверь на стене + 1 боковая неподвижная панель', { ...saunaPreset, ...wall, geometry: 'Г-образный фасад сауны', entryPosition: 'На фронте' }),
    L('showers-bath-sauna-corner-three', 'Дверь на доборе и боковое стекло', 'На фасаде дверь навешена на неподвижную вставку; ещё одно стекло формирует боковую сторону.', 3, 1, '1 дверь + 1 передний добор + 1 боковина', { ...saunaPreset, ...inline, geometry: 'Угловой фасад сауны с передним добором', fixedConnections: '90° передний добор—боковина', entryPosition: 'На фронте' }),
    L('showers-bath-sauna-corner-u', 'Дверь и две боковины сауны', 'Три стеклянные стороны образуют выступающее от стены ограждение с дверью на фронте.', 3, 1, '1 фронтальная дверь + 2 боковых стекла', { ...saunaPreset, ...right, geometry: 'П-образный фасад сауны', entryPosition: 'На фронте' }),
  ]));
  const hammamPreset = { environment: 'hammam', application: 'Хаммам', solutionId: 'bath-glazing', sourceUrls: [SRC.sauna, SRC.hammam], note: 'Для хаммама отдельно согласуем уплотнения, притвор и допустимость фурнитуры при заданной температуре и влажности. Герметичность не определяется по изображению конструкции.' };
  bath.children = [saunas,
    B('showers-bath-hammam', 'Хаммам', 'Дверь или стеклянный фасад для влажной парной. Узлы притвора и уплотнения выбираются для этой среды.', [
      B('showers-bath-hammam-front', 'Прямые входы и фасады хаммама', 'Выберите дверь в проёме либо вход с неподвижными секциями.', [
        L('showers-bath-hammam-front-door', 'Одна дверь в проёме хаммама', 'Стеклянная дверь установлена в подготовленный проём без боковых панелей.', 1, 1, '1 стеклянная дверь без боковых секций', { ...hammamPreset, ...wall, geometry: 'Прямой дверной проём', entryPosition: 'В существующем проёме' }),
        L('showers-bath-hammam-front-side', 'Дверь и боковое стекло хаммама', 'Одна часть проёма занята дверью на стене, другая — неподвижной панелью.', 2, 1, '1 дверь + 1 боковая неподвижная секция', { ...hammamPreset, ...wall, geometry: 'Прямой двухсекционный фасад', entryPosition: 'Рядом с неподвижной секцией' }),
        L('showers-bath-hammam-front-center', 'Дверь между боковыми стёклами хаммама', 'Центральная дверь навешена на одну из двух неподвижных секций.', 3, 1, '1 дверь + 2 боковые неподвижные секции', { ...hammamPreset, ...inline, geometry: 'Прямой трёхсекционный фасад', entryPosition: 'По центру' }),
      ]),
      B('showers-bath-hammam-corner','Угловые фасады хаммама','Две стеклянные стороны отделяют влажную парную. Выберите дверь на стене или на переднем доборе.',[
        L('showers-bath-hammam-corner-wall','Дверь на стене и боковина хаммама','Распашная дверь закреплена на стене и закрывается к перпендикулярному неподвижному стеклу.',2,1,'1 дверь на стене + 1 неподвижная боковина',{...hammamPreset,...wall,geometry:'Г-образный фасад хаммама',entryPosition:'На фасаде'}),
        L('showers-bath-hammam-corner-fixed','Дверь на доборе и боковина хаммама','Передний неподвижный добор поддерживает дверь; боковое стекло закрывает вторую сторону.',3,1,'1 передний добор + 1 дверь + 1 боковина',{...hammamPreset,...inline,geometry:'Угловой фасад хаммама с добором',entryPosition:'На фасаде',fixedConnections:[90]}),
      ]),
    ]),
    B('showers-bath-washing', 'Душевые моечной', 'Стеклянные ограждения душа в моечной. Это зона душа, а не фасад парной.', [
      L('showers-bath-washing-screen', 'Неподвижный экран душа в моечной', 'Одно закреплённое стекло защищает соседнюю часть моечной от брызг; у края остаётся проход.', 1, 0, '1 неподвижный стеклянный экран', { environment: 'washing-room', application: 'Душ моечной', geometry: 'Прямой экран у стены', sourceUrls: [SRC.factory], entryPosition: 'У свободного края' }),
      L('showers-bath-washing-niche', 'Распашная дверь душа в моечной', 'Одна дверь закрывает душевую нишу в моечной и опирается на стену.', 1, 1, '1 дверь в душевую нишу без доборов', { ...wall, environment: 'washing-room', application: 'Душ моечной', solutionId: 'shower-niche-swing', geometry: 'Душевая ниша', sourceUrls: [SRC.factory], entryPosition: 'В проёме ниши' }),
    ]),
  ];

  // Complete the fields needed by the shared hardware relevance checks without
  // touching the approved Walk-in branch or other agents' niche/corner branches.
  for (const branch of root.children.filter(n => /^showers-(u|trapezoid|radius|tub|custom|bath)$/.test(n.id))) {
    const visit = n => {
      if (n.children) return n.children.forEach(visit);
      const p = n.preset;
      if (!p) return;
      if (/Без открывания|Без дверей/.test(p.opening || '')) p.movingCount = 0;
      p.fixedCount = p.glassCount - p.movingCount;
      p.doorGroupCount ??= /Склад/.test(p.opening || '') ? 1 : p.movingCount;
      p.environment ??= 'washing-room';
      p.engineeringStatus ??= 'layout-not-production-approval';
      if (/Распаш|Поворот/.test(p.opening || '')) {
        p.hingeSupport ??= 'Опора по согласованной схеме';
        p.hingeGeometry ??= 'Монтажный угол по плану помещения';
      }
    };
    visit(branch);
  }
  return root;
}
