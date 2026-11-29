/** Additional made-to-measure layouts. Source review: docs/shower-research-niche-corner-2026-10-23.md. */
const GLASS='Прозрачное осветлённое стекло CrystalVision без зелёного оттенка';
const B=(id,title,intro,children)=>({id,title,intro,children,status:'structure',selectionHint:'Выберите расположение входа и состав стеклянных секций.'});
const L=(id,title,intro,preset,solutionId='shower-niche-swing')=>({id,title,intro,kind:'solution',solutionId,status:'structure',preset:{mode:'installation',glass:GLASS,...preset,title,note:preset.note||'Изготавливается по размерам помещения. Нагрузку на опоры, свободный проход и совместимую систему проверяем перед изготовлением.'}});
const niche={application:'Ниша',geometry:'Прямая между стенами',opening:'Распашное'};
const corner={application:'Угловая душевая',geometry:'Г-образная, две стороны под 90°',opening:'Распашное'};
const wall='Стена—стекло',glass='Стекло—стекло',mixed='Стена—стекло и стекло—стекло';
const inline='В одной плоскости';
const fold={opening:'Складное',specialMechanism:'folding',mounting:'Опорные и межстворчатые шарниры совместимой складной системы'};
const counts=(fixedCount,movingCount,doorGroupCount=movingCount)=>({fixedCount,movingCount,glassCount:fixedCount+movingCount,doorGroupCount});

