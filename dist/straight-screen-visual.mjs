/**
 * ONE fixed Walk-in screen. All 168 images share one camera, one room plate and
 * one screen geometry. Only the pane material and its three mounting elements
 * change. This renderer is the source of the pre-rendered catalogue images.
 * The room, tap, shower head, window and drain are never recoloured.
 */
import {showerGlassVariants, showerHardwareColors} from './shower-variants.mjs?v=blue-actions-1';

const glassById = new Map(showerGlassVariants.map(item => [item.id,item]));
const finishById = new Map(showerHardwareColors.map(item => [item.id,item]));
const resolve = (value,map,fallback) => map.get(typeof value === 'string' ? value : value?.id) || map.get(fallback);
export const straightVisualSize = 1024;
export const straightScreenGeometry = Object.freeze({viewBox:'0 0 1254 1254',pane:'225,137 778,44 778,1095 225,997'});

export function straightVisual(glass,finish) {
  const g=resolve(glass,glassById,'clear-crystalvision');
  const f=resolve(finish,finishById,'chrome');
  return {src:`/assets/straight-screen/${g.id}--${f.id}.webp`,
    alt:`Прямая стационарная перегородка Walk-in: ${g.label}; фурнитура — ${f.label}.`,
    width:straightVisualSize,height:straightVisualSize};
}

// Optical parameters describe the material alone, not a whole-image filter.
const optical = {
  clear:{tint:'#e9f0f0',opacity:0.023,edge:'#879293'},
  bronze:{tint:'#745033',opacity:0.33,edge:'#6f5745'},
  graphite:{tint:'#3e4852',opacity:0.37,edge:'#4c535a'},
  dark:{tint:'#252b33',opacity:0.64,edge:'#343c44'},
  gold:{tint:'#a87b22',opacity:0.29,edge:'#9f8547'},
};
const metals = {
  chrome:['#404649','#f5f6f4','#9ca3a4','#eef1ee','#5d6567'],
  satin:['#747a7a','#c5c9c6','#a4aaa7','#d7dad5','#818786'],
  gunmetal:['#20292f','#69757c','#424e55','#859096','#2b353d'],
  black:['#101315','#34393a','#1b2022','#44494a','#101416'],
  white:['#a7a79f','#fffef6','#d8d9d0','#fffef7','#b8bab1'],
  gold:['#765219','#f2d491','#b08a42','#ffe6a6','#856129'],
  'brushed-gold':['#7c6235','#d9c18e','#b89e68','#e2cca1','#927b4d'],
  'antique-bronze':['#423427','#9c805c','#6f573e','#baa07a','#50402d'],
};
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const n = x => Number(x.toFixed(2));
const point = (u,v) => [225+553*u,137-93*u+(860+191*u)*v];
const pathFrom = points => points.map(([x,y],i)=>`${i?'L':'M'}${n(x)} ${n(y)}`).join(' ')+'Z';
// Map a material pattern from a rectangular glass sample into the photograph's
// fixed plane. Thus horizontal motif rows follow the screen's perspective.
const patternPoint = ([x,y]) => point((x-225)/553,(y-44)/1051);
function patternPath(d) {
  const tokens=d.match(/[MLQZ]|-?(?:\d*\.)?\d+/g);
  const projected=[];
  for(let i=0;i<tokens.length;) {
    if(/[MLQZ]/.test(tokens[i])) projected.push(tokens[i++]);
    else {const p=patternPoint([Number(tokens[i]),Number(tokens[i+1])]);projected.push(n(p[0]),n(p[1]));i+=2;}
  }
  return projected.join(' ');
}

