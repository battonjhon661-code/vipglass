/**
 * Made-to-order shower configurations, not stocked SKUs or engineering approval.
 * Geometry, moving leaves and hinge support define a model. Handing, dimensions,
 * hardware finish and installation base stay project parameters, not extra pages.
 * Research: docs/showers-research-{a,b,c}.md. Copy is original, not supplier copy.
 */
import {expandNicheCornerShowers} from './shower-niche-corner-expansion.mjs?v=blue-actions-1';
import {expandOtherShowers,showerOtherPathAliases} from './shower-other-expansion.mjs?v=blue-actions-1';

const GLASS = 'Прозрачное осветлённое стекло CrystalVision без зелёного оттенка';
const B = (id, title, intro, children, selectionHint = 'Выберите состав и расположение входа.') => ({
  id, title, intro, status: 'structure', selectionHint, children,
});
const L = (id, title, intro, solutionId, preset) => ({
  id, title, intro, kind: 'solution', solutionId, status: 'structure',
  preset: { mode: 'installation', glass: GLASS, ...preset, title,
    note: preset.note || 'Размеры, свободный проход и подходящую систему фурнитуры согласуем по плану помещения.' },
});
const V = (id, title, intro, solutionId, common, choices, selectionHint) => B(
  id, title, intro,
  choices.map(({ id: suffix, title: name, intro: text, solutionId: modelSolutionId, ...preset }) =>
    L(`${id}-${suffix}`, name, text, modelSolutionId || solutionId, { ...common, ...preset })),
  selectionHint,
);

const open = V('showers-open', 'Неподвижные душевые · Walk-in',
  'Все стёкла закреплены неподвижно, вход всегда открыт. Выберите расположение стеклянных панелей и прохода: прямой, Г-образный, отдельно стоящий или П-образный экран.',
  'shower-fixed-screen',
  { application: 'Walk-in — душевая без дверей', opening: 'Без дверей', movingCount: 0, mounting: 'Стационарное крепление; узлы по проекту' }, [
    { id: 'straight', title: 'Прямой экран у стены',
      intro: 'Одно неподвижное стекло примыкает к стене. Вход в душевую остаётся открытым у свободного края стекла.',
      geometry: 'Прямая плоскость', configuration: '1 неподвижное стекло, боковой вход', glassCount: 1,
      mounting: 'К стене и основанию; стабилизация по проекту', entryPosition: 'Сбоку' },
    { id: 'return', title: 'Г-образный экран из двух стёкол',
      intro: 'К основному стеклу под углом 90° примыкает короткая боковая панель. Оба стекла неподвижны; за короткой панелью остаётся открытый проход.',
      geometry: 'Г-образная, угол между стёклами 90°', configuration: '1 основное + 1 короткое боковое стекло; оба неподвижные', glassCount: 2,
      mounting: 'Основное стекло к стене; боковая панель к стеклу и основанию', entryPosition: 'У свободного края короткой панели' },
    { id: 'island', title: 'Отдельный экран с проходами с двух сторон',
      intro: 'Одно неподвижное стекло стоит перед душевой зоной и не примыкает боковыми краями к стенам. Войти можно слева и справа от стекла.',
      geometry: 'Прямое стекло перед душевой зоной', configuration: '1 неподвижное стекло, открытые проходы слева и справа', glassCount: 1,
      mounting: 'К основанию; стабилизация к стене или потолку по проекту', entryPosition: 'Слева и справа от стекла',
      note: 'Схему стабилизации отдельно стоящего экрана выбираем после оценки основания и расположения душа.' },
  ]);