export function expandNicheCornerShowers(root) {
  const byId=new Map();
  const collect=n=>{byId.set(n.id,n);n.children?.forEach(collect);};collect(root);
  byId.get('showers-niche').intro='Одна стеклянная плоскость закрывает душевую между тремя стенами. Внутри каждого механизма выбирайте число дверей, неподвижные панели и опору петель.';
  // The old combined-motion card never specified a real wet-area assembly.
  // Keep its incoming URL as an alias in showers-tree, without selling an invented model.
  byId.get('showers-niche').children=byId.get('showers-niche').children.filter(n=>n.id!=='showers-niche-pivot-sliding');
  byId.get('showers-niche-swing-fixed').children.push(L('showers-niche-swing-fixed-pair-one-fixed','Две двери и один боковой добор',
    'Одна дверь навешена на стену, вторая — на неподвижный добор. Створки сходятся в общей плоскости проёма.',
    {...niche,...counts(1,2),hingeSupport:mixed,hingeGeometry:inline,configuration:'1 неподвижный добор + 2 распашные двери',entryPosition:'Между стеной и добором',mounting:'Одна дверь на стене, вторая на доборе в одной плоскости'}));
  byId.get('showers-niche-swing-doors').children.push(L('showers-niche-swing-doors-monohinge','Дверь на профильной монопетле',
    'Одна дверь закрывает нишу. Вместо двух раздельных петель у стены установлен непрерывный поворотный профиль.',
    {...niche,...counts(0,1),specialMechanism:'monohinge',hingeSupport:wall,hingeGeometry:'Поворотный профиль у стены',mounting:'Стеновая профильная монопетля',configuration:'1 дверь без неподвижных стёкол',entryPosition:'По ширине двери'}));
  const folding=byId.get('showers-niche-folding');
  folding.intro='Одна книжка содержит две связанные подвижные секции. Две встречные книжки — это две дверные группы и четыре подвижных стекла. Неподвижные доборы считаются отдельно.';
  const oldDouble=byId.get('showers-niche-folding-double');
  const {title:ignoredTitle,note:ignoredNote,...doublePreset}=oldDouble.preset;
  Object.assign(oldDouble,B(oldDouble.id,oldDouble.title,'Выберите, куда складываются две связанные секции: внутрь душевой или наружу.',[
    L('showers-niche-folding-double-outward','Двухсекционная книжка наружу','Две секции складываются за пределы душевой у стены, освобождая проём.',{...doublePreset,...fold,...counts(0,2,1),hingeSupport:wall,hingeGeometry:'Складной межстворчатый узел',foldDirection:'Наружу',configuration:'2 связанные подвижные секции, без доборов',entryPosition:'В проёме'}),
    L('showers-niche-folding-double-inward','Двухсекционная книжка внутрь','Две секции складываются внутрь душевой у стены. Перед дверью не требуется место для наружной парковки.',{...doublePreset,...fold,...counts(0,2,1),hingeSupport:wall,hingeGeometry:'Складной межстворчатый узел',foldDirection:'Внутрь',configuration:'2 связанные подвижные секции, без доборов',entryPosition:'В проёме',note:'Проверим, что сложенные стёкла не пересекаются со смесителем, лейкой и внутренним оборудованием.'}),
  ]));delete oldDouble.kind;delete oldDouble.solutionId;delete oldDouble.preset;
  folding.children.push(
    L('showers-niche-folding-between-fixed','Книжка между двумя доборами','Две складные секции навешены на один неподвижный добор и закрываются ко второму.',{...niche,...fold,...counts(2,2,1),hingeSupport:glass,hingeGeometry:'В одной плоскости; складной межстворчатый узел',configuration:'2 неподвижных добора + 1 книжка из 2 секций',entryPosition:'Между доборами'}),
    B('showers-niche-folding-pair','Две встречные двери-книжки','По одной двухсекционной книжке с каждой стороны. Центральный вход освобождается складыванием обеих дверных групп.',[
      L('showers-niche-folding-pair-no-fixed','Две книжки без доборов','Каждая книжка закреплена на своей стене. Четыре подвижных стекла складываются попарно к краям ниши.',{...niche,...fold,...counts(0,4,2),hingeSupport:wall,hingeGeometry:'Две стеновые опоры и два складных узла',configuration:'2 книжки по 2 подвижных секции; неподвижных стёкол нет',entryPosition:'По центру'}),
      L('showers-niche-folding-pair-one-fixed','Две книжки и один добор','Одна книжка опирается на стену, другая — на неподвижное стекло. Вход остаётся между ними.',{...niche,...fold,...counts(1,4,2),hingeSupport:mixed,hingeGeometry:'Опоры в плоскости фасада и складные узлы',configuration:'1 неподвижный добор + 2 книжки по 2 секции',entryPosition:'Между книжками'}),
      L('showers-niche-folding-pair-between-fixed','Две книжки между доборами','Каждая двухсекционная книжка навешена на свой неподвижный добор. Обе складываются к бокам центрального входа.',{...niche,...fold,...counts(2,4,2),hingeSupport:glass,hingeGeometry:'Опоры в плоскости фасада и складные узлы',configuration:'2 неподвижных добора + 4 подвижные секции',entryPosition:'По центру между доборами'}),
    ]),
  );
  const swing=byId.get('showers-corner-door');
  swing.intro='Одна дверь, парный вход на углу или две двери на фасаде. У каждой схемы отдельно указаны неподвижные панели и опоры петель.';
  swing.children.push(
    L('showers-corner-door-corner-no-fixed','Две двери на углу без доборов','Каждая дверь навешена на свою стену. Свободные края встречаются под прямым углом; неподвижных стёкол нет.',{...corner,...counts(0,2),hingeSupport:wall,hingeGeometry:'Две стеновые опоры; встреча дверей под 90°',mounting:'Петли к двум стенам',configuration:'2 распашные двери, 0 неподвижных панелей',entryPosition:'На углу'},'shower-corner-swing'),
    L('showers-corner-door-pair-one-fixed','Угловой вход: две двери и один добор','На одной стороне дверь закреплена на стене, на другой — на неподвижном доборе. Двери встречаются на углу.',{...corner,...counts(1,2),hingeSupport:mixed,hingeGeometry:inline,mounting:'Стеновые петли и петли на доборе в одной плоскости',configuration:'1 неподвижный добор + 2 двери на соседних сторонах',entryPosition:'На углу'},'shower-corner-swing'),
    L('showers-corner-door-center-between','Центральная дверь, два добора и боковина','Фасад состоит из двери между двумя неподвижными доборами. Перпендикулярное боковое стекло закрывает вторую сторону.',{...corner,...counts(3,1),hingeSupport:glass,hingeGeometry:inline,mounting:'Дверь на фронтальном доборе',configuration:'2 фронтальных добора + 1 дверь + 1 боковина',entryPosition:'По центру фасада'},'shower-corner-swing'),
    L('showers-corner-door-monohinge','Дверь на монопетле и боковое стекло','Дверь закреплена на стеновом поворотном профиле. Свободный край закрывается к неподвижной боковине.',{...corner,...counts(1,1),specialMechanism:'monohinge',hingeSupport:wall,hingeGeometry:'Поворотный профиль у стены',mounting:'Стеновая профильная монопетля',configuration:'1 дверь + 1 неподвижная боковина',entryPosition:'На фасаде'},'shower-corner-swing'),
    B('showers-corner-door-front-pair','Парные двери на фасаде','Обе двери находятся на одной стороне. Боковина остаётся неподвижной; это не встречный вход на углу.',[
      L('showers-corner-door-front-pair-no-front-fixed','Две фронтальные двери и боковина','Одна дверь навешена на стену, вторая — на боковину. Створки сходятся посередине фасада.',{...corner,...counts(1,2),hingeSupport:mixed,hingeGeometry:'Под углом 90°',mounting:'Стена—стекло и угловая опора стекло—стекло 90°',configuration:'2 фронтальные двери + 1 неподвижная боковина',entryPosition:'По центру фасада'},'shower-corner-swing'),
      L('showers-corner-door-front-pair-one-fixed','Парные двери, добор и боковина','Одна дверь опирается на фронтальный добор, другая — на перпендикулярную боковину. Двери встречаются на фасаде.',{...corner,...counts(2,2),hingeSupport:glass,hingeGeometry:'Одна опора в плоскости; вторая под углом 90°',mounting:'Разные стеклянные опоры по сторонам входа',configuration:'1 фронтальный добор + 2 двери + 1 боковина',entryPosition:'На фасаде между добором и боковиной'},'shower-corner-swing'),
      L('showers-corner-door-front-pair-between','Парные двери между доборами и боковина','Обе двери навешены на фронтальные доборы. Боковая неподвижная панель образует вторую сторону душевой.',{...corner,...counts(3,2),hingeSupport:glass,hingeGeometry:inline,mounting:'Петли на двух фронтальных доборах',configuration:'2 фронтальных добора + 2 двери + 1 боковина',entryPosition:'По центру фасада'},'shower-corner-swing'),
    ]),
  );
  byId.get('showers-corner-sliding').children.push(L('showers-corner-sliding-front-pair','Парный фронтальный вход и боковина · 5 стёкол',
    'Две двери расходятся вдоль двух фронтальных неподвижных панелей. Боковина замыкает вторую сторону.',
    {...corner,opening:'Раздвижное',...counts(3,2),mounting:'Фронтальная парная раздвижная система с боковым остеклением',configuration:'2 фронтальных добора + 2 раздвижные двери + 1 боковина',entryPosition:'По центру фасада'},'shower-niche-sliding'));
  const oldFold=byId.get('showers-corner-folding');
  Object.assign(oldFold,B(oldFold.id,'Угловые складные душевые','Книжка на одной стороне, две книжки на соседних сторонах или сочетание книжки с распашной дверью.',[
    L('showers-corner-folding-wall','Книжка на стене и боковина','Две секции складываются к стене; соседнюю сторону закрывает неподвижная боковина.',{...corner,...fold,...counts(1,2,1),hingeSupport:wall,hingeGeometry:'Стеновая опора и складной узел',configuration:'1 боковина + 2 подвижные секции книжки',entryPosition:'На фасаде'},'shower-corner-swing'),
    L('showers-corner-folding-glass','Книжка на боковом стекле','Первая секция закреплена на неподвижной боковине в углу. Вторая связана с первой складными шарнирами.',{...corner,...fold,...counts(1,2,1),hingeSupport:glass,hingeGeometry:'Угловая опора 90° и складной узел',configuration:'1 опорная боковина + 2 подвижные секции',entryPosition:'У стены на фасаде'},'shower-corner-swing'),
    L('showers-corner-folding-front-fixed','Книжка, фронтальный добор и боковина','Книжка закреплена на фронтальном доборе. Неподвижная боковая панель образует вторую сторону.',{...corner,...fold,...counts(2,2,1),hingeSupport:glass,hingeGeometry:'Опора в плоскости фасада и складной узел',configuration:'1 фронтальный добор + 2 секции книжки + 1 боковина',entryPosition:'На фасаде'},'shower-corner-swing'),
    L('showers-corner-folding-pair','Две книжки с угловым входом','На каждой стене закреплена двухсекционная книжка. Обе складываются к стенам и открывают свободный угол.',{...corner,...fold,...counts(0,4,2),hingeSupport:wall,hingeGeometry:'Две стеновые опоры и два складных узла',configuration:'2 книжки по 2 подвижные секции, без неподвижных стёкол',entryPosition:'На углу'},'shower-corner-swing'),
    L('showers-corner-folding-mixed','Книжка и распашная дверь на углу','С одной стороны две секции складываются к стене, с другой открывается одна цельная дверь. Неподвижных стёкол нет.',{...corner,...fold,opening:'Складное + распашное',...counts(0,3,2),hingeSupport:wall,hingeGeometry:'Стеновые опоры и один складной узел',configuration:'1 книжка из 2 секций + 1 распашная дверь',entryPosition:'На углу',note:'Проектное решение: проверяем траектории обеих дверей и совместимость уплотнений в углу.'},'shower-corner-swing'),
  ]));delete oldFold.kind;delete oldFold.solutionId;delete oldFold.preset;
  return root;
}