function reflection(type) {
  const opacity = ({satin:0.13,sandblasted:0.065,fluted:0.23,patterned:0.2})[type] || 0.46;
  return `<g opacity="${opacity}" clip-path="url(#pane)">
    <path d="M611 286L776 261V922L611 901Z" fill="url(#windowReflection)"/>
    <path d="M617 284V897M752 267V920M617 661L777 666M617 825L777 841" fill="none" stroke="#faffff" stroke-opacity=".26" stroke-width="3"/>
    <path d="M725 898Q728 749 748 626Q733 548 748 451M739 707Q699 675 701 633M743 674Q774 626 777 579M744 548Q714 516 716 488M744 498Q771 466 774 419" fill="none" stroke="#ece5c7" stroke-opacity=".23" stroke-width="4"/>
    ${Array.from({length:26},(_,i)=>{const y=420+i*17;const x=741+Math.sin(i*2.1)*21;return `<ellipse cx="${n(x)}" cy="${y}" rx="${5+i%3}" ry="${13+i%4}" fill="#eff0d9" opacity=".18" transform="rotate(${i%2?43:-39} ${n(x)} ${y})"/>`;}).join('')}
    <path d="M230 691L777 719V775L230 745Z" fill="#fff" opacity=".035"/>
  </g>`;
}

function refraction(type,id) {
  if(type==='fluted') {
    let clips='',strips='';
    for(let i=0;i<47;i++) {
      const x=225+i*11.77,w=11.8;
      clips+=`<clipPath id="rib${i}"><rect x="${n(x)}" y="35" width="${w}" height="1070"/></clipPath>`;
      strips+=`<g clip-path="url(#rib${i})"><use href="#room" transform="translate(${i%2?4.5:-4.5} 0)"/><rect x="${n(x)}" y="35" width="${w}" height="1070" fill="url(#ribLight)"/></g>`;
    }
    return {defs:clips,body:`<g clip-path="url(#pane)"><g filter="url(#ribBlur)">${strips}</g></g>`};
  }
  if(type!=='patterned') return {defs:'',body:''};
  const grain=id.includes('grain'),geometric=id.includes('geometric');
  const organic=id.includes('organic');
  let clips='',facets='';
  // A fixed seed-like arithmetic sequence makes every texture repeatable.
  if(geometric) {
    let index=0;
    for(let row=0;row<15;row++) for(let col=0;col<8;col++) {
      const x=219+col*74,y=29+row*76;
      const flip=(col+row)%2;
      const tri=flip?[[x,y],[x+74,y],[x,y+76]]:[[x,y],[x+74,y+76],[x,y+76]];
      const tri2=flip?[[x+74,y],[x+74,y+76],[x,y+76]]:[[x,y],[x+74,y],[x+74,y+76]];
      for(const pts of [tri,tri2]) {
        const d=pathFrom(pts.map(patternPoint)),j=index++;
        clips+=`<clipPath id="facet${j}"><path d="${d}"/></clipPath>`;
        facets+=`<g clip-path="url(#facet${j})"><use href="#room" transform="translate(${j%3*3-3} ${j%4*2-3})"/><path d="${d}" fill="${j%2?'#fbffff':'#50616a'}" fill-opacity="${j%2?'.09':'.035'}" stroke="#faffff" stroke-opacity=".32" stroke-width="1.2"/></g>`;
      }
    }
  } else if(organic) {
    facets=`<use href="#room" filter="url(#organicBlur)"/>`;
    for(let row=0;row<12;row++) for(let col=0;col<6;col++) {
      const x=225+col*101+(row%2?45:0),y=45+row*96;
      facets+=`<path d="${patternPath(`M${x} ${y+103}Q${x+54} ${y+49} ${x+22} ${y-10}Q${x-20} ${y+40} ${x} ${y+103}ZM${x} ${y+103}Q${x-46} ${y+51} ${x-73} ${y+54}Q${x-48} ${y+113} ${x} ${y+103}Z`)}" fill="#f2f7f3" fill-opacity=".16" stroke="#f8ffff" stroke-opacity=".36" stroke-width="1.4"/><path d="${patternPath(`M${x} ${y+103}Q${x+8} ${y+54} ${x+22} ${y-10}`)}" fill="none" stroke="#44565b" stroke-opacity=".1"/>`;
    }
  } else {
    // Hammered / fine-grain textured glass. The same refractive texture is
    // used for clear, bronze and gold; the tint layer remains independent.
    facets=`<use href="#room" filter="url(#hammerRefraction)"/>`;
    const pitch=grain?12:25,rows=Math.ceil(1070/pitch),cols=Math.ceil(570/pitch);
    for(let row=0;row<rows;row++) for(let col=0;col<cols;col++) {
      const x=220+col*pitch+(row%2?pitch/2:0),y=36+row*pitch;
      const r=pitch*.34+(col*7+row*3)%4*.35;
      facets+=`<path d="${patternPath(`M${n(x-r)} ${n(y)}Q${x} ${n(y-r*1.5)} ${n(x+r)} ${y}`)}" fill="none" stroke="#f6ffff" stroke-opacity="${grain?'.26':'.30'}" stroke-width="${grain?'.8':'1.3'}"/><path d="${patternPath(`M${n(x-r*.75)} ${n(y+2)}Q${x} ${n(y+r*1.2)} ${n(x+r*.75)} ${n(y+2)}`)}" fill="none" stroke="#4b5a5f" stroke-opacity=".13" stroke-width=".8"/>`;
    }
  }
  return {defs:clips,body:`<g clip-path="url(#pane)">${facets}</g>`};
}