const nicheSwing = B('showers-niche-swing', 'Распашные в нише',
  'Выберите число дверей и наличие доборов. Для двери рядом с неподвижным стеклом отдельно указана опора петель.', [
    V('showers-niche-swing-doors', 'Без неподвижных доборов',
      'Весь проём закрывают одна или две дверные створки, закреплённые к стенам.', 'shower-niche-swing',
      { application: 'Ниша', opening: 'Распашное', geometry: 'Прямая между стенами', mounting: 'Петли стена—стекло', hingeSupport: 'Стена—стекло' }, [
        { id: 'single', title: 'Одна распашная дверь в нише',
          intro: 'Одна створка закрывает проём и поворачивается на петлях у стены.',
          configuration: '1 дверная створка без доборов', glassCount: 1, movingCount: 1, entryPosition: 'По ширине двери' },
        { id: 'pair', title: 'Две распашные двери в нише',
          intro: 'Двери закреплены на противоположных стенах и сходятся в середине проёма.',
          configuration: '2 дверные створки без доборов', glassCount: 2, movingCount: 2, entryPosition: 'По центру' },
      ]),
    V('showers-niche-swing-fixed', 'Двери с неподвижными доборами',
      'Доборы закрывают часть проёма. Опора двери на стену и навеска на стекло требуют разных узлов.', 'shower-niche-swing',
      { application: 'Ниша', opening: 'Распашное', geometry: 'Прямая между стенами' }, [
        { id: 'side', title: 'Дверь на стене и один добор',
          intro: 'Дверь висит на стене; её свободный край закрывается к неподвижному стеклу.',
          mounting: 'Петли стена—стекло', hingeSupport: 'Стена—стекло',
          configuration: '1 дверь + 1 неподвижный добор', glassCount: 2, movingCount: 1, entryPosition: 'У стены' },
        { id: 'side-glass', title: 'Дверь на неподвижном доборе',
          intro: 'Петли закреплены на доборе; свободный край двери подходит к противоположной стене.',
          mounting: 'Петли стекло—стекло в одной плоскости', hingeSupport: 'Стекло—стекло',
          configuration: '1 неподвижный добор + 1 навешенная на него дверь', glassCount: 2, movingCount: 1, entryPosition: 'У стены' },
        { id: 'between', title: 'Дверь между двумя доборами',
          intro: 'Одиночный вход расположен между неподвижными панелями; дверь навешена на одну из них.',
          mounting: 'Петли стекло—стекло; стабилизация доборов по проекту', hingeSupport: 'Стекло—стекло',
          configuration: '2 неподвижных добора + 1 центральная дверь', glassCount: 3, movingCount: 1, entryPosition: 'Между доборами' },
        { id: 'pair-between', title: 'Парные двери между доборами',
          intro: 'Две створки образуют центральный вход, а крайние участки проёма остаются неподвижными.',
          mounting: 'Петли стекло—стекло на двух доборах', hingeSupport: 'Стекло—стекло',
          configuration: '2 неподвижных добора + 2 центральные двери', glassCount: 4, movingCount: 2, entryPosition: 'По центру' },
      ]),
  ]);

const niche = B('showers-niche', 'Душевые в нише',
  'Проём ограничен стенами. Сравните распашные, раздвижные, складные и комбинированные механизмы по доступному месту для входа.', [
    nicheSwing,
    V('showers-niche-sliding', 'Раздвижные в нише',
      'Подвижные полотна заходят за неподвижные. Количество стекол и положение входа задают разные компоновки.', 'shower-niche-sliding',
      { application: 'Ниша', opening: 'Раздвижное', geometry: 'Прямая между стенами', mounting: 'Раздвижная система с направляющей; опоры по проекту' }, [
        { id: 'single', title: 'Боковой вход · 2 стекла',
          intro: 'Одна дверь перемещается вдоль одной неподвижной панели и освобождает вход у стены.',
          configuration: '1 неподвижное стекло + 1 раздвижная дверь', glassCount: 2, movingCount: 1, entryPosition: 'Сбоку' },
        { id: 'center', title: 'Центральная дверь · 3 стекла',
          intro: 'Одна подвижная дверь закрывает вход между двумя неподвижными боковыми панелями.',
          configuration: '2 неподвижных стекла + 1 центральная раздвижная дверь', glassCount: 3, movingCount: 1, entryPosition: 'По центру' },
        { id: 'pair', title: 'Парный центральный вход · 4 стекла',
          intro: 'Две двери расходятся к краям и паркуются вдоль неподвижных боковых стекол.',
          configuration: '2 неподвижных стекла + 2 раздвижные двери', glassCount: 4, movingCount: 2, entryPosition: 'По центру' },
      ]),
    V('showers-niche-folding', 'Складные двери · книжка',
      'Дверное полотно разделено на связанные петлями части. Выберите заполнение всего проёма или сочетание с неподвижным добором.', 'shower-niche-swing',
      { application: 'Ниша', opening: 'Складное', geometry: 'Прямая между стенами', mounting: 'Складная система: опора к стене и межстворчатые петли' }, [
        { id: 'double', title: 'Двухсекционная книжка в нише',
          intro: 'Две подвижные секции складываются вместе у одной стороны проёма.',
          configuration: '1 складная дверь из 2 подвижных стекол', glassCount: 2, movingCount: 2, entryPosition: 'В проёме',
          note: 'Проверим положение сложенных секций, выступ ручки и свободный проход для выбранного механизма.' },
        { id: 'with-fixed', title: 'Книжка с неподвижным добором',
          intro: 'Добор закрывает часть ниши; соседний вход освобождает дверь из двух складывающихся секций.',
          configuration: '1 неподвижный добор + 2 складные секции', glassCount: 3, movingCount: 2, entryPosition: 'Рядом с добором',
          mounting: 'Складная система; опора к стене или добору по выбранной серии' },
      ]),
    L('showers-niche-pivot-sliding', 'Поворотно-раздвижная дверь в нише',
      'Комбинированный механизм соединяет поворот и сдвиг двери. Его траекторию выбирают под свободное место у входа.', 'shower-niche-sliding',
      { application: 'Ниша', opening: 'Поворотно-раздвижное', geometry: 'Прямая между стенами',
        configuration: 'Дверная система с комбинированным движением; секции по выбранному механизму',
        mounting: 'Специальная поворотно-раздвижная фурнитура', entryPosition: 'По выбранной системе',
        note: 'Количество секций и фактическую траекторию фиксируем по документации конкретной системы, затем проверяем проход.' }),
  ], 'Сначала выберите способ открывания, затем состав проёма.');

