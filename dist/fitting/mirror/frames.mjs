// Corresponding points start at the top and travel clockwise by arc length.
// The light, glass and photograph of the aluminium section share this outline.
const steps = 128;
const viewWidth = 800, viewHeight = 630;
const ease = t => t*t*(3-2*t);
let aluminium;

function profilePhoto() {
  if (!aluminium) {
    const image = new Image();
    image.src = '/fitting/mirror/frame-strip-aluminium.webp';
    aluminium = image.decode().then(()=>image).catch(error => { aluminium=null; throw error; });
  }
  return aluminium;
}

function knots(path) {
  const length = path.getTotalLength();
  const points=[];
  for(let i=0;i<steps;i++) {
    const {x,y}=path.getPointAtLength(i*length/steps);
    points.push({x,y});
  }
  return points;
}
function perimeter(points) {
  return new Path2D('M'+points.map(p=>p.x.toFixed(2)+' '+p.y.toFixed(2)).join('L')+'Z');
}

function drawProfile(canvas,photo,points,phase) {
  const ctx=canvas.getContext('2d');
  const scale=canvas.width/viewWidth;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(!photo||phase<=0) return;
  ctx.save();
  ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
  ctx.clip(perimeter(points));
  const thickness=9, feather=.09;
  const head=phase*(1+feather);
  let distance=0;
  for(let i=0;i<steps;i++) {
    const a=points[i], b=points[(i+1)%steps];
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(len<.01)continue;
    const reach=2*Math.min((i+.5)/steps,1-(i+.5)/steps);
    const alpha=Math.max(0,Math.min(1,(head-reach)/feather));
    if(alpha>0) {
      ctx.setTransform(scale*dx/len,scale*dy/len,-scale*dy/len,scale*dx/len,(viewWidth/2+a.x)*scale,(viewHeight/2+a.y)*scale);
      ctx.globalAlpha=alpha;
      // The macro is sampled along its length. Alternate periods meet without a seam.
      const period=111;
      const start=distance/period, cycle=Math.floor(start);
      const frac=start-cycle, u=cycle%2 ? 1-frac : frac;
      const sourceSpan=Math.max(1,len/period*photo.naturalWidth);
      const sourceX=Math.min(photo.naturalWidth-sourceSpan,Math.max(0,u*photo.naturalWidth));
      ctx.drawImage(photo,sourceX,0,sourceSpan,photo.naturalHeight,-.7,-.25,len+1.4,thickness+.5);
      // Pick up more daylight at the top-left and shade the lip against the glass.
      ctx.fillStyle='rgba(255,255,251,'+(.10+.08*(dx-dy)/len)+')';
      ctx.fillRect(-.6,0,len+1.2,1.2);
      ctx.fillStyle='rgba(25,31,38,.48)';
      ctx.fillRect(-.6,thickness-1,len+1.2,1.35);
    }
    distance+=len;
  }
  ctx.restore(); ctx.globalAlpha=1;
}

export function mountMirrorView(root) {
  const object=root.querySelector('.vgmf-object');
  const shape=root.querySelector('#vgmf-profile');
  const canvas=root.querySelector('.vgmf-frame-canvas');
  const profiles=Object.fromEntries(['round','oval','rectangle','blob'].map(key=>[key,knots(root.querySelector('#vgmf-'+key))]));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let points=profiles.round, morph, frameMove, frameRequest=0, phase=0, photo, tick=0;

  function paint(now) {
    tick=0;
    if(morph) {
      const t=reduce.matches?1:Math.min(1,(now-morph.start)/morph.duration), k=ease(Math.max(0,t));
      points=t>=1?morph.to:morph.from.map((p,i)=>({x:p.x+(morph.to[i].x-p.x)*k,y:p.y+(morph.to[i].y-p.y)*k}));
      shape.setAttribute('d','M'+points.map(p=>p.x.toFixed(2)+' '+p.y.toFixed(2)).join('L')+'Z');
      if(t>=1)morph=null;
    }
    if(frameMove) {
      const t=reduce.matches?1:Math.min(1,(now-frameMove.start)/frameMove.duration);
      phase=frameMove.from+(frameMove.to-frameMove.from)*ease(Math.max(0,t));
      if(t>=1)frameMove=null;
    }
    const box=object.getBoundingClientRect();
    if(box.width>0) {
      const w=Math.max(1,Math.round(box.width*Math.min(2,devicePixelRatio||1)));
      if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*viewHeight/viewWidth);}
      drawProfile(canvas,photo,points,phase);
    }
    if(morph||frameMove) schedule();
  }
  function schedule() { if(!tick)tick=requestAnimationFrame(paint); }
  new ResizeObserver(schedule).observe(object);
  reduce.addEventListener('change',schedule);
  return {
    shape(key) {
      if(!profiles[key])return;
      morph={from:points,to:profiles[key],start:performance.now(),duration:400};
      if(reduce.matches){cancelAnimationFrame(tick);paint(performance.now());} else schedule();
    },
    async frame(enabled) {
      const request=++frameRequest;
      if(enabled&&!photo){
        try{photo=await profilePhoto();}catch{return false;}
      }
      if(request!==frameRequest)return;
      frameMove={from:phase,to:enabled?1:0,start:performance.now(),duration:365};
      if(reduce.matches){cancelAnimationFrame(tick);paint(performance.now());}else schedule();
      return true;
    }
  };
}
