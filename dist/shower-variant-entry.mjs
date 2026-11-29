/** Shared site chrome keeps independently addressable appearance pages small. */
export async function loadVariantApplication({
  documentRef=globalThis.document,
  loadShell=()=>import('./app-shell.mjs?v=blue-actions-1'),
  loadApp=()=>import('./app.mjs?v=blue-actions-1'),
}={}) {
  const initial=documentRef.getElementById('variant-entry-main');
  const fallback=initial?.innerHTML||'';
  try {
    const {shellBody,shellStylesheets}=await loadShell();
    if(typeof shellBody!=='string'||!shellBody.includes('id="main"')||!Array.isArray(shellStylesheets))throw new Error('Invalid shared shell');
    const existing=new Set([...documentRef.querySelectorAll('link[rel="stylesheet"]')].map(link=>link.getAttribute('href')));
    for(const href of shellStylesheets){
      if(existing.has(href))continue;
      const link=documentRef.createElement('link');link.rel='stylesheet';link.href=href;documentRef.head.append(link);existing.add(href);
    }
    documentRef.body.innerHTML=shellBody;
    const main=documentRef.getElementById('main');
    if(!main)throw new Error('Missing site content');
    main.innerHTML=fallback;main.setAttribute('aria-busy','true');
    await loadApp();
    documentRef.getElementById('variant-entry-style')?.remove();
    main.removeAttribute('aria-busy');
    return true;
  } catch {
    const main=documentRef.getElementById('main')||documentRef.getElementById('variant-entry-main');
    main?.removeAttribute('aria-busy');
    const note=documentRef.getElementById('variant-loading-note');
    if(note)note.textContent='Не удалось загрузить интерактивный выбор. Обновите страницу или вернитесь к конструкции по ссылке ниже.';
    return false;
  }
}
if(typeof document!=='undefined')void loadVariantApplication();