const corner = B('showers-corner', 'Угловые душевые · Г-образные',
  'Две стеклянные стороны замыкают угол помещения. Вход может находиться на одной стороне или на стыке сторон.', [
    V('showers-corner-door', 'Угловые распашные',
      'Сравните опору петель и количество неподвижных панелей. П-образные конструкции находятся в отдельной ветке.', 'shower-corner-swing',
      { application: 'Угловая душевая', opening: 'Распашное', geometry: 'Г-образная' }, [
        { id: 'two-sides', title: 'Дверь на стене и боковое стекло',
          intro: 'Одна сторона угла — распашная дверь у стены, другая — неподвижное боковое стекло.',
          mounting: 'Петли стена—стекло', hingeSupport: 'Стена—стекло',
          configuration: '1 дверь + 1 боковое неподвижное стекло', glassCount: 2, movingCount: 1, entryPosition: 'На одной стороне' },
        { id: 'glass-hinged', title: 'Дверь на боковом стекле',
          intro: 'Дверь навешена на неподвижную боковую панель в угловом узле, а закрывается к стене.',
          mounting: 'Угловые петли стекло—стекло', hingeSupport: 'Стекло—стекло',
          configuration: '1 боковое стекло + 1 навешенная на него дверь', glassCount: 2, movingCount: 1, entryPosition: 'У стены' },
        { id: 'fixed-wall-hinged', title: 'Дверь на стене, добор и боковина',
          intro: 'Добор уменьшает дверную часть фасада; боковая панель завершает угловое ограждение.',
          mounting: 'Петли стена—стекло; неподвижный угол из двух панелей', hingeSupport: 'Стена—стекло',
          configuration: '1 дверь + 1 фронтальный добор + 1 боковое стекло', glassCount: 3, movingCount: 1, entryPosition: 'У стены' },
        { id: 'fixed-glass-hinged', title: 'Дверь на доборе и боковое стекло',
          intro: 'Дверь крепится к фронтальному добору; соседняя неподвижная панель образует вторую сторону душевой.',
          mounting: 'Петли стекло—стекло в плоскости фасада', hingeSupport: 'Стекло—стекло',
          configuration: '1 фронтальный добор + 1 дверь + 1 боковое стекло', glassCount: 3, movingCount: 1, entryPosition: 'На фасаде' },
        { id: 'corner-pair', title: 'Парный распашной вход на углу',
          intro: 'Двери на соседних сторонах сходятся в углу; за каждой остаётся неподвижная панель.',
          mounting: 'Петли стекло—стекло на двух неподвижных панелях', hingeSupport: 'Стекло—стекло',
          configuration: '2 неподвижных стекла + 2 распашные двери на углу', glassCount: 4, movingCount: 2, entryPosition: 'На углу' },
      ]),
    V('showers-corner-sliding', 'Угловые раздвижные',
      'Двери движутся вдоль одной или двух сторон. Выберите односторонний проход либо встречный вход на углу.', 'shower-niche-sliding',
      { application: 'Угловая душевая', opening: 'Раздвижное', geometry: 'Г-образная', mounting: 'Угловая раздвижная система; направляющие по схеме' }, [
        { id: 'three-glass', title: 'Одна дверь · 3 стекла',
          intro: 'Дверь сдвигается вдоль фронтальной панели, а вторая сторона остаётся целиком неподвижной.',
          configuration: '1 дверь + 1 фронтальная панель + 1 боковое стекло', glassCount: 3, movingCount: 1, entryPosition: 'На одной стороне' },
        { id: 'corner-pair', title: 'Встречный угловой вход · 4 стекла',
          intro: 'Две двери расходятся от угла вдоль неподвижных стекол на соседних сторонах.',
          configuration: '2 неподвижных стекла + 2 раздвижные двери', glassCount: 4, movingCount: 2, entryPosition: 'На углу' },
        { id: 'center-single', title: 'Центральная дверь и боковина · 4 стекла',
          intro: 'Один вход между двумя фронтальными доборами дополнен неподвижной боковой стороной.',
          configuration: '1 дверь + 2 фронтальных добора + 1 боковое стекло', glassCount: 4, movingCount: 1, entryPosition: 'В центре одной стороны' },
      ]),
    L('showers-corner-folding', 'Угловая душевая с дверью-книжкой',
      'Одна сторона остаётся неподвижной, а дверь на соседней стороне складывается из двух связанных секций.', 'shower-corner-swing',
      { application: 'Угловая душевая', opening: 'Складное', geometry: 'Г-образная',
        configuration: '1 неподвижное боковое стекло + 2 складные секции', glassCount: 3, movingCount: 2,
        mounting: 'Складной механизм; опора двери по выбранной системе', entryPosition: 'На одной стороне',
        note: 'Проверим парковку складных секций относительно бокового стекла, смесителя и прохода.' }),
  ]);

