import {editorialOpenNiche} from './shower-editorial-open-niche.mjs?v=blue-actions-1';
import {editorialCornerRadius} from './shower-editorial-corner-radius.mjs?v=blue-actions-1';
import {editorialTubCustomBath} from './shower-editorial-tub-custom-bath.mjs?v=blue-actions-1';
import {straightScreenGlassCopy,straightScreenFinishCopy,materialChoiceEditorial,finishChoiceEditorial,surfaceChoiceEditorial} from './straight-screen-content.mjs?v=blue-actions-1';
import {glassVariantsFor,finishesFor} from './shower-variants.mjs?v=blue-actions-1';
import {nodesByPath} from './catalog-tree.mjs?v=blue-actions-1';

const rootCopy={
 intro:'Душевое остекление выбирают по способу входа и устройству помещения. Неподвижные экраны оставляют открытый проход, распашные створки требуют места перед дверью, раздвижные перемещаются вдоль ограждения, а складные собираются у опоры. Форма контура и механизм открывания — разные параметры: прямой фасад, угол или П-образная конструкция могут решать разные задачи в зависимости от расположения двери.',
 space:'Начните с планировки. Для готовой ниши нужно сопоставить проём с положением смесителя и мебелью перед входом. В углу помещения важны обе стороны и свободная зона у двери. У ванны опорой становится борт: его ширина, профиль и жёсткость влияют на выбор шторки. Остекление сауны и хаммама вынесено отдельно, поскольку температура, влажность и устройство примыканий требуют своего проектирования.',
 planning:'Внутри направления сначала показаны группы, затем конкретные составы стёкол. В карточке решения можно рассмотреть материал, выбрать отделку креплений и сохранить предварительные размеры. Для сложной геометрии приложите план с расположением стен, борта ванны, скатов и выступов. Размер помещения, размер будущего стекла и ширина свободного прохода не равны друг другу: монтажные зазоры и положение креплений определяют при подготовке чертежей.',
 comparison:'Если главное — отсутствие подвижных деталей, сравнивайте неподвижные экраны между собой. Если нужен закрывающийся вход, сначала выбирайте механизм, а затем подходящий контур. Цвет стекла помогает согласовать душевую с интерьером, но не заменяет проверку траектории двери, отвода воды и доступа для уборки. Все направления сайта остаются доступны в общем меню, а выбранное исполнение сохраняется в разделе «Мой проект».',
 faq:[{question:'Чем отличается раздел от конечной карточки?',answer:'Раздел помогает сравнить схемы. Конечная карточка описывает один состав конструкции и позволяет выбрать материал, отделку и размеры.'},{question:'Можно ли сразу перейти к определённому стеклу?',answer:'Используйте подбор по виду и цвету стекла. Внутри каждой карточки отображаются материалы, предусмотренные для этой группы; специальные конструкции могут иметь более узкий выбор.'}]
};
export const showerEditorial=Object.freeze({showers:Object.freeze(rootCopy),...editorialOpenNiche,...editorialCornerRadius,...editorialTubCustomBath});
export function showerEditorialFor(node){const item=showerEditorial[node.id];if(!item)throw new Error('Missing authored shower content: '+node.id);return item;}
const neutral=text=>String(text||'').replace(/прямому экрану/gi,'остеклению').replace(/прямого экрана/gi,'остекления').replace(/прямым экраном/gi,'остеклением').replace(/прямом экране/gi,'остеклении').replace(/прямой экран/gi,'остекление').replace(/душевому экрану/gi,'остеклению').replace(/душевого экрана/gi,'остекления');
function materialApplication(node,glass){
 const p=node.preset||{},moving=Number(p.movingCount)>0,fold=/fold|склад|книж/i.test(node.path+' '+p.opening),sliding=/sliding|раздвиж/i.test(node.path+' '+p.opening),hot=/sauna|hammam|саун|хаммам|парн/i.test(node.path+' '+p.environment),curved=/showers-radius/.test(node.path);
 if(hot)return 'В горячем помещении внешний вид стекла оценивают вместе с температурным режимом и устройством примыканий. Подходящий безопасный состав, обработку и допустимость выбранной поверхности подтверждают для сауны или хаммама отдельно. Отделка металла сама по себе не определяет пригодность крепления для таких условий.';
 if(curved)return 'На криволинейной поверхности отражения и оттенок меняются при перемещении наблюдателя. Плоский образец помогает сравнить цвет, но не воспроизводит оптику гнутого стекла. Радиус, состав и обработку согласуют вместе; выбранный материал не заменяет проверку возможности изготовления конкретной дуги.';
 if(glass.type==='partial-matte')return moving?'Положение матовых полей согласуют отдельно для каждой неподвижной и подвижной секции. Рисунок может совпадать при закрытой двери и расходиться при открывании; заранее выберите положение, в котором композиция должна читаться целиком. Учитывайте также ручку, межстекольные зазоры и свободные кромки.':'Матовый рисунок можно связать с высотой видимой зоны и соседней отделкой. На стыке неподвижных панелей важно продолжение полос или границ полей. Развёртка всех стёкол позволяет проверить рисунок до изготовления, сохранив нужные прозрачные участки.';
 if(['fluted','patterned'].includes(glass.type))return fold?'На складных полотнах рельеф повторяется несколько раз. При закрывании важны одинаковое направление фактуры и соотношение её ритма с вертикальными стыками; при складывании поверхности оказываются рядом. Ориентацию рельефа и возможность установки уплотнений проверяют вместе с механизмом.':sliding?'В раздвижной системе часть полотен перекрывает соседнее стекло. В зоне наложения рельеф и оттенок воспринимаются иначе, чем на одиночном листе. Оцените направление рисунка и доступ к обращённым друг к другу поверхностям для ухода.':'Рельефное стекло следует рассматривать с обеих сторон: поверхность и изображение за ней воспринимаются по-разному. Направление рифления или узора согласуют на всех секциях, особенно возле поворота ограждения. Совместимость обработки с выбранной толщиной и креплениями проверяют до запуска в производство.';
 if(['satin','sandblasted'].includes(glass.type))return moving?'Матовая поверхность смягчает вид за стеклом, но не превращает примыкание двери в герметичную стену. Видимость зависит от освещения и расстояния до человека. Сторону обработки, способ ухода и положение ручки согласуют на образце и на схеме открывания.':'Матовая плоскость делает границу зоны заметнее. При нескольких неподвижных секциях полезно оценить не только цвет одного образца, но и общий объём ограждения. Матирование влияет на видимость, а защита от брызг определяется геометрией, открытым проходом и направлением воды.';
 if(sliding)return 'В местах перекрытия раздвижных полотен свет проходит через несколько слоёв стекла. Поэтому прозрачность и насыщенность оттенка могут отличаться от открытой части фасада. Сравнивайте образцы при освещении ванной и проверяйте доступ к зонам нахлёста для уборки.';
 if(fold)return 'При складывании несколько полотен оказываются рядом, а отражения и тон становятся заметнее. В закрытом положении композицию задают отдельные вертикальные стыки. Просмотрите оба положения, чтобы понять, как материал выглядит при повседневном использовании и как освобождается вход.';
 return moving?'Через прозрачное или тонированное стекло остаются видны фон и отдельные крепления. На подвижной створке впечатление меняется при повороте к свету. Сопоставляйте материал с отделкой помещения и с положением двери, которым будете пользоваться чаще всего.':'На неподвижном остеклении фон остаётся частью композиции. Для выбора оттенка полезно приложить образец к реальной плитке, а затем посмотреть на просвет. Тонировка меняет цветовую подачу, но не равнозначна матированию и не гарантирует приватности.';
}
function hardwareApplication(node){
 const p=node.preset||{},hot=/sauna|hammam/.test(node.path);
 if(hot)return 'Для горячего помещения подбирают рассчитанные на условия эксплуатации крепления и примыкания. '+(Number(p.movingCount)>0?'Для двери отдельно проверяют петли, уплотнения и ручку. ':'У неподвижного экрана нет дверной ручки и петель. ')+ ' Обычный душевой комплект не переносится в сауну или хаммам автоматически. Сначала подтверждают систему и материалы контактных деталей, затем доступные отделки её элементов.';
 if(Number(p.movingCount)===0)return 'В неподвижной конструкции отделку оценивают на креплениях и элементах стабилизации. Петли и дверная ручка здесь не нужны. Наличие креплений в выбранном цвете проверяют для фактической схемы опирания, толщины стекла и основания.';
 if(/sliding|раздвиж/i.test(node.path+' '+p.opening))return 'В раздвижном решении отделку согласуют для направляющей, кареток или роликов, ручек и неподвижных креплений. Выбор одного цвета не означает, что все элементы разных систем взаимозаменяемы. Сначала подтверждают совместимый механизм для выбранного количества створок.';
 if(/monohinge|монопетл/i.test(node.path+' '+p.specialMechanism))return 'В решении с монопетлёй полотно работает на профильном поворотном узле. Отделку выбирают для этой системы и ручки'+(Number(p.fixedCount)>0?', а также для креплений неподвижного стекла':'')+'. Отдельные стандартные петли не заменяют согласованный поворотный механизм. Совместимость узла, стекла и основания проверяют до изготовления.';
 return 'В конструкции с подвижными полотнами отделка должна согласовываться на петлях и ручках'+(Number(p.fixedCount)>0?', а также на креплениях неподвижных секций':'')+'. Опора петли — стена, добор или соседняя панель — определяет её тип. Цвет выбирают после проверки совместимости всей системы; он не заменяет расчёт размеров и нагрузки.';
}
export function showerContent(node,glass,finish,{base=false,stage=base?'base':'finish',glassType=null}={}){
 const e=showerEditorialFor(node),g=straightScreenGlassCopy[glass.id],f=straightScreenFinishCopy[finish.id];
 if(!g||!f)throw new Error('Unknown shower material selection');
 const combination=neutral(g.focus+' '+f.pairings[g.tone]);
 const suffix=stage==='type'?glassType?.label||glass.type:stage==='glass'?glass.label:glass.label+' · '+finish.label;
 const productTitle=['showers-bath-sauna-corner-two','showers-bath-sauna-corner-three'].includes(node.id)?node.title+' для сауны':node.title;
 const h1=base?productTitle:productTitle+' — '+suffix;
 const materialDetail=materialChoiceEditorial[glass.id],surface=surfaceChoiceEditorial[materialDetail.type];
 const glassText=neutral(g.text),finishText=neutral(finishChoiceEditorial[finish.id].split(/(?<=[.!?])\s/).slice(0,3).join(' ')),lead=base?e.intro:neutral(g.summary)+' '+(stage==='finish'?'Отделка креплений — '+finish.label.toLocaleLowerCase('ru')+'. ':'')+e.intro;
 const description=base?productTitle+'. '+e.space.split(/(?<=[.!?])\s/)[0]:productTitle+': '+suffix+'. '+neutral(g.summary);
 const parent=nodesByPath.get(node.parentPath);
 const result={title:h1+' | VIP Glass',description,h1,lead,sectionHeading:glass.label+' · '+finish.label,paragraphs:[base?e.intro:glassText,finishText,combination],glassText,finishText,combinationText:combination,tags:[node.title,g.tag,finish.label],article:{heading:base?'Как выбрать это решение':node.title+': '+glass.label.toLocaleLowerCase('ru')+' и '+finish.label.toLocaleLowerCase('ru'),intro:e.intro,sections:[
  {id:'space',title:'Как конструкция работает в помещении',paragraphs:[e.space]},
  {id:'glass',title:base?'Материал и поверхность':glass.label,paragraphs:base?['Для этой схемы предусмотрено '+glassVariantsFor(node).length+' вариантов стекла. Прозрачность, тонировка и фактура отвечают за разные свойства внешнего вида: сравните крупные образцы и переходите к конкретному сочетанию с отделкой креплений.',materialApplication(node,glass)]:[glassText,neutral(materialDetail.detail),materialApplication(node,glass),neutral(materialDetail.scenario)]},
  {id:'finish',title:base?'Крепления и их отделка':finish.label+' в этой конструкции',paragraphs:base?[hardwareApplication(node),'В разделе «Продукция» можно сравнить '+finishesFor(node).length+' пожеланий к отделке. Доступность полного комплекта в одном цвете подтверждают после выбора системы.']:[finishText,hardwareApplication(node),combination]},
  {id:'care',title:'Доступ к стеклу и уход',paragraphs:[neutral(surface.care)]},
  {id:'planning',title:'Что подготовить перед замером',paragraphs:[e.planning]},
  {id:'comparison',title:'С чем сравнить перед выбором',paragraphs:[e.comparison]}
 ],faq:e.faq,related:[{label:'Материал: '+glass.label,path:glass.materialPath},...(parent?[{label:parent.title,path:parent.path}]:[])]}};
 return expandSelectionStage(result,node,glass,finish,{stage,glassType});
}
export function showerBranchArticle(node,esc){
 const e=showerEditorialFor(node);
 return `<article class="shower-category-story straight-story straight-story-details" data-shower-editorial="${esc(node.id)}"><span class="eyebrow">ВЫБОР КОНСТРУКЦИИ</span><h2>${esc(node.title)}: что учесть</h2><p>${esc(e.intro)}</p><h3>Планировка и пространство</h3><p>${esc(e.space)}</p><h3>Подготовка проекта</h3><p>${esc(e.planning)}</p><h3>Сравнение вариантов</h3><p>${esc(e.comparison)}</p>${e.faq.map(q=>`<details><summary>${esc(q.question)}</summary><p>${esc(q.answer)}</p></details>`).join('')}</article>`;
}

