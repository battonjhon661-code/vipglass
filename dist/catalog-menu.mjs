import {createCatalogDrill} from './catalog-drill.mjs?v=gallery-menu-4';

function pageFamily() {
  if (location.pathname === '/') {
    return location.hash.match(/^#catalogue-([a-z]+)$/)?.[1]
      || document.querySelector('.vcatalog-panel:not([hidden])')?.dataset.catalogPanel;
  }
  return location.pathname.match(/^\/catalog\/([^/]+)/)?.[1];
}

export function connectCatalogMenu(host) {
  if (!host || host.hasAttribute('data-vg-ready')) return;
  if (!document.querySelector('link[data-internal-theme="catalog-gallery"]')) {
    const styles = document.createElement('link');
    styles.rel = 'stylesheet';
    styles.href = '/catalog-gallery.css?v=gallery-smooth-1';
    styles.dataset.internalTheme = 'catalog-gallery';
    document.head.append(styles);
  }
  const shell = host.querySelector('.vg-nav-shell');
  const bar = host.querySelector('.vg-nav-bar');
  const panel = host.querySelector('#vg-nav-panel');
  const rail = host.querySelector('#vg-nav-rail');
  const toggle = host.querySelector('[data-vg-toggle]');
  const title = host.querySelector('[data-vg-title]');
  const shortcuts = [...bar.querySelectorAll('[data-quick-family]')];
  const categories = [...rail.querySelectorAll('[data-vg-category]')];
  const steps = [...panel.querySelectorAll('[data-vg-step]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected;
  let opener = toggle;
  let expanded = false;
  let homeSelection;

  function markCurrent() {
    const current = location.pathname === '/' && homeSelection ? homeSelection : pageFamily();
    for (const a of shortcuts) {
      const active = current === a.dataset.quickFamily;
      a.toggleAttribute('data-current', active);
      if (active) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    }
  }

  function reveal(item, behavior = motion.matches ? 'instant' : 'smooth') {
    const row = item.parentElement;
    const bounds = row.getBoundingClientRect();
    const cell = item.getBoundingClientRect();
    const offset = cell.left < bounds.left ? cell.left-bounds.left : Math.max(0,cell.right-bounds.right);
    if (Math.abs(offset)>1) row.scrollBy({left:offset,behavior});
  }

  function updateSteps() {
    steps[0].disabled = rail.scrollLeft<=2;
    steps[1].disabled = rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2;
  }

  const drill=createCatalogDrill(host,(key,notify)=>{
    selected=categories.find(b=>b.dataset.vgCategory===key);
    for (const b of categories) b.setAttribute('aria-pressed',String(b===selected));
    for (const a of shortcuts) a.setAttribute('aria-expanded',String(expanded && a.dataset.quickFamily===key));
    if (selected) reveal(selected,'instant');
    if (selected && notify && location.pathname==='/') {
      homeSelection=key;
      document.dispatchEvent(new CustomEvent('vipglass:category',{detail:{key}}));
      markCurrent();
    }
  });

  function setOpen(next, trigger=toggle, restore=false) {
    if (expanded===next) return;
    expanded=next;
    if (next) opener=trigger;
    host.toggleAttribute('data-vg-expanded',next);
    panel.inert=!next;
    bar.inert=next;
    panel.setAttribute('aria-hidden',String(!next));
    toggle.setAttribute('aria-expanded',String(next));
    toggle.setAttribute('aria-label',next?'Закрыть раздел «Продукция»':'Смотреть продукцию');
    for (const a of shortcuts) a.setAttribute('aria-expanded',String(next && a.dataset.quickFamily===selected?.dataset.vgCategory));
    if (next) {
      panel.querySelector('.vg-nav-body').scrollTop=0;
      if (selected) reveal(selected,'instant');
      if (selected) updateSteps();
      (selected || title).focus({preventScroll:true});
    } else {
      host.removeAttribute('data-vg-opening');
      drill.cancel();
      if (restore) {
        opener.focus({preventScroll:true});
        if (opener.matches('[data-quick-family]')) reveal(opener,'instant');
      }
    }
  }

  for (const a of shortcuts) {
    a.setAttribute('role','button');
    a.setAttribute('aria-controls',panel.id);
    a.addEventListener('keydown',event=>{
      if (event.key===' ' && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
        event.preventDefault();
        if (!event.repeat) a.click();
      }
    });
    a.addEventListener('click',event=>{
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      drill.show(a.dataset.quickFamily,null,false,true);
      setOpen(true,a);
    });
  }
  for (const b of categories) b.addEventListener('click',()=>{
    drill.show(b.dataset.vgCategory,null,false,true);
    reveal(b);
  });

  for (const row of [shortcuts,categories]) {
    row[0].parentElement.addEventListener('keydown',event=>{
      const index=row.indexOf(event.target);
      if (index<0) return;
      const targets={ArrowRight:Math.min(index+1,row.length-1),ArrowLeft:Math.max(index-1,0),Home:0,End:row.length-1};
      if (!Object.hasOwn(targets,event.key)) return;
      event.preventDefault();
      const target=row[targets[event.key]];
      if (row===categories) drill.show(target.dataset.vgCategory,null,false,true);
      target.focus({preventScroll:true});
      reveal(target);
    });
  }
  for (const step of steps) step.addEventListener('click',()=>{
    const stride=categories[1].offsetLeft-categories[0].offsetLeft;
    const count=Math.max(1,Math.floor(rail.clientWidth/stride)-1);
    rail.scrollBy({left:stride*count*Number(step.dataset.vgStep),behavior:motion.matches?'instant':'smooth'});
  });
  toggle.addEventListener('click',()=>{
    if (!expanded) {
      if (!motion.matches) {
        const height = shell.getBoundingClientRect().height;
        const radius = getComputedStyle(shell).borderTopLeftRadius;
        shell.style.setProperty('--vg-drawer-start', height + 'px');
        shell.style.setProperty('--vg-drawer-radius', radius);
        host.setAttribute('data-vg-opening', '');
      }
      drill.show('overview');
    }
    setOpen(!expanded,toggle,expanded);
  });
  const finishOpening = event => {
    if (event.target === shell && event.animationName === 'vg-drawer-reveal') host.removeAttribute('data-vg-opening');
  };
  shell.addEventListener('animationend',finishOpening);
  shell.addEventListener('click',event=>{
    if (expanded && !event.defaultPrevented && event.target.closest('a[href]') &&
        !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) setOpen(false);
  });
  document.addEventListener('pointerdown',event=>{
    if (expanded && !shell.contains(event.target)) setOpen(false);
  });
  document.addEventListener('focusin',event=>{
    if (expanded && !shell.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown',event=>{
    if (expanded && event.key==='Escape') {
      event.preventDefault();
      setOpen(false,opener,true);
    }
  });
  rail.addEventListener('scroll',updateSteps,{passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(updateSteps).observe(rail);
  else window.addEventListener('resize',updateSteps);
  let path=location.pathname;
  function syncLocation() {
    if (location.pathname!==path || location.hash.startsWith('#catalogue-')) {
      path=location.pathname;
      homeSelection=undefined;
    }
    markCurrent();
  }
  window.navigation?.addEventListener('currententrychange',syncLocation);
  window.addEventListener('popstate',syncLocation);
  window.addEventListener('hashchange',syncLocation);
  window.addEventListener('pageshow',()=>{
    setOpen(false);
    syncLocation();
  });
  for (const a of shortcuts) a.setAttribute('aria-expanded','false');
  toggle.hidden=false;
  host.setAttribute('data-vg-ready','');
  markCurrent();
  updateSteps();
}