const uShape = B('showers-u', 'П-образные душевые · три стороны',
  'Три стеклянные стороны ограждают душ у одной стены. Фронтальный состав выбирается отдельно от двух боковин.', [
    V('showers-u-swing', 'П-образные распашные',
      'Выберите дверь на весь фронт, дверь с добором либо центральный одиночный или парный вход.', 'shower-corner-swing',
      { application: 'П-образная душевая', opening: 'Распашное', geometry: 'П-образная', mounting: 'Петли стекло—стекло; стабилизация боковин по проекту', hingeSupport: 'Стекло—стекло' }, [
        { id: 'three-glass', title: 'Дверь и две боковины · 3 стекла',
          intro: 'Весь фронт занимает одна дверь, навешенная на боковую неподвижную панель.',
          configuration: '1 фронтальная дверь + 2 боковых стекла', glassCount: 3, movingCount: 1, entryPosition: 'На фронте' },
        { id: 'four-glass-single', title: 'Дверь с добором · 4 стекла',
          intro: 'Фронт разделён на дверь и неподвижный добор; две боковины замыкают остальные стороны.',
          configuration: '1 дверь + 1 фронтальный добор + 2 боковых стекла', glassCount: 4, movingCount: 1, entryPosition: 'Сбоку фасада' },
        { id: 'four-glass-pair', title: 'Парные двери · 4 стекла',
          intro: 'Две фронтальные двери сходятся в центре и опираются на боковые стекла.',
          configuration: '2 фронтальные двери + 2 боковых стекла', glassCount: 4, movingCount: 2, entryPosition: 'По центру фасада' },
        { id: 'five-glass', title: 'Дверь между доборами · 5 стекол',
          intro: 'Центральный вход ограничивают два фронтальных добора; за ними расположены боковые панели.',
          configuration: '1 дверь + 2 фронтальных добора + 2 боковых стекла', glassCount: 5, movingCount: 1, entryPosition: 'Между доборами' },
      ]),
    V('showers-u-sliding', 'П-образные раздвижные',
      'Двери перемещаются по фронту, а боковые стекла остаются неподвижными.', 'shower-niche-sliding',
      { application: 'П-образная душевая', opening: 'Раздвижное', geometry: 'П-образная', mounting: 'Фронтальная раздвижная система с опорой на неподвижное остекление' }, [
        { id: 'four-glass', title: 'Одна раздвижная дверь · 4 стекла',
          intro: 'Одна дверь заходит за фронтальную панель; по сторонам находятся две неподвижные боковины.',
          configuration: '1 дверь + 1 фронтальное стекло + 2 боковых стекла', glassCount: 4, movingCount: 1, entryPosition: 'Сбоку фасада' },
        { id: 'six-glass', title: 'Парный раздвижной вход · 6 стекол',
          intro: 'Две двери расходятся от центра фасада, оставляя неподвижными два фронтальных добора и боковины.',
          configuration: '2 двери + 2 фронтальных добора + 2 боковых стекла', glassCount: 6, movingCount: 2, entryPosition: 'По центру фасада' },
      ]),
    L('showers-u-open', 'П-образный экран с открытым проходом',
      'Три неподвижные плоскости формируют душевую зону; разрыв в остеклении оставлен для входа.', 'shower-fixed-screen',
      { application: 'Открытая душевая', opening: 'Без открывания', geometry: 'П-образная с открытым проходом',
        configuration: '3 неподвижных стекла с незакрываемым проходом', glassCount: 3,
        mounting: 'Стационарные соединения стекол; привязка к стене и основанию', entryPosition: 'В разрыве ограждения' }),
  ]);

const trapezoid = B('showers-trapezoid', 'Трапеция и скошенный вход',
  'Дверная плоскость развернута относительно стен. Полная трапеция имеет два боковых участка, полутрапеция — один.', [
    V('showers-trapezoid-full', 'Полная трапеция',
      'Вход на скошенном фронте соединяет две неподвижные боковые панели.', 'shower-corner-swing',
      { application: 'Трапециевидная душевая', opening: 'Распашное', geometry: 'Трапеция со скошенным фронтом', mounting: 'Угловые петли стекло—стекло; угол узлов по плану', hingeSupport: 'Стекло—стекло', entryPosition: 'На скошенном фронте' }, [
        { id: 'single', title: 'Трапеция с одной дверью',
          intro: 'Одна распашная дверь расположена между двумя боковыми неподвижными стеклами.',
          configuration: '1 дверь + 2 боковых неподвижных стекла', glassCount: 3, movingCount: 1 },
        { id: 'pair', title: 'Трапеция с парным входом',
          intro: 'Две створки сходятся на скошенном фронте и открываются от неподвижных боковых панелей.',
          configuration: '2 двери + 2 боковых неподвижных стекла', glassCount: 4, movingCount: 2 },
      ]),
    V('showers-trapezoid-half', 'Полутрапеция',
      'Асимметричная планировка: скошенная дверная часть соединяет стену с одним неподвижным боковым стеклом.', 'shower-corner-swing',
      { application: 'Душевая со скошенным входом', opening: 'Распашное', geometry: 'Полутрапеция', mounting: 'Угловая навеска; опоры и фактические углы по плану', entryPosition: 'На скошенной стороне' }, [
        { id: 'single', title: 'Полутрапеция с одной дверью',
          intro: 'Одиночная дверная створка замыкает скошенную сторону между стеной и боковой панелью.',
          configuration: '1 дверь + 1 боковое неподвижное стекло', glassCount: 2, movingCount: 1 },
        { id: 'pair', title: 'Полутрапеция с двумя дверями',
          intro: 'Скошенный вход разделён на две створки; одна его сторона примыкает к стене, другая — к стеклу.',
          configuration: '2 двери + 1 боковое неподвижное стекло', glassCount: 3, movingCount: 2,
          mounting: 'Комбинированные опоры стена—стекло и стекло—стекло' },
      ]),
  ]);