/** Type and glass landing pages answer different selection questions from the final pair. */
export function expandSelectionStage(content,node,glass,finish,{stage,glassType}={}) {
 if(!['type','glass'].includes(stage))return content;
 const article={...content.article,sections:content.article.sections.map(s=>({...s,paragraphs:[...s.paragraphs]}))};
 if(stage==='type'){
  const choices=glassVariantsFor(node).filter(g=>g.type===glass.type);
  article.heading=node.title+': '+(glassType?.label||glass.label)+' — сравнение поверхностей и оттенков';
  article.intro='Здесь выбирают материал внутри одного вида стекла для решения «'+node.title+'». Варианты этой группы: '+choices.map(g=>g.label.toLocaleLowerCase('ru')).join(', ')+'. После выбора поверхности можно сравнить её с разными отделками креплений.';
  const section=article.sections.find(s=>s.id==='glass')||article.sections[0];
  section.title='Как различаются варианты этой группы';
  section.paragraphs=[...choices.map(g=>neutral(straightScreenGlassCopy[g.id].summary)),materialApplication(node,glass)];
  const fin=article.sections.find(s=>s.id==='finish');
  if(fin)fin.paragraphs=[hardwareApplication(node),'Цвет креплений выбирается на следующем шаге. Для осмысленного сравнения сначала сохраните один оттенок металла, например хром, а затем меняйте только стекло. Так различие поверхности не смешивается с эффектом новой отделки.'];
 }else{
  article.heading=node.title+': '+glass.label+' — выбор цвета креплений';
  article.intro='Материал для этой страницы уже определён: '+glass.label.toLocaleLowerCase('ru')+'. Здесь сравнивают отделки в одной геометрии «'+node.title+'». Переход к конкретному цвету открывает самостоятельное исполнение и сохраняет положение на странице.';
  const fin=article.sections.find(s=>s.id==='finish')||article.sections.at(-1);
  fin.title='Как металл сочетается с выбранным стеклом';
  fin.paragraphs=[hardwareApplication(node),...['chrome','satin','gunmetal','black','white','gold','brushed-gold','antique-bronze'].map(id=>straightScreenFinishCopy[id].name+': '+neutral(straightScreenFinishCopy[id].pairings[straightScreenGlassCopy[glass.id].tone]))];
 }
 return {...content,article};
}
