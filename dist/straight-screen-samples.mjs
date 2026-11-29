import {showerGlassVariants} from './shower-variants.mjs?v=blue-actions-1';

// Existing production images and individually generated photographic material studies.
// These are visualisations of surface choices, not photographs certifying stock or a supplier.
const production = Object.freeze({
  'clear-crystalvision':'material-clear',
  'tinted-bronze':'material-bronze',
  'tinted-graphite':'material-graphite',
  'matte-satin-crystalvision':'material-satin',
  'matte-satin-bronze':'material-satin-bronze',
  'matte-satin-graphite':'material-satin-graphite',
  'matte-partial-zones':'service-sandblast',
  'textured-fluted-clear':'material-fluted',
  'textured-fluted-bronze':'material-fluted-bronze',
  'textured-fluted-graphite':'material-fluted-graphite',
  'textured-patterned-organic':'material-patterned',
});

export const straightGlassSamples=Object.freeze(Object.fromEntries(showerGlassVariants.map(glass=>[
  glass.id,Object.freeze({
    src:production[glass.id]?`/assets/production/${production[glass.id]}.webp`:`/assets/glass-samples-real/${glass.id}.webp`,
    alt:`${glass.label}: фотореалистичный образец стекла на светлом камне`,
    width:1254,
    height:1254,
  }),
])));

export function glassSampleVisual(glassOrId){
  const id=typeof glassOrId==='string'?glassOrId:glassOrId?.id;
  const sample=straightGlassSamples[id];
  if(!sample)throw new Error(`Unknown straight-screen glass sample: ${id}`);
  return sample;
}