const tub = B('showers-tub', 'Стеклянные шторки на ванну',
  'Ограждения над бортом ванны. Стационарные панели, поворотные и складные секции дают разный доступ к чаше.', [
    V('showers-tub-fixed', 'Неподвижные экраны на ванну',
      'Стекло закрывает выбранные участки чаши, а проход к ней остаётся открытым.', 'shower-fixed-screen',
      { application: 'На ванну', opening: 'Без открывания', mounting: 'К стенам и в зоне борта ванны; опора по проекту' }, [
        { id: 'single', title: 'Один неподвижный экран на ванну',
          intro: 'Прямая панель у душевой стойки прикрывает часть длинного борта.',
          geometry: 'Прямая над бортом', configuration: '1 неподвижное стекло', glassCount: 1, entryPosition: 'У свободного края экрана' },
        { id: 'pair', title: 'Два экрана с проходом между ними',
          intro: 'Панели у противоположных краёв борта оставляют доступ к ванне в середине.',
          geometry: 'Две прямые плоскости вдоль борта', configuration: '2 неподвижных стекла с центральным проходом', glassCount: 2, entryPosition: 'По центру' },
        { id: 'corner', title: 'Экран с закрытием торца ванны',
          intro: 'Длинный борт и открытый торец защищены двумя сопряжёнными неподвижными панелями.',
          geometry: 'Г-образная над бортом', configuration: '1 продольное стекло + 1 торцевое стекло', glassCount: 2, entryPosition: 'У свободного края' },
      ]),
    V('showers-tub-moving', 'Шторки с подвижными секциями',
      'Выберите поворот, складывание или сдвиг. Положение смесителя и форма борта влияют на доступное движение.', 'shower-niche-swing',
      { application: 'На ванну', geometry: 'Прямая над бортом' }, [
        { id: 'pivot', title: 'Односекционная поворотная шторка',
          intro: 'Один экран поворачивается у стены, освобождая доступ к чаше ванны.',
          opening: 'Поворотное', mounting: 'Поворотные петли стена—стекло', hingeSupport: 'Стена—стекло',
          configuration: '1 подвижное стекло', glassCount: 1, movingCount: 1, entryPosition: 'Со стороны борта' },
        { id: 'fixed-pivot', title: 'Неподвижный экран и поворотная секция',
          intro: 'Основная панель остаётся на месте, а крайняя секция поворачивается для входа в ванну.',
          opening: 'Поворотное', mounting: 'Петли стекло—стекло на неподвижном экране', hingeSupport: 'Стекло—стекло',
          configuration: '1 неподвижное стекло + 1 поворотная секция', glassCount: 2, movingCount: 1, entryPosition: 'У поворотной секции' },
        { id: 'folding', title: 'Складная шторка-книжка на ванну',
          intro: 'Две связанные секции складываются к стене и открывают большую часть защищаемого борта.',
          opening: 'Складное', mounting: 'Складные петли и опора к стене',
          configuration: '2 подвижные складные секции', glassCount: 2, movingCount: 2, entryPosition: 'Вдоль борта' },
        { id: 'sliding', title: 'Раздвижная шторка на ванну',
          intro: 'Подвижная секция проходит вдоль неподвижной панели без распахивания над ванной комнатой.',
          solutionId: 'shower-niche-sliding',
          opening: 'Раздвижное', mounting: 'Раздвижная система для установки над ванной',
          configuration: '1 неподвижная панель + 1 раздвижная секция', glassCount: 2, movingCount: 1, entryPosition: 'Сбоку' },
      ]),
  ]);