function matteLayer(glass) {
  if(glass.type==='satin') return `<g clip-path="url(#pane)"><use href="#room" filter="url(#satinBlur)"/><path d="${panePath}" fill="#eaf0ee" opacity=".32"/><path d="${panePath}" fill="url(#satinSheen)"/></g>`;
  if(glass.type==='sandblasted') return `<g clip-path="url(#pane)"><use href="#room" filter="url(#frostBlur)"/><path d="${panePath}" fill="#f3f3eb" opacity=".65"/><path d="${panePath}" fill="#dfe4df" opacity=".13" filter="url(#frostGrain)"/></g>`;
  if(glass.type!=='partial-matte') return '';
  const ranges=glass.id.includes('stripes')?[[.30,.355],[.41,.465],[.52,.575],[.63,.685],[.74,.795]]:[[.34,.78]];
  return ranges.map(([a,b],i)=>{const d=pathFrom([point(0,a),point(1,a),point(1,b),point(0,b)]);return `<clipPath id="matteZone${i}"><path d="${d}"/></clipPath><g clip-path="url(#matteZone${i})"><use href="#room" filter="url(#frostBlur)"/><path d="${d}" fill="#f1f4ee" fill-opacity=".64"/></g><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".27" stroke-width=".65"/>`;}).join('');
}
const panePath='M225 137L778 44V1095L225 997Z';

/**
 * Export an entirely self-contained SVG, suitable for Sharp or browser SVG.
 * plateDataUri is the checked-in generated room-plate.webp encoded as a data URI.
 */
