// Model space is measured from the bottom left of the front fixed panel.
// X runs along the door, Y upwards, and Z towards the back wall.
export const orbitDuration = 800;
export const cameraPoses = {
  overview: [34.4, 24, 1, 90, 81, 70],
  glass:    [65, 17, 1.14, 125, 93, 72],
  hinge:    [8, 12, 1.48, 64, 128, 23],
  handle:   [-25, 16, 1.38, 111, 91, 22]
};

export function interpolateCamera(start, end, progress) {
  const t = Math.min(1, Math.max(0, progress));
  const eased = t * t * t * (t * (t * 6 - 15) + 10);
  return start.map((v, i) => v + (end[i] - v) * eased);
}

export function projector([yaw, pitch, zoom, cx, cy, cz]) {
  const rad = Math.PI / 180;
  const s = Math.sin(yaw * rad), c = Math.cos(yaw * rad);
  const up = Math.sin(pitch * rad), vertical = Math.cos(pitch * rad);
  return ([x,y,z]) => [
    224 + zoom * (c * (x-cx) + s * (z-cz)),
    148 + zoom * (up * (s * (x-cx) - c * (z-cz)) - vertical * (y-cy))
  ];
}

const paper = '#132a47';
const metal = '#eff8ff';
const line = (stroke, width, extra = '') => 'fill="none" stroke="' + stroke + '" stroke-width="' + width + '" ' + extra;
const plate = (fill, opacity, stroke, width) => 'fill="' + fill + '" fill-opacity="' + opacity + '" stroke="' + stroke + '" stroke-width="' + width + '"';
const guide = line('#66829d', .58);
const dash = line('#7291ab', .56, 'stroke-dasharray="2.2 3.5"');
const sheet = plate('#5d89a8', .36, '#c1d7e9', .9);
const door = plate('#477394', .21, '#c1d7e9', .9);
const edge = line('#84a7c0', .57);
const gloss = line('#7fa3bc', .55);
const chrome = plate('#203851', 1, metal, .83);
const bevel = plate('#496580', 1, '#c9deef', .69);

// Glass and hardware are built once. Only their projected outlines change.
export const surfaces = [];
function add(ink, points, closed=false) { surfaces.push({ink, points, closed}); }
function front(x1,x2,low,high,z=0) {
  return [[x1,low,z],[x2,low,z],[x2,high,z],[x1,high,z]];
}
function side(x,lo,hi,low,high) {
  return [[x,low,lo],[x,low,hi],[x,high,hi],[x,high,lo]];
}
function hardwareBlock(x1,x2,y1,y2,z1,z2) {
  add(bevel,front(x1,x2,y1,y2,z2),true);
  add(bevel,side(x1,z1,z2,y1,y2),true);
  add(bevel,side(x2,z1,z2,y1,y2),true);
  add(chrome,front(x1,x2,y1,y2,z1),true);
  add(bevel,[[x1,y2,z1],[x2,y2,z1],[x2,y2,z2],[x1,y2,z2]],true);
}
const height=189, width=174, depth=140;
add(dash,[[0,0,0],[0,0,depth],[width,0,depth]]);
add(dash,[[0,0,depth],[0,height,depth]]);
add(dash,[[0,height,0],[0,height,depth],[width,height,depth]]);
add(guide,[[-18,0,-16],[width+12,0,-16],[width+12,0,depth+14]]);
for (const x of [0,width]) add(guide,[[x-3,0,-22],[x+3,0,-10]]);
add(guide,[[width+6,0,depth-3],[width+18,0,depth+3]]);

add(sheet,side(width,0,depth,0,height),true);
add(edge,[[width,2,3],[width,2,depth-3],[width,height-.6,depth-3]]);
add(sheet,front(0,57.5,0,height),true);
add(edge,[[2.5,height-.5,0],[2.5,2.5,0],[57,2.5,0]]);
add(door,front(61,171,0,height),true);
add(edge,[[63.5,height-.5,0],[63.5,2.5,0],[170,2.5,0]]);
add(gloss,[[81,104,0],[118,149,0]]);
add(gloss,[[85,96,0],[137,159,0]]);
add(gloss,[[126,60,0],[153,94,0]]);

for (const y of [32,164]) {
  hardwareBlock(-2,3,y-5,y+5,-1.8,1.8);
  hardwareBlock(50,59,y-6,y+6,-1.8,1.8);
  hardwareBlock(61,70,y-6,y+6,-1.8,1.8);
  hardwareBlock(58.5,61.5,y-6.4,y+6.4,-2.5,.3);
}

const handX=146, handY=98;
for(const direction of [1,-1]){
  const mounted=direction*1.5, extended=direction*11;
  for(const y of [handY-14, handY+14]){
    hardwareBlock(handX-1.4,handX+1.4,y-1.5,y+1.5,
      Math.min(mounted,extended),Math.max(mounted,extended));
  }
  hardwareBlock(handX-1.6,handX+1.6,handY-15.3,handY+15.3,extended-1.3,extended+1.3);
}

export const detailAnchors = {
  glass: [width, 110, 83],
  hinge: [55, 164, -2],
  handle:[handX, handY, -11]
};
export const selectableGlass = [side(width,0,depth,0,height),front(0,57.5,0,height),front(61,171,0,height)];

export function projectedPath(points,project,closed=false) {
  return points.map((point,i)=> {
    const [x,y]=project(point);
    return (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
  }).join('') + (closed ? 'Z' : '');
}

export function renderShowerFrame(from, to, progress) {
  const project=projector(interpolateCamera(cameraPoses[from],cameraPoses[to],progress));
  const paths=surfaces.map(({ink,points,closed})=>'<path '+ink+' d="'+projectedPath(points,project,closed)+'"/>');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="920" height="604" viewBox="0 0 460 302"><rect width="460" height="302" fill="'+paper+'"/><g stroke-linecap="round" stroke-linejoin="round">'+paths.join('')+'</g></svg>';
}