const custom = V('showers-custom', 'Душевые со сложной геометрией',
  'Скос потолка, выступ или криволинейная поверхность меняют контур стекла. Здесь показаны три разные проектные задачи.', 'shower-fixed-screen',
  { application: 'Индивидуальная душевая', mounting: 'По геометрии основания и выбранной системе' }, [
    { id: 'mansard', title: 'Ограждение под скосом потолка',
      intro: 'Неподвижное стекло повторяет скос, а дверь располагается под более высокой частью потолка.',
      solutionId: 'shower-niche-swing',
      geometry: 'Прямой фасад со скошенным верхом', opening: 'Распашное',
      configuration: 'Скошенная неподвижная панель + дверная часть',
      mounting: 'Петли и опоры по положению дверной части', entryPosition: 'Под высокой частью потолка',
      note: 'Нужны высоты в точках, линия скоса и свободная траектория двери; контур согласуем по замеру.' },
    { id: 'cutout', title: 'Экран с обходом выступа или скамьи',
      intro: 'Контур стационарной панели огибает существующий выступ, подиум или встроенную скамью.',
      geometry: 'Плоское стекло с индивидуальным контуром', opening: 'Без открывания',
      configuration: 'Стационарный экран с вырезом по препятствию', entryPosition: 'У свободного края',
      note: 'Для выреза нужны размеры и положение препятствия; допустимость формы проверяем до изготовления.' },
    { id: 'curved', title: 'Радиусный открытый экран',
      intro: 'Гнутая неподвижная панель ограждает душ плавной дугой и сохраняет открытый вход.',
      geometry: 'Криволинейная, радиусная', opening: 'Без открывания',
      configuration: 'Гнутое неподвижное стекло с открытым проходом', entryPosition: 'У края дуги',
      note: 'Радиус, высоту, опоры и возможность изготовления согласуем по плану и технологическим ограничениям.' },
  ]);

const bath = B('showers-bath', 'Остекление бани, сауны и хаммама',
  'Самостоятельное направление для помещений с особым режимом. Температура, влажность и назначение зоны определяют допустимую систему.', [
    V('showers-bath-partition', 'Перегородки для бани',
      'Неподвижное разделение зон или остеклённая перегородка с дверью между боковыми панелями.', 'bath-glazing',
      { application: 'Баня', geometry: 'Прямая перегородка', mounting: 'Система крепления для согласованного режима помещения' }, [
        { id: 'fixed', title: 'Стационарная перегородка для бани',
          intro: 'Неподвижное остекление отделяет выбранные зоны без встроенного дверного проёма.',
          opening: 'Без открывания', configuration: 'Неподвижные стеклянные панели без двери', entryPosition: 'Вне перегородки' },
        { id: 'with-door', title: 'Дверь между боковыми панелями в бане',
          intro: 'Дверь размещена между двумя участками неподвижного остекления общей перегородки.',
          opening: 'Распашное — по режиму помещения', configuration: 'Дверь + неподвижные панели с двух сторон', entryPosition: 'Между панелями',
          mounting: 'Дверная система и опоры остекления по условиям зоны' },
      ]),
    V('showers-bath-entry', 'Дверные зоны бани',
      'Отдельная дверь в готовом проёме или вход с одним боковым стеклом.', 'bath-glazing',
      { application: 'Баня', opening: 'Распашное — по режиму помещения', geometry: 'Прямой дверной проём', mounting: 'Дверная система для согласованного режима помещения' }, [
        { id: 'door', title: 'Стеклянная дверь в проёме бани',
          intro: 'Дверной элемент устанавливается в готовый проём без бокового остекления.',
          configuration: 'Одна дверь без боковых стеклянных панелей', entryPosition: 'В существующем проёме' },
        { id: 'glazed', title: 'Дверь бани с одним боковым стеклом',
          intro: 'Неподвижное боковое полотно дополняет вход и закрывает оставшуюся часть проёма.',
          configuration: 'Одна дверь + одно боковое неподвижное стекло', entryPosition: 'Рядом с боковым стеклом' },
      ]),
  ], 'Выберите состав. В заявке укажите зону и температурно-влажностный режим.');