export function renderStraightScreenSvg(glass,finish,plateDataUri) {
  if(!/^data:image\/(webp|png|jpeg);base64,/.test(plateDataUri||'')) throw new Error('A local encoded room plate is required.');
  const g=resolve(glass,glassById,'clear-crystalvision'),f=resolve(finish,finishById,'chrome');
  const o=optical[g.color],m=metals[f.id];
  const refracted=refraction(g.type,g.id);
  const specular=['chrome','gold'].includes(f.id)?1:.45;
  const frosty=['satin','sandblasted'].includes(g.type);
  const opacity=frosty?Math.min(.64,o.opacity*1.15):o.opacity;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="1024" viewBox="0 0 1254 1254" role="img" aria-label="${esc(straightVisual(g,f).alt)}">
  <defs>
    <image id="room" href="${plateDataUri}" width="1254" height="1254"/>
    <clipPath id="pane"><path d="${panePath}"/></clipPath>
    <linearGradient id="paneSheen" x1="0" y1="0" x2="1" y2=".6"><stop stop-color="#fff" stop-opacity=".12"/><stop offset=".34" stop-color="#fff" stop-opacity=".015"/><stop offset=".8" stop-color="#eff6f9" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity=".15"/></linearGradient>
    <linearGradient id="windowReflection" x1="0" x2="1"><stop stop-color="#e8f3fa" stop-opacity=".27"/><stop offset=".76" stop-color="#e8f3fa" stop-opacity=".39"/><stop offset="1" stop-color="#f1f8fb" stop-opacity=".49"/></linearGradient>
    <linearGradient id="satinSheen" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".21"/><stop offset=".55" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#d9e3e2" stop-opacity=".2"/></linearGradient>
    <linearGradient id="ribLight"><stop stop-color="#34484e" stop-opacity=".27"/><stop offset=".16" stop-color="#f5ffff" stop-opacity=".52"/><stop offset=".42" stop-color="#f8ffff" stop-opacity=".04"/><stop offset=".82" stop-color="#2e444a" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity=".32"/></linearGradient>
    <linearGradient id="metalLeft">${m.map((color,i)=>`<stop offset="${i/4}" stop-color="${color}"/>`).join('')}</linearGradient>
    <linearGradient id="metalBottom" x1="0" y1="0" x2="0" y2="1">${m.map((color,i)=>`<stop offset="${i/4}" stop-color="${color}"/>`).join('')}</linearGradient>
    <linearGradient id="barMetal" x1="0" y1="0" x2="0" y2="1">${m.map((color,i)=>`<stop offset="${i/4}" stop-color="${color}"/>`).join('')}</linearGradient>
    <filter id="satinBlur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="frostBlur" x="-8%" y="-8%" width="116%" height="116%"><feGaussianBlur stdDeviation="25"/></filter>
    <filter id="ribBlur"><feGaussianBlur stdDeviation="1.5 .3"/></filter>
    <filter id="organicBlur"><feGaussianBlur stdDeviation="2.3"/></filter>
    <filter id="hammerRefraction"><feTurbulence type="fractalNoise" baseFrequency=".075 .09" numOctaves="2" seed="17" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="18" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".7"/></filter>
    <filter id="frostGrain"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="2" seed="9"/><feColorMatrix type="saturate" values="0"/></filter>
    ${refracted.defs}
  </defs>
  <use href="#room"/>
  <path d="M223 999L779 1098" stroke="#302d25" stroke-opacity=".18" stroke-width="7"/>
  <path d="${panePath}" fill="#eaf1f0" fill-opacity=".018"/>
  ${matteLayer(g)}
  ${refracted.body}
  <path d="${panePath}" fill="${o.tint}" fill-opacity="${opacity}"/>
  <path d="${panePath}" fill="url(#paneSheen)"/>
  ${reflection(g.type)}
  <path d="M226 137L778 44V1095L225 997" fill="none" stroke="${o.edge}" stroke-width="2.1" stroke-opacity=".82"/>
  <path d="M228 139L776.5 46V1092" fill="none" stroke="#f7ffff" stroke-width="1.3" stroke-opacity=".83"/>
  <!-- Mounting hardware: left U-profile, bottom U-profile and top stabilizer. -->
  <path d="M216 137L225 135V999L216 998Z" fill="${m[0]}"/>
  <path d="M220 137L231 135V999L220 998Z" fill="url(#metalLeft)"/>
  <path d="M222 139V996" stroke="${m[1]}" stroke-width="1" stroke-opacity="${specular*.7}"/>
  <path d="M224 995L779 1092V1098L223 1001Z" fill="url(#metalBottom)"/>
  <path d="M227 996L777 1093" fill="none" stroke="${m[1]}" stroke-width="1.2" stroke-opacity="${specular}"/>
  <path d="M230 136L734 49L736 57L232 143Z" fill="${m[0]}"/>
  <path d="M230 134L733 47L735 54L232 141Z" fill="url(#barMetal)"/>
  <path d="M233 135L732 49" stroke="${m[1]}" stroke-opacity="${specular*.8}" stroke-width="1"/>
  <path d="M229 135L244 133L245 142L231 145Z" fill="url(#metalLeft)"/>
  <path d="M720 49L740 45L742 59L723 63Z" fill="url(#metalBottom)"/>
  <path d="M722 49L740 46L741 51L723 55Z" fill="${m[1]}" fill-opacity="${specular*.55}"/>
  <path d="M728 61L736 60L739 67L734 68Z" fill="${m[2]}"/>
  </svg>`;
}
