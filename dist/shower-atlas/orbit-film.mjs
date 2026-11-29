const poses = ['overview', 'glass', 'hinge', 'handle'];
const descriptions = {
  overview: 'Угловая душевая в синем интерьере с верхней стабилизирующей штангой, хромированными петлями и ручкой.',
  glass: 'Поворот к боковому стеклу. Петли, ручка и верхняя штанга остаются в кадре.',
  hinge: 'Поворот к петлям между дверью и неподвижным стеклом. Видны ручка и верхняя штанга.',
  handle: 'Ракурс хромированной ручки-скобы. Стекло, петли и верхняя штанга остаются в кадре.'
};
const mediaUrl = file => new URL('./studio-v2/' + file, import.meta.url).href;

export function mountOrbitFilm(stage, paint) {
  const drawing = stage.closest('.atlas-drawing');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canPlay = !!document.createElement('video').canPlayType('video/mp4');
  const stills = new Map(), clips = new Map();
  const decoded = new WeakSet();
  let still = stage.querySelector('.atlas-studio-still');
  let settled = 'overview', move = null, nearby = false;
  stills.set(settled, still);

  function signal(type, detail) { drawing.dispatchEvent(new CustomEvent(type,{bubbles:true,detail})); }
  function image(pose) {
    if (stills.has(pose)) return stills.get(pose);
    const img = new Image(920,604);
    img.className = 'atlas-studio-still';
    img.dataset.studioPose = pose;
    img.alt = descriptions[pose];
    img.decoding = 'async';
    img.src = mediaUrl(pose+'.webp');
    stills.set(pose,img);
    return img;
  }
  function clip(from,to) {
    const key = from+'-'+to;
    if (clips.has(key)) return clips.get(key);
    const video = document.createElement('video');
    video.className = 'atlas-orbit-film';
    video.setAttribute('aria-hidden','true');
    video.tabIndex = -1;
    video.muted = video.defaultMuted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = mediaUrl(key+'.mp4');
    clips.set(key,video);
    return video;
  }
  function warm() {
    if (!nearby || move || navigator.connection?.saveData) return;
    for (const [key,video] of clips) {
      if (key.startsWith(settled+'-')) continue;
      video.removeAttribute('src'); video.load(); clips.delete(key);
    }
    for (const p of poses) if (p !== settled) {
      image(p);
      if (!reduced.matches && canPlay) clip(settled,p);
    }
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{nearby=entry.isIntersecting;warm();},{rootMargin:'160px'}).observe(stage);
  }
  function stopMovie() {
    const v = stage.querySelector('video');
    if (v) {v.pause(); delete v.dataset.presented; v.remove();}
  }
  function dispose(m) {
    m.controller.abort();
    clearTimeout(m.deadline);
    m.video?.pause();
  }

  // A decoded image replaces the previous image atomically. Under a slow
  // connection even an interrupted move retains its last displayed frame.
  async function finish(m) {
    if (move !== m || m.finishing) return;
    m.finishing = true;
    m.video?.pause();
    const target = image(m.to);
    try {
      if (!decoded.has(target)) {await target.decode(); decoded.add(target);}
    } catch {
      if (move !== m) return;
      stills.delete(m.to); // allow a subsequent selection to retry
      dispose(m); move=null; stopMovie(); paint(settled,settled,0);
      stage.dataset.visiblePose=settled;
      stage.removeAttribute('aria-busy');
      signal('atlas:orbiterror',{to:m.to,settled});
      return;
    }
    if (move !== m) return;
    if (target !== still) {still.replaceWith(target); still=target;}
    stopMovie(); dispose(m); move=null; settled=m.to;
    stage.dataset.visiblePose=settled;
    stage.removeAttribute('aria-busy');
    paint(settled,settled,0);
    signal('atlas:orbitend',{to:settled});
    warm();
  }
  function watch(m,ms) {
    clearTimeout(m.deadline);
    m.deadline = setTimeout(()=>finish(m),ms);
  }
  function request(to) {
    if (move?.to===to || (!move && settled===to)) return;
    const from=settled, interrupted=!!move;
    if (move) dispose(move);
    const m={to,controller:new AbortController(),deadline:0,video:null,finishing:false};
    move=m;
    stage.setAttribute('aria-busy','true');
    const skip=interrupted || reduced.matches || !canPlay || from===to || navigator.connection?.saveData;
    signal('atlas:orbit',{from,to,interrupted,reducedMotion:reduced.matches,duration:skip?0:800});
    image(to);
    if (skip) {finish(m);return;}

    const video=clip(from,to), opts={signal:m.controller.signal};
    m.video=video;
    stopMovie();
    still.after(video);
    function present(_now,frame) {
      if (move!==m || m.finishing) return;
      // The 30 fps films include both endpoint poses across their 24 frames.
      // Align projected hotspots with the final decoded frame, not its end time.
      const lastFrameTime=Math.max(1/30,video.duration-1/30);
      const progress=Math.min(1,(frame?.mediaTime ?? video.currentTime)/lastFrameTime);
      if (Number.isFinite(progress) && video.readyState>=2 && !video.seeking) {
        video.dataset.presented='';
        stage.dataset.visiblePose='moving';
        paint(from,to,progress);
        drawing.dispatchEvent(new CustomEvent('atlas:filmframe',{detail:{progress}}));
      }
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(present);
      else requestAnimationFrame(present);
    }
    function play() {
      if (move!==m || m.finishing) return;
      if(video.currentTime>0) video.currentTime=0;
      video.play().then(()=>{
        if (move!==m || m.finishing) return;
        watch(m,(Number.isFinite(video.duration)?video.duration*1000:800)+600);
        if(video.requestVideoFrameCallback) video.requestVideoFrameCallback(present);
        else requestAnimationFrame(present);
      }).catch(()=>finish(m));
    }
    video.addEventListener('ended',()=>finish(m),opts);
    video.addEventListener('error',()=>{clips.delete(from+'-'+to);finish(m);},opts);
    watch(m,650);
    if (video.readyState>=2) play();
    else video.addEventListener('loadeddata',play,{...opts,once:true});
  }
  reduced.addEventListener('change',()=>{if(reduced.matches && move) finish(move); else warm();});
  return request;
}