function refineShowerDetails(node) {
  if (node.children) return { ...node, children: node.children.map(refineShowerDetails) };
  let choices;
  if (node.id === 'showers-niche-folding-with-fixed') {
    choices = [
      { id: 'wall-hinged', title: 'Книжка на стене с неподвижным добором',
        intro: 'Две складные секции опираются на стену; противоположную часть проёма занимает неподвижный добор.',
        mounting: 'Опорные петли стена—стекло и межстворчатые складные петли', hingeSupport: 'Стена—стекло',
        configuration: '2 складные секции на стене + 1 неподвижный добор',
        note: 'Проверим парковку книжки у стены и примыкание её свободного края к неподвижному добору.' },
      { id: 'glass-hinged', title: 'Книжка на неподвижном доборе',
        intro: 'Складная дверь опирается на закреплённый добор; секции складываются у стеклянной опоры.',
        mounting: 'Опорные петли стекло—стекло и межстворчатые складные петли', hingeSupport: 'Стекло—стекло',
        configuration: '1 неподвижный опорный добор + 2 навешенные складные секции',
        note: 'Опора на добор и его стабилизация проверяются вместе с документацией конкретной складной системы.' },
    ];
  } else if (node.id === 'showers-custom-cutout') {
    choices = [
      { id: 'wall-projection', title: 'Душевой экран с обходом выступа стены',
        intro: 'Индивидуальный вырез повторяет выступ стены или инсталляционный короб рядом с душевой зоной.',
        geometry: 'Плоское стекло с вырезом по выступу стены', configuration: 'Неподвижный экран с обходом стенового выступа',
        mounting: 'К несущим участкам стены и основанию; узлы по месту',
        note: 'Нужны контур, глубина и высоты выступа; размеры выреза согласуются до изготовления.' },
      { id: 'bench', title: 'Душевой экран с обходом скамьи',
        intro: 'Нижний контур панели учитывает встроенную скамью или подиум внутри душевой.',
        geometry: 'Плоское стекло с вырезом в нижней части', configuration: 'Неподвижный экран с обходом скамьи или подиума',
        mounting: 'К стене и согласованным опорным участкам основания',
        note: 'Проверим высоту и глубину скамьи, примыкания и возможность выполнения выреза в выбранном стекле.' },
    ];
  }
  if (!choices) return node;
  const { title, note, ...inherited } = node.preset;
  return B(node.id, node.title, node.intro,
    choices.map(({ id, title: name, intro, ...preset }) =>
      L(`${node.id}-${id}`, name, intro, node.solutionId, { ...inherited, ...preset })),
    node.id === 'showers-custom-cutout' ? 'Выберите, какой элемент требуется обойти.' : 'Выберите опору складной двери.');
}

function completeShowerPresets(node) {
  if (node.children) { node.children.forEach(completeShowerPresets); return node; }
  const p=node.preset;
  if (!p) return node;
  if (/Без открывания|Без дверей/.test(p.opening)) p.movingCount=0;
  if (Number.isInteger(p.glassCount)&&Number.isInteger(p.movingCount)) p.fixedCount=p.glassCount-p.movingCount;
  if (/Складное/.test(p.opening)) {
    p.specialMechanism='folding';
    p.doorGroupCount??=p.movingCount/2;
    p.hingeSupport??='Стена—стекло';
    p.hingeGeometry??='Опорный узел и межстворчатые складные шарниры';
  } else p.doorGroupCount??=p.movingCount;
  if (node.id.startsWith('showers-niche-') && p.hingeSupport?.includes('Стекло—стекло')) p.hingeGeometry??='В одной плоскости';
  const hinges={
    'showers-corner-door-glass-hinged':'Под углом 90°',
    'showers-corner-door-fixed-glass-hinged':'В одной плоскости',
    'showers-corner-door-corner-pair':'В одной плоскости',
    'showers-u-swing-three-glass':'Под углом 90°',
    'showers-u-swing-four-glass-single':'В одной плоскости',
    'showers-u-swing-four-glass-pair':'Под углом 90°',
    'showers-u-swing-five-glass':'В одной плоскости',
    'showers-tub-moving-fixed-pivot':'В одной плоскости',
  };
  if (hinges[node.id]) p.hingeGeometry=hinges[node.id];
  if (p.hingeSupport==='Стена—стекло') p.hingeGeometry??='Навеска к стене';
  const fixedCorners=new Set(['showers-open-return','showers-corner-door-fixed-wall-hinged','showers-corner-door-center-between','showers-corner-door-front-pair-one-fixed','showers-corner-door-front-pair-between','showers-corner-sliding-three-glass','showers-corner-sliding-center-single','showers-corner-sliding-front-pair','showers-corner-folding-front-fixed','showers-u-swing-four-glass-single','showers-u-swing-five-glass','showers-u-sliding-four-glass','showers-u-sliding-six-glass','showers-tub-fixed-corner']);
  if(fixedCorners.has(node.id))p.fixedConnections=[90];
  return node;
}

const baseShowerTree=refineShowerDetails(B('showers', 'Душевые, шторки на ванну и остекление бань',
  'Начните с неподвижных экранов, раздвижных душевых или нужной планировки. В раздвижных сначала выбирается форма, затем состав стёкол и вход. Шторки на ванну и остекление бань выделены по месту применения.',
  [open, niche, corner, uShape, trapezoid, tub, custom, bath],
  'Выберите планировку или сценарий. Прозрачное стекло во всех моделях — CrystalVision.'));
const pathsById=root=>{
  const paths=new Map();
  const walk=(n,parent='/catalog')=>{const p=parent+'/'+n.id;paths.set(n.id,p);n.children?.forEach(c=>walk(c,p));};
  walk(root);return paths;
};
const oldShowerPaths=pathsById(baseShowerTree);
const expanded=expandOtherShowers(expandNicheCornerShowers(baseShowerTree));
// Choose mechanisms first on the bathtub landing, with old deep links preserved.
const bathtub=expanded.children.find(n=>n.id==='showers-tub');
const moving=bathtub.children.find(n=>n.id==='showers-tub-moving');
const tubSwing=bathtub.children.find(n=>n.id==='showers-tub-swing-extended');
const tubFold=bathtub.children.find(n=>n.id==='showers-tub-folding-extended');
const tubSlide=bathtub.children.find(n=>n.id==='showers-tub-sliding-extended');
tubSwing.title='Распашные и поворотные шторки';
tubSwing.intro='Одна поворотная секция, створка рядом с экраном или парные двери. Выберите число неподвижных панелей и наличие торцевого стекла.';
tubFold.title='Складные шторки · книжка';
tubFold.intro='Две связанные секции складываются вместе. Выберите одну книжку, две встречные или книжку с неподвижным торцом.';
tubSlide.title='Раздвижные шторки на ванну';
tubSlide.intro='Двери перемещаются вдоль неподвижных панелей. Вход расположен сбоку или по центру длинного борта.';
for(const n of moving.children) {
  if(n.id.endsWith('-folding'))tubFold.children.unshift(n);
  else if(n.id.endsWith('-sliding'))tubSlide.children.unshift(n);
  else tubSwing.children.unshift(n);
}
bathtub.children=bathtub.children.filter(n=>n!==moving);
const complex=expanded.children.find(n=>n.id==='showers-custom');
const radius=expanded.children.find(n=>n.id==='showers-radius');
const curvedScreen=complex.children.find(n=>n.id==='showers-custom-curved');
complex.children=complex.children.filter(n=>n!==curvedScreen);
radius.children.push(curvedScreen);
// Preserve every URL in the published expanded catalogue before regrouping.
const publishedShowerPaths=pathsById(expanded);
const fixedScreens=expanded.children.find(n=>n.id==='showers-open');
const uEnclosures=expanded.children.find(n=>n.id==='showers-u');
const uScreen=uEnclosures.children.find(n=>n.id==='showers-u-open');
uEnclosures.children=uEnclosures.children.filter(n=>n!==uScreen);
uScreen.preset.opening='Без дверей';
uScreen.preset.application='Walk-in — душевая без дверей';
fixedScreens.children.push(uScreen);

const slidingShapes=[
  ['showers-niche','showers-niche-sliding','В нише · прямые раздвижные'],
  ['showers-corner','showers-corner-sliding','Угловые · Г-образные раздвижные'],
  ['showers-u','showers-u-sliding','П-образные раздвижные · три стороны'],
].map(([familyId,branchId,title])=>{
  const family=expanded.children.find(n=>n.id===familyId);
  const branch=family.children.find(n=>n.id===branchId);
  family.children=family.children.filter(n=>n!==branch);
  branch.title=title;
  return branch;
});
expanded.children.splice(1,0,B('showers-sliding','Раздвижные душевые',
  'Двери сдвигаются вдоль неподвижного остекления. Сначала выберите форму: прямая в нише, угловая или П-образная. Внутри — варианты числа стёкол и расположения входа.',
  slidingShapes,'Выберите форму раздвижной душевой.'));
const uSwing=uEnclosures.children.find(n=>n.id==='showers-u-swing');
uEnclosures.children=uSwing.children;
uEnclosures.title='П-образные распашные душевые';
uEnclosures.intro='Две неподвижные боковины и распашной вход на фронте. Выберите одну или две двери и нужное число передних доборов.';
expanded.children.find(n=>n.id==='showers-niche').intro='Распашные и складные двери между стенами. Выберите механизм, затем число дверей, доборов и опору петель.';
expanded.children.find(n=>n.id==='showers-corner').intro='Распашные и складные угловые душевые. Выберите состав двух стеклянных сторон, положение входа и опору двери.';
export const showersTree=completeShowerPresets(expanded);
const currentShowerPaths=pathsById(showersTree);
const movedShowerPaths=Object.fromEntries([...oldShowerPaths,...publishedShowerPaths].filter(([id,p])=>currentShowerPaths.has(id)&&currentShowerPaths.get(id)!==p).map(([id,p])=>[p,currentShowerPaths.get(id)]));

// Explicit old-path · canonical-path aliases for the application router.
// Existing niche, open and bath URLs stay unchanged. These moves separate the
// U-shaped family and merge the duplicated open-corner family into walk-in.
export const showersPathAliases = {
  ...showerOtherPathAliases,...movedShowerPaths,
  '/catalog/showers/showers-u/showers-u-swing': '/catalog/showers/showers-u',
  '/catalog/showers/showers-tub/showers-tub-moving': '/catalog/showers/showers-tub',
  '/catalog/showers/showers-niche/showers-niche-pivot-sliding': '/catalog/showers/showers-niche',
  '/catalog/showers/showers-corner/showers-corner-door/showers-corner-door-three-sides':
    '/catalog/showers/showers-u/showers-u-swing-three-glass',
  '/catalog/showers/showers-corner/showers-corner-open':
    '/catalog/showers/showers-open',
  '/catalog/showers/showers-corner/showers-corner-open/showers-corner-open-return':
    '/catalog/showers/showers-open/showers-open-return',
  '/catalog/showers/showers-corner/showers-corner-open/showers-corner-open-wrap':
    '/catalog/showers/showers-open/showers-u-open',
};
